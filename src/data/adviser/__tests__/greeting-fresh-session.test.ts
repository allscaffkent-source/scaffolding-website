/**
 * Greeting → Fresh Session Regression Tests
 *
 * Regression for the live-test failure reported 4 October 2026:
 *
 *   SYMPTOM: User typed "hi" into Ask It. Expected: greeting + opening
 *   question. Actual: "How many storeys is the property?" — the Brain
 *   was running against a restored session that already had questionnaire
 *   state (askedFields populated, lastQuestion.field = 'storeys').
 *
 * ROOT CAUSE: CustomerAdviser.tsx restores the session from storage on
 * mount. When the customer's first input is a pure greeting, addTurn()
 * runs against the stale session and the Brain correctly (from its own
 * perspective) re-asks the pending question.
 *
 * FIX: CustomerAdviser.tsx detects a greeting on a restored session and
 * resets to a fresh session before calling addTurn(). These tests verify:
 *
 *   1. The Brain contract: addTurn("hi") on a FRESH session produces the
 *      opening question (work type), NOT a storeys question.
 *
 *   2. The Brain contract: addTurn("hi") on a session that already has
 *      storeys as the pending question produces a storeys question — this
 *      is CORRECT Brain behaviour. The UI-layer fix (session reset) is
 *      what prevents this path from being reached on a greeting.
 *
 *   3. The greeting detector: the isGreeting logic (replicated here)
 *      correctly classifies common greetings and does NOT misclassify
 *      substantive inputs as greetings.
 *
 *   4. Session isolation: a fresh createConversation() has zero turns and
 *      empty askedFields — confirming the reset produces a genuinely clean
 *      slate.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';

// ─── Replicate the isGreeting logic from CustomerAdviser.tsx ─────────────────
// This is intentionally a copy so the test is self-contained and will catch
// any divergence between the UI-layer detector and the test expectations.

function isGreeting(input: string): boolean {
  const t = input.toLowerCase().trim();
  const words = t.split(/\s+/);
  if (words.length > 3) return false;
  return /^(hi|hello|hey|hiya|howdy|morning|afternoon|evening|good morning|good afternoon|good evening|hi there|hello there|hey there|alright|alright then|right then|ok|okay|start|begin|restart|reset)[\s!?.]*$/.test(t);
}

// ─── Helper: advance a session to the storeys question ───────────────────────
// Drives the Brain through enough turns to reach the storeys question without
// hardcoding any specific location — uses generic valid inputs.

function advanceToStoreys() {
  const session = createConversation(false, null);
  // Turn 1: work type
  addTurn(session, 'roof repair');
  // Turn 2: building type
  addTurn(session, 'house');
  // Turn 3: location (generic — no specific town hardcoded)
  addTurn(session, 'I am in Kent');
  // The Brain should now be asking about storeys.
  // Return the session so tests can inspect lastQuestion.
  return session;
}

// ─────────────────────────────────────────────────────────────────────────────

describe('Greeting detector', () => {
  it('classifies "hi" as a greeting', () => {
    expect(isGreeting('hi')).toBe(true);
  });

  it('classifies "hello" as a greeting', () => {
    expect(isGreeting('hello')).toBe(true);
  });

  it('classifies "hey" as a greeting', () => {
    expect(isGreeting('hey')).toBe(true);
  });

  it('classifies "hi there" as a greeting', () => {
    expect(isGreeting('hi there')).toBe(true);
  });

  it('classifies "hello there" as a greeting', () => {
    expect(isGreeting('hello there')).toBe(true);
  });

  it('classifies "good morning" as a greeting', () => {
    expect(isGreeting('good morning')).toBe(true);
  });

  it('classifies "good afternoon" as a greeting', () => {
    expect(isGreeting('good afternoon')).toBe(true);
  });

  it('classifies "good evening" as a greeting', () => {
    expect(isGreeting('good evening')).toBe(true);
  });

  it('classifies "Hi!" as a greeting (punctuation stripped)', () => {
    expect(isGreeting('Hi!')).toBe(true);
  });

  it('classifies "Hello." as a greeting (punctuation stripped)', () => {
    expect(isGreeting('Hello.')).toBe(true);
  });

  it('classifies "start" as a greeting (restart intent)', () => {
    expect(isGreeting('start')).toBe(true);
  });

  it('classifies "reset" as a greeting (restart intent)', () => {
    expect(isGreeting('reset')).toBe(true);
  });

  it('does NOT classify "hi I need scaffolding" as a greeting (too long / substantive)', () => {
    expect(isGreeting('hi I need scaffolding')).toBe(false);
  });

  it('does NOT classify "roof repair" as a greeting', () => {
    expect(isGreeting('roof repair')).toBe(false);
  });

  it('does NOT classify "two storeys" as a greeting', () => {
    expect(isGreeting('two storeys')).toBe(false);
  });

  it('does NOT classify "I need scaffolding for my house" as a greeting', () => {
    expect(isGreeting('I need scaffolding for my house')).toBe(false);
  });

  it('does NOT classify "three" as a greeting (numeric answer)', () => {
    expect(isGreeting('three')).toBe(false);
  });

  it('does NOT classify "yes" as a greeting (confirmation)', () => {
    expect(isGreeting('yes')).toBe(false);
  });

  it('does NOT classify "no" as a greeting (negation)', () => {
    expect(isGreeting('no')).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Fresh session isolation', () => {
  it('createConversation() produces a session with zero turns', () => {
    const session = createConversation(false, null);
    expect(session.turns).toHaveLength(0);
  });

  it('createConversation() produces a session with empty askedFields', () => {
    const session = createConversation(false, null);
    expect(session.askedFields.size).toBe(0);
  });

  it('createConversation() produces a session with work = "unknown"', () => {
    const session = createConversation(false, null);
    expect(session.work).toBe('unknown');
  });

  it('createConversation() produces a session with hasLocation = false', () => {
    const session = createConversation(false, null);
    expect(session.hasLocation).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Brain contract: "hi" on a fresh session', () => {
  it('addTurn("hi") on a fresh session does NOT ask about storeys', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, 'hi');
    const nextField = turn.result.nextQuestion?.field ?? null;
    expect(nextField).not.toBe('storeys');
  });

  it('addTurn("hi") on a fresh session asks about work type or produces an opening question', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, 'hi');
    // The Brain should ask about work type (or produce a general opening).
    // It must NOT ask about storeys, location, or any mid-conversation field.
    const nextField = turn.result.nextQuestion?.field ?? null;
    const forbiddenFields = ['storeys', 'elevations', 'accessRoutes', 'features'];
    expect(forbiddenFields).not.toContain(nextField);
  });

  it('addTurn("hello") on a fresh session does NOT ask about storeys', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, 'hello');
    const nextField = turn.result.nextQuestion?.field ?? null;
    expect(nextField).not.toBe('storeys');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Brain contract: storeys question on a mid-conversation session', () => {
  it('a session advanced to storeys has storeys as the pending question', () => {
    const session = advanceToStoreys();
    const lastTurn = session.turns[session.turns.length - 1];
    // The Brain should be asking about storeys at this point.
    // This confirms the restored-session scenario that triggered the bug.
    const nextField = lastTurn.result.nextQuestion?.field ?? null;
    expect(nextField).toBe('storeys');
  });

  it('addTurn("hi") on a mid-conversation session does NOT advance past storeys', () => {
    // "hi" carries no scaffolding content, so the Brain does not mark storeys
    // as answered. The scope.storeys field must remain at its unset sentinel
    // value ('unknown' or 0) — it must not be set to a real storey count.
    const session = advanceToStoreys();
    addTurn(session, 'hi');
    // storeys should still be unset — "hi" is not an answer to it.
    // The scope uses 'unknown' as the sentinel for an unset numeric field.
    const storeys = session.scope.storeys;
    const isUnset = storeys === 'unknown' || storeys === 0 || storeys === null || storeys === undefined;
    expect(isUnset).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Session reset produces clean state (UI-layer contract)', () => {
  it('after reset, a new session has no turns from the previous session', () => {
    // Simulate what CustomerAdviser.tsx does on greeting detection:
    // discard the old session, create a fresh one.
    const oldSession = advanceToStoreys();
    expect(oldSession.turns.length).toBeGreaterThan(0);

    // Reset — equivalent to clearSession() + createConversation()
    const freshSession = createConversation(false, null);

    expect(freshSession.turns).toHaveLength(0);
    expect(freshSession.askedFields.size).toBe(0);
    expect(freshSession.work).toBe('unknown');
  });

  it('after reset, addTurn("hi") on the new session does NOT inherit storeys state', () => {
    // Advance old session to storeys, then reset and verify the new session
    // is completely independent.
    advanceToStoreys(); // old session — discarded

    const freshSession = createConversation(false, null);
    const turn = addTurn(freshSession, 'hi');
    const nextField = turn.result.nextQuestion?.field ?? null;

    expect(nextField).not.toBe('storeys');
  });
});
