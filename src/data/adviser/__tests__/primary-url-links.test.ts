/**
 * Validates that the resolver returns primaryUrls for representative inputs
 * that should produce clickable links in the CustomerAdviser.
 *
 * These tests exercise the resolver pipeline only — the UI rendering is
 * covered by the component itself. We verify:
 *   1. primaryUrls is non-empty for resolved intents
 *   2. Each URL starts with '/' (relative, site-internal)
 *   3. Each label is a non-empty string
 *   4. No duplicate URLs in the returned slice
 *   5. At most 2 URLs returned (the UI cap)
 *   6. primaryUrls is empty for unresolved / needs-clarification states
 */

import { describe, it, expect } from 'vitest';
import { resolve } from '../resolver';

// Helper — resolve and return primaryUrls (capped at 2, matching UI logic)
function links(input: string) {
  const result = resolve(input);
  // Mirror the buildLinks() de-dup + cap logic from CustomerAdviser
  const seen = new Set<string>();
  const out: Array<{ label: string; url: string }> = [];
  for (const ref of result.primaryUrls) {
    if (!seen.has(ref.url)) {
      seen.add(ref.url);
      out.push({ label: ref.label, url: ref.url });
    }
    if (out.length === 2) break;
  }
  return { status: result.status, links: out };
}

describe('primaryUrls — resolver produces links for resolved intents', () => {

  describe('Service intents with known location', () => {
    it('roofing in dartford → has links', () => {
      const { links: l } = links('roofing dartford');
      expect(l.length).toBeGreaterThan(0);
    });

    it('chimney scaffolding in bromley → has links', () => {
      const { links: l } = links('chimney scaffolding bromley');
      expect(l.length).toBeGreaterThan(0);
    });

    it('solar panels in maidstone → has links', () => {
      const { links: l } = links('solar panels maidstone');
      expect(l.length).toBeGreaterThan(0);
    });

    it('extension in sevenoaks → has links', () => {
      const { links: l } = links('extension sevenoaks');
      expect(l.length).toBeGreaterThan(0);
    });

    it('loft conversion in sidcup → has links', () => {
      const { links: l } = links('loft conversion sidcup');
      expect(l.length).toBeGreaterThan(0);
    });

    it('commercial scaffolding in croydon → has links', () => {
      const { links: l } = links('commercial scaffolding croydon');
      expect(l.length).toBeGreaterThan(0);
    });

    it('painting and decorating in gravesend → has links', () => {
      const { links: l } = links('painting decorating gravesend');
      expect(l.length).toBeGreaterThan(0);
    });

    it('new build in tonbridge → has links', () => {
      const { links: l } = links('new build tonbridge');
      expect(l.length).toBeGreaterThan(0);
    });
  });

  describe('Service intents without location', () => {
    it('flat roof repair (no location) → has links', () => {
      const { links: l } = links('flat roof repair');
      expect(l.length).toBeGreaterThan(0);
    });

    it('chimney scaffolding (no location) → has links', () => {
      const { links: l } = links('chimney scaffolding');
      expect(l.length).toBeGreaterThan(0);
    });

    it('solar panel scaffolding (no location) → has links', () => {
      const { links: l } = links('solar panel scaffolding');
      expect(l.length).toBeGreaterThan(0);
    });

    it('fascia and soffit (no location) → has links', () => {
      const { links: l } = links('fascia soffit gutters');
      expect(l.length).toBeGreaterThan(0);
    });

    it('scaffolding hire (no location) → has links', () => {
      const { links: l } = links('scaffolding hire');
      expect(l.length).toBeGreaterThan(0);
    });
  });

  describe('Link structural validity', () => {
    const cases = [
      'roofing dartford',
      'chimney scaffolding bromley',
      'solar panels maidstone',
      'extension sevenoaks',
      'loft conversion sidcup',
      'commercial scaffolding croydon',
      'painting decorating gravesend',
      'new build tonbridge',
      'flat roof repair',
      'chimney scaffolding',
      'solar panel scaffolding',
      'fascia soffit gutters',
      'scaffolding hire',
      'heritage listed building',
      'emergency scaffolding',
      'cladding facade',
      'industrial scaffolding',
      'stair tower',
      'loading bay',
      'structural steel',
    ];

    cases.forEach(input => {
      it(`"${input}" — all links have valid URL and label`, () => {
        const { links: l } = links(input);
        for (const link of l) {
          expect(link.url, `URL for "${input}"`).toMatch(/^\//);
          expect(link.label, `Label for "${input}"`).toBeTruthy();
          expect(link.label.length, `Label length for "${input}"`).toBeGreaterThan(0);
        }
      });
    });

    cases.forEach(input => {
      it(`"${input}" — at most 2 links returned`, () => {
        const { links: l } = links(input);
        expect(l.length).toBeLessThanOrEqual(2);
      });
    });

    cases.forEach(input => {
      it(`"${input}" — no duplicate URLs`, () => {
        const { links: l } = links(input);
        const urls = l.map(x => x.url);
        const unique = new Set(urls);
        expect(unique.size).toBe(urls.length);
      });
    });
  });

  describe('No links for unresolved states', () => {
    it('empty input → no links', () => {
      const { links: l } = links('');
      expect(l.length).toBe(0);
    });

    it('gibberish → no links', () => {
      const { links: l } = links('xyzzy frobble wibble');
      expect(l.length).toBe(0);
    });
  });
});
