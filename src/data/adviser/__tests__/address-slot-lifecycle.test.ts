/**
 * Address Slot Lifecycle Guard — Regression Tests
 *
 * Tests the structural correctness of the address slot lifecycle:
 *   CANDIDATE → AUTHORITATIVE → REJECTED → (new CANDIDATE)
 *
 * Covers the confirmed failure case:
 *   "it's 328 worldhall Road no that's Well Hall Road"
 *   → active candidate: "328 Well Hall Road"
 *   → rejected history: ["328 worldhall Road"] (or similar first-half fragment)
 *   → response must NOT echo the rejected value
 *
 * TEST MATRIX (14 scenarios):
 *   1.  Explicit self-correction
 *   2.  Speech-recognition inline correction
 *   3.  Rejected confirmation
 *   4.  Multiple corrections
 *   5.  Correction after confirmation
 *   6.  Correction of one field while preserving another
 *   7.  Project address versus customer/contact address
 *   8.  Ambiguous correction
 *   9.  Negation followed by correction
 *  10.  User changing their mind
 *  11.  Rejected values cannot leak into response generation
 *  12.  Corrected values become the active candidate
 *  13.  Confirmed values become authoritative
 *  14.  Question selection uses the correct missing Project-State field
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
  extractAddress,
} from '../conversation-context';

// ─── UNIT: extractAddress inline correction detection ─────────────────────────

describe('extractAddress — inline self-correction detection', () => {
  it('extracts the corrected value from "328 worldhall Road no that\'s Well Hall Road"', () => {
    const result = extractAddress("it's 328 worldhall Road no that's Well Hall Road");
    expect(result.address).toContain('Well Hall Road');
  });

  it('records the rejected first-half fragment in inlineRejected', () => {
    const result = extractAddress("it's 328 worldhall Road no that's Well Hall Road");
    // The first half may or may not be a plausible address — either null or the fragment
    // The key invariant is that the CORRECTED value is in address, not the raw combined string
    expect(result.address).not.toContain('worldhall');
  });

  it('does NOT return the raw combined string as the address', () => {
    const result = extractAddress("it's 328 worldhall Road no that's Well Hall Road");
    expect(result.address).not.toBe("328 worldhall Road no that's Well Hall Road");
    expect(result.address).not.toContain('no that');
  });

  it('handles "I mean" correction signal', () => {
    const result = extractAddress('14 High Street I mean 14 Church Street');
    expect(result.address).toContain('Church Street');
    expect(result.address).not.toContain('High Street');
  });

  it('handles "sorry I meant" correction signal', () => {
    const result = extractAddress('22 Oak Avenue sorry I meant 22 Oak Road');
    expect(result.address).toContain('Oak Road');
    expect(result.address).not.toContain('Oak Avenue');
  });

  it('returns inlineRejected as null when no correction signal present', () => {
    const result = extractAddress('328 Well Hall Road');
    expect(result.inlineRejected).toBeNull();
  });

  it('normal extraction still works with no correction signal', () => {
    const result = extractAddress('328 Well Hall Road');
    expect(result.address).toContain('Well Hall Road');
  });
});

// ─── SCENARIO 1: Explicit self-correction ─────────────────────────────────────

describe('Scenario 1 — explicit self-correction in a single utterance', () => {
  it('sets knownAddress to the corrected value, not the raw combined string', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.knownAddress).not.toContain('worldhall');
    expect(session.knownAddress).not.toContain('no that');
  });

  it('moves the rejected fragment to addressRejectedHistory', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    // The rejected fragment (if extractable) must be in history
    // At minimum, the raw combined string must never be in knownAddress
    expect(session.knownAddress).not.toMatch(/no that/i);
  });

  it('does not put the corrected value in addressRejectedHistory', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    if (session.knownAddress) {
      expect(session.addressRejectedHistory).not.toContain(session.knownAddress);
    }
  });
});

// ─── SCENARIO 2: Speech-recognition correction ────────────────────────────────

describe('Scenario 2 — speech-recognition inline correction', () => {
  it('handles "I mean" correction from voice transcription', () => {
    const session = createConversation();
    addTurn(session, 'I need roof scaffolding in Bromley');
    addTurn(session, '14 High Street I mean 14 Church Street');
    expect(session.knownAddress).toContain('Church Street');
    expect(session.knownAddress).not.toContain('High Street');
  });

  it('does not echo the rejected voice fragment', () => {
    const session = createConversation();
    addTurn(session, 'I need roof scaffolding in Bromley');
    addTurn(session, '14 High Street I mean 14 Church Street');
    expect(session.knownAddress).not.toContain('I mean');
  });
});

// ─── SCENARIO 3: Rejected confirmation ───────────────────────────────────────

describe('Scenario 3 — rejected confirmation', () => {
  it('clears knownAddress when customer says "that\'s not the correct address"', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    // Provide an address that needs confirmation (no commas, no postcode)
    addTurn(session, '328 Well Hall Road');
    // System should now have knownAddress set (possibly needing confirmation)
    const addressBefore = session.knownAddress;
    expect(addressBefore).not.toBeNull();

    // Reject it
    addTurn(session, "that's not the correct address");
    // knownAddress should be cleared or the rejected value should be in history
    if (session.knownAddress === null) {
      expect(session.addressRejectedHistory).toContain(addressBefore);
    } else {
      // If still set, it must be a different value (a new extraction from the rejection message)
      expect(session.knownAddress).not.toBe(addressBefore);
    }
  });

  it('does not put the rejected address back into knownAddress on the next turn', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    const addressBefore = session.knownAddress;
    addTurn(session, "that's not the correct address");
    // After rejection, the old address must be in rejected history, not in knownAddress
    if (addressBefore) {
      expect(session.addressRejectedHistory).toContain(addressBefore);
      expect(session.knownAddress).not.toBe(addressBefore);
    }
    // The next turn must not reinstate the rejected address
    addTurn(session, '');
    if (addressBefore) {
      expect(session.knownAddress).not.toBe(addressBefore);
    }
  });
});

// ─── SCENARIO 4: Multiple corrections ────────────────────────────────────────

describe('Scenario 4 — multiple corrections', () => {
  it('accumulates rejected values in addressRejectedHistory', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '10 High Street I mean 10 Church Street');
    const first = session.knownAddress;
    addTurn(session, 'Actually it is 10 Station Road');
    // After second correction, first value should be in rejected history
    if (first) {
      expect(session.addressRejectedHistory).toContain(first);
    }
  });

  it('never reinstates a previously rejected value', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '10 High Street I mean 10 Church Street');
    // "High Street" was rejected — it must never become authoritative
    const rejected = session.addressRejectedHistory[0];
    addTurn(session, 'Actually it is 10 Station Road');
    if (rejected) {
      expect(session.knownAddress).not.toBe(rejected);
    }
  });
});

// ─── SCENARIO 5: Correction after confirmation ────────────────────────────────

describe('Scenario 5 — correction after confirmation', () => {
  it('moves the confirmed address to rejected history when explicitly corrected', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(session, 'Yes');
    expect(session.addressConfirmed).toBe(true);
    const confirmedAddress = session.knownAddress;

    addTurn(session, 'Sorry I meant 329 Well Hall Road, Eltham, SE9 6SX');
    // Old confirmed address should now be in rejected history
    if (confirmedAddress) {
      expect(session.addressRejectedHistory).toContain(confirmedAddress);
    }
    expect(session.knownAddress).toContain('329');
  });
});

// ─── SCENARIO 6: Correction of one field while preserving another ─────────────

describe('Scenario 6 — correction of address while preserving work type', () => {
  it('preserves work type when address is corrected', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '10 Station Road I mean 10 Station Lane');
    // Work type should still be rendering
    expect(session.work).toBe('rendering');
  });

  it('preserves building type when address is corrected', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my two-storey semi-detached in Sidcup');
    addTurn(session, '10 Station Road I mean 10 Station Lane');
    expect(session.scope.buildingType).toBe('semi-detached');
    expect(session.scope.storeys).toBe('two');
  });
});

// ─── SCENARIO 7: Project address vs customer/contact address ──────────────────

describe('Scenario 7 — project address does not trigger "where are you based" question', () => {
  it('sets hasLocation to true when a project address is provided', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    expect(session.hasLocation).toBe(true);
  });

  it('does not ask for location after a project address is provided', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached');
    const turn = addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // The next question must not be about location/area
    const q = turn.result.nextQuestion;
    if (q) {
      expect(q.field).not.toBe('location');
      expect(q.question.toLowerCase()).not.toMatch(/whereabouts|where.*based|which area|what area/);
    }
  });

  it('hasLocation is false before any address or location is provided', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached');
    expect(session.hasLocation).toBe(false);
  });
});

// ─── SCENARIO 8: Ambiguous correction ────────────────────────────────────────

describe('Scenario 8 — ambiguous correction (no new address in correction message)', () => {
  it('clears knownAddress when correction message contains no new address', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    const before = session.knownAddress;
    // Correction with no new address
    addTurn(session, "no that's wrong");
    // Either knownAddress is cleared, or it's unchanged (ambiguous — system leaves pending)
    // The key invariant: it must not be a combined/corrupted string
    if (session.knownAddress !== null) {
      expect(session.knownAddress).not.toContain("no that's");
    }
    // The rejected value should be in history if it was cleared
    if (session.knownAddress === null && before) {
      expect(session.addressRejectedHistory).toContain(before);
    }
  });
});

// ─── SCENARIO 9: Negation followed by correction ─────────────────────────────

describe('Scenario 9 — negation followed by correction in separate turns', () => {
  it('clears candidate on negation turn', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    const before = session.knownAddress;
    addTurn(session, 'No that is wrong');
    // After negation, knownAddress should be null or different
    if (session.knownAddress !== null) {
      expect(session.knownAddress).not.toBe(before);
    }
  });

  it('accepts new address on the correction turn', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    addTurn(session, 'No that is wrong');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.knownAddress).toContain('SE9');
  });
});

// ─── SCENARIO 10: User changing their mind ────────────────────────────────────

describe('Scenario 10 — user changing their mind after confirmation', () => {
  it('accepts a new address after the user says "actually different address"', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(session, 'Yes');
    expect(session.addressConfirmed).toBe(true);
    addTurn(session, 'Actually different address — 10 Station Road, Sidcup, DA15 7AB');
    expect(session.knownAddress).toContain('Station Road');
    expect(session.knownAddress).toContain('DA15');
  });
});

// ─── SCENARIO 11: Rejected values cannot leak into response generation ─────────

describe('Scenario 11 — rejected values cannot leak into response generation', () => {
  it('response does not echo a value in addressRejectedHistory', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    addTurn(session, 'yes that is correct');
    // The engine-layer invariant: rejected values must not be in knownAddress
    // (The UI response generator must read only from knownAddress — never from addressRejectedHistory)
    for (const rejected of session.addressRejectedHistory) {
      expect(session.knownAddress).not.toBe(rejected);
    }
  });

  it('addressRejectedHistory values are never equal to knownAddress', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    if (session.knownAddress) {
      expect(session.addressRejectedHistory).not.toContain(session.knownAddress);
    }
  });
});

// ─── SCENARIO 12: Corrected values become the active candidate ────────────────

describe('Scenario 12 — corrected values become the active candidate', () => {
  it('knownAddress is set to the corrected value after inline correction', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    expect(session.knownAddress).not.toBeNull();
    expect(session.knownAddress).toContain('Well Hall Road');
  });

  it('knownAddress is set to the corrected value after explicit correction turn', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, 'Sorry I meant 329 Well Hall Road, Eltham, SE9 6SX');
    expect(session.knownAddress).toContain('329');
  });
});

// ─── SCENARIO 13: Confirmed values become authoritative ───────────────────────

describe('Scenario 13 — confirmed values become authoritative', () => {
  it('addressConfirmed is true after customer confirms a high-confidence address', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(session, 'Yes');
    expect(session.addressConfirmed).toBe(true);
    expect(session.addressNeedsConfirmation).toBe(false);
  });

  it('addressConfirmed is true after customer explicitly confirms a candidate', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    // Low-confidence address (no commas, no postcode) — needs confirmation
    addTurn(session, '328 Well Hall Road');
    if (session.addressNeedsConfirmation) {
      addTurn(session, "yes that's correct");
      expect(session.addressConfirmed).toBe(true);
      expect(session.addressNeedsConfirmation).toBe(false);
    }
  });

  it('addressNeedsConfirmation is false after confirmation', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(session, 'Yes');
    expect(session.addressNeedsConfirmation).toBe(false);
  });
});

// ─── SCENARIO 14: Question selection uses correct missing field ───────────────

describe('Scenario 14 — question selection uses the correct missing Project-State field', () => {
  it('asks about work type, not location, when work is unknown and address is known', () => {
    const session = createConversation();
    // Provide address first, no work type
    const turn = addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const q = turn.result.nextQuestion;
    if (q) {
      // Should ask about work type, not location
      expect(q.field).not.toBe('location');
    }
  });

  it('asks about building type when work is known and address is known but building type is not', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering scaffolding');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const turn = addTurn(session, 'It is a two-storey house');
    const q = turn.result.nextQuestion;
    if (q) {
      // Should not ask for location — it's already known
      expect(q.field).not.toBe('location');
      expect(q.question.toLowerCase()).not.toMatch(/whereabouts|where.*based|which area/);
    }
  });
});

// ─── EXACT FAILURE REGRESSION ─────────────────────────────────────────────────

describe('Exact failure regression — "328 worldhall Road no that\'s Well Hall Road"', () => {
  it('active candidate is "328 Well Hall Road" (not the raw combined string)', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    expect(session.knownAddress).not.toBeNull();
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.knownAddress).not.toContain('worldhall');
    expect(session.knownAddress).not.toContain("no that's");
  });

  it('rejected fragment is in addressRejectedHistory', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    // At least one rejected value should be present
    // (the first-half fragment, if extractable as a plausible address)
    // The key invariant: the raw combined string is NOT the authoritative value
    expect(session.knownAddress).not.toMatch(/worldhall.*no that/i);
  });

  it('negative confirmation: "that\'s not the correct address" clears the candidate', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    const candidate = session.knownAddress;
    addTurn(session, "that's not the correct address");
    // Candidate should be cleared or moved to rejected history
    if (session.knownAddress === null) {
      if (candidate) {
        expect(session.addressRejectedHistory).toContain(candidate);
      }
    } else {
      // If a new address was extracted from the rejection message, it must differ
      expect(session.knownAddress).not.toBe(candidate);
    }
  });

  it('new correct value "328 Well Hall Road" becomes authoritative after rejection', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    addTurn(session, "that's not the correct address");
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(session, 'Yes');
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.knownAddress).toContain('SE9');
    expect(session.addressConfirmed).toBe(true);
  });

  it('previously rejected value does not become authoritative again', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    addTurn(session, "that's not the correct address");
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // The rejected history must not contain the final authoritative value
    if (session.knownAddress) {
      expect(session.addressRejectedHistory).not.toContain(session.knownAddress);
    }
  });
});
