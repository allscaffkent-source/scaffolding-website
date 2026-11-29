import type { Request, Response } from 'express';
import { destroySession } from '../../../seo/auth.js';

export default function handler(req: Request, res: Response): void {
  destroySession(req, res);
  res.json({ ok: true });
}
