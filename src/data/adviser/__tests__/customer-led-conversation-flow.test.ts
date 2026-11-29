/**
 * ASK IT — CUSTOMER-LED CONVERSATION FLOW
 *
 * Regression tests for the dynamic conversation spec:
 *   "Ask It must work dynamically from the customer's latest message and the
 *    information already held in Project State."
 *
 * Spec requirements covered (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
 *
 *   1. Customer gives location first → location retained, address becomes next question.
 *   2. Customer gives roofing first → roofing retained, work-type question NOT re-asked.
 *   3. Customer gives loft conversion + location together → both retained, address next.
 *   4. Customer gives extension → retain extension, do NOT invent conservatory or access.
 *   5. Every response contains ONE question only.
 *   6. Next question determined from Project State, not a fixed questionnaire order.
 *   7. Quick replies correspond only to the current question.
 *   8. Information already supplied is never requested again.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { buildAdviserResponse } from '../response-builder';
import { resolve } from '../resolver';
import { isPricingInvitation } from '../scaffolder-brain';

// ─── Test helpers ─────────────────────────────────────────────────────────────

type Session = ReturnType<typeof createConversation>;

function turn(session: Session, input: string): string {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session);
  t.adviserText = text;
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return text;
}

/** Enter an address and confirm it with 'yes'. */
function addr(session: Session, address: string): void {
  turn(session, address);
  turn(session, 'yes');
}

/** Count the number of question marks in a response. */
function questionCount(text: string): number {
  return (text.match(/\?/g) ?? []).length;
}

// ─── Spec requirement 1: Customer gives location first ────────────────────────

describe('Spec 1 — location given first', () => {
  it("retains Shooter's Hill when given as the opening message", () => {
    const session = createConversation(false, null);
    turn(session, "I need some scaffolding for a project on Shooter's Hill.");
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBeTruthy();
    expect(session.locationName!.toLowerCase()).toMatch(/shoot/);
  });

  it("acknowledges Shooter's Hill in the opening response", () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need some scaffolding for a project on Shooter's Hill.");
    expect(text.toLowerCase()).toMatch(/shoot/);
  });

  it('asks for the property address as the next question when location is given first', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need some scaffolding for a project on Shooter's Hill.");
    // The next logical question is the address — not work type (already implied: scaffolding)
    expect(text.toLowerCase()).toMatch(/address|postcode|street/);
  });

  it('does NOT ask "what type of work" when scaffolding need is already stated', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need some scaffolding for a project on Shooter's Hill.");
    expect(text.toLowerCase()).not.toMatch(/what type of work|what.*work.*doing|type of work/);
  });

  it('asks only ONE question in the opening response', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need some scaffolding for a project on Shooter's Hill.");
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });
});

// ─── Spec requirement 2: Customer gives roofing first ─────────────────────────

describe('Spec 2 — work type (roofing) given first', () => {
  it('retains roofing as the work type', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works.');
    expect(session.work).not.toBe('unknown');
    expect(session.work).toMatch(/roof/);
  });

  it('does NOT ask "what type of work are you having done?" after roofing is stated', () => {
    const session = createConversation(false, null);
    const text = turn(session, 'I need scaffolding for roofing works.');
    expect(text.toLowerCase()).not.toMatch(/what type of work|what.*work.*doing|type of work/);
  });

  it('acknowledges the roofing requirement', () => {
    const session = createConversation(false, null);
    const text = turn(session, 'I need scaffolding for roofing works.');
    // Should acknowledge roofing or scaffolding
    expect(text.toLowerCase()).toMatch(/roof|scaffold/);
  });

  it('asks only ONE question after roofing is stated', () => {
    const session = createConversation(false, null);
    const text = turn(session, 'I need scaffolding for roofing works.');
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });

  it('moves to a useful next question (address or property details) after roofing', () => {
    const session = createConversation(false, null);
    const text = turn(session, 'I need scaffolding for roofing works.');
    // Should ask for address, location, or property details — not work type again
    expect(text.toLowerCase()).toMatch(/address|postcode|street|location|where|property/);
  });
});

// ─── Spec requirement 3: Both location and work type given together ────────────

describe("Spec 3 — loft conversion + Shooter's Hill given together", () => {
  it('retains both work type and location from a single opening message', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(session.work).not.toBe('unknown');
    expect(session.hasLocation).toBe(true);
  });

  it('acknowledges both loft conversion and location', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(text.toLowerCase()).toMatch(/loft|conversion/);
    expect(text.toLowerCase()).toMatch(/shoot/);
  });

  it('does NOT ask "what type of work" when loft conversion is already stated', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(text.toLowerCase()).not.toMatch(/what type of work|what.*work.*doing|type of work/);
  });

  it('asks for the property address as the next useful question', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(text.toLowerCase()).toMatch(/address|postcode|street/);
  });

  it('asks only ONE question', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });
});

// ─── Spec requirement 4: Extension — no invented information ──────────────────

describe('Spec 4 — extension given, no invented information', () => {
  it('retains extension as the work type', () => {
    const session = createConversation(false, null);
    turn(session, "I'm having a single-storey extension across the rear of the property.");
    expect(session.work).not.toBe('unknown');
    expect(session.work).toMatch(/extension/);
  });

  it('does NOT invent conservatory when extension is stated', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I'm having a single-storey extension across the rear of the property.");
    expect(text.toLowerCase()).not.toMatch(/conservatory/);
  });

  it('does NOT invent access changes when extension is stated without access info', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I'm having a single-storey extension across the rear of the property.");
    // Must not assert "that changes the access arrangements" — access not yet discussed
    expect(text).not.toMatch(/that changes the access/i);
    expect(text).not.toMatch(/changes.*access arrangements/i);
  });

  it('asks only ONE question after extension is stated', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I'm having a single-storey extension across the rear of the property.");
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });
});

// ─── Spec requirement 5: Every response contains ONE question only ────────────

describe('Spec 5 — one question per response', () => {
  it('opening message produces at most one question', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });

  it('address turn produces at most one question (the confirmation)', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const text = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });

  it('post-confirmation turn produces at most one question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const text = turn(session, 'two storey semi-detached');
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });

  it('does NOT bundle multiple questions in a single response', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const text = turn(session, 'two storey semi-detached');
    // Must not ask about building type AND access AND roof AND occupancy in one go
    const bundlePattern = /building.*access|access.*roof|roof.*occupancy|occupancy.*timescale/i;
    expect(text).not.toMatch(bundlePattern);
  });
});

// ─── Spec requirement 6: Next question from Project State, not fixed order ────

describe('Spec 6 — next question driven by Project State', () => {
  it('when work and location are known, asks for address (not work type)', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    // Work and location are known — next missing fact is address
    expect(text.toLowerCase()).toMatch(/address|postcode|street/);
    expect(text.toLowerCase()).not.toMatch(/what type of work/);
  });

  it('when address is confirmed, advances to the next genuinely missing fact', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const text = turn(session, 'two storey semi-detached');
    // Should ask about something genuinely missing (roof, access, elevations, etc.)
    // — NOT re-ask work type, location, or address
    expect(text.toLowerCase()).not.toMatch(/what type of work|what.*work.*doing/);
    expect(text.toLowerCase()).not.toMatch(/what.*address|property address/);
    expect(text.toLowerCase()).not.toMatch(/where.*located|what.*location/);
  });

  it('does not ask for location when location was given in the first message', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const text = turn(session, 'two storey semi-detached');
    expect(text.toLowerCase()).not.toMatch(/where.*located|what.*location|which.*area/);
  });
});

// ─── Spec requirement 7: Quick replies match the current question ─────────────
// (Tested at the CustomerAdviser level — buildChips is tested in
//  address-confirmation-yes-no.test.ts. This file tests the response-builder
//  side: the response text must be consistent with the chips that will be shown.)

describe('Spec 7 — response text consistent with expected quick replies', () => {
  it('address confirmation response asks a yes/no question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const text = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    // The response must be a yes/no question about the address
    expect(text.toLowerCase()).toMatch(/is that correct|correct\?|right\?/);
    // Must NOT ask an extension/scaffold question at this point
    expect(text.toLowerCase()).not.toMatch(/extension|scaffold arrangement|full building|new build/);
  });

  it('after YES, response does NOT ask another yes/no address question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const text = turn(session, 'yes');
    // Must not repeat the address confirmation
    expect(text.toLowerCase()).not.toMatch(/is that correct|is that the right address/);
  });

  it('after NO, response asks for the corrected address (not a scoping question)', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const text = turn(session, 'no');
    expect(text.toLowerCase()).toMatch(/correct.*address|right.*address|address/);
    expect(text.toLowerCase()).not.toMatch(/what type of.*roof|how many storey|access/);
  });
});

// ─── Spec requirement 8: Information already supplied is never re-requested ───

describe('Spec 8 — no duplicate questions', () => {
  it('does not ask for work type after loft conversion is stated', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion.");
    const text = turn(session, 'two storey semi-detached');
    expect(text.toLowerCase()).not.toMatch(/what type of work|what.*work.*doing|type of work/);
  });

  it('does not ask for location after location is given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const text = turn(session, 'two storey semi-detached');
    expect(text.toLowerCase()).not.toMatch(/where.*located|what.*location|which.*area/);
  });

  it('does not ask for address after address is confirmed', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    const text = turn(session, 'two storey semi-detached');
    expect(text.toLowerCase()).not.toMatch(/what.*address|property address|postcode/);
  });

  it('does not ask for storeys after storeys are given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'two storey semi-detached');
    const text = turn(session, 'pitched tiled roof');
    expect(text.toLowerCase()).not.toMatch(/how many storey|number of storey/);
  });

  it('does not ask for roof type after roof type is given', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'two storey semi-detached');
    turn(session, 'pitched tiled roof');
    const text = turn(session, 'front and rear elevations');
    expect(text.toLowerCase()).not.toMatch(/what.*roof|type of roof|roof type/);
  });
});

// ─── Spec example 3 — full canonical journey ──────────────────────────────────

describe("Spec Example 3 — full canonical journey: loft conversion in Shooter's Hill", () => {
  it('complete opening: acknowledges loft conversion, location, asks for address', () => {
    const session = createConversation(false, null);
    const text = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");

    // All three pieces acknowledged
    expect(text.toLowerCase()).toMatch(/loft|conversion/);
    expect(text.toLowerCase()).toMatch(/shoot/);

    // Address is the next question
    expect(text.toLowerCase()).toMatch(/address|postcode|street/);

    // Only one question
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });

  it('address confirmation shows only yes/no question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    const text = turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');

    // Confirmation question
    expect(text.toLowerCase()).toMatch(/is that correct|correct\?/);

    // No scaffold-type options
    expect(text.toLowerCase()).not.toMatch(/extension|full building|new build|wrap/);

    // One question only
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });

  it('YES confirms address and advances to next useful question', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');
    const text = turn(session, 'yes');

    // Address is now confirmed
    expect(session.addressConfirmed).toBe(true);

    // Must not repeat address confirmation
    expect(text.toLowerCase()).not.toMatch(/is that correct|is that the right address/);

    // Must ask exactly one question
    expect(questionCount(text)).toBeLessThanOrEqual(1);
  });

  it('NO opens correction path and asks for correct address', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');
    const text = turn(session, 'no');

    // Correction path
    expect(text.toLowerCase()).toMatch(/correct.*address|right.*address|address/);

    // Must not advance to scoping
    expect(text.toLowerCase()).not.toMatch(/how many storey|what.*roof|access/);
  });

  it('corrected address replaces the wrong one and is confirmed again', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');
    turn(session, 'no');
    const text = turn(session, '12 Acacia Avenue, Dartford, DA1 2AB');

    // New address captured
    expect(session.knownAddress).toMatch(/Acacia|Dartford/i);

    // Confirmation asked again
    expect(text.toLowerCase()).toMatch(/is that correct|correct\?/);
  });
});
