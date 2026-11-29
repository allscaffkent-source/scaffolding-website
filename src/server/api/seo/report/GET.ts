import type { Request, Response } from 'express';
import { loadLatestReport, listReportWeeks, loadReportByWeek } from '../../../seo/report-store.js';

export default async function handler(req: Request, res: Response): Promise<void> {
  const week = typeof req.query['week'] === 'string' ? req.query['week'] : undefined;
  try {
    if (req.query['list'] === '1') {
      const weeks = await listReportWeeks();
      res.json({ weeks });
      return;
    }
    const report = week
      ? await loadReportByWeek(week)
      : await loadLatestReport();
    if (!report) {
      res.status(404).json({ error: 'No report found. Run a health check first.' });
      return;
    }
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
}
