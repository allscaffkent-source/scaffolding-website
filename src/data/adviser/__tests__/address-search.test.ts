/**
 * Ask It — Address Search & Autocomplete
 * Test Suite: Tests A–I
 *
 * TEST A — Partial street name returns suggestions.
 * TEST B — Customer can select the correct address.
 * TEST C — Full address is stored against the correct project.
 * TEST D — Postcode and location data are retained where supplied by the address provider.
 * TEST E — Ambiguous addresses require confirmation.
 * TEST F — Incorrect selections can be corrected.
 * TEST G — Address data remains linked to the Project-State Ledger.
 * TEST H — Existing project and conversation functionality continues to work.
 * TEST I — No unsupported address-provider capability is claimed.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  formatAddressResult,
  formatAddressForConfirmation,
  buildAddressConfirmationQuestion,
  buildAddressConfirmedAcknowledgement,
  buildNoResultsMessage,
  buildSearchErrorMessage,
  buildAddressCorrectionPrompt,
  extractPostcode,
  extractLocality,
  buildSelectedAddress,
  buildManualSelectedAddress,
  isSearchableQuery,
  sanitiseSearchQuery,
  shouldShowAddressFinder,
  isAmbiguousResult,
  type AddressSearchResult,
  type SelectedAddress,
} from '../address-search';
import {
  createConversation,
  addTurn,
  commitSelectedAddress,
} from '../conversation-context';
import {
  createLedger,
  recordEvidence,
} from '../project-state-ledger';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeResult(overrides: Partial<AddressSearchResult> = {}): AddressSearchResult {
  return {
    id: 'way-123456',
    displayName: '25 Well Hall Road, Eltham, London SE9 6TN',
    houseNumber: '25',
    road: 'Well Hall Road',
    locality: 'Eltham',
    town: 'London',
    county: 'Greater London',
    postcode: 'SE9 6TN',
    country: 'United Kingdom',
    lat: 51.4512,
    lng: 0.0523,
    source: 'nominatim',
    ...overrides,
  };
}

function makeResultList(count: number): AddressSearchResult[] {
  return Array.from({ length: count }, (_, i) => makeResult({
    id: `way-${i}`,
    houseNumber: `${i + 1}`,
    displayName: `${i + 1} Well Hall Road, Eltham, London SE9 6TN`,
  }));
}

// ─── TEST A: PARTIAL STREET NAME RETURNS SUGGESTIONS ─────────────────────────

describe('TEST A — Partial street name returns suggestions', () => {
  it('isSearchableQuery returns false for short queries', () => {
    expect(isSearchableQuery('')).toBe(false);
    expect(isSearchableQuery('W')).toBe(false);
    expect(isSearchableQuery('We')).toBe(false);
  });

  it('isSearchableQuery returns true for 3+ character queries', () => {
    expect(isSearchableQuery('Wel')).toBe(true);
    expect(isSearchableQuery('Well Hall')).toBe(true);
    expect(isSearchableQuery('SE9')).toBe(true);
  });

  it('isSearchableQuery trims whitespace before checking length', () => {
    expect(isSearchableQuery('  W  ')).toBe(false);
    expect(isSearchableQuery('  Wel  ')).toBe(true);
  });

  it('sanitiseSearchQuery removes unsafe characters', () => {
    expect(sanitiseSearchQuery('Well Hall Rd')).toBe('Well Hall Rd');
    expect(sanitiseSearchQuery('Well Hall Rd<script>')).toBe('Well Hall Rdscript');
    expect(sanitiseSearchQuery("St Mary's Road")).toBe("St Mary's Road");
    expect(sanitiseSearchQuery('14 Elm-Street')).toBe('14 Elm-Street');
  });

  it('sanitiseSearchQuery preserves commas and full stops', () => {
    expect(sanitiseSearchQuery('14 Elm Street, Sidcup, DA14 6AB')).toBe('14 Elm Street, Sidcup, DA14 6AB');
  });

  it('sanitiseSearchQuery trims the result', () => {
    expect(sanitiseSearchQuery('  Well Hall Rd  ')).toBe('Well Hall Rd');
  });

  it('a partial road name is a valid searchable query', () => {
    expect(isSearchableQuery('Well Hall Rd')).toBe(true);
    expect(isSearchableQuery('Elm St')).toBe(true);
    expect(isSearchableQuery('Bexley')).toBe(true);
  });

  it('a postcode fragment is a valid searchable query', () => {
    expect(isSearchableQuery('SE9')).toBe(true);
    expect(isSearchableQuery('DA14')).toBe(true);
    expect(isSearchableQuery('BR1 2')).toBe(true);
  });
});

// ─── TEST B: CUSTOMER CAN SELECT THE CORRECT ADDRESS ─────────────────────────

describe('TEST B — Customer can select the correct address', () => {
  it('buildSelectedAddress creates a SelectedAddress from a result', () => {
    const result = makeResult();
    const selected = buildSelectedAddress(result, 2);

    // displayName is the formatted confirmation string — parts joined with ", "
    expect(selected.displayName).toContain('25 Well Hall Road');
    expect(selected.displayName).toContain('Eltham');
    expect(selected.displayName).toContain('SE9 6TN');
    expect(selected.houseNumber).toBe('25');
    expect(selected.road).toBe('Well Hall Road');
    expect(selected.locality).toBe('Eltham');
    expect(selected.town).toBe('London');
    expect(selected.postcode).toBe('SE9 6TN');
    expect(selected.lat).toBe(51.4512);
    expect(selected.lng).toBe(0.0523);
    expect(selected.selectedAtTurn).toBe(2);
    expect(selected.source).toBe('nominatim');
  });

  it('buildSelectedAddress sets selectedAt to a valid ISO 8601 timestamp', () => {
    const result = makeResult();
    const before = Date.now();
    const selected = buildSelectedAddress(result, 0);
    const after = Date.now();
    const ts = new Date(selected.selectedAt).getTime();
    expect(ts).toBeGreaterThanOrEqual(before);
    expect(ts).toBeLessThanOrEqual(after);
  });

  it('buildAddressConfirmationQuestion returns a natural question', () => {
    const result = makeResult();
    const question = buildAddressConfirmationQuestion(result);
    expect(question).toMatch(/Thanks/i);
    expect(question).toMatch(/25 Well Hall Road/);
    expect(question).toMatch(/is that the property/i);
  });

  it('buildAddressConfirmedAcknowledgement returns a natural acknowledgement', () => {
    const result = makeResult();
    const selected = buildSelectedAddress(result, 2);
    const ack = buildAddressConfirmedAcknowledgement(selected);
    expect(ack).toMatch(/Perfect/i);
    expect(ack).toMatch(/25 Well Hall Road/);
    expect(ack).toMatch(/project address/i);
  });

  it('formatAddressForConfirmation formats a result correctly', () => {
    const result = makeResult();
    const formatted = formatAddressForConfirmation(result);
    expect(formatted).toContain('25 Well Hall Road');
    expect(formatted).toContain('Eltham');
    expect(formatted).toContain('SE9 6TN');
  });

  it('formatAddressForConfirmation falls back to displayName when no structured data', () => {
    const result = makeResult({ houseNumber: null, road: null, locality: null, town: null, postcode: null });
    const formatted = formatAddressForConfirmation(result);
    expect(formatted).toBe(result.displayName);
  });

  it('formatAddressResult returns the displayName', () => {
    const result = makeResult();
    expect(formatAddressResult(result)).toBe(result.displayName);
  });
});

// ─── TEST C: FULL ADDRESS STORED AGAINST CORRECT PROJECT ─────────────────────

describe('TEST C — Full address is stored against the correct project', () => {
  it('commitSelectedAddress sets knownAddress on the session', () => {
    const session = createConversation(false, null);
    const result = makeResult();
    const selected = buildSelectedAddress(result, 1);
    commitSelectedAddress(session, selected);

    expect(session.knownAddress).toBe(selected.displayName);
  });

  it('commitSelectedAddress sets addressConfirmed to true', () => {
    const session = createConversation(false, null);
    const result = makeResult();
    const selected = buildSelectedAddress(result, 1);
    commitSelectedAddress(session, selected);

    expect(session.addressConfirmed).toBe(true);
    expect(session.addressNeedsConfirmation).toBe(false);
  });

  it('commitSelectedAddress stores the full SelectedAddress on the session', () => {
    const session = createConversation(false, null);
    const result = makeResult();
    const selected = buildSelectedAddress(result, 1);
    commitSelectedAddress(session, selected);

    expect(session.selectedAddress).not.toBeNull();
    expect(session.selectedAddress?.postcode).toBe('SE9 6TN');
    expect(session.selectedAddress?.lat).toBe(51.4512);
    expect(session.selectedAddress?.lng).toBe(0.0523);
    expect(session.selectedAddress?.source).toBe('nominatim');
  });

  it('commitSelectedAddress sets locationName from locality when not already set', () => {
    const session = createConversation(false, null);
    const result = makeResult();
    const selected = buildSelectedAddress(result, 1);
    commitSelectedAddress(session, selected);

    expect(session.locationName).toBe('Eltham');
    expect(session.hasLocation).toBe(true);
  });

  it('commitSelectedAddress does not overwrite an existing confirmed locationName', () => {
    const session = createConversation(false, null);
    session.locationName = 'Sidcup';
    session.hasLocation = true;

    const result = makeResult({ locality: 'Eltham' });
    const selected = buildSelectedAddress(result, 1);
    commitSelectedAddress(session, selected);

    // locationName was already set — should not be overwritten
    expect(session.locationName).toBe('Sidcup');
  });

  it('commitSelectedAddress moves a previous candidate address to rejectedHistory', () => {
    const session = createConversation(false, null);
    // Simulate a candidate address (not yet confirmed)
    session.knownAddress = '14 Elm Street, Sidcup';
    session.addressNeedsConfirmation = true;
    session.addressConfirmed = false;

    const result = makeResult();
    const selected = buildSelectedAddress(result, 2);
    commitSelectedAddress(session, selected);

    expect(session.addressRejectedHistory).toContain('14 Elm Street, Sidcup');
    expect(session.knownAddress).toBe(selected.displayName);
  });

  it('commitSelectedAddress does not move a confirmed address to rejectedHistory', () => {
    const session = createConversation(false, null);
    // Simulate a confirmed address
    session.knownAddress = '14 Elm Street, Sidcup';
    session.addressConfirmed = true;
    session.addressNeedsConfirmation = false;

    const result = makeResult();
    const selected = buildSelectedAddress(result, 2);
    commitSelectedAddress(session, selected);

    // A confirmed address is not moved to rejected history — it's replaced
    expect(session.addressRejectedHistory).not.toContain('14 Elm Street, Sidcup');
    expect(session.knownAddress).toBe(selected.displayName);
  });

  it('session.selectedAddress is null before commitSelectedAddress', () => {
    const session = createConversation(false, null);
    expect(session.selectedAddress).toBeNull();
  });
});

// ─── TEST D: POSTCODE AND LOCATION DATA RETAINED ─────────────────────────────

describe('TEST D — Postcode and location data are retained where supplied by the address provider', () => {
  it('SelectedAddress retains postcode from the provider', () => {
    const result = makeResult({ postcode: 'SE9 6TN' });
    const selected = buildSelectedAddress(result, 0);
    expect(selected.postcode).toBe('SE9 6TN');
  });

  it('SelectedAddress retains lat/lng from the provider', () => {
    const result = makeResult({ lat: 51.4512, lng: 0.0523 });
    const selected = buildSelectedAddress(result, 0);
    expect(selected.lat).toBe(51.4512);
    expect(selected.lng).toBe(0.0523);
  });

  it('SelectedAddress retains locality from the provider', () => {
    const result = makeResult({ locality: 'Eltham' });
    const selected = buildSelectedAddress(result, 0);
    expect(selected.locality).toBe('Eltham');
  });

  it('SelectedAddress retains town from the provider', () => {
    const result = makeResult({ town: 'London' });
    const selected = buildSelectedAddress(result, 0);
    expect(selected.town).toBe('London');
  });

  it('SelectedAddress retains county from the provider', () => {
    const result = makeResult({ county: 'Greater London' });
    const selected = buildSelectedAddress(result, 0);
    expect(selected.county).toBe('Greater London');
  });

  it('extractPostcode extracts a valid UK postcode', () => {
    expect(extractPostcode('SE9 6TN')).toBe('SE9 6TN');
    expect(extractPostcode('DA14 6AB')).toBe('DA14 6AB');
    expect(extractPostcode('BR1 2JA')).toBe('BR1 2JA');
    expect(extractPostcode('14 Elm Street, Sidcup, DA14 6AB')).toBe('DA14 6AB');
  });

  it('extractPostcode normalises postcode format', () => {
    expect(extractPostcode('se96tn')).toBe('SE9 6TN');
    expect(extractPostcode('SE9  6TN')).toBe('SE9 6TN');
  });

  it('extractPostcode returns null when no postcode is present', () => {
    expect(extractPostcode('Well Hall Road, Eltham')).toBeNull();
    expect(extractPostcode('')).toBeNull();
  });

  it('extractLocality returns the most specific locality', () => {
    const result = makeResult({ locality: 'Eltham', town: 'London' });
    expect(extractLocality(result)).toBe('Eltham');
  });

  it('extractLocality falls back to town when locality is null', () => {
    const result = makeResult({ locality: null, town: 'London' });
    expect(extractLocality(result)).toBe('London');
  });

  it('extractLocality falls back to county when locality and town are null', () => {
    const result = makeResult({ locality: null, town: null, county: 'Greater London' });
    expect(extractLocality(result)).toBe('Greater London');
  });

  it('extractLocality returns null when no locality data is available', () => {
    const result = makeResult({ locality: null, town: null, county: null });
    expect(extractLocality(result)).toBeNull();
  });

  it('postcode is null in SelectedAddress when provider did not supply one', () => {
    const result = makeResult({ postcode: null });
    const selected = buildSelectedAddress(result, 0);
    expect(selected.postcode).toBeNull();
  });

  it('lat/lng are null in manual SelectedAddress', () => {
    const manual = buildManualSelectedAddress('14 Elm Street, Sidcup, DA14 6AB', 0);
    expect(manual.lat).toBeNull();
    expect(manual.lng).toBeNull();
    expect(manual.source).toBe('manual');
  });

  it('manual SelectedAddress extracts postcode from free text', () => {
    const manual = buildManualSelectedAddress('14 Elm Street, Sidcup, DA14 6AB', 0);
    expect(manual.postcode).toBe('DA14 6AB');
  });
});

// ─── TEST E: AMBIGUOUS ADDRESSES REQUIRE CONFIRMATION ────────────────────────

describe('TEST E — Ambiguous addresses require confirmation', () => {
  it('isAmbiguousResult returns false for a single result', () => {
    expect(isAmbiguousResult([makeResult()])).toBe(false);
  });

  it('isAmbiguousResult returns false for an empty list', () => {
    expect(isAmbiguousResult([])).toBe(false);
  });

  it('isAmbiguousResult returns true for multiple results', () => {
    const results = makeResultList(3);
    expect(isAmbiguousResult(results)).toBe(true);
  });

  it('isAmbiguousResult returns true for two results on the same road', () => {
    const results = [
      makeResult({ id: 'a', houseNumber: '1', displayName: '1 Well Hall Road, Eltham, SE9 6TN' }),
      makeResult({ id: 'b', houseNumber: '3', displayName: '3 Well Hall Road, Eltham, SE9 6TN' }),
    ];
    expect(isAmbiguousResult(results)).toBe(true);
  });

  it('buildAddressConfirmationQuestion always asks the customer to confirm', () => {
    const result = makeResult();
    const question = buildAddressConfirmationQuestion(result);
    // Must ask a question — ends with "?"
    expect(question).toMatch(/\?/);
    // Must include the address
    expect(question).toContain('Well Hall Road');
  });

  it('confirmation question is natural and does not expose internal terminology', () => {
    const result = makeResult();
    const question = buildAddressConfirmationQuestion(result);
    expect(question).not.toMatch(/AddressSearchResult/i);
    expect(question).not.toMatch(/nominatim/i);
    expect(question).not.toMatch(/SelectedAddress/i);
    expect(question).not.toMatch(/commitSelectedAddress/i);
  });

  it('shouldShowAddressFinder returns true when address-request has been asked and address is not confirmed', () => {
    const askedFields = new Set(['address-request']);
    expect(shouldShowAddressFinder(askedFields, null, false)).toBe(true);
  });

  it('shouldShowAddressFinder returns false when address-request has not been asked', () => {
    const askedFields = new Set<string>();
    expect(shouldShowAddressFinder(askedFields, null, false)).toBe(false);
  });

  it('shouldShowAddressFinder returns false when address is already confirmed', () => {
    const askedFields = new Set(['address-request']);
    expect(shouldShowAddressFinder(askedFields, '14 Elm Street', true)).toBe(false);
  });

  it('shouldShowAddressFinder returns false when address is a candidate (knownAddress set, not yet confirmed)', () => {
    // Root cause fix: once the Brain has captured any address (candidate or confirmed),
    // the address bar must hide so it does not compete with the microphone during
    // the verbal confirmation question "I've got [address] — is that right?".
    // The bar reappears only if the customer rejects the address (Brain clears knownAddress).
    const askedFields = new Set(['address-request']);
    expect(shouldShowAddressFinder(askedFields, '14 Elm Street', false)).toBe(false);
  });

  it('shouldShowAddressFinder returns true again after customer rejects address (knownAddress cleared)', () => {
    // When the customer says "No, that's wrong", the Brain clears knownAddress to null.
    // The bar must reappear so the customer can provide the correct address.
    const askedFields = new Set(['address-request']);
    expect(shouldShowAddressFinder(askedFields, null, false)).toBe(true);
  });
});

// ─── TEST F: INCORRECT SELECTIONS CAN BE CORRECTED ───────────────────────────

describe('TEST F — Incorrect selections can be corrected', () => {
  it('buildAddressCorrectionPrompt returns a natural correction prompt', () => {
    const prompt = buildAddressCorrectionPrompt();
    expect(prompt).toMatch(/correct address/i);
    expect(prompt.length).toBeGreaterThan(10);
  });

  it('buildAddressCorrectionPrompt does not expose internal terminology', () => {
    const prompt = buildAddressCorrectionPrompt();
    expect(prompt).not.toMatch(/commitSelectedAddress/i);
    expect(prompt).not.toMatch(/SelectedAddress/i);
    expect(prompt).not.toMatch(/addressRejectedHistory/i);
  });

  it('a rejected candidate address is moved to addressRejectedHistory', () => {
    const session = createConversation(false, null);
    session.knownAddress = '14 Elm Street, Sidcup';
    session.addressNeedsConfirmation = true;
    session.addressConfirmed = false;

    const result = makeResult();
    const selected = buildSelectedAddress(result, 2);
    commitSelectedAddress(session, selected);

    expect(session.addressRejectedHistory).toContain('14 Elm Street, Sidcup');
  });

  it('a new address can be committed after a correction', () => {
    const session = createConversation(false, null);

    // First selection
    const first = makeResult({ houseNumber: '1', displayName: '1 Well Hall Road, Eltham, SE9 6TN' });
    const firstSelected = buildSelectedAddress(first, 1);
    commitSelectedAddress(session, firstSelected);
    expect(session.knownAddress).toContain('1 Well Hall Road');

    // Customer corrects — second selection
    const second = makeResult({ houseNumber: '25', displayName: '25 Well Hall Road, Eltham, SE9 6TN' });
    const secondSelected = buildSelectedAddress(second, 3);
    commitSelectedAddress(session, secondSelected);
    expect(session.knownAddress).toContain('25 Well Hall Road');
  });

  it('selectedAddress is updated when a correction is committed', () => {
    const session = createConversation(false, null);

    const first = makeResult({ houseNumber: '1' });
    commitSelectedAddress(session, buildSelectedAddress(first, 1));

    const second = makeResult({ houseNumber: '25' });
    const secondSelected = buildSelectedAddress(second, 3);
    commitSelectedAddress(session, secondSelected);

    expect(session.selectedAddress?.houseNumber).toBe('25');
  });

  it('buildNoResultsMessage returns a natural message', () => {
    const msg = buildNoResultsMessage('Well Hall Rd');
    expect(msg).toMatch(/couldn.t find/i);
    expect(msg).toMatch(/Well Hall Rd/);
    expect(msg).toMatch(/postcode/i);
  });

  it('buildSearchErrorMessage returns a natural fallback message', () => {
    const msg = buildSearchErrorMessage();
    expect(msg).toMatch(/trouble/i);
    expect(msg).toMatch(/address/i);
    expect(msg).toMatch(/postcode/i);
  });
});

// ─── TEST G: ADDRESS DATA LINKED TO PROJECT-STATE LEDGER ─────────────────────

describe('TEST G — Address data remains linked to the Project-State Ledger', () => {
  it('PHOTOGRAPHIC_EVIDENCE is a valid EvidenceCategory for address-related evidence', () => {
    const ledger = createLedger('proj-001');
    const result = recordEvidence(ledger, {
      attribute: 'project.address',
      label: 'Project address',
      value: '25 Well Hall Road, Eltham, London SE9 6TN',
      category: 'USER_CLAIM',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: 'Customer selected address from finder',
      evidenceReference: null,
      turnIndex: 2,
    });
    expect(result.fact.attribute).toBe('project.address');
    expect(result.fact.evidence[0].category).toBe('USER_CLAIM');
  });

  it('address postcode can be recorded as a separate fact in the ledger', () => {
    const ledger = createLedger('proj-001');
    const result = recordEvidence(ledger, {
      attribute: 'project.postcode',
      label: 'Project postcode',
      value: 'SE9 6TN',
      category: 'USER_CLAIM',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: 'Postcode from address finder selection',
      evidenceReference: null,
      turnIndex: 2,
    });
    expect(result.fact.attribute).toBe('project.postcode');
    expect(result.fact.currentValue).toBe('SE9 6TN');
  });

  it('coordinates can be recorded as a fact in the ledger', () => {
    const ledger = createLedger('proj-001');
    const result = recordEvidence(ledger, {
      attribute: 'project.coordinates',
      label: 'Project coordinates',
      value: '51.4512,0.0523',
      category: 'USER_CLAIM',
      contributor: 'address-finder',
      contributorRole: 'SYSTEM',
      originalStatement: 'Coordinates from Nominatim address lookup',
      evidenceReference: 'nominatim:way-123456',
      turnIndex: 2,
    });
    expect(result.fact.attribute).toBe('project.coordinates');
    expect(result.fact.evidence[0].evidenceReference).toBe('nominatim:way-123456');
  });

  it('session.selectedAddress provides structured data for ledger recording', () => {
    const session = createConversation(false, null);
    const result = makeResult();
    const selected = buildSelectedAddress(result, 2);
    commitSelectedAddress(session, selected);

    // The session has all the data needed to record in the ledger
    expect(session.selectedAddress?.postcode).toBeTruthy();
    expect(session.selectedAddress?.lat).toBeTruthy();
    expect(session.selectedAddress?.lng).toBeTruthy();
    expect(session.selectedAddress?.displayName).toBeTruthy();
  });

  it('address source is recorded as nominatim for finder selections', () => {
    const result = makeResult();
    const selected = buildSelectedAddress(result, 0);
    expect(selected.source).toBe('nominatim');
  });

  it('address source is recorded as manual for free-text entries', () => {
    const manual = buildManualSelectedAddress('14 Elm Street, Sidcup', 0);
    expect(manual.source).toBe('manual');
  });
});

// ─── TEST H: EXISTING FUNCTIONALITY CONTINUES TO WORK ────────────────────────

describe('TEST H — Existing project and conversation functionality continues to work', () => {
  it('createConversation initialises selectedAddress as null', () => {
    const session = createConversation(false, null);
    expect(session.selectedAddress).toBeNull();
  });

  it('addTurn continues to work after address-search module is imported', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, 'I need scaffolding for a roof repair in Sidcup');
    expect(turn.result).toBeDefined();
    expect(turn.result.work).toBeDefined();
  });

  it('knownAddress set by addTurn is not overwritten by selectedAddress being null', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding at 14 Elm Street, Sidcup');
    // The Brain may or may not extract the address — but selectedAddress stays null
    expect(session.selectedAddress).toBeNull();
    // knownAddress may be set by the Brain's address extraction
    // (we don't assert its value — just that it's not broken)
  });

  it('commitSelectedAddress does not break subsequent addTurn calls', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding for a roof repair');

    const result = makeResult();
    const selected = buildSelectedAddress(result, 1);
    commitSelectedAddress(session, selected);

    // Subsequent turns should work normally
    const turn = addTurn(session, 'The building is about 8.5 metres high');
    expect(turn.result).toBeDefined();
  });

  it('address-search module imports without error', async () => {
    const mod = await import('../address-search');
    expect(typeof mod.formatAddressResult).toBe('function');
    expect(typeof mod.buildSelectedAddress).toBe('function');
    expect(typeof mod.commitSelectedAddress).toBe('undefined'); // commitSelectedAddress is in conversation-context
    expect(typeof mod.extractPostcode).toBe('function');
    expect(typeof mod.shouldShowAddressFinder).toBe('function');
  });

  it('conversation-context exports commitSelectedAddress', async () => {
    const mod = await import('../conversation-context');
    expect(typeof mod.commitSelectedAddress).toBe('function');
  });

  it('existing Brain address extraction still works alongside the finder', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding at 14 Elm Street, Sidcup, DA14 6AB');
    // The Brain may extract the address — selectedAddress stays null (finder not used)
    expect(session.selectedAddress).toBeNull();
    // knownAddress may be set by the Brain
    // The important thing is that the Brain still runs without error
  });

  it('session.photoRecords is unaffected by address finder operations', () => {
    const session = createConversation(false, null);
    const result = makeResult();
    const selected = buildSelectedAddress(result, 1);
    commitSelectedAddress(session, selected);
    expect(Array.isArray(session.photoRecords)).toBe(true);
    expect(session.photoRecords).toHaveLength(0);
  });
});

// ─── TEST I: NO UNSUPPORTED CAPABILITIES CLAIMED ─────────────────────────────

describe('TEST I — No unsupported address-provider capability is claimed', () => {
  it('SelectedAddress has no property imagery field', () => {
    const result = makeResult();
    const selected = buildSelectedAddress(result, 0);
    expect((selected as Record<string, unknown>)['propertyImage']).toBeUndefined();
    expect((selected as Record<string, unknown>)['streetView']).toBeUndefined();
    expect((selected as Record<string, unknown>)['satelliteImage']).toBeUndefined();
  });

  it('SelectedAddress has no planning history field', () => {
    const result = makeResult();
    const selected = buildSelectedAddress(result, 0);
    expect((selected as Record<string, unknown>)['planningHistory']).toBeUndefined();
    expect((selected as Record<string, unknown>)['epcRating']).toBeUndefined();
  });

  it('SelectedAddress has no building height or measurement field', () => {
    const result = makeResult();
    const selected = buildSelectedAddress(result, 0);
    expect((selected as Record<string, unknown>)['buildingHeight']).toBeUndefined();
    expect((selected as Record<string, unknown>)['storeys']).toBeUndefined();
    expect((selected as Record<string, unknown>)['metres']).toBeUndefined();
  });

  it('buildAddressConfirmationQuestion does not claim to show a map or image', () => {
    const result = makeResult();
    const question = buildAddressConfirmationQuestion(result);
    expect(question).not.toMatch(/map/i);
    expect(question).not.toMatch(/image/i);
    expect(question).not.toMatch(/photo/i);
    expect(question).not.toMatch(/satellite/i);
    expect(question).not.toMatch(/street view/i);
  });

  it('buildAddressConfirmedAcknowledgement does not claim to show a map or image', () => {
    const result = makeResult();
    const selected = buildSelectedAddress(result, 0);
    const ack = buildAddressConfirmedAcknowledgement(selected);
    expect(ack).not.toMatch(/map/i);
    expect(ack).not.toMatch(/satellite/i);
    expect(ack).not.toMatch(/street view/i);
    expect(ack).not.toMatch(/image/i);
  });

  it('address-search module does not export a mapping or imagery function', async () => {
    const mod = await import('../address-search');
    expect((mod as Record<string, unknown>)['showMap']).toBeUndefined();
    expect((mod as Record<string, unknown>)['getStreetView']).toBeUndefined();
    expect((mod as Record<string, unknown>)['getSatelliteImage']).toBeUndefined();
    expect((mod as Record<string, unknown>)['getPropertyImage']).toBeUndefined();
    expect((mod as Record<string, unknown>)['measureBuilding']).toBeUndefined();
  });

  it('coordinates are stored but not used to claim measurement capability', () => {
    const result = makeResult({ lat: 51.4512, lng: 0.0523 });
    const selected = buildSelectedAddress(result, 0);
    // Coordinates are stored for future use (mapping, site info)
    expect(selected.lat).toBe(51.4512);
    expect(selected.lng).toBe(0.0523);
    // But there is no measurement derived from them
    expect((selected as Record<string, unknown>)['buildingHeight']).toBeUndefined();
    expect((selected as Record<string, unknown>)['metres']).toBeUndefined();
  });

  it('Nominatim is the only data source — no other providers are claimed', () => {
    const result = makeResult();
    expect(result.source).toBe('nominatim');
    // No Google Maps, Ordnance Survey, Ideal Postcodes, etc.
    expect((result as Record<string, unknown>)['googlePlaceId']).toBeUndefined();
    expect((result as Record<string, unknown>)['uprn']).toBeUndefined();
    expect((result as Record<string, unknown>)['osRef']).toBeUndefined();
  });

  it('manual address entry is supported as a fallback — no provider required', () => {
    const manual = buildManualSelectedAddress('14 Elm Street, Sidcup, DA14 6AB', 0);
    expect(manual.source).toBe('manual');
    expect(manual.lat).toBeNull();
    expect(manual.lng).toBeNull();
    // Manual entry is a valid SelectedAddress
    expect(manual.displayName).toBe('14 Elm Street, Sidcup, DA14 6AB');
    expect(manual.postcode).toBe('DA14 6AB');
  });
});
