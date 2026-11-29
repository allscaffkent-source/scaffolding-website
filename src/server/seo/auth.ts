/**
 * SEO Monitor - server-side session authentication
 *
 * Uses httpOnly cookies (not URL tokens) so the secret never appears
 * in browser URLs, server logs, or referrer headers.
 *
 * Sessions are stored in memory (Map). The server is long-running in
 * production so sessions survive across requests. Sessions expire after
 * 8 hours and are cleaned up on each new login.
 */

import { randomBytes } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { getSecret } from '#airo/secrets';

const SESSION_COOKIE = 'seo_session';

/** Parse the Cookie request header without cookie-parser */
function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie ?? '';
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_LOGIN_ATTEMPTS = 10;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface Session {
  createdAt: number;
  ip: string;
}

const sessions = new Map<string, Session>();

// Rate limiting: track failed attempts per IP
const loginAttempts = new Map<string, { count: number; windowStart: number }>();

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [id, session] of Array.from(sessions.entries())) {
    if (now - session.createdAt > SESSION_TTL_MS) sessions.delete(id);
  }
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress ?? 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record) return false;
  if (now - record.windowStart > LOCKOUT_WINDOW_MS) {
    loginAttempts.delete(ip);
    return false;
  }
  return record.count >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now - record.windowStart > LOCKOUT_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, windowStart: now });
  } else {
    record.count++;
  }
}

function clearAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

export function createSession(req: Request, res: Response): void {
  pruneExpiredSessions();
  const id = randomBytes(32).toString('hex');
  sessions.set(id, { createdAt: Date.now(), ip: getClientIp(req) });
  res.cookie(SESSION_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

export function destroySession(req: Request, res: Response): void {
  const id = parseCookies(req)[SESSION_COOKIE];
  if (id) sessions.delete(id);
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

export function isAuthenticated(req: Request): boolean {
  const id = parseCookies(req)[SESSION_COOKIE];
  if (!id) return false;
  const session = sessions.get(id);
  if (!session) return false;
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    sessions.delete(id);
    return false;
  }
  return true;
}

/** Express middleware — redirects to login if not authenticated */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (isAuthenticated(req)) { next(); return; }
  if (req.path.startsWith('/api/seo')) {
    res.status(401).json({ error: 'Unauthorised' });
  } else {
    res.redirect(302, '/seo-monitor/login');
  }
}

/** Validate the submitted password against the SEO_MONITOR_PASSWORD secret */
export function validatePassword(req: Request, password: string): { ok: boolean; error?: string } {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return { ok: false, error: 'Too many attempts. Try again in 15 minutes.' };
  }
  const stored = getSecret('SEO_MONITOR_PASSWORD');
  if (!stored) {
    return { ok: false, error: 'SEO_MONITOR_PASSWORD secret not configured.' };
  }
  // Constant-time comparison to prevent timing attacks
  const a = Buffer.from(password);
  const b = Buffer.from(stored);
  const match = a.length === b.length && (() => {
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  })();
  if (!match) {
    recordFailedAttempt(ip);
    return { ok: false, error: 'Incorrect password.' };
  }
  clearAttempts(ip);
  return { ok: true };
}
