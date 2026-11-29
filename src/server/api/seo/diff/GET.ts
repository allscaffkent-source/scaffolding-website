/**
 * GET /api/seo/diff?weekA=2026-W43&weekB=2026-W44
 * Returns a structured diff between two stored weekly reports.
 */
import type { Request, Response } from 'express';
import { loadReportByWeek } from '../../../seo/report-store.js';
import { diffReports } from '../../../seo/report-store.js';

export default async function handler(req: Request, res: Response): Promise<void> {
  const weekA = typeof req.query['weekA'] === 'string' ? req.query['weekA'] : undefined;
  const weekB = typeof req.query['weekB'] === 'string' ? req.query['weekB'] : undefined;

  if (!weekA || !weekB) {
    res.status(400).json({ error: 'weekA and weekB query parameters are required.' });
    return;
  }

  try {
    const [reportA, reportB] = await Promise.all([
      loadReportByWeek(weekA),
      loadReportByWeek(weekB),
    ]);

    if (!reportA) {
      res.status(404).json({ error: `No report found for week ${weekA}.` });
      return;
    }
    if (!reportB) {
      res.status(404).json({ error: `No report found for week ${weekB}.` });
      return;
    }

    const diff = diffReports(reportA, reportB);
    res.json(diff);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
}
