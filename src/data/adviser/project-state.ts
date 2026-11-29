/**
 * Project State — Payment, Progress, and Scope Change Tracking
 *
 * Trade-agnostic types for tracking the customer's position throughout a job:
 * what has been agreed, what has been paid, what has been done, and what has changed.
 *
 * PRINCIPLES:
 * - Never invent a payment amount.
 * - Never invent payment terms.
 * - Never treat an estimate as a confirmed price.
 * - Never treat a discussion as an agreed variation.
 * - Never tell a customer a payment is due unless that requirement actually exists.
 * - Maintain provenance: confirmed / approximate / customer-provided / inferred / unknown.
 * - The customer remains in control. Ask It explains; it does not decide.
 *
 * DESIGN:
 * All fields are optional or nullable. The session starts with null paymentState
 * and null progressState. These are only populated when genuine information exists.
 * Ask It must never fabricate entries in these structures.
 */

// ─── PAYMENT TYPES ────────────────────────────────────────────────────────────

/**
 * The type of a payment in the job lifecycle.
 *
 * - 'deposit'          — upfront payment before work starts
 * - 'stage'            — payment tied to a defined stage of work
 * - 'progress'         — payment at an agreed point during the job
 * - 'final-balance'    — remaining balance on completion
 * - 'variation'        — additional payment for agreed extra work
 * - 'unknown'          — a payment exists but its type is not yet known
 */
export type PaymentType =
  | 'deposit'
  | 'stage'
  | 'progress'
  | 'final-balance'
  | 'variation'
  | 'unknown';

/**
 * The status of a payment.
 *
 * - 'pending'    — not yet due or not yet paid
 * - 'due'        — currently due
 * - 'paid'       — confirmed as paid
 * - 'disputed'   — customer has raised a concern about this payment
 * - 'unknown'    — status not yet established
 */
export type PaymentStatus = 'pending' | 'due' | 'paid' | 'disputed' | 'unknown';

/**
 * The provenance of a payment amount or term.
 *
 * - 'confirmed'         — explicitly agreed and confirmed
 * - 'quoted'            — from a written quote or estimate
 * - 'customer-stated'   — customer reported it (may need verification)
 * - 'approximate'       — an approximate figure, not a confirmed price
 * - 'inferred'          — inferred from context (treat with caution)
 * - 'unknown'           — provenance not established
 */
export type PaymentProvenance =
  | 'confirmed'
  | 'quoted'
  | 'customer-stated'
  | 'approximate'
  | 'inferred'
  | 'unknown';

/**
 * A single payment term in the job.
 *
 * Represents one payment that is expected, due, or has been made.
 * Never invented — only created when genuine information exists.
 */
export interface PaymentTerm {
  /** Stable identifier for this payment term */
  id: string;
  /** What type of payment this is */
  type: PaymentType;
  /** Plain-English description of what this payment is for */
  description: string;
  /**
   * The amount, if known.
   * NEVER invented. null when not yet established.
   * Stored as a string to preserve the customer's exact wording
   * (e.g. "£500", "10%", "half the total").
   */
  amount: string | null;
  /** Provenance of the amount */
  amountProvenance: PaymentProvenance;
  /** Current status of this payment */
  status: PaymentStatus;
  /**
   * What work this payment relates to.
   * Plain English — e.g. "erection of scaffold", "hire period", "dismantling".
   */
  relatesTo: string | null;
  /**
   * When this payment is due, if known.
   * Plain English — e.g. "before work starts", "on completion", "week 2".
   * NEVER invented.
   */
  whenDue: string | null;
}

/**
 * The full payment state for a job.
 *
 * Only created when genuine payment information exists.
 * Never fabricated.
 */
export interface ProjectPaymentState {
  /** All known payment terms for this job */
  terms: PaymentTerm[];
  /**
   * The total agreed price, if known.
   * NEVER invented. null when not yet established.
   */
  totalAgreedPrice: string | null;
  /** Provenance of the total agreed price */
  totalPriceProvenance: PaymentProvenance;
  /**
   * Whether the customer has been given a formal written quote.
   * null = unknown.
   */
  formalQuoteProvided: boolean | null;
  /**
   * Any payment-related notes the customer has raised.
   * e.g. "customer queried the deposit amount"
   */
  customerNotes: string[];
}

// ─── COMPLETION / PROGRESS TYPES ─────────────────────────────────────────────

/**
 * The status of a piece of work.
 *
 * - 'not-started'   — work has not yet begun
 * - 'in-progress'   — work is underway
 * - 'completed'     — work is done
 * - 'disputed'      — customer has raised a concern about this work
 * - 'unknown'       — status not yet established
 */
export type WorkStatus = 'not-started' | 'in-progress' | 'completed' | 'disputed' | 'unknown';

/**
 * A record of a piece of work and its current status.
 *
 * Never invented — only created when genuine information exists.
 */
export interface CompletionRecord {
  /** Stable identifier */
  id: string;
  /** Plain-English description of this piece of work */
  description: string;
  /** Current status */
  status: WorkStatus;
  /**
   * When this was completed, if known.
   * Plain English — e.g. "Monday 30 September", "this morning".
   * NEVER invented.
   */
  completedAt: string | null;
  /**
   * Any notes about this work item.
   * e.g. "customer confirmed scaffold erected correctly"
   */
  notes: string | null;
}

/**
 * The progress state for a job.
 *
 * Only created when genuine progress information exists.
 */
export interface ProjectProgressState {
  /** All known work items and their status */
  items: CompletionRecord[];
  /**
   * A plain-English summary of where the job currently stands.
   * Only set when there is enough information to say something useful.
   * NEVER invented.
   */
  currentStageSummary: string | null;
}

// ─── SCOPE CHANGE TYPES ───────────────────────────────────────────────────────

/**
 * The nature of a scope change.
 *
 * - 'addition'      — extra work added to the original scope
 * - 'removal'       — work removed from the original scope
 * - 'correction'    — a previously stated fact was corrected
 * - 'clarification' — a previously ambiguous fact was clarified
 * - 'substitution'  — one piece of work replaced by another
 */
export type ScopeChangeType =
  | 'addition'
  | 'removal'
  | 'correction'
  | 'clarification'
  | 'substitution';

/**
 * A record of a change to the agreed scope.
 *
 * Scope changes are recorded so the customer can understand what changed,
 * when it changed, and whether it could affect the price.
 */
export interface ScopeChangeRecord {
  /** Stable identifier */
  id: string;
  /** What type of change this is */
  type: ScopeChangeType;
  /** Plain-English description of what changed */
  description: string;
  /**
   * Whether this change could affect the price.
   * null = unknown / not yet assessed.
   */
  couldAffectPrice: boolean | null;
  /**
   * Whether this change has been agreed with the trade.
   * null = not yet established.
   * NEVER set to true unless there is genuine evidence of agreement.
   */
  agreedWithTrade: boolean | null;
  /**
   * The turn index at which this change was recorded.
   * Used for ordering and for explaining "what changed since we last spoke".
   */
  recordedAtTurn: number;
  /**
   * Any notes about this change.
   */
  notes: string | null;
}

// ─── INFORMATION PROVENANCE ───────────────────────────────────────────────────

/**
 * Richer provenance for all scope facts — not just measurements.
 *
 * Distinguishes between what the customer said, what the trade verified,
 * and what is genuinely confirmed. Never silently upgrades one to another.
 *
 * - 'confirmed'          — explicitly agreed and confirmed by both parties
 * - 'trade-verified'     — the trade has verified this on site
 * - 'physically-verified'— physically measured or inspected on site
 * - 'customer-stated'    — customer said it directly (unverified)
 * - 'customer-approximate' — customer used "about", "roughly", "I think" etc.
 * - 'inferred'           — inferred from context (treat with caution)
 * - 'disputed'           — two statements conflict and cannot be resolved
 * - 'unknown'            — provenance not established
 */
export type InformationProvenance =
  | 'confirmed'
  | 'trade-verified'
  | 'physically-verified'
  | 'customer-stated'
  | 'customer-approximate'
  | 'inferred'
  | 'disputed'
  | 'unknown';

/**
 * A single fact with its provenance.
 *
 * Used to track any piece of project information with full provenance.
 * Never silently convert one provenance to another.
 */
export interface ProvenancedFact {
  /** The field this fact relates to (e.g. 'rear-elevation-width', 'storeys') */
  field: string;
  /** The value as stated or established */
  value: string;
  /** How this fact was established */
  provenance: InformationProvenance;
  /**
   * Whether this fact has been verified by the trade or physically on site.
   * false until trade-verified or physically-verified provenance is set.
   */
  verified: boolean;
  /**
   * If provenance is 'disputed', the conflicting value.
   * null otherwise.
   */
  conflictingValue: string | null;
  /**
   * The source of the conflicting value, if any.
   * e.g. 'trade-stated', 'customer-stated'
   */
  conflictSource: string | null;
  /**
   * Any notes about this fact.
   */
  notes: string | null;
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/**
 * Create an empty payment state.
 * Used when initialising a session — not populated until genuine info exists.
 */
export function emptyPaymentState(): ProjectPaymentState {
  return {
    terms: [],
    totalAgreedPrice: null,
    totalPriceProvenance: 'unknown',
    formalQuoteProvided: null,
    customerNotes: [],
  };
}

/**
 * Create an empty progress state.
 */
export function emptyProgressState(): ProjectProgressState {
  return {
    items: [],
    currentStageSummary: null,
  };
}

/**
 * Return the payment terms that are currently due (status === 'due').
 * Returns an empty array when no payment state exists.
 */
export function getDuePayments(paymentState: ProjectPaymentState | null): PaymentTerm[] {
  if (!paymentState) return [];
  return paymentState.terms.filter(t => t.status === 'due');
}

/**
 * Return the payment terms that have been paid (status === 'paid').
 */
export function getPaidPayments(paymentState: ProjectPaymentState | null): PaymentTerm[] {
  if (!paymentState) return [];
  return paymentState.terms.filter(t => t.status === 'paid');
}

/**
 * Return the payment terms that are still pending (status === 'pending').
 */
export function getPendingPayments(paymentState: ProjectPaymentState | null): PaymentTerm[] {
  if (!paymentState) return [];
  return paymentState.terms.filter(t => t.status === 'pending');
}

/**
 * Return the work items that have been completed.
 */
export function getCompletedWork(progressState: ProjectProgressState | null): CompletionRecord[] {
  if (!progressState) return [];
  return progressState.items.filter(i => i.status === 'completed');
}

/**
 * Return the work items that are still outstanding (not-started or in-progress).
 */
export function getRemainingWork(progressState: ProjectProgressState | null): CompletionRecord[] {
  if (!progressState) return [];
  return progressState.items.filter(
    i => i.status === 'not-started' || i.status === 'in-progress'
  );
}

/**
 * Return scope changes that could affect the price.
 */
export function getPriceAffectingChanges(changes: ScopeChangeRecord[]): ScopeChangeRecord[] {
  return changes.filter(c => c.couldAffectPrice === true);
}

/**
 * Return scope changes that have NOT been agreed with the trade.
 * These are changes the customer has requested but that have not yet been confirmed.
 */
export function getUnagreedChanges(changes: ScopeChangeRecord[]): ScopeChangeRecord[] {
  return changes.filter(c => c.agreedWithTrade !== true);
}

/**
 * Create a ProvenancedFact from a field name and value.
 *
 * Defaults to 'customer-stated' provenance — the most conservative safe default.
 * The caller must explicitly upgrade provenance when verification occurs.
 */
export function createProvenancedFact(
  field: string,
  value: string,
  provenance: import('./project-state').InformationProvenance = 'customer-stated',
  notes: string | null = null,
): import('./project-state').ProvenancedFact {
  return {
    field,
    value,
    provenance,
    verified: provenance === 'trade-verified' || provenance === 'physically-verified',
    conflictingValue: null,
    conflictSource: null,
    notes,
  };
}

/**
 * Mark a ProvenancedFact as disputed.
 *
 * Returns a new fact — never mutates the original.
 * Both the original value and the conflicting value are preserved.
 */
export function markFactDisputed(
  fact: import('./project-state').ProvenancedFact,
  conflictingValue: string,
  conflictSource: string,
): import('./project-state').ProvenancedFact {
  return {
    ...fact,
    provenance: 'disputed',
    verified: false,
    conflictingValue,
    conflictSource,
  };
}

/**
 * Upgrade a fact's provenance to trade-verified or physically-verified.
 *
 * Returns a new fact — never mutates the original.
 * Only call this when there is genuine evidence of verification.
 */
export function verifyFact(
  fact: import('./project-state').ProvenancedFact,
  how: 'trade-verified' | 'physically-verified',
): import('./project-state').ProvenancedFact {
  return {
    ...fact,
    provenance: how,
    verified: true,
    conflictingValue: null,
    conflictSource: null,
  };
}

// ─── PROVENANCE BRIDGE ────────────────────────────────────────────────────────

/**
 * Map an InformationProvenance value to the equivalent VerificationStatus
 * used by the newer FactProvenance / DeclaredFactsStore system.
 *
 * This bridge allows callers to work with either provenance system and
 * convert between them without losing information.
 *
 * Mapping:
 *   'confirmed'            → 'verified'
 *   'trade-verified'       → 'verified'
 *   'physically-verified'  → 'verified'
 *   everything else        → 'declared'
 */
export function informationProvenanceToVerificationStatus(
  provenance: InformationProvenance,
): 'declared' | 'verified' {
  switch (provenance) {
    case 'confirmed':
    case 'trade-verified':
    case 'physically-verified':
      return 'verified';
    default:
      return 'declared';
  }
}

/**
 * Map a VerificationStatus from the newer FactProvenance system back to
 * the closest InformationProvenance equivalent.
 *
 * Used when the older system needs to consume a fact from the newer system.
 *
 * Mapping:
 *   'verified'  → 'confirmed'
 *   'declared'  → 'customer-stated'
 */
export function verificationStatusToInformationProvenance(
  status: 'declared' | 'verified',
): InformationProvenance {
  return status === 'verified' ? 'confirmed' : 'customer-stated';
}

/**
 * Determine whether an InformationProvenance value represents a verified state.
 *
 * A fact is considered verified when its provenance is one of:
 *   'confirmed', 'trade-verified', 'physically-verified'
 *
 * All other values (including 'disputed') are not verified.
 */
export function isInformationProvenanceVerified(
  provenance: InformationProvenance,
): boolean {
  return (
    provenance === 'confirmed' ||
    provenance === 'trade-verified' ||
    provenance === 'physically-verified'
  );
}
