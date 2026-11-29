/**
 * GET /api/adviser/address-search?q=<query>
 *
 * UK address autocomplete proxy — calls Nominatim (OpenStreetMap).
 * No API key required. Rate-limited to 1 req/s per Nominatim policy.
 * Returns structured UK address results only.
 *
 * Response shape:
 *   { results: AddressSearchResult[] }
 *
 * Error shape:
 *   { error: string }
 *
 * PRIVATE DEVELOPMENT ONLY — not a public API.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import type { Request, Response } from 'express';

// ── Rate limiter ──────────────────────────────────────────────────────────────
// Nominatim usage policy: max 1 request per second.
// We track the last request time and enforce a minimum 1100ms gap.

let lastNominatimRequestAt = 0;
const NOMINATIM_MIN_INTERVAL_MS = 1100;

async function nominatimRateLimitedFetch(url: string): Promise<globalThis.Response> {
  const now = Date.now();
  const elapsed = now - lastNominatimRequestAt;
  if (elapsed < NOMINATIM_MIN_INTERVAL_MS) {
    await new Promise(resolve => setTimeout(resolve, NOMINATIM_MIN_INTERVAL_MS - elapsed));
  }
  lastNominatimRequestAt = Date.now();
  return fetch(url, {
    headers: {
      'User-Agent': 'AllScaffoldingServicesKent/1.0 (https://allscaff.uk; ask-it-address-search)',
      'Accept': 'application/json',
    },
  }) as unknown as Response;
}

// ── Handler ───────────────────────────────────────────────────────────────────

export default async function handler(req: Request, res: Response): Promise<void> {
  const query = (req.query['q'] as string | undefined)?.trim() ?? '';

  if (!query || query.length < 3) {
    res.json({ results: [] });
    return;
  }

  if (query.length > 200) {
    res.status(400).json({ error: 'Query too long' });
    return;
  }

  // Sanitise — allow only printable ASCII + common address chars
  const sanitised = query.replace(/[^\w\s,.\-']/g, '').trim();
  if (!sanitised) {
    res.json({ results: [] });
    return;
  }

  // Detect bare postcode queries (e.g. "SE9 6UE").
  // Nominatim's free-text search returns poor results for bare postcodes —
  // it may return the postcode district area rather than specific streets.
  // When a bare postcode is entered, we return zero results immediately so
  // the UI can show the helpful "add a house number or street name" message.
  // The user should type e.g. "12 Well Hall Road SE9 6UE" for a useful search.
  const isBarePostcode = /^[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2}$/i.test(sanitised);
  if (isBarePostcode) {
    res.json({ results: [] });
    return;
  }

  try {
    // Nominatim structured search — UK only, address detail, max 8 results
    const params = new URLSearchParams({
      q: sanitised,
      countrycodes: 'gb',
      addressdetails: '1',
      format: 'jsonv2',
      limit: '8',
      'accept-language': 'en-GB',
    });

    const nominatimUrl = `https://nominatim.openstreetmap.org/search?${params.toString()}`;

    const upstream = await nominatimRateLimitedFetch(nominatimUrl);

    if (!upstream.ok) {
      res.status(502).json({ error: 'Address service temporarily unavailable' });
      return;
    }

    const raw = await (upstream as unknown as globalThis.Response).json() as NominatimResult[];

    // Filter to residential/building results and format
    const results = raw
      .filter(r => isUsableResult(r))
      .slice(0, 6)
      .map(r => formatResult(r));

    res.json({ results });
  } catch {
    res.status(502).json({ error: 'Address service temporarily unavailable' });
  }
}

// ── Nominatim types ───────────────────────────────────────────────────────────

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

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Accept results that are likely to be a specific property or street address.
 * Reject country/region/county-level results.
 *
 * ROOT CAUSE NOTE (2026-10-04):
 * Nominatim returns class:"None" (the string "None") for post_box, post_office,
 * and several other useful result types. These have valid road fields but were
 * being rejected because "None" is not in usableClasses and "post_box" is not
 * in usableTypes. The fix: if the result is GB and has street info, accept it
 * regardless of class/type. The class/type check is now only used to reject
 * results that have NO street info (country, region, county, postcode-only).
 */
function isUsableResult(r: NominatimResult): boolean {
  if (r.address.country_code !== 'gb') return false;

  // Must have at least a road name or house number.
  // This is the primary quality gate — it rejects country/region/county/
  // postcode-only results which have no street-level information.
  const hasStreetInfo = !!(r.address.road || r.address.house_number);
  if (!hasStreetInfo) return false;

  // Reject pure administrative/political boundaries even if they somehow
  // have a road field (e.g. a county boundary that passes through a street).
  const rejectClasses = new Set(['boundary', 'administrative']);
  const rejectTypes  = new Set(['country', 'state', 'county', 'region', 'postcode', 'postal_code']);
  if (rejectClasses.has(r.class) && rejectTypes.has(r.type)) return false;

  // Accept everything else with street info — post_box, building, highway,
  // amenity, place, man_made, etc. Nominatim returns class:"None" for many
  // useful result types (post_box, post_office) so we cannot rely on class.
  return true;
}

/**
 * Format a Nominatim result into a clean AddressSearchResult.
 */
function formatResult(r: NominatimResult): AddressSearchResult {
  const addr = r.address;

  // Build the display line: "25 Well Hall Road, Eltham, London SE9 6TN"
  const parts: string[] = [];

  if (addr.house_number && addr.road) {
    parts.push(`${addr.house_number} ${addr.road}`);
  } else if (addr.road) {
    parts.push(addr.road);
  }

  const locality = addr.suburb ?? addr.village ?? addr.town ?? addr.city ?? null;
  if (locality) parts.push(locality);

  // County or city if different from locality
  const area = addr.city ?? addr.county ?? null;
  if (area && area !== locality) parts.push(area);

  if (addr.postcode) parts.push(addr.postcode);

  const displayName = parts.join(', ');

  return {
    id: `${r.osm_type}-${r.osm_id}`,
    displayName: displayName || r.display_name,
    houseNumber: addr.house_number ?? null,
    road: addr.road ?? null,
    locality: locality,
    town: addr.town ?? addr.city ?? null,
    county: addr.county ?? null,
    postcode: addr.postcode ?? null,
    country: addr.country ?? 'United Kingdom',
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    source: 'nominatim',
  };
}

// ── Exported type (shared with frontend) ─────────────────────────────────────

export interface AddressSearchResult {
  /** Stable ID for this result (osm_type-osm_id) */
  id: string;
  /** Full formatted display address */
  displayName: string;
  /** House/building number if available */
  houseNumber: string | null;
  /** Street/road name */
  road: string | null;
  /** Suburb, village, or neighbourhood */
  locality: string | null;
  /** Town or city */
  town: string | null;
  /** County */
  county: string | null;
  /** UK postcode */
  postcode: string | null;
  /** Country name */
  country: string;
  /** Latitude (WGS84) */
  lat: number;
  /** Longitude (WGS84) */
  lng: number;
  /** Data source */
  source: 'nominatim';
}
