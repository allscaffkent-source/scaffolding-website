/**
 * Provenance — Declared vs Verified Fact Layer — Tests
 *
 * Covers the 10 required scenarios from the specification:
 *
 *  1. A participant statement creates a DECLARED fact.
 *  2. Provenance is retained.
 *  3. A verified fact is explicitly marked VERIFIED.
 *  4. A declaration does not automatically overwrite a VERIFIED fact.
 *  5. A conflicting declaration and verified fact is detected.
 *  6. Unknown verification information is not invented.
 *  7. Serialisation preserves the new information.
 *  8. Deserialisation restores it correctly.
 *  9. Existing projects without the new fields still load safely.
 * 10. Existing Project Brain dependency behaviour remains unchanged.
 */

import { describe, it, expect } from 'vitest';

import {
  declareFact,
  verifyFact,
  detectConflict,
  resolveConflict,
  getDeclaredFacts,
  getVerifiedFacts,
  getOpenConflicts,
  getFactsForTask,
  getVerifiedFact,
  serializeDeclaredFacts,
  deserializeDeclaredFacts,
  createEmptyStore,
  isVerified,
  isDeclared,
} from '../declared-facts';

import type { DeclaredFactsStore } from '../provenance';

import {
  createProject,
  addTask,
  addDependency,
  updateTaskStatus,
  detectDependencyRisks,
  deserializeProject,
  serializeProject,
} from '../project-brain';

import type { MultiTradeProjectState } from '../project-brain-types';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeStore(): DeclaredFactsStore {
  return createEmptyStore();
}

function makeProject(): MultiTradeProjectState {
  return createProject({ name: 'Test Project', address: '1 Test Road', homeownerName: 'Smith', turnIndex: 0 });
}

const PARTICIPANT_ID = 'part-abc-0';
const TASK_ID        = 'task-abc-0';
const PROJECT_ID     = 'proj-abc-0';

function baseDeclaration(overrides: Partial<Parameters<typeof declareFact>[1]> = {}) {
  return {
    factType:              'task-start-date',
    declaredValue:         'Monday 6 October',
    sourceParticipantId:   PARTICIPANT_ID,
    sourceParticipantRole: 'homeowner',
    channel:               'ask-it',
    timestamp:             '2026-10-02T22:00:00Z',
    originalStatement:     'I think Friday should be okay.',
    projectId:             PROJECT_ID,
    relatedTaskId:         TASK_ID,
    confidence:            0.7,
    ...overrides,
  };
}

// ─── TEST 1: A participant statement creates a DECLARED fact ──────────────────

describe('Test 1 — participant statement creates a DECLARED fact', () => {
  it('declareFact() returns a store with one fact in DECLARED status', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);

    expect(updated.facts).toHaveLength(1);
    expect(updated.facts[0].status).toBe('declared');
  });

  it('the fact has the correct factType and declaredValue', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    const fact = updated.facts[0];

    expect(fact.factType).toBe('task-start-date');
    expect(fact.declaredValue).toBe('Monday 6 October');
  });

  it('verifiedValue is null on a freshly declared fact', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].verifiedValue).toBeNull();
  });

  it('verifiedAtTurn is null on a freshly declared fact', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].verifiedAtTurn).toBeNull();
  });

  it('hasConflict is false on a freshly declared fact', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].hasConflict).toBe(false);
  });

  it('isDeclared() returns true for a freshly declared fact', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(isDeclared(updated.facts[0].status)).toBe(true);
  });

  it('isVerified() returns false for a freshly declared fact', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(isVerified(updated.facts[0].status)).toBe(false);
  });

  it('getDeclaredFacts() returns the fact; getVerifiedFacts() returns empty', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);

    expect(getDeclaredFacts(updated)).toHaveLength(1);
    expect(getVerifiedFacts(updated)).toHaveLength(0);
  });

  it('nextFactSequence increments after each declaration', () => {
    let store = makeStore();
    expect(store.nextFactSequence).toBe(0);
    store = declareFact(store, baseDeclaration(), 1);
    expect(store.nextFactSequence).toBe(1);
    store = declareFact(store, baseDeclaration({ factType: 'scope-item', declaredValue: 'chimney stack' }), 2);
    expect(store.nextFactSequence).toBe(2);
  });
});

// ─── TEST 2: Provenance is retained ──────────────────────────────────────────

describe('Test 2 — provenance is retained', () => {
  it('provenance.sourceParticipantId matches the declaring participant', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.sourceParticipantId).toBe(PARTICIPANT_ID);
  });

  it('provenance.sourceParticipantRole is retained', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.sourceParticipantRole).toBe('homeowner');
  });

  it('provenance.channel is retained', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.channel).toBe('ask-it');
  });

  it('provenance.timestamp is retained', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.timestamp).toBe('2026-10-02T22:00:00Z');
  });

  it('provenance.originalStatement is retained verbatim', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.originalStatement).toBe('I think Friday should be okay.');
  });

  it('provenance.projectId is retained', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.projectId).toBe(PROJECT_ID);
  });

  it('provenance.relatedTaskId is retained', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.relatedTaskId).toBe(TASK_ID);
  });

  it('provenance.factId matches the fact id', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    const fact = updated.facts[0];
    expect(fact.provenance.factId).toBe(fact.id);
  });

  it('provenance.verificationStatus is "declared" initially', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.verificationStatus).toBe('declared');
  });

  it('provenance.verificationMethod is null initially', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.verificationMethod).toBeNull();
  });

  it('provenance.verificationReason is null initially', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.verificationReason).toBeNull();
  });

  it('provenance.confidence is retained', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.confidence).toBe(0.7);
  });

  it('declaredAtTurn matches the turnIndex passed to declareFact()', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 5);
    expect(updated.facts[0].declaredAtTurn).toBe(5);
  });

  it('getFactsForTask() returns the fact when queried by taskId', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    const results = getFactsForTask(updated, TASK_ID);
    expect(results).toHaveLength(1);
    expect(results[0].provenance.relatedTaskId).toBe(TASK_ID);
  });
});

// ─── TEST 3: A verified fact is explicitly marked VERIFIED ────────────────────

describe('Test 3 — a verified fact is explicitly marked VERIFIED', () => {
  it('verifyFact() changes status from declared to verified', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Roofer confirmed start date.', 2);

    expect(store.facts[0].status).toBe('verified');
  });

  it('verifiedValue is set after verification', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Roofer confirmed.', 2);

    expect(store.facts[0].verifiedValue).toBe('Monday 6 October');
  });

  it('verifiedAtTurn is set after verification', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Roofer confirmed.', 3);

    expect(store.facts[0].verifiedAtTurn).toBe(3);
  });

  it('provenance.verificationMethod is set after verification', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'corroborating-evidence', 'Site diary confirms.', 2);

    expect(store.facts[0].provenance.verificationMethod).toBe('corroborating-evidence');
  });

  it('provenance.verificationReason is set after verification', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Builder confirmed via WhatsApp.', 2);

    expect(store.facts[0].provenance.verificationReason).toBe('Builder confirmed via WhatsApp.');
  });

  it('provenance.verificationStatus is "verified" after verification', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    expect(store.facts[0].provenance.verificationStatus).toBe('verified');
  });

  it('isVerified() returns true after verification', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    expect(isVerified(store.facts[0].status)).toBe(true);
  });

  it('getVerifiedFacts() returns the fact after verification', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;

    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    expect(getVerifiedFacts(store)).toHaveLength(1);
    expect(getDeclaredFacts(store)).toHaveLength(0);
  });

  it('verifyFact() with unknown factId returns the store unchanged', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const before = store.facts[0].status;

    const unchanged = verifyFact(store, 'nonexistent-id', 'value', 'human-override', 'reason', 2);

    expect(unchanged.facts[0].status).toBe(before);
  });

  it('getVerifiedFact() returns the verified fact by factType and taskId', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;
    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    const found = getVerifiedFact(store, 'task-start-date', TASK_ID);
    expect(found).not.toBeNull();
    expect(found!.status).toBe('verified');
  });

  it('getVerifiedFact() returns null when no verified fact exists', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    // Not verified yet
    const found = getVerifiedFact(store, 'task-start-date', TASK_ID);
    expect(found).toBeNull();
  });
});

// ─── TEST 4: A declaration does not automatically overwrite a VERIFIED fact ───

describe('Test 4 — declaration does not automatically overwrite a VERIFIED fact', () => {
  it('a second declaration of the same factType does not change the verified fact', () => {
    let store = makeStore();

    // First declaration + verification
    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    // Second declaration with a different value
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);

    // The verified fact is unchanged
    const verifiedFact = store.facts.find(f => f.id === firstFactId);
    expect(verifiedFact!.status).toBe('verified');
    expect(verifiedFact!.verifiedValue).toBe('Monday 6 October');
  });

  it('the new declaration is retained alongside the verified fact', () => {
    let store = makeStore();

    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);

    // Both facts exist
    expect(store.facts).toHaveLength(2);
    const newFact = store.facts.find(f => f.id !== firstFactId);
    expect(newFact!.declaredValue).toBe('Wednesday 8 October');
    expect(newFact!.status).toBe('declared');
  });

  it('verifyFact() is required to promote a fact — it cannot happen implicitly', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);

    // No call to verifyFact() — status must remain 'declared'
    expect(store.facts[0].status).toBe('declared');
    expect(store.facts[0].verifiedValue).toBeNull();
  });
});

// ─── TEST 5: A conflicting declaration and verified fact is detected ──────────

describe('Test 5 — conflicting declaration and verified fact is detected', () => {
  it('detectConflict() records a ProvenanceConflict when values differ', () => {
    let store = makeStore();

    // Declare and verify the original fact
    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    // New conflicting declaration
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    const newFactId = store.facts[1].id;

    // Detect conflict
    store = detectConflict(store, newFactId, 3);

    expect(store.conflicts).toHaveLength(1);
    expect(store.conflicts[0].verifiedFactId).toBe(firstFactId);
    expect(store.conflicts[0].conflictingFactId).toBe(newFactId);
    expect(store.conflicts[0].resolved).toBe(false);
  });

  it('both the verified fact and the conflicting declaration are flagged', () => {
    let store = makeStore();

    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    const newFactId = store.facts[1].id;
    store = detectConflict(store, newFactId, 3);

    const verifiedFact = store.facts.find(f => f.id === firstFactId)!;
    const conflictingFact = store.facts.find(f => f.id === newFactId)!;

    expect(verifiedFact.hasConflict).toBe(true);
    expect(conflictingFact.hasConflict).toBe(true);
    expect(verifiedFact.conflictId).toBe(store.conflicts[0].id);
    expect(conflictingFact.conflictId).toBe(store.conflicts[0].id);
  });

  it('the verified fact is NOT overwritten by the conflicting declaration', () => {
    let store = makeStore();

    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    const newFactId = store.facts[1].id;
    store = detectConflict(store, newFactId, 3);

    const verifiedFact = store.facts.find(f => f.id === firstFactId)!;
    expect(verifiedFact.status).toBe('verified');
    expect(verifiedFact.verifiedValue).toBe('Monday 6 October');
  });

  it('getOpenConflicts() returns the unresolved conflict', () => {
    let store = makeStore();

    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    store = detectConflict(store, store.facts[1].id, 3);

    expect(getOpenConflicts(store)).toHaveLength(1);
  });

  it('resolveConflict() marks the conflict as resolved', () => {
    let store = makeStore();

    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    store = detectConflict(store, store.facts[1].id, 3);

    const conflictId = store.conflicts[0].id;
    store = resolveConflict(store, conflictId, 'Builder confirmed Monday 6 October is correct.', 4);

    expect(store.conflicts[0].resolved).toBe(true);
    expect(store.conflicts[0].resolutionNotes).toBe('Builder confirmed Monday 6 October is correct.');
    expect(store.conflicts[0].resolvedAtTurn).toBe(4);
    expect(getOpenConflicts(store)).toHaveLength(0);
  });

  it('detectConflict() does NOT flag a conflict when values match', () => {
    let store = makeStore();

    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    // Same value — no conflict
    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 3);
    store = detectConflict(store, store.facts[1].id, 3);

    expect(store.conflicts).toHaveLength(0);
  });

  it('detectConflict() does NOT flag a conflict against a DECLARED (not verified) fact', () => {
    let store = makeStore();

    // First fact is declared but NOT verified
    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);

    // Second declaration with different value
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 2);
    store = detectConflict(store, store.facts[1].id, 2);

    // No conflict — neither fact is verified
    expect(store.conflicts).toHaveLength(0);
  });

  it('conflict description is factual and non-accusatory', () => {
    let store = makeStore();

    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    store = detectConflict(store, store.facts[1].id, 3);

    const conflict = store.conflicts[0];
    expect(conflict.description).toContain('Monday 6 October');
    expect(conflict.description).toContain('Wednesday 8 October');
    expect(conflict.description).toContain('Human resolution required');
    // Must not contain accusatory language
    expect(conflict.description).not.toMatch(/fault|blame|wrong|lied|incorrect/i);
  });
});

// ─── TEST 6: Unknown verification information is not invented ─────────────────

describe('Test 6 — unknown verification information is not invented', () => {
  it('null sourceParticipantId is preserved as null', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration({ sourceParticipantId: null }), 1);
    expect(updated.facts[0].provenance.sourceParticipantId).toBeNull();
  });

  it('null sourceParticipantRole is preserved as null', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration({ sourceParticipantRole: null }), 1);
    expect(updated.facts[0].provenance.sourceParticipantRole).toBeNull();
  });

  it('null channel is preserved as null', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration({ channel: null }), 1);
    expect(updated.facts[0].provenance.channel).toBeNull();
  });

  it('null timestamp is preserved as null', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration({ timestamp: null }), 1);
    expect(updated.facts[0].provenance.timestamp).toBeNull();
  });

  it('null originalStatement is preserved as null', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration({ originalStatement: null }), 1);
    expect(updated.facts[0].provenance.originalStatement).toBeNull();
  });

  it('null confidence is preserved as null', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration({ confidence: null }), 1);
    expect(updated.facts[0].provenance.confidence).toBeNull();
  });

  it('verificationMethod is null before verification — never invented', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.verificationMethod).toBeNull();
  });

  it('verificationReason is null before verification — never invented', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration(), 1);
    expect(updated.facts[0].provenance.verificationReason).toBeNull();
  });

  it('"I think Friday should be okay" is stored as DECLARED — not as a confirmed date', () => {
    const store = makeStore();
    const updated = declareFact(store, baseDeclaration({
      originalStatement: 'I think Friday should be okay.',
      declaredValue:     'Friday',
    }), 1);

    const fact = updated.facts[0];
    expect(fact.status).toBe('declared');
    expect(fact.verifiedValue).toBeNull();
    // The original hedged statement is preserved verbatim
    expect(fact.provenance.originalStatement).toBe('I think Friday should be okay.');
  });
});

// ─── TEST 7: Serialisation preserves the new information ─────────────────────

describe('Test 7 — serialisation preserves the new information', () => {
  it('serializeDeclaredFacts() produces a JSON-round-trippable object', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;
    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    const serialized = serializeDeclaredFacts(store);
    const json = JSON.stringify(serialized);
    const parsed = JSON.parse(json) as DeclaredFactsStore;

    expect(parsed.facts).toHaveLength(1);
    expect(parsed.facts[0].status).toBe('verified');
    expect(parsed.facts[0].verifiedValue).toBe('Monday 6 October');
  });

  it('serialisation preserves provenance fields', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);

    const serialized = serializeDeclaredFacts(store);
    const json = JSON.stringify(serialized);
    const parsed = JSON.parse(json) as DeclaredFactsStore;

    expect(parsed.facts[0].provenance.originalStatement).toBe('I think Friday should be okay.');
    expect(parsed.facts[0].provenance.channel).toBe('ask-it');
    expect(parsed.facts[0].provenance.sourceParticipantId).toBe(PARTICIPANT_ID);
  });

  it('serialisation preserves conflicts', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    store = detectConflict(store, store.facts[1].id, 3);

    const serialized = serializeDeclaredFacts(store);
    const json = JSON.stringify(serialized);
    const parsed = JSON.parse(json) as DeclaredFactsStore;

    expect(parsed.conflicts).toHaveLength(1);
    expect(parsed.conflicts[0].resolved).toBe(false);
  });

  it('serialisation preserves nextFactSequence and nextConflictSequence', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    store = declareFact(store, baseDeclaration({ factType: 'scope-item', declaredValue: 'chimney' }), 2);

    const serialized = serializeDeclaredFacts(store);
    expect(serialized.nextFactSequence).toBe(2);
  });

  it('declaredFacts field on MultiTradeProjectState survives serializeProject()', () => {
    let project = makeProject();
    let store = createEmptyStore();
    store = declareFact(store, baseDeclaration(), 1);
    project = { ...project, declaredFacts: store };

    const serialized = serializeProject(project);
    expect(serialized.declaredFacts).toBeDefined();
    expect(serialized.declaredFacts!.facts).toHaveLength(1);
  });
});

// ─── TEST 8: Deserialisation restores it correctly ───────────────────────────

describe('Test 8 — deserialisation restores correctly', () => {
  it('deserializeDeclaredFacts() restores a serialised store', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;
    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);

    const serialized = serializeDeclaredFacts(store);
    const restored = deserializeDeclaredFacts(serialized);

    expect(restored.facts).toHaveLength(1);
    expect(restored.facts[0].status).toBe('verified');
    expect(restored.facts[0].verifiedValue).toBe('Monday 6 October');
    expect(restored.facts[0].provenance.originalStatement).toBe('I think Friday should be okay.');
  });

  it('deserializeDeclaredFacts() restores conflicts', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration({ declaredValue: 'Monday 6 October' }), 1);
    const firstFactId = store.facts[0].id;
    store = verifyFact(store, firstFactId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);
    store = declareFact(store, baseDeclaration({ declaredValue: 'Wednesday 8 October' }), 3);
    store = detectConflict(store, store.facts[1].id, 3);

    const restored = deserializeDeclaredFacts(serializeDeclaredFacts(store));
    expect(restored.conflicts).toHaveLength(1);
    expect(restored.conflicts[0].verifiedFactId).toBe(firstFactId);
  });

  it('deserializeDeclaredFacts() restores nextFactSequence', () => {
    let store = makeStore();
    store = declareFact(store, baseDeclaration(), 1);
    store = declareFact(store, baseDeclaration({ factType: 'scope-item', declaredValue: 'chimney' }), 2);

    const restored = deserializeDeclaredFacts(serializeDeclaredFacts(store));
    expect(restored.nextFactSequence).toBe(2);
  });
});

// ─── TEST 9: Existing projects without the new fields still load safely ───────

describe('Test 9 — existing projects without new fields load safely', () => {
  it('deserializeDeclaredFacts(null) returns an empty store', () => {
    const store = deserializeDeclaredFacts(null);
    expect(store.facts).toHaveLength(0);
    expect(store.conflicts).toHaveLength(0);
    expect(store.nextFactSequence).toBe(0);
    expect(store.nextConflictSequence).toBe(0);
  });

  it('deserializeDeclaredFacts(undefined) returns an empty store', () => {
    const store = deserializeDeclaredFacts(undefined);
    expect(store.facts).toHaveLength(0);
    expect(store.conflicts).toHaveLength(0);
  });

  it('deserializeDeclaredFacts({}) returns an empty store', () => {
    const store = deserializeDeclaredFacts({});
    expect(store.facts).toHaveLength(0);
    expect(store.conflicts).toHaveLength(0);
    expect(store.nextFactSequence).toBe(0);
  });

  it('deserializeDeclaredFacts with partial data fills missing arrays safely', () => {
    const partial = { facts: [], nextFactSequence: 3 };
    const store = deserializeDeclaredFacts(partial);
    expect(store.facts).toHaveLength(0);
    expect(store.conflicts).toHaveLength(0);
    expect(store.nextFactSequence).toBe(3);
    expect(store.nextConflictSequence).toBe(0);
  });

  it('deserializeProject() loads an existing project without declaredFacts safely', () => {
    const raw = {
      id: 'proj-old-0',
      name: 'Old Project',
      address: '1 Old Road',
      participants: [{ id: 'part-0', role: 'homeowner', tradeType: 'homeowner', name: 'Smith', contactRef: null, active: true, addedAtTurn: 0, notes: null }],
      tasks: [],
      dependencies: [],
      issues: [],
      events: [],
      programmeStatus: 'unknown',
      createdAtTurn: 0,
      lastUpdatedAtTurn: 0,
      nextEventSequence: 1,
      notes: null,
      // No declaredFacts field — simulates an existing project
    };

    const project = deserializeProject(raw);
    expect(project).not.toBeNull();
    expect(project!.id).toBe('proj-old-0');
    // declaredFacts is absent — that is safe; callers use ?? null guard
    expect(project!.declaredFacts).toBeUndefined();
  });

  it('createEmptyStore() always returns a valid empty store', () => {
    const store = createEmptyStore();
    expect(store.facts).toEqual([]);
    expect(store.conflicts).toEqual([]);
    expect(store.nextFactSequence).toBe(0);
    expect(store.nextConflictSequence).toBe(0);
  });

  it('a project with declaredFacts: undefined still allows safe store access via ?? guard', () => {
    const project = makeProject(); // no declaredFacts set
    const store = deserializeDeclaredFacts(project.declaredFacts ?? null);
    expect(store.facts).toHaveLength(0);
  });
});

// ─── TEST 10: Existing Project Brain dependency behaviour remains unchanged ───

describe('Test 10 — existing Project Brain dependency behaviour unchanged', () => {
  it('createProject() still creates a project with homeowner as first participant', () => {
    const project = makeProject();
    expect(project.participants).toHaveLength(1);
    expect(project.participants[0].role).toBe('homeowner');
  });

  it('addTask() + addDependency() + updateTaskStatus() cascade still works', () => {
    let project = makeProject();
    const homeownerId = project.participants[0].id;

    project = addTask(project, {
      description: 'Scaffold erection',
      ownerParticipantId: homeownerId,
      tradeType: 'scaffolder',
      plannedStart: 'Monday 6 October',
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);

    project = addTask(project, {
      description: 'Roofing works',
      ownerParticipantId: homeownerId,
      tradeType: 'roofer',
      plannedStart: null,
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);

    const scaffoldTaskId = project.tasks[0].id;
    const roofingTaskId  = project.tasks[1].id;

    project = addDependency(
      project,
      scaffoldTaskId,
      roofingTaskId,
      'Roofing cannot start until scaffold is erected.',
      1,
    );

    expect(project.dependencies).toHaveLength(1);
    expect(project.dependencies[0].status).toBe('pending');

    // Complete scaffold — dependency should become 'met'
    project = updateTaskStatus(project, scaffoldTaskId, 'completed', {}, 2);

    const dep = project.dependencies[0];
    expect(dep.status).toBe('met');
  });

  it('detectDependencyRisks() still flags programme risk when prerequisite is delayed', () => {
    let project = makeProject();
    const homeownerId = project.participants[0].id;

    project = addTask(project, {
      description: 'Scaffold erection',
      ownerParticipantId: homeownerId,
      tradeType: 'scaffolder',
      plannedStart: null,
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);

    project = addTask(project, {
      description: 'Roofing works',
      ownerParticipantId: homeownerId,
      tradeType: 'roofer',
      plannedStart: null,
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);

    const scaffoldTaskId = project.tasks[0].id;
    const roofingTaskId  = project.tasks[1].id;

    project = addDependency(project, scaffoldTaskId, roofingTaskId, 'Roofing waits on scaffold.', 1);

    // Delay the scaffold
    project = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);

    const dep = project.dependencies[0];
    expect(dep.status).toBe('at-risk');
    expect(dep.riskFlagged).toBe(true);

    const risks = project.events.filter(e => e.eventType === 'programme-risk-flagged');
    expect(risks.length).toBeGreaterThan(0);
  });

  it('detectDependencyRisks() is unaffected by the presence of declaredFacts on the project', () => {
    let project = makeProject();
    const homeownerId = project.participants[0].id;

    // Attach a declaredFacts store to the project
    let store = createEmptyStore();
    store = declareFact(store, baseDeclaration(), 1);
    project = { ...project, declaredFacts: store };

    project = addTask(project, {
      description: 'Scaffold erection',
      ownerParticipantId: homeownerId,
      tradeType: 'scaffolder',
      plannedStart: null,
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);

    project = addTask(project, {
      description: 'Roofing works',
      ownerParticipantId: homeownerId,
      tradeType: 'roofer',
      plannedStart: null,
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);

    const scaffoldTaskId = project.tasks[0].id;
    const roofingTaskId  = project.tasks[1].id;

    project = addDependency(project, scaffoldTaskId, roofingTaskId, 'Roofing waits on scaffold.', 1);
    project = updateTaskStatus(project, scaffoldTaskId, 'completed', {}, 2);

    // Dependency cascade still works correctly
    expect(project.dependencies[0].status).toBe('met');
    // declaredFacts is still present and untouched
    expect(project.declaredFacts!.facts).toHaveLength(1);
  });

  it('serializeProject() + deserializeProject() round-trip preserves declaredFacts', () => {
    let project = makeProject();
    let store = createEmptyStore();
    store = declareFact(store, baseDeclaration(), 1);
    const factId = store.facts[0].id;
    store = verifyFact(store, factId, 'Monday 6 October', 'participant-confirmation', 'Confirmed.', 2);
    project = { ...project, declaredFacts: store };

    const serialized = serializeProject(project);
    const restored = deserializeProject(serialized);

    expect(restored).not.toBeNull();
    expect(restored!.declaredFacts).toBeDefined();
    expect(restored!.declaredFacts!.facts[0].status).toBe('verified');
    expect(restored!.declaredFacts!.facts[0].verifiedValue).toBe('Monday 6 October');
  });
});
