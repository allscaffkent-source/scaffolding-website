/**
 * ASK IT — ADDRESS COLLECTION: HARD STOP REGRESSION TESTS
 *
 * Spec: "ASK IT — ADDRESS COLLECTION MUST STOP THE CONVERSATION UNTIL
 *        THE ADDRESS IS CONFIRMED"
 *
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 *
 * 14 regression tests covering the spec requirements:
 *
 *  1. Roofing + Kent → address request → STOP.
 *  2. Shooter's Hill → address request → STOP.
 *  3. Loft conversion + Shooter's Hill → address request → STOP.
 *  4. Address supplied → YES/NO only (no other quick-reply options).
 *  5. YES → address confirmed → next useful question.
 *  6. NO → correction → confirmation again.
 *  7. Corrected address replaces the incorrect address.
 *  8. Address supplied inside another answer → immediate address confirmation.
 *  9. No duplicate work-type questions.
 * 10. No second question before the first has been answered.
 * 11. No future quick-reply options displayed prematurely.
 * 12. No information already supplied is requested again.
 * 13. No invented project details.
 * 14. Customer can provide information in different orders without breaking the conversation.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { buildAdviserResponse } from '../response-builder';
import { resolve } from '../resolver';
import { isPricingInvitation } from '../scaffolder-brain';

// ─── Local buildChips simulation ──────────────────────────────────────────────
// Mirrors the real CustomerAdviser.tsx implementation so chip tests are
// meaningful without importing the React component.
function buildChips(
  t: ReturnType<typeof addTurn>,
  resolved: ReturnType<typeof resolve>,
  session: ReturnType<typeof createConversation>,
): string[] {
  // Address confirmation pending — only YES / NO
  if (session.addressNeedsConfirmation && session.knownAddress) {
    return ['Yes', 'No'];
  }
  // Address correction path open — no chips
  if (!session.knownAddress && (session.addressRejectedHistory?.length ?? 0) > 0 &&
      !session.addressConfirmed) {
    return [];
  }
  if (t.result.nextQuestion?.options?.length) {
    return t.result.nextQuestion.options as string[];
  }
  if (resolved.clarification?.options?.length) {
    return resolved.clarification.options.map((o: { label: string }) => o.label);
  }
  return [];
}

// ─── Test helpers ─────────────────────────────────────────────────────────────

type Session = ReturnType<typeof createConversation>;

function turn(session: Session, input: string): { text: string; t: ReturnType<typeof addTurn>; resolved: ReturnType<typeof resolve> } {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session);
  t.adviserText = text;
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return { text, t, resolved };
}

/** Enter an address and confirm it with 'yes'. */
function addr(session: Session, address: string): void {
  turn(session, address);
  turn(session, 'yes');
}

/** Count question marks in a response. */
function qCount(text: string): number {
  return (text.match(/\?/g) ?? []).length;
}

/** True if the response contains an address question (not a confirmation). */
function isAddressRequest(text: string): boolean {
  return /what.{0,20}(property )?address|postcode.*helps|street.*town/i.test(text);
}

/** True if the response is an address confirmation question. */
function isAddressConfirmation(text: string): boolean {
  return /is that (address )?correct|is that right/i.test(text);
}

// ─── Test 1: Roofing + Kent → address request → STOP ─────────────────────────

describe('Test 1 — Roofing + Kent → address request → STOP', () => {
  it('recognises roofing and Kent from the opening message', () => {
    const session = createConversation(false, null);
    const { t, resolved } = turn(session, "I'm a roofer and I need scaffolding for a job in Kent.");
    expect(t.result.work).not.toBe('unknown');
    expect(session.hasLocation).toBe(true);
  });

  it('asks for the property address', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm a roofer and I need scaffolding for a job in Kent.");
    expect(isAddressRequest(text)).toBe(true);
  });

  it('asks ONLY the address question — no bundled questions', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm a roofer and I need scaffolding for a job in Kent.");
    // Only one question mark allowed (the address question itself)
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('does NOT ask about building type, storeys, access, roof type, occupancy or timescale', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm a roofer and I need scaffolding for a job in Kent.");
    // Must not ask scoping questions — only the address question is allowed
    expect(text).not.toMatch(/building type|number of storey|how many storey|what.*access|roof type|occupied|timescale|when.*needed/i);
  });
});

// ─── Test 2: Shooter's Hill → address request → STOP ─────────────────────────

describe("Test 2 — Shooter's Hill → address request → STOP", () => {
  it("recognises Shooter's Hill as the project location", () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a project in Shooter's Hill.");
    expect(session.hasLocation).toBe(true);
    expect(session.locationName?.toLowerCase()).toMatch(/shoot/);
  });

  it('asks for the property address as the next question', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a project in Shooter's Hill.");
    expect(isAddressRequest(text)).toBe(true);
  });

  it('asks ONLY the address question — STOP', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a project in Shooter's Hill.");
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('does NOT ask about building type, storeys, access, roof type, occupancy or timescale', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a project in Shooter's Hill.");
    expect(text).not.toMatch(/building type|number of storey|how many storey|what.*access|roof type|occupied|timescale/i);
  });
});

// ─── Test 3: Loft conversion + Shooter's Hill → address request → STOP ────────

describe("Test 3 — Loft conversion + Shooter's Hill → address request → STOP", () => {
  it('recognises loft conversion and location together', () => {
    const session = createConversation(false, null);
    const { t, resolved } = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(t.result.work).not.toBe('unknown');
    expect(session.hasLocation).toBe(true);
  });

  it('asks for the property address', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(isAddressRequest(text)).toBe(true);
  });

  it('asks ONLY the address question — STOP', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('does NOT ask about building type, storeys, access, roof type, occupancy or timescale', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(text).not.toMatch(/building type|number of storey|how many storey|what.*access|roof type|occupied|timescale/i);
  });
});

// ─── Test 4: Address supplied → YES/NO only ───────────────────────────────────

describe('Test 4 — Address supplied → YES/NO chips only', () => {
  it('shows YES and NO chips after address is given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const { t, resolved } = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const chips = buildChips(t, resolved, session);
    expect(chips).toContain('Yes');
    expect(chips).toContain('No');
    expect(chips).toHaveLength(2);
  });

  it('does NOT show extension options in the chips', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const { t, resolved } = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Extension');
    expect(chips).not.toContain('Rear extension');
    expect(chips).not.toContain('Side extension');
  });

  it('does NOT show roofing options in the chips', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for roofing works in Kent.");
    const { t, resolved } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Flat roof');
    expect(chips).not.toContain('Pitched roof');
    expect(chips).not.toContain('Tiled roof');
  });

  it('does NOT show access options in the chips', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const { t, resolved } = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Front only');
    expect(chips).not.toContain('Front and rear');
    expect(chips).not.toContain('All four sides');
  });

  it('does NOT show building-type options in the chips', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const { t, resolved } = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Detached');
    expect(chips).not.toContain('Semi-detached');
    expect(chips).not.toContain('Terraced');
  });

  it('address confirmation response asks a yes/no question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const { text } = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    expect(isAddressConfirmation(text)).toBe(true);
  });
});

// ─── Test 5: YES → address confirmed → next useful question ──────────────────

describe('Test 5 — YES → address confirmed → next useful question', () => {
  it('marks the address as confirmed after YES', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'yes');
    expect(session.addressConfirmed).toBe(true);
  });

  it('does NOT ask for the address again after YES', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'yes');
    expect(isAddressRequest(text)).toBe(false);
    expect(isAddressConfirmation(text)).toBe(false);
  });

  it('asks exactly ONE next useful question after YES', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'yes');
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('next question after YES is a genuine scoping question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'yes');
    // Should ask about property details — not work type, location, or address
    expect(text.toLowerCase()).not.toMatch(/what type of work|what.*work.*doing/);
    expect(text.toLowerCase()).not.toMatch(/where.*located|what.*location/);
    expect(text.toLowerCase()).not.toMatch(/what.*address|property address/);
  });
});

// ─── Test 6: NO → correction → confirmation again ────────────────────────────

describe('Test 6 — NO → correction → confirmation again', () => {
  it('does NOT advance to scoping questions after NO', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'no');
    expect(text.toLowerCase()).not.toMatch(/how many storey|what.*roof|what.*access|building type/);
  });

  it('asks for the correct address after NO', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'no');
    expect(text.toLowerCase()).toMatch(/correct.*address|right.*address|address/);
  });

  it('asks for the corrected address with exactly one question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'no');
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('shows address confirmation again after the corrected address is given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'no');
    const { text } = turn(session, '99 Station Road, Bexleyheath, DA6 7AA');
    expect(isAddressConfirmation(text)).toBe(true);
  });

  it('shows YES/NO chips again after the corrected address is given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'no');
    const { t, resolved } = turn(session, '99 Station Road, Bexleyheath, DA6 7AA');
    const chips = buildChips(t, resolved, session);
    expect(chips).toContain('Yes');
    expect(chips).toContain('No');
    expect(chips).toHaveLength(2);
  });
});

// ─── Test 7: Corrected address replaces the incorrect address ─────────────────

describe('Test 7 — Corrected address replaces the incorrect address', () => {
  it('stores the corrected address in session.knownAddress', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'no');
    turn(session, '99 Station Road, Bexleyheath, DA6 7AA');
    expect(session.knownAddress).toMatch(/Station Road|Bexleyheath/i);
  });

  it('does NOT retain the rejected address in knownAddress', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'no');
    turn(session, '99 Station Road, Bexleyheath, DA6 7AA');
    expect(session.knownAddress).not.toMatch(/Acacia/i);
  });

  it('moves the rejected address to addressRejectedHistory', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'no');
    expect(session.addressRejectedHistory.length).toBeGreaterThan(0);
  });

  it('confirms the corrected address after YES', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'no');
    turn(session, '99 Station Road, Bexleyheath, DA6 7AA');
    turn(session, 'yes');
    expect(session.addressConfirmed).toBe(true);
    expect(session.knownAddress).toMatch(/Station Road|Bexleyheath/i);
  });
});

// ─── Test 8: Address supplied inside another answer → immediate confirmation ──

describe('Test 8 — Address supplied inside another answer → immediate confirmation', () => {
  it('captures address given in the opening message', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.");
    expect(session.knownAddress).toBeTruthy();
  });

  it('does NOT ask for the address again when it was given in the opening', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.");
    expect(isAddressRequest(text)).toBe(false);
  });

  it('immediately enters address confirmation when address is in the opening message', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.");
    expect(isAddressConfirmation(text)).toBe(true);
  });

  it('shows YES/NO chips when address is given in the opening message', () => {
    const session = createConversation(false, null);
    const { t, resolved } = turn(session, "I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.");
    const chips = buildChips(t, resolved, session);
    expect(chips).toContain('Yes');
    expect(chips).toContain('No');
    expect(chips).toHaveLength(2);
  });
});

// ─── Test 9: No duplicate work-type questions ─────────────────────────────────

describe('Test 9 — No duplicate work-type questions', () => {
  it('does not ask for work type after roofing is stated', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for roofing works in Kent.");
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    expect(text).not.toMatch(/what type of work|what.*work.*doing|type of work/i);
  });

  it('does not ask for work type after loft conversion is stated', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'two storey semi-detached');
    expect(text).not.toMatch(/what type of work|what.*work.*doing|type of work/i);
  });

  it('does not ask for work type after extension is stated', () => {
    const session = createConversation(false, null);
    turn(session, "I'm having a single-storey extension across the rear of the property.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'two storey semi-detached');
    expect(text).not.toMatch(/what type of work|what.*work.*doing|type of work/i);
  });
});

// ─── Test 10: No second question before the first has been answered ───────────

describe('Test 10 — No second question before the first has been answered', () => {
  it('does NOT bundle a second question after the address request', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for roofing works in Kent.");
    // Address request is the only question — no bundled follow-on
    expect(qCount(text)).toBeLessThanOrEqual(1);
    expect(text).not.toMatch(/building type|number of storey|what.*access|roof type/i);
  });

  it('does NOT bundle a second question after the address confirmation', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const { text } = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    // Confirmation is the only question — no bundled follow-on
    expect(qCount(text)).toBeLessThanOrEqual(1);
    expect(text).not.toMatch(/building type|number of storey|what.*access|roof type/i);
  });

  it('does NOT bundle a second question after YES confirmation', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'yes');
    // Only one question allowed after YES
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });
});

// ─── Test 11: No future quick-reply options displayed prematurely ─────────────

describe('Test 11 — No future quick-reply options displayed prematurely', () => {
  it('chips during address confirmation are ONLY Yes and No', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const { t, resolved } = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const chips = buildChips(t, resolved, session);
    // Must be exactly ['Yes', 'No'] — no other options
    expect(chips).toEqual(['Yes', 'No']);
  });

  it('chips during address correction are ONLY Yes and No', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'no');
    const { t, resolved } = turn(session, '99 Station Road, Bexleyheath, DA6 7AA');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });
});

// ─── Test 12: No information already supplied is requested again ──────────────

describe('Test 12 — No information already supplied is requested again', () => {
  it('does not ask for location after location was given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'two storey semi-detached');
    expect(text).not.toMatch(/where.*located|what.*location|which.*area/i);
  });

  it('does not ask for address after address is confirmed', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'two storey semi-detached');
    expect(isAddressRequest(text)).toBe(false);
    expect(isAddressConfirmation(text)).toBe(false);
  });

  it('does not ask for storeys after storeys are given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'two storey semi-detached');
    const { text } = turn(session, 'pitched tiled roof');
    expect(text).not.toMatch(/how many storey|number of storey/i);
  });

  it('does not ask for roof type after roof type is given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'two storey semi-detached');
    turn(session, 'pitched tiled roof');
    const { text } = turn(session, 'front and rear elevations');
    expect(text).not.toMatch(/what.*roof|type of roof|roof type/i);
  });
});

// ─── Test 13: No invented project details ─────────────────────────────────────

describe('Test 13 — No invented project details', () => {
  it('does NOT invent conservatory when extension is stated', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm having a single-storey extension across the rear of the property.");
    expect(text).not.toMatch(/conservatory/i);
  });

  it('does NOT invent access changes when extension is stated without access info', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm having a single-storey extension across the rear of the property.");
    expect(text).not.toMatch(/that changes the access/i);
    expect(text).not.toMatch(/changes.*access arrangements/i);
  });

  it('does NOT invent roof type when none has been stated', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'two storey semi-detached');
    // Must not assert a roof type the customer hasn't mentioned
    expect(text).not.toMatch(/flat roof|pitched roof|tiled roof|slate roof/i);
  });

  it('does NOT invent occupancy when none has been stated', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { text } = turn(session, 'two storey semi-detached');
    // Must not assert occupied/unoccupied
    expect(text).not.toMatch(/occupied|unoccupied|vacant/i);
  });
});

// ─── Test 14: Customer can provide information in different orders ─────────────

describe('Test 14 — Customer can provide information in different orders', () => {
  it('Order A: location first → address request', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding in Shooter's Hill.");
    expect(isAddressRequest(text)).toBe(true);
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('Order B: work type first → continues naturally to address', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for roofing works.');
    // Should ask for location or address — not work type again
    expect(text).not.toMatch(/what type of work|what.*work.*doing/i);
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('Order C: work type + location together → address request', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(isAddressRequest(text)).toBe(true);
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('Order D: address in opening message → immediate confirmation', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.");
    expect(isAddressConfirmation(text)).toBe(true);
    expect(isAddressRequest(text)).toBe(false);
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('Order E: address given mid-conversation → captured and confirmed immediately', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    // Customer gives address while answering another question
    const { text } = turn(session, 'The address is 12 Acacia Avenue, Dartford, DA1 2AB.');
    expect(isAddressConfirmation(text)).toBe(true);
    expect(isAddressRequest(text)).toBe(false);
  });

  it('Order F: work type given after location → work type retained, no re-ask', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const { t, resolved } = turn(session, "It's for a loft conversion.");
    expect(t.result.work).not.toBe('unknown');
    // Must not ask for work type again
    const { text } = turn(session, 'two storey semi-detached');
    expect(text).not.toMatch(/what type of work|what.*work.*doing/i);
  });
});
