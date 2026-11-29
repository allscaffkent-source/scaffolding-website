/**
 * GET /api/seo/gsc-test
 * Tests the GSC token exchange and API connectivity.
 * Returns a clear diagnostic — does not run a full report.
 */
import type { Request, Response } from 'express';
import { testGscConnection } from '../../../seo/gsc-client.js';

export default async function handler(_req: Request, res: Response): Promise<void> {
  const result = await testGscConnection();
  res.status(result.ok ? 200 : 502).json(result);
}
