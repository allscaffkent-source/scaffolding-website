import type { Request, Response } from 'express';
import { validatePassword, createSession } from '../../../seo/auth.js';

export default function handler(req: Request, res: Response): void {
  const { password } = req.body as { password?: string };
  if (!password || typeof password !== 'string') {
    res.status(400).json({ error: 'Password required.' });
    return;
  }
  const result = validatePassword(req, password);
  if (!result.ok) {
    res.status(401).json({ error: result.error ?? 'Incorrect password.' });
    return;
  }
  createSession(req, res);
  res.json({ ok: true });
}
