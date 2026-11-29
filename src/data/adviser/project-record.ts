/**
 * Project Record — Authoritative Project State
 *
 * Defines the stable, versioned record of a project and the mutation/revision
 * types that describe every controlled state change.
 *
 * PRINCIPLES (Principles 1–6):
 * - One authoritative record per project. All channels read from and write to
 *   this same record. Never duplicate state across channels.
 * - Every state change is a ProjectMutation. Mutations are never applied
 *   silently — they are proposed, evaluated, and committed or rejected.
 * - Every committed mutation increments the revision counter and is stored
 *   in the revision history. Nothing is ever deleted.
 * - A new declaration never silently overwrites a verified fact. If the
 *   incoming value differs from a verified fact, the mutation is flagged as
 *   CONFLICT and held for human resolution.
 * - Unknown values are null — never invented.
 * - No external dependencies. No npm packages. Pure types only.
 *
 * REUSE POLICY:
 * All domain types are imported from their authoritative modules.
 * Nothing is duplicated here.
 */

import type { MultiTradeProjectState } from './project-brain-types';
import type { DeclaredFactsStore, FactProvenance, VerificationStatus } from './provenance';
import type { VariationRecord } from './variation-engine';
import type { HirePeriod } from './hire-period';
import type { AuditLog } from './audit-log';
import type { OriginalScopeSnapshot } from './original-scope';
import type { ContradictionRecord } from './contradiction-detector';
import type { RegulatoryState } from './regulatory-state';
import type { AsyncContinuationState } from './async-continuation';
import type { RevenueLeakageFlag } from './revenue-leakage';
import type { ProjectScope, WorkCategory } from './types';

// ─── MUTATION STATUS ──────────────────────────────────────────────────────────

/**
 * The lifecycle status of a proposed mutation.
 *
 * 'proposed'   — mutation has been proposed but not yet evaluated
 * 'simulated'  — downstream consequences have been computed (no commit yet)
 * 'approved'   — mutation has passed interception evaluation
 * 'committed'  — mutation has been applied to the project record
 * 'rejected'   — mutation was rejected (conflict, insufficient authority, etc.)
 * 'held'       — mutation is held pending human resolution
 */
export type MutationStatus =
  | 'proposed'
  | 'simulated'
  | 'approved'
  | 'committed'
  | 'rejected'
  | 'held';

// ─── MUTATION CONFLICT STATUS ─────────────────────────────────────────────────

/**
 * Whether a mutation conflicts with existing verified state.
 *
 * 'none'      — no conflict detected
 * 'conflict'  — new value differs from a verified fact; held for human review
 * 'unknown'   — conflict status not yet evaluated
 */
export type MutationConflictStatus = 'none' | 'conflict' | 'unknown';

// ─── PROJECT MUTATION ─────────────────────────────────────────────────────────

/**
 * A single proposed or committed change to a project field.
 *
 * Every state change in the system is represented as a ProjectMutation.
 * Mutations are never applied silently — they are proposed, evaluated,
 * and either committed or rejected.
 *
 * The previous value is always preserved. Nothing is ever deleted.
 */
export interface ProjectMutation {
  /**
   * Stable identifier for this mutation.
   * Format: 'mut-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The project this mutation applies to.
   */
  projectId: string;

  /**
   * The participant who proposed this mutation.
   * null when the mutation originates from a system event.
   */
  participantId: string | null;

  /**
   * The channel through which this mutation arrived.
   * null when the channel is not established.
   */
  channelId: string | null;

  /**
   * ISO 8601 timestamp when this mutation was proposed.
   * null when not available (e.g. during testing).
   */
  timestamp: string | null;

  /**
   * The field being changed.
   * Use dot notation for nested fields: e.g. 'scope.elevations', 'hirePeriod.endDate'
   */
  field: string;

  /**
   * The previous value of the field, serialised to a plain string.
   * null when the field had no previous value (first assignment).
   * Never modified after recording.
   */
  prevValue: string | null;

  /**
   * The proposed new value of the field, serialised to a plain string.
   * Never invented — always derived from the participant's actual statement.
   */
  newValue: string;

  /**
   * Plain-English reason for this mutation.
   * Factual — never accusatory.
   */
  reason: string;

  /**
   * The verification status of the incoming value.
   * 'declared'  — participant has stated this; not yet verified
   * 'verified'  — sufficient authority/evidence to treat as confirmed
   */
  factStatus: VerificationStatus;

  /**
   * Full provenance record for this mutation.
   * Who said it, when, through which channel, and how it was verified.
   */
  provenance: FactProvenance;

  /**
   * The lifecycle status of this mutation.
   */
  status: MutationStatus;

  /**
   * Whether this mutation conflicts with an existing verified fact.
   */
  conflictStatus: MutationConflictStatus;

  /**
   * Plain-English description of the conflict, if any.
   * null when conflictStatus is 'none' or 'unknown'.
   */
  conflictDescription: string | null;

  /**
   * The revision number this mutation was committed in.
   * null until the mutation is committed.
   */
  committedInRevision: number | null;

  /**
   * The simulated downstream consequences of this mutation, if simulated.
   * Plain-English descriptions of what would change if committed.
   * Empty when not yet simulated.
   */
  simulatedConsequences: string[];
}

// ─── PROJECT REVISION ─────────────────────────────────────────────────────────

/**
 * A revision of the project record.
 *
 * Every time one or more mutations are committed, a new revision is created.
 * Revisions are append-only — they are never deleted or modified.
 *
 * The revision history is the authoritative record of how the project
 * state evolved over time.
 */
export interface ProjectRevision {
  /**
   * Stable identifier for this revision.
   * Format: 'rev-{revisionNumber}-{base36-timestamp}'
   */
  revisionId: string;

  /**
   * The sequential revision number (1-based).
   * Incremented on every commit.
   */
  revisionNumber: number;

  /**
   * The revision number this revision was derived from.
   * 0 for the initial revision (no previous state).
   */
  fromRevision: number;

  /**
   * The revision number of this revision (same as revisionNumber).
   * Included for symmetry with fromRevision.
   */
  toRevision: number;

  /**
   * The mutations committed in this revision.
   * At least one mutation per revision.
   */
  mutations: ProjectMutation[];

  /**
   * ISO 8601 timestamp when this revision was committed.
   * null when not available.
   */
  committedAt: string | null;

  /**
   * The turn index at which this revision was committed.
   */
  turnIndex: number;

  /**
   * Plain-English summary of what changed in this revision.
   * Derived from the mutations — never invented.
   */
  summary: string;
}

// ─── PROJECT RECORD ───────────────────────────────────────────────────────────

/**
 * The authoritative, versioned record of a project.
 *
 * This is the single source of truth for all project state.
 * All channels (website, WhatsApp, SMS, email, voice) read from and write
 * to this same record through the controlled mutation pipeline.
 *
 * State fields mirror ConversationSession but are owned here.
 * ConversationSession is the in-flight working state for a single turn;
 * ProjectRecord is the durable, versioned, cross-channel record.
 *
 * NEVER mutate this record directly. Always use the mutation pipeline:
 *   proposeMutation() → simulateMutation() → evaluateInterception() → commitMutation()
 */
export interface ProjectRecord {
  /**
   * Stable project identifier.
   * Format: 'proj-{base36-timestamp}-{counter}'
   * Set on creation. Never changes.
   */
  projectId: string;

  /**
   * ISO 8601 timestamp when this project was created.
   * null when not available.
   */
  createdAt: string | null;

  /**
   * ISO 8601 timestamp when this project was last modified.
   * Updated on every committed revision.
   */
  lastModifiedAt: string | null;

  /**
   * The current revision number.
   * 0 = no mutations committed yet.
   * Incremented on every commit.
   */
  currentRevision: number;

  /**
   * All revisions in chronological order.
   * Append-only — never deleted.
   */
  revisions: ProjectRevision[];

  /**
   * All proposed/committed/rejected mutations in chronological order.
   * Append-only — never deleted.
   */
  mutations: ProjectMutation[];

  // ── CORE PROJECT STATE ────────────────────────────────────────────────────

  /** The agreed scope of work */
  scope: ProjectScope;

  /** The work category */
  work: WorkCategory;

  /** Whether a location has been established */
  hasLocation: boolean;

  /** The location name, if known */
  locationName: string | null;

  // ── DOMAIN STATE MODULES ──────────────────────────────────────────────────

  /** All variation records */
  variations: VariationRecord[];

  /** The hire period state */
  hirePeriod: HirePeriod | null;

  /** The chronological audit log */
  auditLog: AuditLog;

  /** The original scope snapshot (immutable after creation) */
  originalScope: OriginalScopeSnapshot | null;

  /** All detected contradictions */
  contradictions: ContradictionRecord[];

  /** Regulatory and operational requirements */
  regulatoryState: RegulatoryState;

  /** Async continuation state */
  asyncContinuation: AsyncContinuationState;

  /** Revenue leakage flags */
  revenueLeakageFlags: RevenueLeakageFlag[];

  /** Multi-trade project brain state */
  projectBrain: MultiTradeProjectState | null;

  /** Declared/verified fact store */
  declaredFacts: DeclaredFactsStore;
}
