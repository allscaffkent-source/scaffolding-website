/**
 * SEO Monitor — report aggregator
 * Combines health check, GSC data, Screaming Frog import, PageSpeed
 * Insights and schema validation into a single WeeklySeoReport.
 */

import { seoRoutes } from '../../lib/seo-routes.js';
import { runHealthCheck } from './health-checker.js';
import { fetchGscReport } from './gsc-client.js';
import { importScreamingFrogCsvs } from './sf-parser.js';
import { runPageSpeedReport } from './pagespeed-client.js';
import { runSchemaValidation } from './schema-validator.js';
import { saveReport, isoWeekLabel } from './report-store.js';
import type { WeeklySeoReport } from './types.js';

/** Paths to check — all canonical routes excluding noSitemap entries */
function getCheckPaths(): string[] {
  return seoRoutes
    .filter(
      (r) =>
        typeof r.path === 'string' &&
        r.path.startsWith('/') &&
        !(r as { noSitemap?: boolean }).noSitemap
    )
    .map((r) => r.path as string);
}

export async function buildWeeklyReport(options?: {
  skipPageSpeed?: boolean;
  skipSchemaValidation?: boolean;
}): Promise<WeeklySeoReport> {
  const paths = getCheckPaths();
  const weekLabel = isoWeekLabel();

  // Run health check, GSC and Screaming Frog in parallel.
  // PageSpeed and schema validation are slower — run after if not skipped.
  const [health, gsc, screamingFrog] = await Promise.all([
    runHealthCheck(paths),
    fetchGscReport(paths),
    importScreamingFrogCsvs(),
  ]);

  // PageSpeed — mobile only, priority pages
  const pageSpeed = options?.skipPageSpeed
    ? { results: [], error: 'Skipped' }
    : await runPageSpeedReport('https://allscaff.uk', 'mobile');

  // Schema validation — runs against live pages
  const schemaValidation = options?.skipSchemaValidation
    ? { issues: [], pagesChecked: 0, pagesWithSchema: 0, pagesWithErrors: 0, schemaTypesFound: {} }
    : await runSchemaValidation(paths);

  const avgMobileScore =
    pageSpeed.results.length > 0
      ? Math.round(
          pageSpeed.results
            .filter((r) => r.performanceScore !== undefined)
            .reduce((s, r) => s + (r.performanceScore ?? 0), 0) /
            Math.max(1, pageSpeed.results.filter((r) => r.performanceScore !== undefined).length)
        )
      : undefined;

  const summary = {
    indexingErrors: gsc.zeroImpressionPages.length,
    brokenLinks:
      health.broken.length + screamingFrog.brokenLinks.length,
    duplicateTitles: screamingFrog.duplicateTitles.length,
    duplicateDescriptions: screamingFrog.duplicateDescriptions.length,
    missingCanonicals: health.missingCanonical.length,
    missingH1: health.missingH1.length,
    schemaErrors:
      screamingFrog.schemaErrors.length +
      schemaValidation.issues.filter((i) => i.severity === 'error').length,
    rankingRegressions: gsc.regressions.length,
    sitemapOk: health.sitemapOk,
    avgMobileScore,
  };

  const report: WeeklySeoReport = {
    meta: {
      generatedAt: new Date().toISOString(),
      weekLabel,
      urlsChecked: paths.length,
    },
    health,
    gsc,
    screamingFrog,
    pageSpeed,
    schemaValidation,
    summary,
  };

  await saveReport(report);
  return report;
}
