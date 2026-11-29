/**
 * SEO Monitor — persistent report store
 * Writes weekly reports to /private/seo-reports/ as JSON files.
 * Keeps the last 52 reports (one year). Reads back for trend comparison.
 */

import { mkdir, writeFile, readFile, readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import type { WeeklySeoReport, ReportDiff } from './types.js';

const STORE_DIR = '/private/seo-reports';
const MAX_REPORTS = 52;

async function ensureDir(): Promise<void> {
  await mkdir(STORE_DIR, { recursive: true });
}

function filenameForWeek(weekLabel: string): string {
  return `${weekLabel.replace(/[^0-9W-]/g, '')}.json`;
}

export async function saveReport(report: WeeklySeoReport): Promise<void> {
  await ensureDir();
  const filename = filenameForWeek(report.meta.weekLabel);
  await writeFile(
    join(STORE_DIR, filename),
    JSON.stringify(report, null, 2),
    'utf-8'
  );
  await pruneOldReports();
}

export async function loadLatestReport(): Promise<WeeklySeoReport | null> {
  await ensureDir();
  const files = await listReportFiles();
  if (files.length === 0) return null;
  const latest = files[files.length - 1];
  const raw = await readFile(join(STORE_DIR, latest), 'utf-8');
  return JSON.parse(raw) as WeeklySeoReport;
}

export async function loadReportByWeek(
  weekLabel: string
): Promise<WeeklySeoReport | null> {
  await ensureDir();
  const filename = filenameForWeek(weekLabel);
  try {
    const raw = await readFile(join(STORE_DIR, filename), 'utf-8');
    return JSON.parse(raw) as WeeklySeoReport;
  } catch {
    return null;
  }
}

export async function listReportFiles(): Promise<string[]> {
  await ensureDir();
  const entries = await readdir(STORE_DIR);
  return entries
    .filter((f) => f.endsWith('.json'))
    .sort(); // lexicographic = chronological for YYYY-Www format
}

export async function listReportWeeks(): Promise<string[]> {
  const files = await listReportFiles();
  return files.map((f) => f.replace('.json', ''));
}

async function pruneOldReports(): Promise<void> {
  const files = await listReportFiles();
  if (files.length <= MAX_REPORTS) return;
  const toDelete = files.slice(0, files.length - MAX_REPORTS);
  await Promise.all(toDelete.map((f) => unlink(join(STORE_DIR, f))));
}

/** ISO week label for a given date, e.g. "2026-W44" */
export function isoWeekLabel(date: Date = new Date()): string {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/** Compute a diff between two weekly reports */
export function diffReports(
  reportA: WeeklySeoReport,
  reportB: WeeklySeoReport
): ReportDiff {
  const urlsA = new Set(reportA.health.broken.map((r) => r.url));
  const urlsB = new Set(reportB.health.broken.map((r) => r.url));
  const newBrokenLinks = [...urlsB].filter((u) => !urlsA.has(u));
  const resolvedBrokenLinks = [...urlsA].filter((u) => !urlsB.has(u));

  const canonA = new Set(reportA.health.missingCanonical.map((r) => r.url));
  const canonB = new Set(reportB.health.missingCanonical.map((r) => r.url));
  const newMissingCanonicals = [...canonB].filter((u) => !canonA.has(u));
  const resolvedMissingCanonicals = [...canonA].filter((u) => !canonB.has(u));

  const h1A = new Set(reportA.health.missingH1.map((r) => r.url));
  const h1B = new Set(reportB.health.missingH1.map((r) => r.url));
  const newMissingH1 = [...h1B].filter((u) => !h1A.has(u));
  const resolvedMissingH1 = [...h1A].filter((u) => !h1B.has(u));

  const schemaA = new Set(
    reportA.schemaValidation.issues
      .filter((i) => i.severity === 'error')
      .map((i) => i.url + '|' + i.message)
  );
  const schemaB = new Set(
    reportB.schemaValidation.issues
      .filter((i) => i.severity === 'error')
      .map((i) => i.url + '|' + i.message)
  );
  const newSchemaErrors = [...schemaB].filter((k) => !schemaA.has(k));
  const resolvedSchemaErrors = [...schemaA].filter((k) => !schemaB.has(k));

  // PSI score changes
  const psiMapA = new Map(
    reportA.pageSpeed.results.map((r) => [
      r.url + '|' + r.strategy,
      r.performanceScore,
    ])
  );
  const psiScoreChanges: ReportDiff['psiScoreChanges'] = [];
  for (const r of reportB.pageSpeed.results) {
    const key = r.url + '|' + r.strategy;
    const prev = psiMapA.get(key);
    if (
      prev !== undefined &&
      r.performanceScore !== undefined &&
      Math.abs(r.performanceScore - prev) >= 5
    ) {
      psiScoreChanges.push({
        url: r.url,
        strategy: r.strategy,
        delta: r.performanceScore - prev,
      });
    }
  }

  return {
    weekA: reportA.meta.weekLabel,
    weekB: reportB.meta.weekLabel,
    newBrokenLinks,
    resolvedBrokenLinks,
    newMissingCanonicals,
    resolvedMissingCanonicals,
    newMissingH1,
    resolvedMissingH1,
    clicksDelta: reportB.gsc.totalClicks - reportA.gsc.totalClicks,
    impressionsDelta: reportB.gsc.totalImpressions - reportA.gsc.totalImpressions,
    avgPositionDelta: reportB.gsc.avgPosition - reportA.gsc.avgPosition,
    rankingRegressions: reportB.gsc.regressions.length,
    rankingImprovements: (reportB.gsc.improvements ?? []).length,
    newSchemaErrors,
    resolvedSchemaErrors,
    psiScoreChanges,
  };
}
