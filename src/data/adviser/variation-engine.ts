/**
 * Variation Engine — Trade Voice Updates & Variation Lifecycle
 *
 * Handles two related concerns:
 *
 * 1. TRADE VOICE UPDATES
 *    The scaffolding trade can send natural-language updates about an active
 *    job. The engine classifies the update type and determines what session
 *    state to mutate.
 *
 * 2. VARIATION / CHANGE-OF-SCOPE LIFECYCLE
 *    Recognises when a new request represents a change to the previously
 *    agreed scope and manages the lifecycle from new-request through to
 *    accepted, declined, or requires-human-assessment.
 *
 * PRINCIPLES:
 * - Never auto-accept a variation.
 * - Never invent a price for a variation.
 * - Never silently overwrite the original scope.
 * - The original scope is always preserved.
 * - Uncertain information remains uncertain.
 * - Disputed information remains disputed.
 * - Human handover is triggered when the system cannot safely determine
 *   the requirement from available information.
 *
 * No external dependencies. No npm packages.
 */

import {
  detectHireSignal,
  applyHireSignal,
  createHirePeriod,
  type HirePeriod,
} from './hire-period';

// ─── TRADE UPDATE TYPES ───────────────────────────────────────────────────────

/**
 * The classification of a trade update.
 *
 * - 'fact-update'              — updates an existing known fact (e.g. access tighter than expected)
 * - 'new-information'          — introduces information not previously in scope
 * - 'expectation-change'       — changes an existing expectation (e.g. job ready earlier)
 * - 'variation-proposed'       — customer has requested extra or changed work
 * - 'unresolved-issue'         — something has arisen that needs attention
 * - 'needs-customer-confirmation' — requires the customer to confirm before proceeding
 * - 'needs-human-intervention' — requires a human to assess or decide
 * - 'hire-update'              — relates to the hire period (extension, strike, ready)
 * - 'progress-update'          — reports on work completion or stage
 * - 'unknown'                  — could not classify
 */
export type TradeUpdateClassification =
  | 'fact-update'
  | 'new-information'
  | 'expectation-change'
  | 'variation-proposed'
  | 'unresolved-issue'
  | 'needs-customer-confirmation'
  | 'needs-human-intervention'
  | 'hire-update'
  | 'progress-update'
  | 'unknown';

/**
 * A classified trade update ready for application to the session.
 */
export interface TradeUpdate {
  /** The raw text the trade provided */
  rawText: string;
  /** How the engine classified this update */
  classification: TradeUpdateClassification;
  /**
   * A plain-English summary of what the update means.
   * Never invented — derived from the trade's own words.
   */
  summary: string;
  /**
   * Whether this update could affect the price.
   * null = cannot determine from available information.
   */
  couldAffectPrice: boolean | null;
  /**
   * Whether this update requires customer confirmation before proceeding.
   */
  requiresCustomerConfirmation: boolean;
  /**
   * Whether this update requires human assessment.
   */
  requiresHumanAssessment: boolean;
  /**
   * The specific field or area of the project this update relates to.
   * e.g. 'access', 'hire-period', 'scope', 'payment', 'progress'
   * null when not determinable.
   */
  relatesTo: string | null;
}

// ─── VARIATION LIFECYCLE ──────────────────────────────────────────────────────

/**
 * The lifecycle status of a variation request.
 *
 * - 'new-request'               — customer or trade has raised a new request
 * - 'proposed'                  — variation has been formally proposed
 * - 'clarification-required'    — more information needed before it can be assessed
 * - 'accepted'                  — variation has been agreed by both parties
 * - 'declined'                  — variation has been declined
 * - 'requires-human-assessment' — cannot be assessed without specialist input
 */
export type VariationStatus =
  | 'new-request'
  | 'proposed'
  | 'clarification-required'
  | 'accepted'
  | 'declined'
  | 'requires-human-assessment';

/**
 * A variation record — a change to the previously agreed scope.
 *
 * Extends the basic scope-change concept with a full lifecycle.
 * The original scope is NEVER overwritten by a variation.
 * A variation must be explicitly accepted before it affects the agreed scope.
 */
export interface VariationRecord {
  /** Stable identifier */
  id: string;
  /** The raw text that triggered this variation */
  rawRequest: string;
  /** Plain-English description of what is being requested */
  description: string;
  /** Current lifecycle status */
  status: VariationStatus;
  /**
   * Whether this variation could affect the price.
   * null = not yet assessed.
   * NEVER set to false unless there is genuine evidence it won't.
   */
  couldAffectPrice: boolean | null;
  /**
   * Whether a price has been agreed for this variation.
   * null = not yet established.
   * NEVER invented.
   */
  priceAgreed: boolean | null;
  /**
   * The agreed price for this variation, if known.
   * NEVER invented. null when not established.
   * Stored as a string to preserve exact wording.
   */
  agreedPrice: string | null;
  /**
   * Whether this variation requires specialist design or assessment.
   * e.g. complex bridging, temporary roof, unusual loading.
   */
  requiresSpecialistAssessment: boolean;
  /**
   * The turn index at which this variation was first recorded.
   */
  recordedAtTurn: number;
  /**
   * The turn index at which the status last changed.
   */
  statusChangedAtTurn: number;
  /**
   * Any notes about this variation.
   */
  notes: string | null;
}

// ─── TRADE UPDATE CLASSIFICATION ─────────────────────────────────────────────

/** Phrases indicating a hire-period update */
const HIRE_UPDATE_PATTERNS = [
  /\b(leave|left|keep|keeping)\b.{0,30}\b(scaffold|scaffolding)\b.{0,20}\b(up|erected|standing)\b/i,
  /\b(scaffold|scaffolding)\b.{0,30}\b(left up|kept up|staying up|remain up|up another|up for another)\b/i,
  /\b(ready to strike|strike (the |it |scaffold|scaffolding)|come down|take down|dismantle|dismantling)\b/i,
  /\b(extension|extend|extending)\b.{0,30}\b(hire|period|week|weeks|month|months|day|days)\b/i,
  /\b(hire period|hire extension|off.?hire|end of hire)\b/i,
  /\b(another (week|two weeks|fortnight|month|few weeks|couple of weeks))\b/i,
];

/** Phrases indicating striking is complete (checked before hire-update to avoid misclassification) */
const STRIKING_COMPLETE_PATTERNS = [
  /\bstriking (complete|done|finished|completed)\b/i,
  /\b(scaffold|scaffolding) (has been|'?s been|is|'?s) (struck|dismantled|removed|taken down|down|gone|away|cleared)\b/i,
  /\bdismantling (complete|done|finished|completed)\b/i,
];

/** Phrases indicating a progress update */
const PROGRESS_UPDATE_PATTERNS = [
  /\b(job is|work is|scaffold is|scaffolding is)\b.{0,30}\b(ready|complete|done|finished|erected|up|standing)\b/i,
  /\b(erected|erection complete|erection done|scaffold up|scaffolding up|scaffold erected|scaffolding erected)\b/i,
  /\b(stage|phase|lift)\b.{0,20}\b(complete|done|finished|ready)\b/i,
  /\b(inspection|handover|sign.?off)\b.{0,20}\b(done|complete|ready|passed|required)\b/i,
  /\b(striking|struck|dismantled|taken down|removed)\b.{0,30}\b(complete|done|finished|today|yesterday|this morning)\b/i,
];

/** Phrases indicating a variation has been proposed by the customer */
const VARIATION_REQUEST_PATTERNS = [
  /\b(customer|they|he|she)\b.{0,30}\b(wants?|asked?|request(ed)?|would like|needs?)\b.{0,60}\b(scaffold|scaffolding|chimney|lift|board|access|roof|conservatory|extension|garage|bridge|bridg)\b/i,
  /\b(asked (us|me) to scaffold|asked (us|me) to add|asked (us|me) to include|asked (us|me) to extend|asked (us|me) to board)\b/i,
  /\b(can (you|we) (scaffold|add|include|extend|board|bridge|lift|access))\b/i,
  /\b(wants? (the|a|an) (scaffold|scaffolding|chimney|lift|board|access|roof|conservatory|extension|garage))\b/i,
  /\b(additional (work|scaffold|scaffolding|lift|board|access|chimney))\b/i,
  /\b(extra (work|scaffold|scaffolding|lift|board|access|chimney))\b/i,
];

/** Phrases indicating a fact update (something is different from expected) */
const FACT_UPDATE_PATTERNS = [
  /\b(tighter|narrower|wider|higher|lower|bigger|smaller|longer|shorter)\b.{0,30}\b(than expected|than thought|than anticipated|than we thought|than we expected)\b/i,
  /\b(access is|passage is|gap is|clearance is)\b.{0,30}\b(tighter|narrower|restricted|blocked|limited)\b/i,
  /\b(found|discovered|turns out|it turns out|it appears|we found|we discovered)\b.{0,60}\b(access|passage|gap|clearance|height|width|length|storey|floor|level)\b/i,
  /\b(actually|in fact|it'?s (actually|in fact))\b.{0,40}\b(tighter|narrower|wider|higher|lower|bigger|smaller|longer|shorter|different|not what)\b/i,
];

/** Phrases indicating an unresolved issue */
const UNRESOLVED_ISSUE_PATTERNS = [
  /\b(problem|issue|concern|complication|difficulty|obstacle|obstruction)\b/i,
  /\b(can'?t|cannot|unable to|not possible|not able to)\b.{0,40}\b(access|reach|erect|scaffold|proceed|continue)\b/i,
  /\b(neighbour|next door|adjacent)\b.{0,30}\b(objecting|refusing|blocking|won'?t allow|not allowing|complaint|complaining)\b/i,
  /\b(council|highway|permit|licence|permission)\b.{0,30}\b(required|needed|refused|denied|pending|outstanding)\b/i,
];

/** Phrases indicating human intervention is needed */
const HUMAN_INTERVENTION_PATTERNS = [
  /\b(design|designer|engineer|structural|specialist|complex|unusual|bespoke)\b.{0,30}\b(required|needed|assessment|calculation|drawing|sign.?off)\b/i,
  /\b(loading|load bearing|cantilever|cantilevered|bridging|bridge)\b.{0,30}\b(required|needed|unusual|complex|heavy|significant)\b/i,
  /\b(temporary roof|temp roof|weather protection|full encapsulation)\b/i,
  /\b(highway|pavement licence|s278|traffic management|road closure)\b.{0,30}\b(required|needed|complex|unusual|significant)\b/i,
];

/** Phrases indicating customer confirmation is needed */
const CUSTOMER_CONFIRMATION_PATTERNS = [
  /\b(customer (needs?|must|should|has to) (confirm|approve|agree|sign|authorise|authorize))\b/i,
  /\b(waiting for (customer|them|him|her) to (confirm|approve|agree|sign|authorise|authorize))\b/i,
  /\b(need(s?) (customer|their|his|her) (confirmation|approval|agreement|sign.?off|authorisation|authorization))\b/i,
  /\b(customer (hasn'?t|has not|yet to) (confirmed|approved|agreed|signed|authorised|authorized))\b/i,
  /\bcustomer needs? to (confirm|approve|agree|sign|authorise|authorize)\b/i,
];

/**
 * Classify a trade update from natural-language text.
 *
 * Returns a TradeUpdate with classification, summary, and flags.
 * Never invents information — only derives from the trade's own words.
 */
export function classifyTradeUpdate(rawText: string, turnIndex: number): TradeUpdate {
  const text = rawText.trim();

  // Check patterns in priority order
  const isStrikingComplete = STRIKING_COMPLETE_PATTERNS.some(r => r.test(text));
  const isHireUpdate = !isStrikingComplete && HIRE_UPDATE_PATTERNS.some(r => r.test(text));
  const isProgressUpdate = isStrikingComplete || PROGRESS_UPDATE_PATTERNS.some(r => r.test(text));
  const isVariationRequest = VARIATION_REQUEST_PATTERNS.some(r => r.test(text));
  const isFactUpdate = FACT_UPDATE_PATTERNS.some(r => r.test(text));
  const isUnresolvedIssue = UNRESOLVED_ISSUE_PATTERNS.some(r => r.test(text));
  const isHumanIntervention = HUMAN_INTERVENTION_PATTERNS.some(r => r.test(text));
  const isCustomerConfirmation = CUSTOMER_CONFIRMATION_PATTERNS.some(r => r.test(text));

  // Determine classification (priority order)
  let classification: TradeUpdateClassification = 'unknown';
  let relatesTo: string | null = null;

  if (isHumanIntervention) {
    classification = 'needs-human-intervention';
    relatesTo = 'specialist-assessment';
  } else if (isCustomerConfirmation) {
    classification = 'needs-customer-confirmation';
    relatesTo = 'confirmation';
  } else if (isHireUpdate && !isVariationRequest) {
    // Pure hire update (e.g. "ready to strike", "scaffold left up another fortnight")
    // When the text is ALSO a variation request (e.g. "customer wants scaffold left up
    // another two weeks"), classify as hire-update because the hire-period is the
    // primary subject — the variation aspect is captured by the hire-update classification.
    classification = 'hire-update';
    relatesTo = 'hire-period';
  } else if (isHireUpdate && isVariationRequest) {
    // Hire extension requested by customer — still a hire-update
    classification = 'hire-update';
    relatesTo = 'hire-period';
  } else if (isProgressUpdate) {
    classification = 'progress-update';
    relatesTo = 'progress';
  } else if (isVariationRequest) {
    classification = 'variation-proposed';
    relatesTo = 'scope';
  } else if (isUnresolvedIssue) {
    classification = 'unresolved-issue';
    relatesTo = 'issue';
  } else if (isFactUpdate) {
    classification = 'fact-update';
    relatesTo = detectFactUpdateSubject(text);
  }

  // Determine price impact
  const couldAffectPrice = determinesPriceImpact(text, classification);

  // Determine flags
  const requiresCustomerConfirmation =
    classification === 'needs-customer-confirmation' ||
    classification === 'variation-proposed' ||
    isCustomerConfirmation;

  const requiresHumanAssessment =
    classification === 'needs-human-intervention' ||
    isHumanIntervention;

  // Build summary from the trade's own words
  const summary = buildUpdateSummary(text, classification);

  return {
    rawText: text,
    classification,
    summary,
    couldAffectPrice,
    requiresCustomerConfirmation,
    requiresHumanAssessment,
    relatesTo,
  };
}

/** Detect what subject a fact-update relates to */
function detectFactUpdateSubject(text: string): string {
  if (/\b(access|passage|gap|clearance|side|entry|entrance)\b/i.test(text)) return 'access';
  if (/\b(height|storey|floor|level)\b/i.test(text)) return 'height';
  if (/\b(width|wide|narrow)\b/i.test(text)) return 'width';
  if (/\b(length|long|short)\b/i.test(text)) return 'length';
  if (/\b(chimney|stack)\b/i.test(text)) return 'chimney';
  if (/\b(conservatory)\b/i.test(text)) return 'conservatory';
  if (/\b(roof|roofing)\b/i.test(text)) return 'roof';
  return 'general';
}

/** Determine whether a trade update could affect the price */
function determinesPriceImpact(
  text: string,
  classification: TradeUpdateClassification,
): boolean | null {
  // Variations always could affect price
  if (classification === 'variation-proposed') return true;

  // Hire extensions could affect price
  if (classification === 'hire-update') {
    if (/\b(extension|extend|another|longer|extra|additional)\b/i.test(text)) return true;
    if (/\b(strike|striking|come down|dismantle)\b/i.test(text)) return false;
    return null;
  }

  // Access issues could affect price (may need additional equipment)
  if (
    classification === 'fact-update' &&
    /\b(tighter|narrower|restricted|blocked|limited)\b/i.test(text)
  ) {
    return true;
  }

  // Human intervention / specialist design always could affect price
  if (classification === 'needs-human-intervention') return true;

  // Progress updates don't affect price
  if (classification === 'progress-update') return false;

  return null;
}

/** Build a plain-English summary of the update */
function buildUpdateSummary(text: string, classification: TradeUpdateClassification): string {
  switch (classification) {
    case 'hire-update':
      if (/\b(ready to strike|strike|come down|dismantle)\b/i.test(text)) {
        return 'Scaffold ready to be struck / dismantled.';
      }
      if (/\b(extension|extend|another|longer|extra)\b/i.test(text)) {
        return 'Hire period extension requested.';
      }
      return 'Hire period update.';

    case 'progress-update':
      if (/\b(erected|erection complete|scaffold up|scaffolding up)\b/i.test(text)) {
        return 'Scaffold erected — erection stage complete.';
      }
      if (/\b(striking|struck|dismantled|taken down|removed)\b/i.test(text)) {
        return 'Scaffold struck / dismantled.';
      }
      if (/\b(inspection|handover)\b/i.test(text)) {
        return 'Inspection or handover update.';
      }
      return 'Progress update on the job.';

    case 'variation-proposed':
      return 'Customer has requested a change or addition to the agreed scope.';

    case 'fact-update':
      return 'A site fact has been found to differ from what was expected.';

    case 'unresolved-issue':
      return 'An issue has arisen that requires attention.';

    case 'needs-customer-confirmation':
      return 'Customer confirmation is required before proceeding.';

    case 'needs-human-intervention':
      return 'This requires specialist assessment or human decision.';

    default:
      return 'Trade update received.';
  }
}

// ─── VARIATION DETECTION ──────────────────────────────────────────────────────

/**
 * Detect whether a customer or trade message contains a variation request.
 *
 * A variation is a request to change or add to the previously agreed scope.
 * Returns true when a variation request is detected.
 *
 * Does NOT auto-accept. Detection only.
 */
export function detectVariationRequest(text: string): boolean {
  const lower = text.toLowerCase();

  // Direct addition requests
  if (/\b(can you (also|as well|additionally)|could you (also|as well|additionally))\b/i.test(text)) return true;
  if (/\b(scaffold the chimney as well|scaffold the chimney too|add the chimney)\b/i.test(text)) return true;
  if (/\b(can you (scaffold|add|include|extend|board|bridge|lift|access))\b/i.test(text)) return true;
  if (/\b(can you leave (it|the scaffold|the scaffolding) up)\b/i.test(text)) return true;
  if (/\b(leave (it|the scaffold|the scaffolding) up (another|for another|an extra))\b/i.test(text)) return true;
  if (/\b(add a lift|add another lift|add (a |an )?(extra|additional) lift)\b/i.test(text)) return true;
  if (/\b(bridge the conservatory|scaffold the conservatory|board (another|an extra|additional) section)\b/i.test(text)) return true;
  if (/\b(as well|in addition|additionally|on top of that|while you'?re (at it|there))\b/i.test(text)) return true;

  // Hire extension requests
  if (/\b(leave (it|the scaffold|scaffolding) up (another|for another|an extra|a few more))\b/i.test(text)) return true;
  if (/\b(another (week|two weeks|fortnight|month|few weeks|couple of weeks))\b/i.test(lower)) return true;
  if (/\b(extend (the hire|the scaffold|the scaffolding|it))\b/i.test(text)) return true;

  return false;
}

/**
 * Classify a variation request to determine whether it:
 * - can be assessed from available information
 * - requires clarification
 * - requires specialist/human assessment
 * - could affect the price
 *
 * Returns a partial VariationRecord (without id or turn index — caller sets those).
 */
export function classifyVariation(
  rawRequest: string,
): Pick<VariationRecord, 'description' | 'status' | 'couldAffectPrice' | 'requiresSpecialistAssessment' | 'notes'> {
  const text = rawRequest;

  // Specialist assessment required
  const needsSpecialist =
    /\b(temporary roof|temp roof|complex bridging|major cantilever|cantilevered|unusual loading|specialist design|structural design|engineer|designer)\b/i.test(text) ||
    /\b(highway|pavement licence|traffic management|road closure)\b.{0,30}\b(complex|unusual|significant|major)\b/i.test(text);

  if (needsSpecialist) {
    return {
      description: buildVariationDescription(text),
      status: 'requires-human-assessment',
      couldAffectPrice: true,
      requiresSpecialistAssessment: true,
      notes: 'Specialist assessment required before this variation can be priced or accepted.',
    };
  }

  // Hire extension — always could affect price, needs confirmation
  const isHireExtension =
    /\b(leave (it|the scaffold|scaffolding) up|extend (the hire|the scaffold|scaffolding)|another (week|two weeks|fortnight|month|few weeks))\b/i.test(text);

  if (isHireExtension) {
    return {
      description: buildVariationDescription(text),
      status: 'proposed',
      couldAffectPrice: true,
      requiresSpecialistAssessment: false,
      notes: 'Hire extension may involve additional charges. Requires confirmation.',
    };
  }

  // Additional scaffold element (chimney, lift, board, etc.)
  const isAdditionalElement =
    /\b(chimney|lift|board|conservatory|bridge|extension|garage|outbuilding|dormer|bay window|porch)\b/i.test(text);

  if (isAdditionalElement) {
    return {
      description: buildVariationDescription(text),
      status: 'proposed',
      couldAffectPrice: true,
      requiresSpecialistAssessment: false,
      notes: 'Additional scaffold element — price impact to be assessed.',
    };
  }

  // General variation — needs clarification
  return {
    description: buildVariationDescription(text),
    status: 'clarification-required',
    couldAffectPrice: null,
    requiresSpecialistAssessment: false,
    notes: 'Variation request received — clarification needed before assessment.',
  };
}

/** Build a plain-English description of a variation from the raw request */
function buildVariationDescription(text: string): string {
  // Hire extension
  if (/\b(leave (it|the scaffold|scaffolding) up|extend (the hire|the scaffold|scaffolding))\b/i.test(text)) {
    const durationMatch = text.match(/\b(another|an extra|a further)\b.{0,20}\b(week|two weeks|fortnight|month|few weeks|couple of weeks|day|days)\b/i);
    if (durationMatch) return `Hire period extension: ${durationMatch[0]}.`;
    return 'Hire period extension requested.';
  }

  // Chimney
  if (/\bchimney\b/i.test(text)) return 'Additional scaffold to chimney requested.';

  // Lift
  if (/\blift\b/i.test(text)) return 'Additional lift requested.';

  // Conservatory bridging
  if (/\bconservatory\b/i.test(text)) return 'Scaffold bridging over conservatory requested.';

  // Boarding
  if (/\bboard\b/i.test(text)) return 'Additional boarding requested.';

  // Generic
  return 'Change or addition to agreed scope requested.';
}

// ─── VARIATION RECORD FACTORY ─────────────────────────────────────────────────

/**
 * Create a new VariationRecord from a raw request.
 *
 * The record starts at 'new-request' status.
 * The caller is responsible for setting the id and turn index.
 */
export function createVariationRecord(
  rawRequest: string,
  turnIndex: number,
  idSuffix: number,
): VariationRecord {
  const classified = classifyVariation(rawRequest);

  return {
    id: `var-${turnIndex}-${idSuffix}`,
    rawRequest,
    description: classified.description,
    status: classified.status,
    couldAffectPrice: classified.couldAffectPrice,
    priceAgreed: null,
    agreedPrice: null,
    requiresSpecialistAssessment: classified.requiresSpecialistAssessment,
    recordedAtTurn: turnIndex,
    statusChangedAtTurn: turnIndex,
    notes: classified.notes,
  };
}

/**
 * Update the status of an existing variation record.
 *
 * Returns a new record — never mutates the original.
 * The original scope is always preserved.
 */
export function updateVariationStatus(
  record: VariationRecord,
  newStatus: VariationStatus,
  turnIndex: number,
  notes?: string,
): VariationRecord {
  return {
    ...record,
    status: newStatus,
    statusChangedAtTurn: turnIndex,
    notes: notes ?? record.notes,
  };
}

// ─── HUMAN HANDOVER TRIGGERS ──────────────────────────────────────────────────

/**
 * The categories of situation that require human handover.
 * Ask It must NOT guess in these situations.
 */
export const HUMAN_HANDOVER_TRIGGERS: ReadonlyArray<{
  pattern: RegExp;
  reason: string;
}> = [
  {
    pattern: /\b(temporary roof|temp roof|weather protection|full encapsulation)\b/i,
    reason: 'Complex temporary roof — requires specialist assessment.',
  },
  {
    pattern: /\b(major cantilever|cantilevered|complex bridging)\b/i,
    reason: 'Major cantilevered or bridging structure — requires specialist design.',
  },
  {
    pattern: /\b(unusual loading|heavy loading|load bearing|structural loading)\b/i,
    reason: 'Unusual loading arrangement — requires structural assessment.',
  },
  {
    pattern: /\b(specialist design|structural design|engineer|designer)\b.{0,30}\b(required|needed|necessary)\b/i,
    reason: 'Specialist design required.',
  },
  {
    pattern: /\b(highway|pavement licence|s278|traffic management|road closure)\b/i,
    reason: 'Complex highway or public access situation — requires specialist assessment.',
  },
  {
    pattern: /\b(unusual ground|poor ground|unstable ground|ground conditions?|ground (is|are) (unusual|poor|unstable|soft|waterlogged|contaminated))\b/i,
    reason: 'Unusual ground conditions — requires site assessment.',
  },
  {
    pattern: /\b(listed building|grade (i|ii|one|two)|heritage|conservation area)\b.{0,30}\b(complex|unusual|significant|special|restricted)\b/i,
    reason: 'Listed or heritage building with complex requirements.',
  },
];

/**
 * Determine whether a message triggers a human handover requirement.
 *
 * Returns the reason string if a trigger is matched, null otherwise.
 */
export function detectHumanHandoverTrigger(text: string): string | null {
  for (const trigger of HUMAN_HANDOVER_TRIGGERS) {
    if (trigger.pattern.test(text)) return trigger.reason;
  }
  return null;
}

// ─── VARIATION CONFIRMATION / DECLINE ────────────────────────────────────────

/**
 * Detect whether a customer message confirms a proposed variation.
 *
 * Returns true when the customer is clearly accepting a proposed change.
 * Does NOT auto-accept — this is detection only. The caller must update
 * the variation record explicitly.
 *
 * Only returns true when there is a clear, unambiguous acceptance signal.
 * Ambiguous responses (e.g. "maybe", "I'll think about it") return false.
 */
export function detectVariationConfirmation(text: string): boolean {
  // Strong acceptance signals
  if (/\b(yes please|yes, please|go ahead|please do|that'?s fine|that sounds good|agreed|i agree|i accept|i confirm|confirm that|yes to that|yes, do that|please proceed|proceed with that)\b/i.test(text)) return true;
  if (/\b(yes (please|go ahead|do it|that'?s fine|that sounds good|i agree|i accept))\b/i.test(text)) return true;
  if (/\b(ok(ay)?,? (go ahead|please do|that'?s fine|proceed))\b/i.test(text)) return true;
  if (/\b(sounds good,? (go ahead|please do|proceed))\b/i.test(text)) return true;
  if (/\b(i'?d like (that|to proceed|to go ahead|you to do that))\b/i.test(text)) return true;
  if (/\b(please (add|include|do|proceed with|go ahead with) (that|it|the (chimney|lift|board|extension|conservatory|variation))\b)/i.test(text)) return true;

  return false;
}

/**
 * Detect whether a customer message declines a proposed variation.
 *
 * Returns true when the customer is clearly declining a proposed change.
 * Does NOT auto-decline — this is detection only.
 */
export function detectVariationDecline(text: string): boolean {
  // Strong decline signals
  if (/\b(no thanks|no thank you|don'?t (bother|do it|proceed|add|include)|not (now|at the moment|this time)|leave it|forget it|cancel that|don'?t worry about (it|that))\b/i.test(text)) return true;
  if (/\b(i'?ll (pass|leave it|not bother)|not (interested|needed|required)|not going to (bother|proceed|do it))\b/i.test(text)) return true;
  if (/\b(please (don'?t|do not) (add|include|proceed|do) (that|it))\b/i.test(text)) return true;
  if (/\b(decided (not to|against)|changed my mind|won'?t (bother|proceed|go ahead))\b/i.test(text)) return true;

  return false;
}

// ─── TRADE UPDATE SESSION INTEGRATION ────────────────────────────────────────

/**
 * Apply a trade update to the session state.
 *
 * This is the primary integration point between the trade voice update
 * system and the session state. It:
 * - Classifies the update
 * - Updates the hire period if applicable
 * - Records variations if applicable
 * - Returns the classified update for the caller to use
 *
 * The caller is responsible for appending to the audit log.
 *
 * IMPORTANT: This function mutates the session's hirePeriod and variations
 * arrays. It does NOT mutate the scope — scope changes require explicit
 * customer confirmation.
 */
export function applyTradeUpdateToSession(
  session: {
    hirePeriod: HirePeriod | null;
    variations: VariationRecord[];
  },
  rawText: string,
  turnIndex: number,
): TradeUpdate {
  const update = classifyTradeUpdate(rawText, turnIndex);

  // Apply hire period update
  if (update.classification === 'hire-update' || update.classification === 'progress-update') {
    const hireSignal = detectHireSignal(rawText);
    if (hireSignal) {
      const current = session.hirePeriod ?? createHirePeriod();
      session.hirePeriod = applyHireSignal(current, hireSignal, rawText);
    }
  }

  // Record variation if proposed
  if (update.classification === 'variation-proposed') {
    const idSuffix = session.variations.length;
    const record = createVariationRecord(rawText, turnIndex, idSuffix);
    session.variations.push(record);
  }

  return update;
}

/**
 * Build a handover summary from the session state.
 *
 * Packages all collected information so the customer does not have to
 * repeat themselves when the scaffolding team takes over.
 *
 * Returns a plain-English summary string.
 */
export function buildHandoverSummary(params: {
  work: string;
  locationName: string | null;
  knownAddress: string | null;
  buildingType: string;
  storeys: string;
  elevations: string[];
  features: string[];
  accessRoutes: string[];
  semanticFacts: Array<{ subject: string; dimension: string; rawValue: string; provenance: string }>;
  variations: VariationRecord[];
  handoverReason: string | null;
}): string {
  const lines: string[] = [];

  lines.push('HANDOVER SUMMARY — All Scaffolding Services Kent');
  lines.push('');

  if (params.handoverReason) {
    lines.push(`Reason for handover: ${params.handoverReason}`);
    lines.push('');
  }

  lines.push('WHAT HAS BEEN ESTABLISHED:');

  if (params.work && params.work !== 'unknown') {
    lines.push(`  Work type: ${params.work}`);
  }

  if (params.knownAddress) {
    lines.push(`  Address: ${params.knownAddress}`);
  } else if (params.locationName) {
    lines.push(`  Location: ${params.locationName}`);
  }

  if (params.buildingType && params.buildingType !== 'unknown') {
    lines.push(`  Building type: ${params.buildingType}`);
  }

  if (params.storeys && params.storeys !== 'unknown') {
    lines.push(`  Storeys: ${params.storeys}`);
  }

  if (params.elevations.length > 0) {
    lines.push(`  Elevations: ${params.elevations.join(', ')}`);
  }

  if (params.features.length > 0) {
    lines.push(`  Features: ${params.features.join(', ')}`);
  }

  if (params.accessRoutes.length > 0) {
    lines.push(`  Access: ${params.accessRoutes.join(', ')}`);
  }

  if (params.semanticFacts.length > 0) {
    lines.push('');
    lines.push('MEASUREMENTS / FACTS (customer-provided):');
    for (const fact of params.semanticFacts) {
      lines.push(`  ${fact.subject} ${fact.dimension}: ${fact.rawValue} [${fact.provenance}]`);
    }
  }

  if (params.variations.length > 0) {
    lines.push('');
    lines.push('VARIATIONS / CHANGES REQUESTED:');
    for (const v of params.variations) {
      lines.push(`  ${v.description} [${v.status}]`);
    }
  }

  lines.push('');
  lines.push('The customer does not need to repeat any of the above information.');

  return lines.join('\n');
}
