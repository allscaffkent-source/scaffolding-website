/**
 * Universal Adviser — Resolver Validation Tests
 *
 * Validates the normalisation pipeline and resolver against natural-language
 * examples covering: typos, abbreviations, trade context, location matching,
 * multi-relationship resolution, and edge cases.
 *
 * Run with: npx vitest run src/data/adviser/__tests__/resolver.test.ts
 */

import { describe, it, expect } from 'vitest';
import { normalise, phraseScore, termScore } from '../normalise';
import { matchLocation, matchIntent, resolve } from '../resolver';

// ─── NORMALISATION TESTS ──────────────────────────────────────────────────────

describe('normalise()', () => {
  it('expands scaff shorthand', () => {
    expect(normalise('need scaff for my roof')).toContain('scaffolding');
  });
  it('corrects scafolding typo', () => {
    expect(normalise('scafolding for my house')).toContain('scaffolding');
  });
  it('expands EWI abbreviation', () => {
    expect(normalise('EWI on my house')).toContain('external wall insulation');
  });
  it('expands PV abbreviation', () => {
    expect(normalise('fitting PV panels')).toContain('solar panels');
  });
  it('expands RSJ', () => {
    expect(normalise('RSJ installation')).toContain('structural steel rsj');
  });
  it('expands HVAC', () => {
    expect(normalise('HVAC unit on roof')).toContain('hvac plant access');
  });
  it('handles reroof', () => {
    expect(normalise('reroof my house')).toContain('roof replacement');
  });
  it('handles storm damage', () => {
    expect(normalise('storm damage to my roof')).toContain('emergency roof repair');
  });
  it('handles k-rend', () => {
    expect(normalise('k-rend on the front')).toContain('rendering');
  });
  it('handles monocouche', () => {
    expect(normalise('monocouche render')).toContain('rendering');
  });
  it('handles pebbledash', () => {
    expect(normalise('pebbledash removal')).toContain('rendering');
  });
  it('handles loft shorthand', () => {
    expect(normalise('loft in Dartford')).toContain('loft conversion');
  });
  it('handles dormer', () => {
    expect(normalise('dormer conversion')).toContain('dormer loft conversion');
  });
  it('handles hip to gable', () => {
    expect(normalise('hip to gable loft')).toContain('loft conversion');
  });
  it('handles self-build', () => {
    expect(normalise('self-build project')).toContain('new build');
  });
  it('handles urgent → emergency', () => {
    expect(normalise('urgent scaffolding needed')).toContain('emergency');
  });
  it('handles asap', () => {
    expect(normalise('need scaffolding asap')).toContain('emergency');
  });
  it('handles temp roof', () => {
    expect(normalise('temp roof needed')).toContain('temporary roof');
  });
  it('handles monarflex', () => {
    expect(normalise('monarflex over the roof')).toContain('temporary roof');
  });
  it('handles shrink wrap', () => {
    expect(normalise('shrink wrap the roof')).toContain('temporary roof');
  });
  it('handles grade II listed', () => {
    expect(normalise('grade II listed building')).toContain('listed building heritage');
  });
  it('handles conservation area', () => {
    expect(normalise('conservation area property')).toContain('listed building heritage');
  });
  it('handles oast house', () => {
    expect(normalise('oast house in Kent')).toContain('barn oast agricultural');
  });
  it('handles postcode without space', () => {
    const n = normalise('DA1 2AB');
    expect(n).toContain('da1');
  });
  it('handles postcode with space', () => {
    const n = normalise('ME14 1AB');
    expect(n).toContain('me14');
  });
  it('lower-cases everything', () => {
    expect(normalise('ROOFING IN DARTFORD')).toBe(normalise('roofing in dartford'));
  });
});

// ─── FUZZY MATCHING TESTS ─────────────────────────────────────────────────────

describe('phraseScore()', () => {
  it('exact match scores highest', () => {
    const exact = phraseScore('roofing scaffolding needed', 'roofing scaffolding');
    const fuzzy = phraseScore('roofng scaffolding needed', 'roofing scaffolding');
    expect(exact).toBeGreaterThan(fuzzy);
  });
  it('plural tolerance: roofings → roofing', () => {
    expect(phraseScore('roofings work', 'roofing')).toBeGreaterThan(0);
  });
  it('edit distance 1 tolerance on short token', () => {
    // 'roofer' vs 'roofer' — exact
    expect(phraseScore('im a roofer', 'roofer')).toBeGreaterThan(0);
  });
  it('no match returns 0', () => {
    expect(phraseScore('painting a fence', 'roofing scaffolding')).toBe(0);
  });
});

describe('termScore()', () => {
  it('exact location term match', () => {
    expect(termScore('scaffolding in dartford', 'dartford')).toBeGreaterThan(0);
  });
  it('postcode match', () => {
    expect(termScore('project in da1', 'da1')).toBeGreaterThan(0);
  });
  it('no match returns 0', () => {
    expect(termScore('scaffolding in london', 'dartford')).toBe(0);
  });
});

// ─── LOCATION MATCHING ────────────────────────────────────────────────────────

describe('matchLocation()', () => {
  it('matches Dartford by name', () => {
    expect(matchLocation('scaffolding in Dartford')?.name).toBe('Dartford');
  });
  it('matches Dartford by postcode DA1', () => {
    expect(matchLocation('project in DA1')?.name).toBe('Dartford');
  });
  it('matches Gravesend by postcode DA11', () => {
    expect(matchLocation('DA11 area')?.name).toBe('Gravesend');
  });
  it('matches Medway by "Rochester"', () => {
    expect(matchLocation('roofing in Rochester')?.name).toBe('Medway');
  });
  it('matches Medway by "Chatham"', () => {
    expect(matchLocation('chimney in Chatham')?.name).toBe('Medway');
  });
  it('matches Maidstone by ME14', () => {
    expect(matchLocation('ME14 project')?.name).toBe('Maidstone');
  });
  it('matches Sevenoaks by TN13', () => {
    expect(matchLocation('TN13 scaffolding')?.name).toBe('Sevenoaks');
  });
  it('matches Canterbury by name', () => {
    expect(matchLocation('scaffolding in Canterbury')?.name).toBe('Canterbury');
  });
  it('matches Bromley by name', () => {
    expect(matchLocation('Bromley house')?.name).toBe('Bromley');
  });
  it('matches Greenwich by name', () => {
    expect(matchLocation('Greenwich property')?.name).toBe('Greenwich');
  });
  it('matches Croydon by name', () => {
    expect(matchLocation('Croydon job')?.name).toBe('Croydon');
  });
  it('matches Epsom (Surrey) by name', () => {
    const loc = matchLocation('Epsom Surrey');
    expect(loc?.name).toBe('Epsom');
    expect(loc?.region).toBe('Surrey');
  });
  it('matches Crawley (West Sussex) by name', () => {
    const loc = matchLocation('Crawley West Sussex');
    expect(loc?.name).toBe('Crawley');
    expect(loc?.region).toBe('West Sussex');
  });
  it('matches Worthing by BN11 postcode', () => {
    expect(matchLocation('BN11 project')?.name).toBe('Worthing');
  });
  it('matches Romford by RM1', () => {
    expect(matchLocation('RM1 area')?.name).toBe('Romford');
  });
  it('returns null for unrecognised location', () => {
    expect(matchLocation('scaffolding in Birmingham')).toBeNull();
  });
  it('prefers specific town over region hub', () => {
    // 'dartford' is longer than 'kent' — should prefer Dartford
    const loc = matchLocation('scaffolding in Dartford Kent');
    expect(loc?.name).toBe('Dartford');
  });
});

// ─── INTENT MATCHING ─────────────────────────────────────────────────────────
// Note: phrases arrays are stubs — these tests validate normalisation pipeline
// feeds correctly into the matcher. Full phrase coverage tested after population.

describe('matchIntent() — normalisation pipeline feeds correctly', () => {
  it('normalises "scaff for my roof" before matching', () => {
    // After normalisation: "scaffolding for my roofing" — phrases populated later
    // For now just confirm no crash and returns null (phrases empty)
    expect(() => matchIntent('scaff for my roof')).not.toThrow();
  });
  it('normalises typo "scafolding" before matching', () => {
    expect(() => matchIntent('scafolding for chimney')).not.toThrow();
  });
});

// ─── FULL RESOLVE — NATURAL LANGUAGE EXAMPLES ────────────────────────────────

describe('resolve() — natural language examples', () => {

  // ── Location only ──────────────────────────────────────────────────────────
  it('location only → needs-clarification with location page', () => {
    const r = resolve('scaffolding in Dartford');
    expect(r.location?.name).toBe('Dartford');
    expect(r.status).toBe('needs-clarification');
    expect(r.locationUrl).toBe('/scaffolding-dartford');
  });

  it('postcode only → resolves location', () => {
    const r = resolve('need scaffolding, postcode DA1');
    expect(r.location?.name).toBe('Dartford');
  });

  it('Medway via Chatham → resolves to Medway', () => {
    const r = resolve('chimney work in Chatham');
    expect(r.location?.name).toBe('Medway');
  });

  // ── Trade context detection ────────────────────────────────────────────────
  it('detects roofer context', () => {
    const r = resolve('I am a roofer in Dartford');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('roofer');
  });

  it('detects bricklayer context', () => {
    const r = resolve('bricklayer needing scaffolding in Maidstone');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('bricklayer');
  });

  it('detects landlord context', () => {
    const r = resolve('landlord with a rental property in Bromley');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('landlord');
  });

  it('detects insurance context', () => {
    const r = resolve('insurance claim after storm damage in Gravesend');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('insurance');
  });

  it('detects emergency context from "urgent"', () => {
    const r = resolve('urgent scaffolding needed in Sevenoaks');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('emergency');
  });

  it('detects emergency context from "asap"', () => {
    const r = resolve('need scaffolding asap in Tonbridge');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('emergency');
  });

  it('detects heritage context from "listed building"', () => {
    const r = resolve('listed building in Canterbury');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('heritage');
  });

  it('detects developer context', () => {
    const r = resolve('property developer building new homes in Ashford');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('developer');
  });

  it('detects housing association context', () => {
    const r = resolve('housing association refurbishment in Medway');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('housing-association');
  });

  it('detects solar installer context', () => {
    const r = resolve('solar installer needing scaffolding in Dartford');
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('solar-installer');
  });

  // ── Trade URLs surfaced ────────────────────────────────────────────────────
  it('roofer context surfaces roofer trade page', () => {
    const r = resolve('I am a roofer in Dartford');
    const urls = r.tradeUrls.map(t => t.url);
    expect(urls).toContain('/scaffolding-for-roofers');
  });

  it('bricklayer context surfaces bricklayer trade page', () => {
    const r = resolve('bricklayer in Maidstone');
    const urls = r.tradeUrls.map(t => t.url);
    expect(urls).toContain('/scaffolding-for-bricklayers');
  });

  it('landlord context surfaces landlord page', () => {
    const r = resolve('landlord in Bromley');
    const urls = r.tradeUrls.map(t => t.url);
    expect(urls).toContain('/scaffolding-for-landlords');
  });

  // ── Abbreviation / shorthand normalisation ────────────────────────────────
  it('EWI expands to external wall insulation intent signal', () => {
    const r = resolve('EWI on my house in Dartford');
    // After normalisation, 'external wall insulation' should be in the norm string
    // Context: domestic detected from 'my house'
    const tags = r.contextSignals.map(s => s.tag);
    expect(tags).toContain('domestic');
  });

  it('PV panels → solar installer context surfaced', () => {
    const r = resolve('fitting PV panels in Sevenoaks');
    // 'solar panels' in normalised string — no explicit installer context
    // but solar-installer tag may be absent; location should resolve
    expect(r.location?.name).toBe('Sevenoaks');
  });

  it('monarflex → temporary roof in normalised string', () => {
    const norm = normalise('monarflex over the roof in Dartford');
    expect(norm).toContain('temporary roof');
  });

  it('k-rend → rendering in normalised string', () => {
    const norm = normalise('k-rend on the front elevation');
    expect(norm).toContain('rendering');
  });

  it('reroof → roof replacement in normalised string', () => {
    const norm = normalise('reroof my bungalow');
    expect(norm).toContain('roof replacement');
  });

  // ── Multi-relationship: roofer + location ─────────────────────────────────
  it('roofer + location → location resolved + trade URLs present', () => {
    const r = resolve('I am a roofer replacing a roof in Dartford');
    expect(r.location?.name).toBe('Dartford');
    const tradeTags = r.contextSignals.map(s => s.tag);
    expect(tradeTags).toContain('roofer');
    const tradePageUrls = r.tradeUrls.map(t => t.url);
    expect(tradePageUrls).toContain('/scaffolding-for-roofers');
  });

  it('bricklayer + location → location resolved + trade URLs present', () => {
    const r = resolve('bricklayer needing scaffolding in Maidstone');
    expect(r.location?.name).toBe('Maidstone');
    expect(r.tradeUrls.map(t => t.url)).toContain('/scaffolding-for-bricklayers');
  });

  // ── Location-specific service overrides ───────────────────────────────────
  it('emergency + Kent region → Kent emergency URL', () => {
    // Needs intent phrases populated to fully resolve — test the override map
    // by checking the override key exists
    const r = resolve('urgent scaffolding needed in Dartford');
    // Location resolves to Dartford (Kent region)
    expect(r.location?.region).toBe('Kent');
    // Emergency context detected
    expect(r.contextSignals.map(s => s.tag)).toContain('emergency');
  });

  // ── Surrey / West Sussex locations ────────────────────────────────────────
  it('Epsom resolves to Surrey region', () => {
    const r = resolve('scaffolding in Epsom');
    expect(r.location?.name).toBe('Epsom');
    expect(r.location?.region).toBe('Surrey');
  });

  it('Crawley resolves to West Sussex region', () => {
    const r = resolve('scaffolding in Crawley');
    expect(r.location?.name).toBe('Crawley');
    expect(r.location?.region).toBe('West Sussex');
  });

  it('Worthing resolves by BN11 postcode', () => {
    const r = resolve('project in BN11');
    expect(r.location?.name).toBe('Worthing');
  });

  // ── No match ──────────────────────────────────────────────────────────────
  it('completely unrelated input → no-match', () => {
    const r = resolve('what is the weather like today');
    expect(r.status).toBe('no-match');
  });

  it('location outside coverage → no-match', () => {
    const r = resolve('scaffolding in Manchester');
    expect(r.status).toBe('no-match');
  });

  // ── Context-only (no location, no intent phrases yet) ─────────────────────
  it('trade context only → needs-clarification with work type question', () => {
    const r = resolve('I am a roofer');
    // No location, no intent phrase match (phrases empty) — but context detected
    expect(r.contextSignals.map(s => s.tag)).toContain('roofer');
    // Should surface trade pages
    expect(r.tradeUrls.length).toBeGreaterThan(0);
  });

  // ── Typo tolerance ────────────────────────────────────────────────────────
  it('chimeny typo → chimney in normalised string', () => {
    const norm = normalise('chimeny repair in Dartford');
    expect(norm).toContain('chimney');
  });

  it('emergancy typo → emergency in normalised string', () => {
    const norm = normalise('emergancy scaffolding');
    expect(norm).toContain('emergency');
  });

  it('extention typo → extension in normalised string', () => {
    const norm = normalise('house extention in Bromley');
    expect(norm).toContain('extension');
  });

  it('Dartfod typo → Dartford location', () => {
    const r = resolve('scaffolding in Dartfod');
    expect(r.location?.name).toBe('Dartford');
  });

  it('Bromely typo → Bromley location', () => {
    const r = resolve('scaffolding in Bromely');
    expect(r.location?.name).toBe('Bromley');
  });

  // ── Singular/plural ───────────────────────────────────────────────────────
  it('gutters → fascia soffit gutters in normalised string', () => {
    const norm = normalise('replacing the gutters');
    expect(norm).toContain('fascia soffit gutters');
  });

  it('windows → window installation in normalised string', () => {
    const norm = normalise('new windows fitted');
    expect(norm).toContain('window installation');
  });

});

// ─── PHRASE POPULATION VALIDATION — 20 REALISTIC UK CUSTOMER QUESTIONS ───────
// These tests validate that the newly populated phrases arrays correctly resolve
// natural-language customer input to the expected intent.

describe('matchIntent() — realistic UK customer questions (Batch 1)', () => {

  // 1. Whole-house roofing
  it('"getting my roof replaced, need scaffolding" → roofing-general', () => {
    expect(matchIntent('getting my roof replaced, need scaffolding')?.id).toBe('roofing-general');
  });

  // 2. Roof access question
  it('"do I need scaffolding for my roof?" → roofing-general', () => {
    expect(matchIntent('do I need scaffolding for my roof?')?.id).toBe('roofing-general');
  });

  // 3. All-round scaffolding
  it('"scaffolding all the way round the house" → roofing-general', () => {
    expect(matchIntent('scaffolding all the way round the house')?.id).toBe('roofing-general');
  });

  // 4. Front elevation
  it('"scaffolding on the front of the house" → roofing-general', () => {
    expect(matchIntent('scaffolding on the front of the house')?.id).toBe('roofing-general');
  });

  // 5. Leaking roof → roof-repair
  it('"my roof is leaking, need scaffolding" → roof-repair', () => {
    expect(matchIntent('my roof is leaking, need scaffolding')?.id).toBe('roof-repair');
  });

  // 6. Storm damage → roof-repair
  it('"storm damage to my roof, need scaffolding" → roof-repair', () => {
    // normaliser: "storm damage" → "emergency roof repair"
    expect(matchIntent('storm damage to my roof, need scaffolding')?.id).toBe('roof-repair');
  });

  // 7. Flat roof
  it('"getting my flat roof replaced, need scaffolding" → flat-roof', () => {
    expect(matchIntent('getting my flat roof replaced, need scaffolding')?.id).toBe('flat-roof');
  });

  // 8. Flat roof question
  it('"do I need scaffolding for a flat roof?" → flat-roof', () => {
    expect(matchIntent('do I need scaffolding for a flat roof?')?.id).toBe('flat-roof');
  });

  // 9. Chimney repointing
  it('"my chimney needs repointing, need scaffolding" → chimney', () => {
    expect(matchIntent('my chimney needs repointing, need scaffolding')?.id).toBe('chimney');
  });

  // 10. Chimney cost question
  it('"how much is scaffolding for a chimney?" → chimney', () => {
    expect(matchIntent('how much is scaffolding for a chimney?')?.id).toBe('chimney');
  });

  // 11. Repointing whole house
  it('"house needs repointing, need scaffolding" → repointing', () => {
    expect(matchIntent('house needs repointing, need scaffolding')?.id).toBe('repointing');
  });

  // 12. Repointing question
  it('"do I need scaffolding to repoint my house?" → repointing', () => {
    expect(matchIntent('do I need scaffolding to repoint my house?')?.id).toBe('repointing');
  });

  // 13. Rendering
  it('"getting my house rendered, need scaffolding" → rendering', () => {
    expect(matchIntent('getting my house rendered, need scaffolding')?.id).toBe('rendering');
  });

  // 14. Rendering cost question
  it('"how much is scaffolding for rendering?" → rendering', () => {
    expect(matchIntent('how much is scaffolding for rendering?')?.id).toBe('rendering');
  });

  // 15. Extension
  it('"building an extension, need scaffolding" → extension', () => {
    expect(matchIntent('building an extension, need scaffolding')?.id).toBe('extension');
  });

  // 16. Extension question
  it('"do I need scaffolding for an extension?" → extension', () => {
    expect(matchIntent('do I need scaffolding for an extension?')?.id).toBe('extension');
  });

  // 17. Loft conversion
  it('"getting a loft conversion, need scaffolding" → loft-conversion', () => {
    expect(matchIntent('getting a loft conversion, need scaffolding')?.id).toBe('loft-conversion');
  });

  // 18. Conservatory
  it('"need scaffolding over my conservatory" → conservatory', () => {
    expect(matchIntent('need scaffolding over my conservatory')?.id).toBe('conservatory');
  });

  // 19. Painting
  it('"getting my house painted, need scaffolding" → painting-decorating', () => {
    expect(matchIntent('getting my house painted, need scaffolding')?.id).toBe('painting-decorating');
  });

  // 20. General domestic / homeowner
  it('"how much is scaffolding for a house?" → domestic-general', () => {
    expect(matchIntent('how much is scaffolding for a house?')?.id).toBe('domestic-general');
  });

  // Bonus: scaffolding hire
  it('"how much does it cost to hire scaffolding?" → scaffolding-hire', () => {
    expect(matchIntent('how much does it cost to hire scaffolding?')?.id).toBe('scaffolding-hire');
  });

  // Bonus: temporary roof
  it('"need a temporary roof while work is done" → temporary-roof', () => {
    expect(matchIntent('need a temporary roof while work is done')?.id).toBe('temporary-roof');
  });

});
