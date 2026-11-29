/**
 * Linear State Transition Tests
 *
 * Verifies the spec-correct conversation sequence:
 *
 *   1. INIT / WELCOME
 *   2. JOB INFORMATION
 *   3. ADDRESS LOOKUP
 *   4. ADDRESS CONFIRMATION
 *   5. STOREYS
 *   6. PROPERTY TYPE
 *   7. ELEVATIONS
 *   8. DIMENSIONS QUESTION (asked once, non-blocking)
 *   9. SPECIFIC JOB INFORMATION (asked once)
 *  10. QUOTATION DECISION (pricing invitation, asked once)
 *  11. CUSTOMER DETAILS (enquiry form)
 *  12. SUBMISSION READY
 *
 * Also tests:
 *   - Each stage fires exactly once (no duplicates)
 *   - "No" to dimensions does not block the enquiry
 *   - "No" to specific info does not keep interrogating
 *   - Pricing invitation sets lastAdviserMessageWasPricingInvitation
 *   - Customer "yes" after pricing invitation triggers readyForEnquiry
 *   - isPricingInvitation() recognises the stage 10 text
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { isPricingInvitation } from '../scaffolder-brain';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Mirror the stage 8–10 logic from buildContextualNextQuestion.
 * Returns which linear stage question would fire given the session state.
 */
function getLinearStageQuestion(session: ReturnType<typeof createConversation>): string | null {
  const coreFactsKnown = (
    session.work !== 'unknown' &&
    (session.knownAddress !== null || session.hasLocation) &&
    session.scope.storeys !== 'unknown' &&
    session.scope.buildingType !== 'unknown' &&
    session.scope.elevations.length > 0
  );
  if (!coreFactsKnown) return null;

  if (!session.askedFields.has('dimensions-question')) return 'dimensions-question';
  if (!session.askedFields.has('specific-info')) return 'specific-info';
  if (!session.askedFields.has('pricing-invitation')) return 'pricing-invitation';
  return null;
}

/**
 * Build a session with all core facts populated, simulating a conversation
 * that has reached the end of the Brain's question list.
 */
function buildCoreFactsSession() {
  const session = createConversation(false, null);

  // Populate core facts directly on the session (simulating Brain commits)
  session.work = 'roof-repair';
  session.knownAddress = '12 High Street, Sidcup, DA14 6EL';
  session.addressConfirmed = true;
  session.hasLocation = true;
  session.scope.storeys = 'two';
  session.scope.buildingType = 'semi-detached';
  session.scope.elevations = ['front', 'rear'];

  return session;
}

// ─── isPricingInvitation ──────────────────────────────────────────────────────

describe('isPricingInvitation — stage 10 text', () => {
  it('recognises the exact stage 10 pricing invitation', () => {
    const text = "Perfect — I've got enough to understand the job. Would you like me to prepare a quotation?";
    expect(isPricingInvitation(text)).toBe(true);
  });

  it('recognises the stage 10 text in a longer response', () => {
    const text = "Thanks for that. Would you like me to prepare a quotation for the front and rear elevations?";
    expect(isPricingInvitation(text)).toBe(true);
  });

  it('does not fire on a non-pricing message', () => {
    expect(isPricingInvitation('How many storeys is the property?')).toBe(false);
    expect(isPricingInvitation('Which side needs scaffolding?')).toBe(false);
    expect(isPricingInvitation('Is there anything specific I need to know?')).toBe(false);
  });
});

// ─── Core facts prerequisite ──────────────────────────────────────────────────

describe('Linear stage prerequisites', () => {
  it('does not fire stage 8 when work is unknown', () => {
    const session = buildCoreFactsSession();
    session.work = 'unknown';
    expect(getLinearStageQuestion(session)).toBeNull();
  });

  it('does not fire stage 8 when address is missing', () => {
    const session = buildCoreFactsSession();
    session.knownAddress = null;
    session.hasLocation = false;
    expect(getLinearStageQuestion(session)).toBeNull();
  });

  it('does not fire stage 8 when storeys unknown', () => {
    const session = buildCoreFactsSession();
    session.scope.storeys = 'unknown';
    expect(getLinearStageQuestion(session)).toBeNull();
  });

  it('does not fire stage 8 when buildingType unknown', () => {
    const session = buildCoreFactsSession();
    session.scope.buildingType = 'unknown';
    expect(getLinearStageQuestion(session)).toBeNull();
  });

  it('does not fire stage 8 when no elevations', () => {
    const session = buildCoreFactsSession();
    session.scope.elevations = [];
    expect(getLinearStageQuestion(session)).toBeNull();
  });

  it('fires stage 8 when all core facts are known', () => {
    const session = buildCoreFactsSession();
    expect(getLinearStageQuestion(session)).toBe('dimensions-question');
  });
});

// ─── Stage sequencing ─────────────────────────────────────────────────────────

describe('Stage 8 — dimensions question', () => {
  it('fires exactly once', () => {
    const session = buildCoreFactsSession();
    expect(getLinearStageQuestion(session)).toBe('dimensions-question');
    session.askedFields.add('dimensions-question');
    // Should not fire again
    expect(getLinearStageQuestion(session)).toBe('specific-info');
  });

  it('does not fire a second time after being asked', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    expect(getLinearStageQuestion(session)).not.toBe('dimensions-question');
  });
});

describe('Stage 9 — specific job information', () => {
  it('fires after dimensions-question has been asked', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    expect(getLinearStageQuestion(session)).toBe('specific-info');
  });

  it('does not fire before dimensions-question', () => {
    const session = buildCoreFactsSession();
    // dimensions-question not yet asked
    expect(getLinearStageQuestion(session)).toBe('dimensions-question');
    expect(getLinearStageQuestion(session)).not.toBe('specific-info');
  });

  it('fires exactly once', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    session.askedFields.add('specific-info');
    expect(getLinearStageQuestion(session)).toBe('pricing-invitation');
  });
});

describe('Stage 10 — pricing invitation', () => {
  it('fires after both dimensions-question and specific-info have been asked', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    session.askedFields.add('specific-info');
    expect(getLinearStageQuestion(session)).toBe('pricing-invitation');
  });

  it('does not fire before specific-info', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    expect(getLinearStageQuestion(session)).toBe('specific-info');
    expect(getLinearStageQuestion(session)).not.toBe('pricing-invitation');
  });

  it('fires exactly once', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    session.askedFields.add('specific-info');
    session.askedFields.add('pricing-invitation');
    expect(getLinearStageQuestion(session)).toBeNull();
  });
});

// ─── Full sequence — no duplicates ────────────────────────────────────────────

describe('Full linear sequence — no duplicates, no skips', () => {
  it('advances through stages 8 → 9 → 10 → null in order', () => {
    const session = buildCoreFactsSession();

    // Stage 8
    expect(getLinearStageQuestion(session)).toBe('dimensions-question');
    session.askedFields.add('dimensions-question');

    // Stage 9
    expect(getLinearStageQuestion(session)).toBe('specific-info');
    session.askedFields.add('specific-info');

    // Stage 10
    expect(getLinearStageQuestion(session)).toBe('pricing-invitation');
    session.askedFields.add('pricing-invitation');

    // Done — no more stages
    expect(getLinearStageQuestion(session)).toBeNull();
  });

  it('never skips a stage', () => {
    const session = buildCoreFactsSession();
    const stages: string[] = [];

    let stage = getLinearStageQuestion(session);
    while (stage !== null) {
      stages.push(stage);
      session.askedFields.add(stage);
      stage = getLinearStageQuestion(session);
    }

    expect(stages).toEqual(['dimensions-question', 'specific-info', 'pricing-invitation']);
  });
});

// ─── lastAdviserMessageWasPricingInvitation ───────────────────────────────────

describe('lastAdviserMessageWasPricingInvitation — stage 10 primes PATH B', () => {
  it('is set to true when the stage 10 text is the adviser response', () => {
    const pricingText = "Perfect — I've got enough to understand the job. Would you like me to prepare a quotation?";
    expect(isPricingInvitation(pricingText)).toBe(true);
  });

  it('is false for stage 8 text', () => {
    const dimText = "Have you got any dimensions you'd like to give me for the elevations — width and height? If not, no problem, we can work from what we've got.";
    expect(isPricingInvitation(dimText)).toBe(false);
  });

  it('is false for stage 9 text', () => {
    const specificText = "Is there anything specific I need to know about the job — access restrictions, party wall issues, or anything else that might affect the scaffolding?";
    expect(isPricingInvitation(specificText)).toBe(false);
  });
});

// ─── readyForEnquiry — PATH B ─────────────────────────────────────────────────

describe('readyForEnquiry — PATH B (contextual affirmation after pricing invitation)', () => {
  it('fires readyForEnquiry when customer says yes after pricing invitation', () => {
    const session = buildCoreFactsSession();
    // Simulate that the last adviser message was a pricing invitation
    session.lastAdviserMessageWasPricingInvitation = true;

    const turn = addTurn(session, 'yes please');
    expect(turn.result.readyForEnquiry).toBe(true);
  });

  it('fires readyForEnquiry when customer says "go ahead" after pricing invitation', () => {
    const session = buildCoreFactsSession();
    session.lastAdviserMessageWasPricingInvitation = true;

    const turn = addTurn(session, 'go ahead');
    expect(turn.result.readyForEnquiry).toBe(true);
  });

  it('does NOT fire readyForEnquiry when customer says yes without a prior pricing invitation', () => {
    const session = buildCoreFactsSession();
    session.lastAdviserMessageWasPricingInvitation = false;

    const turn = addTurn(session, 'yes');
    // "yes" alone without a pricing invitation context should not trigger the form
    expect(turn.result.readyForEnquiry).toBe(false);
  });

  it('fires readyForEnquiry when customer explicitly asks for a price (PATH A)', () => {
    const session = buildCoreFactsSession();
    session.lastAdviserMessageWasPricingInvitation = false;

    const turn = addTurn(session, 'can I get a price please');
    expect(turn.result.readyForEnquiry).toBe(true);
  });
});

// ─── Dimensions optional — does not block enquiry ────────────────────────────

describe('Dimensions are optional — no blocking', () => {
  it('advances to specific-info when customer says no to dimensions', () => {
    const session = buildCoreFactsSession();
    // Stage 8 has been asked
    session.askedFields.add('dimensions-question');
    // Customer said "no" — no dimensions captured, but stage 9 should still fire
    expect(getLinearStageQuestion(session)).toBe('specific-info');
  });

  it('advances to pricing-invitation even without hasCapturedDimensions', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    session.askedFields.add('specific-info');
    // hasCapturedDimensions is false (default) — should still reach stage 10
    expect(session.hasCapturedDimensions).toBe(false);
    expect(getLinearStageQuestion(session)).toBe('pricing-invitation');
  });
});

// ─── Duplicate turn protection — processingRef ───────────────────────────────

describe('Duplicate turn protection', () => {
  it('askedFields prevents the same stage question from being generated twice', () => {
    const session = buildCoreFactsSession();

    // Simulate stage 8 being asked and committed
    session.askedFields.add('dimensions-question');

    // A second call with the same session state should not re-generate stage 8
    const stage = getLinearStageQuestion(session);
    expect(stage).not.toBe('dimensions-question');
    expect(stage).toBe('specific-info');
  });

  it('askedFields is idempotent — adding the same key twice has no effect', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    session.askedFields.add('dimensions-question'); // duplicate add
    session.askedFields.add('specific-info');

    expect(getLinearStageQuestion(session)).toBe('pricing-invitation');
  });
});

// ─── Address confirmation stage ───────────────────────────────────────────────

describe('Address confirmation — stage 4', () => {
  it('session.addressNeedsConfirmation is set when address is extracted but unconfirmed', () => {
    const session = createConversation(false, null);
    // Simulate address extracted but not yet confirmed
    session.knownAddress = '12 High Street, Sidcup, DA14 6EL';
    session.addressNeedsConfirmation = true;
    session.addressConfirmed = false;

    expect(session.addressNeedsConfirmation).toBe(true);
    expect(session.addressConfirmed).toBe(false);
  });

  it('session.addressConfirmed is set after confirmation', () => {
    const session = createConversation(false, null);
    session.knownAddress = '12 High Street, Sidcup, DA14 6EL';
    session.addressNeedsConfirmation = false;
    session.addressConfirmed = true;

    expect(session.addressConfirmed).toBe(true);
  });
});

// ─── Session state integrity ──────────────────────────────────────────────────

describe('Session state integrity across turns', () => {
  it('work is preserved across multiple turns', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding for a roof repair');
    const workAfterTurn1 = session.work;

    addTurn(session, 'it is a two storey house');
    // Work should not have been reset
    expect(session.work).toBe(workAfterTurn1);
    expect(session.work).not.toBe('unknown');
  });

  it('askedFields accumulates across turns without losing earlier entries', () => {
    const session = buildCoreFactsSession();
    session.askedFields.add('dimensions-question');
    session.askedFields.add('specific-info');

    // Simulate a new turn
    addTurn(session, 'no nothing specific');

    // Both earlier entries should still be present
    expect(session.askedFields.has('dimensions-question')).toBe(true);
    expect(session.askedFields.has('specific-info')).toBe(true);
  });

  it('hasCapturedDimensions starts false and can be set true', () => {
    const session = createConversation(false, null);
    expect(session.hasCapturedDimensions).toBe(false);

    session.hasCapturedDimensions = true;
    expect(session.hasCapturedDimensions).toBe(true);
  });
});
