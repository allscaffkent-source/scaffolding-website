/**
 * Decision Gate — Human Decision Points
 *
 * When Ask It cannot safely proceed without human input, it raises a
 * Decision Gate. The gate stops downstream automation and surfaces a
 * clear, plain-language requirement to the user.
 *
 * GATE TYPES:
 *
 *   CONFLICT_RESOLUTION      — two or more sources disagree on a fact.
 *                              The system cannot choose a winner.
 *                              A human must resolve the conflict.
 *
 *   PROFESSIONAL_VERIFICATION — a fact or decision requires professional
 *                              judgement before it can be treated as confirmed.
 *                              e.g. structural design, tie arrangement.
 *
 *   SAFETY_CRITICAL          — a safety-critical consequence has been
 *                              identified. Automation is stopped until a
 *                              competent person has reviewed.
 *
 *   COMMERCIAL_REVIEW        — a commercial output (quote, variation, invoice)
 *                              cannot be confirmed without human review.
 *                              e.g. uncertain dimensions, disputed access type.
 *
 *   INFORMATION_REQUIRED     — the system needs more information before it
 *                              can proceed. Not a conflict — just missing data.
 *
 * PRINCIPLES:
 * - Decision gates are raised by the engine, not by the conversational AI.
 * - The user sees plain language only — no internal architecture terminology.
 * - A gate is never silently bypassed.
 * - A gate is never automatically resolved by the system.
 * - A gate may be resolved by a human providing the required information
 *   or by a professional confirming the required assessment.
 *
 * USER-FACING LANGUAGE:
 * The system says, in plain language:
 *   "Additional professional verification is required before this can be
 *    treated as a confirmed construction decision."
 *
 * It does NOT say:
 *   "A PROFESSIONAL_VERIFICATION gate has been raised for the
 *    scaffold-geometry dependency."
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 *
 * No external dependencies. No npm packages. Pure types and pure functions.
 */

import type { FactConflict } from './project-state-ledger';
import type { DeltaConsequence } from './delta-engine';

// ─── GATE TYPE ────────────────────────────────────────────────────────────────

/**
 * The type of a decision gate.
 */
export type DecisionGateType =
  | 'CONFLICT_RESOLUTION'
  | 'PROFESSIONAL_VERIFICATION'
  | 'SAFETY_CRITICAL'
  | 'COMMERCIAL_REVIEW'
  | 'INFORMATION_REQUIRED';

// ─── GATE STATUS ──────────────────────────────────────────────────────────────

/**
 * The lifecycle status of a decision gate.
 *
 * OPEN       — the gate is active; downstream automation is blocked.
 * RESOLVED   — a human has provided the required input; gate is closed.
 * BYPASSED   — a human has explicitly chosen to proceed without resolving.
 *              The system records this but does not endorse it.
 * SUPERSEDED — the gate is no longer relevant (e.g. the fact was removed).
 */
export type DecisionGateStatus =
  | 'OPEN'
  | 'RESOLVED'
  | 'BYPASSED'
  | 'SUPERSEDED';

// ─── DECISION GATE ────────────────────────────────────────────────────────────

/**
 * A human decision point raised by the engine.
 *
 * When a gate is OPEN, downstream automation that depends on the gated
 * fact or consequence is blocked.
 *
 * The gate is surfaced to the user in plain language only.
 */
export interface DecisionGate {
  /**
   * Stable identifier.
   * Format: 'gate-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The type of gate.
   */
  type: DecisionGateType;

  /**
   * The current status of this gate.
   */
  status: DecisionGateStatus;

  /**
   * The attribute or dependency this gate relates to.
   * e.g. 'building-height', 'scaffold-geometry', 'pricing'
   */
  subject: string;

  /**
   * Plain-English title for this gate.
   * Shown to the user — no internal terminology.
   * e.g. "Conflicting height information"
   * e.g. "Professional review required"
   */
  title: string;

  /**
   * Plain-English description of what is required.
   * Shown to the user — no internal terminology.
   * e.g. "We have two different heights for this building. Please confirm
   *        which is correct before we continue."
   */
  description: string;

  /**
   * Plain-English description of what is blocked until this gate is resolved.
   * Shown to the user — no internal terminology.
   * e.g. "We cannot confirm the price until this is resolved."
   * null when nothing specific is blocked.
   */
  blockedOutput: string | null;

  /**
   * Whether this gate is safety-critical.
   * Safety-critical gates are highlighted more prominently.
   */
  safetyCritical: boolean;

  /**
   * The IDs of the conflict records that triggered this gate, if any.
   */
  conflictIds: string[];

  /**
   * The IDs of the delta consequences that triggered this gate, if any.
   */
  consequenceIds: string[];

  /**
   * ISO 8601 timestamp when this gate was raised.
   */
  raisedAt: string;

  /**
   * ISO 8601 timestamp when this gate was resolved, if applicable.
   */
  resolvedAt: string | null;

  /**
   * Plain-English resolution notes.
   * null when not yet resolved.
   */
  resolutionNotes: string | null;

  /**
   * The turn index at which this gate was raised.
   */
  raisedAtTurn: number | null;

  /**
   * The turn index at which this gate was resolved.
   * null when not yet resolved.
   */
  resolvedAtTurn: number | null;
}

// ─── GATE STORE ───────────────────────────────────────────────────────────────

/**
 * The complete set of decision gates for a project.
 */
export interface DecisionGateStore {
  /** All gates, in chronological order */
  gates: DecisionGate[];
  /** Sequential counter for gate IDs */
  nextGateSequence: number;
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _gateCounter = 0;

function makeGateId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _gateCounter += 1;
  return `gate-${ts}-${_gateCounter}`;
}

function now(): string {
  return typeof Date !== 'undefined' ? new Date().toISOString() : '1970-01-01T00:00:00.000Z';
}

// ─── STORE CREATION ───────────────────────────────────────────────────────────

/**
 * Create an empty decision gate store.
 */
export function createGateStore(): DecisionGateStore {
  return { gates: [], nextGateSequence: 1 };
}

// ─── RAISE GATES ──────────────────────────────────────────────────────────────

/**
 * Raise a decision gate from a fact conflict.
 *
 * Called when recordEvidence() detects a conflict.
 * The gate blocks downstream automation until the conflict is resolved.
 *
 * Pure function — returns a new store.
 */
export function raiseConflictGate(
  store: DecisionGateStore,
  conflict: FactConflict,
  turnIndex: number | null,
): { store: DecisionGateStore; gate: DecisionGate } {
  const gate: DecisionGate = {
    id: makeGateId(),
    type: 'CONFLICT_RESOLUTION',
    status: 'OPEN',
    subject: conflict.attribute,
    title: `Conflicting information: ${conflict.label}`,
    description: buildConflictGateDescription(conflict),
    blockedOutput:
      'We cannot confirm any calculations or outputs that depend on this ' +
      'information until the conflict is resolved.',
    safetyCritical: false,
    conflictIds: [conflict.id],
    consequenceIds: [],
    raisedAt: now(),
    resolvedAt: null,
    resolutionNotes: null,
    raisedAtTurn: turnIndex,
    resolvedAtTurn: null,
  };

  return {
    store: {
      ...store,
      gates: [...store.gates, gate],
      nextGateSequence: store.nextGateSequence + 1,
    },
    gate,
  };
}

/**
 * Raise a decision gate from a safety-critical delta consequence.
 *
 * Called when the delta engine identifies a safety-critical consequence.
 * The gate blocks downstream automation until a competent person has reviewed.
 *
 * Pure function — returns a new store.
 */
export function raiseSafetyCriticalGate(
  store: DecisionGateStore,
  consequence: DeltaConsequence,
  attribute: string,
  previousValue: string | null,
  newValue: string,
  turnIndex: number | null,
): { store: DecisionGateStore; gate: DecisionGate } {
  const gate: DecisionGate = {
    id: makeGateId(),
    type: 'SAFETY_CRITICAL',
    status: 'OPEN',
    subject: consequence.dependency,
    title: `Professional review required: ${consequence.dependency.replace(/-/g, ' ')}`,
    description:
      `A change to ${attribute} (${previousValue ?? 'not set'} → ${newValue}) ` +
      `has identified a safety-critical item that requires professional review: ` +
      `${consequence.description} ` +
      `Additional professional verification is required before this can be ` +
      `treated as a confirmed construction decision.`,
    blockedOutput:
      `We cannot confirm ${consequence.dependency.replace(/-/g, ' ')} ` +
      `until a competent person has reviewed this.`,
    safetyCritical: true,
    conflictIds: [],
    consequenceIds: [consequence.id],
    raisedAt: now(),
    resolvedAt: null,
    resolutionNotes: null,
    raisedAtTurn: turnIndex,
    resolvedAtTurn: null,
  };

  return {
    store: {
      ...store,
      gates: [...store.gates, gate],
      nextGateSequence: store.nextGateSequence + 1,
    },
    gate,
  };
}

/**
 * Raise a professional verification gate.
 *
 * Called when a fact or decision requires professional judgement.
 *
 * Pure function — returns a new store.
 */
export function raiseProfessionalVerificationGate(
  store: DecisionGateStore,
  subject: string,
  title: string,
  description: string,
  blockedOutput: string | null,
  turnIndex: number | null,
): { store: DecisionGateStore; gate: DecisionGate } {
  const gate: DecisionGate = {
    id: makeGateId(),
    type: 'PROFESSIONAL_VERIFICATION',
    status: 'OPEN',
    subject,
    title,
    description:
      `${description} ` +
      `Additional professional verification is required before this can be ` +
      `treated as a confirmed construction decision.`,
    blockedOutput,
    safetyCritical: false,
    conflictIds: [],
    consequenceIds: [],
    raisedAt: now(),
    resolvedAt: null,
    resolutionNotes: null,
    raisedAtTurn: turnIndex,
    resolvedAtTurn: null,
  };

  return {
    store: {
      ...store,
      gates: [...store.gates, gate],
      nextGateSequence: store.nextGateSequence + 1,
    },
    gate,
  };
}

/**
 * Raise a commercial review gate.
 *
 * Called when a commercial output cannot be confirmed without human review.
 *
 * Pure function — returns a new store.
 */
export function raiseCommercialReviewGate(
  store: DecisionGateStore,
  subject: string,
  reason: string,
  turnIndex: number | null,
): { store: DecisionGateStore; gate: DecisionGate } {
  const gate: DecisionGate = {
    id: makeGateId(),
    type: 'COMMERCIAL_REVIEW',
    status: 'OPEN',
    subject,
    title: `Review required before confirming price`,
    description:
      `${reason} ` +
      `We cannot confirm a price or commercial output until this is resolved.`,
    blockedOutput: 'Price and commercial outputs are on hold until this is reviewed.',
    safetyCritical: false,
    conflictIds: [],
    consequenceIds: [],
    raisedAt: now(),
    resolvedAt: null,
    resolutionNotes: null,
    raisedAtTurn: turnIndex,
    resolvedAtTurn: null,
  };

  return {
    store: {
      ...store,
      gates: [...store.gates, gate],
      nextGateSequence: store.nextGateSequence + 1,
    },
    gate,
  };
}

// ─── RESOLVE GATE ─────────────────────────────────────────────────────────────

/**
 * Resolve a decision gate.
 *
 * The gate is marked as RESOLVED. Downstream automation may resume
 * for the affected dependency.
 *
 * Pure function — returns a new store.
 */
export function resolveGate(
  store: DecisionGateStore,
  gateId: string,
  resolutionNotes: string,
  turnIndex: number | null,
): DecisionGateStore {
  const gate = store.gates.find(g => g.id === gateId);
  if (gate === undefined) {
    throw new Error(`Gate "${gateId}" not found.`);
  }
  if (gate.status !== 'OPEN') {
    throw new Error(`Gate "${gateId}" is not OPEN (status: ${gate.status}).`);
  }

  const ts = now();
  const updatedGate: DecisionGate = {
    ...gate,
    status: 'RESOLVED',
    resolvedAt: ts,
    resolutionNotes,
    resolvedAtTurn: turnIndex,
  };

  return {
    ...store,
    gates: store.gates.map(g => g.id === gateId ? updatedGate : g),
  };
}

/**
 * Mark a gate as BYPASSED.
 *
 * The system records this but does not endorse it.
 * Used when a human explicitly chooses to proceed without resolving.
 *
 * Pure function — returns a new store.
 */
export function bypassGate(
  store: DecisionGateStore,
  gateId: string,
  reason: string,
  turnIndex: number | null,
): DecisionGateStore {
  const gate = store.gates.find(g => g.id === gateId);
  if (gate === undefined) {
    throw new Error(`Gate "${gateId}" not found.`);
  }
  if (gate.status !== 'OPEN') {
    throw new Error(`Gate "${gateId}" is not OPEN (status: ${gate.status}).`);
  }

  const ts = now();
  const updatedGate: DecisionGate = {
    ...gate,
    status: 'BYPASSED',
    resolvedAt: ts,
    resolutionNotes: `BYPASSED: ${reason}`,
    resolvedAtTurn: turnIndex,
  };

  return {
    ...store,
    gates: store.gates.map(g => g.id === gateId ? updatedGate : g),
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Get all open gates.
 */
export function getOpenGates(store: DecisionGateStore): DecisionGate[] {
  return store.gates.filter(g => g.status === 'OPEN');
}

/**
 * Get all open safety-critical gates.
 */
export function getOpenSafetyCriticalGates(store: DecisionGateStore): DecisionGate[] {
  return store.gates.filter(g => g.status === 'OPEN' && g.safetyCritical);
}

/**
 * Whether any gate is currently blocking a given subject.
 */
export function isSubjectBlocked(
  store: DecisionGateStore,
  subject: string,
): boolean {
  return store.gates.some(g => g.status === 'OPEN' && g.subject === subject);
}

/**
 * Whether any commercial output is currently blocked.
 */
export function isCommercialOutputBlocked(store: DecisionGateStore): boolean {
  return store.gates.some(
    g => g.status === 'OPEN' &&
      (g.type === 'COMMERCIAL_REVIEW' ||
       g.type === 'CONFLICT_RESOLUTION' ||
       g.type === 'SAFETY_CRITICAL'),
  );
}

/**
 * Build a plain-English summary of all open gates.
 * Suitable for display to a user — no internal architecture terminology.
 */
export function buildOpenGatesSummary(store: DecisionGateStore): string {
  const open = getOpenGates(store);
  if (open.length === 0) return '';

  const safetyCritical = open.filter(g => g.safetyCritical);
  const other = open.filter(g => !g.safetyCritical);

  const parts: string[] = [];

  if (safetyCritical.length > 0) {
    parts.push(
      `There ${safetyCritical.length === 1 ? 'is' : 'are'} ` +
      `${safetyCritical.length} item${safetyCritical.length === 1 ? '' : 's'} ` +
      `that require${safetyCritical.length === 1 ? 's' : ''} professional review ` +
      `before we can proceed: ${safetyCritical.map(g => g.title).join('; ')}.`,
    );
  }

  if (other.length > 0) {
    parts.push(
      `There ${other.length === 1 ? 'is' : 'are'} ` +
      `${other.length} item${other.length === 1 ? '' : 's'} ` +
      `that need${other.length === 1 ? 's' : ''} attention: ` +
      `${other.map(g => g.title).join('; ')}.`,
    );
  }

  return parts.join(' ');
}

// ─── PRIVATE HELPERS ──────────────────────────────────────────────────────────

function buildConflictGateDescription(conflict: FactConflict): string {
  const values = conflict.conflictingEvidence
    .map(e => `${e.value} (${e.contributor ?? 'unknown'})`)
    .join(', ');
  return (
    `We have conflicting information about ${conflict.label}: ${values}. ` +
    `Please clarify which is correct so we can proceed.`
  );
}
