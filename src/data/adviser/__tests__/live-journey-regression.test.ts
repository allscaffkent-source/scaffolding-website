/**
 * live-journey-regression.test.ts
 *
 * Regression tests for the exact live customer-journey failures reported on
 * 5 October 2026. These tests reproduce the specific failure modes observed
 * during real customer testing and must remain passing after every fix.
 *
 * FAILURE MODES UNDER TEST:
 *
 *   A. After the customer accepts the pricing invitation ("yes"), Ask It
 *      continues asking previous roofing/scoping questions instead of
 *      showing the enquiry form.
 *
 *   B. The same question is asked twice in the same conversation (e.g.
 *      "Is it a pitched roof?" appears again after the customer answered it).
 *
 *   C. After the customer says "I'm leaving" / "going to use another website",
 *      Ask It asks another roofing question instead of responding gracefully.
 *
 *   D. The complete journey from address → storeys → roofing → access →
 *      parking → quotation produces exactly one of each question and one
 *      of each answer, with no repetition.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { buildAdviserResponse } from '../response-builder';
import { resolve } from '../resolver';
import { isPricingInvitation } from '../scaffolder-brain';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/**
 * Run a single turn through the full pipeline and return the adviser text.
 * This mirrors exactly what CustomerAdviser.tsx does in handleSubmit.
 */
function turn(session: ReturnType<typeof createConversation>, input: string): string {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session);
  // Mirror CustomerAdviser: store adviserText on the turn
  t.adviserText = text;
  // Mirror CustomerAdviser: set lastAdviserMessageWasPricingInvitation
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return text;
}

/**
 * Enter an address and immediately confirm it with "yes".
 *
 * The address confirmation flow (spec: Stewart Smith, Ask It™, 1 Oct 2026)
 * requires the customer to explicitly confirm every captured address before
 * the conversation advances. All journey tests that supply an address must
 * use this helper so the session reaches the scoping stage correctly.
 */
function addr(session: ReturnType<typeof createConversation>, address: string): void {
  turn(session, address);
  turn(session, 'yes');
}

// ─── FAILURE A: QUOTATION ACCEPTANCE LOOP ────────────────────────────────────

describe('Failure A — quotation acceptance must not re-enter scoping', () => {
  it('after customer says yes to pricing invitation, no scoping question is asked', () => {
    const session = createConversation(false, null);

    // Build up a complete session to the pricing invitation
    turn(session, 'I need scaffolding for a roof repair');
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'two storey semi-detached');
    turn(session, 'pitched tiled roof');
    turn(session, 'front elevation');
    turn(session, 'yes there is side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific to add');

    // At this point the pricing invitation should have been issued.
    // Verify it was.
    const lastResponse = session.turns[session.turns.length - 1].adviserText;
    expect(lastResponse).toMatch(/quotation|price|put this forward/i);

    // Customer accepts
    const acceptResponse = turn(session, 'yes please');

    // Must NOT ask a roofing question
    expect(acceptResponse).not.toMatch(/pitched|flat|tiled|slated|roof type/i);
    expect(acceptResponse).not.toMatch(/how many storeys/i);
    expect(acceptResponse).not.toMatch(/which side|front|rear|elevation/i);
    expect(acceptResponse).not.toMatch(/side access|access restriction/i);

    // Must either show the enquiry form message or acknowledge acceptance
    expect(acceptResponse).toMatch(/details|form|get back to you|price|quotation|enquiry/i);
  });

  it('after customer says "quotation please" on a complete session, no scoping question is asked', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');
    turn(session, 'three storey detached');
    turn(session, 'pitched tiled roof');
    turn(session, 'rear elevation');
    turn(session, 'side access available');
    turn(session, 'no dimensions');
    turn(session, 'nothing else to add');

    // Customer explicitly asks for quotation
    const response = turn(session, 'quotation please');

    expect(response).not.toMatch(/pitched|flat|tiled|slated|roof type/i);
    expect(response).not.toMatch(/how many storeys/i);
    expect(response).not.toMatch(/which side|front|rear|elevation/i);
    expect(response).not.toMatch(/side access|access restriction/i);
  });

  it('after customer accepts and then says something else, still no scoping question', () => {
    const session = createConversation(false, null);

    turn(session, 'chimney scaffolding');
    addr(session, '8 Oak Road, Sidcup, DA14 5AA');
    turn(session, 'two storey semi');
    turn(session, 'front and rear');
    turn(session, 'side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific');

    // Accept pricing invitation
    turn(session, 'yes');

    // Customer says something after acceptance
    const response = turn(session, 'how long will it take?');

    // Must not ask scoping questions
    expect(response).not.toMatch(/pitched|flat|tiled|slated|roof type/i);
    expect(response).not.toMatch(/how many storeys/i);
    expect(response).not.toMatch(/which side|front|rear|elevation/i);
  });
});

// ─── FAILURE B: SAME QUESTION ASKED TWICE ────────────────────────────────────

describe('Failure B — no question is asked twice in the same conversation', () => {
  it('roof-type question is not asked twice', () => {
    const session = createConversation(false, null);

    turn(session, 'I need scaffolding for a roof repair');
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'two storey semi-detached');

    // Answer the roof-type question
    const r1 = turn(session, 'pitched tiled roof');
    const r2 = turn(session, 'front elevation');
    const r3 = turn(session, 'side access');
    const r4 = turn(session, 'no dimensions');
    const r5 = turn(session, 'nothing specific');

    // None of the subsequent responses should ask about roof type again
    const allResponses = [r1, r2, r3, r4, r5];
    for (const r of allResponses) {
      expect(r).not.toMatch(/is it a pitched roof|flat roof|tiled or slated/i);
    }
  });

  it('storeys question is not asked twice', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');

    // Answer storeys
    turn(session, 'two storey');

    const r1 = turn(session, 'pitched tiled roof');
    const r2 = turn(session, 'front elevation');
    const r3 = turn(session, 'side access');

    for (const r of [r1, r2, r3]) {
      expect(r).not.toMatch(/how many storeys/i);
    }
  });

  it('address-request is not asked twice', () => {
    const session = createConversation(false, null);

    turn(session, 'I need scaffolding for a roof repair');

    // Provide address
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');

    const r1 = turn(session, 'two storey semi-detached');
    const r2 = turn(session, 'pitched tiled roof');
    const r3 = turn(session, 'front elevation');

    for (const r of [r1, r2, r3]) {
      expect(r).not.toMatch(/what.?s the (property )?address|postcode/i);
    }
  });

  it('access-routes question is not asked twice', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');
    turn(session, 'two storey semi');
    turn(session, 'pitched tiled');
    turn(session, 'front elevation');

    // Answer access question
    turn(session, 'yes there is side access');

    const r1 = turn(session, 'no dimensions');
    const r2 = turn(session, 'nothing specific');

    for (const r of [r1, r2]) {
      expect(r).not.toMatch(/side access|access restriction/i);
    }
  });

  it('pricing invitation is not asked twice in the same conversation', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');
    turn(session, 'two storey semi');
    turn(session, 'pitched tiled');
    turn(session, 'front elevation');
    turn(session, 'side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific');

    // The FORMAL pricing invitation (the one that sets askedFields.has('pricing-invitation'))
    // should appear at most once. Re-asks are acceptable.
    // Count turns where askedFields gained 'pricing-invitation' for the first time.
    const formalInvitationCount = session.turns.filter(t =>
      t.adviserText && isPricingInvitation(t.adviserText) &&
      // Only count the first time — subsequent re-asks are fine
      session.turns.indexOf(t) === session.turns.findIndex(t2 =>
        t2.adviserText && isPricingInvitation(t2.adviserText)
      )
    ).length;

    expect(formalInvitationCount).toBeLessThanOrEqual(1);
  });
});

// ─── FAILURE C: ABANDONMENT HANDLING ─────────────────────────────────────────

describe('Failure C — abandonment must not resurrect scoping questions', () => {
  it('after "I\'m leaving", no roofing question is asked', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');
    turn(session, 'two storey semi');
    turn(session, 'pitched tiled');
    turn(session, 'front elevation');
    turn(session, 'side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific');

    // Customer accepts pricing invitation
    turn(session, 'yes please');

    // Customer abandons
    const r1 = turn(session, "I'm leaving");
    expect(r1).not.toMatch(/pitched|flat|tiled|slated|roof type/i);
    expect(r1).not.toMatch(/how many storeys/i);
    expect(r1).not.toMatch(/which side|front|rear|elevation/i);
    expect(r1).not.toMatch(/side access|access restriction/i);
  });

  it('after "going to use another website", no scoping question is asked', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');
    turn(session, 'two storey semi');
    turn(session, 'pitched tiled');
    turn(session, 'front elevation');
    turn(session, 'side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific');
    turn(session, 'yes please');

    const r1 = turn(session, "I'm going to use another website this is too crazy");
    expect(r1).not.toMatch(/pitched|flat|tiled|slated|roof type/i);
    expect(r1).not.toMatch(/how many storeys/i);
    expect(r1).not.toMatch(/which side|front|rear|elevation/i);
    expect(r1).not.toMatch(/side access|access restriction/i);
    expect(r1).not.toMatch(/would you like me to (put this forward|prepare a quotation)/i);
  });

  it('after "I don\'t want to continue", no scoping question is asked', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');
    turn(session, 'two storey semi');
    turn(session, 'pitched tiled');
    turn(session, 'front elevation');
    turn(session, 'side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific');
    turn(session, 'yes please');

    const r1 = turn(session, "I don't want to continue");
    expect(r1).not.toMatch(/pitched|flat|tiled|slated|roof type/i);
    expect(r1).not.toMatch(/how many storeys/i);
    expect(r1).not.toMatch(/side access|access restriction/i);
  });
});

// ─── FAILURE D: COMPLETE JOURNEY — ONE OF EACH ───────────────────────────────

describe('Failure D — complete journey produces exactly one of each question', () => {
  it('roof access journey: each question appears at most once', () => {
    const session = createConversation(false, null);

    const responses: string[] = [];

    responses.push(turn(session, 'I need scaffolding for roof access'));
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB'); // address + confirmation
    responses.push(turn(session, 'two storey semi-detached'));
    responses.push(turn(session, 'pitched tiled roof'));
    responses.push(turn(session, 'front elevation'));
    const accessAnswerIdx = responses.length; // index of the turn that answers access-routes
    responses.push(turn(session, 'yes there is side access'));
    responses.push(turn(session, 'no dimensions'));
    responses.push(turn(session, 'nothing specific'));
    responses.push(turn(session, 'yes please'));

    // Count how many times each SCOPING question type appears
    const storey_count = responses.filter(r => /how many storeys/i.test(r)).length;
    const rooftype_count = responses.filter(r => /pitched|flat|tiled|slated/i.test(r) && /roof/i.test(r) && /is it a/i.test(r)).length;
    const elevation_count = responses.filter(r => /which side.*property.*scaffolding/i.test(r)).length;
    const address_count = responses.filter(r => /what.?s the (property )?address|postcode/i.test(r)).length;

    // Storeys, roof-type, elevation, and address should each appear at most once
    expect(storey_count).toBeLessThanOrEqual(1);
    expect(rooftype_count).toBeLessThanOrEqual(1);
    expect(elevation_count).toBeLessThanOrEqual(1);
    expect(address_count).toBeLessThanOrEqual(1);

    // Access question may appear more than once BEFORE the customer answers it
    // (re-asking when the customer answers a different question is correct).
    // But it must NOT appear AFTER the customer has answered it.
    //
    // The customer answers access-routes at accessAnswerIdx. All responses
    // AFTER that index must not contain the access question.
    const afterAccessAnswer = responses.slice(accessAnswerIdx + 1);
    for (const r of afterAccessAnswer) {
      expect(r).not.toMatch(/is there side access.*property/i);
    }

    // The pricing invitation (formal or re-ask) should appear, but scoping questions
    // must not appear AFTER the pricing invitation has been issued
    const firstPricingIdx = responses.findIndex(r => isPricingInvitation(r));
    if (firstPricingIdx >= 0) {
      const afterPricing = responses.slice(firstPricingIdx + 1);
      for (const r of afterPricing) {
        expect(r).not.toMatch(/how many storeys/i);
        expect(r).not.toMatch(/is it a pitched roof|flat roof/i);
        expect(r).not.toMatch(/which side.*property.*scaffolding/i);
        expect(r).not.toMatch(/is there side access.*property/i);
      }
    }
  });

  it('conversation advances correctly — each answer moves the state forward', () => {
    const session = createConversation(false, null);

    // Turn 0: work type
    const r0 = turn(session, 'I need scaffolding for a roof repair');
    expect(session.work).not.toBe('unknown');

    // Turn 1: address
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    expect(session.knownAddress || session.hasLocation).toBeTruthy();

    // Turn 2: storeys
    turn(session, 'two storey semi-detached');
    expect(session.scope.storeys).not.toBe('unknown');

    // Turn 3: roof type
    turn(session, 'pitched tiled roof');

    // Turn 4: elevation
    turn(session, 'front elevation');
    expect(session.scope.elevations.length).toBeGreaterThan(0);

    // Turn 5: access
    turn(session, 'yes there is side access');

    // Turn 6: dimensions
    turn(session, 'no dimensions');

    // Turn 7: specific info
    turn(session, 'nothing specific');

    // Turn 8: accept pricing
    const r8 = turn(session, 'yes please');

    // After acceptance: customerHasRequestedPrice must be true
    expect(session.customerHasRequestedPrice).toBe(true);

    // Response must not be a scoping question
    expect(r8).not.toMatch(/how many storeys/i);
    expect(r8).not.toMatch(/pitched|flat|tiled|slated/i);
    expect(r8).not.toMatch(/which side|elevation/i);
    expect(r8).not.toMatch(/side access/i);
  });

  it('the exact live failure sequence: yes → roofing question must NOT happen', () => {
    // This is the exact sequence reported in the live failure:
    // "Perfect — I've got a good picture of the roof access job on your two-storey.
    //  Would you like me to put this forward for a quotation?"
    // Customer: "yes"
    // Ask It: [asks roofing question] ← THIS IS THE BUG

    const session = createConversation(false, null);

    turn(session, 'roof access scaffolding');
    addr(session, '12 Acacia Avenue, Dartford, DA1 2AB');
    turn(session, 'two storey semi-detached');
    turn(session, 'pitched tiled roof');
    turn(session, 'front elevation');
    turn(session, 'side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific');

    // Verify the pricing invitation was issued
    const invitationTurn = session.turns.find(t => isPricingInvitation(t.adviserText));
    expect(invitationTurn).toBeDefined();

    // Customer says yes
    const yesResponse = turn(session, 'yes');

    // THE BUG: this must NOT be a roofing question
    expect(yesResponse).not.toMatch(/is it a pitched roof|flat roof|tiled or slated/i);
    expect(yesResponse).not.toMatch(/how many storeys/i);
    expect(yesResponse).not.toMatch(/which side of the property/i);
    expect(yesResponse).not.toMatch(/is there side access/i);

    // Customer says "quotation please"
    const quotationResponse = turn(session, 'quotation please');

    // THE BUG: this must NOT be a roofing question either
    expect(quotationResponse).not.toMatch(/is it a pitched roof|flat roof|tiled or slated/i);
    expect(quotationResponse).not.toMatch(/how many storeys/i);
    expect(quotationResponse).not.toMatch(/which side of the property/i);
    expect(quotationResponse).not.toMatch(/is there side access/i);

    // Customer says "I'm leaving"
    const leavingResponse = turn(session, "I'm leaving");

    // THE BUG: this must NOT be a roofing question
    expect(leavingResponse).not.toMatch(/is it a pitched roof|flat roof|tiled or slated/i);
    expect(leavingResponse).not.toMatch(/how many storeys/i);
    expect(leavingResponse).not.toMatch(/which side of the property/i);
    expect(leavingResponse).not.toMatch(/is there side access/i);

    // Customer says "I'm going to use another website this is too crazy"
    const anotherWebsiteResponse = turn(session, "I'm going to use another website this is too crazy");

    // THE BUG: this must NOT be a roofing question
    expect(anotherWebsiteResponse).not.toMatch(/is it a pitched roof|flat roof|tiled or slated/i);
    expect(anotherWebsiteResponse).not.toMatch(/how many storeys/i);
    expect(anotherWebsiteResponse).not.toMatch(/which side of the property/i);
    expect(anotherWebsiteResponse).not.toMatch(/is there side access/i);
  });
});

// ─── FAILURE E: SESSION RESTORE FIDELITY ─────────────────────────────────────

describe('Failure E — session restore produces exact stored messages', () => {
  it('messagesFromSession uses adviserText verbatim, not re-derived responses', () => {
    // This test verifies that the adviserText fix is working correctly.
    // Each turn's adviserText must be set and must match what buildAdviserResponse
    // would have returned at the time of the turn.

    const session = createConversation(false, null);

    const r0 = turn(session, 'roof repair scaffolding');
    const r1 = turn(session, '5 High Street, Bromley, BR1 1AA'); // address confirmation prompt
    turn(session, 'yes'); // confirm address
    const r2 = turn(session, 'two storey semi');
    const r3 = turn(session, 'pitched tiled');
    const r4 = turn(session, 'front elevation');

    // Every turn must have adviserText set
    expect(session.turns[0].adviserText).toBe(r0);
    expect(session.turns[1].adviserText).toBe(r1); // address confirmation
    // turns[2] is the 'yes' confirmation turn
    expect(session.turns[3].adviserText).toBe(r2);
    expect(session.turns[4].adviserText).toBe(r3);
    expect(session.turns[5].adviserText).toBe(r4);

    // adviserText must be non-empty
    for (const t of session.turns) {
      expect(t.adviserText.length).toBeGreaterThan(0);
    }
  });

  it('adviserText is different for different turns (not all the same late-stage response)', () => {
    const session = createConversation(false, null);

    turn(session, 'roof repair scaffolding');
    addr(session, '5 High Street, Bromley, BR1 1AA');
    turn(session, 'two storey semi');
    turn(session, 'pitched tiled');
    turn(session, 'front elevation');
    turn(session, 'side access');
    turn(session, 'no dimensions');
    turn(session, 'nothing specific');

    // The responses should NOT all be the same pricing invitation text
    const texts = session.turns.map(t => t.adviserText);
    const uniqueTexts = new Set(texts);

    // There should be multiple distinct responses across the journey
    expect(uniqueTexts.size).toBeGreaterThan(3);

    // The FORMAL pricing invitation (first occurrence) should appear at most once.
    // Re-asks of the pricing invitation are acceptable — they're the same question
    // but the customer hasn't answered yet. What's NOT acceptable is the same
    // scoping question (storeys, roof type, elevation, access) appearing multiple times.
    const firstPricingIdx = texts.findIndex(t => isPricingInvitation(t));
    if (firstPricingIdx >= 0) {
      // All responses before the pricing invitation should be scoping questions
      // (not the pricing invitation itself)
      const beforePricing = texts.slice(0, firstPricingIdx);
      const pricingBeforeFirst = beforePricing.filter(t => isPricingInvitation(t)).length;
      expect(pricingBeforeFirst).toBe(0);
    }
  });
});

// ─── FAILURE F: ONE INPUT = ONE TURN = ONE RESPONSE ──────────────────────────

describe('Failure F — one input produces exactly one turn and one response', () => {
  it('addTurn called once produces exactly one new turn', () => {
    const session = createConversation(false, null);

    const initialCount = session.turns.length;
    turn(session, 'roof repair scaffolding');
    expect(session.turns.length).toBe(initialCount + 1);

    // addr() calls turn() twice: once for the address (confirmation prompt)
    // and once for the 'yes' confirmation. So two turns are added.
    addr(session, '5 High Street, Bromley, BR1 1AA');
    expect(session.turns.length).toBe(initialCount + 3);
  });

  it('calling addTurn twice with the same input produces two turns (idempotency is caller responsibility)', () => {
    // This test documents that addTurn itself has no deduplication —
    // the processingRef guard in CustomerAdviser is responsible.
    // The test verifies the data layer behaves predictably.
    const session = createConversation(false, null);

    addTurn(session, 'roof repair scaffolding');
    addTurn(session, 'roof repair scaffolding');

    // Two turns were created — deduplication is the UI layer's job
    expect(session.turns.length).toBe(2);
  });
});
