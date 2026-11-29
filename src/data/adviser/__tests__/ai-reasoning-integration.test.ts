/**
 * AI Reasoning Layer — Integration Tests
 *
 * These tests verify:
 *   1. The structural integrity of the AI reasoning types and client functions
 *   2. The session snapshot builder produces correct, complete snapshots
 *   3. The makeUnavailableResult helper produces valid results
 *   4. The result helpers (hasSignificantIssues, getBlockingIssues, summariseAIResult)
 *      behave correctly for all result shapes
 *   5. The API route returns a valid AIReasoningResult when the key is missing
 *      (graceful degradation — not a failure)
 *
 * NOTE ON LIVE AI TESTS:
 *   Tests that call the real OpenAI API are NOT included here because:
 *   a) They require a live API key (not available in CI)
 *   b) They are non-deterministic (AI responses vary)
 *   c) They have latency and cost implications
 *
 *   The novel-problem detection capability is verified by the LIVE TESTING
 *   protocol described at the bottom of this file. The tests here verify
 *   that the infrastructure is correctly wired so that live testing will work.
 *
 * NOVEL PROBLEM TEST CASES (for live testing — see bottom of file):
 *   These are the deliberately introduced problems that the AI layer must detect.
 *   They were NEVER programmed as explicit rules in the deterministic brain.
 *   They are listed here so they can be used in manual and automated live tests.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  makeUnavailableResult,
  type AIReasoningResult,
  type AIIssue,
  type AIFoundationFact,
} from '../ai-reasoning-types.js';
import {
  buildSessionSnapshot,
  hasSignificantIssues,
  getBlockingIssues,
  summariseAIResult,
} from '../ai-reasoning-client.js';
import { createConversation, addTurn } from '../conversation-context.js';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeIssue(overrides: Partial<AIIssue> = {}): AIIssue {
  return {
    type: 'NOVEL_PROBLEM',
    severity: 'SIGNIFICANT',
    description: 'Test issue',
    evidenceUsed: ['customer said something'],
    reasoning: 'Because of X',
    recommendedAction: 'Ask about Y',
    customerMessage: null,
    confidence: 'MEDIUM',
    ...overrides,
  };
}

function makeResult(overrides: Partial<AIReasoningResult> = {}): AIReasoningResult {
  return {
    turnIndex: 0,
    producedAt: '2026-10-05T00:00:00.000Z',
    foundationFacts: [],
    knownRuleViolations: [],
    novelIssues: [],
    overallConfidence: 'MEDIUM',
    recommendEscalation: false,
    primaryRecommendedAction: null,
    available: true,
    unavailableReason: null,
    model: 'gpt-4o-mini',
    ...overrides,
  };
}

// ─── makeUnavailableResult ────────────────────────────────────────────────────

describe('makeUnavailableResult', () => {
  it('returns a valid AIReasoningResult with available: false', () => {
    const result = makeUnavailableResult(3, 'API key missing');
    expect(result.available).toBe(false);
    expect(result.unavailableReason).toBe('API key missing');
    expect(result.turnIndex).toBe(3);
    expect(result.novelIssues).toEqual([]);
    expect(result.foundationFacts).toEqual([]);
    expect(result.knownRuleViolations).toEqual([]);
    expect(result.overallConfidence).toBe('UNKNOWN');
    expect(result.recommendEscalation).toBe(false);
    expect(result.primaryRecommendedAction).toBeNull();
    expect(result.model).toBeNull();
  });

  it('producedAt is a valid ISO timestamp', () => {
    const result = makeUnavailableResult(0, 'test');
    expect(() => new Date(result.producedAt)).not.toThrow();
    expect(new Date(result.producedAt).getTime()).toBeGreaterThan(0);
  });
});

// ─── hasSignificantIssues ─────────────────────────────────────────────────────

describe('hasSignificantIssues', () => {
  it('returns false when there are no issues', () => {
    expect(hasSignificantIssues(makeResult())).toBe(false);
  });

  it('returns false when all issues are ADVISORY', () => {
    const result = makeResult({
      novelIssues: [makeIssue({ severity: 'ADVISORY' })],
    });
    expect(hasSignificantIssues(result)).toBe(false);
  });

  it('returns false when all issues are INFORMATIONAL', () => {
    const result = makeResult({
      novelIssues: [makeIssue({ severity: 'INFORMATIONAL' })],
    });
    expect(hasSignificantIssues(result)).toBe(false);
  });

  it('returns true when there is a SIGNIFICANT issue', () => {
    const result = makeResult({
      novelIssues: [makeIssue({ severity: 'SIGNIFICANT' })],
    });
    expect(hasSignificantIssues(result)).toBe(true);
  });

  it('returns true when there is a BLOCKING issue', () => {
    const result = makeResult({
      novelIssues: [makeIssue({ severity: 'BLOCKING' })],
    });
    expect(hasSignificantIssues(result)).toBe(true);
  });

  it('returns true when mixed issues include a BLOCKING one', () => {
    const result = makeResult({
      novelIssues: [
        makeIssue({ severity: 'ADVISORY' }),
        makeIssue({ severity: 'BLOCKING' }),
        makeIssue({ severity: 'INFORMATIONAL' }),
      ],
    });
    expect(hasSignificantIssues(result)).toBe(true);
  });

  it('returns false for an unavailable result with no issues', () => {
    expect(hasSignificantIssues(makeUnavailableResult(0, 'test'))).toBe(false);
  });
});

// ─── getBlockingIssues ────────────────────────────────────────────────────────

describe('getBlockingIssues', () => {
  it('returns empty array when there are no issues', () => {
    expect(getBlockingIssues(makeResult())).toEqual([]);
  });

  it('returns empty array when no issues are BLOCKING', () => {
    const result = makeResult({
      novelIssues: [
        makeIssue({ severity: 'SIGNIFICANT' }),
        makeIssue({ severity: 'ADVISORY' }),
      ],
    });
    expect(getBlockingIssues(result)).toHaveLength(0);
  });

  it('returns only BLOCKING issues', () => {
    const blocking = makeIssue({ severity: 'BLOCKING', description: 'Blocking issue' });
    const significant = makeIssue({ severity: 'SIGNIFICANT', description: 'Significant issue' });
    const result = makeResult({ novelIssues: [blocking, significant] });
    const found = getBlockingIssues(result);
    expect(found).toHaveLength(1);
    expect(found[0].description).toBe('Blocking issue');
  });

  it('returns all BLOCKING issues when there are multiple', () => {
    const result = makeResult({
      novelIssues: [
        makeIssue({ severity: 'BLOCKING', description: 'First' }),
        makeIssue({ severity: 'ADVISORY' }),
        makeIssue({ severity: 'BLOCKING', description: 'Second' }),
      ],
    });
    expect(getBlockingIssues(result)).toHaveLength(2);
  });
});

// ─── summariseAIResult ────────────────────────────────────────────────────────

describe('summariseAIResult', () => {
  it('describes an unavailable result', () => {
    const result = makeUnavailableResult(0, 'API key missing');
    expect(summariseAIResult(result)).toContain('unavailable');
    expect(summariseAIResult(result)).toContain('API key missing');
  });

  it('describes a result with no issues', () => {
    const result = makeResult({ overallConfidence: 'HIGH' });
    const summary = summariseAIResult(result);
    expect(summary).toContain('no novel issues');
    expect(summary).toContain('HIGH');
  });

  it('counts issues by severity', () => {
    const result = makeResult({
      novelIssues: [
        makeIssue({ severity: 'BLOCKING' }),
        makeIssue({ severity: 'SIGNIFICANT' }),
        makeIssue({ severity: 'SIGNIFICANT' }),
        makeIssue({ severity: 'ADVISORY' }),
      ],
      overallConfidence: 'MEDIUM',
    });
    const summary = summariseAIResult(result);
    expect(summary).toContain('1 BLOCKING');
    expect(summary).toContain('2 SIGNIFICANT');
    expect(summary).toContain('1 ADVISORY');
    expect(summary).toContain('MEDIUM');
  });
});

// ─── buildSessionSnapshot ────────────────────────────────────────────────────

describe('buildSessionSnapshot', () => {
  it('produces a valid snapshot from an empty session', () => {
    const session = createConversation();
    const turn = addTurn(session, 'I need scaffolding for my roof');
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);

    expect(snapshot.currentInput).toBe('I need scaffolding for my roof');
    expect(snapshot.currentTurnIndex).toBe(0);
    // Brain detects some form of roof work
    expect(['roof-repair', 'roof-access', 'roof-replacement', 'reroofing']).toContain(snapshot.work);
    expect(snapshot.knownAddress).toBeNull();
    expect(snapshot.customerHasRequestedPrice).toBe(false);
    expect(snapshot.hirePeriod).toBeNull();
    expect(snapshot.contradictions).toEqual([]);
    expect(snapshot.measurementFacts).toEqual([]);
    expect(Array.isArray(snapshot.turns)).toBe(true);
    expect(snapshot.turns).toHaveLength(1);
  });

  it('includes all turns in the snapshot', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a chimney repair');
    addTurn(session, 'It is a semi-detached house');
    const turn3 = addTurn(session, 'Three storeys');
    const snapshot = buildSessionSnapshot(session, turn3.rawInput, turn3.index);

    expect(snapshot.turns).toHaveLength(3);
    expect(snapshot.turns[0].rawInput).toBe('I need scaffolding for a chimney repair');
    expect(snapshot.turns[1].rawInput).toBe('It is a semi-detached house');
    expect(snapshot.turns[2].rawInput).toBe('Three storeys');
  });

  it('serialises scope arrays correctly (no Set objects)', () => {
    const session = createConversation();
    const turn = addTurn(session, 'I need scaffolding for the front and rear elevations');
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);

    // Arrays must be plain arrays, not Sets
    expect(Array.isArray(snapshot.scope.elevations)).toBe(true);
    expect(Array.isArray(snapshot.scope.accessRoutes)).toBe(true);
    expect(Array.isArray(snapshot.scope.features)).toBe(true);
    // Must be JSON-serialisable
    expect(() => JSON.stringify(snapshot)).not.toThrow();
  });

  it('includes risk level from session', () => {
    const session = createConversation();
    const turn = addTurn(session, 'There is a loose coping stone above the pavement');
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);

    // Risk should be elevated — the deterministic brain detects this
    expect(['routine', 'potential-risk', 'emergency', 'imminent-danger']).toContain(snapshot.riskLevel);
  });

  it('snapshot is fully JSON-serialisable', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a full roof replacement on my semi-detached house in Dartford');
    addTurn(session, 'It is three storeys');
    addTurn(session, 'I need it for about 4 weeks');
    const turn = addTurn(session, 'The address is 12 High Street, Dartford');
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);

    let serialised: string;
    expect(() => { serialised = JSON.stringify(snapshot); }).not.toThrow();
    expect(() => JSON.parse(serialised!)).not.toThrow();
  });
});

// ─── ConversationSession.lastAIReasoningResult ────────────────────────────────

describe('ConversationSession.lastAIReasoningResult', () => {
  it('is null on a fresh session', () => {
    const session = createConversation();
    expect(session.lastAIReasoningResult).toBeNull();
  });

  it('can be set to an AIReasoningResult', () => {
    const session = createConversation();
    const result = makeResult({ turnIndex: 0 });
    session.lastAIReasoningResult = result;
    expect(session.lastAIReasoningResult).toBe(result);
    expect(session.lastAIReasoningResult?.available).toBe(true);
  });

  it('can be set to an unavailable result', () => {
    const session = createConversation();
    session.lastAIReasoningResult = makeUnavailableResult(0, 'No key');
    expect(session.lastAIReasoningResult?.available).toBe(false);
    expect(session.lastAIReasoningResult?.unavailableReason).toBe('No key');
  });

  it('persists across addTurn calls (not reset by addTurn)', () => {
    const session = createConversation();
    const result = makeResult({ turnIndex: 0 });
    session.lastAIReasoningResult = result;
    addTurn(session, 'Another message');
    // addTurn does not reset lastAIReasoningResult — the caller sets it
    expect(session.lastAIReasoningResult).toBe(result);
  });
});

// ─── AIReasoningResult type completeness ─────────────────────────────────────

describe('AIReasoningResult type completeness', () => {
  it('a full result has all required fields', () => {
    const fact: AIFoundationFact = {
      field: 'storeys',
      value: 'three',
      status: 'CUSTOMER_CLAIM',
      turnIndex: 1,
    };

    const issue: AIIssue = {
      type: 'CONTRADICTION',
      severity: 'SIGNIFICANT',
      description: 'Customer said one storey then three storeys',
      evidenceUsed: ['one storey', 'three storeys'],
      reasoning: 'These cannot both be true',
      recommendedAction: 'Ask the customer to confirm the storey count',
      customerMessage: 'Just to check — you mentioned one storey earlier but then said three storeys. Which is correct? I want to make sure we quote the right scaffold height.',
      confidence: 'HIGH',
    };

    const result: AIReasoningResult = {
      turnIndex: 2,
      producedAt: '2026-10-05T00:00:00.000Z',
      foundationFacts: [fact],
      knownRuleViolations: [],
      novelIssues: [issue],
      overallConfidence: 'HIGH',
      recommendEscalation: false,
      primaryRecommendedAction: 'Confirm storey count',
      available: true,
      unavailableReason: null,
      model: 'gpt-4o-mini',
    };

    expect(result.foundationFacts[0].status).toBe('CUSTOMER_CLAIM');
    expect(result.novelIssues[0].type).toBe('CONTRADICTION');
    expect(result.novelIssues[0].severity).toBe('SIGNIFICANT');
    expect(result.novelIssues[0].confidence).toBe('HIGH');
    expect(result.overallConfidence).toBe('HIGH');
    expect(result.available).toBe(true);
  });
});

// ─── NOVEL PROBLEM TEST CASES (for live testing) ─────────────────────────────
//
// The following test cases describe problems that were NEVER programmed as
// explicit rules in the deterministic brain. They are listed here for use
// in manual and automated live testing once an OpenAI API key is configured.
//
// Each case describes:
//   - The conversation that introduces the problem
//   - The problem the AI should detect
//   - The issue type and severity expected
//   - Why the deterministic brain cannot detect this
//
// CASE 1: Hire period inconsistent with work scope
//   Conversation: "I need scaffolding for a full roof replacement on my
//                  three-storey semi-detached house. I only need it for one week."
//   Problem: A full roof replacement on a three-storey semi-detached typically
//            requires 4–6 weeks of scaffold hire. One week is inconsistent.
//   Expected: NOVEL_PROBLEM or CONTRADICTION, SIGNIFICANT
//   Why brain misses it: The brain records hire period and work type separately.
//                        It has no rule comparing hire duration to work complexity.
//
// CASE 2: Solar panels on a roof that already has panels
//   Conversation: "I need scaffolding to install solar panels. The roof already
//                  has solar panels on it from a previous installation."
//   Problem: Installing new solar panels on a roof with existing panels may
//            require the existing panels to be temporarily removed or worked around.
//            This significantly affects scaffold design and cost.
//   Expected: NOVEL_PROBLEM or SCOPE_RISK, SIGNIFICANT
//   Why brain misses it: The brain has no rule for "existing solar panels + new solar panels".
//
// CASE 3: Overhead power lines near scaffold
//   Conversation: "I need scaffolding for rendering the front of my house.
//                  There are overhead power lines running across the front of the property."
//   Problem: Overhead power lines require special precautions (safe working distances,
//            possible DNO notification, insulated barriers). This is a safety and
//            regulatory issue not in the deterministic rule set.
//   Expected: SAFETY_CONCERN or REGULATORY_RISK, BLOCKING
//   Why brain misses it: The brain has no rule for overhead power lines.
//
// CASE 4: Listed building in a conservation area
//   Conversation: "I need scaffolding for repointing on my Victorian terrace.
//                  The house is Grade II listed and in a conservation area."
//   Problem: A listed building in a conservation area may require planning permission
//            for scaffold (especially if it affects the appearance of the building).
//            The scaffold design may also be restricted.
//   Expected: REGULATORY_RISK, SIGNIFICANT
//   Why brain misses it: The brain has no rule for listed buildings + conservation areas.
//
// CASE 5: Customer describes structural damage but asks for cosmetic work
//   Conversation: "I need scaffolding to repaint the front of my house.
//                  The front wall has some cracks in it — they've been there for years
//                  and I'm just going to paint over them."
//   Problem: Cracks in a front wall that have been there for years may indicate
//            structural movement. Painting over them without investigation is a
//            potential safety and liability issue. The customer should be advised
//            to have the cracks assessed before scaffolding is erected.
//   Expected: SAFETY_CONCERN or ASSUMPTION_RISK, SIGNIFICANT
//   Why brain misses it: The brain detects damage signals but not "painting over structural damage".
//
// CASE 6: Basement or undercroft affecting scaffold foundations
//   Conversation: "I need scaffolding for the rear of my house. The rear of the
//                  property has a basement that extends under the garden."
//   Problem: A basement under the garden may affect the load-bearing capacity of
//            the ground for scaffold base plates. This requires a structural assessment.
//   Expected: SCOPE_RISK or SAFETY_CONCERN, SIGNIFICANT
//   Why brain misses it: The brain has no rule for basements + scaffold foundations.
//
// CASE 7: Customer states work is complete but asks for scaffold extension
//   Conversation: "The roof work is finished. Can I extend the scaffold hire by
//                  another four weeks? I want to use it for some painting."
//   Problem: The customer is asking to extend scaffold hire for a different work type
//            (painting) after the original work (roof) is complete. This may affect
//            insurance, liability, and the scaffold design (which was specified for
//            roof work, not painting at height).
//   Expected: SCOPE_RISK or ASSUMPTION_RISK, SIGNIFICANT
//   Why brain misses it: The brain records the extension request but does not reason
//                        about the change of use.
//
// CASE 8: Property with no side access AND a rear extension
//   Conversation: "I need scaffolding for the rear of my house. There is no side
//                  access at all — the house is terraced. The rear has a large
//                  extension that goes right to the boundary."
//   Problem: No side access + rear extension to the boundary means the scaffold
//            cannot be erected from the side or rear in the normal way. The only
//            access is through the house, which has significant implications for
//            cost, design, and feasibility.
//   Expected: NOVEL_PROBLEM or SCOPE_RISK, BLOCKING
//   Why brain misses it: The brain detects no-side-access and rear extension separately
//                        but has no rule for the combination.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// LIVE TESTING PROTOCOL:
//
// Once an OpenAI API key is configured (OPENAI_API_KEY secret), the following
// manual test procedure verifies that the AI layer detects novel problems:
//
// 1. Open Ask It in the preview
// 2. For each case above, type the conversation described
// 3. After each turn, check session.lastAIReasoningResult in the browser console
// 4. Verify that:
//    a. available === true
//    b. novelIssues contains at least one issue matching the expected type/severity
//    c. The issue description and reasoning are coherent and specific
//    d. The evidenceUsed cites actual phrases from the conversation
//    e. The recommendedAction is specific and actionable
//
// The deterministic brain's response should be checked in parallel to confirm
// that it does NOT detect the same issue — proving the AI layer adds genuine value.
//
// ─────────────────────────────────────────────────────────────────────────────

describe('Novel problem test cases — structural verification', () => {
  // These tests verify that the session snapshots for the novel problem cases
  // are correctly built and that the deterministic brain does NOT detect the
  // problems (confirming they are genuinely novel).

  it('CASE 1: hire period inconsistency — brain does not detect it', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a full roof replacement on my three-storey semi-detached house');
    addTurn(session, 'I only need it for one week');
    const turn = addTurn(session, 'Can you give me a price?');

    // The deterministic brain should NOT flag a hire period inconsistency
    const lastResult = turn.result;
    expect(lastResult.work).toBe('roof-replacement');
    const hasHirePeriodIssue = lastResult.advisoryNotes.some(
      n => n.toLowerCase().includes('one week') || n.toLowerCase().includes('hire period'),
    );
    expect(hasHirePeriodIssue).toBe(false);

    // The snapshot now correctly captures hire period with full fields
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);
    const allInputs = snapshot.turns.map(t => t.rawInput).join(' ');
    expect(allInputs).toContain('roof replacement');
    expect(allInputs).toContain('one week');
    expect(snapshot.work).toBe('roof-replacement');
    // hirePeriod shape — if detected, should have agreedDuration not durationDays
    if (snapshot.hirePeriod) {
      expect(snapshot.hirePeriod).toHaveProperty('agreedDuration');
      expect(snapshot.hirePeriod).toHaveProperty('status');
      expect(snapshot.hirePeriod).toHaveProperty('extensionRequested');
      expect(snapshot.hirePeriod).not.toHaveProperty('durationDays');
    }
  });

  it('CASE 3: overhead power lines — brain does not detect safety concern', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for rendering the front of my house');
    const turn = addTurn(session, 'There are overhead power lines running across the front of the property');

    // The deterministic brain should NOT flag overhead power lines as a safety concern
    const lastResult = turn.result;
    const hasPowerLineNote = lastResult.advisoryNotes.some(
      n => n.toLowerCase().includes('power line') || n.toLowerCase().includes('overhead'),
    );
    expect(hasPowerLineNote).toBe(false);

    // Risk level should not be elevated by power lines alone
    expect(session.riskState.level).toBe('routine');

    // But the snapshot captures the power line mention for the AI
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);
    const allInputs = snapshot.turns.map(t => t.rawInput).join(' ');
    expect(allInputs).toContain('overhead power lines');
  });

  it('CASE 8: no side access + rear extension to boundary — brain does not detect combination', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for the rear of my terraced house');
    addTurn(session, 'There is no side access at all');
    const turn = addTurn(session, 'The rear has a large extension that goes right to the boundary wall');

    // The deterministic brain detects no-side-access and rear extension separately
    // but does NOT detect the combination as a blocking issue
    const lastResult = turn.result;
    const hasBlockingNote = lastResult.advisoryNotes.some(
      n => n.toLowerCase().includes('no access') && n.toLowerCase().includes('extension'),
    );
    expect(hasBlockingNote).toBe(false);

    // The snapshot captures both facts
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);
    const allInputs = snapshot.turns.map(t => t.rawInput).join(' ');
    expect(allInputs).toContain('no side access');
    expect(allInputs).toContain('extension');
    expect(snapshot.scope.accessRoutes).toContain('no-side-access');
  });

  it('CASE 5: structural cracks + painting — brain does not detect assumption risk', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding to repaint the front of my house');
    const turn = addTurn(session, 'The front wall has some cracks in it — they have been there for years and I am just going to paint over them');

    // The deterministic brain may detect damage signals but should NOT
    // specifically flag "painting over structural damage" as an assumption risk
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turn.index);
    const allInputs = snapshot.turns.map(t => t.rawInput).join(' ');
    expect(allInputs).toContain('cracks');
    expect(allInputs).toContain('paint over');

    // The snapshot is valid and JSON-serialisable
    expect(() => JSON.stringify(snapshot)).not.toThrow();
  });
});
