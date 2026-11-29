/**
 * SEO Monitor — shared types
 * No external dependencies. All types are plain serialisable objects so
 * reports can be written to JSON and read back without loss.
 */

export interface SeoReportMeta {
  generatedAt: string;
  weekLabel: string;
  urlsChecked: number;
}

// ── Health check ─────────────────────────────────────────────────────────────

export type HttpStatus = number;

export interface UrlHealthResult {
  url: string;
  status: HttpStatus;
  redirectTo?: string;
  canonicalOk?: boolean;
  canonicalFound?: string;
  h1?: string;
  metaTitle?: string;
  metaTitleLength?: number;
  metaDescription?: string;
  metaDescriptionLength?: number;
  hasSchema?: boolean;
  schemaTypes?: string[];
  error?: string;
  latencyMs?: number;
}

export interface HealthReport {
  ok: UrlHealthResult[];
  broken: UrlHealthResult[];
  redirects: UrlHealthResult[];
  missingCanonical: UrlHealthResult[];
  missingH1: UrlHealthResult[];
  missingSchema: UrlHealthResult[];
  longTitles: UrlHealthResult[];
  longDescriptions: UrlHealthResult[];
  sitemapOk: boolean;
  sitemapUrlCount: number;
  sitemapError?: string;
}

// ── GSC data ──────────────────────────────────────────────────────────────────

export interface GscPageMetrics {
  url: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscDelta {
  url: string;
  clicksDelta: number;
  impressionsDelta: number;
  positionDelta: number;
  currentPosition: number;
  previousPosition: number;
}

export interface GscReport {
  regressions: GscDelta[];
  improvements: GscDelta[];
  topPages: GscPageMetrics[];
  zeroImpressionPages: string[];
  totalClicks: number;
  totalImpressions: number;
  avgPosition: number;
  error?: string;
  tokenError?: boolean;
  periodCurrent: string;
  periodPrevious: string;
}

// ── Screaming Frog import ─────────────────────────────────────────────────────

export interface ScreamingFrogIssue {
  url: string;
  issue: string;
  detail?: string;
}

export interface ScreamingFrogReport {
  importedAt?: string;
  sourceFiles?: string[];
  duplicateTitles: ScreamingFrogIssue[];
  duplicateDescriptions: ScreamingFrogIssue[];
  missingDescriptions: ScreamingFrogIssue[];
  brokenLinks: ScreamingFrogIssue[];
  canonicalMismatches: ScreamingFrogIssue[];
  missingH1: ScreamingFrogIssue[];
  schemaErrors: ScreamingFrogIssue[];
  totalUrlsInCrawl?: number;
}

// ── PageSpeed Insights ────────────────────────────────────────────────────────

export interface PageSpeedResult {
  url: string;
  strategy: 'mobile' | 'desktop';
  performanceScore?: number;
  lcp?: number;
  cls?: number;
  inp?: number;
  fcp?: number;
  ttfb?: number;
  error?: string;
  fetchedAt: string;
}

export interface PageSpeedReport {
  results: PageSpeedResult[];
  error?: string;
}

// ── Structured data validation ────────────────────────────────────────────────

export interface SchemaValidationIssue {
  url: string;
  schemaType: string;
  severity: 'error' | 'warning';
  message: string;
  path?: string;
}

export interface SchemaValidationReport {
  issues: SchemaValidationIssue[];
  pagesChecked: number;
  pagesWithSchema: number;
  pagesWithErrors: number;
  schemaTypesFound: Record<string, number>;
}

// ── Report comparison ─────────────────────────────────────────────────────────

export interface ReportDiff {
  weekA: string;
  weekB: string;
  newBrokenLinks: string[];
  resolvedBrokenLinks: string[];
  newMissingCanonicals: string[];
  resolvedMissingCanonicals: string[];
  newMissingH1: string[];
  resolvedMissingH1: string[];
  clicksDelta: number;
  impressionsDelta: number;
  avgPositionDelta: number;
  rankingRegressions: number;
  rankingImprovements: number;
  newSchemaErrors: string[];
  resolvedSchemaErrors: string[];
  psiScoreChanges: Array<{ url: string; strategy: string; delta: number }>;
}

// ── Aggregated weekly report ──────────────────────────────────────────────────

export interface WeeklySeoReport {
  meta: SeoReportMeta;
  health: HealthReport;
  gsc: GscReport;
  screamingFrog: ScreamingFrogReport;
  pageSpeed: PageSpeedReport;
  schemaValidation: SchemaValidationReport;
  summary: {
    indexingErrors: number;
    brokenLinks: number;
    duplicateTitles: number;
    duplicateDescriptions: number;
    missingCanonicals: number;
    missingH1: number;
    schemaErrors: number;
    rankingRegressions: number;
    sitemapOk: boolean;
    avgMobileScore?: number;
  };
}
