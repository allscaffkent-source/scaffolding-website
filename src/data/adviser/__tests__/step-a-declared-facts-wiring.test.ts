/**
 * Step A — Declared Facts Wiring Tests
 *
 * Verifies that addTurn() correctly wires the declared-facts engine:
 * - New semantic facts are recorded in session.declaredFacts
 * - Facts start as DECLARED, never auto-verified
 * - Full provenance is captured (channel, role, original statement)
 * - Conflicts with verified facts are detected and logged
 * - Sessions without declaredFacts deserialise safely (backward compat)
 * - declaredFacts survives serialise → deserialise round-trip
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
} from '../conversation-context';
import {
  serializeSession,
  deserializeSession,
} from '../session-storage';
import {
  verifyFact,
  getDeclaredFacts,
  getVerifiedFacts,
  getOpenConflicts,
  createEmptyStore,
} from '../declared-facts';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function sessionWithMeasurement(input: string) {
  const session = createConversation();
  addTurn(session, input);
  return session;
}

// ─── TESTS ───────────────────────────────────────────────────────────────────

describe('Step A — declared facts wiring', () => {

  // ── Initialisation ──────────────────────────────────────────────────────────

  it('createConversation() initialises declaredFacts as an empty store', () => {
    const session = createConversation();
    expect(session.declaredFacts).toBeDefined();
    expect(session.declaredFacts.facts).toEqual([]);
    expect(session.declaredFacts.conflicts).toEqual([]);
    expect(session.declaredFacts.nextFactSequence).toBe(0);
    expect(session.declaredFacts.nextConflictSequence).toBe(0);
  });

  // ── Fact recording ──────────────────────────────────────────────────────────

  it('addTurn() records a measurement fact as DECLARED', () => {
    const session = sessionWithMeasurement('The rear elevation is about 8 metres wide');
    const declared = getDeclaredFacts(session.declaredFacts);
    expect(declared.length).toBeGreaterThanOrEqual(1);
    const fact = declared[0];
    expect(fact.status).toBe('declared');
    expect(fact.verifiedValue).toBeNull();
  });

  it('declared fact has correct channel and role provenance', () => {
    const session = sessionWithMeasurement('The rear elevation is about 8 metres wide');
    const declared = getDeclaredFacts(session.declaredFacts);
    expect(declared.length).toBeGreaterThanOrEqual(1);
    const fact = declared[0];
    expect(fact.provenance.channel).toBe('ask-it');
    expect(fact.provenance.sourceParticipantId).toBe('customer');
    expect(fact.provenance.sourceParticipantRole).toBe('customer');
  });

  it('declared fact preserves the original statement verbatim', () => {
    const input = 'The rear elevation is about 8 metres wide';
    const session = sessionWithMeasurement(input);
    const declared = getDeclaredFacts(session.declaredFacts);
    expect(declared.length).toBeGreaterThanOrEqual(1);
    expect(declared[0].provenance.originalStatement).toBe(input);
  });

  it('declared fact has a timestamp', () => {
    const session = sessionWithMeasurement('The rear elevation is about 8 metres wide');
    const declared = getDeclaredFacts(session.declaredFacts);
    expect(declared.length).toBeGreaterThanOrEqual(1);
    const ts = declared[0].provenance.timestamp;
    expect(ts).not.toBeNull();
    expect(new Date(ts!).getTime()).toBeGreaterThan(0);
  });

  it('declared fact records the correct turn index', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair');
    addTurn(session, 'The rear elevation is about 8 metres wide');
    const declared = getDeclaredFacts(session.declaredFacts);
    expect(declared.length).toBeGreaterThanOrEqual(1);
    // The measurement was on turn 1 (0-indexed)
    expect(declared[0].declaredAtTurn).toBe(1);
  });

  it('facts are never auto-verified — getVerifiedFacts() is empty after addTurn()', () => {
    const session = sessionWithMeasurement('The rear elevation is about 8 metres wide');
    const verified = getVerifiedFacts(session.declaredFacts);
    expect(verified).toHaveLength(0);
  });

  it('multiple measurement facts in one turn are all recorded', () => {
    const session = sessionWithMeasurement('The rear is 8 metres wide and 6 metres high');
    const declared = getDeclaredFacts(session.declaredFacts);
    // Should have at least 2 facts (width and height)
    expect(declared.length).toBeGreaterThanOrEqual(2);
  });

  it('non-measurement turns do not add facts', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Bromley');
    // No measurement facts — declaredFacts should be empty
    expect(session.declaredFacts.facts).toHaveLength(0);
  });

  // ── Conflict detection ───────────────────────────────────────────────────────

  it('no conflict when there are no verified facts', () => {
    const session = createConversation();
    addTurn(session, 'The rear elevation is about 8 metres wide');
    addTurn(session, 'The rear elevation is about 10 metres wide');
    // Both are declared — no verified fact to conflict with
    const conflicts = getOpenConflicts(session.declaredFacts);
    expect(conflicts).toHaveLength(0);
  });

  it('conflict is detected when a new declaration contradicts a verified fact', () => {
    const session = createConversation();
    addTurn(session, 'The rear elevation is about 8 metres wide');

    // Manually verify the first fact (simulating an authority check)
    const firstFact = session.declaredFacts.facts[0];
    session.declaredFacts = verifyFact(
      session.declaredFacts,
      firstFact.id,
      '8 metres',
      'human-override',
      'Test: manually verified for conflict detection test',
      0,
    );

    // Now declare a conflicting value
    addTurn(session, 'The rear elevation is about 12 metres wide');

    const conflicts = getOpenConflicts(session.declaredFacts);
    expect(conflicts.length).toBeGreaterThanOrEqual(1);
    expect(conflicts[0].resolved).toBe(false);
  });

  it('conflict description is factual and non-accusatory', () => {
    const session = createConversation();
    addTurn(session, 'The rear elevation is about 8 metres wide');

    const firstFact = session.declaredFacts.facts[0];
    session.declaredFacts = verifyFact(
      session.declaredFacts,
      firstFact.id,
      '8 metres',
      'human-override',
      'Test: manually verified',
      0,
    );

    addTurn(session, 'The rear elevation is about 12 metres wide');

    const conflicts = getOpenConflicts(session.declaredFacts);
    if (conflicts.length > 0) {
      expect(conflicts[0].description).toContain('Conflict on');
      expect(conflicts[0].description).toContain('Human resolution required');
    }
  });

  it('conflicting fact is flagged with hasConflict = true', () => {
    const session = createConversation();
    addTurn(session, 'The rear elevation is about 8 metres wide');

    const firstFact = session.declaredFacts.facts[0];
    session.declaredFacts = verifyFact(
      session.declaredFacts,
      firstFact.id,
      '8 metres',
      'human-override',
      'Test: manually verified',
      0,
    );

    addTurn(session, 'The rear elevation is about 12 metres wide');

    const conflicts = getOpenConflicts(session.declaredFacts);
    if (conflicts.length > 0) {
      const conflictingFact = session.declaredFacts.facts.find(
        f => f.id === conflicts[0].conflictingFactId,
      );
      expect(conflictingFact?.hasConflict).toBe(true);
    }
  });

  // ── Serialisation ────────────────────────────────────────────────────────────

  it('declaredFacts survives a serialise → deserialise round-trip', () => {
    const session = sessionWithMeasurement('The rear elevation is about 8 metres wide');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);

    expect(restored.declaredFacts).toBeDefined();
    expect(restored.declaredFacts.facts).toHaveLength(session.declaredFacts.facts.length);
    if (session.declaredFacts.facts.length > 0) {
      expect(restored.declaredFacts.facts[0].status).toBe('declared');
      expect(restored.declaredFacts.facts[0].provenance.channel).toBe('ask-it');
    }
  });

  it('deserialising a session without declaredFacts returns an empty store', () => {
    const session = sessionWithMeasurement('The rear elevation is about 8 metres wide');
    const serialized = serializeSession(session);
    // Simulate a pre-existing session that has no declaredFacts field
    const withoutDeclaredFacts = { ...serialized, declaredFacts: undefined };
    const restored = deserializeSession(withoutDeclaredFacts as never);

    expect(restored.declaredFacts).toBeDefined();
    expect(restored.declaredFacts.facts).toEqual([]);
    expect(restored.declaredFacts.conflicts).toEqual([]);
  });

  it('nextFactSequence increments correctly across multiple turns', () => {
    const session = createConversation();
    addTurn(session, 'The rear elevation is about 8 metres wide');
    addTurn(session, 'The front elevation is about 6 metres wide');
    // Should have at least 2 facts, sequence should reflect that
    expect(session.declaredFacts.nextFactSequence).toBeGreaterThanOrEqual(2);
  });

  // ── Backward compatibility ───────────────────────────────────────────────────

  it('createEmptyStore() produces a valid empty store', () => {
    const store = createEmptyStore();
    expect(store.facts).toEqual([]);
    expect(store.conflicts).toEqual([]);
    expect(store.nextFactSequence).toBe(0);
    expect(store.nextConflictSequence).toBe(0);
  });

  it('addTurn() does not throw when session has no prior semantic facts', () => {
    const session = createConversation();
    expect(() => addTurn(session, 'I need scaffolding for a roof repair')).not.toThrow();
  });

  it('addTurn() does not throw on empty input', () => {
    const session = createConversation();
    expect(() => addTurn(session, '')).not.toThrow();
  });
});
