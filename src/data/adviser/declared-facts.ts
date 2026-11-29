/**
 * Declared Facts Engine
 *
 * Pure functions for managing the declared/verified fact lifecycle.
 *
 * FLOW:
 *   Human message
 *   ↓
 *   Interpretation / extraction
 *   ↓
 *   declareFact()          ← creates a DECLARED fact with full provenance
 *   ↓
 *   Authority + evidence + conflict checks
 *   ↓
 *   verifyFact()           ← promotes to VERIFIED (only when appropriate)
 *   ↓
 *   VERIFIED project state
 *   ↓
 *   Existing deterministic Brain logic (dependency cascade, etc.)
 *
 * RULES:
 * - declareFact() never promotes to VERIFIED automatically.
 * - verifyFact() must be called explicitly with a reason.
 * - A new declaration that conflicts with a verified fact is detected by
 *   detectConflict() and recorded — never silently overwritten.
 * - All functions are pure (no side effects beyond the store they return).
 * - No external dependencies. No npm packages.
 *
 * BACKWARD COMPATIBILITY:
 * - deserializeDeclaredFacts() returns a safe empty store for null/undefined input.
 * - Existing projects without this data continue loading safely.
 */

import type {
  DeclaredFact,
  DeclaredFactsStore,
  FactProvenance,
  ProvenanceConflict,
  VerificationMethod,
  VerificationStatus,
} from './provenance';

// ─── ID GENERATION ────────────────────────────────────────────────────────────

function makeFactId(counter: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  return `fact-${ts}-${counter}`;
}

function makeConflictId(counter: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  return `conflict-${ts}-${counter}`;
}

// ─── EMPTY STORE ──────────────────────────────────────────────────────────────

/**
 * Create an empty DeclaredFactsStore.
 * Used when initialising a new project or as a safe default.
 */
export function createEmptyStore(): DeclaredFactsStore {
  return {
    facts: [],
    conflicts: [],
    nextFactSequence: 0,
    nextConflictSequence: 0,
  };
}

// ─── DECLARE FACT ─────────────────────────────────────────────────────────────

/**
 * Record a new DECLARED fact with full provenance.
 *
 * A participant saying something does NOT make it verified.
 * The fact starts as DECLARED and must be explicitly verified.
 *
 * Returns a new store — never mutates the original.
 * Never invents provenance. Unknown values must be passed as null.
 *
 * @param store          The current facts store
 * @param params         Fact details and provenance
 * @param turnIndex      The conversation turn at which this was declared
 */
export function declareFact(
  store: DeclaredFactsStore,
  params: {
    factType: string;
    declaredValue: string;
    sourceParticipantId: string | null;
    sourceParticipantRole: string | null;
    channel: string | null;
    timestamp: string | null;
    originalStatement: string | null;
    projectId: string | null;
    relatedTaskId: string | null;
    confidence: number | null;
  },
  turnIndex: number,
): DeclaredFactsStore {
  const factId = makeFactId(store.nextFactSequence);

  const provenance: FactProvenance = {
    sourceParticipantId:   params.sourceParticipantId,
    sourceParticipantRole: params.sourceParticipantRole,
    channel:               params.channel,
    timestamp:             params.timestamp,
    originalStatement:     params.originalStatement,
    projectId:             params.projectId,
    relatedTaskId:         params.relatedTaskId,
    factId,
    verificationStatus:    'declared',
    verificationMethod:    null,
    verificationReason:    null,
    confidence:            params.confidence,
  };

  const fact: DeclaredFact = {
    id:              factId,
    factType:        params.factType,
    declaredValue:   params.declaredValue,
    verifiedValue:   null,
    status:          'declared',
    provenance,
    declaredAtTurn:  turnIndex,
    verifiedAtTurn:  null,
    hasConflict:     false,
    conflictId:      null,
  };

  return {
    ...store,
    facts: [...store.facts, fact],
    nextFactSequence: store.nextFactSequence + 1,
  };
}

// ─── VERIFY FACT ──────────────────────────────────────────────────────────────

/**
 * Promote a DECLARED fact to VERIFIED.
 *
 * Must be called explicitly with a verification method and reason.
 * The AI interpretation layer must NOT call this automatically —
 * it requires a deliberate authority/evidence check.
 *
 * Returns a new store — never mutates the original.
 * Returns the store unchanged if the factId is not found.
 *
 * @param store              The current facts store
 * @param factId             The fact to verify
 * @param verifiedValue      The confirmed value (may equal declaredValue)
 * @param verificationMethod How it was verified
 * @param verificationReason Plain-English reason
 * @param turnIndex          The turn at which verification occurred
 */
export function verifyFact(
  store: DeclaredFactsStore,
  factId: string,
  verifiedValue: string,
  verificationMethod: VerificationMethod,
  verificationReason: string,
  turnIndex: number,
): DeclaredFactsStore {
  const fact = store.facts.find(f => f.id === factId);
  if (!fact) return store;

  const updatedProvenance: FactProvenance = {
    ...fact.provenance,
    verificationStatus: 'verified',
    verificationMethod,
    verificationReason,
  };

  const updatedFact: DeclaredFact = {
    ...fact,
    status:          'verified',
    verifiedValue,
    verifiedAtTurn:  turnIndex,
    provenance:      updatedProvenance,
  };

  return {
    ...store,
    facts: store.facts.map(f => f.id === factId ? updatedFact : f),
  };
}

// ─── DETECT CONFLICT ──────────────────────────────────────────────────────────

/**
 * Check whether a new declaration conflicts with an existing verified fact
 * of the same factType and relatedTaskId (or projectId when taskId is null).
 *
 * If a conflict is detected:
 * - Both facts are retained.
 * - A ProvenanceConflict is recorded.
 * - Both facts are flagged with hasConflict = true.
 * - Downstream mutation is prevented (the caller must not apply the new
 *   declaration to verified project state until the conflict is resolved).
 *
 * Returns a new store — never mutates the original.
 * Returns the store unchanged if no conflict is detected.
 *
 * @param store          The current facts store (must already contain the new fact)
 * @param newFactId      The ID of the newly declared fact to check
 * @param turnIndex      The turn at which the check is performed
 */
export function detectConflict(
  store: DeclaredFactsStore,
  newFactId: string,
  turnIndex: number,
): DeclaredFactsStore {
  const newFact = store.facts.find(f => f.id === newFactId);
  if (!newFact) return store;

  // Find an existing VERIFIED fact of the same type targeting the same scope
  const conflictingVerified = store.facts.find(f =>
    f.id !== newFactId &&
    f.status === 'verified' &&
    f.factType === newFact.factType &&
    f.provenance.relatedTaskId === newFact.provenance.relatedTaskId &&
    f.provenance.projectId === newFact.provenance.projectId &&
    f.verifiedValue !== newFact.declaredValue
  );

  if (!conflictingVerified) return store;

  const conflictId = makeConflictId(store.nextConflictSequence);

  const conflict: ProvenanceConflict = {
    id:                conflictId,
    verifiedFactId:    conflictingVerified.id,
    conflictingFactId: newFact.id,
    description:
      `Conflict on "${newFact.factType}": ` +
      `verified value is "${conflictingVerified.verifiedValue}", ` +
      `new declaration is "${newFact.declaredValue}". ` +
      `Human resolution required.`,
    resolved:          false,
    resolutionNotes:   null,
    detectedAtTurn:    turnIndex,
    resolvedAtTurn:    null,
  };

  // Flag both facts
  const updatedFacts = store.facts.map(f => {
    if (f.id === newFact.id) {
      return { ...f, hasConflict: true, conflictId };
    }
    if (f.id === conflictingVerified.id) {
      return { ...f, hasConflict: true, conflictId };
    }
    return f;
  });

  return {
    ...store,
    facts: updatedFacts,
    conflicts: [...store.conflicts, conflict],
    nextConflictSequence: store.nextConflictSequence + 1,
  };
}

// ─── RESOLVE CONFLICT ─────────────────────────────────────────────────────────

/**
 * Mark a conflict as resolved by a human.
 *
 * Returns a new store — never mutates the original.
 * Returns the store unchanged if the conflictId is not found.
 *
 * @param store            The current facts store
 * @param conflictId       The conflict to resolve
 * @param resolutionNotes  Plain-English resolution notes
 * @param turnIndex        The turn at which resolution occurred
 */
export function resolveConflict(
  store: DeclaredFactsStore,
  conflictId: string,
  resolutionNotes: string,
  turnIndex: number,
): DeclaredFactsStore {
  const conflict = store.conflicts.find(c => c.id === conflictId);
  if (!conflict) return store;

  const updatedConflict: ProvenanceConflict = {
    ...conflict,
    resolved:        true,
    resolutionNotes,
    resolvedAtTurn:  turnIndex,
  };

  return {
    ...store,
    conflicts: store.conflicts.map(c => c.id === conflictId ? updatedConflict : c),
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Return all DECLARED (not yet verified) facts.
 */
export function getDeclaredFacts(store: DeclaredFactsStore): DeclaredFact[] {
  return store.facts.filter(f => f.status === 'declared');
}

/**
 * Return all VERIFIED facts.
 */
export function getVerifiedFacts(store: DeclaredFactsStore): DeclaredFact[] {
  return store.facts.filter(f => f.status === 'verified');
}

/**
 * Return all open (unresolved) conflicts.
 */
export function getOpenConflicts(store: DeclaredFactsStore): ProvenanceConflict[] {
  return store.conflicts.filter(c => !c.resolved);
}

/**
 * Return all facts for a given task ID.
 */
export function getFactsForTask(
  store: DeclaredFactsStore,
  taskId: string,
): DeclaredFact[] {
  return store.facts.filter(f => f.provenance.relatedTaskId === taskId);
}

/**
 * Return the verified fact for a given factType and taskId, if any.
 * Returns null when no verified fact exists.
 */
export function getVerifiedFact(
  store: DeclaredFactsStore,
  factType: string,
  taskId: string | null,
): DeclaredFact | null {
  return store.facts.find(
    f => f.status === 'verified' &&
         f.factType === factType &&
         f.provenance.relatedTaskId === taskId
  ) ?? null;
}

// ─── SERIALISATION ────────────────────────────────────────────────────────────

/**
 * Serialise a DeclaredFactsStore to a plain JSON-compatible object.
 * Safe to store in session storage or transmit over any channel.
 */
export function serializeDeclaredFacts(store: DeclaredFactsStore): DeclaredFactsStore {
  return JSON.parse(JSON.stringify(store)) as DeclaredFactsStore;
}

/**
 * Deserialise a DeclaredFactsStore from a plain JSON-compatible object.
 *
 * Returns a safe empty store for null, undefined, or malformed input.
 * Existing projects without this data continue loading safely.
 */
export function deserializeDeclaredFacts(raw: unknown): DeclaredFactsStore {
  if (!raw || typeof raw !== 'object') return createEmptyStore();
  const obj = raw as Record<string, unknown>;
  return {
    facts:                 Array.isArray(obj.facts)     ? (obj.facts as DeclaredFact[])         : [],
    conflicts:             Array.isArray(obj.conflicts) ? (obj.conflicts as ProvenanceConflict[]) : [],
    nextFactSequence:      typeof obj.nextFactSequence     === 'number' ? obj.nextFactSequence     : 0,
    nextConflictSequence:  typeof obj.nextConflictSequence === 'number' ? obj.nextConflictSequence : 0,
  };
}

// ─── VERIFICATION STATUS GUARD ────────────────────────────────────────────────

/**
 * Type guard: returns true when the given status is 'verified'.
 */
export function isVerified(status: VerificationStatus): boolean {
  return status === 'verified';
}

/**
 * Type guard: returns true when the given status is 'declared'.
 */
export function isDeclared(status: VerificationStatus): boolean {
  return status === 'declared';
}
