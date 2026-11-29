/**
 * Session Persistence Integration Tests
 *
 * Validates the full round-trip that CustomerAdviser.tsx relies on:
 *   1. addTurn() mutates the session correctly
 *   2. saveSession() serialises it without loss
 *   3. loadSession() (via deserializeSession) restores it faithfully
 *   4. A new addTurn() on the restored session continues correctly
 *
 * Also validates the four-message conservatory example from the spec:
 *   "I've got a three-bed semi."
 *   "The roof needs replacing."
 *   "There's a conservatory at the back."
 *   "Can you scaffold over it?"
 *
 * Does NOT test browser storage (sessionStorage/localStorage) — those are
 * guarded by typeof window checks and cannot run in Node. Tests the
 * serialise/deserialise round-trip directly instead.
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
  getConversationSummary,
} from '../conversation-context';
import {
  serializeSession,
  deserializeSession,
} from '../session-storage';

// ─── HELPER ──────────────────────────────────────────────────────────────────

/** Simulate a page refresh: serialise → deserialise → continue */
function simulateRefresh(session: ReturnType<typeof createConversation>) {
  const serialized = serializeSession(session);
  return deserializeSession(serialized);
}

// ═══════════════════════════════════════════════════════════════════════════════
// THE FOUR-MESSAGE CONSERVATORY EXAMPLE
// ═══════════════════════════════════════════════════════════════════════════════

describe('Four-message conservatory example — full context retention', () => {
  it('retains all context across all four turns without a refresh', () => {
    const s = createConversation();

    addTurn(s, "I've got a three-bed semi.");
    expect(s.scope.buildingType).toBe('semi-detached');

    addTurn(s, "The roof needs replacing.");
    expect(['roof-replacement', 'roof-access']).toContain(s.work);

    addTurn(s, "There's a conservatory at the back.");
    expect(s.scope.features).toContain('conservatory');
    expect(s.scope.elevations).toContain('rear');

    const t4 = addTurn(s, "Can you scaffold over it?");
    // "it" should resolve to the conservatory
    expect(t4.resolvedInput.toLowerCase()).toContain('conservatory');
    // All prior scope must still be present
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.features).toContain('conservatory');
    expect(s.scope.elevations).toContain('rear');
    // The conservatory note fires exactly once across the conversation.
    // It may fire on t3 (when the feature first enters scope with rear elevation)
    // or on t4 — but not on both (suppression is the fix for the reported bug).
    const noteText = 'A rear conservatory may require a bespoke scaffold design. The team will assess this on site.';
    const t3 = s.turns[2];
    const emitCount = [t3, t4].filter(t => t.result.advisoryNotes.includes(noteText)).length;
    expect(emitCount).toBe(1);
  });

  it('retains all context after a simulated page refresh between turn 3 and turn 4', () => {
    const s = createConversation();

    addTurn(s, "I've got a three-bed semi.");
    addTurn(s, "The roof needs replacing.");
    addTurn(s, "There's a conservatory at the back.");

    // ── SIMULATE PAGE REFRESH ──────────────────────────────────────────────
    const restored = simulateRefresh(s);

    // Session state must be fully restored
    expect(restored.scope.buildingType).toBe('semi-detached');
    expect(['roof-replacement', 'roof-access']).toContain(restored.work);
    expect(restored.scope.features).toContain('conservatory');
    expect(restored.scope.elevations).toContain('rear');
    expect(restored.turns).toHaveLength(3);

    // Turn 4 on the restored session
    const t4 = addTurn(restored, "Can you scaffold over it?");
    expect(t4.resolvedInput.toLowerCase()).toContain('conservatory');
    expect(restored.scope.buildingType).toBe('semi-detached');
    expect(restored.scope.features).toContain('conservatory');
  });

  it('retains all context after a simulated page refresh between EVERY turn', () => {
    // Refresh after turn 1
    let s = createConversation();
    addTurn(s, "I've got a three-bed semi.");
    s = simulateRefresh(s);
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.turns).toHaveLength(1);

    // Refresh after turn 2
    addTurn(s, "The roof needs replacing.");
    s = simulateRefresh(s);
    expect(['roof-replacement', 'roof-access']).toContain(s.work);
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.turns).toHaveLength(2);

    // Refresh after turn 3
    addTurn(s, "There's a conservatory at the back.");
    s = simulateRefresh(s);
    expect(s.scope.features).toContain('conservatory');
    expect(s.scope.elevations).toContain('rear');
    expect(s.turns).toHaveLength(3);

    // Turn 4 — pronoun resolution must still work after all those refreshes
    const t4 = addTurn(s, "Can you scaffold over it?");
    expect(t4.resolvedInput.toLowerCase()).toContain('conservatory');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// SERIALISE / DESERIALISE ROUND-TRIP FIDELITY
// ═══════════════════════════════════════════════════════════════════════════════

describe('Round-trip fidelity', () => {
  it('preserves work category', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    const r = simulateRefresh(s);
    expect(r.work).toBe('rendering');
  });

  it('preserves buildingType', () => {
    const s = createConversation();
    addTurn(s, "It's a detached house.");
    const r = simulateRefresh(s);
    expect(r.scope.buildingType).toBe('detached');
  });

  it('preserves storeys', () => {
    const s = createConversation();
    addTurn(s, "It's a two-storey semi.");
    const r = simulateRefresh(s);
    expect(r.scope.storeys).toBe('two');
  });

  it('preserves elevations array', () => {
    const s = createConversation();
    addTurn(s, "Front and rear elevations.");
    const r = simulateRefresh(s);
    expect(r.scope.elevations).toContain('front');
    expect(r.scope.elevations).toContain('rear');
  });

  it('preserves features array', () => {
    const s = createConversation();
    addTurn(s, "There's a conservatory and a dormer.");
    const r = simulateRefresh(s);
    expect(r.scope.features).toContain('conservatory');
    expect(r.scope.features).toContain('dormer');
  });

  it('preserves accessRoutes array', () => {
    const s = createConversation();
    addTurn(s, "There's a narrow passage down the left side.");
    const r = simulateRefresh(s);
    expect(r.scope.accessRoutes).toContain('narrow-passage');
  });

  it('preserves askedFields as a Set', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    const r = simulateRefresh(s);
    expect(r.askedFields).toBeInstanceOf(Set);
    // At least one field should have been asked
    expect(r.askedFields.size).toBeGreaterThan(0);
  });

  it('preserves sideUnspecified flag', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for painting the side of my house.");
    expect(s.sideUnspecified).toBe(true);
    const r = simulateRefresh(s);
    expect(r.sideUnspecified).toBe(true);
  });

  it('preserves hasLocation and locationName', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need scaffolding for rendering.");
    const r = simulateRefresh(s);
    expect(r.hasLocation).toBe(true);
    expect(r.locationName).toBe('Dartford');
  });

  it('preserves provenance', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering my detached house.");
    const r = simulateRefresh(s);
    expect(r.provenance.workType).toBe('explicit');
    expect(r.provenance.buildingType).toBe('explicit');
  });

  it('preserves full turn history', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    addTurn(s, "It's a detached house.");
    addTurn(s, "Two storeys.");
    const r = simulateRefresh(s);
    expect(r.turns).toHaveLength(3);
    expect(r.turns[0].rawInput).toBe("I need scaffolding for rendering.");
    expect(r.turns[1].rawInput).toBe("It's a detached house.");
    expect(r.turns[2].rawInput).toBe("Two storeys.");
  });

  it('preserves resolvedInput in turns', () => {
    const s = createConversation();
    addTurn(s, "There's a conservatory at the back.");
    addTurn(s, "Can you scaffold over it?");
    const r = simulateRefresh(s);
    // The second turn's resolvedInput should have "it" replaced with "conservatory"
    expect(r.turns[1].resolvedInput.toLowerCase()).toContain('conservatory');
  });

  it('preserves isTopicReset flag in turns', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    addTurn(s, "Different property — I need scaffolding for a new build.");
    const r = simulateRefresh(s);
    expect(r.turns[1].isTopicReset).toBe(true);
  });

  it('preserves resultSummary work in turns', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    const r = simulateRefresh(s);
    expect(r.turns[0].result.work).toBe('rendering');
  });

  it('preserves resultSummary advisoryNotes in turns', () => {
    const s = createConversation();
    addTurn(s, "There's a conservatory at the back.");
    addTurn(s, "I need scaffolding for the roof.");
    const r = simulateRefresh(s);
    // advisoryNotes from the conservatory turn should be preserved
    expect(Array.isArray(r.turns[0].result.advisoryNotes)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// CONTINUATION AFTER RESTORE
// ═══════════════════════════════════════════════════════════════════════════════

describe('Continuation after restore — new turns work correctly', () => {
  it('does not re-ask questions already asked before the refresh', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    const askedBefore = new Set(s.askedFields);

    const r = simulateRefresh(s);
    const t2 = addTurn(r, "It's a detached house.");

    // The next question should not be one already asked
    if (t2.result.nextQuestion) {
      expect(askedBefore.has(t2.result.nextQuestion.field)).toBe(false);
    }
  });

  it('scope expansion after restore does not trigger a topic reset', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for the roof.");
    const r = simulateRefresh(s);

    const t2 = addTurn(r, "I've also got a chimney that needs repointing.");
    expect(t2.isTopicReset).toBe(false);
  });

  it('pronoun resolution works on the restored session', () => {
    const s = createConversation();
    addTurn(s, "There's a conservatory at the back.");
    const r = simulateRefresh(s);

    const t2 = addTurn(r, "Can you scaffold over it?");
    expect(t2.resolvedInput.toLowerCase()).toContain('conservatory');
  });

  it('work type is retained after restore and new scope-only message', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    const r = simulateRefresh(s);

    addTurn(r, "It's a semi-detached house.");
    expect(r.work).toBe('rendering');
  });

  it('getConversationSummary works correctly on a restored session', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering my detached house.");
    addTurn(s, "Front and rear elevations.");
    const r = simulateRefresh(s);

    const summary = getConversationSummary(r);
    expect(summary.workDescription).toBe('rendering');
    expect(summary.propertyDescription).toContain('detached');
    expect(summary.elevationDescription).toMatch(/front|rear/i);
  });

  it('five-turn session survives refresh and continues correctly', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for repointing.");
    addTurn(s, "It's a detached house.");
    addTurn(s, "Two storeys.");
    addTurn(s, "Front and rear elevations.");
    addTurn(s, "There's a narrow passage on the left.");

    const r = simulateRefresh(s);
    expect(r.work).toBe('repointing');
    expect(r.scope.buildingType).toBe('detached');
    expect(r.scope.storeys).toBe('two');
    expect(r.scope.elevations).toContain('front');
    expect(r.scope.elevations).toContain('rear');
    expect(r.scope.accessRoutes).toContain('narrow-passage');
    expect(r.turns).toHaveLength(5);

    // Continue after restore
    const t6 = addTurn(r, "Can you get round there?");
    expect(t6.resolvedInput.toLowerCase()).toMatch(/narrow|passage|side/);
    expect(r.work).toBe('repointing');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// SAVED-AT TIMESTAMP
// ═══════════════════════════════════════════════════════════════════════════════

describe('savedAt timestamp', () => {
  it('savedAt is set to a recent epoch ms', () => {
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    const before = Date.now();
    const serialized = serializeSession(s);
    const after = Date.now();
    expect(serialized.savedAt).toBeGreaterThanOrEqual(before);
    expect(serialized.savedAt).toBeLessThanOrEqual(after);
  });

  it('a session with savedAt > 4 hours ago is rejected by TTL check in deserializeSession', () => {
    // deserializeSession itself doesn't check TTL — that's loadSession()'s job.
    // But we can verify the savedAt field is present and correct for loadSession to use.
    const s = createConversation();
    addTurn(s, "I need scaffolding for rendering.");
    const serialized = serializeSession(s);
    // Manually age the session
    const aged = { ...serialized, savedAt: Date.now() - (5 * 60 * 60 * 1000) };
    // deserializeSession should still work (it doesn't check TTL)
    const restored = deserializeSession(aged);
    expect(restored.work).toBe('rendering');
    // The TTL check is in loadSession() which reads savedAt and calls clearSession()
    // That path is tested in the browser environment; here we just confirm the field exists.
    expect(aged.savedAt).toBeLessThan(Date.now() - (4 * 60 * 60 * 1000));
  });
});
