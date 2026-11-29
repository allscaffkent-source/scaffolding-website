/**
 * SEO Monitor - Screaming Frog CSV import parser
 *
 * Parses CSV exports from Screaming Frog SEO Spider.
 * Expected export tabs: internal_all, response_codes, page_titles,
 * meta_description, h1, canonical, structured_data.
 *
 * Files should be placed in /private/seo-audits/ before importing.
 */

import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { ScreamingFrogReport, ScreamingFrogIssue } from './types.js';

const AUDIT_DIR = '/private/seo-audits';

/** Minimal CSV parser — handles quoted fields with commas */
function parseCsv(raw: string): Record<string, string>[] {
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  if (lines.length < 2) return [];
  const headers = splitCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => { row[h.trim()] = (values[idx] ?? '').trim(); });
    rows.push(row);
  }
  return rows;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else { inQuotes = !inQuotes; }
    } else if (ch === ',' && !inQuotes) {
      result.push(current); current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

async function readCsvFile(filename: string): Promise<Record<string, string>[]> {
  try {
    const raw = await readFile(join(AUDIT_DIR, filename), 'utf-8');
    return parseCsv(raw);
  } catch {
    return [];
  }
}

function urlField(row: Record<string, string>): string {
  return row['Address'] ?? row['URL'] ?? row['Source'] ?? '';
}

export async function listAuditFiles(): Promise<string[]> {
  try {
    const entries = await readdir(AUDIT_DIR);
    return entries.filter((f) => f.endsWith('.csv')).sort();
  } catch {
    return [];
  }
}

export async function importScreamingFrogCsvs(): Promise<ScreamingFrogReport> {
  const files = await listAuditFiles();
  const importedAt = new Date().toISOString();

  // Find the relevant CSV files by name pattern
  const find = (pattern: string) =>
    files.find((f) => f.toLowerCase().includes(pattern)) ?? '';

  const [allRows, titlesRows, descRows, h1Rows, canonicalRows, schemaRows] =
    await Promise.all([
      readCsvFile(find('internal_all') || find('all_inlinks') || find('response_codes')),
      readCsvFile(find('page_titles') || find('titles')),
      readCsvFile(find('meta_description') || find('descriptions')),
      readCsvFile(find('h1')),
      readCsvFile(find('canonical')),
      readCsvFile(find('structured_data') || find('schema')),
    ]);

  // Broken links: 4xx/5xx from response_codes or internal_all
  const brokenLinks: ScreamingFrogIssue[] = allRows
    .filter((r) => {
      const code = parseInt(r['Status Code'] ?? r['Status'] ?? '0', 10);
      return code >= 400;
    })
    .map((r) => ({
      url: urlField(r),
      issue: 'HTTP ' + (r['Status Code'] ?? r['Status'] ?? 'error'),
      detail: r['Status'] ?? r['Status Code'],
    }));

  // Duplicate titles
  const titleCounts = new Map<string, string[]>();
  for (const r of titlesRows) {
    const title = r['Title 1'] ?? r['Title'] ?? '';
    if (!title) continue;
    const existing = titleCounts.get(title) ?? [];
    existing.push(urlField(r));
    titleCounts.set(title, existing);
  }
  const duplicateTitles: ScreamingFrogIssue[] = [];
  for (const [title, urls] of Array.from(titleCounts.entries())) {
    if (urls.length > 1) {
      for (const url of urls) {
        duplicateTitles.push({ url, issue: 'Duplicate title', detail: title });
      }
    }
  }

  // Duplicate / missing descriptions
  const descCounts = new Map<string, string[]>();
  const missingDescriptions: ScreamingFrogIssue[] = [];
  for (const r of descRows) {
    const desc = r['Meta Description 1'] ?? r['Meta Description'] ?? '';
    const url = urlField(r);
    if (!desc) { missingDescriptions.push({ url, issue: 'Missing meta description' }); continue; }
    const existing = descCounts.get(desc) ?? [];
    existing.push(url);
    descCounts.set(desc, existing);
  }
  const duplicateDescriptions: ScreamingFrogIssue[] = [];
  for (const [desc, urls] of Array.from(descCounts.entries())) {
    if (urls.length > 1) {
      for (const url of urls) {
        duplicateDescriptions.push({ url, issue: 'Duplicate description', detail: desc.slice(0, 80) });
      }
    }
  }

  // Missing H1
  const missingH1: ScreamingFrogIssue[] = h1Rows
    .filter((r) => !(r['H1-1'] ?? r['H1'] ?? '').trim())
    .map((r) => ({ url: urlField(r), issue: 'Missing H1' }));

  // Canonical mismatches
  const canonicalMismatches: ScreamingFrogIssue[] = canonicalRows
    .filter((r) => {
      const canonical = r['Canonical Link Element 1'] ?? r['Canonical'] ?? '';
      const url = urlField(r);
      if (!canonical || !url) return false;
      const norm = (u: string) => u.replace(/\/+$/, '').toLowerCase();
      return norm(canonical) !== norm(url);
    })
    .map((r) => ({
      url: urlField(r),
      issue: 'Canonical mismatch',
      detail: r['Canonical Link Element 1'] ?? r['Canonical'],
    }));

  // Schema errors
  const schemaErrors: ScreamingFrogIssue[] = schemaRows
    .filter((r) => (r['Errors'] ?? r['Error'] ?? '').trim())
    .map((r) => ({
      url: urlField(r),
      issue: 'Schema error',
      detail: r['Errors'] ?? r['Error'],
    }));

  return {
    importedAt,
    duplicateTitles,
    duplicateDescriptions,
    missingDescriptions,
    brokenLinks,
    canonicalMismatches,
    missingH1,
    schemaErrors,
    totalUrlsInCrawl: allRows.length || undefined,
  };
}
