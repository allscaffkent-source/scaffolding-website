/**
 * Ask It — Address Search Engine
 *
 * Pure functions for address search, formatting, and structured address
 * extraction. Used by the UI (via the backend proxy) and by session wiring.
 *
 * No external state. No side effects. No API calls — those are in the
 * backend proxy at /api/adviser/address-search.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * A single address search result returned by the backend proxy.
 * Mirrors AddressSearchResult in the API handler.
 */
export interface AddressSearchResult {
  /** Stable ID for this result */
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

/**
 * A confirmed, selected address — the customer has chosen this from the
 * suggestion list and confirmed it. This is what gets stored against the
 * project.
 *
 * Distinct from AddressSearchResult (a candidate) — a SelectedAddress is
 * authoritative for the session.
 */
export interface SelectedAddress {
  /** The full formatted address as displayed to the customer */
  displayName: string;
  /** House/building number */
  houseNumber: string | null;
  /** Street/road name */
  road: string | null;
  /** Suburb, village, or neighbourhood */
  locality: string | null;
  /** Town or city */
  town: string | null;
  /** County */
  county: string | null;
  /** UK postcode — null only if the provider did not return one */
  postcode: string | null;
  /** Country name */
  country: string;
  /** Latitude (WGS84) — null if not available */
  lat: number | null;
  /** Longitude (WGS84) — null if not available */
  lng: number | null;
  /** ISO 8601 timestamp when the customer selected this address */
  selectedAt: string;
  /** The turn index at which the address was selected */
  selectedAtTurn: number;
  /** The data source */
  source: 'nominatim' | 'manual';
}

/**
 * The state of the address finder at any point in the conversation.
 */
export type AddressFinderState =
  | 'idle'           // Not yet active — Ask It hasn't asked for the address
  | 'active'         // Ask It has asked for the address — finder is open
  | 'searching'      // Customer is typing — debounced search in progress
  | 'suggestions'    // Suggestions are showing
  | 'selected'       // Customer has selected a suggestion — awaiting confirmation
  | 'confirmed'      // Customer has confirmed — address is authoritative
  | 'manual'         // Customer typed a free-text address (no suggestion selected)
  | 'error';         // Search failed — fallback to free-text

// ── Address formatting ────────────────────────────────────────────────────────

/**
 * Format an AddressSearchResult into a short one-line display string.
 * Used in the suggestion dropdown.
 *
 * Example: "25 Well Hall Road, Eltham, London SE9 6TN"
 */
export function formatAddressResult(result: AddressSearchResult): string {
  return result.displayName;
}

/**
 * Format an AddressSearchResult into a short confirmation string for Ask It
 * to read back to the customer.
 *
 * Example: "25 Well Hall Road, Eltham, London SE9 6TN"
 */
export function formatAddressForConfirmation(result: AddressSearchResult): string {
  const parts: string[] = [];

  if (result.houseNumber && result.road) {
    parts.push(`${result.houseNumber} ${result.road}`);
  } else if (result.road) {
    parts.push(result.road);
  }

  if (result.locality) parts.push(result.locality);
  if (result.town && result.town !== result.locality) parts.push(result.town);
  if (result.postcode) parts.push(result.postcode);

  return parts.join(', ') || result.displayName;
}

/**
 * Build the Ask It confirmation question for a selected address.
 *
 * Example: "Thanks. I've got 25 Well Hall Road, Eltham, London SE9 6TN — is that the property?"
 */
export function buildAddressConfirmationQuestion(result: AddressSearchResult): string {
  const formatted = formatAddressForConfirmation(result);
  return `Thanks. I've got ${formatted} — is that the property?`;
}

/**
 * Build the Ask It acknowledgement after the customer confirms.
 *
 * Example: "Perfect. I'll use 25 Well Hall Road, Eltham, London SE9 6TN as the project address."
 */
export function buildAddressConfirmedAcknowledgement(address: SelectedAddress): string {
  return `Perfect. I'll use ${address.displayName} as the project address.`;
}

// ── Postcode and locality extraction ─────────────────────────────────────────

/**
 * Extract a UK postcode from a string.
 * Returns the postcode in normalised uppercase form, or null.
 *
 * Handles: "SE9 6TN", "se96tn", "SE9  6TN"
 */
export function extractPostcode(text: string): string | null {
  const match = text.match(/\b([A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2})\b/i);
  if (!match) return null;
  // Normalise: uppercase, single space before inward code
  const raw = match[1].toUpperCase().replace(/\s+/g, '');
  // Insert space before last 3 chars
  return `${raw.slice(0, -3)} ${raw.slice(-3)}`;
}

/**
 * Extract the locality (suburb/village/town) from an AddressSearchResult.
 * Returns the most specific available locality name.
 */
export function extractLocality(result: AddressSearchResult): string | null {
  return result.locality ?? result.town ?? result.county ?? null;
}

// ── SelectedAddress builder ───────────────────────────────────────────────────

/**
 * Convert an AddressSearchResult into a SelectedAddress.
 * Called when the customer confirms a suggestion.
 */
export function buildSelectedAddress(
  result: AddressSearchResult,
  turnIndex: number,
): SelectedAddress {
  return {
    displayName: formatAddressForConfirmation(result),
    houseNumber: result.houseNumber,
    road: result.road,
    locality: result.locality,
    town: result.town,
    county: result.county,
    postcode: result.postcode,
    country: result.country,
    lat: result.lat,
    lng: result.lng,
    selectedAt: new Date().toISOString(),
    selectedAtTurn: turnIndex,
    source: 'nominatim',
  };
}

/**
 * Build a SelectedAddress from a free-text address string (manual entry).
 * Used when the customer types an address without selecting from suggestions.
 */
export function buildManualSelectedAddress(
  freeText: string,
  turnIndex: number,
): SelectedAddress {
  const postcode = extractPostcode(freeText);
  return {
    displayName: freeText.trim(),
    houseNumber: null,
    road: null,
    locality: null,
    town: null,
    county: null,
    postcode,
    country: 'United Kingdom',
    lat: null,
    lng: null,
    selectedAt: new Date().toISOString(),
    selectedAtTurn: turnIndex,
    source: 'manual',
  };
}

// ── Search query helpers ──────────────────────────────────────────────────────

/**
 * Determine whether a query string is long enough to trigger a search.
 * Minimum 3 characters after trimming.
 */
export function isSearchableQuery(query: string): boolean {
  return query.trim().length >= 3;
}

/**
 * Determine whether a query looks like a bare UK postcode (with no street name).
 * Matches full postcodes like "SE9 6UE", "DA1 2AB", "ME14 1AB", "SW1A 2AA".
 * Returns true only when the ENTIRE trimmed query is a postcode — not when a
 * postcode appears at the end of a longer address string.
 */
export function isBarePostcodeQuery(query: string): boolean {
  return /^[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2}$/i.test(query.trim());
}

/**
 * Sanitise a search query — remove characters that are not useful in an
 * address search. Preserves letters, digits, spaces, commas, hyphens,
 * apostrophes, and full stops.
 */
export function sanitiseSearchQuery(query: string): string {
  return query.replace(/[^\w\s,.\-']/g, '').trim();
}

/**
 * Determine whether the address finder should be shown.
 *
 * The finder activates when:
 * 1. Ask It has asked for the address (askedFields has 'address-request')
 * 2. The Brain has no address yet (knownAddress is null)
 *
 * The finder HIDES as soon as the Brain has captured any address — whether
 * candidate (addressNeedsConfirmation) or confirmed (addressConfirmed).
 * Once an address is captured, Ask It asks "I've got [address] — is that
 * right?" in the conversation. The customer answers via the normal
 * microphone/text input, not the address bar. The address bar must not
 * compete with the microphone at that point.
 *
 * If the customer says "No" the Brain clears knownAddress back to null,
 * which causes this function to return true again — the bar reappears so
 * the customer can provide the correct address.
 *
 * ADDRESS FINDER LIFECYCLE:
 *   hidden  → address-request asked, knownAddress null     → SHOW
 *   visible → customer provides address, knownAddress set  → HIDE
 *   hidden  → customer confirms ("yes")                    → stays hidden
 *   hidden  → customer rejects ("no"), knownAddress null   → SHOW again
 *
 * This is a pure function — it does not mutate the session.
 */
export function shouldShowAddressFinder(
  askedFields: Set<string>,
  knownAddress: string | null,
  addressConfirmed: boolean,
): boolean {
  if (!askedFields.has('address-request')) return false;
  // Hide as soon as the Brain has any address (candidate or confirmed).
  // The verbal confirmation happens in the conversation, not the address bar.
  if (knownAddress) return false;
  // Belt-and-braces: also hide if explicitly confirmed (should be covered above,
  // but guards against any future state where knownAddress could be cleared
  // while addressConfirmed is still true).
  if (addressConfirmed) return false;
  return true;
}

/**
 * Determine whether a set of search results is ambiguous — i.e. there are
 * multiple results that could plausibly be the correct property.
 *
 * Ambiguous when: 2+ results share the same road name but have different
 * house numbers or localities.
 */
export function isAmbiguousResult(results: AddressSearchResult[]): boolean {
  if (results.length <= 1) return false;
  const roads = new Set(results.map(r => r.road?.toLowerCase() ?? ''));
  // If all results are on the same road, they're ambiguous (different house numbers)
  if (roads.size === 1 && roads.has('') === false) return true;
  // If there are multiple results, they're always ambiguous — customer must choose
  return results.length > 1;
}

// ── PropertyIdentity ──────────────────────────────────────────────────────────

/**
 * PropertyIdentity — the resolved, authoritative record for a specific property.
 *
 * This is the root property context for the VGTE measuring tool and the
 * Project Brain. It is created when the user selects and confirms an address
 * from the autocomplete finder, when they submit a manual entry, or when they
 * choose to skip the address step entirely.
 *
 * ADDRESS STATUS (explicit provenance — never blur these certainty levels):
 *   ADDRESS_FOUND   — address was resolved from a real address provider (Nominatim)
 *                     and the user confirmed the specific property.
 *                     verificationConfidence: 1.00
 *   ADDRESS_MANUAL  — address was typed manually by the user; no provider
 *                     resolution occurred. Customer/trade-entered information.
 *                     verificationConfidence: 0.00
 *   ADDRESS_SKIPPED — no address was supplied; the user chose to continue
 *                     without one. The measurement session is still valid.
 *                     verificationConfidence: 0.00
 *
 * VERIFICATION STATUS (legacy — kept for UI display compatibility):
 *   VERIFIED   — maps to ADDRESS_FOUND
 *   UNVERIFIED — maps to ADDRESS_MANUAL or ADDRESS_SKIPPED
 *   PENDING    — address was selected but not yet confirmed by the user
 *
 * SOURCE:
 *   nominatim  — resolved via Nominatim (OpenStreetMap) address search
 *   manual     — typed by the user without provider resolution
 *   skipped    — no address provided; user chose to proceed without one
 *
 * IMPORTANT: Do NOT invent propertyId, postcode, lat, lng, or placeId values.
 * Only populate fields that were genuinely returned by the provider or entered
 * by the user. Null means "not available", not "unknown".
 */
export interface PropertyIdentity {
  /** Stable ID for this property record (generated client-side, UUID-style) */
  propertyId: string;
  /** Full formatted address as displayed to the user */
  formattedAddress: string;
  /** UK postcode — null if not supplied by the provider or user */
  postcode: string | null;
  /** Latitude (WGS84) — null for manual entries and skipped */
  lat: number | null;
  /** Longitude (WGS84) — null for manual entries and skipped */
  lng: number | null;
  /** Provider place/result ID — null for manual entries and skipped */
  placeId: string | null;
  /**
   * UPRN (Unique Property Reference Number) — null unless genuinely supplied
   * by a provider that returns UPRNs. Nominatim does NOT return UPRNs.
   * Never invent or derive a UPRN.
   */
  uprn: string | null;
  /**
   * Explicit address provenance status. Never blur these certainty levels:
   *   ADDRESS_FOUND   — externally sourced, user-confirmed (verificationConfidence: 1.00)
   *   ADDRESS_MANUAL  — user-entered, unverified (verificationConfidence: 0.00)
   *   ADDRESS_SKIPPED — no address supplied (verificationConfidence: 0.00)
   */
  addressStatus: 'ADDRESS_FOUND' | 'ADDRESS_MANUAL' | 'ADDRESS_SKIPPED';
  /**
   * Confidence that this address is correct.
   *   1.00 — externally verified (ADDRESS_FOUND)
   *   0.00 — user-entered or skipped (ADDRESS_MANUAL, ADDRESS_SKIPPED)
   * Never assign 0.50 to a manually entered address — it has not been
   * externally verified and must not be treated as partially verified.
   */
  verificationConfidence: number;
  /** Whether this property has been verified by a real address provider (legacy display field) */
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'PENDING';
  /** The data source that resolved this property */
  source: 'nominatim' | 'manual' | 'skipped';
  /** The original text the user typed before selection (empty string for skipped) */
  originalUserInput: string;
  /** ISO 8601 timestamp when this PropertyIdentity was created */
  timestamp: string;
}

/**
 * Build a PropertyIdentity from a confirmed AddressSearchResult.
 * addressStatus: ADDRESS_FOUND — externally sourced, user-confirmed.
 * verificationConfidence: 1.00
 */
export function buildPropertyIdentity(
  result: AddressSearchResult,
  originalInput: string,
): PropertyIdentity {
  return {
    propertyId: generatePropertyId(),
    formattedAddress: formatAddressForConfirmation(result),
    postcode: result.postcode,
    lat: result.lat,
    lng: result.lng,
    placeId: result.id,
    uprn: null, // Nominatim does not return UPRNs
    addressStatus: 'ADDRESS_FOUND',
    verificationConfidence: 1.00,
    verificationStatus: 'VERIFIED',
    source: 'nominatim',
    originalUserInput: originalInput,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Build a PropertyIdentity from a manual free-text entry.
 * addressStatus: ADDRESS_MANUAL — user-entered, unverified.
 * verificationConfidence: 0.00 — this is customer/trade-entered information,
 * not externally verified. Never assign 0.50 to a manually entered address.
 */
export function buildManualPropertyIdentity(
  freeText: string,
): PropertyIdentity {
  const postcode = extractPostcode(freeText);
  return {
    propertyId: generatePropertyId(),
    formattedAddress: freeText.trim(),
    postcode,
    lat: null,
    lng: null,
    placeId: null,
    uprn: null,
    addressStatus: 'ADDRESS_MANUAL',
    verificationConfidence: 0.00,
    verificationStatus: 'UNVERIFIED',
    source: 'manual',
    originalUserInput: freeText,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Build a PropertyIdentity for the ADDRESS_SKIPPED state.
 * Used when the user chooses to proceed without supplying an address.
 * The measurement session is still valid — address can be added later.
 * addressStatus: ADDRESS_SKIPPED — no address supplied.
 * verificationConfidence: 0.00
 *
 * IMPORTANT: Adding an address later via buildPropertyIdentity() or
 * buildManualPropertyIdentity() updates property metadata ONLY.
 * It must NEVER overwrite or reset existing measurement data.
 */
export function buildSkippedPropertyIdentity(): PropertyIdentity {
  return {
    propertyId: generatePropertyId(),
    formattedAddress: '',
    postcode: null,
    lat: null,
    lng: null,
    placeId: null,
    uprn: null,
    addressStatus: 'ADDRESS_SKIPPED',
    verificationConfidence: 0.00,
    verificationStatus: 'UNVERIFIED',
    source: 'skipped',
    originalUserInput: '',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Generate a simple client-side property ID.
 * Not a UPRN — just a stable session identifier.
 */
function generatePropertyId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `prop-${ts}-${rand}`;
}

/**
 * Build the Ask It message when the address finder returns no results.
 *
 * When the query is a bare postcode, the message explains that a postcode
 * alone is not enough — the user needs to add a house number or street name.
 * This prevents the confusing "try adding the postcode" message when the user
 * already entered a postcode.
 */
export function buildNoResultsMessage(query: string): string {
  if (isBarePostcodeQuery(query)) {
    return (
      `I can see the postcode ${query.trim().toUpperCase()} — could you add the house number or street name as well? ` +
      `For example: "12 Well Hall Road, ${query.trim().toUpperCase()}"`
    );
  }
  return (
    `I couldn't find an exact match for "${query}". ` +
    `Could you try adding the postcode, or type the full address?`
  );
}

/**
 * Build the Ask It message when the address search fails.
 */
export function buildSearchErrorMessage(): string {
  return (
    `I'm having trouble looking that up right now. ` +
    `Could you type the full address and postcode and I'll use that?`
  );
}

/**
 * Build the Ask It message when the customer wants to correct a confirmed address.
 */
export function buildAddressCorrectionPrompt(): string {
  return `Of course — what's the correct address?`;
}
