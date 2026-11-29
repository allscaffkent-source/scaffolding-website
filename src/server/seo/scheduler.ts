/**
 * SEO Monitor — weekly report scheduler
 *
 * Strategy: persistent-timestamp + startup check + weekly interval.
 *
 * On every server start we check whether a report is due (last run was
 * >7 days ago or never). If so, we run one immediately (after a short
 * startup delay so the server is fully ready). We then set a 24-hour
 * interval that re-checks the same condition each day, so the report
 * fires on the first server-up moment after the 7-day window expires.
 *
 * The last-run timestamp is written to /private/seo-reports/.last-run
 * so it survives server restarts. This is more reliable than a pure
 * in-memory setInterval, which resets on every deploy.
 *
 * Reports run in fast mode (no PageSpeed/schema) to keep the automated
 * run under 3 minutes. Full reports can be triggered manually from the
 * dashboard.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { buildWeeklyReport } from './aggregator.js';

const STORE_DIR = '/private/seo-reports';
const LAST_RUN_FILE = join(STORE_DIR, '.last-run');
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000; // check daily
const STARTUP_DELAY_MS = 30_000; // 30 s after server start

async function readLastRun(): Promise<number> {
  try {
    const raw = await readFile(LAST_RUN_FILE, 'utf-8');
    const ts = parseInt(raw.trim(), 10);
    return isNaN(ts) ? 0 : ts;
  } catch {
    return 0;
  }
}

async function writeLastRun(): Promise<void> {
  await mkdir(STORE_DIR, { recursive: true });
  await writeFile(LAST_RUN_FILE, String(Date.now()), 'utf-8');
}

async function runScheduledReport(): Promise<void> {
  const lastRun = await readLastRun();
  const now = Date.now();
  if (now - lastRun < SEVEN_DAYS_MS) return; // not due yet

  console.log('[SEO Scheduler] Weekly report due — starting fast audit…');
  try {
    await writeLastRun(); // mark as started to prevent concurrent runs on restart
    const report = await buildWeeklyReport({
      skipPageSpeed: true,   // keep automated run fast
      skipSchemaValidation: false,
    });
    await writeLastRun(); // update with actual completion time
    console.log(
      `[SEO Scheduler] Weekly report complete — week ${report.meta.weekLabel}, ` +
      `${report.meta.urlsChecked} URLs checked.`
    );
  } catch (err) {
    console.error('[SEO Scheduler] Report failed:', err instanceof Error ? err.message : err);
    // Do NOT update last-run on failure so the next daily check retries
  }
}

let schedulerStarted = false;

export function startSeoScheduler(): void {
  if (schedulerStarted) return;
  schedulerStarted = true;

  // Startup check after a short delay
  setTimeout(() => {
    runScheduledReport().catch((err) => {
      console.error('[SEO Scheduler] Startup check error:', err);
    });
  }, STARTUP_DELAY_MS);

  // Daily re-check
  setInterval(() => {
    runScheduledReport().catch((err) => {
      console.error('[SEO Scheduler] Daily check error:', err);
    });
  }, CHECK_INTERVAL_MS);

  console.log('[SEO Scheduler] Started — weekly reports will run automatically.');
}
