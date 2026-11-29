/**
 * POST /api/seo/upload
 * Accepts multipart/form-data with one or more Screaming Frog CSV files.
 * Saves them to /private/seo-audits/ for the parser to consume.
 *
 * Uses Node's built-in stream parsing — no multer or busboy dependency.
 * Supports files up to 50 MB each.
 */

import type { Request, Response } from 'express';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const AUDIT_DIR = '/private/seo-audits';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const ALLOWED_EXTENSIONS = new Set(['.csv']);

function sanitiseFilename(name: string): string {
  // Keep only safe characters; replace spaces with underscores
  return name
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase()
    .slice(0, 120);
}

function parseMultipart(
  body: Buffer,
  boundary: string
): Array<{ filename: string; data: Buffer }> {
  const sep = Buffer.from('--' + boundary);
  const files: Array<{ filename: string; data: Buffer }> = [];

  let pos = 0;
  while (pos < body.length) {
    const sepIdx = body.indexOf(sep, pos);
    if (sepIdx === -1) break;
    pos = sepIdx + sep.length;

    // Skip \r\n after boundary
    if (body[pos] === 0x0d && body[pos + 1] === 0x0a) pos += 2;
    else if (body[pos] === 0x0a) pos += 1;

    // Check for final boundary (--)
    if (body[pos] === 0x2d && body[pos + 1] === 0x2d) break;

    // Read headers
    const headerEnd = body.indexOf(Buffer.from('\r\n\r\n'), pos);
    if (headerEnd === -1) break;
    const headerStr = body.slice(pos, headerEnd).toString('utf-8');
    pos = headerEnd + 4;

    // Extract filename from Content-Disposition
    const cdMatch = /filename="([^"]+)"/i.exec(headerStr);
    if (!cdMatch) continue;
    const filename = cdMatch[1];

    // Find next boundary
    const nextSep = body.indexOf(sep, pos);
    if (nextSep === -1) break;

    // Strip trailing \r\n before boundary
    let dataEnd = nextSep;
    if (body[dataEnd - 2] === 0x0d && body[dataEnd - 1] === 0x0a) dataEnd -= 2;
    else if (body[dataEnd - 1] === 0x0a) dataEnd -= 1;

    files.push({ filename, data: body.slice(pos, dataEnd) });
    pos = nextSep;
  }

  return files;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const contentType = req.headers['content-type'] ?? '';
  const boundaryMatch = /boundary=([^\s;]+)/i.exec(contentType);
  if (!boundaryMatch) {
    res.status(400).json({ error: 'Expected multipart/form-data with boundary.' });
    return;
  }
  const boundary = boundaryMatch[1];

  // Collect raw body
  const chunks: Buffer[] = [];
  let totalSize = 0;
  await new Promise<void>((resolve, reject) => {
    req.on('data', (chunk: Buffer) => {
      totalSize += chunk.length;
      if (totalSize > MAX_FILE_SIZE * 10) {
        reject(new Error('Request body too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', resolve);
    req.on('error', reject);
  });

  const body = Buffer.concat(chunks);
  const parts = parseMultipart(body, boundary);

  if (parts.length === 0) {
    res.status(400).json({ error: 'No files found in upload.' });
    return;
  }

  await mkdir(AUDIT_DIR, { recursive: true });

  const saved: string[] = [];
  const errors: string[] = [];

  for (const part of parts) {
    const ext = part.filename.slice(part.filename.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      errors.push(`${part.filename}: only .csv files are accepted`);
      continue;
    }
    if (part.data.length > MAX_FILE_SIZE) {
      errors.push(`${part.filename}: file exceeds 50 MB limit`);
      continue;
    }
    if (part.data.length === 0) {
      errors.push(`${part.filename}: empty file`);
      continue;
    }

    const safe = sanitiseFilename(part.filename);
    const dest = join(AUDIT_DIR, safe);
    try {
      await writeFile(dest, part.data);
      saved.push(safe);
    } catch (err) {
      errors.push(`${part.filename}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (saved.length === 0) {
    res.status(400).json({ error: 'No files saved.', details: errors });
    return;
  }

  res.json({
    ok: true,
    saved,
    errors: errors.length > 0 ? errors : undefined,
    message: `${saved.length} file(s) uploaded to /private/seo-audits/. Run a health check to process them.`,
  });
}
