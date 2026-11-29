import type { Request, Response } from 'express';
import { inspectUrl } from '../../../seo/gsc-client.js';

export default async function handler(req: Request, res: Response): Promise<void> {
  const { url } = req.body as { url?: string };
  if (!url || typeof url !== 'string' || !url.startsWith('https://allscaff.uk')) {
    res.status(400).json({ error: 'A valid allscaff.uk URL is required.' });
    return;
  }
  try {
    const result = await inspectUrl(url);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
}
