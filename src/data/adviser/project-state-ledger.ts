/**
 * Project-State Ledger
 *
 * The authoritative ledger for construction facts.
 *
 * CORE PRINCIPLE: SIMPLE ON THE OUTSIDE. STRICT ON THE INSIDE.
 *
 * Every important construction fact is stored with:
 *   - attribute name
 *   - current value
 *   - previous value(s) — never destroyed
 *   - source of each value
 *   - evidence reference where applicable
 *   - contributor identity
 *   - contributor role
 *   - timestamp
 *   - verification level
 *   - confidence / status
 *   - reason for change
 *   - superseded status
 *   - affected dependencies
 *   - whether human review is required
 *   - whether the value is AUTHORITATIVE, PROVISIONAL, or DISPUTED
 *
 * CONFLICT MODEL:
 * When two or more sources disagree, the ledger does NOT:
 *   - silently choose a winner
 *   - average conflicting values
 *   - hide the disagreement
 *   - treat newest = correct
 *
 * Instead, the fact enters CONFLICTED state with all evidence retained.
 * A human decision gate is raised. Downstream automation is blocked.
 *
 * EVIDENCE CATEGORIES:
 *   USER_CLAIM          — participant stated it; unverified
 *   AI_INFERENCE        — inferred by the Brain; not a physical measurement
 *   IMAGE_ESTIMATE      — derived from image; scale may be unreliable
 *   USER_CALIBRATED_MEASUREMENT — user set a scale reference; better than estimate
 *   TRADE_VERIFIED      — verified by a trade professional on site
 *   PHYSICAL_SURVEY     — physically measured on site (laser, tape, etc.)
 *   DESIGN_DOCUMENT     — from a drawing, specification, or design document
 *   GEOSPATIAL_DATA     — from mapping/satellite data
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 *
 * No external dependencies. No npm packages. Pure types and pure functions.
 */

// ─── EVIDENCE CATEGORY ────────────────────────────────────────────────────────

/**
 * The category of evidence that supports a construction fact.
 *
 * These are ordered from weakest to strongest.
 * A highly confident AI inference is still AI_INFERENCE.
 * A physically measured value is a different class of evidence entirely.
 */
export type EvidenceCategory =
  | 'USER_CLAIM'
  | 'AI_INFERENCE'
  | 'IMAGE_ESTIMATE'
  | 'PHOTOGRAPHIC_EVIDENCE'
  | 'USER_CALIBRATED_MEASUREMENT'
  | 'TRADE_VERIFIED'
  | 'PHYSICAL_SURVEY'
  | 'DESIGN_DOCUMENT'
  | 'GEOSPATIAL_DATA';

/**
 * Numeric rank for each evidence category.
 * Higher = stronger evidence.
 * Used only for display ordering — never for automatic conflict resolution.
 */
export const EVIDENCE_RANK: Record<EvidenceCategory, number> = {
  USER_CLAIM: 1,
  AI_INFERENCE: 2,
  IMAGE_ESTIMATE: 3,
  PHOTOGRAPHIC_EVIDENCE: 3,   // Same tier as IMAGE_ESTIMATE — photo shows something but doesn't prove it
  USER_CALIBRATED_MEASUREMENT: 4,
  TRADE_VERIFIED: 5,
  PHYSICAL_SURVEY: 6,
  DESIGN_DOCUMENT: 5,
  GEOSPATIAL_DATA: 3,
};

// ─── FACT AUTHORITY STATUS ────────────────────────────────────────────────────

/**
 * The authority status of a construction fact.
 *
 * AUTHORITATIVE  — sufficient evidence to treat as confirmed project state.
 *                  Downstream calculations may use this value.
 * PROVISIONAL    — the best available value but not yet confirmed.
 *                  Downstream calculations must be labelled as provisional.
 * DISPUTED       — two or more sources disagree. Downstream automation blocked.
 *                  Human resolution required before this value can be used.
 * UNKNOWN        — no value has been established yet.
 */
export type FactAuthorityStatus =
  | 'AUTHORITATIVE'
  | 'PROVISIONAL'
  | 'DISPUTED'
  | 'UNKNOWN';

// ─── EVIDENCE RECORD ──────────────────────────────────────────────────────────

/**
 * A single piece of evidence supporting a particular value for a fact.
 *
 * Multiple evidence records may exist for the same fact — one per source.
 * Evidence records are NEVER deleted. They are superseded when a better
 * value is established, but the original record remains.
 */
export interface EvidenceRecord {
  /**
   * Stable identifier.
   * Format: 'ev-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The value this evidence supports.
   * Stored as a string to preserve the contributor's exact wording.
   * e.g. "9.2m", "about 9 metres", "three storeys"
   */
  value: string;

  /**
   * The category of this evidence.
   */
  category: EvidenceCategory;

  /**
   * Who supplied this evidence.
   * e.g. "builder", "scaffolder", "architect", "homeowner", "system"
   * null when not known.
   */
  contributor: string | null;

  /**
   * The role of the contributor.
   * e.g. "CUSTOMER", "TRADE", "ARCHITECT", "SYSTEM"
   * null when not known.
   */
  contributorRole: string | null;

  /**
   * ISO 8601 timestamp when this evidence was recorded.
   * null when not available.
   */
  timestamp: string | null;

  /**
   * The original, unmodified statement or document reference.
   * Preserved verbatim — never rewritten.
   * null when not available.
   */
  originalStatement: string | null;

  /**
   * A reference to supporting evidence (document ID, image URL, etc.).
   * null when no external reference exists.
   */
  evidenceReference: string | null;

  /**
   * The turn index at which this evidence was recorded.
   * null when not in a conversation context.
   */
  turnIndex: number | null;

  /**
   * Whether this evidence has been superseded by a higher-authority value.
   * Superseded evidence is retained but not used as the active value.
   */
  superseded: boolean;

  /**
   * The ID of the evidence record that superseded this one, if any.
   * null when not superseded.
   */
  supersededById: string | null;

  /**
   * Plain-English reason why this evidence was superseded.
   * null when not superseded.
   */
  supersededReason: string | null;
}

// ─── CONSTRUCTION FACT ────────────────────────────────────────────────────────

/**
 * A single construction fact in the Project-State Ledger.
 *
 * A fact represents one named attribute of the project
 * (e.g. "building-height", "rear-elevation-width", "access-type").
 *
 * It holds ALL evidence ever submitted for that attribute.
 * The current active value is derived from the evidence — never invented.
 *
 * When sources disagree, the fact enters DISPUTED state.
 * The system does NOT resolve disputes automatically.
 */
export interface ConstructionFact {
  /**
   * Stable identifier.
   * Format: 'cfact-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The attribute this fact describes.
   * Use kebab-case: e.g. 'building-height', 'access-type', 'rear-return'
   */
  attribute: string;

  /**
   * Human-readable label for this attribute.
   * e.g. "Building height", "Access type", "Rear return"
   */
  label: string;

  /**
   * The current active value.
   * null when no value has been established (UNKNOWN status).
   * When DISPUTED, this is null — no single value is authoritative.
   */
  currentValue: string | null;

  /**
   * All evidence records for this fact, in chronological order.
   * Append-only — never deleted.
   */
  evidence: EvidenceRecord[];

  /**
   * The authority status of this fact.
   */
  authorityStatus: FactAuthorityStatus;

  /**
   * Whether human review is currently required for this fact.
   * Set to true when the fact enters DISPUTED state or when
   * a decision gate is raised.
   */
  requiresHumanReview: boolean;

  /**
   * The IDs of downstream dependencies that are affected when this fact changes.
   * These are advisory — the delta engine classifies each consequence.
   */
  affectedDependencies: string[];

  /**
   * Whether this fact is safety-critical.
   * Safety-critical facts trigger stricter decision gates.
   */
  safetyCritical: boolean;

  /**
   * ISO 8601 timestamp when this fact was first created.
   */
  createdAt: string;

  /**
   * ISO 8601 timestamp when this fact was last updated.
   */
  updatedAt: string;

  /**
   * Notes about this fact.
   * e.g. "Customer used 'about' — treat as approximate"
   */
  notes: string | null;
}

// ─── FACT CONFLICT ────────────────────────────────────────────────────────────

/**
 * An explicit conflict between two or more evidence records for the same fact.
 *
 * Created when a new evidence record disagrees with an existing one.
 * The system does NOT resolve conflicts. A human must.
 *
 * All conflicting values are retained. None is silently discarded.
 */
export interface FactConflict {
  /**
   * Stable identifier.
   * Format: 'fconflict-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The fact this conflict belongs to.
   */
  factId: string;

  /**
   * The attribute name (for display without needing to look up the fact).
   */
  attribute: string;

  /**
   * Human-readable label.
   */
  label: string;

  /**
   * All conflicting evidence records, in the order they were received.
   * At least two entries.
   */
  conflictingEvidence: EvidenceRecord[];

  /**
   * Plain-English description of the conflict.
   * Factual — never accusatory.
   * e.g. "Building height: builder states 8.7m, scaffolder states 9.2m,
   *        architect drawing shows 9.0m."
   */
  description: string;

  /**
   * Whether this conflict has been resolved by a human.
   */
  resolved: boolean;

  /**
   * The evidence record ID that was chosen as the resolution, if resolved.
   * null when not yet resolved.
   */
  resolvedToEvidenceId: string | null;

  /**
   * Plain-English resolution notes.
   * null when not yet resolved.
   */
  resolutionNotes: string | null;

  /**
   * ISO 8601 timestamp when this conflict was detected.
   */
  detectedAt: string;

  /**
   * ISO 8601 timestamp when this conflict was resolved, if applicable.
   * null when not yet resolved.
   */
  resolvedAt: string | null;

  /**
   * The turn index at which this conflict was detected.
   */
  detectedAtTurn: number | null;
}

// ─── PROJECT-STATE LEDGER ─────────────────────────────────────────────────────

/**
 * The complete Project-State Ledger for a project.
 *
 * Contains all construction facts and all conflicts.
 * Append-only — nothing is ever deleted.
 */
export interface ProjectStateLedger {
  /**
   * The project this ledger belongs to.
   */
  projectId: string;

  /**
   * All construction facts, keyed by attribute name.
   */
  facts: Record<string, ConstructionFact>;

  /**
   * All detected conflicts, in chronological order.
   */
  conflicts: FactConflict[];

  /**
   * Sequential counter for evidence IDs.
   */
  nextEvidenceSequence: number;

  /**
   * Sequential counter for fact IDs.
   */
  nextFactSequence: number;

  /**
   * Sequential counter for conflict IDs.
   */
  nextConflictSequence: number;

  /**
   * ISO 8601 timestamp when this ledger was created.
   */
  createdAt: string;

  /**
   * ISO 8601 timestamp when this ledger was last updated.
   */
  updatedAt: string;
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

function makeEvidenceId(seq: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  return `ev-${ts}-${seq}`;
}

function makeFactId(seq: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  return `cfact-${ts}-${seq}`;
}

function makeConflictId(seq: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  return `fconflict-${ts}-${seq}`;
}

function now(): string {
  return typeof Date !== 'undefined' ? new Date().toISOString() : '1970-01-01T00:00:00.000Z';
}

// ─── LEDGER CREATION ──────────────────────────────────────────────────────────

/**
 * Create an empty Project-State Ledger for a project.
 */
export function createLedger(projectId: string): ProjectStateLedger {
  const ts = now();
  return {
    projectId,
    facts: {},
    conflicts: [],
    nextEvidenceSequence: 1,
    nextFactSequence: 1,
    nextConflictSequence: 1,
    createdAt: ts,
    updatedAt: ts,
  };
}

// ─── RECORD EVIDENCE ──────────────────────────────────────────────────────────

/**
 * Parameters for recording a new piece of evidence for a construction fact.
 */
export interface RecordEvidenceParams {
  /** The attribute this evidence relates to (kebab-case) */
  attribute: string;
  /** Human-readable label for the attribute */
  label: string;
  /** The value this evidence supports */
  value: string;
  /** The category of this evidence */
  category: EvidenceCategory;
  /** Who supplied this evidence */
  contributor: string | null;
  /** The role of the contributor */
  contributorRole: string | null;
  /** The original, unmodified statement */
  originalStatement: string | null;
  /** A reference to supporting evidence */
  evidenceReference: string | null;
  /** The turn index at which this evidence was recorded */
  turnIndex: number | null;
  /** Whether this fact is safety-critical */
  safetyCritical?: boolean;
  /** Downstream dependency IDs affected by this attribute */
  affectedDependencies?: string[];
  /** Notes about this evidence */
  notes?: string | null;
}

/**
 * The result of recording evidence.
 */
export interface RecordEvidenceResult {
  /** The updated ledger */
  ledger: ProjectStateLedger;
  /** The fact that was created or updated */
  fact: ConstructionFact;
  /** The new evidence record */
  evidence: EvidenceRecord;
  /**
   * Whether a conflict was detected.
   * When true, the fact is now in DISPUTED state and a FactConflict
   * has been added to ledger.conflicts.
   */
  conflictDetected: boolean;
  /** The conflict record, if one was created */
  conflict: FactConflict | null;
}

/**
 * Record a new piece of evidence for a construction fact.
 *
 * This is the primary entry point for all new information entering the ledger.
 *
 * RULES:
 * - If no fact exists for this attribute, one is created in PROVISIONAL state.
 * - If a fact exists and the new value agrees with the current value, the
 *   evidence is added as corroboration. Authority may be upgraded.
 * - If a fact exists and the new value DISAGREES with the current value,
 *   a conflict is recorded. The fact enters DISPUTED state.
 *   The system does NOT choose a winner.
 * - If the new evidence has higher authority than the current value AND
 *   there is no conflict, the current value is updated and the old evidence
 *   is marked as superseded.
 *
 * Pure function — returns a new ledger, does not mutate the original.
 */
export function recordEvidence(
  ledger: ProjectStateLedger,
  params: RecordEvidenceParams,
): RecordEvidenceResult {
  let seq = ledger.nextEvidenceSequence;
  let factSeq = ledger.nextFactSequence;
  let conflictSeq = ledger.nextConflictSequence;
  const ts = now();

  // Build the new evidence record
  const newEvidence: EvidenceRecord = {
    id: makeEvidenceId(seq++),
    value: params.value,
    category: params.category,
    contributor: params.contributor,
    contributorRole: params.contributorRole,
    timestamp: ts,
    originalStatement: params.originalStatement,
    evidenceReference: params.evidenceReference,
    turnIndex: params.turnIndex,
    superseded: false,
    supersededById: null,
    supersededReason: null,
  };

  // Get or create the fact
  const existingFact = ledger.facts[params.attribute];

  let updatedFact: ConstructionFact;
  let conflictDetected = false;
  let conflict: FactConflict | null = null;

  if (existingFact === undefined) {
    // First evidence for this attribute — create fact in PROVISIONAL state
    updatedFact = {
      id: makeFactId(factSeq++),
      attribute: params.attribute,
      label: params.label,
      currentValue: params.value,
      evidence: [newEvidence],
      authorityStatus: 'PROVISIONAL',
      requiresHumanReview: false,
      affectedDependencies: params.affectedDependencies ?? [],
      safetyCritical: params.safetyCritical ?? false,
      createdAt: ts,
      updatedAt: ts,
      notes: params.notes ?? null,
    };
  } else {
    // Fact already exists — check for conflict
    const activeEvidence = existingFact.evidence.filter(e => !e.superseded);

    // Determine if the new value conflicts with any active evidence.
    // We check ALL active evidence regardless of currentValue — a fact that
    // is already DISPUTED (currentValue === null) can still receive new
    // conflicting evidence, and all evidence must be retained.
    const conflictingActive = activeEvidence.filter(
      e => e.value !== params.value,
    );

    if (conflictingActive.length > 0) {
      // CONFLICT: new value disagrees with at least one active evidence record
      conflictDetected = true;

      // Build the conflict record with ALL conflicting evidence
      const allConflicting = [...conflictingActive, newEvidence];
      const valueList = allConflicting
        .map(e => `${e.value} (${e.contributor ?? 'unknown'}, ${e.category})`)
        .join('; ');

      conflict = {
        id: makeConflictId(conflictSeq++),
        factId: existingFact.id,
        attribute: params.attribute,
        label: params.label,
        conflictingEvidence: allConflicting,
        description:
          `${params.label}: conflicting values — ${valueList}. ` +
          `Human resolution required before this value can be used.`,
        resolved: false,
        resolvedToEvidenceId: null,
        resolutionNotes: null,
        detectedAt: ts,
        resolvedAt: null,
        detectedAtTurn: params.turnIndex,
      };

      // Fact enters DISPUTED state — currentValue becomes null
      updatedFact = {
        ...existingFact,
        currentValue: null,
        evidence: [...existingFact.evidence, newEvidence],
        authorityStatus: 'DISPUTED',
        requiresHumanReview: true,
        updatedAt: ts,
      };
    } else if (conflictingActive.length === 0) {
      // New value agrees with all active evidence — add as corroboration
      // Upgrade authority if the new evidence is stronger
      const newRank = EVIDENCE_RANK[params.category];
      const maxExistingRank = Math.max(
        ...activeEvidence.map(e => EVIDENCE_RANK[e.category]),
      );

      let newStatus: FactAuthorityStatus = existingFact.authorityStatus;
      if (newRank >= EVIDENCE_RANK['TRADE_VERIFIED'] && newStatus !== 'AUTHORITATIVE') {
        newStatus = 'AUTHORITATIVE';
      }

      updatedFact = {
        ...existingFact,
        evidence: [...existingFact.evidence, newEvidence],
        authorityStatus: newStatus,
        updatedAt: ts,
      };
    } else {
      // No active evidence to conflict with (all superseded) — treat as new
      updatedFact = {
        ...existingFact,
        currentValue: params.value,
        evidence: [...existingFact.evidence, newEvidence],
        authorityStatus: 'PROVISIONAL',
        requiresHumanReview: false,
        updatedAt: ts,
      };
    }
  }

  const updatedLedger: ProjectStateLedger = {
    ...ledger,
    facts: {
      ...ledger.facts,
      [params.attribute]: updatedFact,
    },
    conflicts: conflict !== null
      ? [...ledger.conflicts, conflict]
      : ledger.conflicts,
    nextEvidenceSequence: seq,
    nextFactSequence: factSeq,
    nextConflictSequence: conflictSeq,
    updatedAt: ts,
  };

  return {
    ledger: updatedLedger,
    fact: updatedFact,
    evidence: newEvidence,
    conflictDetected,
    conflict,
  };
}

// ─── RESOLVE CONFLICT ─────────────────────────────────────────────────────────

/**
 * Parameters for resolving a conflict.
 */
export interface ResolveConflictParams {
  /** The ID of the conflict to resolve */
  conflictId: string;
  /** The ID of the evidence record chosen as the resolution */
  resolvedToEvidenceId: string;
  /** Plain-English resolution notes */
  resolutionNotes: string;
  /** The turn index at which this resolution was made */
  turnIndex: number | null;
}

/**
 * Resolve a conflict by choosing one evidence record as authoritative.
 *
 * The chosen evidence record becomes the active value.
 * All other conflicting evidence records are marked as superseded.
 * The fact's authority status is updated based on the chosen evidence.
 *
 * The conflict record is marked as resolved — it is NOT deleted.
 * All evidence is retained.
 *
 * Pure function — returns a new ledger, does not mutate the original.
 */
export function resolveConflict(
  ledger: ProjectStateLedger,
  params: ResolveConflictParams,
): ProjectStateLedger {
  const ts = now();

  const conflict = ledger.conflicts.find(c => c.id === params.conflictId);
  if (conflict === undefined) {
    throw new Error(`Conflict "${params.conflictId}" not found in ledger.`);
  }
  if (conflict.resolved) {
    throw new Error(`Conflict "${params.conflictId}" is already resolved.`);
  }

  const fact = ledger.facts[conflict.attribute];
  if (fact === undefined) {
    throw new Error(`Fact "${conflict.attribute}" not found in ledger.`);
  }

  // Find the chosen evidence record — search the full fact evidence array
  // (not just the conflict's conflictingEvidence, which may be a subset)
  const chosenEvidence = fact.evidence.find(
    e => e.id === params.resolvedToEvidenceId,
  );
  if (chosenEvidence === undefined) {
    throw new Error(
      `Evidence "${params.resolvedToEvidenceId}" not found in fact "${conflict.attribute}".`,
    );
  }

  // Mark all active (non-superseded) evidence that is NOT the chosen record as superseded.
  // This covers multi-source conflicts where the conflict record may only contain a subset.
  const updatedEvidence = fact.evidence.map(e => {
    if (!e.superseded && e.id !== params.resolvedToEvidenceId) {
      return {
        ...e,
        superseded: true,
        supersededById: params.resolvedToEvidenceId,
        supersededReason: `Conflict resolved: ${params.resolutionNotes}`,
      };
    }
    return e;
  });

  // Determine new authority status based on chosen evidence
  const newRank = EVIDENCE_RANK[chosenEvidence.category];
  const newStatus: FactAuthorityStatus =
    newRank >= EVIDENCE_RANK['TRADE_VERIFIED'] ? 'AUTHORITATIVE' : 'PROVISIONAL';

  const updatedFact: ConstructionFact = {
    ...fact,
    currentValue: chosenEvidence.value,
    evidence: updatedEvidence,
    authorityStatus: newStatus,
    requiresHumanReview: false,
    updatedAt: ts,
  };

  const updatedConflict: FactConflict = {
    ...conflict,
    resolved: true,
    resolvedToEvidenceId: params.resolvedToEvidenceId,
    resolutionNotes: params.resolutionNotes,
    resolvedAt: ts,
  };

  return {
    ...ledger,
    facts: {
      ...ledger.facts,
      [conflict.attribute]: updatedFact,
    },
    conflicts: ledger.conflicts.map(c =>
      c.id === params.conflictId ? updatedConflict : c,
    ),
    updatedAt: ts,
  };
}

// ─── PROMOTE TO AUTHORITATIVE ─────────────────────────────────────────────────

/**
 * Promote a PROVISIONAL fact to AUTHORITATIVE.
 *
 * Only valid when the fact is in PROVISIONAL state (not DISPUTED).
 * The caller must supply a reason — this is never automatic.
 *
 * Pure function — returns a new ledger.
 */
export function promoteToAuthoritative(
  ledger: ProjectStateLedger,
  attribute: string,
  reason: string,
  turnIndex: number | null,
): ProjectStateLedger {
  const fact = ledger.facts[attribute];
  if (fact === undefined) {
    throw new Error(`Fact "${attribute}" not found in ledger.`);
  }
  if (fact.authorityStatus === 'DISPUTED') {
    throw new Error(
      `Cannot promote "${attribute}" to AUTHORITATIVE while it is DISPUTED. ` +
      `Resolve the conflict first.`,
    );
  }
  if (fact.authorityStatus === 'UNKNOWN') {
    throw new Error(
      `Cannot promote "${attribute}" to AUTHORITATIVE — no value has been established.`,
    );
  }

  const ts = now();
  const updatedFact: ConstructionFact = {
    ...fact,
    authorityStatus: 'AUTHORITATIVE',
    requiresHumanReview: false,
    updatedAt: ts,
    notes: fact.notes
      ? `${fact.notes} | Promoted to AUTHORITATIVE at turn ${turnIndex ?? '?'}: ${reason}`
      : `Promoted to AUTHORITATIVE at turn ${turnIndex ?? '?'}: ${reason}`,
  };

  return {
    ...ledger,
    facts: { ...ledger.facts, [attribute]: updatedFact },
    updatedAt: ts,
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Get a fact by attribute name.
 * Returns null when the attribute has no recorded evidence.
 */
export function getFact(
  ledger: ProjectStateLedger,
  attribute: string,
): ConstructionFact | null {
  return ledger.facts[attribute] ?? null;
}

/**
 * Get all facts that are currently in DISPUTED state.
 */
export function getDisputedFacts(ledger: ProjectStateLedger): ConstructionFact[] {
  return Object.values(ledger.facts).filter(
    f => f.authorityStatus === 'DISPUTED',
  );
}

/**
 * Get all facts that require human review.
 */
export function getFactsRequiringReview(
  ledger: ProjectStateLedger,
): ConstructionFact[] {
  return Object.values(ledger.facts).filter(f => f.requiresHumanReview);
}

/**
 * Get all unresolved conflicts.
 */
export function getUnresolvedConflicts(ledger: ProjectStateLedger): FactConflict[] {
  return ledger.conflicts.filter(c => !c.resolved);
}

/**
 * Get all evidence records for a fact, in chronological order.
 * Returns an empty array when the attribute has no recorded evidence.
 */
export function getAllEvidence(
  ledger: ProjectStateLedger,
  attribute: string,
): EvidenceRecord[] {
  return ledger.facts[attribute]?.evidence ?? [];
}

/**
 * Get only the active (non-superseded) evidence for a fact.
 */
export function getActiveEvidence(
  ledger: ProjectStateLedger,
  attribute: string,
): EvidenceRecord[] {
  return (ledger.facts[attribute]?.evidence ?? []).filter(e => !e.superseded);
}

/**
 * Get the current authoritative or provisional value for a fact.
 * Returns null when the fact is DISPUTED, UNKNOWN, or does not exist.
 *
 * IMPORTANT: callers must check the authority status before using this value
 * in downstream calculations. A PROVISIONAL value must be labelled as such.
 */
export function getCurrentValue(
  ledger: ProjectStateLedger,
  attribute: string,
): string | null {
  const fact = ledger.facts[attribute];
  if (fact === undefined) return null;
  if (fact.authorityStatus === 'DISPUTED') return null;
  return fact.currentValue;
}

/**
 * Whether a fact is safe to use in downstream calculations.
 *
 * A fact is safe when it is AUTHORITATIVE.
 * A PROVISIONAL fact may be used but must be labelled as provisional.
 * A DISPUTED fact must NOT be used until the conflict is resolved.
 */
export function isFactSafeForCalculation(
  ledger: ProjectStateLedger,
  attribute: string,
): boolean {
  const fact = ledger.facts[attribute];
  if (fact === undefined) return false;
  return fact.authorityStatus === 'AUTHORITATIVE';
}

/**
 * Build a plain-English summary of a fact's current state.
 * Suitable for display to a user — no internal architecture terminology.
 */
export function buildFactSummary(fact: ConstructionFact): string {
  switch (fact.authorityStatus) {
    case 'AUTHORITATIVE':
      return `${fact.label}: ${fact.currentValue} (confirmed)`;
    case 'PROVISIONAL':
      return `${fact.label}: ${fact.currentValue} (not yet confirmed)`;
    case 'DISPUTED': {
      const active = fact.evidence.filter(e => !e.superseded);
      const values = active
        .map(e => `${e.value} (${e.contributor ?? 'unknown'})`)
        .join(', ');
      return `${fact.label}: conflicting information — ${values}. Needs clarification.`;
    }
    case 'UNKNOWN':
      return `${fact.label}: not yet known`;
  }
}

/**
 * Build a plain-English conflict description suitable for display to a user.
 * No internal architecture terminology.
 */
export function buildConflictSummary(conflict: FactConflict): string {
  if (conflict.resolved) {
    return `${conflict.label}: conflict resolved — ${conflict.resolutionNotes ?? 'no notes'}.`;
  }
  const values = conflict.conflictingEvidence
    .map(e => `${e.value} (${e.contributor ?? 'unknown'})`)
    .join(', ');
  return (
    `${conflict.label}: we have conflicting information — ${values}. ` +
    `This needs to be clarified before we can proceed.`
  );
}
