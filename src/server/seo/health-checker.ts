/**
 * SEO Monitor — internal health checker
 * Uses GET requests (not HEAD) to inspect rendered HTML.
 * Captures HTTP status, canonical, H1, meta title/description, and schema presence.
 */

import type { UrlHealthResult, HealthReport } from './types.js';

const CANONICAL_ORIGIN = 'https://allscaff.uk';
const REQUEST_TIMEOUT_MS = 15_000;
const CONCURRENCY = 4;

const RE_CANONICAL_A = /rel=["']canonical["'][^>]*href=["']([^"']+)["']/i;
const RE_CANONICAL_B = /href=["']([^"']+)["'][^>]*rel=["']canonical["']/i;
const RE_H1_CLOSE = /<\/h1>/i;
const RE_TITLE_CLOSE = /<\/title>/i;
const RE_META_DESC_A = /name=["']description["'][^>]*content=["']([^"']*)/i;
const RE_META_DESC_B = /content=["']([^"']*)[^>]*name=["']description["']/i;
const RE_INNER_TAGS = /<[^>]+>/g;
const RE_JSON_LD = /type=["']application\/ld\+json["']/i;
const RE_SCHEMA_TYPE = /"@type"\s*:\s*"([^"]+)"/g;

function extractCanonical(html: string): string | undefined {
  const m = RE_CANONICAL_A.exec(html) ?? RE_CANONICAL_B.exec(html);
  return m?.[1];
}

function extractH1(html: string): string {
  const openMatch = /<h1[^>]*>/i.exec(html);
  if (!openMatch) return '';
  const afterOpen = openMatch.index + openMatch[0].length;
  const closeIdx = html.search(RE_H1_CLOSE);
  if (closeIdx === -1 || closeIdx <= afterOpen) return '';
  return html.slice(afterOpen, closeIdx).replace(RE_INNER_TAGS, '').trim();
}

function extractTitle(html: string): string {
  const openMatch = /<title[^>]*>/i.exec(html);
  if (!openMatch) return '';
  const afterOpen = openMatch.index + openMatch[0].length;
  const closeIdx = html.search(RE_TITLE_CLOSE);
  if (closeIdx === -1 || closeIdx <= afterOpen) return '';
  return html.slice(afterOpen, closeIdx).trim();
}

function extractMetaDescription(html: string): string {
  const m = RE_META_DESC_A.exec(html) ?? RE_META_DESC_B.exec(html);
  return m?.[1]?.trim() ?? '';
}

function extractSchemaTypes(html: string): string[] {
  const types: string[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(RE_SCHEMA_TYPE.source, 'g');
  while ((m = re.exec(html)) !== null) {
    if (m[1]) types.push(m[1]);
  }
  return [...new Set(types)];
}

async function checkUrl(url: string): Promise<UrlHealthResult> {
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'User-Agent': 'AllScaff-SEO-Monitor/1.0', Accept: 'text/html' },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    const latencyMs = Date.now() - start;
    const status = response.status;

    if (status >= 300 && status < 400) {
      return {
        url,
        status,
        redirectTo: response.headers.get('location') ?? undefined,
        latencyMs,
      };
    }
    if (status >= 400) return { url, status, latencyMs };

    const html = await response.text();
    const canonical = extractCanonical(html);
    const h1 = extractH1(html);
    const metaTitle = extractTitle(html);
    const metaDescription = extractMetaDescription(html);
    const schemaTypes = extractSchemaTypes(html);

    const normalise = (u: string) => u.replace(/\/+$/, '').toLowerCase();
    const canonicalOk = canonical ? normalise(canonical) === normalise(url) : false;

    return {
      url,
      status,
      canonicalOk,
      canonicalFound: canonical,
      h1,
      metaTitle,
      metaTitleLength: metaTitle.length,
      metaDescription,
      metaDescriptionLength: metaDescription.length,
      hasSchema: schemaTypes.length > 0,
      schemaTypes,
      latencyMs,
    };
  } catch (err) {
    return {
      url,
      status: 0,
      error: err instanceof Error ? err.message : String(err),
      latencyMs: Date.now() - start,
    };
  }
}

async function checkBatch(urls: string[]): Promise<UrlHealthResult[]> {
  const results: UrlHealthResult[] = [];
  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    const batchResults = await Promise.all(
      urls.slice(i, i + CONCURRENCY).map(checkUrl)
    );
    results.push(...batchResults);
  }
  return results;
}

async function checkSitemap(): Promise<{ ok: boolean; count: number; error?: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(CANONICAL_ORIGIN + '/sitemap.xml', {
        signal: controller.signal,
        headers: { 'User-Agent': 'AllScaff-SEO-Monitor/1.0' },
      });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) return { ok: false, count: 0, error: `HTTP ${res.status}` };
    const xml = await res.text();
    const count = (xml.match(/<loc>/g) ?? []).length;
    return { ok: count > 0, count };
  } catch (err) {
    return {
      ok: false,
      count: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function runHealthCheck(paths: string[]): Promise<HealthReport> {
  const urls = paths.map((p) => CANONICAL_ORIGIN + p);
  const [results, sitemapResult] = await Promise.all([
    checkBatch(urls),
    checkSitemap(),
  ]);

  const ok: UrlHealthResult[] = [];
  const broken: UrlHealthResult[] = [];
  const redirects: UrlHealthResult[] = [];
  const missingCanonical: UrlHealthResult[] = [];
  const missingH1: UrlHealthResult[] = [];
  const missingSchema: UrlHealthResult[] = [];
  const longTitles: UrlHealthResult[] = [];
  const longDescriptions: UrlHealthResult[] = [];

  for (const r of results) {
    if (r.status === 0 || r.status >= 400) {
      broken.push(r);
    } else if (r.status >= 300) {
      redirects.push(r);
    } else {
      ok.push(r);
      if (!r.canonicalOk) missingCanonical.push(r);
      if (!r.h1) missingH1.push(r);
      if (!r.hasSchema) missingSchema.push(r);
      if ((r.metaTitleLength ?? 0) > 60) longTitles.push(r);
      if ((r.metaDescriptionLength ?? 0) > 160) longDescriptions.push(r);
    }
  }

  return {
    ok,
    broken,
    redirects,
    missingCanonical,
    missingH1,
    missingSchema,
    longTitles,
    longDescriptions,
    sitemapOk: sitemapResult.ok,
    sitemapUrlCount: sitemapResult.count,
    sitemapError: sitemapResult.error,
  };
}
