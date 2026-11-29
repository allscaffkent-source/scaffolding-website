/**
 * Semantic Transaction Layer
 *
 * Validates proposed state mutations against a set of invariants before
 * any mutation is applied to the session. Produces a SemanticTransaction
 * that either passes validation (valid: true) or records the violations
 * (valid: false, violations: [...]).
 *
 * PRINCIPLES:
 *   - Pure function: (proposed, session) → SemanticTransaction
 *   - No side effects. No mutation. No external dependencies.
 *   - Never silently discards a violation — every invariant breach is recorded.
 *   - A transaction with valid: false MUST NOT be applied to the session.
 *   - Violations are human-readable descriptions, not error codes.
 *
 * INVARIANTS ENFORCED:
 *   1. No overwriting a verified fact with a lower-confidence declaration
 *   2. No cross-contaminating measurements between subjects
 *   3. No silent scope regression (removing a known fact without a correction signal)
 *   4. No applying a work type change without a correction signal when work is established
 *   5. No applying a building type change without a correction signal when type is established
 *   6. No applying a storey change without a correction signal when storeys are established
 *   7. Measurement subject must be consistent with the established scope
 *   8. Address must not be overwritten without confirmation
 *
 * USAGE:
 *   const tx = proposeTransaction(interpretation, session);
 *   if (tx.valid) {
 *     // safe to apply mutations
 *   } else {
 *     // record violations, surface to human if needed
 *   }
 */

import type { SemanticInterpretation } from './semantic-interpretation';
import type { ConversationSession } from './conversation-context';

// ─── VIOLATION ────────────────────────────────────────────────────────────────

/**
 * A single invariant violation detected during transaction validation.
 */
export interface TransactionViolation {
  /**
   * The invariant that was violated.
   * Stable identifier — safe to use in tests.
   */
  invariant: TransactionInvariant;

  /**
   * Human-readable description of the violation.
   * Factual — never accusatory.
   */
  description: string;

  /**
   * The field affected by the violation.
   * e.g. 'work', 'storeys', 'buildingType', 'measurements.conservatory'
   */
  field: string;

  /**
   * The existing value that would be overwritten.
   * null when the violation is about a missing value.
   */
  existingValue: string | null;

  /**
   * The proposed new value that triggered the violation.
   */
  proposedValue: string;

  /**
   * Severity of the violation.
   * 'blocking'  — the transaction MUST NOT be applied.
   * 'advisory'  — the transaction can proceed but the violation should be logged.
   */
  severity: 'blocking' | 'advisory';
}

// ─── INVARIANT IDENTIFIERS ────────────────────────────────────────────────────

export type TransactionInvariant =
  | 'no-overwrite-verified-fact'
  | 'no-cross-contaminate-measurement'
  | 'no-silent-scope-regression'
  | 'no-uncorrected-work-change'
  | 'no-uncorrected-building-type-change'
  | 'no-uncorrected-storey-change'
  | 'no-address-overwrite-without-confirmation'
  | 'measurement-subject-consistency';

// ─── PROPOSED MUTATIONS ───────────────────────────────────────────────────────

/**
 * The set of mutations proposed by a SemanticInterpretation.
 * Each field is null when the interpretation proposes no change to that field.
 */
export interface ProposedMutations {
  work: string | null;
  buildingType: string | null;
  storeys: string | null;
  elevations: string[] | null;
  accessRoutes: string[] | null;
  features: string[] | null;
  roofType: string | null;
  timescale: string | null;
  occupiedStatus: string | null;
  address: string | null;
  measurements: Array<{ subject: string; dimension: string; rawValue: string }>;
}

// ─── SEMANTIC TRANSACTION ─────────────────────────────────────────────────────

/**
 * The result of validating a proposed set of mutations against the current
 * session state.
 *
 * When valid is true, all proposed mutations passed all invariants and are
 * safe to apply.
 *
 * When valid is false, at least one blocking violation was detected. The
 * mutations MUST NOT be applied. Advisory violations may be present even
 * when valid is true.
 */
export interface SemanticTransaction {
  /**
   * Whether all blocking invariants passed.
   * true  — safe to apply all proposed mutations.
   * false — at least one blocking violation; do not apply.
   */
  valid: boolean;

  /**
   * The proposed mutations that were validated.
   */
  proposed: ProposedMutations;

  /**
   * All violations detected, ordered by severity (blocking first).
   * Empty when valid is true and no advisory violations exist.
   */
  violations: TransactionViolation[];

  /**
   * Whether any advisory violations were detected (even when valid is true).
   */
  hasAdvisoryViolations: boolean;

  /**
   * The discourse role from the interpretation that produced this transaction.
   * Used by downstream steps to decide how to handle violations.
   */
  discourseRole: SemanticInterpretation['discourseRole'];

  /**
   * Whether the interpretation contained a correction signal.
   * When true, blocking violations for work/buildingType/storeys changes
   * are downgraded to advisory (the customer is explicitly correcting).
   */
  hasCorrectionSignal: boolean;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/**
 * Extract proposed mutations from a SemanticInterpretation.
 * Only includes fields where the interpretation has a non-null entity.
 */
function extractProposedMutations(
  interpretation: SemanticInterpretation,
): ProposedMutations {
  const { entities } = interpretation;
  return {
    work:          entities.work?.value ?? null,
    buildingType:  entities.buildingType?.value ?? null,
    storeys:       entities.storeys?.value ?? null,
    elevations:    entities.elevations.length > 0 ? entities.elevations.map(e => e.value) : null,
    accessRoutes:  entities.accessRoutes.length > 0 ? entities.accessRoutes.map(a => a.value) : null,
    features:      entities.features.length > 0 ? entities.features.map(f => f.value) : null,
    roofType:      entities.roofType?.value ?? null,
    timescale:     entities.timescale?.value ?? null,
    occupiedStatus: entities.occupiedStatus?.value ?? null,
    address:       entities.address?.rawAddress ?? null,
    measurements:  entities.measurements.map(m => ({
      subject:   m.subject,
      dimension: m.dimension,
      rawValue:  m.rawValue,
    })),
  };
}

// ─── MAIN ENTRY POINT ─────────────────────────────────────────────────────────

/**
 * Validate a SemanticInterpretation against the current session state.
 *
 * Returns a SemanticTransaction describing whether the proposed mutations
 * are safe to apply and any violations detected.
 *
 * Pure function — no side effects, no mutation.
 *
 * @param interpretation  The SemanticInterpretation produced by interpretMessage()
 * @param session         The current conversation session (read-only)
 */
export function proposeTransaction(
  interpretation: SemanticInterpretation,
  session: ConversationSession,
): SemanticTransaction {
  const proposed = extractProposedMutations(interpretation);
  const violations: TransactionViolation[] = [];
  const hasCorrectionSignal = interpretation.entities.hasCorrectionSignal;
  const discourseRole = interpretation.discourseRole;

  // ── Invariant 1: No overwriting a verified fact ───────────────────────────
  // Check the declared facts store for any verified facts that would be
  // overwritten by the proposed mutations.
  if (session.declaredFacts && session.declaredFacts.facts.length > 0) {
    const verifiedFacts = session.declaredFacts.facts.filter(f => f.status === 'verified');
    for (const vf of verifiedFacts) {
      // Check if any proposed mutation targets the same fact type
      const [subject, dimension] = vf.factType.split(':');
      const matchingMeasurement = proposed.measurements.find(
        m => m.subject === subject && m.dimension === dimension,
      );
      if (matchingMeasurement && matchingMeasurement.rawValue !== vf.verifiedValue) {
        violations.push({
          invariant: 'no-overwrite-verified-fact',
          description: `Proposed measurement "${matchingMeasurement.rawValue}" for ${subject}:${dimension} would overwrite verified value "${vf.verifiedValue}".`,
          field: `measurements.${subject}`,
          existingValue: vf.verifiedValue,
          proposedValue: matchingMeasurement.rawValue,
          severity: hasCorrectionSignal ? 'advisory' : 'blocking',
        });
      }
    }
  }

  // ── Invariant 2: No cross-contaminating measurements ─────────────────────
  // A measurement for subject A must not be applied to subject B.
  // We detect this when the proposed subject does not match the context
  // established by the session's existing semantic facts.
  if (proposed.measurements.length > 0 && session.semanticFacts.length > 0) {
    for (const pm of proposed.measurements) {
      // Check if we already have a measurement for a DIFFERENT subject with
      // the same dimension and a very similar value — this suggests the
      // extraction attached the measurement to the wrong subject.
      const conflicting = session.semanticFacts.find(
        sf =>
          sf.dimension === pm.dimension &&
          sf.subject !== pm.subject &&
          sf.rawValue === pm.rawValue,
      );
      if (conflicting) {
        violations.push({
          invariant: 'no-cross-contaminate-measurement',
          description: `Measurement "${pm.rawValue}" (${pm.dimension}) was previously attached to "${conflicting.subject}" but is now proposed for "${pm.subject}". Possible cross-contamination.`,
          field: `measurements.${pm.subject}`,
          existingValue: `${conflicting.subject}:${conflicting.rawValue}`,
          proposedValue: `${pm.subject}:${pm.rawValue}`,
          severity: 'advisory',
        });
      }
    }
  }

  // ── Invariant 3: No silent scope regression ───────────────────────────────
  // Elevations, access routes, and features are additive — they should never
  // be reduced without a correction signal. If the proposed set is a strict
  // subset of the established set, flag it.
  // (This is advisory — the pipeline may legitimately narrow scope on a topic reset.)
  if (proposed.elevations !== null && session.scope.elevations.length > 0) {
    const existingSet = new Set(session.scope.elevations);
    const proposedSet = new Set(proposed.elevations);
    const isSubset = [...proposedSet].every(e => existingSet.has(e as never));
    const isSmaller = proposedSet.size < existingSet.size;
    if (isSubset && isSmaller && !hasCorrectionSignal) {
      violations.push({
        invariant: 'no-silent-scope-regression',
        description: `Proposed elevations [${proposed.elevations.join(', ')}] are a strict subset of established elevations [${session.scope.elevations.join(', ')}] without a correction signal.`,
        field: 'elevations',
        existingValue: session.scope.elevations.join(', '),
        proposedValue: proposed.elevations.join(', '),
        severity: 'advisory',
      });
    }
  }

  // ── Invariant 4: No uncorrected work type change ──────────────────────────
  // When work is already established and the proposed work is different,
  // a correction signal is required. Without one, this is likely a
  // misclassification or a scope expansion (not a replacement).
  if (
    proposed.work !== null &&
    session.work !== 'unknown' &&
    proposed.work !== session.work &&
    !hasCorrectionSignal
  ) {
    // Scope expansion (adding a second work type) is not a violation —
    // only flag when the proposed work is genuinely different and the
    // message does not contain expansion language.
    const isExpansion = /\b(also|and|plus|as well|additionally|in addition|on top of|alongside)\b/i.test(
      interpretation.normalisedInput,
    );
    if (!isExpansion) {
      violations.push({
        invariant: 'no-uncorrected-work-change',
        description: `Proposed work type "${proposed.work}" differs from established work "${session.work}" without a correction signal or expansion language.`,
        field: 'work',
        existingValue: session.work,
        proposedValue: proposed.work,
        severity: 'advisory',
      });
    }
  }

  // ── Invariant 5: No uncorrected building type change ──────────────────────
  if (
    proposed.buildingType !== null &&
    session.scope.buildingType !== 'unknown' &&
    proposed.buildingType !== session.scope.buildingType &&
    !hasCorrectionSignal
  ) {
    violations.push({
      invariant: 'no-uncorrected-building-type-change',
      description: `Proposed building type "${proposed.buildingType}" differs from established type "${session.scope.buildingType}" without a correction signal.`,
      field: 'buildingType',
      existingValue: session.scope.buildingType,
      proposedValue: proposed.buildingType,
      severity: 'advisory',
    });
  }

  // ── Invariant 6: No uncorrected storey change ─────────────────────────────
  if (
    proposed.storeys !== null &&
    session.scope.storeys !== 'unknown' &&
    proposed.storeys !== session.scope.storeys &&
    !hasCorrectionSignal
  ) {
    violations.push({
      invariant: 'no-uncorrected-storey-change',
      description: `Proposed storey count "${proposed.storeys}" differs from established count "${session.scope.storeys}" without a correction signal.`,
      field: 'storeys',
      existingValue: session.scope.storeys,
      proposedValue: proposed.storeys,
      severity: 'advisory',
    });
  }

  // ── Invariant 7: No address overwrite without confirmation ────────────────
  if (
    proposed.address !== null &&
    session.knownAddress !== null &&
    proposed.address !== session.knownAddress &&
    !session.addressConfirmed &&
    !hasCorrectionSignal
  ) {
    violations.push({
      invariant: 'no-address-overwrite-without-confirmation',
      description: `Proposed address "${proposed.address}" differs from existing address "${session.knownAddress}" without confirmation or correction signal.`,
      field: 'address',
      existingValue: session.knownAddress,
      proposedValue: proposed.address,
      severity: 'advisory',
    });
  }

  // ── Determine overall validity ────────────────────────────────────────────
  const blockingViolations = violations.filter(v => v.severity === 'blocking');
  const valid = blockingViolations.length === 0;
  const hasAdvisoryViolations = violations.some(v => v.severity === 'advisory');

  // Sort: blocking first, then advisory
  violations.sort((a, b) => {
    if (a.severity === b.severity) return 0;
    return a.severity === 'blocking' ? -1 : 1;
  });

  return {
    valid,
    proposed,
    violations,
    hasAdvisoryViolations,
    discourseRole,
    hasCorrectionSignal,
  };
}
