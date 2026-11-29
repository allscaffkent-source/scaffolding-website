/**
 * SEO Monitor — Google PageSpeed Insights client
 *
 * Uses the PageSpeed Insights API v5 (free, no API key required for
 * moderate usage). Monitors mobile performance on priority pages.
 *
 * Metrics captured:
 *   - Performance score (0–100)
 *   - LCP  — Largest Contentful Paint (ms)
 *   - CLS  — Cumulative Layout Shift (score)
 *   - INP  — Interaction to Next Paint (ms, replaces FID)
 *   - FCP  — First Contentful Paint (ms)
 *   - TTFB — Time to First Byte (ms)
 */

import type { PageSpeedResult, PageSpeedReport } from './types.js';

const PSI_ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const CONCURRENCY = 2; // PSI rate-limits aggressively; keep low
const REQUEST_TIMEOUT_MS = 60_000; // PSI can be slow

// Priority pages to monitor — homepage + main service pages + top location pages
export const PSI_PAGES = [
  '/',
  '/scaffolding-kent',
  '/domestic-scaffolding',
  '/commercial-scaffolding',
  '/chimney-scaffolding',
  '/emergency-scaffolding',
  '/loft-conversion-scaffolding',
  '/scaffolding-for-roofers',
  '/scaffolding-in-bromley',
  '/scaffolding-in-bexley',
  '/scaffolding-dartford',
  '/scaffolding-in-gravesend',
  '/scaffolding-in-maidstone',
  '/scaffolding-in-sidcup',
  '/scaffolding-in-sevenoaks',
] as const;

interface PsiAuditRef {
  id: string;
  weight: number;
}

interface PsiAudit {
  id: string;
  score: number | null;
  numericValue?: number;
  displayValue?: string;
}

interface PsiResponse {
  lighthouseResult?: {
    categories?: {
      performance?: { score: number | null };
    };
    audits?: Record<string, PsiAudit>;
  };
  error?: { message: string; code?: number };
  loadingExperience?: {
    metrics?: {
      LARGEST_CONTENTFUL_PAINT_MS?: { percentile: number };
      CUMULATIVE_LAYOUT_SHIFT_SCORE?: { percentile: number };
      INTERACTION_TO_NEXT_PAINT?: { percentile: number };
      FIRST_CONTENTFUL_PAINT_MS?: { percentile: number };
    };
  };
}

function extractAuditMs(audits: Record<string, PsiAudit> | undefined, id: string): number | undefined {
  const audit = audits?.[id];
  if (!audit || audit.numericValue === undefined) return undefined;
  return Math.round(audit.numericValue);
}

function extractAuditScore(audits: Record<string, PsiAudit> | undefined, id: string): number | undefined {
  const audit = audits?.[id];
  if (!audit || audit.numericValue === undefined) return undefined;
  return audit.numericValue;
}

async function runPsi(
  url: string,
  strategy: 'mobile' | 'desktop'
): Promise<PageSpeedResult> {
  const fetchedAt = new Date().toISOString();
  const params = new URLSearchParams({
    url,
    strategy: strategy.toUpperCase(),
    category: 'performance',
  });

  try {
    const res = await fetch(`${PSI_ENDPOINT}?${params.toString()}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return { url, strategy, fetchedAt, error: `PSI HTTP ${res.status}: ${text.slice(0, 200)}` };
    }

    const data = await res.json() as PsiResponse;

    if (data.error) {
      return { url, strategy, fetchedAt, error: `PSI API: ${data.error.message}` };
    }

    const lhr = data.lighthouseResult;
    const audits = lhr?.audits;
    const perfScore = lhr?.categories?.performance?.score;

    // Prefer CrUX field data (loadingExperience) for LCP/CLS/INP when available
    const crux = data.loadingExperience?.metrics;
    const lcpCrux = crux?.LARGEST_CONTENTFUL_PAINT_MS?.percentile;
    const clsCrux = crux?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile;
    const inpCrux = crux?.INTERACTION_TO_NEXT_PAINT?.percentile;

    return {
      url,
      strategy,
      fetchedAt,
      performanceScore: perfScore !== null && perfScore !== undefined
        ? Math.round(perfScore * 100)
        : undefined,
      lcp: lcpCrux ?? extractAuditMs(audits, 'largest-contentful-paint'),
      cls: clsCrux !== undefined
        ? clsCrux / 100  // CrUX returns integer × 100
        : extractAuditScore(audits, 'cumulative-layout-shift'),
      inp: inpCrux ?? extractAuditMs(audits, 'interaction-to-next-paint'),
      fcp: extractAuditMs(audits, 'first-contentful-paint'),
      ttfb: extractAuditMs(audits, 'server-response-time'),
    };
  } catch (err) {
    return {
      url,
      strategy,
      fetchedAt,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function runBatch(
  items: Array<{ url: string; strategy: 'mobile' | 'desktop' }>
): Promise<PageSpeedResult[]> {
  const results: PageSpeedResult[] = [];
  for (let i = 0; i < items.length; i += CONCURRENCY) {
    const batch = items.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(batch.map((item) => runPsi(item.url, item.strategy)));
    results.push(...batchResults);
    // Polite delay between batches to avoid rate limiting
    if (i + CONCURRENCY < items.length) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  return results;
}

export async function runPageSpeedReport(
  origin = 'https://allscaff.uk',
  strategy: 'mobile' | 'desktop' = 'mobile'
): Promise<PageSpeedReport> {
  const items = PSI_PAGES.map((path) => ({
    url: origin + path,
    strategy,
  }));

  try {
    const results = await runBatch(items);
    return { results };
  } catch (err) {
    return {
      results: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
