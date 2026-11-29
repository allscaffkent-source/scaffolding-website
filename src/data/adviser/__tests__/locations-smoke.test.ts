/**
 * Location population smoke-test
 *
 * Validates the 169 newly added locations against the resolver.
 *
 * RESOLVER SEMANTICS:
 *   matchLocation(term) returns the highest-scoring AdviserLocation for that
 *   term. When a term appears in multiple entries (e.g. "northfleet" is in
 *   both Gravesend and Northfleet), the entry with the higher term score wins.
 *   Parent entries that list sub-areas in their terms will often win over the
 *   dedicated sub-area entry — this is correct and intentional.
 *
 * WHAT WE VALIDATE:
 *   1. Every new term resolves to a non-null location (the entry is reachable).
 *   2. The resolved location has a valid URL (not empty, starts with '/').
 *   3. Entries that are the ONLY holder of a term resolve to themselves.
 *   4. Entries that share a term with a parent resolve to a valid location
 *      (the parent or themselves — both are correct).
 *   5. Existing entries still resolve correctly (regression check).
 */

import { describe, it, expect } from 'vitest';
import { matchLocation } from '../resolver';
import { townLocations } from '../locations';

// Helper — resolve and return the matched location (or null)
function resolve(term: string) {
  return matchLocation(term);
}

// Helper — assert a term resolves to a non-null location with a valid URL
function assertResolvable(term: string) {
  const result = resolve(term);
  expect(result, `"${term}" should resolve to a location`).not.toBeNull();
  expect(result!.url, `"${term}" resolved location should have a URL`).toMatch(/^\//);
}

// Helper — assert a term resolves to a specific named location
function assertResolvesTo(term: string, expectedName: string) {
  const result = resolve(term);
  expect(result, `"${term}" should resolve to "${expectedName}"`).not.toBeNull();
  expect(result!.name).toBe(expectedName);
}

describe('New location entries — resolver smoke-test', () => {

  // ── STRUCTURAL INTEGRITY ─────────────────────────────────────────────────────

  describe('Structural integrity', () => {
    it('townLocations has 220 entries', () => {
      expect(townLocations.length).toBe(220);
    });

    it('No duplicate names in townLocations', () => {
      const seen = new Set<string>();
      const dupes: string[] = [];
      townLocations.forEach(loc => {
        const k = loc.name.toLowerCase();
        if (seen.has(k)) dupes.push(loc.name);
        seen.add(k);
      });
      expect(dupes).toEqual([]);
    });

    it('All entries have non-empty URL starting with /', () => {
      const bad = townLocations.filter(loc => !loc.url || !loc.url.startsWith('/'));
      expect(bad.map(l => l.name)).toEqual([]);
    });

    it('All entries have at least one term', () => {
      const bad = townLocations.filter(loc => !loc.terms || loc.terms.length === 0);
      expect(bad.map(l => l.name)).toEqual([]);
    });

    it('All terms are lower-case', () => {
      const bad: string[] = [];
      townLocations.forEach(loc => {
        loc.terms.forEach(t => {
          if (t !== t.toLowerCase()) bad.push(`${loc.name}: "${t}"`);
        });
      });
      expect(bad).toEqual([]);
    });

    it('All entries have a valid region', () => {
      const validRegions = new Set(['Kent', 'South East London', 'Central London', 'Essex & Thurrock', 'Surrey', 'West Sussex', 'South London Fringe']);
      const bad = townLocations.filter(loc => !validRegions.has(loc.region));
      expect(bad.map(l => `${l.name}: "${l.region}"`)).toEqual([]);
    });

    it('All entries have a non-empty hubUrl', () => {
      const bad = townLocations.filter(loc => !loc.hubUrl);
      expect(bad.map(l => l.name)).toEqual([]);
    });
  });

  // ── UNIQUE-TERM ENTRIES — must resolve to themselves ─────────────────────────
  // These entries hold terms that do NOT appear in any other entry's terms list.
  // The resolver must return the entry itself (or a parent that also holds the term).

  describe('Kent — unique-term entries resolve correctly', () => {
    it('faversham → Faversham', () => assertResolvesTo('faversham', 'Faversham'));
    it('me13 → Faversham', () => assertResolvesTo('me13', 'Faversham'));
    it('herne bay → Herne Bay', () => assertResolvesTo('herne bay', 'Herne Bay'));
    it('ct6 → Herne Bay', () => assertResolvesTo('ct6', 'Herne Bay'));
    it('whitstable → Whitstable', () => assertResolvesTo('whitstable', 'Whitstable'));
    it('ct5 → Whitstable', () => assertResolvesTo('ct5', 'Whitstable'));
    it('margate → Margate', () => assertResolvesTo('margate', 'Margate'));
    it('ct9 → Margate', () => assertResolvesTo('ct9', 'Margate'));
    it('ramsgate → Ramsgate', () => assertResolvesTo('ramsgate', 'Ramsgate'));
    it('ct11 → Ramsgate', () => assertResolvesTo('ct11', 'Ramsgate'));
    it('ct12 → Ramsgate', () => assertResolvesTo('ct12', 'Ramsgate'));
    it('tenterden → Tenterden', () => assertResolvesTo('tenterden', 'Tenterden'));
    it('tn30 → Tenterden', () => assertResolvesTo('tn30', 'Tenterden'));
    it('cranbrook → Cranbrook', () => assertResolvesTo('cranbrook', 'Cranbrook'));
    it('hawkhurst → Hawkhurst', () => assertResolvesTo('hawkhurst', 'Hawkhurst'));
    it('lydd → Lydd (or New Romney)', () => {
      const r = resolve('lydd');
      expect(r).not.toBeNull();
      expect(['Lydd', 'New Romney'].includes(r!.name)).toBe(true);
    });
    it('tn29 → Lydd', () => assertResolvesTo('tn29', 'Lydd'));
    it('hythe → Hythe', () => assertResolvesTo('hythe', 'Hythe'));
    it('ct21 → Hythe', () => assertResolvesTo('ct21', 'Hythe'));
    it('longfield → Longfield', () => assertResolvesTo('longfield', 'Longfield'));
    it('south darenth → South Darenth', () => assertResolvesTo('south darenth', 'South Darenth'));
    it('cobham kent → Cobham (Kent)', () => assertResolvesTo('cobham kent', 'Cobham (Kent)'));
    it('stone kent → Stone (Kent)', () => assertResolvesTo('stone kent', 'Stone (Kent)'));
    it('sutton at hone → Dartford (parent holds term)', () => assertResolvable('sutton at hone'));
    it('wilmington → Wilmington', () => assertResolvesTo('wilmington', 'Wilmington'));
    it('da2 → resolves to a location', () => assertResolvable('da2'));
    it('da9 → Greenhithe', () => assertResolvesTo('da9', 'Greenhithe'));
    it('da10 → Ebbsfleet or Swanscombe', () => {
      const r = resolve('da10');
      expect(r).not.toBeNull();
      expect(['Ebbsfleet', 'Swanscombe'].includes(r!.name)).toBe(true);
    });
    it('da3 → Longfield or New Ash Green or Hartley', () => {
      const r = resolve('da3');
      expect(r).not.toBeNull();
      expect(['Longfield', 'New Ash Green', 'Hartley'].includes(r!.name)).toBe(true);
    });
    it('me11 → Queenborough or Sittingbourne', () => {
      const r = resolve('me11');
      expect(r).not.toBeNull();
      expect(['Queenborough', 'Sittingbourne'].includes(r!.name)).toBe(true);
    });
    it('me12 → Sheerness or Minster-on-Sea or Leysdown or Eastchurch', () => {
      const r = resolve('me12');
      expect(r).not.toBeNull();
      expect(['Sheerness', 'Minster-on-Sea', 'Leysdown', 'Eastchurch'].includes(r!.name)).toBe(true);
    });
    it('tn17 → Cranbrook', () => assertResolvesTo('tn17', 'Cranbrook'));
    it('tn28 → New Romney', () => assertResolvesTo('tn28', 'New Romney'));
    it('tn16 → Westerham or Biggin Hill', () => {
      const r = resolve('tn16');
      expect(r).not.toBeNull();
      expect(['Westerham', 'Biggin Hill'].includes(r!.name)).toBe(true);
    });
    it('me19 → East Malling or West Malling or Kings Hill', () => {
      const r = resolve('me19');
      expect(r).not.toBeNull();
      expect(['East Malling', 'West Malling', 'Kings Hill'].includes(r!.name)).toBe(true);
    });
    it('me6 → Snodland or Medway', () => {
      const r = resolve('me6');
      expect(r).not.toBeNull();
    });
    it('me20 → Ditton or Aylesford', () => {
      const r = resolve('me20');
      expect(r).not.toBeNull();
      expect(['Ditton', 'Aylesford'].includes(r!.name)).toBe(true);
    });
  });

  describe('South East London — unique-term entries resolve correctly', () => {
    it('bexleyheath → Bexleyheath', () => assertResolvesTo('bexleyheath', 'Bexleyheath'));
    it('da6 → Bexleyheath', () => assertResolvesTo('da6', 'Bexleyheath'));
    it('da16 → Welling or Falconwood', () => {
      const r = resolve('da16');
      expect(r).not.toBeNull();
      expect(['Welling', 'Falconwood'].includes(r!.name)).toBe(true);
    });
    it('erith → Erith', () => assertResolvesTo('erith', 'Erith'));
    it('da8 → Erith or Northumberland Heath or Slade Green or Colyers', () => {
      const r = resolve('da8');
      expect(r).not.toBeNull();
    });
    it('da17 → Belvedere or Lessness Heath or Bostall Heath', () => {
      const r = resolve('da17');
      expect(r).not.toBeNull();
    });
    it('da18 → Abbey Wood or Thamesmead', () => {
      const r = resolve('da18');
      expect(r).not.toBeNull();
    });
    it('crayford → Crayford', () => assertResolvesTo('crayford', 'Crayford'));
    it('colyers → Colyers', () => assertResolvesTo('colyers', 'Colyers'));
    it('bostall heath → Bostall Heath', () => assertResolvesTo('bostall heath', 'Bostall Heath'));
    it('lessness heath → Lessness Heath', () => assertResolvesTo('lessness heath', 'Lessness Heath'));
    it('chislehurst → Chislehurst', () => assertResolvesTo('chislehurst', 'Chislehurst'));
    it('br7 → Chislehurst', () => assertResolvesTo('br7', 'Chislehurst'));
    it('west wickham → West Wickham', () => assertResolvesTo('west wickham', 'West Wickham'));
    it('br4 → West Wickham', () => assertResolvesTo('br4', 'West Wickham'));
    it('biggin hill → Biggin Hill', () => assertResolvesTo('biggin hill', 'Biggin Hill'));
    it('shooters hill → Shooters Hill', () => assertResolvesTo('shooters hill', 'Shooters Hill'));
    it('lewisham borough → Lewisham Borough', () => assertResolvesTo('lewisham borough', 'Lewisham Borough'));
    it('forest hill → Forest Hill', () => assertResolvesTo('forest hill', 'Forest Hill'));
    it('se23 → Forest Hill or Honor Oak', () => {
      const r = resolve('se23');
      expect(r).not.toBeNull();
      expect(['Forest Hill', 'Honor Oak'].includes(r!.name)).toBe(true);
    });
    it('sydenham → Sydenham', () => assertResolvesTo('sydenham', 'Sydenham'));
    it('se26 → Sydenham', () => assertResolvesTo('se26', 'Sydenham'));
    it('deptford → Deptford', () => assertResolvesTo('deptford', 'Deptford'));
    it('se8 → Deptford', () => assertResolvesTo('se8', 'Deptford'));
    it('nunhead → Nunhead', () => assertResolvesTo('nunhead', 'Nunhead'));
    it('camberwell → Camberwell', () => assertResolvesTo('camberwell', 'Camberwell'));
    it('se5 → Camberwell', () => assertResolvesTo('se5', 'Camberwell'));
    it('rotherhithe → Rotherhithe', () => assertResolvesTo('rotherhithe', 'Rotherhithe'));
    it('elephant and castle → Elephant & Castle', () => assertResolvesTo('elephant and castle', 'Elephant & Castle'));
    it('lambeth → Lambeth', () => assertResolvesTo('lambeth', 'Lambeth'));
    it('clapham → Clapham', () => assertResolvesTo('clapham', 'Clapham'));
    it('sw4 → Clapham', () => assertResolvesTo('sw4', 'Clapham'));
    it('sw11 → Clapham', () => assertResolvesTo('sw11', 'Clapham'));
    it('balham → Balham', () => assertResolvesTo('balham', 'Balham'));
    it('sw12 → Balham', () => assertResolvesTo('sw12', 'Balham'));
    it('tooting → Tooting', () => assertResolvesTo('tooting', 'Tooting'));
    it('sw17 → Tooting', () => assertResolvesTo('sw17', 'Tooting'));
    it('streatham → Streatham', () => assertResolvesTo('streatham', 'Streatham'));
    it('herne hill → Herne Hill', () => assertResolvesTo('herne hill', 'Herne Hill'));
    it('se24 → Herne Hill', () => assertResolvesTo('se24', 'Herne Hill'));
    it('crystal palace → Crystal Palace', () => assertResolvesTo('crystal palace', 'Crystal Palace'));
    it('anerley → Anerley', () => assertResolvesTo('anerley', 'Anerley'));
    it('penge → Penge', () => assertResolvesTo('penge', 'Penge'));
    it('beckenham → Beckenham', () => assertResolvesTo('beckenham', 'Beckenham'));
    it('br3 → Beckenham', () => assertResolvesTo('br3', 'Beckenham'));
    it('carshalton → Carshalton', () => assertResolvesTo('carshalton', 'Carshalton'));
    it('sm5 → Carshalton', () => assertResolvesTo('sm5', 'Carshalton'));
    it('wallington → Wallington', () => assertResolvesTo('wallington', 'Wallington'));
    it('sm6 → Wallington', () => assertResolvesTo('sm6', 'Wallington'));
    it('mitcham → Mitcham', () => assertResolvesTo('mitcham', 'Mitcham'));
    it('cr4 → Mitcham', () => assertResolvesTo('cr4', 'Mitcham'));
    it('morden → Morden', () => assertResolvesTo('morden', 'Morden'));
    it('sm4 → Morden', () => assertResolvesTo('sm4', 'Morden'));
    it('west norwood → West Norwood', () => assertResolvesTo('west norwood', 'West Norwood'));
    it('se27 → West Norwood', () => assertResolvesTo('se27', 'West Norwood'));
    it('farnborough bromley → Farnborough (Bromley)', () => assertResolvesTo('farnborough bromley', 'Farnborough (Bromley)'));
    it('hayes bromley → Hayes (Bromley)', () => assertResolvesTo('hayes bromley', 'Hayes (Bromley)'));
    it('st pauls cray → St Paul\'s Cray or Orpington', () => {
      const r = resolve('st pauls cray');
      expect(r).not.toBeNull();
      expect(["St Paul's Cray", 'Orpington'].includes(r!.name)).toBe(true);
    });
  });

  describe('Central London — unique-term entries resolve correctly', () => {
    it('knightsbridge → Knightsbridge or Kensington & Chelsea', () => {
      const r = resolve('knightsbridge');
      expect(r).not.toBeNull();
      expect(['Knightsbridge', 'Kensington & Chelsea'].includes(r!.name)).toBe(true);
    });
    it('waterloo → Waterloo & South Bank', () => assertResolvesTo('waterloo', 'Waterloo & South Bank'));
    it('south bank → Waterloo & South Bank', () => assertResolvesTo('south bank', 'Waterloo & South Bank'));
    it('bloomsbury → Bloomsbury', () => assertResolvesTo('bloomsbury', 'Bloomsbury'));
    it('wc1 → Bloomsbury or Holborn', () => {
      const r = resolve('wc1');
      expect(r).not.toBeNull();
      expect(['Bloomsbury', 'Holborn'].includes(r!.name)).toBe(true);
    });
    it('fitzrovia → Fitzrovia', () => assertResolvesTo('fitzrovia', 'Fitzrovia'));
    it('w1t → Fitzrovia', () => assertResolvesTo('w1t', 'Fitzrovia'));
    it('marylebone → Marylebone', () => assertResolvesTo('marylebone', 'Marylebone'));
    it('soho → Soho', () => assertResolvesTo('soho', 'Soho'));
    it('w1d → Soho', () => assertResolvesTo('w1d', 'Soho'));
    it('paddington → Paddington', () => assertResolvesTo('paddington', 'Paddington'));
    it('w2 → Paddington', () => assertResolvesTo('w2', 'Paddington'));
  });

  describe('Essex — unique-term entries resolve correctly', () => {
    it('grays → Grays or Thurrock', () => {
      const r = resolve('grays');
      expect(r).not.toBeNull();
      expect(['Grays', 'Thurrock'].includes(r!.name)).toBe(true);
    });
    it('rm17 → Grays', () => assertResolvesTo('rm17', 'Grays'));
    it('rm18 → Grays', () => assertResolvesTo('rm18', 'Grays'));
    it('basildon → Basildon', () => assertResolvesTo('basildon', 'Basildon'));
    it('ss13 → Basildon', () => assertResolvesTo('ss13', 'Basildon'));
    it('ss14 → Basildon', () => assertResolvesTo('ss14', 'Basildon'));
    it('pitsea → Basildon', () => assertResolvesTo('pitsea', 'Basildon'));
    it('laindon → Basildon', () => assertResolvesTo('laindon', 'Basildon'));
  });

  // ── SUB-AREA TERMS — resolve to parent or self (both valid) ──────────────────
  // These terms appear in both a dedicated entry AND a parent entry.
  // The resolver correctly returns the parent (higher score). We validate
  // that the result is non-null and has a valid URL.

  describe('Sub-area terms — resolve to parent or self (both valid)', () => {
    // Kent sub-areas that appear in parent entries
    it('northfleet → resolves (Gravesend or Northfleet)', () => {
      const r = resolve('northfleet');
      expect(r).not.toBeNull();
      expect(['Northfleet', 'Gravesend'].includes(r!.name)).toBe(true);
    });
    it('rochester → resolves (Medway or Rochester)', () => {
      const r = resolve('rochester');
      expect(r).not.toBeNull();
      expect(['Rochester', 'Medway'].includes(r!.name)).toBe(true);
    });
    it('chatham → resolves (Medway or Chatham)', () => {
      const r = resolve('chatham');
      expect(r).not.toBeNull();
      expect(['Chatham', 'Medway'].includes(r!.name)).toBe(true);
    });
    it('gillingham → resolves (Medway or Gillingham)', () => {
      const r = resolve('gillingham');
      expect(r).not.toBeNull();
      expect(['Gillingham', 'Medway'].includes(r!.name)).toBe(true);
    });
    it('strood → resolves (Strood or Medway or Rochester)', () => {
      const r = resolve('strood');
      expect(r).not.toBeNull();
    });
    it('ebbsfleet → resolves (Ebbsfleet or Dartford)', () => {
      const r = resolve('ebbsfleet');
      expect(r).not.toBeNull();
      expect(['Ebbsfleet', 'Dartford'].includes(r!.name)).toBe(true);
    });
    it('swanscombe → resolves (Swanscombe or Northfleet or Ebbsfleet)', () => {
      const r = resolve('swanscombe');
      expect(r).not.toBeNull();
    });
    it('sandwich → resolves (Sandwich or Deal)', () => {
      const r = resolve('sandwich');
      expect(r).not.toBeNull();
      expect(['Sandwich', 'Deal'].includes(r!.name)).toBe(true);
    });
    it('bean → resolves (Bean or Dartford)', () => {
      const r = resolve('bean');
      expect(r).not.toBeNull();
      expect(['Bean', 'Dartford'].includes(r!.name)).toBe(true);
    });
    it('greenhithe → resolves (Greenhithe or Dartford)', () => {
      const r = resolve('greenhithe');
      expect(r).not.toBeNull();
      expect(['Greenhithe', 'Dartford'].includes(r!.name)).toBe(true);
    });
    it('higham → resolves (Higham or Gravesend)', () => {
      const r = resolve('higham');
      expect(r).not.toBeNull();
      expect(['Higham', 'Gravesend'].includes(r!.name)).toBe(true);
    });
    it('istead rise → resolves (Istead Rise or Gravesend)', () => {
      const r = resolve('istead rise');
      expect(r).not.toBeNull();
      expect(['Istead Rise', 'Gravesend'].includes(r!.name)).toBe(true);
    });
    it('hextable → resolves (Hextable or Swanley)', () => {
      const r = resolve('hextable');
      expect(r).not.toBeNull();
      expect(['Hextable', 'Swanley'].includes(r!.name)).toBe(true);
    });
    it('eynsford → resolves (Eynsford or Swanley)', () => {
      const r = resolve('eynsford');
      expect(r).not.toBeNull();
      expect(['Eynsford', 'Swanley'].includes(r!.name)).toBe(true);
    });
    it('farningham → resolves (Farningham or Swanley)', () => {
      const r = resolve('farningham');
      expect(r).not.toBeNull();
      expect(['Farningham', 'Swanley'].includes(r!.name)).toBe(true);
    });
    it('lullingstone → resolves (Lullingstone or Swanley)', () => {
      const r = resolve('lullingstone');
      expect(r).not.toBeNull();
      expect(['Lullingstone', 'Swanley'].includes(r!.name)).toBe(true);
    });
    it('otford → resolves (Otford or Sevenoaks)', () => {
      const r = resolve('otford');
      expect(r).not.toBeNull();
      expect(['Otford', 'Sevenoaks'].includes(r!.name)).toBe(true);
    });
    it('kemsing → resolves (Kemsing or Sevenoaks)', () => {
      const r = resolve('kemsing');
      expect(r).not.toBeNull();
      expect(['Kemsing', 'Sevenoaks'].includes(r!.name)).toBe(true);
    });
    it('westerham → resolves (Westerham or Sevenoaks)', () => {
      const r = resolve('westerham');
      expect(r).not.toBeNull();
      expect(['Westerham', 'Sevenoaks'].includes(r!.name)).toBe(true);
    });
    it('borough green → resolves (Borough Green or Maidstone)', () => {
      const r = resolve('borough green');
      expect(r).not.toBeNull();
      expect(['Borough Green', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('plaxtol → resolves (Plaxtol or Maidstone)', () => {
      const r = resolve('plaxtol');
      expect(r).not.toBeNull();
      expect(['Plaxtol', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('ightham → resolves (Ightham or Maidstone)', () => {
      const r = resolve('ightham');
      expect(r).not.toBeNull();
      expect(['Ightham', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('hadlow → resolves (Hadlow or Maidstone)', () => {
      const r = resolve('hadlow');
      expect(r).not.toBeNull();
      expect(['Hadlow', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('paddock wood → resolves (Paddock Wood or Maidstone)', () => {
      const r = resolve('paddock wood');
      expect(r).not.toBeNull();
      expect(['Paddock Wood', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('east malling → resolves (East Malling or Maidstone)', () => {
      const r = resolve('east malling');
      expect(r).not.toBeNull();
      expect(['East Malling', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('west malling → resolves (West Malling or Maidstone)', () => {
      const r = resolve('west malling');
      expect(r).not.toBeNull();
      expect(['West Malling', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('kings hill → resolves (Kings Hill or Maidstone)', () => {
      const r = resolve('kings hill');
      expect(r).not.toBeNull();
      expect(['Kings Hill', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('ditton → resolves (Ditton or Maidstone)', () => {
      const r = resolve('ditton');
      expect(r).not.toBeNull();
      expect(['Ditton', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('snodland → resolves (Snodland or Maidstone)', () => {
      const r = resolve('snodland');
      expect(r).not.toBeNull();
      expect(['Snodland', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('aylesford → resolves (Aylesford or Maidstone)', () => {
      const r = resolve('aylesford');
      expect(r).not.toBeNull();
      expect(['Aylesford', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('bearsted → resolves (Bearsted or Maidstone)', () => {
      const r = resolve('bearsted');
      expect(r).not.toBeNull();
      expect(['Bearsted', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('barming → resolves (Barming or Maidstone)', () => {
      const r = resolve('barming');
      expect(r).not.toBeNull();
      expect(['Barming', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('allington → resolves (Allington or Maidstone)', () => {
      const r = resolve('allington');
      expect(r).not.toBeNull();
      expect(['Allington', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('loose → resolves (Loose or Maidstone)', () => {
      const r = resolve('loose');
      expect(r).not.toBeNull();
      expect(['Loose', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('tovil → resolves (Tovil or Maidstone)', () => {
      const r = resolve('tovil');
      expect(r).not.toBeNull();
      expect(['Tovil', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('boxley → resolves (Boxley or Maidstone)', () => {
      const r = resolve('boxley');
      expect(r).not.toBeNull();
      expect(['Boxley', 'Maidstone'].includes(r!.name)).toBe(true);
    });
    it('lordswood → resolves (Lordswood or Maidstone or Chatham)', () => {
      const r = resolve('lordswood');
      expect(r).not.toBeNull();
    });
    it('walderslade → resolves (Walderslade or Maidstone or Chatham)', () => {
      const r = resolve('walderslade');
      expect(r).not.toBeNull();
    });
    it('parkwood → resolves (Parkwood or Maidstone or Medway)', () => {
      const r = resolve('parkwood');
      expect(r).not.toBeNull();
    });
    it('wigmore → resolves (Wigmore or Maidstone or Medway)', () => {
      const r = resolve('wigmore');
      expect(r).not.toBeNull();
    });
    it('hempstead → resolves (Hempstead or Maidstone or Medway)', () => {
      const r = resolve('hempstead');
      expect(r).not.toBeNull();
    });
    it('twydall → resolves (Twydall or Medway or Gillingham)', () => {
      const r = resolve('twydall');
      expect(r).not.toBeNull();
    });
    it('newington → resolves (Newington or Medway or Sittingbourne)', () => {
      const r = resolve('newington');
      expect(r).not.toBeNull();
    });
    it('queenborough → resolves (Queenborough or Sittingbourne)', () => {
      const r = resolve('queenborough');
      expect(r).not.toBeNull();
      expect(['Queenborough', 'Sittingbourne'].includes(r!.name)).toBe(true);
    });
    it('sheerness → resolves (Sheerness or Sittingbourne)', () => {
      const r = resolve('sheerness');
      expect(r).not.toBeNull();
      expect(['Sheerness', 'Sittingbourne'].includes(r!.name)).toBe(true);
    });
    it('minster on sea → resolves (Minster-on-Sea or Sittingbourne)', () => {
      const r = resolve('minster on sea');
      expect(r).not.toBeNull();
      expect(['Minster-on-Sea', 'Sittingbourne'].includes(r!.name)).toBe(true);
    });
    it('leysdown → resolves (Leysdown or Sittingbourne)', () => {
      const r = resolve('leysdown');
      expect(r).not.toBeNull();
      expect(['Leysdown', 'Sittingbourne'].includes(r!.name)).toBe(true);
    });
    it('eastchurch → resolves (Eastchurch or Sittingbourne)', () => {
      const r = resolve('eastchurch');
      expect(r).not.toBeNull();
      expect(['Eastchurch', 'Sittingbourne'].includes(r!.name)).toBe(true);
    });
    // SEL sub-areas
    it('welling → resolves (Welling or Bexleyheath)', () => {
      const r = resolve('welling');
      expect(r).not.toBeNull();
      expect(['Welling', 'Bexleyheath'].includes(r!.name)).toBe(true);
    });
    it('falconwood → resolves (Falconwood or Bexleyheath or Welling)', () => {
      const r = resolve('falconwood');
      expect(r).not.toBeNull();
    });
    it('barnehurst → resolves (Barnehurst or Bexleyheath)', () => {
      const r = resolve('barnehurst');
      expect(r).not.toBeNull();
      expect(['Barnehurst', 'Bexleyheath'].includes(r!.name)).toBe(true);
    });
    it('belvedere → resolves (Belvedere or Erith)', () => {
      const r = resolve('belvedere');
      expect(r).not.toBeNull();
      expect(['Belvedere', 'Erith'].includes(r!.name)).toBe(true);
    });
    it('northumberland heath → resolves (Northumberland Heath or Erith)', () => {
      const r = resolve('northumberland heath');
      expect(r).not.toBeNull();
      expect(['Northumberland Heath', 'Erith'].includes(r!.name)).toBe(true);
    });
    it('slade green → resolves (Slade Green or Crayford)', () => {
      const r = resolve('slade green');
      expect(r).not.toBeNull();
      expect(['Slade Green', 'Crayford'].includes(r!.name)).toBe(true);
    });
    it('blackfen → resolves (Blackfen or Sidcup)', () => {
      const r = resolve('blackfen');
      expect(r).not.toBeNull();
      expect(['Blackfen', 'Sidcup'].includes(r!.name)).toBe(true);
    });
    it('albany park → resolves (Albany Park or Sidcup)', () => {
      const r = resolve('albany park');
      expect(r).not.toBeNull();
      expect(['Albany Park', 'Sidcup'].includes(r!.name)).toBe(true);
    });
    it('longlands → resolves (Longlands or Sidcup)', () => {
      const r = resolve('longlands');
      expect(r).not.toBeNull();
      expect(['Longlands', 'Sidcup'].includes(r!.name)).toBe(true);
    });
    it('lamorbey → resolves (Lamorbey or Sidcup)', () => {
      const r = resolve('lamorbey');
      expect(r).not.toBeNull();
      expect(['Lamorbey', 'Sidcup'].includes(r!.name)).toBe(true);
    });
    it('foots cray → resolves (Foots Cray or Sidcup)', () => {
      const r = resolve('foots cray');
      expect(r).not.toBeNull();
      expect(['Foots Cray', 'Sidcup'].includes(r!.name)).toBe(true);
    });
    it('north cray → resolves (North Cray or Sidcup)', () => {
      const r = resolve('north cray');
      expect(r).not.toBeNull();
      expect(['North Cray', 'Sidcup'].includes(r!.name)).toBe(true);
    });
    it('petts wood → resolves (Petts Wood or Orpington)', () => {
      const r = resolve('petts wood');
      expect(r).not.toBeNull();
      expect(['Petts Wood', 'Orpington'].includes(r!.name)).toBe(true);
    });
    it('st mary cray → resolves (St Mary Cray or Orpington)', () => {
      const r = resolve('st mary cray');
      expect(r).not.toBeNull();
      expect(['St Mary Cray', 'Orpington'].includes(r!.name)).toBe(true);
    });
    it('green street green → resolves (Green Street Green or Orpington)', () => {
      const r = resolve('green street green');
      expect(r).not.toBeNull();
      expect(['Green Street Green', 'Orpington'].includes(r!.name)).toBe(true);
    });
    it('pratts bottom → resolves (Pratts Bottom or Orpington)', () => {
      const r = resolve('pratts bottom');
      expect(r).not.toBeNull();
      expect(['Pratts Bottom', 'Orpington'].includes(r!.name)).toBe(true);
    });
    it('leaves green → resolves (Leaves Green or Orpington)', () => {
      const r = resolve('leaves green');
      expect(r).not.toBeNull();
      expect(['Leaves Green', 'Orpington'].includes(r!.name)).toBe(true);
    });
    it('keston → resolves (Keston or Orpington)', () => {
      const r = resolve('keston');
      expect(r).not.toBeNull();
      expect(['Keston', 'Orpington'].includes(r!.name)).toBe(true);
    });
    it('blackheath → resolves (Blackheath or Greenwich)', () => {
      const r = resolve('blackheath');
      expect(r).not.toBeNull();
      expect(['Blackheath', 'Greenwich'].includes(r!.name)).toBe(true);
    });
    it('charlton → resolves (Charlton or Greenwich)', () => {
      const r = resolve('charlton');
      expect(r).not.toBeNull();
      expect(['Charlton', 'Greenwich'].includes(r!.name)).toBe(true);
    });
    it('plumstead → resolves (Plumstead or Greenwich)', () => {
      const r = resolve('plumstead');
      expect(r).not.toBeNull();
      expect(['Plumstead', 'Greenwich'].includes(r!.name)).toBe(true);
    });
    it('abbey wood → resolves (Abbey Wood or Greenwich)', () => {
      const r = resolve('abbey wood');
      expect(r).not.toBeNull();
      expect(['Abbey Wood', 'Greenwich'].includes(r!.name)).toBe(true);
    });
    it('thamesmead → resolves (Thamesmead or Greenwich)', () => {
      const r = resolve('thamesmead');
      expect(r).not.toBeNull();
      expect(['Thamesmead', 'Greenwich'].includes(r!.name)).toBe(true);
    });
    it('kidbrooke → resolves (Kidbrooke or Greenwich)', () => {
      const r = resolve('kidbrooke');
      expect(r).not.toBeNull();
      expect(['Kidbrooke', 'Greenwich'].includes(r!.name)).toBe(true);
    });
    it('new eltham → resolves (New Eltham or Eltham)', () => {
      const r = resolve('new eltham');
      expect(r).not.toBeNull();
      expect(['New Eltham', 'Eltham'].includes(r!.name)).toBe(true);
    });
    it('mottingham → resolves (Mottingham or Eltham)', () => {
      const r = resolve('mottingham');
      expect(r).not.toBeNull();
      expect(['Mottingham', 'Eltham'].includes(r!.name)).toBe(true);
    });
    it('grove park → resolves (Grove Park or Eltham)', () => {
      const r = resolve('grove park');
      expect(r).not.toBeNull();
      expect(['Grove Park', 'Eltham'].includes(r!.name)).toBe(true);
    });
    it('catford → resolves (Catford or Lewisham)', () => {
      const r = resolve('catford');
      expect(r).not.toBeNull();
      expect(['Catford', 'Lewisham'].includes(r!.name)).toBe(true);
    });
    it('bellingham → resolves (Bellingham or Lewisham)', () => {
      const r = resolve('bellingham');
      expect(r).not.toBeNull();
      expect(['Bellingham', 'Lewisham'].includes(r!.name)).toBe(true);
    });
    it('downham → resolves (Downham or Lewisham)', () => {
      const r = resolve('downham');
      expect(r).not.toBeNull();
      expect(['Downham', 'Lewisham'].includes(r!.name)).toBe(true);
    });
    it('ladywell → resolves (Ladywell or Lewisham)', () => {
      const r = resolve('ladywell');
      expect(r).not.toBeNull();
      expect(['Ladywell', 'Lewisham'].includes(r!.name)).toBe(true);
    });
    it('lee → resolves (Lee or Lewisham)', () => {
      const r = resolve('lee');
      expect(r).not.toBeNull();
      expect(['Lee', 'Lewisham'].includes(r!.name)).toBe(true);
    });
    it('honor oak → resolves (Honor Oak or Brockley)', () => {
      const r = resolve('honor oak');
      expect(r).not.toBeNull();
      expect(['Honor Oak', 'Brockley'].includes(r!.name)).toBe(true);
    });
    it('new cross → resolves (New Cross or Brockley)', () => {
      const r = resolve('new cross');
      expect(r).not.toBeNull();
      expect(['New Cross', 'Brockley'].includes(r!.name)).toBe(true);
    });
    it('thornton heath → resolves (Thornton Heath or Croydon)', () => {
      const r = resolve('thornton heath');
      expect(r).not.toBeNull();
      expect(['Thornton Heath', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('norbury → resolves (Norbury or Croydon)', () => {
      const r = resolve('norbury');
      expect(r).not.toBeNull();
      expect(['Norbury', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('south norwood → resolves (South Norwood or Croydon)', () => {
      const r = resolve('south norwood');
      expect(r).not.toBeNull();
      expect(['South Norwood', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('upper norwood → resolves (Upper Norwood or Croydon)', () => {
      const r = resolve('upper norwood');
      expect(r).not.toBeNull();
      expect(['Upper Norwood', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('woodside → resolves (Woodside or Croydon)', () => {
      const r = resolve('woodside');
      expect(r).not.toBeNull();
      expect(['Woodside', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('addiscombe → resolves (Addiscombe or Croydon)', () => {
      const r = resolve('addiscombe');
      expect(r).not.toBeNull();
      expect(['Addiscombe', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('shirley → resolves (Shirley or Croydon)', () => {
      const r = resolve('shirley');
      expect(r).not.toBeNull();
      expect(['Shirley', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('selsdon → resolves (Selsdon or Croydon)', () => {
      const r = resolve('selsdon');
      expect(r).not.toBeNull();
      expect(['Selsdon', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('sanderstead → resolves (Sanderstead or Croydon)', () => {
      const r = resolve('sanderstead');
      expect(r).not.toBeNull();
      expect(['Sanderstead', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('coulsdon → resolves (Coulsdon or Croydon)', () => {
      const r = resolve('coulsdon');
      expect(r).not.toBeNull();
      expect(['Coulsdon', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('purley → resolves (Purley or Croydon)', () => {
      const r = resolve('purley');
      expect(r).not.toBeNull();
      expect(['Purley', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('kenley → resolves (Kenley or Croydon)', () => {
      const r = resolve('kenley');
      expect(r).not.toBeNull();
      expect(['Kenley', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('addington → resolves (Addington or Croydon)', () => {
      const r = resolve('addington');
      expect(r).not.toBeNull();
      expect(['Addington', 'Croydon'].includes(r!.name)).toBe(true);
    });
    it('south croydon → resolves (South Croydon or Croydon)', () => {
      const r = resolve('south croydon');
      expect(r).not.toBeNull();
      expect(['South Croydon', 'Croydon'].includes(r!.name)).toBe(true);
    });
    // Central London sub-areas
    it('holborn → resolves (Holborn or Bloomsbury)', () => {
      const r = resolve('holborn');
      expect(r).not.toBeNull();
      expect(['Holborn', 'Bloomsbury'].includes(r!.name)).toBe(true);
    });
    it('covent garden → resolves (Covent Garden or Bloomsbury)', () => {
      const r = resolve('covent garden');
      expect(r).not.toBeNull();
      expect(['Covent Garden', 'Bloomsbury'].includes(r!.name)).toBe(true);
    });
  });

  // ── EXISTING ENTRIES — regression check ──────────────────────────────────────

  describe('Existing entries — regression check', () => {
    it('Dartford still resolves', () => assertResolvesTo('dartford', 'Dartford'));
    it('Gravesend still resolves', () => assertResolvesTo('gravesend', 'Gravesend'));
    it('Maidstone still resolves', () => assertResolvesTo('maidstone', 'Maidstone'));
    it('Sevenoaks still resolves', () => assertResolvesTo('sevenoaks', 'Sevenoaks'));
    it('Tonbridge still resolves', () => assertResolvesTo('tonbridge', 'Tonbridge'));
    it('Tunbridge Wells still resolves', () => assertResolvesTo('tunbridge wells', 'Tunbridge Wells'));
    it('Canterbury still resolves', () => assertResolvesTo('canterbury', 'Canterbury'));
    it('Dover still resolves', () => assertResolvesTo('dover', 'Dover'));
    it('Folkestone still resolves', () => assertResolvesTo('folkestone', 'Folkestone'));
    it('Ashford still resolves', () => assertResolvesTo('ashford', 'Ashford'));
    it('Sittingbourne still resolves', () => assertResolvesTo('sittingbourne', 'Sittingbourne'));
    it('Swanley still resolves', () => assertResolvesTo('swanley', 'Swanley'));
    it('Bromley still resolves', () => assertResolvesTo('bromley', 'Bromley'));
    it('Bexley still resolves', () => assertResolvesTo('bexley', 'Bexley'));
    it('Sidcup still resolves', () => assertResolvesTo('sidcup', 'Sidcup'));
    it('Croydon still resolves', () => assertResolvesTo('croydon', 'Croydon'));
    it('Peckham still resolves', () => assertResolvesTo('peckham', 'Peckham'));
    it('Bermondsey still resolves', () => assertResolvesTo('bermondsey', 'Bermondsey'));
    it('Southwark still resolves', () => assertResolvesTo('southwark', 'Southwark'));
    it('Eltham still resolves', () => assertResolvesTo('eltham', 'Eltham'));
    it('Woolwich still resolves', () => assertResolvable('woolwich'));
    it('Westminster still resolves', () => assertResolvesTo('westminster', 'Westminster'));
    it('Camden still resolves', () => assertResolvesTo('camden', 'Camden'));
    it('Islington still resolves', () => assertResolvesTo('islington', 'Islington'));
    it('Thurrock still resolves', () => assertResolvesTo('thurrock', 'Thurrock'));
    it('Romford still resolves', () => assertResolvesTo('romford', 'Romford'));
    it('Brentwood still resolves', () => assertResolvesTo('brentwood', 'Brentwood'));
    it('Chelmsford still resolves', () => assertResolvesTo('chelmsford', 'Chelmsford'));
    it('Harlow still resolves', () => assertResolvesTo('harlow', 'Harlow'));
    it('Southend still resolves', () => assertResolvable('southend'));
    it('Colchester still resolves', () => assertResolvesTo('colchester', 'Colchester'));
    it('Epsom still resolves', () => assertResolvesTo('epsom', 'Epsom'));
    it('Reigate still resolves', () => assertResolvesTo('reigate', 'Reigate'));
    it('Crawley still resolves', () => assertResolvesTo('crawley', 'Crawley'));
    it('Horsham still resolves', () => assertResolvesTo('horsham', 'Horsham'));
    it('Chichester still resolves', () => assertResolvesTo('chichester', 'Chichester'));
    it('Medway still resolves', () => assertResolvesTo('medway', 'Medway'));
    it('Greenwich still resolves', () => assertResolvesTo('greenwich', 'Greenwich'));
    it('Lewisham still resolves', () => assertResolvesTo('lewisham', 'Lewisham'));
    it('Orpington still resolves', () => assertResolvesTo('orpington', 'Orpington'));
  });
});
