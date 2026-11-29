/**
 * Contradiction Detector
 *
 * Detects when new information conflicts with previously established facts.
 * When a contradiction is found, it is NEVER silently resolved — it is
 * recorded and surfaced for the appropriate person to resolve.
 *
 * PRINCIPLES:
 * - Never silently overwrite an established fact with a conflicting one.
 * - The customer's explicit correction of their own earlier statement is
 *   a CORRECTION, not a contradiction (handled by the correction system).
 * - A contradiction is when two statements cannot both be true and neither
 *   is clearly a correction of the other.
 * - When a clearly authoritative verified update resolves a contradiction,
 *   the contradiction is marked resolved (not deleted).
 * - Contradictions are recorded with full provenance of both sides.
 * - Ask It asks the appropriate person which information is correct.
 * - ASK IT never declares a scaffold safe, compliant, or ready for use
 *   solely because a software state has changed.
 *
 * No external dependencies. No npm packages.
 */

import type { MeasurementFact } from './conversation-context';
import type { InformationProvenance } from './project-state';

// ─── CONTRADICTION RECORD ─────────────────────────────────────────────────────

/**
 * The status of a contradiction.
 *
 * - 'open'       — contradiction detected, not yet resolved
 * - 'resolved'   — contradiction has been resolved (one side confirmed)
 * - 'deferred'   — resolution deferred (e.g. awaiting trade verification)
 */
export type ContradictionStatus = 'open' | 'resolved' | 'deferred';

/**
 * How a contradiction was resolved.
 *
 * - 'first-value-confirmed'   — the original value was confirmed correct
 * - 'second-value-confirmed'  — the new value was confirmed correct
 * - 'trade-verified'          — trade physically verified the correct value
 * - 'customer-corrected'      — customer explicitly corrected their earlier statement
 * - 'unknown'                 — resolved but method not recorded
 */
export type ContradictionResolution =
  | 'first-value-confirmed'
  | 'second-value-confirmed'
  | 'trade-verified'
  | 'customer-corrected'
  | 'unknown';

/**
 * A record of a detected contradiction between two pieces of information.
 *
 * Both sides are preserved. The contradiction is never silently resolved.
 */
export interface ContradictionRecord {
  /** Stable identifier */
  id: string;
  /**
   * The field or subject this contradiction relates to.
   * e.g. 'storeys', 'rear-elevation-width', 'building-type'
   */
  field: string;
  /** Plain-English description of the contradiction */
  description: string;
  /** The first (earlier) value */
  firstValue: string;
  /** Provenance of the first value */
  firstProvenance: InformationProvenance;
  /** The turn index at which the first value was established */
  firstTurnIndex: number;
  /** The second (later, conflicting) value */
  secondValue: string;
  /** Provenance of the second value */
  secondProvenance: InformationProvenance;
  /** The turn index at which the second value was detected */
  secondTurnIndex: number;
  /** Current status */
  status: ContradictionStatus;
  /**
   * How the contradiction was resolved, if applicable.
   * null when status is 'open' or 'deferred'.
   */
  resolution: ContradictionResolution | null;
  /**
   * The confirmed correct value, if resolved.
   * null when not yet resolved.
   * NEVER invented.
   */
  resolvedValue: string | null;
  /**
   * The turn index at which the contradiction was resolved.
   * null when not yet resolved.
   */
  resolvedAtTurn: number | null;
  /**
   * Any notes about this contradiction.
   */
  notes: string | null;
}

// ─── CONTRADICTION DETECTION ──────────────────────────────────────────────────

/**
 * Check whether a new measurement fact contradicts an existing one.
 *
 * Returns a ContradictionRecord if a contradiction is detected, null otherwise.
 *
 * A contradiction is detected when:
 * - The same subject + dimension already has a recorded value
 * - The new value is materially different from the existing value
 * - Neither value is clearly a correction of the other
 *
 * Does NOT silently overwrite. Returns the contradiction for the caller to handle.
 */
export function detectMeasurementContradiction(
  existingFacts: MeasurementFact[],
  newFact: MeasurementFact,
  contradictionCount: number,
): ContradictionRecord | null {
  // Find an existing fact for the same subject + dimension
  const existing = existingFacts.find(
    f => f.subject === newFact.subject && f.dimension === newFact.dimension,
  );

  if (!existing) return null;

  // If the values are the same, no contradiction
  if (normaliseValue(existing.rawValue) === normaliseValue(newFact.rawValue)) return null;

  // If the new value is clearly a correction signal, treat as correction not contradiction
  // (The correction system handles this — we just don't flag it as a contradiction)
  if (isCorrectionSignal(newFact.rawValue)) return null;

  // Values differ — this is a contradiction
  const id = `contradiction-${contradictionCount}`;
  const description = buildContradictionDescription(
    newFact.subject,
    newFact.dimension,
    existing.rawValue,
    newFact.rawValue,
  );

  return {
    id,
    field: `${newFact.subject}-${newFact.dimension}`,
    description,
    firstValue: existing.rawValue,
    firstProvenance: mapMeasurementProvenance(existing.provenance),
    firstTurnIndex: existing.turnIndex,
    secondValue: newFact.rawValue,
    secondProvenance: mapMeasurementProvenance(newFact.provenance),
    secondTurnIndex: newFact.turnIndex,
    status: 'open',
    resolution: null,
    resolvedValue: null,
    resolvedAtTurn: null,
    notes: null,
  };
}

/**
 * Check whether a new scope field value contradicts an existing one.
 *
 * Used for non-measurement scope fields (storeys, building type, etc.)
 * where the value is a string or enum.
 *
 * Returns a ContradictionRecord if a contradiction is detected, null otherwise.
 */
export function detectScopeContradiction(
  field: string,
  existingValue: string,
  existingTurnIndex: number,
  existingProvenance: InformationProvenance,
  newValue: string,
  newTurnIndex: number,
  newProvenance: InformationProvenance,
  contradictionCount: number,
): ContradictionRecord | null {
  // Both must be non-unknown to detect a contradiction
  if (existingValue === 'unknown' || newValue === 'unknown') return null;

  // Same value — no contradiction
  if (existingValue === newValue) return null;

  // Correction signal — not a contradiction
  if (isCorrectionSignal(newValue)) return null;

  const id = `contradiction-${contradictionCount}`;

  return {
    id,
    field,
    description: `Conflicting information about "${field}": previously "${existingValue}", now "${newValue}".`,
    firstValue: existingValue,
    firstProvenance: existingProvenance,
    firstTurnIndex: existingTurnIndex,
    secondValue: newValue,
    secondProvenance: newProvenance,
    secondTurnIndex: newTurnIndex,
    status: 'open',
    resolution: null,
    resolvedValue: null,
    resolvedAtTurn: null,
    notes: null,
  };
}

// ─── RESOLUTION ───────────────────────────────────────────────────────────────

/**
 * Resolve a contradiction.
 *
 * Returns a new ContradictionRecord — never mutates the original.
 * The original contradiction record is preserved with the resolution recorded.
 */
export function resolveContradiction(
  contradiction: ContradictionRecord,
  resolution: ContradictionResolution,
  resolvedValue: string,
  atTurn: number,
  notes?: string,
): ContradictionRecord {
  return {
    ...contradiction,
    status: 'resolved',
    resolution,
    resolvedValue,
    resolvedAtTurn: atTurn,
    notes: notes ?? contradiction.notes,
  };
}

/**
 * Defer a contradiction (e.g. awaiting trade verification).
 *
 * Returns a new ContradictionRecord — never mutates the original.
 */
export function deferContradiction(
  contradiction: ContradictionRecord,
  notes?: string,
): ContradictionRecord {
  return {
    ...contradiction,
    status: 'deferred',
    notes: notes ?? contradiction.notes,
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Return all open (unresolved) contradictions.
 */
export function getOpenContradictions(contradictions: ContradictionRecord[]): ContradictionRecord[] {
  return contradictions.filter(c => c.status === 'open');
}

/**
 * Return all resolved contradictions.
 */
export function getResolvedContradictions(contradictions: ContradictionRecord[]): ContradictionRecord[] {
  return contradictions.filter(c => c.status === 'resolved');
}

/**
 * Build a plain-English question to ask the customer to resolve a contradiction.
 *
 * Never invents information — uses the contradiction's own values.
 */
export function buildContradictionQuestion(contradiction: ContradictionRecord): string {
  return (
    `I have two different pieces of information about ${contradiction.field}: ` +
    `earlier you mentioned "${contradiction.firstValue}", ` +
    `but more recently "${contradiction.secondValue}" was mentioned. ` +
    `Which is correct?`
  );
}

/**
 * Build a plain-English description of a contradiction for the audit log.
 */
export function describeContradiction(contradiction: ContradictionRecord): string {
  const status = contradiction.status === 'resolved'
    ? ` (resolved: "${contradiction.resolvedValue}")`
    : contradiction.status === 'deferred'
      ? ' (deferred)'
      : ' (open)';

  return `${contradiction.description}${status}`;
}

// ─── INTERNAL HELPERS ─────────────────────────────────────────────────────────

/**
 * Normalise a value for comparison.
 * Strips whitespace, lowercases, removes common filler words.
 */
function normaliseValue(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/\b(about|roughly|around|approximately|nearly|just over|just under)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Detect whether a value contains a correction signal.
 * e.g. "sorry, actually", "I meant", "correction:"
 */
function isCorrectionSignal(value: string): boolean {
  return /\b(sorry|actually|correction|i meant|i mean|i said|i think i said|no wait|wait|hang on|my mistake|mistake)\b/i.test(value);
}

/**
 * Build a plain-English description of a measurement contradiction.
 */
function buildContradictionDescription(
  subject: string,
  dimension: string,
  firstValue: string,
  secondValue: string,
): string {
  return (
    `Conflicting ${dimension} for ${subject}: ` +
    `previously "${firstValue}", now "${secondValue}".`
  );
}

/**
 * Map a MeasurementProvenance to InformationProvenance.
 */
function mapMeasurementProvenance(
  provenance: MeasurementFact['provenance'],
): InformationProvenance {
  switch (provenance) {
    case 'customer-stated':    return 'customer-stated';
    case 'customer-approximate': return 'customer-approximate';
    case 'photo-supported':    return 'trade-verified';
    case 'photo-approximate':  return 'customer-approximate';
    case 'confirmed':          return 'confirmed';
    default:                   return 'unknown';
  }
}
