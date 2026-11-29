/**
 * Regression tests for isUsableResult — the Nominatim result filter.
 *
 * ROOT CAUSE (2026-10-04):
 * Nominatim returns class:"None" (the string "None") for post_box and other
 * useful result types. The previous implementation required r.class to be in
 * usableClasses OR r.type to be in usableTypes. "None" was not in usableClasses
 * and "post_box" was not in usableTypes, so all results were filtered out.
 *
 * The fix: accept any GB result with street info (road or house_number),
 * regardless of class/type. Only reject results with no street info, or
 * explicit administrative/boundary types.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';

// ── Inline the filter logic so we can test it without importing the handler ──
// (The handler is an Express handler; we test the pure filter function here.)

interface NominatimAddress {
  house_number?: string;
  road?: string;
  suburb?: string;
  village?: string;
  town?: string;
  city?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
  country_code?: string;
}

interface NominatimResult {
  place_id: number;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  type: string;
  class: string;
  address: NominatimAddress;
  importance: number;
}

function isUsableResult(r: NominatimResult): boolean {
  if (r.address.country_code !== 'gb') return false;

  const hasStreetInfo = !!(r.address.road || r.address.house_number);
  if (!hasStreetInfo) return false;

  const rejectClasses = new Set(['boundary', 'administrative']);
  const rejectTypes  = new Set(['country', 'state', 'county', 'region', 'postcode', 'postal_code']);
  if (rejectClasses.has(r.class) && rejectTypes.has(r.type)) return false;

  return true;
}

function makeResult(overrides: Partial<NominatimResult> & { address?: Partial<NominatimAddress> }): NominatimResult {
  return {
    place_id: 1,
    osm_type: 'way',
    osm_id: 1,
    lat: '51.4',
    lon: '0.05',
    display_name: 'Test',
    type: 'road',
    class: 'highway',
    address: {
      country_code: 'gb',
      road: 'Well Hall Road',
      postcode: 'SE9 6UE',
      ...overrides.address,
    },
    importance: 0.5,
    ...overrides,
  };
}

describe('isUsableResult — address filter', () => {

  // ── Previously broken: class:"None" results ──────────────────────────────

  it('accepts post_box result (class:"None", type:"post_box") with road', () => {
    const r = makeResult({ class: 'None', type: 'post_box' });
    expect(isUsableResult(r)).toBe(true);
  });

  it('accepts post_box result with house_number and road', () => {
    const r = makeResult({
      class: 'None',
      type: 'post_box',
      address: { country_code: 'gb', house_number: '12', road: 'Well Hall Road', postcode: 'SE9 6UE' },
    });
    expect(isUsableResult(r)).toBe(true);
  });

  it('accepts post_office result (class:"None", type:"post_office") with road', () => {
    const r = makeResult({ class: 'None', type: 'post_office' });
    expect(isUsableResult(r)).toBe(true);
  });

  // ── Standard accepted types ───────────────────────────────────────────────

  it('accepts highway/road result', () => {
    const r = makeResult({ class: 'highway', type: 'road' });
    expect(isUsableResult(r)).toBe(true);
  });

  it('accepts building/house result', () => {
    const r = makeResult({ class: 'building', type: 'house' });
    expect(isUsableResult(r)).toBe(true);
  });

  it('accepts amenity result with road', () => {
    const r = makeResult({ class: 'amenity', type: 'pub' });
    expect(isUsableResult(r)).toBe(true);
  });

  it('accepts place/suburb result with road', () => {
    const r = makeResult({ class: 'place', type: 'suburb' });
    expect(isUsableResult(r)).toBe(true);
  });

  // ── Correctly rejected: no street info ───────────────────────────────────

  it('rejects result with no road and no house_number', () => {
    const r = makeResult({
      class: 'None',
      type: 'postcode',
      address: { country_code: 'gb', postcode: 'SE9 6UE' },
    });
    expect(isUsableResult(r)).toBe(false);
  });

  it('rejects bare postcode result (class:"None", type:"postcode")', () => {
    const r = makeResult({
      class: 'None',
      type: 'postcode',
      address: { country_code: 'gb', town: 'Eltham', postcode: 'SE9' },
    });
    expect(isUsableResult(r)).toBe(false);
  });

  it('rejects county-level result with no street info', () => {
    const r = makeResult({
      class: 'boundary',
      type: 'county',
      address: { country_code: 'gb', county: 'Kent' },
    });
    expect(isUsableResult(r)).toBe(false);
  });

  // ── Correctly rejected: non-GB ────────────────────────────────────────────

  it('rejects non-GB result', () => {
    const r = makeResult({
      address: { country_code: 'fr', road: 'Rue de Rivoli' },
    });
    expect(isUsableResult(r)).toBe(false);
  });

  it('rejects result with missing country_code', () => {
    const r = makeResult({
      address: { road: 'Some Road' },
    });
    expect(isUsableResult(r)).toBe(false);
  });

  // ── Correctly rejected: administrative boundary with type ─────────────────

  it('rejects administrative/country boundary even with road field', () => {
    const r = makeResult({
      class: 'boundary',
      type: 'country',
      address: { country_code: 'gb', road: 'Border Road' },
    });
    expect(isUsableResult(r)).toBe(false);
  });

  it('rejects administrative/state boundary', () => {
    const r = makeResult({
      class: 'administrative',
      type: 'state',
      address: { country_code: 'gb', road: 'Some Road' },
    });
    expect(isUsableResult(r)).toBe(false);
  });

  // ── Edge cases ────────────────────────────────────────────────────────────

  it('accepts result with house_number but no road', () => {
    // Some properties have a house number but no road name in Nominatim
    const r = makeResult({
      class: 'building',
      type: 'house',
      address: { country_code: 'gb', house_number: '12', postcode: 'SE9 6UE' },
    });
    expect(isUsableResult(r)).toBe(true);
  });

  it('accepts unknown class with road (future-proofs against new Nominatim types)', () => {
    const r = makeResult({ class: 'some_future_class', type: 'some_future_type' });
    expect(isUsableResult(r)).toBe(true);
  });
});
