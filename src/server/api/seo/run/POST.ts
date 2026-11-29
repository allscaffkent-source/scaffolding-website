/**
 * POST /api/seo/run
 * Triggers a full weekly SEO audit.
 *
 * Body (optional JSON):
 *   { fast?: boolean }  — if true, skips PageSpeed and schema validation
 *                         for a quicker health-only check (~2 min vs ~8 min)
 */
import type { Request, Response } from 'express';
import { buildWeeklyReport } from '../../../seo/aggregator.js';

let running = false;

export default async function handler(req: Request, res: Response): Promise<void> {
  if (running) {
    res.status(409).json({ error: 'A report is already running. Please wait.' });
    return;
  }

  const body = req.body as { fast?: boolean } | undefined;
  const fast = body?.fast === true;

  running = true;
  try {
    const report = await buildWeeklyReport({
      skipPageSpeed: fast,
      skipSchemaValidation: fast,
    });
    res.json({
      ok: true,
      weekLabel: report.meta.weekLabel,
      fast,
      summary: report.summary,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  } finally {
    running = false;
  }
}
