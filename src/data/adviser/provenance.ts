/**
 * Provenance — Declared vs Verified Fact Layer
 *
 * Introduces a controlled distinction between:
 *   DECLARED  — something a participant has said or submitted.
 *   VERIFIED  — something the Brain has sufficient authority/evidence to treat
 *               as confirmed project state.
 *
 * PRINCIPLES:
 * - A participant saying something does NOT automatically make it verified truth.
 * - Never invent provenance. Unknown values are null, not guessed.
 * - Never silently overwrite a verified fact with a new declaration.
 * - Preserve the original statement. Never rewrite it.
 * - Conflicts are recorded, not resolved by the system.
 * - A human or authoritative source must resolve conflicts.
 *
 * This layer is additive. It does not replace or modify the existing
 * Multi-Trade Project Brain, dependency engine, or handover system.
 * Existing deterministic Brain logic continues to operate from verified state.
 *
 * No external dependencies. No npm packages. Pure types and pure functions.
 */

// ─── VERIFICATION STATUS ──────────────────────────────────────────────────────

/**
 * The verification status of a declared fact.
 *
 * 'declared'  — a participant has stated this; it has not yet been verified.
 * 'verified'  — the Brain has sufficient authority/evidence to treat this as
 *               confirmed project state.
 */
export type VerificationStatus = 'declared' | 'verified';

// ─── VERIFICATION METHOD ──────────────────────────────────────────────────────

/**
 * How a fact was verified.
 *
 * 'participant-confirmation'  — a second participant confirmed the fact.
 * 'corroborating-evidence'    — supporting evidence from another source.
 * 'authoritative-source'      — an authoritative system or document confirmed it.
 * 'system-derived'            — the Brain derived it deterministically from
 *                               other verified facts (e.g. dependency cascade).
 * 'human-override'            — a human explicitly marked it as verified.
 * 'unknown'                   — verification method not recorded.
 */
export type VerificationMethod =
  | 'participant-confirmation'
  | 'corroborating-evidence'
  | 'authoritative-source'
  | 'system-derived'
  | 'human-override'
  | 'unknown';

// ─── FACT PROVENANCE ──────────────────────────────────────────────────────────

/**
 * The provenance record for a declared or verified project fact.
 *
 * Answers:
 *   - Who said it?
 *   - What did they say (original, unmodified)?
 *   - When did they say it?
 *   - Which channel did it come through?
 *   - Which project/task/fact does it relate to?
 *   - Has it been verified?
 *   - If verified, why/how was it verified?
 *
 * Unknown values are null — never invented.
 */
export interface FactProvenance {
  /**
   * The participant ID who made the declaration.
   * null when the source is a system event or unknown.
   */
  sourceParticipantId: string | null;

  /**
   * The role of the participant who made the declaration.
   * null when unknown.
   */
  sourceParticipantRole: string | null;

  /**
   * The communication channel through which the declaration arrived.
   * null when unknown.
   */
  channel: string | null;

  /**
   * ISO 8601 timestamp when the declaration was recorded.
   * null when not available.
   */
  timestamp: string | null;

  /**
   * The original, unmodified statement or evidence reference.
   * Preserved verbatim — never rewritten.
   * null when not available.
   */
  originalStatement: string | null;

  /**
   * The project ID this fact belongs to.
   * null when not yet associated with a project.
   */
  projectId: string | null;

  /**
   * The task ID this fact relates to, if any.
   * null when not task-specific.
   */
  relatedTaskId: string | null;

  /**
   * The fact ID this provenance record belongs to.
   * Set after the fact is created.
   */
  factId: string;

  /**
   * The current verification status.
   */
  verificationStatus: VerificationStatus;

  /**
   * How the fact was verified, if it has been.
   * null when not yet verified.
   */
  verificationMethod: VerificationMethod | null;

  /**
   * Plain-English reason for the verification decision.
   * null when not yet verified or reason not recorded.
   */
  verificationReason: string | null;

  /**
   * Confidence level, if the existing architecture supports it.
   * Range: 0.0 (no confidence) to 1.0 (certain).
   * null when not assessed.
   */
  confidence: number | null;
}

// ─── DECLARED FACT ────────────────────────────────────────────────────────────

/**
 * A single declared or verified project fact.
 *
 * A fact is a discrete, named piece of project information.
 * It starts as DECLARED when a participant states it.
 * It becomes VERIFIED when sufficient authority/evidence is present.
 *
 * The original declaration is always preserved.
 * The verified value may differ from the declared value (e.g. after correction).
 */
export interface DeclaredFact {
  /**
   * Stable identifier for this fact.
   * Format: 'fact-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The semantic category of this fact.
   * e.g. 'task-start-date', 'task-completion', 'scope-item', 'price', 'measurement'
   */
  factType: string;

  /**
   * The declared value — exactly as stated by the participant.
   * Never modified after initial recording.
   */
  declaredValue: string;

  /**
   * The verified value, if the fact has been verified.
   * May differ from declaredValue (e.g. after correction or confirmation).
   * null when not yet verified.
   */
  verifiedValue: string | null;

  /**
   * The current verification status.
   */
  status: VerificationStatus;

  /**
   * Full provenance record for this fact.
   */
  provenance: FactProvenance;

  /**
   * The turn index at which this fact was declared.
   */
  declaredAtTurn: number;

  /**
   * The turn index at which this fact was verified, if applicable.
   * null when not yet verified.
   */
  verifiedAtTurn: number | null;

  /**
   * Whether this fact is currently in conflict with a verified fact.
   */
  hasConflict: boolean;

  /**
   * The ID of the conflict record, if any.
   * null when no conflict.
   */
  conflictId: string | null;
}

// ─── PROVENANCE CONFLICT ──────────────────────────────────────────────────────

/**
 * A conflict between a new declaration and an existing verified fact.
 *
 * When a new declaration conflicts with a verified fact:
 * - Both are retained.
 * - The conflict is recorded here.
 * - Downstream mutation is prevented.
 * - The conflict is exposed through the issue/escalation mechanism.
 *
 * The system does NOT resolve conflicts. A human must.
 */
export interface ProvenanceConflict {
  /**
   * Stable identifier for this conflict.
   * Format: 'conflict-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The ID of the existing verified fact.
   */
  verifiedFactId: string;

  /**
   * The ID of the new conflicting declaration.
   */
  conflictingFactId: string;

  /**
   * Plain-English description of the conflict.
   * Factual — never accusatory.
   */
  description: string;

  /**
   * Whether this conflict has been resolved by a human.
   */
  resolved: boolean;

  /**
   * Plain-English resolution notes, if resolved.
   * null when not yet resolved.
   */
  resolutionNotes: string | null;

  /**
   * The turn index at which this conflict was detected.
   */
  detectedAtTurn: number;

  /**
   * The turn index at which this conflict was resolved, if applicable.
   * null when not yet resolved.
   */
  resolvedAtTurn: number | null;
}

// ─── DECLARED FACTS STORE ─────────────────────────────────────────────────────

/**
 * The complete store of declared facts and conflicts for a project.
 *
 * Attached to MultiTradeProjectState as an optional field.
 * Absent on existing projects — deserialise with safe defaults.
 */
export interface DeclaredFactsStore {
  /** All declared and verified facts for this project */
  facts: DeclaredFact[];
  /** All detected conflicts */
  conflicts: ProvenanceConflict[];
  /** Sequential counter for fact IDs */
  nextFactSequence: number;
  /** Sequential counter for conflict IDs */
  nextConflictSequence: number;
}
