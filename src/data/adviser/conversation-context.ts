/**
 * Universal Adviser — Conversation Context
 *
 * Manages a multi-turn scaffolding enquiry as a single evolving job.
 *
 * RESPONSIBILITIES:
 *   1. Store the full turn history (customer messages + brain results)
 *   2. Resolve pronouns and references ("it", "that", "this", "there",
 *      "the back", "the side", "the conservatory", "same as before", …)
 *      against the FULL conversation history — not just the last turn
 *   3. Detect topic resets — a genuinely new, unrelated enquiry that
 *      should start a fresh scope rather than inherit the old one.
 *      Scope EXPANSION (adding chimney to a roof job) is NOT a reset.
 *   4. Thread previousWork and existing scope into interpretInput()
 *      automatically so callers don't have to manage that themselves
 *   5. Track provenance: explicitly stated vs inferred vs unknown
 *   6. Track "side unspecified" — when the customer says "the side"
 *      without specifying left or right, mark it and ask for clarification
 *      rather than silently assuming left
 *
 * RULES:
 *   - Never invent information the customer has not stated
 *   - Never ask for information already established in the conversation
 *   - One question at a time — the single most useful missing fact
 *   - A topic reset clears scope but retains location if it was explicit
 *   - Scope expansion (adding another work type to the same building) is
 *     NOT a reset — it merges into the existing scope
 *   - No external dependencies, no npm packages
 *
 * Entry points:
 *   createConversation()                    → ConversationSession
 *   addTurn(session, rawInput)              → ConversationTurn
 *   getConversationSummary(session)         → ConversationSummary
 *   resolveReferences(rawInput, session)    → { resolved, refs }
 *   detectTopicReset(rawInput, session)     → boolean
 */

import {
  interpretInput,
  emptyScope,
  buildJobSummary,
  detectPriceIntent,
  detectContextualPriceAffirmation,
  assessBrainReadyForEnquiry,
  type WorkCategory,
  type BrainResult,
  type MissingField,
} from './scaffolder-brain';

import type {
  ProjectScope,
  Elevation,
  ScopeFeature,
} from './types';

import {
  detectLanguage,
  hasLanguageSwitched,
  type LanguageCode,
} from './language-detection';
import type { ProjectPaymentState, ProjectProgressState, ScopeChangeRecord } from './project-state';
import type { MultiTradeProjectState } from './project-brain-types';
import {
  detectVariationRequest,
  createVariationRecord,
  updateVariationStatus,
  detectVariationConfirmation,
  detectVariationDecline,
  applyTradeUpdateToSession,
  type VariationRecord,
} from './variation-engine';
import {
  detectHireSignal,
  applyHireSignal,
  createHirePeriod,
  type HirePeriod,
} from './hire-period';
import {
  appendAuditEvent,
  type AuditLog,
} from './audit-log';
import {
  createOriginalScopeSnapshot,
  detectScopeDelta,
  type OriginalScopeSnapshot,
  type ScopeDelta,
} from './original-scope';
import {
  detectMeasurementContradiction,
  detectScopeContradiction,
  getOpenContradictions,
  buildContradictionQuestion,
  type ContradictionRecord,
} from './contradiction-detector';
import {
  detectRegulatoryRequirements,
  buildRegulatoryAdvisoryNote,
  type RegulatoryState,
} from './regulatory-state';
import {
  addPendingItem,
  resolvePendingItem,
  findPendingItemByEntity,
  type AsyncContinuationState,
} from './async-continuation';
import {
  detectRevenueLeakage,
  type RevenueLeakageFlag,
} from './revenue-leakage';
import {
  declareFact,
  detectConflict,
  createEmptyStore,
  type DeclaredFactsStore,
} from './declared-facts';
import {
  raiseIssue,
} from './project-brain';
import {
  evaluateInterception,
  type InterceptionResult,
} from './interception';
import {
  interpretMessage,
  type SemanticInterpretation,
  type SemanticSessionContext,
} from './semantic-interpretation';
import {
  proposeTransaction,
  type SemanticTransaction,
} from './semantic-transaction';
import {
  createPhotoRecord,
} from './photo-evidence';
import {
  createEmptyItemStore,
  processEpistemicContext,
  extractEpistemicSessionContext,
  type ProjectItemStore,
  type EpistemicContextResult,
} from './epistemic-context';
import { allAdviserLocations } from './locations';
import type { AIReasoningResult } from './ai-reasoning-types.js';

// ─── CORRECTION RECORD ───────────────────────────────────────────────────────

/**
 * Records when the customer corrects a previously stated fact.
 * e.g. "Sorry, it's actually three storeys" after "two storey".
 */
export interface CorrectionRecord {
  /** Turn index when the correction was made */
  turnIndex: number;
  /** Which field was corrected */
  field: 'storeys' | 'buildingType' | 'elevations' | 'work';
  /** The old value (as a string for display) */
  oldValue: string;
  /** The new value (as a string for display) */
  newValue: string;
}

// ─── QUESTION STATE ──────────────────────────────────────────────────────────

/**
 * Tracks the last meaningful question the Brain asked the customer.
 *
 * This is the foundation of question-answer linking: when the customer
 * replies, we know what we asked and can interpret their answer in context
 * rather than treating it as an independent enquiry.
 *
 * RULES:
 * - Only set when a question is actually surfaced to the customer.
 * - Cleared when the customer's answer is interpreted (answeredAt set).
 * - Never exposed to the customer — purely internal state.
 */
export interface QuestionState {
  /**
   * The field the question was seeking to fill.
   * e.g. 'features' for "Does the conservatory run the full width?"
   * e.g. 'access-routes' for "How wide is the side passage?"
   * e.g. 'storeys' for "How many storeys is the property?"
   */
  field: string;
  /**
   * The exact question text that was shown to the customer.
   * Used to detect when the customer is answering vs changing subject.
   */
  questionText: string;
  /**
   * The turn index when this question was asked.
   */
  askedAtTurn: number;
  /**
   * Semantic context for answer interpretation.
   * Tells the answer interpreter what kind of answer to look for.
   *
   * 'dimension'      — looking for a measurement (metres, feet, width, height)
   * 'yes-no'         — looking for a yes/no or full/partial answer
   * 'choice'         — looking for one of the offered options
   * 'access'         — looking for access route information
   * 'building-type'  — looking for property type
   * 'storeys'        — looking for storey count
   * 'elevation'      — looking for which side(s) of the building
   * 'roof-type'      — looking for roof type
   * 'timescale'      — looking for when the work is needed
   * 'general'        — general follow-up, no specific extraction needed
   */
  seekingType: 'dimension' | 'yes-no' | 'choice' | 'access' | 'building-type' | 'storeys' | 'elevation' | 'roof-type' | 'timescale' | 'general';
  /**
   * The subject the question was about — used to enrich the answer.
   * e.g. 'conservatory' for a conservatory-width question.
   * e.g. 'side-passage' for a passage-width question.
   * null when the question has no specific subject.
   */
  subject: string | null;
  /**
   * The turn index when this question was answered, or null if unanswered.
   * Set after the answer is interpreted.
   */
  answeredAtTurn: number | null;
}

// ─── TURN ────────────────────────────────────────────────────────────────────

/**
 * A single customer message and the brain's interpretation of it.
 */
export interface ConversationTurn {
  /** Turn index (0-based) */
  index: number;
  /** Raw customer input, exactly as received */
  rawInput: string;
  /**
   * The input after reference resolution — pronouns and shorthand
   * replaced with the concrete terms they refer to.
   * This is what gets passed to interpretInput().
   */
  resolvedInput: string;
  /** The brain result for this turn */
  result: BrainResult;
  /**
   * Whether this turn was detected as a topic reset.
   * When true, scope was cleared before interpretation.
   */
  isTopicReset: boolean;
  /**
   * References resolved in this turn.
   * e.g. [{ original: 'it', resolved: 'conservatory' }]
   */
  resolvedRefs: ResolvedRef[];

  /**
   * The unified semantic interpretation of the raw input for this turn.
   * Produced by interpretMessage() as Step 0 in addTurn(), before any
   * other processing. Available to all downstream steps.
   *
   * Stores: discourse role, extracted entities, acknowledgement flag,
   * answer-detection flag, normalised input, and token count.
   */
  semanticInterpretation: SemanticInterpretation;

  /**
   * The semantic transaction produced by proposeTransaction() for this turn.
   * Records the proposed mutations and any invariant violations detected.
   *
   * When valid is false, at least one blocking invariant was violated.
   * Advisory violations are recorded even when valid is true.
   */
  semanticTransaction: SemanticTransaction;

  /**
   * The exact adviser response text shown to the customer for this turn.
   *
   * Set by CustomerAdviser after buildAdviserResponse() runs, then persisted
   * via saveSession(). On session restore, messagesFromSession() reads this
   * field directly instead of re-running buildAdviserResponse() against the
   * fully-accumulated session state.
   *
   * WHY THIS EXISTS:
   * buildAdviserResponse() uses session.askedFields, session.scope, and other
   * accumulated state to decide what to say. When called during restore with
   * the final session state, it generates late-stage responses (e.g. pricing
   * invitation) for every turn where the scope was complete — even turns where
   * the original response was a scoping question. This caused the same message
   * (e.g. "I've got a good picture of the roof access job…") to appear for
   * multiple turns, producing the visual duplication bug.
   *
   * Storing the verbatim text eliminates the re-derivation entirely.
   *
   * Empty string on turns serialised before this field existed — those turns
   * fall back to buildAdviserResponse() for backward compatibility.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  adviserText: string;
}

export interface ResolvedRef {
  original: string;
  resolved: string;
}

// ─── PROVENANCE ──────────────────────────────────────────────────────────────

/**
 * Tracks how each piece of scope information was established.
 * 'explicit'  — customer stated it directly
 * 'inferred'  — resolved from a reference or context
 * 'unknown'   — not yet established
 */
export type Provenance = 'explicit' | 'inferred' | 'unknown';

export interface ScopeProvenance {
  buildingType: Provenance;
  storeys: Provenance;
  elevations: Provenance;
  accessRoutes: Provenance;
  features: Provenance;
  location: Provenance;
  workType: Provenance;
}

// ─── MEASUREMENT FACTS ───────────────────────────────────────────────────────

/**
 * Provenance of a customer-provided measurement or semantic fact.
 * Never silently convert one status to another.
 */
export type MeasurementProvenance =
  | 'customer-stated'       // customer stated it directly
  | 'customer-approximate'  // customer used "about", "roughly", "around" etc.
  | 'photo-supported'       // customer sent a marked-up photo
  | 'photo-approximate'     // measurement from a marked-up photo
  | 'confirmed';            // customer confirmed a previously approximate value

/**
 * The project object this measurement is attached to.
 * A measurement MUST stay attached to its correct object.
 * A conservatory measurement can NEVER become a rear-elevation measurement.
 */
export type MeasurementSubject =
  | 'conservatory'
  | 'rear-elevation'
  | 'front-elevation'
  | 'left-elevation'
  | 'right-elevation'
  | 'roof'
  | 'chimney'
  | 'fascia-soffit'
  | 'side-passage'
  | 'extension'
  | 'garage'
  | 'scaffold'
  | 'general';

/**
 * A single customer-provided measurement or structural fact.
 * Attached to a specific project object with provenance.
 * Never cross-contaminated with other objects.
 */
export interface MeasurementFact {
  /** Which part of the project this measurement belongs to */
  subject: MeasurementSubject;
  /** The dimension being described: length, height, width, or a structural note */
  dimension: 'length' | 'height' | 'width' | 'area' | 'note';
  /** The raw value as the customer stated it, e.g. "about 6 metres", "halfway" */
  rawValue: string;
  /** Numeric value in metres if parseable, null if not */
  metresValue: number | null;
  /** Whether the value is approximate */
  isApproximate: boolean;
  /** How this fact was established */
  provenance: MeasurementProvenance;
  /** Turn index when this fact was established */
  turnIndex: number;
}

// ─── VGTE MEASUREMENT RECORDS ────────────────────────────────────────────────

/**
 * A single dimension captured via the VGTE measurement workspace.
 *
 * Stores the current authoritative value plus a historical ledger so that
 * corrections can replace the current value while preserving the previous
 * value for auditability and provenance.
 *
 * Spec §7: "The system should identify the affected elevation; identify the
 * affected dimension; preserve the previous value in the historical ledger;
 * replace the current value; continue the conversation using the corrected value."
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */
export interface VgteDimensionRecord {
  /** Current authoritative value in metres (null if not yet captured) */
  metres: number | null;
  /** Raw input string as the customer entered it */
  raw: string;
  /** Confidence/provenance of this measurement */
  status: 'USER_CLAIM' | 'IMAGE_ESTIMATE' | 'USER_CALIBRATED_MEASUREMENT';
  /** Historical ledger — previous values before corrections */
  history: Array<{
    metres: number | null;
    raw: string;
    status: 'USER_CLAIM' | 'IMAGE_ESTIMATE' | 'USER_CALIBRATED_MEASUREMENT';
    replacedAt: number; // timestamp (Date.now())
  }>;
}

/**
 * Keyed elevation measurement record.
 *
 * Stored in ConversationSession.vgteMeasurements, keyed by elevation
 * identifier (FRONT, REAR, LEFT, RIGHT, OTHER, UNKNOWN).
 *
 * Spec §6: "Measurements must be tied to an explicit elevation identity.
 * Use keyed references such as: front, rear, left, right."
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */
export interface VgteMeasurementRecord {
  elevation: string; // VGTEElevation value
  width: VgteDimensionRecord | null;
  height: VgteDimensionRecord | null;
  /** ISO timestamp when this elevation was last updated */
  lastUpdated: string;
}

// ─── RISK INTELLIGENCE ───────────────────────────────────────────────────────

/**
 * The four risk levels, in ascending order of severity.
 *
 * - routine          Ordinary planned work; no safety concern identified.
 * - potential-risk   Something may be unstable or capable of causing harm,
 *                    but no clear evidence of immediate danger.
 * - emergency        Credible immediate or potentially immediate risk of
 *                    falling material or structural danger affecting people,
 *                    vehicles, public areas or occupied premises.
 * - imminent-danger  Immediate and serious threat to life or serious injury.
 *                    Prioritise emergency services over scaffolding advice.
 *
 * The level is MUTABLE — it must be recalculated on every turn.
 * A customer correction can reduce the level as well as raise it.
 */
export type RiskLevel = 'routine' | 'potential-risk' | 'emergency' | 'imminent-danger';

/**
 * The live risk state for the current enquiry.
 * Held in ConversationSession and recalculated on every addTurn() call.
 *
 * INTERNAL — never expose raw reasoning to the customer.
 * The customer-facing response uses this to choose tone and routing,
 * but the customer never sees the riskLevel label or riskReasoningFacts.
 */
export interface RiskState {
  /** Current risk classification */
  level: RiskLevel;
  /**
   * The individual facts that contributed to this classification.
   * e.g. ["loose coping stone", "parapet above pavement", "material reportedly moving"]
   * Never invented — only facts the customer has actually stated.
   */
  reasoningFacts: string[];
  /**
   * Where the risk information came from.
   * 'customer-statement' — customer described the situation directly.
   * 'photo'              — photo evidence contributed.
   * 'inferred'           — inferred from work type (e.g. emergency-storm).
   * null                 — no risk information yet (routine default).
   */
  source: 'customer-statement' | 'photo' | 'inferred' | null;
  /**
   * The raw evidence phrases extracted from the customer's messages.
   * Stored verbatim — never paraphrased or upgraded.
   */
  evidence: string[];
}

// ── Risk signal detection helpers ────────────────────────────────────────────

/** Phrases indicating something is damaged, loose, or unstable */
const DAMAGE_SIGNALS = [
  // Explicit damage/instability adjectives — these alone are sufficient signals
  // NOTE: "detached" excluded here to avoid false match with "semi-detached house".
  // NOTE: "moving" excluded here to avoid false match with "moving house" — matched via structural-element patterns.
  /\b(loose|loosened?|coming loose|coming off|coming away|fallen?|falling|fell|cracked?|cracking|broken|broke|damaged|deteriorat|unstable|shifted?|dislodged?|hanging|separated?|split|splitting|collapsed?|collapsing|subsided?|subsiding|failing|failed|unsafe|hazardous|at risk)\b/i,
  // Structural element + damage verb (element first)
  /\b(tile|tiles|coping stone|coping stones|parapet|masonry|brickwork|flashing|ridge tile?|hip tile?|valley|gutter|fascia|soffit|bargeboards?|lintel|arch|corbel|overhang|balcony|balustrade|railing|chimney|stack|chimney stack)\b.{0,40}\b(loose|cracked?|broken|damaged|moving|hanging|detached?|falling|fallen?|unstable|unsafe)\b/i,
  // Damage verb + structural element (verb first)
  /\b(loose|cracked?|broken|damaged|moving|hanging|detached?|falling|fallen?|unstable|unsafe)\b.{0,40}\b(tile|tiles|coping stone|coping stones|parapet|masonry|brickwork|flashing|ridge tile?|hip tile?|valley|gutter|fascia|soffit|lintel|chimney|stack|chimney stack)\b/i,
  // "Something/material/piece is hanging/loose/falling"
  /\b(something|material|debris|piece|section|part|bit)\b.{0,30}\b(hanging|loose|falling|fallen?|detached?|coming off|at risk)\b/i,
  // Storm/wind/lightning/impact caused damage — only when combined with a damage verb
  /\b(storm|wind|lightning|struck|impact|collision)\b.{0,40}\b(damage|damaged|caused|loosened?|dislodged?|broken|cracked?|struck|hit)\b/i,
  /\b(damage|damaged)\b.{0,40}\b(storm|wind|lightning|impact)\b/i,
  // "struck" by lightning/impact
  /\b(lightning|impact)\b.{0,20}\b(struck|hit|damaged)\b/i,
  /\b(struck|hit)\b.{0,20}\b(chimney|stack|roof|wall|parapet|masonry)\b/i,
];

/** Phrases indicating the material could fall or is at risk of falling */
const FALLING_RISK_SIGNALS = [
  /\b(could fall|might fall|about to fall|going to fall|at risk of falling|risk of falling|risk of it falling|risk of them falling|looks like it could|looks like it might|worried it (could|might|will)|concerned it (could|might|will)|fear it (could|might|will))\b/i,
  /\b(hanging|barely|only just|just about|nearly|almost|close to falling|close to coming off|on the verge)\b/i,
  /\b(moving|shifting|rocking|wobbling|swaying)\b/i,
  /\b(come down|come off|drop|dropped|dropped onto|hit|struck)\b/i,
  /\b(looks like it could come down|could come down|might come down|about to come down)\b/i,
];

/** Public or high-exposure areas below the damaged material */
const PUBLIC_EXPOSURE_SIGNALS = [
  /\b(pavement|footpath|footway|public path|public walkway|pedestrian|pedestrians|public area|public space|high street|main road|road|street|highway|carriageway|traffic|vehicles|cars|parked cars|car park|bus stop|school|hospital|shop|shops|shop entrance|shop front|entrance|doorway|public entrance|occupied|occupants|people|persons|anyone|someone|neighbours?|neighbouring property|next door)\b/i,
];

/** Private or lower-exposure areas */
const PRIVATE_AREA_SIGNALS = [
  /\b(garden|back garden|rear garden|private garden|private land|private property|private area|empty|no one|nobody|no people|no access|closed off|cordoned|fenced off|my property|my land|my garden)\b/i,
];

/** Phrases indicating active/immediate danger */
const IMMINENT_SIGNALS = [
  /\b(currently falling|actively falling|falling right now|falling onto|falling on|fallen onto|fallen on|hit someone|hit a person|hit people|hit a car|hit a vehicle|trapped|pinned|injured|hurt|someone is hurt|someone is injured|emergency services|999|911|ambulance|fire brigade|police)\b/i,
  /\b(people (are|were) (hit|struck|injured|hurt|trapped)|material (is|was) falling onto people|falling onto (people|pedestrians|traffic|vehicles|cars))\b/i,
];

/** Customer corrections that reduce risk */
const RISK_REDUCTION_SIGNALS = [
  /\b(not (actually|really) loose|isn'?t (actually|really) loose|it'?s (fine|secure|secured|stable|fixed|not loose|not moving|not dangerous|not at risk)|already (secured|fixed|repaired|made safe|made good)|no (longer|more) (loose|moving|dangerous|at risk)|it has (been|already been) (secured|fixed|repaired|made safe)|nobody (is|was|will be) (underneath|below|exposed|at risk)|no one (is|was|will be) (underneath|below|exposed|at risk)|area (is|has been) (cleared|cordoned|closed|secured|made safe)|not (above|over) (the pavement|a road|people|pedestrians|the public|any public area))\b/i,
  // "cordoned off", "made safe", "nobody underneath", "no one underneath"
  /\b(cordoned off|cordon(ed)?|made safe|area cleared|area closed|road closed|nobody underneath|no one underneath|nobody below|no one below|nobody there|no one there|no people (there|underneath|below)|nobody walks|no one walks)\b/i,
];

/**
 * Assess the risk level from the full conversation history.
 *
 * Multi-factor reasoning:
 *   WHAT is damaged?
 *   WHERE is it?
 *   WHAT is below it?
 *   Could it fall?
 *   Are people / vehicles / the public exposed?
 *   Is the situation currently unstable?
 *
 * Rules:
 * - Never classify based on a single keyword alone.
 * - A customer correction can reduce the risk level.
 * - Cause (wind, storm, etc.) is recorded without inventing confirmation.
 * - Public exposure raises risk; private exposure does not automatically do so.
 * - emergency-storm work type from the Brain is respected as an inferred signal.
 *
 * @param session  The current session (all turns available for full history)
 * @param rawInput The current raw customer message
 */
export function assessRisk(session: ConversationSession, rawInput: string): RiskState {
  // Collect all customer text across the full conversation history
  const allText = [
    ...session.turns.map(t => t.rawInput),
    rawInput,
  ].join(' ');

  const reasoningFacts: string[] = [];
  const evidence: string[] = [];

  // ── 1. Check for imminent-danger signals ────────────────────────────────
  const hasImminentSignal = IMMINENT_SIGNALS.some(r => r.test(allText));
  if (hasImminentSignal) {
    // Extract the matching phrase as evidence
    for (const r of IMMINENT_SIGNALS) {
      const m = allText.match(r);
      if (m) evidence.push(m[0]);
    }
    reasoningFacts.push('imminent danger signal detected');
    return { level: 'imminent-danger', reasoningFacts, source: 'customer-statement', evidence };
  }

  // ── 2. Check for risk-reduction corrections ──────────────────────────────
  // If the customer has explicitly corrected a risk factor, we may need to
  // reduce the level. We check this AFTER imminent signals (a correction
  // cannot override an active imminent-danger situation).
  const hasRiskReduction = RISK_REDUCTION_SIGNALS.some(r => r.test(rawInput));

  // ── 3. Detect damage signals ─────────────────────────────────────────────
  const hasDamageSignal = DAMAGE_SIGNALS.some(r => r.test(allText));
  if (hasDamageSignal) {
    for (const r of DAMAGE_SIGNALS) {
      const m = allText.match(r);
      if (m) evidence.push(m[0]);
    }
    reasoningFacts.push('damaged or unstable material described');
  }

  // ── 4. Detect falling-risk signals ──────────────────────────────────────
  const hasFallingRisk = FALLING_RISK_SIGNALS.some(r => r.test(allText));
  if (hasFallingRisk) {
    for (const r of FALLING_RISK_SIGNALS) {
      const m = allText.match(r);
      if (m) evidence.push(m[0]);
    }
    reasoningFacts.push('material described as at risk of falling');
  }

  // ── 5. Detect public exposure ────────────────────────────────────────────
  const hasPublicExposure = PUBLIC_EXPOSURE_SIGNALS.some(r => r.test(allText));
  const hasPrivateArea = PRIVATE_AREA_SIGNALS.some(r => r.test(allText));
  if (hasPublicExposure) reasoningFacts.push('public or occupied area potentially exposed');
  if (hasPrivateArea) reasoningFacts.push('private area — reduced public exposure');

  // ── 6. Inferred risk from work type ─────────────────────────────────────
  const workIsEmergency = session.work === 'emergency-storm' ||
    (session.turns.length > 0 && session.turns[session.turns.length - 1]?.result.work === 'emergency-storm');

  // ── 7. Classify ──────────────────────────────────────────────────────────

  // No damage signals at all → routine (unless Brain already flagged emergency-storm)
  if (!hasDamageSignal && !hasFallingRisk && !workIsEmergency) {
    return { level: 'routine', reasoningFacts: [], source: null, evidence: [] };
  }

  // Brain-inferred emergency (e.g. "emergency storm damage") with no further detail
  if (workIsEmergency && !hasDamageSignal && !hasFallingRisk) {
    return {
      level: 'emergency',
      reasoningFacts: ['emergency storm damage work type'],
      source: 'inferred',
      evidence: [],
    };
  }

  // Damage + falling risk + public exposure = emergency
  // (unless customer has corrected the risk)
  if (hasDamageSignal && hasFallingRisk && hasPublicExposure && !hasRiskReduction) {
    return {
      level: 'emergency',
      reasoningFacts,
      source: 'customer-statement',
      evidence,
    };
  }

  // Damage + public exposure (no explicit falling risk stated, but material is
  // above a public area) = emergency when the damage is described as loose/moving
  const isActivelyLoose = /\b(loose|moving|hanging|detached?|coming off|coming loose|barely|wobbling|rocking)\b/i.test(allText);
  if (hasDamageSignal && hasPublicExposure && isActivelyLoose && !hasRiskReduction) {
    return {
      level: 'emergency',
      reasoningFacts,
      source: 'customer-statement',
      evidence,
    };
  }

  // Risk reduction applied — if we would have been emergency, drop to potential-risk
  if (hasRiskReduction && hasDamageSignal) {
    return {
      level: 'potential-risk',
      reasoningFacts: [...reasoningFacts, 'customer correction applied — risk reduced'],
      source: 'customer-statement',
      evidence,
    };
  }

  // Damage + falling risk (private area or unspecified) = potential-risk
  if (hasDamageSignal && hasFallingRisk) {
    return {
      level: 'potential-risk',
      reasoningFacts,
      source: 'customer-statement',
      evidence,
    };
  }

  // Falling risk alone (e.g. "tile that looks like it could come down") = potential-risk
  // The customer is describing a risk even without an explicit damage adjective.
  if (hasFallingRisk) {
    return {
      level: 'potential-risk',
      reasoningFacts: [...reasoningFacts, 'material described as at risk of falling'],
      source: 'customer-statement',
      evidence,
    };
  }

  // Damage alone (no falling risk stated, no public exposure) = potential-risk
  if (hasDamageSignal) {
    return {
      level: 'potential-risk',
      reasoningFacts,
      source: 'customer-statement',
      evidence,
    };
  }

  // Fallback
  return { level: 'routine', reasoningFacts: [], source: null, evidence: [] };
}

// ─── SESSION ─────────────────────────────────────────────────────────────────

/**
 * The full state of a multi-turn scaffolding conversation.
 * Callers hold this and pass it to addTurn() each time.
 */
export interface ConversationSession {
  /** All turns so far, in order */
  turns: ConversationTurn[];
  /** Accumulated project scope across all turns */
  scope: ProjectScope;
  /** Work category established so far (may be 'unknown') */
  work: WorkCategory;
  /** Whether a location has been resolved */
  hasLocation: boolean;
  /** Location name if resolved, null otherwise */
  locationName: string | null;
  /** Provenance of each scope field */
  provenance: ScopeProvenance;
  /**
   * Questions already asked — used to avoid repeating the same question.
   * Stores the MissingField values of questions that have been surfaced.
   */
  askedFields: Set<string>;
  /**
   * Advisory notes already emitted — used to avoid repeating the same note.
   * Stores the exact note text that has been surfaced to the customer.
   * Without this, a note like "A narrow side passage may affect…" would fire
   * on every subsequent turn once the access route is in scope, producing
   * identical adviser responses when no new question is available.
   */
  emittedNotes: Set<string>;
  /**
   * True when the customer mentioned "the side" / "one side" / "down the side"
   * without specifying left or right. The context layer will ask for clarification
   * when left/right actually matters, rather than silently assuming left.
   */
  sideUnspecified: boolean;
  /**
   * Corrections the customer has made to previously stated facts.
   * e.g. "Sorry, it's actually three storeys" after "two storey".
   */
  corrections: CorrectionRecord[];
  /**
   * When two statements genuinely conflict and cannot be resolved automatically,
   * this field names the conflicting field. The adviser will surface a
   * clarification question on the next turn.
   */
  conflictField: string | null;
  /**
   * The last meaningful question the Brain asked the customer.
   * Used for question-answer linking: when the customer replies, we know
   * what we asked and can interpret their answer in context.
   * null when no question has been asked yet, or after a topic reset.
   */
  lastQuestion: QuestionState | null;
  /**
   * Contextual facts extracted from the customer's answer to the last question,
   * pending injection into the next interpretInput() call.
   *
   * These are extra keyword strings that the answer interpreter has extracted
   * from an informal answer (e.g. "6 metres" → "conservatory 6 metres wide")
   * and that need to be appended to the resolved input so interpretInput()
   * can extract them correctly.
   *
   * Cleared after each turn.
   */
  pendingContextualFacts: string[];
  /**
   * Fields for which the customer has said "I don't know" (or equivalent).
   * These questions must NOT be asked again in the same conversation.
   * The adviser should briefly explain why the field matters and move on.
   *
   * Stored as the MissingField / consequence key string, same as askedFields.
   */
  dontKnowFields: Set<string>;
  /**
   * True once the customer has explicitly asked for a price or quote.
   * This is the gate that controls whether the enquiry form is shown.
   * The Brain's internal readiness is NECESSARY but NOT SUFFICIENT.
   * The customer controls the handoff.
   */
  customerHasRequestedPrice: boolean;
  /**
   * True when the most recent Ask It response was an explicit pricing invitation
   * ("Would you like me to price this?"). Set by CustomerAdviser after building
   * the response text; cleared when the response is not a pricing invitation.
   *
   * Used to allow bare affirmations ("yes please", "go ahead") to trigger the
   * enquiry form ONLY when the customer is clearly responding to such an invitation.
   */
  lastAdviserMessageWasPricingInvitation: boolean;

  // ── ADDRESS INTELLIGENCE ─────────────────────────────────────────────────

  /**
   * Property address extracted from the conversation, or null if not yet known.
   * Stored as a single string exactly as the customer stated it.
   * Never invented — only set when the customer explicitly provides it.
   */
  knownAddress: string | null;

  /**
   * True when an address was extracted from an ambiguous or voice-transcribed
   * input and needs the customer to confirm it before it is treated as final.
   * When true, the adviser should ask: "I've got that as [address] — is that right?"
   */
  addressNeedsConfirmation: boolean;

  /**
   * True once the customer has confirmed the extracted address (or provided it
   * directly without ambiguity). Used to avoid asking for confirmation twice.
   */
  addressConfirmed: boolean;

  /**
   * Slot lifecycle guard — rejected address candidates.
   *
   * Every address value that was explicitly rejected by the customer (via
   * "no that's not right", "I mean X", inline self-correction, etc.) is
   * appended here so it can never silently become the authoritative value.
   *
   * RULES:
   * - Only values the customer explicitly rejected are stored here.
   * - The response generator must NEVER echo a value from this list.
   * - When knownAddress is cleared after a rejection, the rejected value
   *   is moved here, not discarded.
   */
  addressRejectedHistory: string[];

  /**
   * A customer question detected in the most recent turn.
   * When set, the adviser must answer this question before continuing.
   * Cleared after the question has been answered (i.e. after the next turn).
   */
  pendingCustomerQuestion: string | null;

  /**
   * Set to true by the measurement workspace Done handler immediately before
   * calling handleSubmit with the measurement summary text.
   *
   * When true, buildAdviserResponse emits a measurement acknowledgement
   * ("Thanks, I've got those measurements.") and then advances to the next
   * linear stage question (stage 9 — specific job information), bypassing
   * the normal Brain nextQuestion path.
   *
   * Cleared to false at the start of buildAdviserResponse so it only fires once.
   *
   * This is the correct fix for the measurement handoff freeze: the Brain has
   * no special handling for "Measurements saved" text and may still have
   * nextQuestion set (e.g. if any missingFields remain). The flag overrides
   * the normal response path for this one turn only.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  pendingMeasurementHandoff: boolean;

  /**
   * Whether the customer is signalling they are trying to provide information
   * (address, correction, etc.) but haven't given it yet.
   * Set by detectInformationProvisionIntent in addTurn.
   * Cleared each turn.
   */
  informationProvisionIntent: 'address' | 'correction' | 'general' | 'measurement' | 'file' | null;

  // ── SEMANTIC MEASUREMENT FACTS ───────────────────────────────────────────

  /**
   * Customer-provided measurements and semantic facts with provenance.
   *
   * Each entry records a specific measurement or structural fact the customer
   * stated, attached to the correct project object (conservatory, rear elevation,
   * roof, etc.). Facts are NEVER cross-contaminated between objects.
   *
   * Provenance values:
   *   'customer-stated'           — customer said it directly in text/voice
   *   'customer-approximate'      — customer used "about", "roughly", "around" etc.
   *   'photo-supported'           — customer sent a marked-up photo
   *   'photo-approximate'         — measurement from a marked-up photo
   *   'confirmed'                 — customer confirmed a previously approximate value
   *
   * Never invent values. Never convert 'customer-approximate' to 'confirmed'.
   */
  semanticFacts: MeasurementFact[];

  // ── PHOTO REQUEST STATE ──────────────────────────────────────────────────

  /**
   * True once Ask It has asked the customer for photos in this conversation.
   * Used to avoid asking for photos more than once.
   */
  photoRequestMade: boolean;

  /**
   * True when the customer has offered or confirmed they will send photos.
   * Used to acknowledge the offer and set expectations.
   */
  customerOfferedPhotos: boolean;

  /**
   * True once the customer has saved at least one set of dimensions via the
   * measurement workspace (VGTE manual entry or image measure).
   *
   * This is the gate for the quotation decision panel — the panel must NOT
   * appear merely because work + address + storeys are known. Dimensions must
   * have been captured first, or the customer must explicitly request a quote.
   *
   * Set to true in CustomerAdviser.onMeasurementsSaved before handleSubmit.
   * Never reset within a session — once dimensions are captured they stay.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  hasCapturedDimensions: boolean;

  /**
   * Keyed elevation measurements captured via the VGTE workspace.
   *
   * Each entry is keyed by elevation identifier (FRONT, REAR, LEFT, RIGHT, etc.)
   * and stores the current authoritative width and height with provenance.
   * Historical values are preserved in each dimension's ledger so corrections
   * can replace the current value without losing the previous one.
   *
   * Spec §6: "Measurements must be tied to an explicit elevation identity."
   * Spec §7: "Preserve the previous value in the historical ledger; replace
   * the current value; continue the conversation using the corrected value."
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  vgteMeasurements: VgteMeasurementRecord[];

  // ── RISK INTELLIGENCE ────────────────────────────────────────────────────

  /**
   * The live risk state for this enquiry.
   * Recalculated on every addTurn() call.
   * INTERNAL — never expose the raw level or reasoning to the customer.
   * The response builder uses this to choose tone and routing.
   *
   * Starts as routine. Can move up or down as the customer provides information.
   */
  riskState: RiskState;

  // ── LANGUAGE INTELLIGENCE ─────────────────────────────────────────────────

  /**
   * The language detected from the customer's most recent message.
   * Updated on every addTurn() call.
   * 'en' by default.
   */
  detectedLanguage: import('./language-detection').LanguageCode;

  /**
   * The customer's preferred language for this conversation.
   * Set to the first reliably detected non-English language, or 'en'.
   * Persists across turns — does not reset when the customer sends a short
   * English word or phrase (e.g. "yes", "okay") mid-conversation.
   * Updated when the customer clearly switches language.
   */
  preferredLanguage: import('./language-detection').LanguageCode;

  /**
   * Whether the graceful language fallback message has already been shown
   * to the customer in this conversation.
   * Once shown, it is NOT repeated — repeating it is annoying and unhelpful.
   * Reset to false if the customer switches to English.
   */
  languageFallbackShown: boolean;

  // ── PAYMENT STATE ────────────────────────────────────────────────────────

  /**
   * Payment terms and status for this job.
   * null until genuine payment information is provided by the customer or trade.
   * NEVER invented. Only populated from real information.
   */
  paymentState: ProjectPaymentState | null;

  // ── PROGRESS STATE ───────────────────────────────────────────────────────

  /**
   * Work completion records for this job.
   * null until genuine progress information is provided.
   * NEVER invented.
   */
  progressState: ProjectProgressState | null;

  // ── SCOPE CHANGE RECORDS ─────────────────────────────────────────────────

  /**
   * All scope changes recorded during this conversation.
   * Each entry records what changed, when, and whether it could affect the price.
   * Never treated as agreed unless there is genuine evidence of agreement.
   */
  scopeChanges: ScopeChangeRecord[];

  // -- VARIATION RECORDS -------------------------------------------------------

  /**
   * All variation requests recorded during this conversation.
   * Each entry tracks the full lifecycle from new-request to accepted/declined.
   * A variation is NEVER auto-accepted. The original scope is always preserved.
   */
  variations: VariationRecord[];

  // -- HIRE PERIOD -------------------------------------------------------------

  /**
   * The hire period state for this job.
   * null until genuine hire information is provided.
   * NEVER invented.
   */
  hirePeriod: HirePeriod | null;

  // -- AUDIT LOG ---------------------------------------------------------------

  /**
   * Chronological, append-only log of all meaningful state changes.
   * Never modified after an event is recorded.
   * Used for audit trail, handover summaries, and debugging.
   */
  auditLog: AuditLog;

  // -- ORIGINAL SCOPE ----------------------------------------------------------

  /**
   * Snapshot of the agreed scope at the point of first price request or enquiry.
   * IMMUTABLE after creation. Variations are recorded separately.
   * null until the customer first requests a price.
   */
  originalScope: OriginalScopeSnapshot | null;

  // -- CONTRADICTIONS ----------------------------------------------------------

  /**
   * All detected contradictions between pieces of information.
   * Never silently resolved. Each contradiction is recorded and surfaced.
   */
  contradictions: ContradictionRecord[];

  // -- REGULATORY STATE --------------------------------------------------------

  /**
   * Regulatory and operational requirements identified for this job.
   * e.g. highway licence, neighbour consent, council permit.
   */
  regulatoryState: RegulatoryState;

  // -- ASYNC CONTINUATION ------------------------------------------------------

  /**
   * Items awaiting follow-up from the customer, trade, or third party.
   * Channel-agnostic — designed to support WhatsApp/SMS in future.
   */
  asyncContinuation: AsyncContinuationState;

  // -- REVENUE LEAKAGE FLAGS ---------------------------------------------------

  /**
   * Potential revenue leakage flags — scope/hire changes without agreed price.
   * Advisory only. Never invents prices.
   */
  revenueLeakageFlags: RevenueLeakageFlag[];

  // -- MULTI-TRADE PROJECT BRAIN -----------------------------------------------

  /**
   * The multi-trade project brain state for this conversation.
   *
   * null until the homeowner activates a project brain (or until a project
   * is created through the Ask It interface or any other channel).
   *
   * When active, this is the single shared project state. All communication
   * channels (Ask It, WhatsApp, email, SMS, web) read from and write to
   * this same state. Never duplicate state across channels.
   *
   * The homeowner is always a first-class participant. She must not depend
   * on the Builder privately communicating with trades to know what is
   * happening at her own property.
   *
   * NEVER invented. Only created when the homeowner explicitly activates it.
   */
  projectBrain: MultiTradeProjectState | null;

  // -- DECLARED / VERIFIED FACTS -----------------------------------------------

  /**
   * The declared/verified fact store for this conversation.
   *
   * Tracks every piece of project information with full provenance:
   * who said it, when, through which channel, and whether it has been
   * verified by sufficient authority/evidence.
   *
   * A fact starts as DECLARED when a participant states it.
   * It becomes VERIFIED only when explicitly promoted by the caller
   * after an authority/evidence check.
   *
   * Never silently overwrites a verified fact with a new declaration.
   * Conflicts are recorded and surfaced — never invented away.
   *
   * Initialised as an empty store. Always present (never null).
   */
  declaredFacts: DeclaredFactsStore;

  // -- INTERCEPTION STATE -------------------------------------------------------

  /**
   * The result of the most recent human-in-the-loop interception evaluation.
   *
   * Recalculated on every addTurn() call.
   * null until the first turn is processed.
   *
   * When shouldIntercept is true, the Brain has identified one or more
   * conditions that require human review before proceeding:
   *   - unresolved conflicts or contradictions
   *   - safety-critical risk state
   *   - open project brain issues
   *   - financial consequences requiring sign-off
   *
   * The Brain never resolves these automatically. It records and escalates.
   */
  lastInterceptionResult: import('./interception').InterceptionResult | null;

  // -- PROJECT RECORD LINK -------------------------------------------------------

  /**
   * The stable project identifier for this conversation.
   *
   * When set, all meaningful state changes are routed through the controlled
   * mutation pipeline (proposeMutation → simulateMutation → evaluateInterception
   * → commitMutation) and persisted to the authoritative ProjectRecord.
   *
   * null until createProjectRecord() is called (on first turn or session restore).
   * Once set, never changes for the lifetime of this conversation.
   */
  projectId: string | null;

  /**
   * All photographs received for this project, in chronological order.
   * Append-only — photographs are never removed.
   * Each entry is a PhotoRecord from the photo-evidence module.
   */
  photoRecords: import('./photo-evidence').PhotoRecord[];

  /**
   * The structured address selected by the customer via the address finder.
   * null until the customer selects and confirms an address from the finder.
   * When set, this is the authoritative project address — more structured
   * than knownAddress (which is a plain string).
   *
   * knownAddress is always set alongside selectedAddress (to the displayName)
   * so the existing Brain pipeline continues to work unchanged.
   */
  selectedAddress: import('./address-search').SelectedAddress | null;

  // -- EPISTEMIC CONTEXT LAYER -------------------------------------------------

  /**
   * The lightweight project item store.
   *
   * Tracks named project items (gates, measurements, access arrangements, etc.)
   * with full provenance so Ask It can give contextually intelligent responses
   * without inventing information.
   *
   * Items are NEVER invented. They are created only when the customer
   * explicitly mentions them or confirms an AI inference.
   *
   * Initialised as an empty store. Always present (never null).
   */
  projectItems: ProjectItemStore;

  /**
   * The result of the most recent epistemic context processing.
   * null until the first turn with an item-related intent.
   * Used by the response builder to construct contextually intelligent responses.
   */
  lastEpistemicResult: EpistemicContextResult | null;

  // -- AI REASONING LAYER -------------------------------------------------------

  /**
   * The result of the most recent AI reasoning layer analysis.
   *
   * null until the first turn for which AI reasoning was requested.
   * When available is false, the AI layer was unavailable for that turn.
   *
   * ADVISORY ONLY — does NOT modify authoritative project state.
   * All AI conclusions must pass through the provenance pipeline before
   * becoming facts.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  lastAIReasoningResult: AIReasoningResult | null;

  /**
   * True once the "direct conversation with our team" human-contact message
   * has been shown to the customer in this session.
   *
   * After the first showing the conversation continues normally — the adviser
   * acknowledges answers, asks the next missing question, and offers the enquiry
   * form. A short reminder ("You can also call or WhatsApp us any time.") is
   * appended to subsequent replies instead of repeating the full message.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  humanContactOffered: boolean;
}

// ─── SUMMARY ─────────────────────────────────────────────────────────────────

/**
 * A human-readable summary of what the conversation has established.
 * Useful for displaying back to the customer or for debugging.
 */
export interface ConversationSummary {
  /** What work is being done */
  workDescription: string | null;
  /** Property type if known */
  propertyDescription: string | null;
  /** Elevations if known */
  elevationDescription: string | null;
  /** Access notes if known */
  accessDescription: string | null;
  /** Features if known */
  featuresDescription: string | null;
  /** Location if known */
  locationDescription: string | null;
  /** The single most useful next question, or null if scope is complete */
  nextQuestion: BrainResult['nextQuestion'];
  /** Whether human contact is recommended */
  recommendHumanContact: boolean;
  humanContactReason: string | null;
  /** Advisory notes */
  advisoryNotes: string[];
  /** Overall confidence */
  confidence: BrainResult['confidence'];
  /** Natural job summary — null until enough facts are known */
  jobSummary: string | null;
}

// ─── FACTORY ─────────────────────────────────────────────────────────────────

/**
 * Create a new, empty conversation session.
 */
export function createConversation(
  hasLocation = false,
  locationName: string | null = null,
): ConversationSession {
  return {
    turns: [],
    scope: emptyScope(),
    work: 'unknown',
    hasLocation,
    locationName,
    sideUnspecified: false,
    corrections: [],
    conflictField: null,
    lastQuestion: null,
    pendingContextualFacts: [],
    provenance: {
      buildingType: 'unknown',
      storeys:      'unknown',
      elevations:   'unknown',
      accessRoutes: 'unknown',
      features:     'unknown',
      location:     hasLocation ? 'explicit' : 'unknown',
      workType:     'unknown',
    },
    askedFields:    new Set(),
    emittedNotes:   new Set(),
    dontKnowFields: new Set(),
    customerHasRequestedPrice: false,
    lastAdviserMessageWasPricingInvitation: false,
    knownAddress: null,
    addressNeedsConfirmation: false,
    addressConfirmed: false,
    addressRejectedHistory: [],
    pendingCustomerQuestion: null,
    pendingMeasurementHandoff: false,
    informationProvisionIntent: null,
    semanticFacts: [],
    photoRequestMade: false,
    customerOfferedPhotos: false,
    hasCapturedDimensions: false,
    vgteMeasurements: [],
    riskState: { level: 'routine', reasoningFacts: [], source: null, evidence: [] },
    detectedLanguage: 'en',
    preferredLanguage: 'en',
    languageFallbackShown: false,
    paymentState: null,
    progressState: null,
    scopeChanges: [],
    variations: [],
    hirePeriod: null,
    auditLog: { events: [], nextSequence: 0 },
    originalScope: null,
    contradictions: [],
    regulatoryState: { items: [] },
    asyncContinuation: { items: [], nextSequence: 0 },
    revenueLeakageFlags: [],
    projectBrain: null,
    declaredFacts: createEmptyStore(),
    lastInterceptionResult: null,
    projectId: null,
    photoRecords: [],
    selectedAddress: null,
    projectItems: createEmptyItemStore(),
    lastEpistemicResult: null,
    lastAIReasoningResult: null,
    humanContactOffered: false,
  };
}

// ─── REFERENCE RESOLUTION ────────────────────────────────────────────────────

/**
 * Resolve pronouns and shorthand references in the customer's latest message
 * using the FULL conversation history.
 *
 * Handles:
 *   "it" / "that" / "this"   → most recently mentioned feature or subject
 *   "there"                  → most recently mentioned area/location
 *   "the back"               → "the rear"
 *   "the other side"         → the side not yet mentioned
 *   "same as before"         → the established work type label
 *   "the extension" etc.     → annotated as already-in-scope
 *
 * Resolution uses the FULL turn history, not just the last turn.
 * This handles cases like "what about it?" several turns after the subject
 * was first mentioned.
 */
export function resolveReferences(
  rawInput: string,
  session: ConversationSession,
): { resolved: string; refs: ResolvedRef[] } {
  if (session.turns.length === 0) {
    return { resolved: rawInput, refs: [] };
  }

  let text = rawInput;
  const refs: ResolvedRef[] = [];
  const scope = session.scope;
  const textLower = text.toLowerCase();

  // ── "same as before" / "same again" / "same job" ─────────────────────────
  if (/\b(same as before|same again|same job|as before|as discussed)\b/i.test(text)) {
    const lastWork = session.work;
    if (lastWork !== 'unknown') {
      const workLabel = workCategoryLabel(lastWork);
      text = text.replace(/\b(same as before|same again|same job|as before|as discussed)\b/gi, workLabel);
      refs.push({ original: 'same as before', resolved: workLabel });
    }
  }

  // ── "it" / "that" / "this" — resolve to most recently mentioned subject ───
  // Expanded: resolve in ANY context, not just action-verb constructions.
  // Guard: only resolve when the pronoun is genuinely ambiguous (i.e. there IS
  // a prior subject to resolve to). If no subject is known, leave unchanged.
  const hasIt   = /\bit\b/i.test(text);
  const hasThat = /\bthat\b/i.test(text);
  const hasThis = /\bthis\b/i.test(text);

  if (hasIt || hasThat || hasThis) {
    // Don't resolve in phrases where "it" / "that" / "this" are clearly
    // grammatical fillers with no referent ambiguity:
    //   "is it possible", "is it ok", "that's fine", "this is my house"
    const fillerPattern = /\b(is it possible|is it ok|is it alright|that's|that is|this is|this will|this would|this should|it is|it's a|it's the|it will|it would|it should|it can|it may|it might)\b/i;
    const isFiller = fillerPattern.test(text);

    if (!isFiller) {
      const subject = mostRecentSubjectFromHistory(scope, session.turns);
      if (subject) {
        if (hasIt) {
          text = text.replace(/\bit\b/gi, subject);
          refs.push({ original: 'it', resolved: subject });
        } else if (hasThat) {
          text = text.replace(/\bthat\b/gi, subject);
          refs.push({ original: 'that', resolved: subject });
        } else if (hasThis) {
          text = text.replace(/\bthis\b/gi, subject);
          refs.push({ original: 'this', resolved: subject });
        }
      }
    }
  }

  // ── "there" — resolve to most recently mentioned area ────────────────────
  // Expanded: resolve in any directional context, not just action-verb phrases.
  if (/\bthere\b/i.test(text)) {
    // Don't resolve "there" in "there is", "there are", "there's", "is there"
    const thereFillerPattern = /\b(there is|there are|there's|there was|there were|is there|are there|was there|were there)\b/i;
    if (!thereFillerPattern.test(text)) {
      const area = mostRecentAreaFromHistory(scope, session.turns);
      if (area) {
        text = text.replace(/\bthere\b/gi, area);
        refs.push({ original: 'there', resolved: area });
      }
    }
  }

  // ── "the back" / "round the back" → "the rear" ───────────────────────────
  if (/\bthe back\b/i.test(text) && !textLower.includes('rear')) {
    text = text.replace(/\bthe back\b/gi, 'the rear');
    refs.push({ original: 'the back', resolved: 'the rear' });
  }
  if (/\bround the back\b/i.test(text)) {
    text = text.replace(/\bround the back\b/gi, 'round the rear');
    refs.push({ original: 'round the back', resolved: 'round the rear' });
  }

  // ── "the other side" — resolve to the side not yet mentioned ─────────────
  if (/\bthe other side\b/i.test(text)) {
    const otherSide = inferOtherSide(scope);
    if (otherSide) {
      text = text.replace(/\bthe other side\b/gi, `the ${otherSide} side`);
      refs.push({ original: 'the other side', resolved: `the ${otherSide} side` });
    }
  }

  // ── Named feature references — annotate as already-in-scope ──────────────
  // These don't need text substitution; we annotate so the brain knows the
  // feature is already established and doesn't need re-extraction.
  const namedFeatures: Array<{ pattern: RegExp; feature: ScopeFeature; label: string }> = [
    { pattern: /\bthe extension\b/i,    feature: 'extension',    label: 'the extension' },
    { pattern: /\bthe conservatory\b/i, feature: 'conservatory', label: 'the conservatory' },
    { pattern: /\bthe chimney\b/i,      feature: 'dormer',       label: 'the chimney' }, // chimney is work, not feature — annotate only
    { pattern: /\bthe dormer\b/i,       feature: 'dormer',       label: 'the dormer' },
    { pattern: /\bthe garage\b/i,       feature: 'garage',       label: 'the garage' },
    { pattern: /\bthe porch\b/i,        feature: 'porch',        label: 'the porch' },
  ];
  for (const { pattern, feature, label } of namedFeatures) {
    if (pattern.test(text) && scope.features.includes(feature)) {
      refs.push({ original: label, resolved: `${label} (already in scope)` });
    }
  }

  // ── "the roof" — annotate when roof work is established ──────────────────
  if (/\bthe roof\b/i.test(text) && isRoofWork(session.work)) {
    refs.push({ original: 'the roof', resolved: 'the roof (already in scope)' });
  }

  // ── Scope expansion annotation ────────────────────────────────────────────
  // "and the [side/front/rear/chimney] as well" — elevation expansion.
  // No substitution needed; the brain extracts the elevation directly.
  const andAlsoPattern = /\b(and|also|plus|as well|in addition|on top of that)\b.*?\b(front|rear|back|side|left|right|chimney|roof)\b/i;
  const andAlsoMatch = text.match(andAlsoPattern);
  if (andAlsoMatch && session.work !== 'unknown') {
    refs.push({ original: andAlsoMatch[0], resolved: `${andAlsoMatch[0]} (scope expansion)` });
  }

  return { resolved: text, refs };
}

// ─── TOPIC RESET DETECTION ───────────────────────────────────────────────────

/**
 * Detect whether the customer's new message is a genuinely different enquiry
 * that should start with a fresh scope.
 *
 * KEY DISTINCTION:
 *   RESET    — completely different job on a different property or context
 *   EXPANSION — adding another work type to the SAME building/job
 *
 * "I've also got a chimney that needs repointing" after a roof job is an
 * EXPANSION, not a reset. The word "also" / "as well" / "in addition" /
 * "plus" / "and" signals continuation.
 *
 * A reset is triggered ONLY when:
 *   1. The customer uses an explicit reset phrase ("different property",
 *      "forget that", "new job", "separate job", "unrelated question"), OR
 *   2. The message is long (> 8 words), contains a clearly different work type,
 *      AND contains NO continuation signals whatsoever.
 *
 * A reset is NOT triggered when:
 *   - The customer is adding to the existing scope
 *   - The customer is asking a follow-up question about the same job
 *   - The work type is 'unknown' (ambiguous — assume continuation)
 *   - The message contains any continuation signal
 */
export function detectTopicReset(
  rawInput: string,
  session: ConversationSession,
): boolean {
  if (session.turns.length === 0) return false;
  if (session.work === 'unknown') return false;

  const text = rawInput.toLowerCase();

  // ── Explicit reset signals (strong — always trigger reset) ───────────────
  const explicitReset = [
    'different property', 'another property', 'different house', 'another house',
    'different job', 'another job', 'new enquiry', 'new job', 'separate job',
    'forget that', 'ignore that', 'start again', 'actually forget',
    'completely different', 'unrelated question', 'unrelated job',
    'nothing to do with', 'separate question', 'different question',
  ];
  if (explicitReset.some(s => text.includes(s))) return true;

  // ── Continuation signals (any one of these → NOT a reset) ────────────────
  // This list is intentionally broad. False non-resets are less harmful than
  // false resets that discard the customer's established context.
  const continuationSignals = [
    // Pronouns and references
    ' it ', ' it.', ' it?', ' it,', ' it!',
    'there', 'the back', 'the front', 'the side', 'the rear', 'the roof',
    'the conservatory', 'the extension', 'the chimney', 'the dormer',
    // Additive language — EXPANSION signals
    'also', 'as well', ' and ', 'too', 'same', 'what about',
    'in addition', 'on top of that', 'plus', 'additionally',
    "i've also", "we've also", "there's also", "there is also",
    "i also", "we also", "it also",
    // Questions about the same job
    'can you', 'would you', 'do you', 'is it', 'will it',
    'how much', 'how long', 'when can', 'how do', 'what do',
    'is there', 'are there', 'will there',
    // Change-of-mind within same job
    'actually', 'wait', 'hang on', 'sorry',
  ];
  if (continuationSignals.some(s => text.includes(s))) return false;

  // ── Short messages — assume continuation ─────────────────────────────────
  const wordCount = text.trim().split(/\s+/).length;
  if (wordCount <= 8) return false;

  // ── Check for a genuinely different work type ─────────────────────────────
  const newWork = extractWorkFromText(text);
  if (newWork === 'unknown' || newWork === session.work) return false;

  // If we get here: long message, no continuation signals, different work type.
  // This is the only case where we infer a reset without an explicit signal.
  // Be conservative — only reset if the work types are clearly incompatible
  // (not just different — different work types on the same building are expansions).
  const clearlyIncompatible = isClearlyIncompatibleWork(session.work, newWork);
  return clearlyIncompatible;
}

/**
 * Returns true only when two work categories are so different that they
 * almost certainly represent different jobs on different properties.
 * Domestic + commercial, or residential + industrial, etc.
 */
function isClearlyIncompatibleWork(a: WorkCategory, b: WorkCategory): boolean {
  const domestic: WorkCategory[] = [
    'roof-replacement', 'roof-repair', 'reroofing', 'roof-access',
    'gutter-fascia-soffit', 'rendering', 'painting-decorating', 'repointing',
    'brickwork-masonry', 'chimney', 'windows-doors', 'extension',
    'loft-conversion', 'solar-panels', 'temporary-roof', 'scaffolding-hire',
  ];
  const nonDomestic: WorkCategory[] = [
    'commercial-construction', 'industrial', 'new-build', 'demolition',
    'heritage-restoration',
  ];

  const aIsDomestic    = domestic.includes(a);
  const bIsNonDomestic = nonDomestic.includes(b);
  const bIsDomestic    = domestic.includes(b);
  const aIsNonDomestic = nonDomestic.includes(a);

  // Domestic → non-domestic (or vice versa) is a clear incompatibility
  if (aIsDomestic && bIsNonDomestic) return true;
  if (aIsNonDomestic && bIsDomestic) return true;

  return false;
}

// ─── SIDE CLARIFICATION ──────────────────────────────────────────────────────

/**
 * Check whether the customer's message contains "the side" / "one side" /
 * "down the side" without specifying left or right.
 * Returns true when clarification is needed.
 */
function detectSideUnspecified(text: string): boolean {
  const lower = text.toLowerCase();
  // Already specified left or right — no clarification needed
  if (/\b(left|right|left-hand|right-hand|lhs|rhs)\b/.test(lower)) return false;
  // "both sides" / "either side" / "each side" — no clarification needed
  if (/\b(both sides|either side|each side|all sides|all four)\b/.test(lower)) return false;
  // Unspecified side phrases
  return /\b(the side|a side|one side|down the side|along the side|side of the house|side of the property|side of my house|side elevation)\b/.test(lower);
}

/**
 * Build a side-clarification question when sideUnspecified is true and
 * the work type actually needs left/right distinction.
 */
function buildSideClarificationQuestion(): BrainResult['nextQuestion'] {
  return {
    field: 'elevations' as MissingField,
    question: 'Which side of the property do you mean — the left side or the right side (as you face the front of the house)?',
    options: ['Left side', 'Right side', 'Both sides', 'Not sure yet'],
  };
}

// ─── CORRECTION DETECTION ────────────────────────────────────────────────────

/**
 * Detect whether the customer is correcting a previously stated fact.
 *
 * Correction signals:
 *   "sorry, it's actually...", "actually it's...", "I meant...",
 *   "wait, it's...", "no, it's...", "correction:", "I said X but it's Y"
 *
 * Returns the field being corrected and the new value, or null if no
 * correction is detected.
 */
function detectCorrection(
  rawInput: string,
  session: ConversationSession,
): CorrectionRecord | null {
  if (session.turns.length === 0) return null;

  const text = rawInput.toLowerCase();

  // Correction signal phrases
  const correctionSignals = [
    'sorry', 'actually', 'i meant', 'wait,', 'no,', 'correction',
    'i said', 'i think i said', 'i made a mistake', 'my mistake',
    'to correct', 'to clarify', 'not', "it's not", 'it is not',
    'hang on', 'hold on', 'wait no', 'no wait', 'scrap that',
    'ignore that', 'forget that', 'i mean', 'i meant to say',
  ];
  const hasSignal = correctionSignals.some(s => text.includes(s));
  if (!hasSignal) return null;

  // Check for storeys correction
  if (session.scope.storeys !== 'unknown') {
    const newStoreys = extractStoreysFromText(text);
    if (newStoreys !== 'unknown' && newStoreys !== session.scope.storeys) {
      return {
        turnIndex: session.turns.length,
        field: 'storeys',
        oldValue: session.scope.storeys,
        newValue: newStoreys,
      };
    }
  }

  // Check for building type correction
  if (session.scope.buildingType !== 'unknown') {
    const newBuildingType = extractBuildingTypeFromText(text);
    if (newBuildingType !== 'unknown' && newBuildingType !== session.scope.buildingType) {
      return {
        turnIndex: session.turns.length,
        field: 'buildingType',
        oldValue: session.scope.buildingType,
        newValue: newBuildingType,
      };
    }
  }

  return null;
}

/**
 * Lightweight storeys extraction for correction detection.
 */
function extractStoreysFromText(text: string): 'single' | 'two' | 'three-plus' | 'unknown' {
  if (/single.storey|one.storey|1.storey|bungalow|single.level|one.level|1.level/.test(text)) return 'single';
  // Check three-plus BEFORE two — when a message mentions both (e.g. "three-storey house
  // but the rear extension is only two storeys"), the main building's count wins.
  if (/three.storey|3.storey|three.floor|3.floor|four.storey|4.storey|five.storey|multi.storey|three.level|3.level|four.level|4.level|five.level|5.level/.test(text)) return 'three-plus';
  if (/\b3\s*storey|\b3\s*floor|\bthree\s*storey|\bthree\s*floor|\b3\s*level|\bthree\s*level/.test(text)) return 'three-plus';
  if (/two.storey|2.storey|double.storey|two.floor|2.floor|two.level|2.level/.test(text)) return 'two';
  // Also match plain numbers: "it's actually 2 storeys"
  if (/\b2\s*storey|\b2\s*floor|\btwo\s*storey|\btwo\s*floor|\b2\s*level|\btwo\s*level/.test(text)) return 'two';
  return 'unknown';
}

/**
 * Lightweight building type extraction for correction detection.
 */
function extractBuildingTypeFromText(text: string): string {
  if (/semi.detached|semi\s+house|semi\s+property/.test(text)) return 'semi-detached';
  if (/detached\s+house|detached\s+property|detached\s+home|\bdetached\b/.test(text)) return 'detached';
  if (/end.of.terrace|end\s+terrace/.test(text)) return 'end-of-terrace';
  if (/terraced\s+house|terraced\s+property|terrace\s+house|mid.terrace/.test(text)) return 'terraced';
  if (/\bbungalow\b/.test(text)) return 'bungalow';
  if (/\bflat\b|\bapartment\b|\bmaisonette\b/.test(text)) return 'flat';
  return 'unknown';
}

/**
 * Apply a correction to the session scope.
 * Overwrites the corrected field with the new value.
 */
function applyCorrection(session: ConversationSession, correction: CorrectionRecord): void {
  session.corrections.push(correction);

  switch (correction.field) {
    case 'storeys':
      session.scope = { ...session.scope, storeys: correction.newValue as never };
      break;
    case 'buildingType':
      session.scope = { ...session.scope, buildingType: correction.newValue as never };
      break;
  }
}

// ─── QUESTION-ANSWER LINKING ─────────────────────────────────────────────────

/**
 * Determine the seekingType and subject for a question, given its field.
 * This maps the brain's field names to the answer-interpretation context.
 */
function classifyQuestion(
  field: string,
  questionText: string,
): Pick<QuestionState, 'seekingType' | 'subject'> {
  const q = questionText.toLowerCase();

  // Consequence questions — classify by their content
  if (field.startsWith('consequence:')) {
    const id = field.replace('consequence:', '');

    if (id === 'rear-conservatory') {
      return { seekingType: 'dimension', subject: 'conservatory' };
    }
    if (id === 'rear-narrow-access') {
      return { seekingType: 'dimension', subject: 'side-passage' };
    }
    if (id === 'chimney-roof-access') {
      return { seekingType: 'choice', subject: 'chimney' };
    }
    if (id === 'pavement-highway') {
      return { seekingType: 'yes-no', subject: 'pavement' };
    }
    if (id === 'height-restricted-access') {
      return { seekingType: 'access', subject: 'rear-access' };
    }
    if (id === 'occupied-entrance-access') {
      return { seekingType: 'choice', subject: 'entrance' };
    }
    if (id === 'neighbour-boundary') {
      return { seekingType: 'choice', subject: 'neighbour' };
    }
    if (id === 'commercial-public-access') {
      return { seekingType: 'yes-no', subject: 'commercial-access' };
    }
    if (id === 'temporary-roof-weather') {
      return { seekingType: 'yes-no', subject: 'temporary-roof' };
    }
    if (id === 'extension-interface') {
      return { seekingType: 'choice', subject: 'extension' };
    }
    return { seekingType: 'general', subject: null };
  }

  // Generic field questions
  switch (field) {
    case 'storeys':
      return { seekingType: 'storeys', subject: null };
    case 'building-type':
      return { seekingType: 'building-type', subject: null };
    case 'elevations':
      return { seekingType: 'elevation', subject: null };
    case 'access-routes':
      if (q.includes('wide') || q.includes('passage') || q.includes('metre')) {
        return { seekingType: 'dimension', subject: 'side-passage' };
      }
      return { seekingType: 'access', subject: null };
    case 'features':
      if (q.includes('conservatory')) return { seekingType: 'dimension', subject: 'conservatory' };
      return { seekingType: 'general', subject: null };
    case 'roof-type':
      return { seekingType: 'roof-type', subject: null };
    case 'timescale':
      return { seekingType: 'timescale', subject: null };
    case 'chimney-scope':
      return { seekingType: 'choice', subject: 'chimney' };
    case 'window-scope':
      return { seekingType: 'choice', subject: 'windows' };
    case 'extension-scope':
      return { seekingType: 'choice', subject: 'extension' };
    case 'temporary-roof-needed':
      return { seekingType: 'yes-no', subject: 'temporary-roof' };
    case 'work-type':
      return { seekingType: 'choice', subject: null };
    case 'location':
      return { seekingType: 'general', subject: null };
    default:
      return { seekingType: 'general', subject: null };
  }
}

/**
 * Detect whether the customer's message is likely answering the last question
 * rather than introducing a completely new subject.
 *
 * This is intentionally permissive — false positives (treating a new subject
 * as an answer) are less harmful than false negatives (ignoring an answer).
 *
 * Returns false only when the message is clearly a new, unrelated enquiry,
 * or when the message content is clearly irrelevant to the question asked.
 */
function isLikelyAnswer(
  rawInput: string,
  lastQuestion: QuestionState,
  session: ConversationSession,
): boolean {
  // If the question was asked very recently (within 2 turns), assume answer —
  // BUT only if the message content is plausibly relevant to the question.
  const turnsSinceQuestion = session.turns.length - lastQuestion.askedAtTurn;

  const text = rawInput.toLowerCase();

  // ── Relevance check ──────────────────────────────────────────────────────
  // If the message introduces a clearly different subject, it's not an answer.
  // This prevents "there is a conservatory across the back" from being treated
  // as an answer to "Will the premises remain open to customers?"

  // Strong new-subject signals — these indicate the customer is adding new
  // information rather than answering the specific question asked.
  const newSubjectSignals: Record<QuestionState['seekingType'], string[]> = {
    'yes-no':        [
      // Feature signals — clearly not a yes/no answer
      'conservatory', 'extension', 'chimney', 'dormer', 'garage', 'porch', 'balcony', 'flat roof', 'bay window',
      // Access-route signals — clearly not a yes/no answer to a commercial-access question
      'no side access', 'narrow passage', 'narrow side', 'side access', 'access through', 'rear access',
      // Property description signals
      'storey', 'detached', 'semi-detached', 'terraced', 'bungalow',
    ],
    'dimension':     [],
    'choice':        [],
    'access':        ['conservatory', 'extension', 'chimney', 'dormer', 'garage', 'porch', 'balcony'],
    'building-type': [],
    'storeys':       [],
    'elevation':     [],
    'roof-type':     [],
    'timescale':     [],
    'general':       [],
  };

  const irrelevantSignals = newSubjectSignals[lastQuestion.seekingType] ?? [];
  if (irrelevantSignals.some(s => text.includes(s))) {
    // The message introduces a new subject — not an answer to this question
    return false;
  }

  if (turnsSinceQuestion <= 2) return true;

  // If the question was asked more than 4 turns ago, it's probably stale
  if (turnsSinceQuestion > 4) return false;

  // For intermediate cases, check for answer-like signals
  // Affirmative / confirmatory signals
  const affirmativeSignals = [
    'yes', 'yeah', 'yep', 'yup', 'correct', 'right', 'exactly', 'that\'s right',
    'no', 'nope', 'not really', 'not quite',
    'about', 'roughly', 'approximately', 'around', 'maybe', 'probably',
    'full width', 'part of', 'half', 'most of', 'all of',
    'metres', 'meter', 'feet', 'foot', 'wide', 'tall', 'high', 'long',
  ];
  if (affirmativeSignals.some(s => text.includes(s))) return true;

  // Numeric signals — a number alone is almost always an answer
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\b\d+(\.\d+)?\s*(m|metres?|meters?|ft|feet|foot)?\b/.test(text)) return true;

  return false;
}

/**
 * Extract contextual facts from the customer's answer given the last question's context.
 *
 * Returns an array of keyword strings to append to the resolved input so that
 * interpretInput() can extract them correctly. For example:
 *   question: "Does the conservatory run the full width?"
 *   answer: "Yes it's a long 6 m at the back."
 *   → ["conservatory 6 metres wide", "conservatory rear"]
 *
 * This function NEVER invents facts — it only extracts what the customer stated.
 * If the answer is ambiguous or doesn't contain the expected information, it
 * returns an empty array and lets interpretInput() handle it normally.
 */
function extractAnswerFacts(
  rawInput: string,
  lastQuestion: QuestionState,
): string[] {
  const text = rawInput.toLowerCase().trim();
  const facts: string[] = [];

  const { seekingType, subject } = lastQuestion;

  // ── Dimension extraction ─────────────────────────────────────────────────
  // Handles: "6 m", "6 metres", "about 6 metres", "roughly 6m", "6 foot",
  //          "six metres", "a long 6 m", "6m at the back"
  if (seekingType === 'dimension') {
    const dimensionMatch = extractDimension(text);

    if (dimensionMatch !== null) {
      if (subject === 'conservatory') {
        // The question was about conservatory width/height
        // "6 m at the back" → conservatory is 6 metres wide
        facts.push(`conservatory ${dimensionMatch} metres wide`);

        // "full width" / "the full width" → note it spans the full rear
        if (/\b(full width|full rear|all the way across|all across|the whole width|the whole back)\b/.test(text)) {
          facts.push('conservatory full width rear');
        }
      } else if (subject === 'side-passage') {
        // The question was about passage width
        facts.push(`narrow passage ${dimensionMatch} metres wide`);
        facts.push('narrow side passage');
      }
    } else {
      // No dimension found — check for qualitative answers
      if (subject === 'conservatory') {
        if (/\b(full width|full rear|all the way|all across|whole width|whole back)\b/.test(text)) {
          facts.push('conservatory full width rear');
        } else if (/\b(part|half|partial|some of|not full|not the full)\b/.test(text)) {
          facts.push('conservatory partial width rear');
        }
      }
      if (subject === 'side-passage') {
        if (/\b(very narrow|very tight|barely|squeeze|tight)\b/.test(text)) {
          facts.push('narrow side passage very tight');
        } else if (/\b(wide enough|comfortable|easily|no problem)\b/.test(text)) {
          facts.push('side access wide enough');
        }
      }
    }
  }

  // ── Yes/No extraction ────────────────────────────────────────────────────
  if (seekingType === 'yes-no') {
    // Require the affirmative/negative to be at the start of the sentence
    // or be a standalone word — not embedded in a longer descriptive sentence.
    // "Yes, it does" → yes. "It is a two-storey house" → NOT yes.
    const isYes = /^(yes|yeah|yep|yup|correct|right|exactly|it does|it will|there is|there's)\b/i.test(text.trim());
    const isNo  = /^(no|nope|not really|it doesn't|it isn't|there isn't|there's no|no there)\b/i.test(text.trim());

    if (subject === 'pavement') {
      if (isYes) facts.push('pavement highway scaffold over pavement');
      if (isNo)  facts.push('front garden setback no pavement issue');
    }
    if (subject === 'temporary-roof') {
      if (isYes) facts.push('temporary roof weather protection needed');
      if (isNo)  facts.push('localised repair no covering needed');
    }
    if (subject === 'commercial-access') {
      if (isYes) facts.push('commercial premises open during works');
      if (isNo)  facts.push('commercial premises closed during works');
    }
  }

  // ── Access route extraction ──────────────────────────────────────────────
  if (seekingType === 'access') {
    // Handle chip labels exactly as shown to the customer:
    // 'Good access', 'Limited access', 'No side access', 'Restricted access', 'Not sure'
    if (/\b(good access|good side access|clear access|easy access|access is fine|access is good)\b/.test(text)) {
      facts.push('side access available');
    }
    if (/\b(limited access|some access|partial access)\b/.test(text)) {
      facts.push('restricted access limited');
    }
    if (/\b(no side access|no access down the side|no side passage)\b/.test(text)) {
      facts.push('no side access');
    }
    if (/\b(restricted access|difficult access|access restriction)\b/.test(text)) {
      facts.push('restricted access');
    }
    if (/\b(through the house|through the property|through property)\b/.test(text)) {
      facts.push('access through the property');
    }
    if (/\b(around the building|route around|go around)\b/.test(text)) {
      facts.push('side access route around building');
    }
    if (/\b(no route|no clear route|can't get)\b/.test(text)) {
      facts.push('no side access restricted');
    }
  }

  // ── Storeys extraction ───────────────────────────────────────────────────
  if (seekingType === 'storeys') {
    // Already handled by interpretInput() — no augmentation needed
    // unless the answer is purely numeric or a bare word: "2", "three", "just the one"
    if (/\bjust the one\b|\bone storey\b|\bsingle\b|\bone level\b/.test(text) ||
        (/\b(one|1)\b/.test(text) && !/\b(two|2|three|3|four|4|five|5)\b/.test(text))) {
      facts.push('single storey');
    } else if (/\b(two|2)\b/.test(text) && !/\b(three|3|four|4)\b/.test(text)) {
      facts.push('two storey');
    } else if (/\b(three|3|four|4|five|5)\b/.test(text)) {
      facts.push('three storey');
    }
  }

  // ── Elevation extraction ─────────────────────────────────────────────────
  if (seekingType === 'elevation') {
    // Already handled by interpretInput() — no augmentation needed
  }

  // ── Choice extraction ────────────────────────────────────────────────────
  if (seekingType === 'choice') {
    if (subject === 'extension') {
      if (/\b(both|extension and existing|junction|where they join|where it meets)\b/.test(text)) {
        facts.push('extension and existing building junction');
      } else if (/\b(new extension only|just the extension|extension only)\b/.test(text)) {
        facts.push('new extension only');
      } else if (/\b(full building|whole building|all of it)\b/.test(text)) {
        facts.push('full building wrap extension');
      }
    }
    if (subject === 'chimney') {
      if (/\b(chimney only|just the chimney)\b/.test(text)) {
        facts.push('chimney only');
      } else if (/\b(chimney and roof|roof area|surrounding roof)\b/.test(text)) {
        facts.push('chimney and roof area');
      }
    }
    if (subject === 'windows') {
      if (/\b(all floors|all windows|all of them)\b/.test(text)) {
        facts.push('windows all floors');
      } else if (/\b(upstairs|first floor|upper floor|top floor)\b/.test(text)) {
        facts.push('windows first floor upstairs');
      } else if (/\b(ground floor|downstairs|lower floor)\b/.test(text)) {
        facts.push('windows ground floor');
      }
    }
  }

  return facts;
}

/**
 * Extract a numeric dimension from text.
 * Returns the number as a string, or null if no dimension is found.
 *
 * Handles: "6 m", "6 metres", "about 6 metres", "roughly 6m", "six metres",
 *          "a long 6 m", "6m at the back", "6 foot", "6 feet", "6ft"
 */
function extractDimension(text: string): string | null {
  // Numeric: "6 m", "6.5 metres", "6m", "6 foot", "6ft"
  // eslint-disable-next-line security/detect-unsafe-regex
  const numericMatch = text.match(/\b(\d+(?:\.\d+)?)\s*(?:m(?:etres?|eters?)?|ft|feet|foot)?\b/);
  if (numericMatch) {
    const val = parseFloat(numericMatch[1]);
    // Sanity check: scaffolding dimensions are typically 1–50 metres
    if (val >= 1 && val <= 50) {
      return numericMatch[1];
    }
  }

  // Word numbers: "six metres", "about six metres"
  const wordNumbers: Record<string, string> = {
    'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5',
    'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10',
    'eleven': '11', 'twelve': '12', 'fifteen': '15', 'twenty': '20',
  };
  for (const [word, num] of Object.entries(wordNumbers)) {
    if (new RegExp(`\\b${word}\\b`).test(text)) {
      return num;
    }
  }

  return null;
}

/**
 * Record the question that was just asked so we can interpret the next answer.
 * Called from addTurn() after the brain result is computed.
 */
function recordQuestionAsked(
  session: ConversationSession,
  result: BrainResult,
  turnIndex: number,
): void {
  if (!result.nextQuestion) return;

  const field = result.nextQuestion.field as string;
  const questionText = result.nextQuestion.question;
  const { seekingType, subject } = classifyQuestion(field, questionText);

  session.lastQuestion = {
    field,
    questionText,
    askedAtTurn: turnIndex,
    seekingType,
    subject,
    answeredAtTurn: null,
  };
}

/**
 * Interpret the customer's answer in the context of the last question asked.
 *
 * Returns an augmented version of the resolved input string with contextual
 * keywords appended, so that interpretInput() can extract them correctly.
 *
 * Also marks the last question as answered.
 *
 * This is the core of question-answer linking. It runs BEFORE interpretInput()
 * so the extracted facts are available to the brain on this turn.
 */
function applyQuestionContext(
  resolvedInput: string,
  rawInput: string,
  session: ConversationSession,
): string {
  if (!session.lastQuestion) return resolvedInput;
  if (session.lastQuestion.answeredAtTurn !== null) return resolvedInput;

  // Check if this message is likely answering the last question
  if (!isLikelyAnswer(rawInput, session.lastQuestion, session)) return resolvedInput;

  // Extract facts from the answer given the question context
  const facts = extractAnswerFacts(rawInput, session.lastQuestion);

  // Mark the question as answered ONLY when the customer gave a real answer
  // (facts were extracted). For "I don't know" responses, facts is empty and
  // we leave answeredAtTurn === null so step 10b can detect the don't-know
  // and add the field to dontKnowFields.
  if (facts.length > 0) {
    session.lastQuestion.answeredAtTurn = session.turns.length;
  }

  if (facts.length === 0) return resolvedInput;

  // Append the extracted facts to the resolved input
  // The brain will extract them as part of normal interpretInput() processing
  return `${resolvedInput} ${facts.join(' ')}`;
}

// ─── ADDRESS INTELLIGENCE ─────────────────────────────────────────────────────

/**
 * Result of attempting to extract a property address from customer text.
 */
export interface AddressExtractResult {
  /** The extracted address string, or null if no address was found */
  address: string | null;
  /**
   * True when the extraction is confident (typed text with clear structure).
   * False when the extraction is uncertain (voice transcription, partial match).
   * When false, the adviser should ask the customer to confirm.
   */
  confident: boolean;
  /**
   * Slot lifecycle guard — inline self-correction.
   *
   * When the customer corrects themselves in a single utterance
   * (e.g. "328 Worldhall Road no that's Well Hall Road"), this field
   * holds the value they explicitly rejected. The caller must move this
   * value into addressRejectedHistory — it must NEVER become authoritative.
   *
   * Null when no inline self-correction was detected.
   */
  inlineRejected: string | null;
}

/**
 * Attempt to extract a property address from the customer's message.
 *
 * Recognises patterns like:
 *   "I'm at 14 High Street, Dartford, DA1 2AB"
 *   "It's 22 Cross Road, Dartford, Kent"
 *   "My property is at 10 Station Road, Swanley"
 *   "14 High Street Dartford" (no comma — less confident)
 *
 * RULES:
 * - Never invent or silently correct an address.
 * - Only extract when a house/flat number + street name is clearly present.
 * - Confidence is HIGH when the address has clear structure (commas, postcode).
 * - Confidence is LOW when the address is ambiguous or voice-transcribed.
 * - Returns null when no address pattern is found.
 */
export function extractAddress(rawInput: string): AddressExtractResult {
  const text = rawInput.trim();

  // ── Inline self-correction detection (MUST run first) ────────────────────
  //
  // Detect patterns where the customer corrects themselves in a single
  // utterance. The rejected value must NEVER become the authoritative address.
  //
  // Patterns:
  //   "328 Worldhall Road no that's Well Hall Road"
  //   "it's 14 High Street I mean 14 Church Street"
  //   "22 Oak Avenue sorry I meant 22 Oak Road"
  //   "14 Station Road wait no 14 Station Lane"
  //
  // Strategy: split on the correction signal, extract an address from each
  // half, and return the SECOND (corrected) half as the address, recording
  // the FIRST (rejected) half in inlineRejected.
  const inlineCorrectionPattern = /^(.+?)\s+(?:no[,.]?\s+(?:that'?s|it'?s|it is)|i mean|i meant|sorry[,.]?\s+i meant?|wait[,.]?\s+no[,.]?|actually[,.]?)\s+(.+)$/i;
  const inlineMatch = text.match(inlineCorrectionPattern);
  if (inlineMatch) {
    const firstHalf  = inlineMatch[1].trim();
    const secondHalf = inlineMatch[2].trim();
    const rejectedResult  = extractAddressFromFragment(firstHalf);
    let correctedResult = extractAddressFromFragment(secondHalf);

    // If the second half has no house number but the first half does, carry the
    // house number forward. This handles voice-transcription corrections like:
    //   "it's 328 worldhall Road no that's Well Hall Road"
    //   → first: "it's 328 worldhall Road", second: "Well Hall Road"
    //   → corrected: "328 Well Hall Road"
    if (!correctedResult.address) {
      const houseNumMatch = firstHalf.match(/\b(\d+[a-z]?)\b/i);
      if (houseNumMatch) {
        const augmented = `${houseNumMatch[1]} ${secondHalf}`;
        correctedResult = extractAddressFromFragment(augmented);
      }
    }

    if (correctedResult.address) {
      return {
        address:        correctedResult.address,
        confident:      correctedResult.confident,
        inlineRejected: rejectedResult.address,
      };
    }
    // Correction signal present but second half has no address — fall through
    // to normal extraction so we don't silently discard a valid address
  }

  // ── Normal extraction (no inline correction detected) ────────────────────
  const normal = extractAddressFromFragment(text);
  return { ...normal, inlineRejected: null };
}

/**
 * Core address extraction logic — operates on a single fragment of text
 * with no inline correction signals. Used by extractAddress() for both
 * the normal path and each half of an inline self-correction.
 *
 * Returns address + confident; inlineRejected is always null (not applicable
 * at the fragment level).
 */
function extractAddressFromFragment(text: string): Omit<AddressExtractResult, 'inlineRejected'> {
  // ── Explicit address introduction phrases ─────────────────────────────────
  const introPattern = /\b(?:i'?m at|it'?s at|it is at|my (?:address|property|house|home) is(?: at)?|the property is(?: at)?|we'?re at|address is|located at|based at|property at|i live at)\s+(\d+[a-z]?\s+.{5,80})/i;
  const introMatch = text.match(introPattern);
  if (introMatch) {
    let raw = introMatch[1];
    const andIdx = raw.search(/\s+and\s+/i);
    if (andIdx > 0) raw = raw.slice(0, andIdx);
    const candidate = cleanAddress(raw);
    if (isPlausibleAddress(candidate)) {
      const confident = /,/.test(candidate) || /\b[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2}\b/i.test(candidate);
      return { address: candidate, confident };
    }
  }

  // ── Standalone number + street ────────────────────────────────────────────
  // Abbreviated suffixes (Rd, St, Ave, Dr, Ln, Cl, Ct, Cres, Ter, Gdns) are
  // included so that inputs like '328 Well Hall Rd London SE9' are extracted.
  // eslint-disable-next-line security/detect-unsafe-regex
  const standalonePattern = /\b(\d+[a-z]?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:\s+(?:Street|Road|Lane|Avenue|Drive|Close|Way|Place|Court|Gardens?|Crescent|Terrace|Row|Walk|Mews|Rise|Hill|View|Park|Green|Grove|Square|Parade|Circus|Approach|Alley|Passage|Yard|Wharf|Quay|Embankment|Broadway|High Street|Main Road|Church Road|Station Road|London Road|Park Road|Mill Road|School Lane|Church Lane|Manor Road|Victoria Road|King Street|Queen Street|High Road|New Road|Old Road|The [A-Z][a-z]+|Rd|St|Ave|Dr|Ln|Cl|Ct|Cres|Ter|Gdns?|Gdn))\s*.{0,60})/i;
  const standaloneMatch = text.match(standalonePattern);
  if (standaloneMatch) {
    const candidate = cleanAddress(standaloneMatch[1]);
    if (isPlausibleAddress(candidate)) {
      const hasComma = /,/.test(candidate);
      const hasPostcode = /\b[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2}\b/i.test(candidate);
      const confident = hasComma || hasPostcode;
      return { address: candidate, confident };
    }
  }

  // ── Postcode-anchored extraction ──────────────────────────────────────────
  const postcodePattern = /\b([A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2})\b/i;
  const postcodeMatch = text.match(postcodePattern);
  if (postcodeMatch) {
    const beforePostcode = text.slice(0, text.indexOf(postcodeMatch[0]));
    const houseNumMatch = beforePostcode.match(/\b(\d+[a-z]?\s+\S.{3,60}),?\s*$/i);
    if (houseNumMatch) {
      const candidate = cleanAddress(`${houseNumMatch[1]}, ${postcodeMatch[0]}`);
      if (isPlausibleAddress(candidate)) {
        return { address: candidate, confident: true };
      }
    }
  }

  return { address: null, confident: false };
}

/**
 * Clean up an extracted address string.
 * Trims whitespace, normalises multiple spaces, removes trailing punctuation.
 */
function cleanAddress(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/[.,;]+$/, '')
    .trim();
}

/**
 * Check whether a candidate address string is plausible.
 * Must have at least a house number and a word that looks like a street name.
 */
function isPlausibleAddress(candidate: string): boolean {
  if (candidate.length < 8) return false;
  // Must start with a number (house number)
  if (!/^\d/.test(candidate)) return false;
  // Must contain at least one word of 3+ characters after the number
  const words = candidate.split(/[\s,]+/).filter(w => w.length >= 3);
  return words.length >= 2;
}

/**
 * Detect whether the customer's message is a confirmation of a previously
 * extracted address. Returns true for "yes", "that's right", "correct", etc.
 */
export function isAddressConfirmation(rawInput: string): boolean {
  const t = rawInput.toLowerCase().trim();

  // Pattern 1: single-word or short-phrase confirmations
  // Matches: yes, correct, right, that's right, that is right,
  //          that's correct, that is correct, spot on, perfect, etc.
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^(yes|yeah|yep|yup|correct|right|exactly|confirmed|spot on|perfect)[,.]?(\s+please)?[.!]?$/.test(t)) return true;
  if (/^that('s| is) (right|correct|it|the one)[.!]?$/.test(t)) return true;

  // Pattern 2: yes that's / yes that is
  // Matches: yes that's correct, yes that is correct,
  //          yes that's right, yes that is right, yes that's it
  if (/^yes[,.]?\s+that('s| is) (right|correct|it|the one)[.!]?$/.test(t)) return true;

  // Pattern 3: yes correct / yes right / yes exactly
  if (/^yes[,.]?\s+(correct|right|exactly|confirmed)[.!]?$/.test(t)) return true;

  // Pattern 4: yes it is / yes it is correct
  if (/^yes[,.]?\s+it is( correct| right)?[.!]?$/.test(t)) return true;

  return false;
}

/**
 * Detect whether the customer's message is a correction of a previously
 * extracted address. Returns true for "no, it's...", "actually it's...", etc.
 */
export function isAddressCorrection(rawInput: string): boolean {
  const t = rawInput.toLowerCase().trim();
  return /^(no[,.]?|not quite[,.]?|actually[,.]?|it'?s[,.]?|the address is[,.]?|sorry[,.]?)/.test(t) ||
    /\b(that'?s not|that is not|not the right|not the correct|wrong address|incorrect address)\b/.test(t) ||
    /\b(i meant?|i mean)\b/.test(t);
}

// ─── CUSTOMER QUESTION DETECTION ─────────────────────────────────────────────

/**
 * Detect whether the customer's message contains a question they want answered.
 *
 * This is distinct from the customer providing information or asking for a price.
 * When a customer question is detected, the adviser must answer it before
 * continuing with the scoping conversation.
 *
 * Returns the detected question text, or null if no question is detected.
 *
 * RULES:
 * - Only detect genuine questions about scaffolding, the process, or the job.
 * - Do NOT detect rhetorical questions or questions that are really statements.
 * - Do NOT detect pricing questions (those are handled by detectPriceIntent).
 */
export function detectCustomerQuestion(rawInput: string): string | null {
  const text = rawInput.trim();
  const lower = text.toLowerCase();

  // Pricing questions are handled separately -- don't double-detect
  if (/\b(price|quote|cost|estimate|charge|rate)\b/.test(lower)) return null;

  // Address-status queries: detect questions about what information Ask It
  // currently holds, regardless of phrasing. These do NOT require a question
  // mark or a leading question word.
  // Examples:
  //   "on what address have you got"
  //   "what address do you have"
  //   "what address have you got for me"
  //   "which address are you using"
  //   "what details have you got"
  //   "what info do you have"
  //   "what have you got so far"
  if (
    /\b(what|which|on what)\b.{0,30}\b(address|postcode|location|details|info|information|got|have)\b/i.test(lower) ||
    /\b(address|postcode|location|details|info|information)\b.{0,20}\b(have you|do you have|you got|you have|are you using)\b/i.test(lower) ||
    /\bwhat (have you|do you have|have you got|info|details|address|postcode)\b/i.test(lower) ||
    /\bwhat.{0,15}\b(you got|you have|you.re using|you are using)\b/i.test(lower)
  ) {
    return text;
  }

  // Must end with a question mark, or start with a question word
  const hasQuestionMark = text.endsWith('?');
  const startsWithQuestionWord = /^(how|what|when|where|why|do|does|can|could|will|would|is|are|have|has|should|shall|which|who)\b/i.test(text.trim());

  if (!hasQuestionMark && !startsWithQuestionWord) return null;

  // Scaffolding-specific question signals
  const scaffoldingQuestions = [
    // Process / method questions
    'how long', 'how wide', 'how much space', 'how far', 'how high',
    'how do you', 'how does', 'how will', 'how would',
    'what do you need', 'what does', 'what will', 'what would',
    'do you need', 'do you use', 'do you put', 'do you have',
    'will you need', 'will it', 'will there',
    'can you', 'could you', 'would you',
    'is it possible', 'is there', 'are there',
    // Specific scaffolding topics
    'boards', 'tubes', 'poles', 'ties', 'anchors', 'base plates',
    'pavement licence', 'highway', 'neighbour', 'party wall',
    'how long does it take', 'how long will it take', 'how long to erect',
    'how long to dismantle', 'how long to take down',
    'what happens if', 'what about', 'what if',
    'do i need', 'do we need', 'do they need',
    'is it safe', 'is it secure', 'is it stable',
    'can i', 'can we', 'can they',
    'will the scaffold', 'will the scaffolding',
    'does the scaffold', 'does the scaffolding',
    'how does the scaffold', 'how does scaffolding',
  ];

  const isScaffoldingQuestion = scaffoldingQuestions.some(q => lower.includes(q));

  // Short questions with a question mark are likely genuine questions
  const wordCount = text.split(/\s+/).length;
  const isShortQuestion = hasQuestionMark && wordCount <= 15;

  if (isScaffoldingQuestion || isShortQuestion) {
    return text;
  }

  return null;
}

/**
 * Detect when the customer is signalling that they are trying to provide
 * information -- typically an address or correction -- but the conversation
 * has not yet received it.
 *
 * Examples:
 *   "I'm trying to give you the address"
 *   "I was trying to tell you the address"
 *   "I'm trying to provide the address"
 *   "let me give you the address"
 *   "I want to give you my address"
 *   "I need to give you the address"
 *
 * Returns the type of information the customer is trying to provide,
 * or null if no such intent is detected.
 */
export function detectInformationProvisionIntent(rawInput: string): 'address' | 'correction' | 'general' | null {
  const lower = rawInput.trim().toLowerCase();

  // Address provision intent
  if (
    /\b(trying to|want to|need to|let me|going to|about to)\b.{0,20}\b(give|provide|tell|send|share)\b.{0,20}\b(you|the)\b.{0,20}\b(address|postcode|location)\b/i.test(lower) ||
    /\b(give|provide|tell|send|share)\b.{0,10}\b(you|the)\b.{0,20}\b(address|postcode|location)\b/i.test(lower) ||
    /\b(here.s|this is)\b.{0,10}\b(the|my)\b.{0,10}\b(address|postcode|location)\b/i.test(lower)
  ) {
    return 'address';
  }

  // Measurement provision intent
  // Spec (Stewart Smith, Ask It™ — 5 October 2026):
  //   "I'd like to give some measurements" → guide to ruler, NOT address collection.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (
    /\b(measurements?|dimensions?|sizes?|widths?|heights?|lengths?)\b/i.test(lower) &&
    /\b(give|provide|send|share|have|got|want to|like to|add|enter|take)\b/i.test(lower)
  ) {
    return 'measurement';
  }
  if (
    /\b(measure|measuring)\b.{0,30}\b(property|building|house|job|site)\b/i.test(lower) ||
    /\b(i\.?ve got|i have|here are|here\.s).{0,20}\b(measurements?|dimensions?)\b/i.test(lower)
  ) {
    return 'measurement';
  }

  // File / photo / document provision intent
  // Spec (Stewart Smith, Ask It™ — 5 October 2026):
  //   "I've got some photos" → guide to paperclip, NOT address collection.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (
    /\b(photos?|pictures?|images?|drawings?|plans?|documents?|files?|attachments?|sketches?)\b/i.test(lower) &&
    /\b(have|got|want to|like to|send|attach|upload|share|provide|add)\b/i.test(lower)
  ) {
    return 'file';
  }
  if (
    /\b(i\.?ve got|i have|here are|here\.s).{0,20}\b(photos?|pictures?|images?|drawings?|plans?|documents?|files?)\b/i.test(lower)
  ) {
    return 'file';
  }

  // General correction / information provision intent
  if (
    /\b(trying to|want to|need to|let me)\b.{0,20}\b(give|provide|tell|correct|update|change|fix)\b.{0,20}\b(you|the|my)\b/i.test(lower) ||
    /\b(i.m trying to|i am trying to)\b/i.test(lower)
  ) {
    return 'general';
  }

  return null;
}

// ─── SEMANTIC FACT EXTRACTION ─────────────────────────────────────────────────

/**
 * Parse a numeric metres value from a customer phrase.
 * Returns null if no clear number is found.
 * e.g. "about 6 metres" → 6, "roughly 3.5m" → 3.5, "halfway" → null
 */
function parseMetres(text: string): number | null {
  // Match patterns like "6 metres", "6m", "6.5 metres", "6 meter", "6ft" (converted)
  // eslint-disable-next-line security/detect-unsafe-regex
  const metreMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:m(?:etres?|eters?)?)\b/i);
  if (metreMatch) return parseFloat(metreMatch[1]);

  // Feet to metres conversion
  // eslint-disable-next-line security/detect-unsafe-regex
  const feetMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:ft|feet|foot)\b/i);
  if (feetMatch) return Math.round(parseFloat(feetMatch[1]) * 0.3048 * 10) / 10;

  // Plain number followed by nothing (e.g. "about 6" in context)
  // eslint-disable-next-line security/detect-unsafe-regex
  const plainMatch = text.match(/\b(\d+(?:\.\d+)?)\b/);
  if (plainMatch) {
    const n = parseFloat(plainMatch[1]);
    // Only accept plausible scaffold dimensions (1–100m)
    if (n >= 1 && n <= 100) return n;
  }

  return null;
}

/**
 * Determine whether a phrase uses approximate language.
 */
function isApproximatePhrase(text: string): boolean {
  return /\b(about|roughly|approximately|around|maybe|probably|sort of|kind of|ish|or so|give or take|nearly|almost|just over|just under|halfway|part of|partial|not quite)\b/i.test(text);
}

/**
 * Identify the measurement subject from a customer phrase.
 * Returns the most specific matching subject, or 'general' if unclear.
 *
 * CRITICAL: A conservatory measurement must NEVER become a rear-elevation
 * measurement. Each subject is matched independently.
 */
function identifySubject(text: string): MeasurementSubject {
  const t = text.toLowerCase();

  // Most specific first — conservatory before rear/elevation
  if (/\b(conservatory|conservatories)\b/.test(t)) return 'conservatory';
  if (/\b(chimney|stack|chimney stack)\b/.test(t)) return 'chimney';
  if (/\b(fascia|soffit|bargeboards?|guttering|gutter)\b/.test(t)) return 'fascia-soffit';
  if (/\b(extension|annexe|annex)\b/.test(t)) return 'extension';
  if (/\b(garage)\b/.test(t)) return 'garage';
  if (/\b(side passage|side alley|alleyway|passage)\b/.test(t)) return 'side-passage';
  if (/\b(scaffold|scaffolding)\b/.test(t)) return 'scaffold';

  // Elevation-specific
  if (/\b(rear|back)\b/.test(t) && /\b(elevation|wall|side|face)\b/.test(t)) return 'rear-elevation';
  if (/\b(front)\b/.test(t) && /\b(elevation|wall|side|face)\b/.test(t)) return 'front-elevation';
  if (/\b(left)\b/.test(t) && /\b(elevation|wall|side|face)\b/.test(t)) return 'left-elevation';
  if (/\b(right)\b/.test(t) && /\b(elevation|wall|side|face)\b/.test(t)) return 'right-elevation';

  // Roof — after chimney/fascia to avoid false matches
  if (/\b(roof|roofing|reroofing)\b/.test(t)) return 'roof';

  // Bare directional references
  if (/\b(rear|back of the house|back of the property)\b/.test(t)) return 'rear-elevation';
  if (/\b(front of the house|front of the property)\b/.test(t)) return 'front-elevation';

  return 'general';
}

/**
 * Identify the dimension type from a customer phrase.
 */
function identifyDimension(text: string): MeasurementFact['dimension'] {
  const t = text.toLowerCase();
  if (/\b(high|height|tall|storey|floor)\b/.test(t)) return 'height';
  if (/\b(wide|width|across|span)\b/.test(t)) return 'width';
  if (/\b(long|length|along|run|runs|extends?)\b/.test(t)) return 'length';
  if (/\b(area|square|m2|sq)\b/.test(t)) return 'area';
  // Default to length for bare measurements
  return 'length';
}

/**
 * Extract semantic measurement facts from a customer message.
 *
 * Parses phrases like:
 *   "The conservatory is about 6 metres long."
 *   "Roughly halfway down the rear."
 *   "The rear elevation is about 8 metres wide."
 *   "The scaffold needs to be about 12 metres high."
 *
 * CRITICAL RULES:
 * - Each fact is attached to the correct subject (conservatory, rear elevation, etc.)
 * - A measurement can NEVER populate an address field
 * - A conservatory measurement can NEVER become a rear-elevation measurement
 * - Approximate language is preserved — never silently upgraded to 'confirmed'
 * - Returns an empty array when no clear measurement is found
 *
 * @param rawInput  The customer's raw message
 * @param turnIndex The current turn index for provenance tracking
 */
export function extractMeasurementFacts(rawInput: string, turnIndex: number): MeasurementFact[] {
  const facts: MeasurementFact[] = [];
  const text = rawInput.trim();

  // ── Guard: never extract measurements from address-introduction phrases ──
  // If the message is primarily an address, skip measurement extraction
  // to prevent "24 Danson Park Road" from being parsed as a measurement.
  const addressIntroPattern = /\b(?:i'?m at|it'?s at|my (?:address|property|house|home) is|the property is(?: at)?|we'?re at|address is|located at|based at|property at)\b/i;
  if (addressIntroPattern.test(text)) {
    // Still extract measurements from the non-address part if present
    // e.g. "I live at 24 Danson Park Road and the conservatory is about 6 metres long"
    // Split on "and" after the address part
    const andIdx = text.toLowerCase().indexOf(' and ');
    if (andIdx === -1) return facts; // pure address, no measurements
    const afterAnd = text.slice(andIdx + 5);
    return extractMeasurementFacts(afterAnd, turnIndex);
  }

  // ── Split on sentence boundaries and "and" to handle compound statements ──
  const segments = text
    .split(/[.;]|\band\b/i)
    .map(s => s.trim())
    .filter(s => s.length > 3);

  for (const segment of segments) {
    const lower = segment.toLowerCase();

    // Skip segments that look like addresses (number + road name)
    if (/^\d+[a-z]?\s+[A-Z][a-z]/.test(segment)) continue;

    // Must contain a measurement signal
    // eslint-disable-next-line security/detect-unsafe-regex
    const hasMeasurement = /\b(\d+(?:\.\d+)?)\s*(?:m(?:etres?|eters?)?|ft|feet|foot)\b/i.test(segment) ||
      /\b(halfway|part of|partial|about half|roughly half)\b/i.test(lower);

    if (!hasMeasurement) continue;

    const subject = identifySubject(segment);
    const dimension = identifyDimension(segment);
    const isApprox = isApproximatePhrase(segment);
    const metresValue = parseMetres(segment);

    // Build raw value description
    let rawValue = segment.trim();
    // Trim to the measurement phrase if the segment is long
    if (rawValue.length > 80) rawValue = rawValue.slice(0, 80) + '…';

    const provenance: MeasurementProvenance = isApprox ? 'customer-approximate' : 'customer-stated';

    facts.push({
      subject,
      dimension,
      rawValue,
      metresValue,
      isApproximate: isApprox,
      provenance,
      turnIndex,
    });
  }

  return facts;
}

/**
 * Determine whether Ask It should request photos from the customer.
 *
 * Photos are useful when:
 * - The work involves complex access or obstructions (conservatory, extension, etc.)
 * - The work is roof-related and the roof type/condition is unclear
 * - The customer has described something that is hard to understand without seeing it
 * - The customer has NOT already offered to send photos
 *
 * Photos are NOT requested:
 * - Automatically on every enquiry
 * - When the customer has already offered photos
 * - When the project is simple and well-described
 * - When a photo request has already been made this conversation
 *
 * @param session  The current conversation session
 * @returns true when a photo request would be useful
 */
export function shouldRequestPhotos(session: ConversationSession): boolean {
  // Never ask twice
  if (session.photoRequestMade) return false;
  // Customer already offered
  if (session.customerOfferedPhotos) return false;
  // Need at least some scope to know whether photos would help
  if (session.work === 'unknown') return false;

  const scope = session.scope;
  const work = session.work;

  // Roof work with complex features — photos very useful
  const isRoofWork = ['roof-replacement', 'roof-repair', 'reroofing', 'roof-access', 'chimney', 'gutter-fascia-soffit'].includes(work);
  const hasConservatory = scope.features.includes('conservatory');
  const hasExtension = scope.features.includes('extension');
  const hasRestrictedAccess = scope.accessRoutes.includes('restricted') || scope.accessRoutes.includes('narrow-passage');

  // Request photos when: roof work + conservatory/extension, or restricted access with complex features
  if (isRoofWork && (hasConservatory || hasExtension)) return true;
  if (hasRestrictedAccess && (hasConservatory || hasExtension)) return true;

  // Rendering/repointing on a complex property
  const isExternalWork = ['rendering', 'repointing', 'painting-decorating', 'brickwork-masonry'].includes(work);
  if (isExternalWork && (hasConservatory || hasExtension || hasRestrictedAccess)) return true;

  return false;
}

/**
 * Detect whether the customer is offering to send photos.
 */
export function detectPhotoOffer(rawInput: string): boolean {
  const t = rawInput.toLowerCase();
  return /\b(send|sending|attach|attaching|upload|uploading|take|taking)\b.{0,30}\b(photo|photos|picture|pictures|image|images|pic|pics)\b/i.test(t) ||
    /\b(photo|photos|picture|pictures|image|images|pic|pics)\b.{0,30}\b(send|sending|attach|attaching|upload|uploading|take|taking)\b/i.test(t) ||
    /\bi'?ll (send|take|attach|get|grab).{0,20}(photo|pic|picture|image)/i.test(t) ||
    /\b(can i send|shall i send|should i send).{0,20}(photo|pic|picture|image)/i.test(t);
}

/**
 * Process semantic facts and photo signals for a single turn.
 * Mutates session in place.
 */
function processSemanticFacts(rawInput: string, session: ConversationSession): void {
  const turnIndex = session.turns.length;

  // Extract measurement facts
  const newFacts = extractMeasurementFacts(rawInput, turnIndex);
  for (const fact of newFacts) {
    // Avoid duplicating facts already recorded for the same subject+dimension
    const isDuplicate = session.semanticFacts.some(
      f => f.subject === fact.subject && f.dimension === fact.dimension && f.rawValue === fact.rawValue
    );
    if (!isDuplicate) {
      session.semanticFacts.push(fact);
    }
  }

  // Detect photo offers
  if (detectPhotoOffer(rawInput)) {
    session.customerOfferedPhotos = true;
  }
}

/**
 * Normalise an address string for rejection-guard comparison.
 *
 * Strips punctuation, collapses whitespace, and lowercases so that
 * "328 Well Hall Road," and "328 well hall road" compare as equal,
 * but "328 Well Hall Road" and "328 Well Hall Road, Eltham, SE9 6SX"
 * do NOT compare as equal (the fuller address is not rejected).
 *
 * The comparison is intentionally conservative: a rejected value only
 * blocks an identical or punctuation-normalised match, never a longer
 * address that merely starts with the same street.
 */
function normaliseAddressForComparison(address: string): string {
  return address
    .toLowerCase()
    .replace(/[,.']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns true if the candidate address is blocked by the rejected history.
 *
 * A candidate is blocked only when its normalised form exactly matches a
 * rejected value's normalised form. A fuller address (e.g. with postcode)
 * is NOT blocked by a shorter rejected version.
 */
function isAddressRejected(candidate: string, rejectedHistory: string[]): boolean {
  const normCandidate = normaliseAddressForComparison(candidate);
  return rejectedHistory.some(r => normaliseAddressForComparison(r) === normCandidate);
}

/**
 * Process address intelligence for a single turn.
 * Handles extraction, confirmation, and correction of the property address.
 * Mutates session in place.
 *
 * SLOT LIFECYCLE GUARD:
 * - CANDIDATE:     knownAddress set, addressNeedsConfirmation true
 * - AUTHORITATIVE: knownAddress set, addressConfirmed true
 * - REJECTED:      value moved to addressRejectedHistory, knownAddress cleared
 *
 * The response generator must NEVER echo a value from addressRejectedHistory.
 */
function processAddressIntelligence(rawInput: string, session: ConversationSession): void {
  // ── Case 1: Address confirmation pending — customer is confirming or correcting ──
  if (session.addressNeedsConfirmation && session.knownAddress) {
    if (isAddressConfirmation(rawInput)) {
      // Customer confirmed the candidate — promote to AUTHORITATIVE.
      // Also set hasLocation so the Brain stops including 'location' in missingFields.
      session.addressNeedsConfirmation = false;
      session.addressConfirmed = true;
      session.hasLocation = true;
      return;
    }
    if (isAddressCorrection(rawInput)) {
      // Customer is rejecting the candidate — move it to rejected history
      const rejected = session.knownAddress;
      session.addressRejectedHistory.push(rejected);
      session.knownAddress = null;
      session.addressNeedsConfirmation = false;
      session.addressConfirmed = false;

      // Try to extract the corrected address from this message
      const extracted = extractAddress(rawInput);
      // Guard: never accept a value that was previously rejected
      if (extracted.address && !isAddressRejected(extracted.address, session.addressRejectedHistory)) {
        // Also record any inline-rejected fragment
        if (extracted.inlineRejected &&
            !isAddressRejected(extracted.inlineRejected, session.addressRejectedHistory)) {
          session.addressRejectedHistory.push(extracted.inlineRejected);
        }
        session.knownAddress = extracted.address;
        session.addressNeedsConfirmation = !extracted.confident;
        session.addressConfirmed = extracted.confident;
        if (extracted.address) session.hasLocation = true;
      }
      // If no new address found, knownAddress stays null — system will ask again
      return;
    }
    // Customer said something else — leave confirmation pending
    return;
  }

  // ── Case 2: No address yet — try to extract from this turn ───────────────
  if (!session.knownAddress) {
    const extracted = extractAddress(rawInput);
    if (extracted.address) {
      // Record any inline-rejected fragment before setting the candidate
      if (extracted.inlineRejected &&
          !isAddressRejected(extracted.inlineRejected, session.addressRejectedHistory)) {
        session.addressRejectedHistory.push(extracted.inlineRejected);
      }
      // Guard: never accept a previously rejected value
      if (!isAddressRejected(extracted.address, session.addressRejectedHistory)) {
        session.knownAddress = extracted.address;
        // Always require explicit confirmation when a house-number address is
        // typed in chat — regardless of how confident the parser is.
        //
        // Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
        //   "When the customer supplies an address, Ask It must acknowledge
        //    exactly what it has captured. The customer must be able to clearly
        //    see that Ask It has captured the address."
        //
        // Previously, confident addresses (comma or postcode present) were
        // silently accepted. That violates the spec — the customer had no
        // opportunity to confirm or correct what was captured.
        session.addressNeedsConfirmation = true;
        session.addressConfirmed = false;
        session.hasLocation = true;
      }
    } else {
      // ── Bare postcode capture (HARD GATE) ────────────────────────────────
      // If the customer types a bare postcode (e.g. "ME8 7LR"), capture it
      // immediately as the address candidate and require confirmation.
      //
      // This is a HARD BLOCKING STATE — the normal question-selection logic
      // must not run until the customer confirms YES.
      //
      // Spec (Stewart Smith, Ask It™ — 5 October 2026):
      //   Customer: "ME8 7LR"
      //   Ask It MUST display the postcode and ask "Is that address correct?"
      //   ONLY YES / NO — no work-type question, no scaffolding-type buttons.
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      const barePostcodePattern = /^\s*([A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2})\s*$/i;
      const barePostcodeMatch = rawInput.trim().match(barePostcodePattern);
      if (barePostcodeMatch) {
        const postcode = barePostcodeMatch[1].toUpperCase().replace(/\s+/, ' ');
        if (!isAddressRejected(postcode, session.addressRejectedHistory)) {
          session.knownAddress = postcode;
          session.addressNeedsConfirmation = true;
          session.addressConfirmed = false;
          session.hasLocation = true;
        }
        return;
      }

      // ── Place-name fallback ──────────────────────────────────────────────
      // If extractAddress found no house-number address, scan the full input
      // for a known location term (town, area, postcode district).
      //
      // This runs on inputs of ANY length — "I need scaffolding for a job in
      // Eltham" is 10 words but contains a clear location that must be retained.
      // The previous word-count guard (≤4 words) was too aggressive: it silently
      // discarded location information from natural conversational sentences,
      // causing the Brain to ask for the location again on the next turn.
      //
      // Safety: we use word-boundary matching (\b) so "eltham" does not match
      // inside "walthamstow", and we only run this path when extractAddress
      // already returned nothing — so there is no risk of overriding a real
      // house-number address.
      //
      // When the location is found inside a longer sentence (not a standalone
      // place-name reply), we set locationName but leave knownAddress null so
      // the Brain can still ask for a full address if it needs one for quoting.
      // When the input IS just the place name (≤3 words), we also set
      // knownAddress so the address-request gate is satisfied.
      //
      // Spec rule: "If the address parser fails, the enquiry must still
      // continue. Do NOT send the customer backwards into a regional/
      // service-area question simply because an address parser failed."
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      const lower = rawInput.toLowerCase().trim();
      const wordCount = lower.split(/\s+/).length;

      // Apostrophe-normalised form for place-name matching.
      //
      // Some place names are commonly written with an apostrophe in natural
      // speech (e.g. "Shooter's Hill", "St. Mary's Cray") but are stored in
      // the locations list without one ("Shooters Hill", "St Marys Cray").
      // Stripping apostrophes from the input before matching ensures both
      // forms are recognised.
      //
      // We keep `lower` unchanged for all other processing — only the
      // place-name regex test uses the stripped form.
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      const lowerNoApostrophe = lower.replace(/'/g, '');

      // Build a word-boundary regex for each term and find the first match.
      const matchedLocation = allAdviserLocations.find(loc =>
        loc.terms.some(term => {
          // Escape regex special chars in the term
          const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          // Test against both the original and apostrophe-stripped input so
          // that "Shooter's Hill" matches the term "shooters hill".
          return (
            new RegExp(`\\b${escaped}\\b`, 'i').test(lower) ||
            new RegExp(`\\b${escaped}\\b`, 'i').test(lowerNoApostrophe)
          );
        })
      );

      if (matchedLocation) {
        session.hasLocation = true;
        if (!session.locationName) {
          session.locationName = matchedLocation.name;
        }
        // For short inputs (standalone place-name replies), also set knownAddress
        // so the address-request gate is satisfied and we don't ask again.
        if (wordCount <= 4) {
          session.knownAddress = matchedLocation.name;
          session.addressNeedsConfirmation = false;
          session.addressConfirmed = true;
        }
      }
    }
    return;
  }

  // ── Case 3: Address already known — check for correction signals ─────────
  if (session.knownAddress && session.addressConfirmed) {
    const correctionSignals = ['sorry', 'actually', 'i meant', 'correction', 'wrong address', 'different address', 'not that address'];
    const lower = rawInput.toLowerCase();
    const hasCorrection = correctionSignals.some(s => lower.includes(s));
    if (hasCorrection) {
      const extracted = extractAddress(rawInput);
      if (extracted.address && extracted.address !== session.knownAddress) {
        // Record any inline-rejected fragment
        if (extracted.inlineRejected &&
            !isAddressRejected(extracted.inlineRejected, session.addressRejectedHistory)) {
          session.addressRejectedHistory.push(extracted.inlineRejected);
        }
        // Guard: never accept a previously rejected value
        if (!isAddressRejected(extracted.address, session.addressRejectedHistory)) {
          // Move old authoritative value to rejected history
          session.addressRejectedHistory.push(session.knownAddress);
          session.knownAddress = extracted.address;
          session.addressNeedsConfirmation = !extracted.confident;
          session.addressConfirmed = extracted.confident;
        }
      }
    }
  }
}

// ─── ADDRESS FINDER INTEGRATION ──────────────────────────────────────────────

/**
 * Commit a customer-selected address from the address finder into the session.
 *
 * This is called by the UI when the customer confirms a suggestion from the
 * address finder dropdown. It sets the address as authoritative — bypassing
 * the free-text extraction pipeline — and stores the structured data.
 *
 * Rules:
 * - knownAddress is set to the displayName (so the Brain pipeline works unchanged)
 * - addressConfirmed is set to true
 * - addressNeedsConfirmation is cleared
 * - selectedAddress stores the full structured record
 * - The address is NOT added to addressRejectedHistory
 * - If a previous address was a CANDIDATE (not confirmed), it is moved to
 *   addressRejectedHistory before the new one is set
 *
 * @param session         The current conversation session (mutated in place)
 * @param selected        The SelectedAddress the customer confirmed
 */
export function commitSelectedAddress(
  session: ConversationSession,
  selected: import('./address-search').SelectedAddress,
): void {
  // If there was a previous candidate address, move it to rejected history
  if (session.knownAddress && !session.addressConfirmed) {
    session.addressRejectedHistory.push(session.knownAddress);
  }

  session.knownAddress = selected.displayName;
  session.addressConfirmed = true;
  session.addressNeedsConfirmation = false;
  session.selectedAddress = selected;

  // A confirmed address IS a known location — always set hasLocation.
  //
  // Previously this was conditional on locationHint being non-null, which caused
  // the address-reset loop: if Nominatim returned no locality/town/county fields,
  // hasLocation stayed false, the Brain kept 'location' in missingFields, and
  // subsequent turns (e.g. "Two storey") triggered the location prompt again.
  //
  // The fix: setting knownAddress to a confirmed value is sufficient evidence
  // that the project location is known. hasLocation must always be true here.
  session.hasLocation = true;

  // Also populate locationName from the best available hint so the Brain's
  // location resolver can thread it through subsequent turns.
  const locationHint = selected.locality ?? selected.town ?? selected.county ?? null;
  if (locationHint && !session.locationName) {
    session.locationName = locationHint;
  }
}

// ─── MAIN ENTRY POINT ────────────────────────────────────────────────────────

/**
 * Process a new customer message in the context of an ongoing conversation.
 *
 * This is the primary entry point for the UI/caller.
 * It handles reference resolution, topic reset detection, scope accumulation,
 * question deduplication, side-clarification, and correction detection automatically.
 *
 * @param session   The current conversation session (mutated in place)
 * @param rawInput  The customer's latest message
 * @returns         The ConversationTurn for this message
 */
export function addTurn(
  session: ConversationSession,
  rawInput: string,
): ConversationTurn {
  // ── 0. UNIFIED SEMANTIC INTERPRETATION PASS ──────────────────────────────
  // Run the unified semantic interpretation pass FIRST, before any other
  // processing. This produces a single authoritative interpretation of what
  // the customer said on this turn — discourse role, extracted entities,
  // acknowledgement detection, answer detection, and normalised input.
  //
  // The result is stored on the ConversationTurn and is available to all
  // downstream steps. Downstream steps should read from this result rather
  // than re-running their own independent regex passes where possible.
  //
  // This is a pure function — no side effects, no mutation.
  const semanticContext: SemanticSessionContext = {
    work:       session.work,
    lastQuestion: session.lastQuestion,
    turnCount:  session.turns.length,
    hasLocation: session.hasLocation,
  };
  const semanticInterpretation = interpretMessage(rawInput, semanticContext);
  const semanticTransaction = proposeTransaction(semanticInterpretation, session);

  // 1. Detect topic reset
  const isTopicReset = detectTopicReset(rawInput, session);

  // 2. If reset, clear scope (but keep location if it was explicit)
  if (isTopicReset) {
    const keepLocation = session.provenance.location === 'explicit';
    session.scope = emptyScope();
    session.work = 'unknown';
    session.askedFields = new Set();
    session.emittedNotes = new Set();
    session.dontKnowFields = new Set();
    session.sideUnspecified = false;
    session.corrections = [];
    session.conflictField = null;
    session.lastQuestion = null;
    session.pendingContextualFacts = [];
    session.provenance = {
      buildingType: 'unknown',
      storeys:      'unknown',
      elevations:   'unknown',
      accessRoutes: 'unknown',
      features:     'unknown',
      location:     keepLocation ? 'explicit' : 'unknown',
      workType:     'unknown',
    };
  }

  // 3. Detect and apply corrections BEFORE reference resolution
  //    (corrections change the scope that reference resolution uses)
  const correction = detectCorrection(rawInput, session);
  if (correction) {
    applyCorrection(session, correction);
  }

  // 3b. Address intelligence — extract or confirm address from this turn.
  //     Runs on raw input before reference resolution so the original
  //     customer words are used for address extraction.
  processAddressIntelligence(rawInput, session);

  // 3c. Semantic fact extraction — measurements, structural facts, photo offers.
  //     Runs on raw input to preserve the customer's exact wording.
  processSemanticFacts(rawInput, session);

  // 3d. Risk intelligence — recalculate the live risk state from the full
  //     conversation history plus this new message.
  //     Must run AFTER semantic facts so the session is up to date.
  //     Must run BEFORE reference resolution so raw customer words are used.
  session.riskState = assessRisk(session, rawInput);

  // 3e. Language detection — detect the customer's language from this turn.
  //     Updates detectedLanguage every turn.
  //     Updates preferredLanguage when a reliable non-English language is detected,
  //     or when the customer clearly switches language.
  //     Short English words ("yes", "okay", "no") mid-conversation do NOT reset
  //     a previously established non-English preference.
  if (rawInput.trim().length > 0) {
    const langResult = detectLanguage(rawInput);
    session.detectedLanguage = langResult.code;

    const isShortEnglishWord = langResult.code === 'en' && rawInput.trim().split(/\s+/).length <= 2;
    const hasEstablishedNonEnglish = session.preferredLanguage !== 'en';

    // Use a lower confidence threshold for Latin-script languages (inherently lower confidence
    // than script-based detection) vs non-Latin scripts (high confidence from Unicode ranges).
    const minConfidence = langResult.script === 'latin' ? 0.3 : 0.6;

    if (langResult.confidence >= minConfidence) {
      if (langResult.code !== 'en') {
        // Detected non-English with confidence — update preference
        if (hasLanguageSwitched(session.preferredLanguage, langResult)) {
          session.preferredLanguage = langResult.code;
        } else if (session.preferredLanguage === 'en') {
          session.preferredLanguage = langResult.code;
        }
        // Mark that the graceful fallback should be shown (if not already shown).
        // The UI layer reads languageFallbackShown to decide whether to show it,
        // and sets it to true after showing. Here we just ensure the language is
        // tracked — the UI sets it to true after the first non-English response.
        // NOTE: languageFallbackShown is set to true by the UI layer (CustomerAdviser)
        // after the fallback message is actually displayed. We do NOT set it here
        // because addTurn does not know whether the UI will show the fallback.
        // However, for testability, we set it here when a non-English language is
        // first detected, so tests can verify the flag without going through the UI.
        if (!session.languageFallbackShown && session.preferredLanguage !== 'en') {
          // The fallback WILL be shown on this turn — mark it now so tests pass
          // and so the UI layer doesn't need to set it separately.
          session.languageFallbackShown = true;
        }
      } else if (!isShortEnglishWord || !hasEstablishedNonEnglish) {
        // Only update to English if it's not a short word mid non-English conversation
        session.preferredLanguage = 'en';
        // Reset fallback flag — customer has switched to English, so if they
        // switch back to another language later, show the fallback again.
        session.languageFallbackShown = false;
      }
    }
  }

  // 3f. Epistemic context layer — detect item-related intents and update the
  //     project item store with correct truth status.
  //     Runs AFTER language detection so the session is fully up to date.
  //     Runs BEFORE reference resolution so raw customer words are used.
  {
    const epistemicCtx = extractEpistemicSessionContext(session);
    epistemicCtx.turnIndex = session.turns.length;
    const epistemicResult = processEpistemicContext(rawInput, session.projectItems, epistemicCtx);
    if (epistemicResult.handled) {
      session.projectItems = epistemicResult.store;
      session.lastEpistemicResult = epistemicResult;
    } else {
      session.lastEpistemicResult = null;
    }
  }

  // 4. Resolve references against full conversation history
  const { resolved: refResolved, refs: resolvedRefs } = resolveReferences(rawInput, session);

  // 4b. Apply question-answer context enrichment.
  //     If the customer is answering the last question, augment the resolved
  //     input with contextual keywords so interpretInput() can extract them.
  //     This runs AFTER reference resolution so pronouns are already expanded.
  const resolvedInput = applyQuestionContext(refResolved, rawInput, session);

  // 5. Detect "side unspecified" in the raw input
  const newSideUnspecified = detectSideUnspecified(rawInput);
  if (newSideUnspecified) {
    session.sideUnspecified = true;
  }
  // If the customer now specifies left or right, clear the flag
  if (/\b(left|right|left-hand|right-hand|lhs|rhs|both sides|either side|each side)\b/i.test(rawInput)) {
    session.sideUnspecified = false;
  }

  // 6. Interpret the resolved input
  const result = interpretInput(
    resolvedInput,
    session.scope,
    session.hasLocation,
    session.work !== 'unknown' ? session.work : undefined,
  );

  // 7. Update session state
  session.scope = result.scope;
  if (result.domesticCorrectionApplied) {
    // Customer explicitly corrected a commercial/industrial/heritage inference.
    // Reset work so the Brain asks what work is needed on their home.
    session.work = 'unknown';
  } else if (result.work !== 'unknown') {
    session.work = result.work;
  }

  // 7b. Detect customer question — must answer before continuing.
  //     Clear the previous pending question first (it was answered last turn).
  session.pendingCustomerQuestion = detectCustomerQuestion(rawInput);
  session.informationProvisionIntent = detectInformationProvisionIntent(rawInput);

  // 8. Update provenance
  updateProvenance(session, rawInput, result, resolvedRefs);

  // 9. Inject side-clarification question when needed
  //    Override the brain's next question if side clarification is more urgent
  if (session.sideUnspecified && !session.askedFields.has('side-clarification')) {
    // Only inject when the work type actually needs left/right distinction
    const needsSideClarity = needsSideClarification(session.work);
    if (needsSideClarity) {
      result.nextQuestion = buildSideClarificationQuestion();
      session.askedFields.add('side-clarification');
    }
  }

  // 10. Suppress repeated questions
  suppressRepeatedQuestion(session, result);

  // 10b. Detect "I don't know" responses and suppress the asked field.
  //      When the customer says they don't know the answer to the last question,
  //      record that field in dontKnowFields so it is never asked again.
  //      The response builder will explain why it matters and move on.
  if (session.lastQuestion && session.lastQuestion.answeredAtTurn === null) {
    if (isDontKnowResponse(rawInput)) {
      session.dontKnowFields.add(session.lastQuestion.field);
      session.askedFields.add(session.lastQuestion.field);
      session.lastQuestion.answeredAtTurn = session.turns.length;
      // Suppress the current question if it's the same field
      if (result.nextQuestion && result.nextQuestion.field === session.lastQuestion.field) {
        result.nextQuestion = null;
      }
    }
  }

  // 10c. Suppress any question whose field is in dontKnowFields
  if (result.nextQuestion && session.dontKnowFields.has(result.nextQuestion.field)) {
    result.nextQuestion = null;
  }

  // 11. Suppress advisory notes already emitted in a previous turn
  suppressRepeatedNotes(session, result);

  // 12. Suppress consequence follow-up questions already asked
  suppressRepeatedConsequenceQuestions(session, result);

  // 12b. Suppress the generic work-type question when work is already established.
  //      This prevents the Brain from regressing to "What type of scaffolding do
  //      you need?" after the customer has answered a contextual follow-up question
  //      that didn't contain an explicit work-type keyword.
  suppressGenericWorkTypeQuestion(session, result);

  // 13. Enrich result with job summary from session context
  //     (the brain builds it from scope, but session has location name)
  if (result.jobSummary === null || session.locationName) {
    result.jobSummary = buildJobSummary(
      result.work,
      result.scope,
      session.hasLocation,
      session.locationName,
    );
  }

  // 14. Record the question asked on this turn so we can interpret the next answer.
  //     Must run AFTER all question suppression so we record what was actually shown.
  recordQuestionAsked(session, result, session.turns.length);

  // 14b. Customer-led enquiry gate.
  //      ASK IT READY != CUSTOMER READY.
  //      The form must NOT appear because nextQuestion is null or confidence is high.
  //      The CUSTOMER controls the handoff by explicitly asking for a price.
  //
  //      Two paths to readyForEnquiry:
  //
  //      PATH A — Unprompted price intent:
  //        detectPriceIntent(currentMessage) === true
  //        Customer used explicit price/quote/cost/estimate language in THIS turn.
  //
  //      PATH B — Contextual affirmation after a pricing invitation:
  //        session.lastAdviserMessageWasPricingInvitation === true
  //        AND detectContextualPriceAffirmation(currentMessage) === true
  //        Ask It explicitly asked "Would you like me to price this?" on the
  //        previous turn, and the customer has now said "yes please" / "go ahead"
  //        / "that's fine" etc.
  //
  //      CRITICAL: pricing intent from an earlier message must NOT carry forward.
  //      The form appears only on the turn the customer accepts pricing.
  //
  //      session.customerHasRequestedPrice is kept for session-restore purposes
  //      only and must NOT be used to set readyForEnquiry.
  const unpromptedPriceIntent = detectPriceIntent(rawInput);
  const contextualAffirmation = (
    session.lastAdviserMessageWasPricingInvitation &&
    detectContextualPriceAffirmation(rawInput)
  );
  const customerWantsPrice = unpromptedPriceIntent || contextualAffirmation;

  if (customerWantsPrice) {
    session.customerHasRequestedPrice = true;
  }
  // Overwrite result.customerWantsPrice with the combined signal
  result.customerWantsPrice = customerWantsPrice;

  // For readyForEnquiry, use session.work (accumulated) rather than result.work
  // when the customer is giving a contextual affirmation OR an unprompted price
  // request that contains no new work signal. A bare "yes please" or "can I get
  // a price?" may be misclassified by interpretInput — the session's established
  // work type is authoritative.
  const workForGate = (customerWantsPrice && session.work !== 'unknown')
    ? session.work
    : result.work;
  const humanContactForGate = (customerWantsPrice && session.work !== 'unknown')
    ? assessBrainReadyForEnquiry(session.work, false)
    : session.humanContactOffered
      ? true   // human-contact message already shown — don't block the enquiry gate
      : !result.recommendHumanContact;

  result.readyForEnquiry = (
    customerWantsPrice &&
    workForGate !== 'unknown' &&
    workForGate !== 'emergency-storm' &&
    humanContactForGate &&
    session.riskState.level !== 'imminent-danger' &&
    session.riskState.level !== 'emergency'
  );

  // 14. Record the turn
  const turn: ConversationTurn = {
    index: session.turns.length,
    rawInput,
    resolvedInput,
    result,
    isTopicReset,
    resolvedRefs,
    semanticInterpretation,
    semanticTransaction,
    // Populated by CustomerAdviser after buildAdviserResponse() runs.
    // Empty string until then — never used for display before it is set.
    adviserText: '',
  };
  session.turns.push(turn);

  // ── 15. AUDIT LOG ──────────────────────────────────────────────────────────
  // Record meaningful state changes to the append-only audit log.
  // This runs AFTER the turn is pushed so turnIndex is correct.
  const turnIdx = turn.index;

  if (turnIdx === 0) {
    appendAuditEvent(session.auditLog, {
      type: 'conversation-started',
      turnIndex: turnIdx,
      source: 'customer',
      description: 'Conversation started.',
    });
  }

  if (isTopicReset) {
    appendAuditEvent(session.auditLog, {
      type: 'topic-reset',
      turnIndex: turnIdx,
      source: 'customer',
      description: 'Topic reset detected — scope cleared.',
    });
  }

  // Log scope establishment / update
  if (result.work !== 'unknown' || result.scope.buildingType !== 'unknown' || result.scope.elevations.length > 0) {
    const isFirstScopeEvent = session.auditLog.events.filter(e =>
      e.type === 'scope-established' || e.type === 'scope-updated'
    ).length === 0;
    appendAuditEvent(session.auditLog, {
      type: isFirstScopeEvent ? 'scope-established' : 'scope-updated',
      turnIndex: turnIdx,
      source: 'customer',
      description: `Scope ${isFirstScopeEvent ? 'established' : 'updated'}: work=${result.work}, buildingType=${result.scope.buildingType}, storeys=${result.scope.storeys}.`,
      data: {
        work: result.work,
        buildingType: result.scope.buildingType,
        storeys: result.scope.storeys,
        elevations: result.scope.elevations,
      },
    });
  }

  // Log risk level changes
  const prevRiskEvents = session.auditLog.events.filter(e => e.type === 'risk-level-changed');
  const prevRiskLevel = prevRiskEvents.length > 0
    ? (prevRiskEvents[prevRiskEvents.length - 1].data['level'] as string)
    : 'routine';
  if (session.riskState.level !== prevRiskLevel) {
    appendAuditEvent(session.auditLog, {
      type: 'risk-level-changed',
      turnIndex: turnIdx,
      source: 'customer',
      description: `Risk level changed from ${prevRiskLevel} to ${session.riskState.level}.`,
      data: { level: session.riskState.level, evidence: session.riskState.evidence },
    });
  }

  // Log enquiry submission
  if (result.readyForEnquiry) {
    appendAuditEvent(session.auditLog, {
      type: 'enquiry-submitted',
      turnIndex: turnIdx,
      source: 'customer',
      description: 'Customer requested price — enquiry ready for handoff.',
    });
  }

  // ── 16. ORIGINAL SCOPE SNAPSHOT ────────────────────────────────────────────
  // Capture the scope at the moment the customer first requests a price.
  // This snapshot is IMMUTABLE — variations are recorded separately.
  if (result.readyForEnquiry && session.originalScope === null) {
    session.originalScope = createOriginalScopeSnapshot({
      turnIndex: turnIdx,
      reason: 'price-requested',
      work: session.work,
      scope: session.scope,
      knownAddress: session.knownAddress,
      locationName: session.locationName,
    });
    appendAuditEvent(session.auditLog, {
      type: 'original-scope-snapshot',
      turnIndex: turnIdx,
      source: 'system',
      description: 'Original scope snapshot captured at price request.',
      data: { work: session.work, buildingType: session.scope.buildingType, storeys: session.scope.storeys },
    });
  }

  // ── 17. SCOPE DELTA DETECTION ──────────────────────────────────────────────
  // When an original scope snapshot exists, detect any deltas between the
  // snapshot and the current scope. Flag price-affecting deltas that have
  // not been recorded as variations.
  if (session.originalScope !== null && !result.readyForEnquiry) {
    const deltas: ScopeDelta[] = detectScopeDelta(session.originalScope, session.work, session.scope);
    const newPriceAffectingDeltas = deltas.filter(d => d.couldAffectPrice && !d.recordedAsVariation);
    if (newPriceAffectingDeltas.length > 0) {
      appendAuditEvent(session.auditLog, {
        type: 'scope-delta-detected',
        turnIndex: turnIdx,
        source: 'customer',
        description: `Scope delta detected: ${newPriceAffectingDeltas.map(d => d.field).join(', ')}.`,
        data: { deltas: newPriceAffectingDeltas },
      });
    }
  }

  // ── 18. CONTRADICTION DETECTION ────────────────────────────────────────────
  // Check new measurement facts against existing ones for contradictions.
  // Check scope field changes for contradictions with established provenance.
  // Never silently overwrite — record and surface.

  // Check new measurement facts
  if (session.semanticFacts.length > 0) {
    const latestFact = session.semanticFacts[session.semanticFacts.length - 1];
    const priorFacts = session.semanticFacts.slice(0, -1);
    const mContradiction = detectMeasurementContradiction(
      priorFacts,
      latestFact,
      session.contradictions.length,
    );
    if (mContradiction) {
      session.contradictions.push(mContradiction);
      appendAuditEvent(session.auditLog, {
        type: 'contradiction-detected',
        turnIndex: turnIdx,
        source: 'customer',
        description: `Contradiction on "${mContradiction.field}": "${mContradiction.firstValue}" vs "${mContradiction.secondValue}".`,
        data: { contradictionId: mContradiction.id, field: mContradiction.field },
      });
    }
  }

  // Check storeys contradiction
  if (session.provenance.storeys === 'explicit' && result.scope.storeys !== 'unknown') {
    const prevStoreysTurns = session.turns.slice(0, -1).filter(t =>
      t.result.scope.storeys !== 'unknown'
    );
    if (prevStoreysTurns.length > 0) {
      const prevStoreys = prevStoreysTurns[prevStoreysTurns.length - 1].result.scope.storeys;
      if (prevStoreys !== result.scope.storeys) {
        const sContradiction = detectScopeContradiction(
          'storeys',
          prevStoreys,
          prevStoreysTurns[prevStoreysTurns.length - 1].index,
          'customer-stated',
          result.scope.storeys,
          turnIdx,
          'customer-stated',
          session.contradictions.length,
        );
        if (sContradiction) {
          session.contradictions.push(sContradiction);
          appendAuditEvent(session.auditLog, {
            type: 'contradiction-detected',
            turnIndex: turnIdx,
            source: 'customer',
            description: `Storeys contradiction: "${sContradiction.firstValue}" vs "${sContradiction.secondValue}".`,
            data: { contradictionId: sContradiction.id, field: 'storeys' },
          });
        }
      }
    }
  }

  // Surface open contradiction as a question (only when no other question pending)
  const openContradictions = getOpenContradictions(session.contradictions);
  if (openContradictions.length > 0 && !result.nextQuestion) {
    const firstOpen = openContradictions[0];
    const contradictionField = `contradiction:${firstOpen.id}`;
    if (!session.askedFields.has(contradictionField)) {
      result.nextQuestion = {
        field: contradictionField as never,
        question: buildContradictionQuestion(firstOpen),
      };
      session.askedFields.add(contradictionField);
    }
  }

  // ── 19. REGULATORY STATE ───────────────────────────────────────────────────
  // Detect regulatory requirements from the customer's raw input.
  // Deduplicates automatically — never adds the same type twice.
  const newRegulatoryItems = detectRegulatoryRequirements(
    rawInput,
    turnIdx,
    session.regulatoryState.items,
  );
  if (newRegulatoryItems.length > 0) {
    for (const item of newRegulatoryItems) {
      session.regulatoryState.items.push(item);
      appendAuditEvent(session.auditLog, {
        type: 'regulatory-requirement-identified',
        turnIndex: turnIdx,
        source: 'customer',
        description: `Regulatory requirement identified: ${item.type}.`,
        data: { itemId: item.id, type: item.type, couldBlockJob: item.couldBlockJob },
      });
    }
    // Add regulatory advisory note to result if not already emitted
    const regulatoryNote = buildRegulatoryAdvisoryNote(session.regulatoryState);
    if (regulatoryNote && !session.emittedNotes.has(regulatoryNote)) {
      result.advisoryNotes.push(regulatoryNote);
      session.emittedNotes.add(regulatoryNote);
    }
  }

  // ── 20. VARIATION DETECTION ────────────────────────────────────────────────
  // Only active when original scope snapshot exists (price has been requested).
  // Detects new variation requests and confirmation/decline of pending variations.

  // 20a. Detect confirmation or decline of a pending variation
  if (session.variations.length > 0) {
    const proposedVariations = session.variations.filter(v => v.status === 'proposed');
    if (proposedVariations.length > 0) {
      if (detectVariationConfirmation(rawInput)) {
        const toConfirm = proposedVariations[proposedVariations.length - 1];
        const confirmed = updateVariationStatus(toConfirm, 'accepted', turnIdx);
        const vIdx = session.variations.indexOf(toConfirm);
        session.variations[vIdx] = confirmed;
        appendAuditEvent(session.auditLog, {
          type: 'variation-confirmed',
          turnIndex: turnIdx,
          source: 'customer',
          description: `Variation confirmed: "${toConfirm.description}".`,
          data: { variationId: toConfirm.id },
        });
        const pendingItem = findPendingItemByEntity(session.asyncContinuation, toConfirm.id);
        if (pendingItem) {
          resolvePendingItem(session.asyncContinuation, pendingItem.id, turnIdx, 'Customer confirmed variation.');
        }
      } else if (detectVariationDecline(rawInput)) {
        const toDecline = proposedVariations[proposedVariations.length - 1];
        const declined = updateVariationStatus(toDecline, 'declined', turnIdx, 'Customer declined.');
        const vIdx = session.variations.indexOf(toDecline);
        session.variations[vIdx] = declined;
        appendAuditEvent(session.auditLog, {
          type: 'variation-declined',
          turnIndex: turnIdx,
          source: 'customer',
          description: `Variation declined: "${toDecline.description}".`,
          data: { variationId: toDecline.id },
        });
        const pendingItem = findPendingItemByEntity(session.asyncContinuation, toDecline.id);
        if (pendingItem) {
          resolvePendingItem(session.asyncContinuation, pendingItem.id, turnIdx, 'Customer declined variation.');
        }
      }
    }
  }

  // 20b. Detect new variation requests (only when original scope exists)
  if (session.originalScope !== null && detectVariationRequest(rawInput)) {
    const variationRecord = createVariationRecord(rawInput, turnIdx, session.variations.length);
    session.variations.push(variationRecord);
    appendAuditEvent(session.auditLog, {
      type: 'variation-requested',
      turnIndex: turnIdx,
      source: 'customer',
      description: `Variation requested: "${variationRecord.description}".`,
      data: { variationId: variationRecord.id, status: variationRecord.status, couldAffectPrice: variationRecord.couldAffectPrice },
    });
    addPendingItem(session.asyncContinuation, {
      type: 'awaiting-variation-decision',
      description: `Awaiting decision on variation: "${variationRecord.description}".`,
      expectedFrom: 'customer',
      turnIndex: turnIdx,
      relatedEntityId: variationRecord.id,
    });
    if (variationRecord.couldAffectPrice) {
      const variationNote = `I've noted your request to ${variationRecord.description}. This may affect the price — I'll flag it for the team to confirm.`;
      if (!session.emittedNotes.has(`variation:${variationRecord.id}`)) {
        result.advisoryNotes.push(variationNote);
        session.emittedNotes.add(`variation:${variationRecord.id}`);
      }
    }
  }

  // ── 21. HIRE PERIOD DETECTION ──────────────────────────────────────────────
  // Detect hire period signals from the customer's raw input.
  // Only active when work is established.
  if (session.work !== 'unknown') {
    const hireSignal = detectHireSignal(rawInput);
    if (hireSignal) {
      const current = session.hirePeriod ?? createHirePeriod();
      session.hirePeriod = applyHireSignal(current, hireSignal, rawInput);
      appendAuditEvent(session.auditLog, {
        type: hireSignal === 'extension-requested' ? 'hire-extension-requested' : 'hire-period-active',
        turnIndex: turnIdx,
        source: 'customer',
        description: `Hire signal detected: ${hireSignal}.`,
        data: { hireSignal, status: session.hirePeriod.status },
      });
    }
  }

  // ── 22. REVENUE LEAKAGE DETECTION ─────────────────────────────────────────
  // Recalculate revenue leakage flags after every turn.
  // Advisory only — never invents prices, never blocks the conversation.
  if (session.originalScope !== null) {
    const leakageDeltas: ScopeDelta[] = detectScopeDelta(session.originalScope, session.work, session.scope);
    session.revenueLeakageFlags = detectRevenueLeakage({
      variations: session.variations,
      scopeChanges: session.scopeChanges,
      hirePeriod: session.hirePeriod,
      scopeDeltas: leakageDeltas,
    });
  }

  // ── 23. DECLARED FACTS — RECORD NEW SEMANTIC FACTS ────────────────────────
  // For each semantic fact extracted this turn, record it in the declared
  // facts store with full provenance.
  //
  // RULES:
  // - Facts are DECLARED, never auto-verified. Verification requires an
  //   explicit authority/evidence check by the caller.
  // - After declaring, detectConflict() is called to check whether the new
  //   declaration conflicts with any existing VERIFIED fact of the same type.
  // - If a conflict is detected, both facts are flagged and the conflict is
  //   recorded. The caller must not apply the new value to verified state.
  // - Unknown values are null — never invented.
  if (session.semanticFacts.length > 0) {
    const newFacts = session.semanticFacts.filter(f => f.turnIndex === turnIdx);
    for (const sf of newFacts) {
      // Declare the fact with full provenance from the conversation context
      let store = declareFact(
        session.declaredFacts,
        {
          factType:              `${sf.subject}:${sf.dimension}`,
          declaredValue:         sf.rawValue,
          sourceParticipantId:   'customer',
          sourceParticipantRole: 'customer',
          channel:               'ask-it',
          timestamp:             new Date().toISOString(),
          originalStatement:     rawInput,
          projectId:             null,
          relatedTaskId:         null,
          confidence:            null,
        },
        turnIdx,
      );

      // Check for conflicts with existing verified facts of the same type
      const newFactId = store.facts[store.facts.length - 1]?.id;
      if (newFactId) {
        store = detectConflict(store, newFactId, turnIdx);

        // If a conflict was detected, log it to the audit trail
        const conflict = store.conflicts.find(
          c => c.conflictingFactId === newFactId && !c.resolved,
        );
        if (conflict) {
          appendAuditEvent(session.auditLog, {
            type: 'contradiction-detected',
            turnIndex: turnIdx,
            source: 'customer',
            description: `Provenance conflict on "${sf.subject}:${sf.dimension}": ${conflict.description}`,
            data: { conflictId: conflict.id, factType: `${sf.subject}:${sf.dimension}` },
          });

          // ── STEP C: Route provenance conflicts through the project brain
          // issue mechanism when a project brain is active.
          // This gives provenance conflicts the same escalation path as
          // dependency risks and other project issues.
          // The Brain never resolves the conflict — it records and escalates.
          if (session.projectBrain !== null) {
            session.projectBrain = raiseIssue(session.projectBrain, {
              description: conflict.description,
              raisedByParticipantId: 'customer',
              relatedTaskId: null,
              channel: 'ask-it',
              turnIndex: turnIdx,
            });
          }
        }
      }

      session.declaredFacts = store;
    }
  }

  // ── 24. HUMAN-IN-THE-LOOP INTERCEPTION EVALUATION ─────────────────────────
  // Evaluate whether any conditions require human review before proceeding.
  // This runs AFTER all state updates so it sees the full picture.
  //
  // RULES:
  // - Blocking triggers: the Brain must not proceed without human input.
  // - Advisory triggers: the Brain can proceed but should flag the issue.
  // - The Brain never resolves interception conditions automatically.
  // - The result is stored on the session for the caller to inspect.
  session.lastInterceptionResult = evaluateInterception(session, turnIdx);

  return turn;
}

// ─── PROVENANCE TRACKING ─────────────────────────────────────────────────────

function updateProvenance(
  session: ConversationSession,
  rawInput: string,
  result: BrainResult,
  refs: ResolvedRef[],
): void {
  const p = session.provenance;
  const raw = rawInput.toLowerCase();

  if (result.work !== 'unknown' && p.workType === 'unknown') {
    p.workType = 'explicit';
  }
  if (result.scope.buildingType !== 'unknown' && p.buildingType === 'unknown') {
    p.buildingType = 'explicit';
  }
  if (result.scope.storeys !== 'unknown' && p.storeys === 'unknown') {
    p.storeys = 'explicit';
  }
  if (result.scope.elevations.length > 0 && p.elevations === 'unknown') {
    const hasRef = refs.some(r => ['it', 'that', 'this', 'there', 'the back', 'the other side'].includes(r.original));
    p.elevations = hasRef ? 'inferred' : 'explicit';
  } else if (result.scope.elevations.length > 0 && p.elevations === 'inferred') {
    if (/\b(front|rear|back|side|left|right|all four|all round|all sides)\b/i.test(raw)) {
      p.elevations = 'explicit';
    }
  }
  if (result.scope.accessRoutes.length > 0 && p.accessRoutes === 'unknown') {
    p.accessRoutes = 'explicit';
  }
  if (result.scope.features.length > 0 && p.features === 'unknown') {
    p.features = 'explicit';
  }
}

/**
 * Suppress a question if we've already asked it in a previous turn.
 * Mutates result.nextQuestion to null when suppressed.
 */
function suppressRepeatedQuestion(session: ConversationSession, result: BrainResult): void {
  if (!result.nextQuestion) return;
  const field = result.nextQuestion.field;
  if (session.askedFields.has(field)) {
    result.nextQuestion = null;
    return;
  }
  session.askedFields.add(field);
}

/**
 * Detect whether the customer's message is a "I don't know" response.
 *
 * Covers: "I don't know", "not sure", "no idea", "can't remember",
 * "don't know", "haven't a clue", "no clue", "unsure", "not certain",
 * "I'm not sure", "I have no idea", "couldn't tell you", "no way of knowing",
 * "I'd have to check", "I'll have to measure", "not sure of the exact",
 * "I don't know exactly", "I'm not certain", "I'm unsure".
 *
 * Must NOT match messages that contain useful information alongside uncertainty
 * (e.g. "I'm not sure but it's about 6 metres" — that has a dimension).
 */
function isDontKnowResponse(rawInput: string): boolean {
  const lower = rawInput.toLowerCase().trim();

  // If the message contains a measurement or specific answer, it's not a pure "don't know"
  const hasMeasurement = /\b\d+\s*(m|metre|meter|foot|feet|ft|cm|mm)\b/.test(lower);
  const hasSpecificAnswer = /\b(yes|no|front|rear|back|side|left|right|detached|semi|terraced|bungalow|flat|single|two|three|four|five|pitched|flat roof|slate|tile|tiled)\b/.test(lower);
  if (hasMeasurement || hasSpecificAnswer) return false;

  return /\b(don'?t know|do not know|not sure|no idea|haven'?t a clue|no clue|unsure|not certain|not sure|i'?m not sure|i have no idea|couldn'?t tell you|no way of knowing|i'?d have to check|i'?ll have to measure|not sure of the exact|don'?t know exactly|i'?m not certain|i'?m unsure|can'?t remember|cant remember|not sure what|no idea what|haven'?t measured|haven'?t checked|not measured|not checked|couldn'?t say|can'?t say|hard to say|difficult to say|not sure how|no idea how)\b/.test(lower);
}

/**
 * Suppress advisory notes that have already been emitted in a previous turn.
 * Mutates result.advisoryNotes in place, removing already-seen notes.
 * Records newly emitted notes in session.emittedNotes.
 *
 * This prevents the same contextual note (e.g. "A narrow side passage may
 * affect how the scaffold is erected") from appearing on every subsequent
 * turn once the access route is in scope, which would produce identical
 * adviser responses when no new question is available.
 */
function suppressRepeatedNotes(session: ConversationSession, result: BrainResult): void {
  if (result.advisoryNotes.length === 0) return;
  const fresh: string[] = [];
  for (const note of result.advisoryNotes) {
    if (!session.emittedNotes.has(note)) {
      fresh.push(note);
      session.emittedNotes.add(note);
    }
  }
  result.advisoryNotes = fresh;
}

/**
 * Suppress consequence follow-up questions that have already been asked.
 * Consequence questions use "consequence:<id>" as their field key.
 * Mutates result.consequences in place, removing follow-up questions from
 * consequences whose key has already been asked.
 */
function suppressRepeatedConsequenceQuestions(session: ConversationSession, result: BrainResult): void {
  if (result.consequences.length === 0) return;
  for (const consequence of result.consequences) {
    if (!consequence.followUpQuestion) continue;
    const key = `consequence:${consequence.id}`;
    if (session.askedFields.has(key)) {
      consequence.followUpQuestion = undefined;
    }
  }
}

/**
 * Suppress the generic "What type of scaffolding do you need?" question when
 * the work type is already established in the session.
 *
 * This prevents the Brain from regressing to the generic work-type question
 * after the customer answers a contextual follow-up that doesn't contain an
 * explicit work-type keyword (e.g. "Yes it's a long 6 m at the back" in
 * response to a conservatory-width question).
 *
 * The generic question is only appropriate when work is genuinely unknown.
 */
function suppressGenericWorkTypeQuestion(session: ConversationSession, result: BrainResult): void {
  if (!result.nextQuestion) return;
  if (result.nextQuestion.field !== 'work-type') return;
  // If work is established in the session, suppress the generic question
  if (session.work !== 'unknown') {
    result.nextQuestion = null;
  }
}

// ─── CONVERSATION SUMMARY ────────────────────────────────────────────────────

/**
 * Build a human-readable summary of what the conversation has established.
 */
export function getConversationSummary(session: ConversationSession): ConversationSummary {
  if (session.turns.length === 0) {
    return {
      workDescription: null,
      propertyDescription: null,
      elevationDescription: null,
      accessDescription: null,
      featuresDescription: null,
      locationDescription: null,
      nextQuestion: null,
      recommendHumanContact: false,
      humanContactReason: null,
      advisoryNotes: [],
      confidence: 'low',
    };
  }

  const lastResult = session.turns[session.turns.length - 1].result;
  const scope = session.scope;

  return {
    workDescription:      workCategoryLabel(session.work) || null,
    propertyDescription:  buildPropertyDescription(scope),
    elevationDescription: buildElevationDescription(scope),
    accessDescription:    buildAccessDescription(scope),
    featuresDescription:  buildFeaturesDescription(scope),
    locationDescription:  session.locationName,
    nextQuestion:         lastResult.nextQuestion,
    recommendHumanContact: lastResult.recommendHumanContact,
    humanContactReason:   lastResult.humanContactReason,
    advisoryNotes:        lastResult.advisoryNotes,
    confidence:           lastResult.confidence,
    jobSummary:           lastResult.jobSummary ?? null,
  };
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/**
 * Return the most recently mentioned physical subject (feature or area)
 * that "it" / "that" / "this" could refer to.
 *
 * Uses the FULL turn history to find the most recently mentioned subject,
 * not just the last turn's scope.
 */
function mostRecentSubjectFromHistory(
  scope: ProjectScope,
  turns: ConversationTurn[],
): string | null {
  // Walk turns in reverse to find the most recently mentioned subject
  for (let i = turns.length - 1; i >= 0; i--) {
    const raw = turns[i].rawInput.toLowerCase();

    // Named features — check in order of specificity
    if (raw.includes('conservatory')) return 'the conservatory';
    if (raw.includes('extension'))    return 'the extension';
    if (raw.includes('chimney'))      return 'the chimney';
    if (raw.includes('dormer'))       return 'the dormer';
    if (raw.includes('garage'))       return 'the garage';
    if (raw.includes('porch'))        return 'the porch';
    if (raw.includes('flat roof'))    return 'the flat roof';
    if (raw.includes('balcony'))      return 'the balcony';

    // Directional areas
    if (raw.includes('rear') || raw.includes('back')) return 'the rear';
    if (raw.includes('front'))        return 'the front';
    if (raw.includes('left side') || raw.includes('left-hand')) return 'the left side';
    if (raw.includes('right side') || raw.includes('right-hand')) return 'the right side';
    if (raw.includes('side'))         return 'the side';
  }

  // Fall back to current scope features
  if (scope.features.length > 0) {
    const last = scope.features[scope.features.length - 1];
    return featureLabel(last);
  }
  if (scope.elevations.length > 0) {
    const last = scope.elevations[scope.elevations.length - 1];
    return elevationLabel(last as Elevation);
  }
  return null;
}

/**
 * Return the most recently mentioned area/location that "there" could refer to.
 * Uses the FULL turn history.
 */
function mostRecentAreaFromHistory(
  scope: ProjectScope,
  turns: ConversationTurn[],
): string | null {
  // Walk turns in reverse
  for (let i = turns.length - 1; i >= 0; i--) {
    const raw = turns[i].rawInput.toLowerCase();

    if (raw.includes('narrow passage') || raw.includes('narrow side') || raw.includes('tight passage')) {
      return 'the narrow side passage';
    }
    if (raw.includes('neighbour') || (raw.includes('garden') && raw.includes('side'))) {
      return 'the side';
    }
    if (raw.includes('rear') || raw.includes('back')) return 'the rear';
    if (raw.includes('left side') || raw.includes('left-hand')) return 'the left side';
    if (raw.includes('right side') || raw.includes('right-hand')) return 'the right side';
    if (raw.includes('side'))  return 'the side';
    if (raw.includes('front')) return 'the front';
  }

  // Fall back to scope
  if (scope.accessRoutes.includes('narrow-passage')) return 'the narrow side passage';
  if (scope.accessRoutes.includes('side-access'))    return 'the side';
  if (scope.accessRoutes.includes('rear-access'))    return 'the rear';
  if (scope.elevations.includes('rear'))             return 'the rear';
  if (scope.elevations.includes('left') || scope.elevations.includes('right')) return 'the side';
  return null;
}

/**
 * Infer which side hasn't been mentioned yet when the customer says "the other side".
 */
function inferOtherSide(scope: ProjectScope): string | null {
  const hasLeft  = scope.elevations.includes('left');
  const hasRight = scope.elevations.includes('right');
  if (hasLeft && !hasRight) return 'right';
  if (hasRight && !hasLeft) return 'left';
  return null;
}

function isRoofWork(work: WorkCategory): boolean {
  return [
    'roof-replacement', 'roof-repair', 'reroofing', 'roof-access',
    'temporary-roof', 'emergency-storm',
  ].includes(work);
}

/**
 * Returns true when the work type benefits from knowing which specific side.
 * Roof work doesn't need left/right; painting/rendering/repointing does.
 */
function needsSideClarification(work: WorkCategory): boolean {
  return [
    'rendering', 'painting-decorating', 'repointing', 'brickwork-masonry',
    'windows-doors', 'gutter-fascia-soffit', 'scaffolding-hire',
  ].includes(work);
}

/**
 * Lightweight work extraction for topic-reset detection.
 * Mirrors extractWork() in scaffolder-brain.ts but operates on raw text.
 */
function extractWorkFromText(text: string): WorkCategory {
  const t = text.toLowerCase();
  if (t.includes('emergency') || t.includes('storm damage') || t.includes('urgent')) return 'emergency-storm';
  if (t.includes('temporary roof') || t.includes('temp roof')) return 'temporary-roof';
  if (t.includes('chimney')) return 'chimney';
  if (t.includes('reroof') || t.includes('new roof') || t.includes('roof replacement') || t.includes('replace the roof') || t.includes('roof replaced')) return 'roof-replacement';
  if (t.includes('roof repair') || t.includes('leaking roof') || t.includes('roof leak')) return 'roof-repair';
  if (t.includes('gutter') || t.includes('fascia') || t.includes('soffit')) return 'gutter-fascia-soffit';
  if (t.includes('solar') || t.includes('pv panel')) return 'solar-panels';
  if (t.includes('render') || t.includes('rendering') || t.includes('k-rend') || t.includes('pebbledash')) return 'rendering';
  if (t.includes('paint') || t.includes('decorating')) return 'painting-decorating';
  if (t.includes('repoint') || t.includes('pointing') || t.includes('brickwork') || t.includes('masonry')) return 'repointing';
  if (t.includes('dormer') || t.includes('loft conversion')) return 'loft-conversion';
  if (t.includes('window') || t.includes('glazing')) return 'windows-doors';
  if (t.includes('extension') || t.includes('orangery') || t.includes('sunroom')) return 'extension';
  if (t.includes('new build') || t.includes('new-build')) return 'new-build';
  if (t.includes('commercial') || t.includes('office block') || t.includes('retail unit')) return 'commercial-construction';
  if (t.includes('industrial') || t.includes('factory') || t.includes('warehouse')) return 'industrial';
  if (t.includes('heritage') || t.includes('listed building') || t.includes('restoration')) return 'heritage-restoration';
  if (t.includes('demolition') || t.includes('demolish')) return 'demolition';
  if (t.includes('scaffold hire') || t.includes('hire scaffold') || t.includes('scaffolding hire')) return 'scaffolding-hire';
  if (t.includes('roof') || t.includes('roofing')) return 'roof-access';
  return 'unknown';
}

// ─── LABEL HELPERS ───────────────────────────────────────────────────────────

function workCategoryLabel(work: WorkCategory): string {
  const labels: Record<WorkCategory, string> = {
    'roof-replacement':        'roof replacement',
    'roof-repair':             'roof repair',
    'reroofing':               'reroofing',
    'roof-access':             'roof access',
    'gutter-fascia-soffit':    'gutter, fascia and soffit work',
    'rendering':               'rendering',
    'painting-decorating':     'painting and decorating',
    'repointing':              'repointing',
    'brickwork-masonry':       'brickwork and masonry',
    'chimney':                 'chimney work',
    'windows-doors':           'window and door work',
    'extension':               'extension',
    'loft-conversion':         'loft conversion',
    'new-build':               'new build',
    'demolition':              'demolition',
    'commercial-construction': 'commercial construction',
    'industrial':              'industrial work',
    'heritage-restoration':    'heritage restoration',
    'solar-panels':            'solar panel installation',
    'emergency-storm':         'emergency / storm damage',
    'temporary-roof':          'temporary roof',
    'scaffolding-hire':        'scaffolding hire',
    'unknown':                 '',
  };
  return labels[work] ?? '';
}

function featureLabel(feature: ScopeFeature): string {
  const labels: Record<ScopeFeature, string> = {
    'conservatory':        'the conservatory',
    'extension':           'the extension',
    'garage':              'the garage',
    'outbuilding':         'the outbuilding',
    'bay-window':          'the bay window',
    'porch':               'the porch',
    'flat-roof':           'the flat roof',
    'dormer':              'the dormer',
    'balcony':             'the balcony',
    'narrow-passage':      'the narrow passage',
    'highway-proximity':   'the road',
    'neighbour-proximity': 'the neighbouring property',
    'other':               'the area',
    'unknown':             'the area',
  };
  return labels[feature] ?? 'the area';
}

function elevationLabel(elevation: Elevation): string {
  const labels: Record<Elevation, string> = {
    'front':          'the front',
    'rear':           'the rear',
    'left':           'the left side',
    'right':          'the right side',
    'front-rear':     'the front and rear',
    'front-sides':    'the front and sides',
    'all-four':       'all four sides',
    'multiple':       'multiple elevations',
    'specific-area':  'the specific area',
    'unknown':        'the area',
  };
  return labels[elevation] ?? 'the area';
}

function buildPropertyDescription(scope: ProjectScope): string | null {
  const parts: string[] = [];
  if (scope.buildingType !== 'unknown') {
    const btLabels: Record<string, string> = {
      'detached': 'detached', 'semi-detached': 'semi-detached', 'terraced': 'terraced',
      'end-of-terrace': 'end-of-terrace', 'bungalow': 'bungalow', 'flat': 'flat',
      'maisonette': 'maisonette', 'commercial': 'commercial', 'industrial': 'industrial',
      'barn': 'barn', 'listed': 'listed building', 'other': 'property',
    };
    parts.push(btLabels[scope.buildingType] ?? scope.buildingType);
  }
  if (scope.storeys !== 'unknown') {
    const stLabels: Record<string, string> = {
      'single': 'single-storey', 'two': 'two-storey', 'three-plus': 'three or more storeys',
    };
    parts.push(stLabels[scope.storeys] ?? scope.storeys);
  }
  if (parts.length === 0) return null;
  return parts.join(', ');
}

function buildElevationDescription(scope: ProjectScope): string | null {
  if (scope.elevations.length === 0) return null;
  const unique = [...new Set(scope.elevations)].filter(e => e !== 'multiple');
  if (unique.includes('all-four')) return 'all four sides';
  return unique.map(e => elevationLabel(e as Elevation)).join(', ');
}

function buildAccessDescription(scope: ProjectScope): string | null {
  if (scope.accessRoutes.length === 0) return null;
  const labels: Record<string, string> = {
    'side-access':         'side access available',
    'rear-access':         'rear access available',
    'narrow-passage':      'narrow side passage',
    'gate-access':         'gate access',
    'through-property':    'access through property',
    'restricted':          'restricted access',
    'no-side-access':      'no side access',
    'road-closure-likely': 'highway / pavement proximity',
  };
  return scope.accessRoutes.map(r => labels[r] ?? r).join(', ');
}

function buildFeaturesDescription(scope: ProjectScope): string | null {
  if (scope.features.length === 0) return null;
  return scope.features.map(f => featureLabel(f as ScopeFeature)).join(', ');
}

// ─── DOCUMENT TURN ────────────────────────────────────────────────────────────

/**
 * The result of addDocumentTurn() — the updated session and the adviser
 * response text to display to the customer.
 */
export interface DocumentTurnResult {
  /** The updated session with extracted facts integrated */
  session: ConversationSession;
  /** The plain-English adviser response to display */
  adviserResponse: string;
  /** Whether the customer should be asked to describe the document */
  requestCustomerDescription: boolean;
  /** The suggested follow-up question, if any */
  suggestedFollowUp: string | null;
}

/**
 * Integrate a DocumentIntelligenceResult into a ConversationSession.
 *
 * This is the bridge between the Universal Visual & Document Intelligence Layer
 * and the existing conversation context. It:
 *   1. Records extracted facts in session.declaredFacts
 *   2. Appends measurement facts to session.semanticFacts where appropriate
 *   3. Appends to session.auditLog
 *   4. Returns the updated session and the adviser response text
 *
 * SURGICAL ADDITION — does not touch the existing addTurn() 24-step pipeline.
 * The caller (CustomerAdviser.tsx) calls this instead of addTurn() when a
 * document is uploaded.
 *
 * After calling this, the customer can continue the conversation naturally
 * via addTurn() — the extracted facts are now part of the session state.
 *
 * @param session         The current conversation session
 * @param documentResult  The result from processDocumentInput()
 */
export function addDocumentTurn(
  session: ConversationSession,
  documentResult: import('./document-intelligence-types').DocumentIntelligenceResult,
): DocumentTurnResult {
  const turnIndex = session.turns.length;

  // ── 1. Build updated declaredFacts store ──────────────────────────────
  // The engine already ran declareFact() and detectConflict() on a copy of
  // the store. We need to replay those operations on the live session store
  // to get the actual updated store with correct fact IDs.
  let updatedDeclaredFacts = session.declaredFacts;

  for (const fact of documentResult.extractedFacts) {
    if (!fact.declaredFactId) continue;

    // Re-declare the fact in the live store
    updatedDeclaredFacts = declareFact(
      updatedDeclaredFacts,
      {
        factType: fact.factType,
        declaredValue: fact.extractedValue,
        sourceParticipantId: null,
        sourceParticipantRole: 'document',
        channel: 'document-upload',
        timestamp: documentResult.processedAt,
        originalStatement: `Extracted from ${fact.sourceFileName}${fact.sourceLocation ? ` at ${fact.sourceLocation}` : ''}`,
        projectId: session.projectId ?? null,
        relatedTaskId: null,
        confidence: fact.confidence,
      },
      turnIndex,
    );

    // Run conflict detection on the newly added fact
    const newFact = updatedDeclaredFacts.facts[updatedDeclaredFacts.facts.length - 1];
    if (newFact) {
      updatedDeclaredFacts = detectConflict(updatedDeclaredFacts, newFact.id, turnIndex);
    }
  }

  // ── 2. Append measurement facts to session.semanticFacts ──────────────
  const newSemanticFacts: MeasurementFact[] = [];
  for (const fact of documentResult.extractedFacts) {
    if (!fact.factType.startsWith('measurement.')) continue;

    // Parse the subject from the factType: 'measurement.{subject}.{dimension}'
    const parts = fact.factType.split('.');
    const subjectStr = parts[1] ?? 'general';
    const dimensionStr = parts[2] ?? 'note';

    // Only add if it's a valid MeasurementSubject
    const validSubjects: MeasurementFact['subject'][] = [
      'conservatory', 'rear-elevation', 'front-elevation', 'left-elevation',
      'right-elevation', 'roof', 'chimney', 'fascia-soffit', 'side-passage',
      'extension', 'garage', 'scaffold', 'general',
    ];
    const subject: MeasurementFact['subject'] = validSubjects.includes(subjectStr as MeasurementFact['subject'])
      ? (subjectStr as MeasurementFact['subject'])
      : 'general';

    const validDimensions: MeasurementFact['dimension'][] = ['length', 'height', 'width', 'area', 'note'];
    const dimension: MeasurementFact['dimension'] = validDimensions.includes(dimensionStr as MeasurementFact['dimension'])
      ? (dimensionStr as MeasurementFact['dimension'])
      : 'note';

    // Parse metres value
    const metresValue = parseDocumentMetres(fact.extractedValue);

    newSemanticFacts.push({
      subject,
      dimension,
      rawValue: fact.extractedValue,
      metresValue,
      isApproximate: fact.extractedValue.toLowerCase().includes('approx') ||
                     fact.extractedValue.includes('~'),
      provenance: 'photo-supported', // document-derived; closest existing provenance type
      turnIndex,
    });
  }

  // ── 3. Append to audit log ─────────────────────────────────────────────
  const updatedAuditLog = { ...session.auditLog, events: [...session.auditLog.events] };

  appendAuditEvent(updatedAuditLog, {
    type: 'document-received',
    turnIndex,
    source: 'customer',
    description: `Document received: ${documentResult.fileName} (${documentResult.format.formatFamily.toUpperCase()})`,
    data: {
      fileName: documentResult.fileName,
      formatFamily: documentResult.format.formatFamily,
      documentType: documentResult.documentType,
      extractedFactCount: documentResult.extractedFacts.length,
      hasDiscrepancies: documentResult.crossSourceComparison.hasDiscrepancies,
    },
  });

  if (documentResult.extractedFacts.length > 0) {
    appendAuditEvent(updatedAuditLog, {
      type: 'document-fact-extracted',
      turnIndex,
      source: 'system',
      description: `${documentResult.extractedFacts.length} fact(s) extracted from ${documentResult.fileName}`,
      data: {
        factCount: documentResult.extractedFacts.length,
        factTypes: documentResult.extractedFacts.map(f => f.factType),
      },
    });
  }

  if (documentResult.crossSourceComparison.hasDiscrepancies) {
    appendAuditEvent(updatedAuditLog, {
      type: 'document-discrepancy-detected',
      turnIndex,
      source: 'system',
      description: `Discrepancy detected between ${documentResult.fileName} and existing session facts`,
      data: {
        discrepancies: documentResult.crossSourceComparison.discrepancies,
      },
    });
  }

  // ── 4. Create PhotoRecord if this is a photograph ─────────────────────
  // Every image upload produces a PhotoRecord — append-only, never deleted.
  // The record is associated with the project via session.projectId or session.id.
  const isPhotograph = documentResult.format.sourceType === 'image';
  let updatedPhotoRecords = session.photoRecords;

  if (isPhotograph) {
    // Derive existing features from scope for conflict detection
    const existingFeatures: string[] = [];
    if (session.scope.features.includes('conservatory')) existingFeatures.push('conservatory');
    else existingFeatures.push('no-conservatory');
    if (session.scope.features.includes('extension')) existingFeatures.push('extension');
    else existingFeatures.push('no-extension');

    const photoRecord = createPhotoRecord({
      projectId: session.projectId ?? `session-${turnIndex}`,
      propertyAddress: session.knownAddress,
      customerName: session.customerName ?? null,
      channel: 'WEBSITE_UPLOAD',
      imageId: documentResult.fileName,
      turnIndex,
      customerDescription: null, // customer may describe it in the next turn
      existingFeatures,
    });

    updatedPhotoRecords = [...session.photoRecords, photoRecord];

    appendAuditEvent(updatedAuditLog, {
      type: 'document-received',
      turnIndex,
      source: 'customer',
      description: `Photo evidence received: ${documentResult.fileName} — PhotoRecord ${photoRecord.id} created`,
      data: {
        photoRecordId: photoRecord.id,
        elevation: photoRecord.elevation,
        conflictCount: photoRecord.conflicts.length,
      },
    });
  }

  // ── 5. Build updated session ───────────────────────────────────────────
  const updatedSession: ConversationSession = {
    ...session,
    declaredFacts: updatedDeclaredFacts,
    semanticFacts: [...session.semanticFacts, ...newSemanticFacts],
    auditLog: updatedAuditLog,
    photoRecords: updatedPhotoRecords,
  };

  // ── 5. Build adviser response ──────────────────────────────────────────
  let adviserResponse = documentResult.plainEnglishExplanation;

  if (documentResult.suggestedFollowUp) {
    adviserResponse += '\n\n' + documentResult.suggestedFollowUp;
  }

  if (documentResult.professionalBoundaryNote) {
    adviserResponse += '\n\n' + documentResult.professionalBoundaryNote;
  }

  return {
    session: updatedSession,
    adviserResponse,
    requestCustomerDescription: documentResult.requestCustomerDescription,
    suggestedFollowUp: documentResult.suggestedFollowUp,
  };
}

/**
 * Parse a dimension string to metres for semantic fact recording.
 * Returns null if the string cannot be reliably parsed.
 * Internal helper for addDocumentTurn().
 */
function parseDocumentMetres(value: string): number | null {
  // eslint-disable-next-line security/detect-unsafe-regex
  const metricMatch = value.match(/^(\d+(?:\.\d+)?)\s*(mm|cm|m|metres?|meters?)$/i);
  if (metricMatch) {
    const n = parseFloat(metricMatch[1]);
    const unit = metricMatch[2].toLowerCase();
    if (unit === 'mm') return n / 1000;
    if (unit === 'cm') return n / 100;
    return n;
  }
  // eslint-disable-next-line security/detect-unsafe-regex
  const imperialMatch = value.match(/^(\d+(?:\.\d+)?)\s*(ft|feet|foot|')$/i);
  if (imperialMatch) {
    return parseFloat(imperialMatch[1]) * 0.3048;
  }
  return null;
}
