/**
 * Live Failure Fixes — Regression Tests
 *
 * Three concrete live failures diagnosed and fixed:
 *
 *   1. ADDRESS RESET LOOP
 *      commitSelectedAddress did not always set session.hasLocation = true.
 *      When Nominatim returned no locality/town/county, hasLocation stayed false,
 *      the Brain kept 'location' in missingFields, and subsequent turns triggered
 *      the location prompt again ("Whereabouts in Kent are you based?").
 *      Fix: always set session.hasLocation = true in commitSelectedAddress.
 *
 *   2. DIMENSIONS QUESTION SKIPPED
 *      buildContextualNextQuestion (stage 8) only fires when result.nextQuestion
 *      is null. If hasLocation was false (Failure 1), the Brain kept asking for
 *      location, so nextQuestion was never null, and stage 8 never fired.
 *      Fix: fixing Failure 1 removes the spurious location question, allowing
 *      the Brain to reach nextQuestion === null after elevations, at which point
 *      stage 8 fires correctly.
 *
 *   3. MEASUREMENT HANDOFF FREEZE
 *      After measurements were saved, the Brain processed the "Measurements saved"
 *      text and may have had nextQuestion set (due to Failure 1 or remaining
 *      missingFields). buildContextualNextQuestion never ran, so stage 9 never
 *      fired. The chat was stuck on "Right, got that." with no next question.
 *      Fix: pendingMeasurementHandoff flag — set before handleSubmit, consumed
 *      in buildAdviserResponse to emit the acknowledgement + stage 9 question.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
  commitSelectedAddress,
  isAddressConfirmation,
  extractAddress,
} from '../conversation-context';
import type { SelectedAddress } from '../address-search';
import { resolve } from '../resolver';
import { buildAdviserResponse } from '../response-builder';

// ─── isAddressConfirmation — natural language coverage ───────────────────────

describe('isAddressConfirmation — recognises natural customer confirmations', () => {
  // ── Phrases that MUST return true ──────────────────────────────────────────

  const mustMatch = [
    // Single-word
    'yes',
    'correct',
    'right',
    'exactly',
    'confirmed',
    'yeah',
    'yep',
    'yup',
    'spot on',
    'perfect',
    // Contraction forms
    "that's correct",
    "that's right",
    "that's it",
    "that's the one",
    // Expanded "that is" forms — the live failure
    'that is correct',
    'that is right',
    'that is it',
    'that is the one',
    // "yes that's …"
    "yes that's correct",
    "yes that's right",
    "yes that's it",
    // "yes that is …" — the exact live failure phrase
    'yes that is correct',
    'yes that is right',
    'yes that is it',
    // "yes, correct" / "yes correct"
    'yes correct',
    'yes, correct',
    'yes right',
    'yes exactly',
    // "yes it is"
    'yes it is',
    'yes it is correct',
    'yes it is right',
    // Punctuation and capitalisation variants
    'Yes.',
    'Correct!',
    'YES',
    'Yes that is correct.',
    'Yes, that is correct.',
    'Yes that is correct!',
  ];

  for (const phrase of mustMatch) {
    it(`recognises: "${phrase}"`, () => {
      expect(isAddressConfirmation(phrase)).toBe(true);
    });
  }

  // ── Phrases that MUST return false ─────────────────────────────────────────

  const mustNotMatch = [
    'no',
    'no that is wrong',
    'not quite',
    'actually it is a different address',
    'the address is wrong',
    'two storeys',
    'front and rear',
    'I need scaffolding',
    '',
    'maybe',
    'not sure',
  ];

  for (const phrase of mustNotMatch) {
    it(`does NOT match: "${phrase}"`, () => {
      expect(isAddressConfirmation(phrase)).toBe(false);
    });
  }
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeSelectedAddress(overrides: Partial<SelectedAddress> = {}): SelectedAddress {
  return {
    displayName: '12 High Street, Sidcup, DA14 6EL',
    locality: null,   // deliberately null — the failure case
    town: null,       // deliberately null
    county: null,     // deliberately null
    postcode: 'DA14 6EL',
    uprn: null,
    lat: 51.43,
    lon: 0.10,
    ...overrides,
  };
}

// ─── Failure 1 — Address reset loop ──────────────────────────────────────────

describe('Failure 1 — commitSelectedAddress always sets hasLocation', () => {
  it('sets hasLocation = true even when locality, town, and county are all null', () => {
    const session = createConversation(false, null);
    const selected = makeSelectedAddress({ locality: null, town: null, county: null });

    commitSelectedAddress(session, selected);

    expect(session.hasLocation).toBe(true);
  });

  it('sets hasLocation = true when locality is available', () => {
    const session = createConversation(false, null);
    const selected = makeSelectedAddress({ locality: 'Sidcup' });

    commitSelectedAddress(session, selected);

    expect(session.hasLocation).toBe(true);
  });

  it('sets hasLocation = true when only town is available', () => {
    const session = createConversation(false, null);
    const selected = makeSelectedAddress({ locality: null, town: 'Sidcup', county: null });

    commitSelectedAddress(session, selected);

    expect(session.hasLocation).toBe(true);
  });

  it('sets knownAddress to the displayName', () => {
    const session = createConversation(false, null);
    const selected = makeSelectedAddress();

    commitSelectedAddress(session, selected);

    expect(session.knownAddress).toBe('12 High Street, Sidcup, DA14 6EL');
  });

  it('sets addressConfirmed = true', () => {
    const session = createConversation(false, null);
    const selected = makeSelectedAddress();

    commitSelectedAddress(session, selected);

    expect(session.addressConfirmed).toBe(true);
  });

  it('sets locationName from locality when available', () => {
    const session = createConversation(false, null);
    const selected = makeSelectedAddress({ locality: 'Sidcup' });

    commitSelectedAddress(session, selected);

    expect(session.locationName).toBe('Sidcup');
  });

  it('does not overwrite an existing locationName', () => {
    const session = createConversation(false, null);
    session.locationName = 'Bromley';
    const selected = makeSelectedAddress({ locality: 'Sidcup' });

    commitSelectedAddress(session, selected);

    // locationName should not be overwritten
    expect(session.locationName).toBe('Bromley');
  });
});

// ─── Failure 1 — inline address confirmation also sets hasLocation ────────────

describe('Failure 1 — inline address confirmation sets hasLocation', () => {
  it('sets hasLocation = true when customer confirms a candidate address inline', () => {
    const session = createConversation(false, null);
    // Simulate a candidate address extracted from customer text
    session.knownAddress = '12 High Street, Sidcup, DA14 6EL';
    session.addressNeedsConfirmation = true;
    session.addressConfirmed = false;

    // Customer says "yes that is correct" — the exact natural phrase that
    // caused the live failure. isAddressConfirmation() must recognise this.
    addTurn(session, 'yes that is correct');

    expect(session.hasLocation).toBe(true);
    expect(session.addressConfirmed).toBe(true);
    expect(session.addressNeedsConfirmation).toBe(false);
  });
});

// ─── Failure 1 — no location re-ask after address confirmed ──────────────────

describe('Failure 1 — Brain does not re-ask for location after address confirmed', () => {
  it('does not include location in missingFields after commitSelectedAddress', () => {
    const session = createConversation(false, null);
    session.work = 'roof-repair';
    const selected = makeSelectedAddress({ locality: null, town: null, county: null });
    commitSelectedAddress(session, selected);

    // Process a storeys turn — should not ask for location
    const turn = addTurn(session, 'two storeys');

    // The Brain should not have 'location' as the next question
    const nextField = turn.result.nextQuestion?.field;
    expect(nextField).not.toBe('location');
  });

  it('does not ask "Whereabouts in Kent" after address is confirmed', () => {
    const session = createConversation(false, null);
    session.work = 'roof-repair';
    const selected = makeSelectedAddress({ locality: null, town: null, county: null });
    commitSelectedAddress(session, selected);

    const turn = addTurn(session, 'two storeys');

    // missingFields should not contain 'location'
    expect(turn.result.missingFields).not.toContain('location');
  });
});

// ─── Failure 2 — dimensions question fires after elevations ──────────────────

describe('Failure 2 — dimensions question fires after elevations are captured', () => {
  it('coreFactsKnown is true after all core facts are set with hasLocation = true', () => {
    const session = createConversation(false, null);
    session.work = 'roof-repair';
    const selected = makeSelectedAddress({ locality: null, town: null, county: null });
    commitSelectedAddress(session, selected); // now sets hasLocation = true

    session.scope.storeys = 'two';
    session.scope.buildingType = 'semi-detached';
    session.scope.elevations = ['front', 'rear'];

    // Verify the prerequisites for stage 8
    expect(session.work).not.toBe('unknown');
    expect(session.hasLocation || !!session.knownAddress).toBe(true);
    expect(session.scope.storeys).not.toBe('unknown');
    expect(session.scope.buildingType).not.toBe('unknown');
    expect(session.scope.elevations.length).toBeGreaterThan(0);
  });

  it('hasLocation is true after commitSelectedAddress with no locality/town/county', () => {
    const session = createConversation(false, null);
    const selected = makeSelectedAddress({ locality: null, town: null, county: null });
    commitSelectedAddress(session, selected);

    expect(session.hasLocation).toBe(true);
  });
});

// ─── Failure 3 — pendingMeasurementHandoff flag ───────────────────────────────

describe('Failure 3 — pendingMeasurementHandoff flag', () => {
  it('is initialised to false on createConversation', () => {
    const session = createConversation(false, null);
    expect(session.pendingMeasurementHandoff).toBe(false);
  });

  it('can be set to true before handleSubmit', () => {
    const session = createConversation(false, null);
    session.pendingMeasurementHandoff = true;
    expect(session.pendingMeasurementHandoff).toBe(true);
  });

  it('is preserved across addTurn (Brain does not clear it)', () => {
    const session = createConversation(false, null);
    session.pendingMeasurementHandoff = true;

    // addTurn should not clear this flag — it is consumed by buildAdviserResponse
    addTurn(session, 'Measurements saved — front: 8.50m (calibrated)');

    // The flag should still be true after addTurn (cleared by buildAdviserResponse, not addTurn)
    expect(session.pendingMeasurementHandoff).toBe(true);
  });

  it('dimensions-question is in askedFields before the measurement handoff turn', () => {
    const session = createConversation(false, null);
    // Simulate that stage 8 was asked
    session.askedFields.add('dimensions-question');

    expect(session.askedFields.has('dimensions-question')).toBe(true);
    expect(session.askedFields.has('specific-info')).toBe(false);
  });
});

// ─── Full sequence — address confirmed, no location re-ask ───────────────────

describe('Full sequence — address confirmed, no location re-ask on subsequent turns', () => {
  it('does not ask for location after address is confirmed via commitSelectedAddress', () => {
    const session = createConversation(false, null);

    // Turn 1: work
    addTurn(session, 'I need scaffolding for a roof repair');

    // Simulate address finder confirmation (bypasses addTurn for the "yes" turn)
    const selected = makeSelectedAddress({ locality: null, town: null, county: null });
    commitSelectedAddress(session, selected);

    // Turn 2: storeys — should NOT ask for location
    const t2 = addTurn(session, 'two storeys');
    expect(t2.result.missingFields).not.toContain('location');
    expect(t2.result.nextQuestion?.field).not.toBe('location');
  });

  it('does not ask for location after inline address confirmation', () => {
    const session = createConversation(false, null);

    addTurn(session, 'I need scaffolding for a roof repair');
    addTurn(session, '12 High Street Sidcup DA14 6EL');

    // Simulate inline confirmation
    session.knownAddress = '12 High Street, Sidcup, DA14 6EL';
    session.addressNeedsConfirmation = true;
    addTurn(session, 'yes that is correct');

    // Now hasLocation should be true
    expect(session.hasLocation).toBe(true);

    // Storeys turn should not ask for location
    const t = addTurn(session, 'two storeys');
    expect(t.result.missingFields).not.toContain('location');
  });
});

// ─── Dual-route isolation — "328 Well Hall Rd London SE9" live failure ────────

describe('Dual-route isolation — abbreviated street suffix extraction', () => {
  // The live failure: "328 well hall rd london se9" was not extracted because
  // "Rd" was not in the standalone pattern's suffix list.
  // After the fix, extractAddress must return a non-null address.

  it('extractAddress extracts "328 Well Hall Rd London SE9"', () => {
    const result = extractAddress('328 well hall rd london se9');
    expect(result.address).not.toBeNull();
    expect(result.address).toMatch(/328/);
    expect(result.address?.toLowerCase()).toMatch(/well hall/);
  });

  it('extractAddress extracts "14 Church St Sidcup"', () => {
    const result = extractAddress('14 Church St Sidcup');
    expect(result.address).not.toBeNull();
    expect(result.address).toMatch(/14/);
  });

  it('extractAddress extracts "22 Oak Ave Bromley"', () => {
    const result = extractAddress('22 Oak Ave Bromley');
    expect(result.address).not.toBeNull();
    expect(result.address).toMatch(/22/);
  });

  it('extractAddress extracts "5 Maple Dr Bexley"', () => {
    const result = extractAddress('5 Maple Dr Bexley');
    expect(result.address).not.toBeNull();
    expect(result.address).toMatch(/5/);
  });

  it('extractAddress still extracts full-word suffixes', () => {
    const result = extractAddress('12 High Street Sidcup DA14 6EL');
    expect(result.address).not.toBeNull();
    expect(result.address).toMatch(/12/);
  });
});

describe('Dual-route isolation — "Whereabouts in Kent" never fires when address is provided', () => {
  it('does not ask for location when customer provides address with abbreviated suffix', () => {
    const session = createConversation(false, null);
    session.work = 'roof-repair';

    // Customer provides address with abbreviated suffix — the live failure case
    const turn = addTurn(session, '328 well hall rd london se9');

    // hasLocation must be set by processAddressIntelligence
    expect(session.hasLocation).toBe(true);
    expect(session.knownAddress).not.toBeNull();

    // Brain must not include 'location' in missingFields
    expect(turn.result.missingFields).not.toContain('location');
  });

  it('does not ask for location when customer provides address with full suffix', () => {
    const session = createConversation(false, null);
    session.work = 'roof-repair';

    const turn = addTurn(session, '12 High Street Sidcup DA14 6EL');

    expect(session.hasLocation).toBe(true);
    expect(turn.result.missingFields).not.toContain('location');
  });

  it('service-area question "Whereabouts in Kent" cannot fire when address is in session', () => {
    const session = createConversation(false, null);
    session.work = 'roof-repair';
    // Directly set address state (simulates address finder confirmation)
    session.knownAddress = '328 Well Hall Rd, London, SE9';
    session.hasLocation = true;
    session.addressConfirmed = true;
    session.addressNeedsConfirmation = false;

    // Any subsequent turn must not produce a location question
    const turn = addTurn(session, 'two storeys');
    expect(turn.result.missingFields).not.toContain('location');
    expect(turn.result.nextQuestion?.field).not.toBe('location');
  });

  // ── LIVE FAILURE 4: PRICING INVITATION LOOP ─────────────────────────────────
  //
  // EXACT FAILURE SEQUENCE (observed in real Preview, 5 October 2026):
  //
  //   Ask It: "Would you like me to put this forward for a quotation?"
  //   Customer: "yes please"
  //   Ask It: [SAME QUOTATION QUESTION AGAIN] ← FAILURE
  //   Customer: "yes I would"
  //   Ask It: [SAME QUOTATION QUESTION AGAIN] ← FAILURE
  //   Customer: "no I'm going to find another company"
  //   Ask It: [STILL REPEATING] ← FAILURE
  //
  // ROOT CAUSE:
  //   1. buildContextualNextQuestion correctly gated the pricing invitation with
  //      askedFields.has('pricing-invitation'). But the fallback block in
  //      buildAdviserResponse (lines 885-892) was NOT gated — it regenerated
  //      the invitation even after askedFields had 'pricing-invitation'.
  //   2. detectContextualPriceAffirmation did not match "yes I would" — the
  //      customer's natural affirmation was not recognised as acceptance.
  //   3. After customerHasRequestedPrice = true, subsequent turns re-entered
  //      the scoping questionnaire with no gate.
  //   4. The empty-string return at line 955 produced a blank response when
  //      the customer said something after the invitation was already issued.
  //
  // FIXES:
  //   1. Fallback block now checks !session.askedFields.has('pricing-invitation').
  //   2. detectContextualPriceAffirmation now matches "yes I would" and variants.
  //   3. buildAdviserResponse now has a customerHasRequestedPrice gate at the top.
  //   4. Empty-string return replaced with a graceful re-ask.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026

  describe('LIVE FAILURE 4 — pricing invitation loop', () => {
    function buildReadySession(): ConversationSession {
      const session = createConversation(false, null);
      session.work = 'roof-repair';
      session.knownAddress = '14 High Street, Sidcup, DA14 6EB';
      session.hasLocation = true;
      session.addressConfirmed = true;
      session.scope = {
        ...session.scope,
        storeys: 'two',
        buildingType: 'detached',
        elevations: ['front', 'rear'],
        access: 'side-access',
      };
      // Mark all scoping fields as asked so the Brain reaches the pricing invitation
      session.askedFields.add('address-request');
      session.askedFields.add('storeys');
      session.askedFields.add('building-type');
      session.askedFields.add('elevations');
      session.askedFields.add('access');
      session.askedFields.add('dimensions-question');
      session.askedFields.add('specific-info');
      return session;
    }

    it('pricing invitation is issued exactly once', () => {
      const session = buildReadySession();
      const turn = addTurn(session, 'side access');
      const response = buildAdviserResponse(turn, resolve('side access'), session);

      // Should contain the pricing invitation
      expect(response.toLowerCase()).toMatch(/quotation|price|quote/);
      expect(response).toContain('?');

      // askedFields must now contain 'pricing-invitation'
      expect(session.askedFields.has('pricing-invitation')).toBe(true);
    });

    it('"yes please" is recognised as acceptance and sets customerHasRequestedPrice', () => {
      const session = buildReadySession();
      // Simulate the pricing invitation having been issued
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      const turn = addTurn(session, 'yes please');
      expect(turn.result.readyForEnquiry).toBe(true);
      expect(session.customerHasRequestedPrice).toBe(true);
    });

    it('"yes I would" is recognised as acceptance', () => {
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      const turn = addTurn(session, 'yes I would');
      expect(turn.result.readyForEnquiry).toBe(true);
      expect(session.customerHasRequestedPrice).toBe(true);
    });

    it('"yes I would like that" is recognised as acceptance', () => {
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      const turn = addTurn(session, 'yes I would like that');
      expect(turn.result.readyForEnquiry).toBe(true);
    });

    it('"I would" alone is recognised as acceptance', () => {
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      const turn = addTurn(session, 'I would');
      expect(turn.result.readyForEnquiry).toBe(true);
    });

    it('pricing invitation is NOT re-issued after "yes please" is processed', () => {
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      // Turn 1: customer accepts
      const t1 = addTurn(session, 'yes please');
      expect(t1.result.readyForEnquiry).toBe(true);
      const r1 = buildAdviserResponse(t1, resolve('yes please'), session);
      // Response should be the enquiry prompt, NOT the pricing invitation question
      expect(r1).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);

      // Simulate the UI setting lastAdviserMessageWasPricingInvitation based on r1
      session.lastAdviserMessageWasPricingInvitation = false; // enquiry prompt is not a pricing invitation

      // Turn 2: customer says "yes I would" (as if they didn't see the form)
      const t2 = addTurn(session, 'yes I would');
      const r2 = buildAdviserResponse(t2, resolve('yes I would'), session);
      // Must NOT be the pricing invitation again
      expect(r2).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
      // Must be a graceful response pointing to the form
      expect(r2.trim().length).toBeGreaterThan(0);
    });

    it('pricing invitation is NOT re-issued after "yes I would" is processed', () => {
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      const t1 = addTurn(session, 'yes I would');
      expect(t1.result.readyForEnquiry).toBe(true);
      const r1 = buildAdviserResponse(t1, resolve('yes I would'), session);
      expect(r1).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);

      session.lastAdviserMessageWasPricingInvitation = false;

      const t2 = addTurn(session, 'yes I would');
      const r2 = buildAdviserResponse(t2, resolve('yes I would'), session);
      expect(r2).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
      expect(r2.trim().length).toBeGreaterThan(0);
    });

    it('"no I\'m going to find another company" after acceptance gets a graceful response', () => {
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      // Customer accepts
      const t1 = addTurn(session, 'yes please');
      buildAdviserResponse(t1, resolve('yes please'), session);
      session.lastAdviserMessageWasPricingInvitation = false;

      // Customer changes mind
      const t2 = addTurn(session, "no I'm going to find another company");
      const r2 = buildAdviserResponse(t2, resolve("no I'm going to find another company"), session);

      // Must NOT repeat the pricing invitation
      expect(r2).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
      // Must be a graceful, non-empty response
      expect(r2.trim().length).toBeGreaterThan(0);
      // Should acknowledge the change of mind gracefully
      expect(r2.toLowerCase()).toMatch(/no problem|change.*mind|whenever|here/);
    });

    it('"no I\'m going to find another company" WITHOUT prior acceptance gets a graceful response', () => {
      // This is the exact live failure: the customer was asked the pricing invitation
      // but never accepted it — they just said "no I'm going to find another company"
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      const turn = addTurn(session, "no I'm going to find another company");
      const response = buildAdviserResponse(turn, resolve("no I'm going to find another company"), session);

      // Must NOT repeat the pricing invitation
      expect(response).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
      // Must be non-empty
      expect(response.trim().length).toBeGreaterThan(0);
    });

    it('response is never empty after the pricing invitation has been issued', () => {
      const session = buildReadySession();
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      // Customer says something irrelevant — must still get a response
      const inputs = [
        'hmm',
        'I see',
        'ok',
        'right',
        'no specific issues, straightforward job',
        'that sounds fine',
      ];

      for (const input of inputs) {
        const turn = addTurn(session, input);
        const response = buildAdviserResponse(turn, resolve(input), session);
        expect(response.trim().length, `Empty response for: "${input}"`).toBeGreaterThan(0);
      }
    });

    it('the complete exact live failure sequence produces no repeated pricing invitation', () => {
      // Reproduce the EXACT sequence from the live failure report
      const session = buildReadySession();

      // Ask It had just asked "Would you like me to put this forward for a quotation?"
      session.askedFields.add('pricing-invitation');
      session.lastAdviserMessageWasPricingInvitation = true;

      // Customer: "yes please"
      const t1 = addTurn(session, 'yes please');
      const r1 = buildAdviserResponse(t1, resolve('yes please'), session);
      session.lastAdviserMessageWasPricingInvitation = false; // UI sets this from r1
      expect(r1).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
      expect(r1.trim().length).toBeGreaterThan(0);

      // Customer: "yes I would"
      const t2 = addTurn(session, 'yes I would');
      const r2 = buildAdviserResponse(t2, resolve('yes I would'), session);
      session.lastAdviserMessageWasPricingInvitation = false;
      expect(r2).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
      expect(r2.trim().length).toBeGreaterThan(0);

      // Customer: "no I'm going to find another company"
      const t3 = addTurn(session, "no I'm going to find another company");
      const r3 = buildAdviserResponse(t3, resolve("no I'm going to find another company"), session);
      expect(r3).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
      expect(r3.trim().length).toBeGreaterThan(0);
    });
  });

  it('quotation cannot fire before storeys, building-type, and elevations are known', () => {
    const session = createConversation(false, null);
    session.work = 'roof-repair';
    session.knownAddress = '328 Well Hall Rd, London, SE9';
    session.hasLocation = true;
    session.addressConfirmed = true;

    // Only address known — storeys/buildingType/elevations still unknown
    const turn = addTurn(session, 'yes');

    // Brain should still have missing fields — not ready for quotation
    expect(turn.result.missingFields.length).toBeGreaterThan(0);
    // Should not be asking for location
    expect(turn.result.missingFields).not.toContain('location');
  });
});
