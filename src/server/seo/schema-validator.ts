/**
 * SEO Monitor — JSON-LD structured data validator
 *
 * Fetches rendered HTML for each page, extracts all application/ld+json
 * script blocks, parses the JSON, and validates required properties for
 * common schema.org types.
 *
 * This does NOT rewrite or repair schema — it only reports issues.
 * Validation rules are conservative: only clearly required properties
 * per schema.org spec are flagged as errors; missing recommended
 * properties are flagged as warnings.
 */

import type { SchemaValidationIssue, SchemaValidationReport } from './types.js';

const CANONICAL_ORIGIN = 'https://allscaff.uk';
const CONCURRENCY = 4;
const REQUEST_TIMEOUT_MS = 15_000;

// Required and recommended properties per @type
const SCHEMA_RULES: Record<string, {
  required: string[];
  recommended: string[];
}> = {
  Organization: {
    required: ['name', 'url'],
    recommended: ['telephone', 'address', 'logo'],
  },
  LocalBusiness: {
    required: ['name', 'url', 'address'],
    recommended: ['telephone', 'openingHours', 'geo'],
  },
  WebSite: {
    required: ['name', 'url'],
    recommended: ['potentialAction'],
  },
  WebPage: {
    required: ['name', 'url'],
    recommended: ['description', 'breadcrumb'],
  },
  BreadcrumbList: {
    required: ['itemListElement'],
    recommended: [],
  },
  FAQPage: {
    required: ['mainEntity'],
    recommended: [],
  },
  Service: {
    required: ['name'],
    recommended: ['description', 'provider', 'areaServed'],
  },
  Product: {
    required: ['name'],
    recommended: ['description', 'offers'],
  },
  Article: {
    required: ['headline', 'author'],
    recommended: ['datePublished', 'image'],
  },
  BlogPosting: {
    required: ['headline', 'author'],
    recommended: ['datePublished', 'image'],
  },
};

function extractJsonLdBlocks(html: string): unknown[] {
  const blocks: unknown[] = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    try {
      const parsed: unknown = JSON.parse(match[1]);
      blocks.push(parsed);
    } catch {
      blocks.push({ _parseError: true, _raw: match[1].slice(0, 100) });
    }
  }
  return blocks;
}

function flattenGraph(block: unknown): unknown[] {
  if (!block || typeof block !== 'object') return [];
  const obj = block as Record<string, unknown>;
  if (Array.isArray(obj['@graph'])) {
    return (obj['@graph'] as unknown[]).flatMap((item) => flattenGraph(item));
  }
  if (Array.isArray(block)) {
    return (block as unknown[]).flatMap((item) => flattenGraph(item));
  }
  return [block];
}

function getType(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const obj = node as Record<string, unknown>;
  const t = obj['@type'];
  if (Array.isArray(t)) return (t[0] as string) ?? '';
  return typeof t === 'string' ? t : '';
}

function hasProperty(node: Record<string, unknown>, prop: string): boolean {
  const val = node[prop];
  if (val === undefined || val === null) return false;
  if (typeof val === 'string' && val.trim() === '') return false;
  if (Array.isArray(val) && val.length === 0) return false;
  return true;
}

function validateNode(
  url: string,
  node: unknown,
  issues: SchemaValidationIssue[]
): string | null {
  if (!node || typeof node !== 'object') return null;
  const obj = node as Record<string, unknown>;

  // Parse error
  if (obj['_parseError']) {
    issues.push({
      url,
      schemaType: 'unknown',
      severity: 'error',
      message: `JSON-LD parse error: ${String(obj['_raw'])}`,
    });
    return null;
  }

  const schemaType = getType(node);
  if (!schemaType) {
    issues.push({
      url,
      schemaType: 'unknown',
      severity: 'warning',
      message: 'JSON-LD block missing @type property',
    });
    return null;
  }

  // Check @context on root nodes
  if (!obj['@context'] && !obj['@id']) {
    issues.push({
      url,
      schemaType,
      severity: 'warning',
      message: `${schemaType}: missing @context`,
    });
  }

  const rules = SCHEMA_RULES[schemaType];
  if (!rules) return schemaType; // Unknown type — not an error, just unvalidated

  for (const prop of rules.required) {
    if (!hasProperty(obj, prop)) {
      issues.push({
        url,
        schemaType,
        severity: 'error',
        message: `${schemaType}: missing required property "${prop}"`,
        path: prop,
      });
    }
  }

  for (const prop of rules.recommended) {
    if (!hasProperty(obj, prop)) {
      issues.push({
        url,
        schemaType,
        severity: 'warning',
        message: `${schemaType}: missing recommended property "${prop}"`,
        path: prop,
      });
    }
  }

  // Type-specific checks
  if (schemaType === 'BreadcrumbList') {
    const items = obj['itemListElement'];
    if (Array.isArray(items)) {
      items.forEach((item: unknown, idx: number) => {
        if (!item || typeof item !== 'object') return;
        const li = item as Record<string, unknown>;
        if (!hasProperty(li, 'position')) {
          issues.push({
            url,
            schemaType: 'ListItem',
            severity: 'error',
            message: `BreadcrumbList item[${idx}]: missing "position"`,
            path: `itemListElement[${idx}].position`,
          });
        }
        if (!hasProperty(li, 'name')) {
          issues.push({
            url,
            schemaType: 'ListItem',
            severity: 'error',
            message: `BreadcrumbList item[${idx}]: missing "name"`,
            path: `itemListElement[${idx}].name`,
          });
        }
      });
    }
  }

  if (schemaType === 'FAQPage') {
    const entities = obj['mainEntity'];
    if (Array.isArray(entities)) {
      entities.forEach((q: unknown, idx: number) => {
        if (!q || typeof q !== 'object') return;
        const qObj = q as Record<string, unknown>;
        if (!hasProperty(qObj, 'name')) {
          issues.push({
            url,
            schemaType: 'Question',
            severity: 'error',
            message: `FAQPage question[${idx}]: missing "name" (the question text)`,
            path: `mainEntity[${idx}].name`,
          });
        }
        const answer = qObj['acceptedAnswer'];
        if (!answer || typeof answer !== 'object') {
          issues.push({
            url,
            schemaType: 'Question',
            severity: 'error',
            message: `FAQPage question[${idx}]: missing "acceptedAnswer"`,
            path: `mainEntity[${idx}].acceptedAnswer`,
          });
        } else {
          const ans = answer as Record<string, unknown>;
          if (!hasProperty(ans, 'text')) {
            issues.push({
              url,
              schemaType: 'Answer',
              severity: 'error',
              message: `FAQPage question[${idx}].acceptedAnswer: missing "text"`,
              path: `mainEntity[${idx}].acceptedAnswer.text`,
            });
          }
        }
      });
    }
  }

  return schemaType;
}

async function validatePage(path: string): Promise<{
  url: string;
  issues: SchemaValidationIssue[];
  typesFound: string[];
  hasSchema: boolean;
}> {
  const url = CANONICAL_ORIGIN + path;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(url, {
        headers: { 'User-Agent': 'AllScaff-SEO-Monitor/1.0', Accept: 'text/html' },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (!res.ok) {
      return { url, issues: [], typesFound: [], hasSchema: false };
    }

    const html = await res.text();
    const blocks = extractJsonLdBlocks(html);

    if (blocks.length === 0) {
      return { url, issues: [], typesFound: [], hasSchema: false };
    }

    const issues: SchemaValidationIssue[] = [];
    const typesFound: string[] = [];

    for (const block of blocks) {
      const nodes = flattenGraph(block);
      for (const node of nodes) {
        const type = validateNode(url, node, issues);
        if (type) typesFound.push(type);
      }
    }

    return { url, issues, typesFound, hasSchema: true };
  } catch {
    return { url, issues: [], typesFound: [], hasSchema: false };
  }
}

export async function runSchemaValidation(
  paths: string[]
): Promise<SchemaValidationReport> {
  const allIssues: SchemaValidationIssue[] = [];
  const schemaTypesFound: Record<string, number> = {};
  let pagesWithSchema = 0;
  const pagesWithErrorsSet = new Set<string>();

  // Process in batches
  for (let i = 0; i < paths.length; i += CONCURRENCY) {
    const batch = paths.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map((p) => validatePage(p)));

    for (const result of results) {
      if (result.hasSchema) pagesWithSchema++;
      for (const type of result.typesFound) {
        schemaTypesFound[type] = (schemaTypesFound[type] ?? 0) + 1;
      }
      for (const issue of result.issues) {
        allIssues.push(issue);
        if (issue.severity === 'error') pagesWithErrorsSet.add(result.url);
      }
    }
  }

  return {
    issues: allIssues,
    pagesChecked: paths.length,
    pagesWithSchema,
    pagesWithErrors: pagesWithErrorsSet.size,
    schemaTypesFound,
  };
}
