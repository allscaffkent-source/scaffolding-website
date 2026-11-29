/**
 * SEO Monitor — Google Search Console API client
 *
 * Token exchange: The GSC skill stores a durable token ID in the
 * GOOGLE_SEARCH_CONSOLE_TOKEN_ID secret. The Airo platform exposes a
 * server-side proxy at /api/oauth/token (relative to the app origin) that
 * exchanges this ID for a live Google access token, handling refresh
 * automatically. We call this proxy from the server side.
 *
 * If the proxy is unavailable we fall back to a direct attempt using the
 * token ID as a bearer token (works if the platform stores the raw token
 * rather than an opaque ID), and surface a clear error either way.
 */

import { getSecret } from '#airo/secrets';
import type { GscPageMetrics, GscDelta, GscReport } from './types.js';

const GSC_SITE_URL = 'https://allscaff.uk/';
const SEARCH_ANALYTICS_ENDPOINT =
  'https://searchconsole.googleapis.com/webmasters/v3/sites/' +
  encodeURIComponent(GSC_SITE_URL) +
  '/searchAnalytics/query';
const URL_INSPECTION_ENDPOINT =
  'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';

// The Airo platform token proxy — exchanges the stored token ID for a live
// Google OAuth access token. Called server-side only.
const AIRO_TOKEN_PROXY =
  'https://oauth2.airoapp.ai/v1/token';

interface AiroTokenResponse {
  access_token: string;
  token_type?: string;
  expires_in?: number;
}

async function getAccessToken(): Promise<string> {
  const tokenId = getSecret('GOOGLE_SEARCH_CONSOLE_TOKEN_ID');
  if (!tokenId) {
    throw new Error(
      'GOOGLE_SEARCH_CONSOLE_TOKEN_ID secret not configured. ' +
      'Connect Google Search Console in the builder first.'
    );
  }

  // Attempt the Airo platform token proxy
  try {
    const res = await fetch(
      AIRO_TOKEN_PROXY + '?tokenId=' + encodeURIComponent(tokenId),
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (res.ok) {
      const data = await res.json() as AiroTokenResponse;
      if (data.access_token) return data.access_token;
    }
    // Proxy returned non-OK — fall through to direct attempt
    const body = await res.text().catch(() => '');
    throw new Error(`Token proxy HTTP ${res.status}: ${body.slice(0, 200)}`);
  } catch (proxyErr) {
    // If the proxy itself is unreachable (ECONNREFUSED, DNS, etc.) try using
    // the stored value directly — the platform may store the raw token.
    // This is a best-effort fallback; if it fails too we surface both errors.
    const proxyMsg = proxyErr instanceof Error ? proxyErr.message : String(proxyErr);

    // Only attempt direct use if the tokenId looks like a Google access token
    // (starts with "ya29.") — opaque IDs should not be sent to Google directly.
    if (tokenId.startsWith('ya29.')) {
      return tokenId;
    }

    throw new Error(
      `GSC token exchange failed. Proxy error: ${proxyMsg}. ` +
      `The token ID (${tokenId.slice(0, 8)}…) does not look like a raw access token. ` +
      `Reconnect Google Search Console in the builder to refresh the token.`
    );
  }
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function periodLabel(start: Date, end: Date): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

interface SearchAnalyticsRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface SearchAnalyticsResponse {
  rows?: SearchAnalyticsRow[];
  error?: { message: string; code?: number };
}

async function querySearchAnalytics(
  token: string,
  startDate: string,
  endDate: string,
  rowLimit = 1000
): Promise<GscPageMetrics[]> {
  const body = {
    startDate,
    endDate,
    dimensions: ['page'],
    rowLimit,
    dataState: 'all',
  };
  const res = await fetch(SEARCH_ANALYTICS_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    // Surface the full Google error message — it's always actionable
    throw new Error(`Search Analytics API HTTP ${res.status}: ${text.slice(0, 400)}`);
  }
  const data = await res.json() as SearchAnalyticsResponse;
  if (data.error) {
    throw new Error(`Search Analytics API error ${data.error.code ?? ''}: ${data.error.message}`);
  }
  return (data.rows ?? []).map((row) => ({
    url: row.keys[0] ?? '',
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.ctr,
    position: row.position,
  }));
}

function buildMetricsMap(rows: GscPageMetrics[]): Map<string, GscPageMetrics> {
  const map = new Map<string, GscPageMetrics>();
  for (const row of rows) map.set(row.url, row);
  return map;
}

function computeDeltas(
  current: GscPageMetrics[],
  previous: GscPageMetrics[]
): { regressions: GscDelta[]; improvements: GscDelta[] } {
  const prevMap = buildMetricsMap(previous);
  const regressions: GscDelta[] = [];
  const improvements: GscDelta[] = [];

  for (const curr of current) {
    const prev = prevMap.get(curr.url);
    if (!prev) continue;
    const positionDelta = curr.position - prev.position; // positive = worse
    const impressionsDelta = curr.impressions - prev.impressions;
    const clicksDelta = curr.clicks - prev.clicks;

    const delta: GscDelta = {
      url: curr.url,
      clicksDelta,
      impressionsDelta,
      positionDelta,
      currentPosition: curr.position,
      previousPosition: prev.position,
    };

    // Regression: position worsened >3 places OR impressions dropped >30%
    const positionRegressed = positionDelta > 3;
    const impressionsDropped =
      prev.impressions > 10 && impressionsDelta < -(prev.impressions * 0.3);

    // Improvement: position improved >3 places OR impressions grew >30%
    const positionImproved = positionDelta < -3;
    const impressionsGrew =
      prev.impressions > 10 && impressionsDelta > prev.impressions * 0.3;

    if (positionRegressed || impressionsDropped) {
      regressions.push(delta);
    } else if (positionImproved || impressionsGrew) {
      improvements.push(delta);
    }
  }

  return {
    regressions: regressions.sort((a, b) => b.positionDelta - a.positionDelta),
    improvements: improvements.sort((a, b) => a.positionDelta - b.positionDelta),
  };
}

export async function fetchGscReport(sitemapPaths: string[]): Promise<GscReport> {
  const now = new Date();
  // GSC data lags ~3 days
  const currentEnd = new Date(now);
  currentEnd.setDate(currentEnd.getDate() - 3);
  const currentStart = new Date(currentEnd);
  currentStart.setDate(currentStart.getDate() - 27); // 28-day window

  const previousEnd = new Date(currentStart);
  previousEnd.setDate(previousEnd.getDate() - 1);
  const previousStart = new Date(previousEnd);
  previousStart.setDate(previousStart.getDate() - 27);

  const emptyResult = (error: string, tokenError = false): GscReport => ({
    regressions: [],
    improvements: [],
    topPages: [],
    zeroImpressionPages: [],
    totalClicks: 0,
    totalImpressions: 0,
    avgPosition: 0,
    error,
    tokenError,
    periodCurrent: periodLabel(currentStart, currentEnd),
    periodPrevious: periodLabel(previousStart, previousEnd),
  });

  let token: string;
  try {
    token = await getAccessToken();
  } catch (err) {
    return emptyResult(
      err instanceof Error ? err.message : String(err),
      true
    );
  }

  try {
    const [currentRows, previousRows] = await Promise.all([
      querySearchAnalytics(token, formatDate(currentStart), formatDate(currentEnd)),
      querySearchAnalytics(token, formatDate(previousStart), formatDate(previousEnd)),
    ]);

    const { regressions, improvements } = computeDeltas(currentRows, previousRows);

    const topPages = [...currentRows]
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 50);

    const totalClicks = currentRows.reduce((s, r) => s + r.clicks, 0);
    const totalImpressions = currentRows.reduce((s, r) => s + r.impressions, 0);
    const avgPosition =
      currentRows.length > 0
        ? currentRows.reduce((s, r) => s + r.position, 0) / currentRows.length
        : 0;

    // Pages in sitemap with zero impressions this period
    const currentUrls = new Set(currentRows.map((r) => r.url));
    const siteOrigin = 'https://allscaff.uk';
    const zeroImpressionPages = sitemapPaths
      .map((p) => siteOrigin + p)
      .filter((u) => !currentUrls.has(u) && !currentUrls.has(u + '/'));

    return {
      regressions,
      improvements,
      topPages,
      zeroImpressionPages,
      totalClicks,
      totalImpressions,
      avgPosition,
      periodCurrent: periodLabel(currentStart, currentEnd),
      periodPrevious: periodLabel(previousStart, previousEnd),
    };
  } catch (err) {
    return emptyResult(err instanceof Error ? err.message : String(err));
  }
}

/** Inspect a single URL via the GSC URL Inspection API */
export async function inspectUrl(pageUrl: string): Promise<{
  verdict: string;
  indexingState: string;
  lastCrawlTime?: string;
  coverageState?: string;
  robotsTxtState?: string;
  indexingAllowed?: boolean;
  error?: string;
}> {
  let token: string;
  try {
    token = await getAccessToken();
  } catch (err) {
    return {
      verdict: 'ERROR',
      indexingState: 'UNKNOWN',
      error: err instanceof Error ? err.message : String(err),
    };
  }

  try {
    const res = await fetch(URL_INSPECTION_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inspectionUrl: pageUrl, siteUrl: GSC_SITE_URL }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return {
        verdict: 'ERROR',
        indexingState: 'UNKNOWN',
        error: `HTTP ${res.status}: ${text.slice(0, 300)}`,
      };
    }
    const data = await res.json() as {
      inspectionResult?: {
        indexStatusResult?: {
          verdict?: string;
          indexingState?: string;
          lastCrawlTime?: string;
          coverageState?: string;
          robotsTxtState?: string;
          indexingAllowed?: boolean;
        };
      };
    };
    const r = data.inspectionResult?.indexStatusResult ?? {};
    return {
      verdict: r.verdict ?? 'UNKNOWN',
      indexingState: r.indexingState ?? 'UNKNOWN',
      lastCrawlTime: r.lastCrawlTime,
      coverageState: r.coverageState,
      robotsTxtState: r.robotsTxtState,
      indexingAllowed: r.indexingAllowed,
    };
  } catch (err) {
    return {
      verdict: 'ERROR',
      indexingState: 'UNKNOWN',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/** Quick connectivity test — returns token exchange result without calling GSC */
export async function testGscConnection(): Promise<{
  ok: boolean;
  tokenObtained: boolean;
  apiReachable?: boolean;
  rowCount?: number;
  error?: string;
}> {
  let token: string;
  try {
    token = await getAccessToken();
  } catch (err) {
    return {
      ok: false,
      tokenObtained: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }

  // Try a minimal 1-row query to confirm the token works against the real API
  try {
    const now = new Date();
    const end = new Date(now);
    end.setDate(end.getDate() - 3);
    const start = new Date(end);
    start.setDate(start.getDate() - 6); // 7-day window, minimal data

    const rows = await querySearchAnalytics(token, formatDate(start), formatDate(end), 5);
    return { ok: true, tokenObtained: true, apiReachable: true, rowCount: rows.length };
  } catch (err) {
    return {
      ok: false,
      tokenObtained: true,
      apiReachable: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
