/**
 * Unified Semantic Interpretation Pass
 *
 * A single, deterministic pass over a raw customer message that produces a
 * structured SemanticInterpretation before any downstream processing runs.
 *
 * PURPOSE:
 *   The existing pipeline runs many independent detectors (work type, building
 *   type, storeys, elevations, risk, language, price intent, …) each reading
 *   the raw input independently. This layer runs FIRST and produces a single
 *   authoritative interpretation that all downstream steps can read from,
 *   eliminating redundant regex passes and providing a single source of truth
 *   for what the customer said on this turn.
 *
 * PRINCIPLES:
 *   - Pure function: (rawInput, sessionContext) → SemanticInterpretation
 *   - No side effects. No mutation. No external dependencies.
 *   - Never invents information the customer has not stated.
 *   - Unknown values are null or 'unknown' — never guessed.
 *   - All entity extraction is additive — only what this message contains.
 *   - Confidence is per-entity, not a single global score.
 *
 * DISCOURSE ROLES:
 *   new-info       — customer is providing new project information
 *   answer         — customer is answering the last question asked
 *   correction     — customer is correcting a previously stated fact
 *   price-request  — customer is explicitly asking for a price/quote
 *   contact-request — customer wants to speak to someone / get a number
 *   off-topic      — message does not relate to a scaffolding enquiry
 *   ambiguous      — role cannot be determined from this message alone
 *
 * ENTITY CONFIDENCE:
 *   'high'   — unambiguous, explicit statement
 *   'medium' — inferred from context or partial match
 *   'low'    — weak signal, may need clarification
 */

import type {
  WorkCategory,
} from './scaffolder-brain';

import type {
  BuildingType,
  Storeys,
  Elevation,
  AccessRoute,
  ScopeFeature,
  RoofType,
  Timescale,
  OccupiedStatus,
} from './types';

import type { ConversationSession } from './conversation-context';

// ─── DISCOURSE ROLE ───────────────────────────────────────────────────────────

export type DiscourseRole =
  | 'new-info'        // customer providing new project information
  | 'answer'          // customer answering the last question asked
  | 'correction'      // customer correcting a previously stated fact
  | 'price-request'   // customer explicitly asking for price/quote
  | 'contact-request' // customer wants to speak to someone / get a number
  | 'off-topic'       // message does not relate to scaffolding
  | 'ambiguous';      // role cannot be determined from this message alone

// ─── ENTITY CONFIDENCE ───────────────────────────────────────────────────────

export type EntityConfidence = 'high' | 'medium' | 'low';

// ─── EXTRACTED ENTITIES ──────────────────────────────────────────────────────

/**
 * A single extracted entity with its confidence level and the raw phrase
 * that triggered the extraction.
 */
export interface ExtractedEntity<T> {
  value: T;
  confidence: EntityConfidence;
  /** The raw phrase from the customer's message that produced this entity */
  sourcePhrase: string;
}

/**
 * A measurement extracted from the customer's message.
 * Attached to a specific subject — never cross-contaminated.
 */
export interface ExtractedMeasurement {
  /** What the measurement is about */
  subject: string;
  /** The dimension being described */
  dimension: 'length' | 'height' | 'width' | 'area' | 'note';
  /** Raw value as stated by the customer */
  rawValue: string;
  /** Numeric value in metres if parseable, null otherwise */
  metresValue: number | null;
  /** Whether the customer used approximate language */
  isApproximate: boolean;
  /** The raw phrase that triggered this extraction */
  sourcePhrase: string;
}

/**
 * An address fragment extracted from the customer's message.
 */
export interface ExtractedAddress {
  /** The raw address string as stated by the customer */
  rawAddress: string;
  /** Whether this looks like a complete address or just a partial fragment */
  isComplete: boolean;
  /** Confidence in the extraction */
  confidence: EntityConfidence;
}

/**
 * All entities extracted from a single customer message.
 * Every field is null / empty when not present in the message.
 * Nothing is invented or inferred from prior turns — this is per-message only.
 */
export interface ExtractedEntities {
  /** Work category if mentioned */
  work: ExtractedEntity<WorkCategory> | null;
  /** Building type if mentioned */
  buildingType: ExtractedEntity<BuildingType> | null;
  /** Storey count if mentioned */
  storeys: ExtractedEntity<Storeys> | null;
  /** Elevations mentioned (may be multiple) */
  elevations: ExtractedEntity<Elevation>[];
  /** Access routes mentioned */
  accessRoutes: ExtractedEntity<AccessRoute>[];
  /** Physical features mentioned */
  features: ExtractedEntity<ScopeFeature>[];
  /** Roof type if mentioned */
  roofType: ExtractedEntity<RoofType> | null;
  /** Timescale if mentioned */
  timescale: ExtractedEntity<Timescale> | null;
  /** Occupied status if mentioned */
  occupiedStatus: ExtractedEntity<OccupiedStatus> | null;
  /** Measurements extracted from the message */
  measurements: ExtractedMeasurement[];
  /** Address fragment if present */
  address: ExtractedAddress | null;
  /**
   * Whether the message contains a correction signal
   * ("actually", "sorry", "I meant", "no it's", etc.)
   */
  hasCorrectionSignal: boolean;
  /**
   * Whether the message contains a price/quote request signal
   */
  hasPriceRequestSignal: boolean;
  /**
   * Whether the message contains a contact request signal
   */
  hasContactRequestSignal: boolean;
}

// ─── SEMANTIC INTERPRETATION ─────────────────────────────────────────────────

/**
 * The complete semantic interpretation of a single customer message.
 *
 * Produced by interpretMessage() before any downstream processing.
 * Stored on ConversationTurn for audit and downstream use.
 */
export interface SemanticInterpretation {
  /**
   * The discourse role of this message — what the customer is doing.
   * This is the primary classification that drives downstream routing.
   */
  discourseRole: DiscourseRole;

  /**
   * All entities extracted from this message.
   * Per-message only — no inference from prior turns.
   */
  entities: ExtractedEntities;

  /**
   * Whether this message contains any scaffolding-relevant content.
   * False for greetings, acknowledgements, and off-topic messages.
   */
  hasScaffoldingContent: boolean;

  /**
   * Whether this message is a short acknowledgement or filler
   * ("ok", "thanks", "sure", "yes", "no", "got it", etc.)
   * that carries no new project information.
   */
  isAcknowledgement: boolean;

  /**
   * Whether this message appears to be answering the last question asked.
   * True when the session has an unanswered question AND the message
   * content is consistent with an answer to that question.
   */
  isAnsweringLastQuestion: boolean;

  /**
   * The field being corrected, if discourseRole === 'correction'.
   * null otherwise.
   */
  correctedField: string | null;

  /**
   * A normalised, lower-case version of the raw input for downstream use.
   * Produced once here so downstream steps don't re-normalise independently.
   */
  normalisedInput: string;

  /**
   * Token count of the original (pre-normalisation) input.
   * Used for threshold calculations in downstream steps.
   */
  originalTokenCount: number;
}

// ─── SESSION CONTEXT ─────────────────────────────────────────────────────────

/**
 * The minimal session context needed for semantic interpretation.
 * Passed in from the session — never mutated here.
 */
export interface SemanticSessionContext {
  /** Work category established so far */
  work: ConversationSession['work'];
  /** The last question asked, if any */
  lastQuestion: ConversationSession['lastQuestion'];
  /** Number of turns so far */
  turnCount: number;
  /** Whether a location has been established */
  hasLocation: boolean;
}

// ─── CORRECTION SIGNALS ───────────────────────────────────────────────────────

const CORRECTION_SIGNALS = [
  /\b(actually|sorry|i meant|i mean|no it'?s|no,? it'?s|not|correction|mistake|wrong|incorrect|i said|i should have said|i was wrong|let me correct|to correct|to clarify|clarification|i misspoke|i made a mistake)\b/i,
  /\b(wait,?|hang on,?|hold on,?)\b/i,
  /\b(it'?s (actually|really|in fact)|that'?s (actually|really|in fact))\b/i,
];

// ─── PRICE REQUEST SIGNALS ────────────────────────────────────────────────────

const PRICE_REQUEST_SIGNALS = [
  /\b(price|quote|quotation|cost|estimate|how much|what'?s? (it|that) (going to )?cost|can (you|i get a) (price|quote|quotation|estimate)|i'?d? (like|want|need) (a )?(price|quote|quotation|estimate)|please (price|quote)|generate (the |a )?(quote|quotation|price)|put (it |this )?forward for (a )?(price|quote)|ready for (a )?(price|quote))\b/i,
  /\b(that'?s all i need|please price (it|this)|can you quote (this|it)|i want a price|i need a price|i'?d like a (price|quote|quotation))\b/i,
];

// ─── CONTACT REQUEST SIGNALS ──────────────────────────────────────────────────

const CONTACT_REQUEST_SIGNALS = [
  /\b(phone|call|ring|speak to|talk to|contact|number|whatsapp|message|get in touch|reach|telephone)\b/i,
  /\b(can (i|we) (call|speak|talk|ring|phone)|how (do i|can i) (contact|reach|speak|call|get in touch))\b/i,
];

// ─── ACKNOWLEDGEMENT PATTERNS ─────────────────────────────────────────────────

const ACKNOWLEDGEMENT_PATTERNS = [
  /^(ok|okay|ok\.|okay\.|thanks|thank you|cheers|great|perfect|brilliant|sure|right|got it|understood|noted|fine|good|yes|no|yep|nope|yeah|nah|alright|all right|cool|nice|sounds good|that'?s (great|fine|good|perfect|brilliant)|no problem|no worries)\.?$/i,
  /^(ok thanks|okay thanks|thanks ok|cheers mate|ta|ta very much|many thanks|much appreciated)\.?$/i,
];

// ─── SCAFFOLDING CONTENT SIGNALS ─────────────────────────────────────────────

const SCAFFOLDING_CONTENT_SIGNALS = [
  /\b(scaffold|scaffolding|roof|roofing|chimney|render|rendering|repoint|repointing|extension|loft|conversion|new build|demolish|demolition|solar|panel|window|door|fascia|soffit|gutter|painting|decorating|brickwork|masonry|heritage|listed|commercial|industrial|access|hire|emergency|storm)\b/i,
  /\b(detached|semi.?detached|terraced|end.?of.?terrace|bungalow|flat|maisonette|storey|storeys|floor|floors|front|rear|back|side|left|right|elevation|conservatory|garage|bay window|porch|dormer|balcony)\b/i,
  /\b(metre|meter|foot|feet|wide|width|height|tall|long|length|narrow|passage|access)\b/i,
];

// ─── WORK CATEGORY PATTERNS ───────────────────────────────────────────────────

const WORK_PATTERNS: Array<{ pattern: RegExp; work: WorkCategory; confidence: EntityConfidence }> = [
  { pattern: /\b(roof replacement|replace (the |my )?roof|new roof|reroofing|re.?roofing)\b/i, work: 'roof-replacement', confidence: 'high' },
  { pattern: /\b(roof repair|fix (the |my )?roof|repair (the |my )?roof|patch (the |my )?roof)\b/i, work: 'roof-repair', confidence: 'high' },
  { pattern: /\b(roofing|roof work|roof access)\b/i, work: 'roof-access', confidence: 'medium' },
  { pattern: /\b(gutter|fascia|soffit)\b/i, work: 'gutter-fascia-soffit', confidence: 'high' },
  { pattern: /\b(render|rendering|rendered|re.?render)\b/i, work: 'rendering', confidence: 'high' },
  { pattern: /\b(paint|painting|decorat|decorator)\b/i, work: 'painting-decorating', confidence: 'high' },
  { pattern: /\b(repoint|repointing|pointing|tuck.?point)\b/i, work: 'repointing', confidence: 'high' },
  { pattern: /\b(brickwork|masonry|brick|stone work|stonework)\b/i, work: 'brickwork-masonry', confidence: 'medium' },
  { pattern: /\b(chimney|stack|chimney stack|chimney pot)\b/i, work: 'chimney', confidence: 'high' },
  { pattern: /\b(window|door|glazing|window (replacement|install|fitting))\b/i, work: 'windows-doors', confidence: 'medium' },
  { pattern: /\b(extension|side extension|rear extension|single.?storey extension|double.?storey extension)\b/i, work: 'extension', confidence: 'high' },
  { pattern: /\b(loft conversion|loft|dormer|dormer conversion)\b/i, work: 'loft-conversion', confidence: 'high' },
  { pattern: /\b(new build|new.?build|new house|new property|new development)\b/i, work: 'new-build', confidence: 'high' },
  { pattern: /\b(demolish|demolition|knock(ing)? down|knocked down|having it knocked|having the house knocked|getting knocked down)\b/i, work: 'demolition', confidence: 'high' },
  { pattern: /\b(commercial|office|shop|retail|warehouse|factory|industrial unit)\b/i, work: 'commercial-construction', confidence: 'medium' },
  { pattern: /\b(industrial|factory|plant|works)\b/i, work: 'industrial', confidence: 'medium' },
  { pattern: /\b(heritage|listed building|listed property|grade (i|ii|one|two)|conservation area)\b/i, work: 'heritage-restoration', confidence: 'high' },
  { pattern: /\b(solar panel|solar pv|photovoltaic|pv panel|solar installation)\b/i, work: 'solar-panels', confidence: 'high' },
  { pattern: /\b(emergency|storm damage|storm.?damaged|urgent|urgently|fallen|collapsed|dangerous|unsafe)\b/i, work: 'emergency-storm', confidence: 'medium' },
  { pattern: /\b(temporary roof|temp roof|weather protection|tarpaulin|tarp)\b/i, work: 'temporary-roof', confidence: 'high' },
  { pattern: /\b(scaffold hire|hire scaffold|scaffolding hire|hire (the |some )?scaffold)\b/i, work: 'scaffolding-hire', confidence: 'high' },
];

// ─── BUILDING TYPE PATTERNS ───────────────────────────────────────────────────

const BUILDING_TYPE_PATTERNS: Array<{ pattern: RegExp; type: BuildingType; confidence: EntityConfidence }> = [
  // More-specific patterns FIRST — semi-detached before detached, end-of-terrace before terraced
  { pattern: /\b(semi.?detached|semi detached)\b/i, type: 'semi-detached', confidence: 'high' },
  { pattern: /\b(end.?of.?terrace|end of terrace|end terrace)\b/i, type: 'end-of-terrace', confidence: 'high' },
  { pattern: /\b(terraced house|terraced property|terrace house|mid.?terrace|mid terrace)\b/i, type: 'terraced', confidence: 'high' },
  { pattern: /\b(maisonette)\b/i, type: 'maisonette', confidence: 'high' },
  { pattern: /\b(bungalow)\b/i, type: 'bungalow', confidence: 'high' },
  { pattern: /\b(barn conversion|barn)\b/i, type: 'barn', confidence: 'high' },
  { pattern: /\b(listed building|listed property|grade (i|ii|one|two) listed)\b/i, type: 'listed', confidence: 'high' },
  { pattern: /\b(flat|apartment)\b/i, type: 'flat', confidence: 'medium' },
  // Detached after semi-detached so "semi-detached" doesn't match "detached" first
  { pattern: /\b(detached house|detached property|detached home|detached bungalow|detached)\b/i, type: 'detached', confidence: 'high' },
  // Generic "house" / "property" / "home" — low confidence, needs context
  { pattern: /\b(my house|my home|my property|the house|the property|the building)\b/i, type: 'detached', confidence: 'low' },
];

// ─── STOREY PATTERNS ──────────────────────────────────────────────────────────

const STOREY_PATTERNS: Array<{ pattern: RegExp; storeys: Storeys; confidence: EntityConfidence }> = [
  { pattern: /\b(single.?storey|one.?storey|1.?storey|bungalow|ground floor only|one floor)\b/i, storeys: 'single', confidence: 'high' },
  { pattern: /\b(two.?storeys?|2.?storeys?|two floors?|2 floors?|double.?storey)\b/i, storeys: 'two', confidence: 'high' },
  { pattern: /\b(three.?storeys?|3.?storeys?|three floors?|3 floors?|four.?storeys?|4.?storeys?|five.?storeys?|5.?storeys?|multi.?storey|multiple storeys?)\b/i, storeys: 'three-plus', confidence: 'high' },
];

// ─── ELEVATION PATTERNS ───────────────────────────────────────────────────────

const ELEVATION_PATTERNS: Array<{ pattern: RegExp; elevation: Elevation; confidence: EntityConfidence }> = [
  { pattern: /\b(front (elevation|of (the |my )?house|face|wall|facade)|front only|just the front)\b/i, elevation: 'front', confidence: 'high' },
  { pattern: /\b(rear (elevation|of (the |my )?house|wall|face)|back (elevation|of (the |my )?house|wall)|rear only|just the (rear|back))\b/i, elevation: 'rear', confidence: 'high' },
  { pattern: /\b(left.?hand side|left side|left elevation|lhs)\b/i, elevation: 'left', confidence: 'high' },
  { pattern: /\b(right.?hand side|right side|right elevation|rhs)\b/i, elevation: 'right', confidence: 'high' },
  { pattern: /\b(front and (rear|back)|front and back|both front and (rear|back))\b/i, elevation: 'front-rear', confidence: 'high' },
  { pattern: /\b(front and (both )?sides?|front and (the )?sides?)\b/i, elevation: 'front-sides', confidence: 'high' },
  { pattern: /\b(all (four|4) sides?|all (a)?round|full wrap.?around|all elevations?|every side)\b/i, elevation: 'all-four', confidence: 'high' },
  { pattern: /\b(multiple (sides?|elevations?)|several (sides?|elevations?))\b/i, elevation: 'multiple', confidence: 'medium' },
];

// ─── ACCESS ROUTE PATTERNS ────────────────────────────────────────────────────

const ACCESS_PATTERNS: Array<{ pattern: RegExp; route: AccessRoute; confidence: EntityConfidence }> = [
  { pattern: /\b(side access|access (down|along|through) the side|side gate|side passage|side path|side alley)\b/i, route: 'side-access', confidence: 'high' },
  { pattern: /\b(rear access|access (to|at) the (rear|back)|back access|back gate|rear gate)\b/i, route: 'rear-access', confidence: 'high' },
  { pattern: /\b(narrow (passage|passageway|gap|alley|path|access)|tight (passage|gap|access)|restricted (passage|access|gap))\b/i, route: 'narrow-passage', confidence: 'high' },
  { pattern: /\b(gate|gated|through (a |the )?gate)\b/i, route: 'gate-access', confidence: 'medium' },
  { pattern: /\b(through (the |my )?(house|property|building)|internal access|through the inside)\b/i, route: 'through-property', confidence: 'high' },
  { pattern: /\b(no side access|no access (down|along) the side|can'?t get (down|along) the side|blocked (side|access))\b/i, route: 'no-side-access', confidence: 'high' },
  { pattern: /\b(road closure|close (the |a )?road|traffic management|highway licence|pavement licence)\b/i, route: 'road-closure-likely', confidence: 'high' },
  { pattern: /\b(restricted access|difficult access|access (is |will be )?(difficult|tricky|challenging|limited|restricted))\b/i, route: 'restricted', confidence: 'medium' },
];

// ─── FEATURE PATTERNS ─────────────────────────────────────────────────────────

const FEATURE_PATTERNS: Array<{ pattern: RegExp; feature: ScopeFeature; confidence: EntityConfidence }> = [
  { pattern: /\b(conservatory)\b/i, feature: 'conservatory', confidence: 'high' },
  { pattern: /\b(extension|side extension|rear extension)\b/i, feature: 'extension', confidence: 'medium' },
  { pattern: /\b(garage|integral garage|attached garage)\b/i, feature: 'garage', confidence: 'high' },
  { pattern: /\b(outbuilding|shed|outhouse|annex|annexe)\b/i, feature: 'outbuilding', confidence: 'high' },
  { pattern: /\b(bay window|bay)\b/i, feature: 'bay-window', confidence: 'high' },
  { pattern: /\b(porch)\b/i, feature: 'porch', confidence: 'high' },
  { pattern: /\b(flat roof|flat.?roofed)\b/i, feature: 'flat-roof', confidence: 'high' },
  { pattern: /\b(dormer|dormer window|dormer loft)\b/i, feature: 'dormer', confidence: 'high' },
  { pattern: /\b(balcony)\b/i, feature: 'balcony', confidence: 'high' },
  { pattern: /\b(narrow (passage|passageway|gap|alley))\b/i, feature: 'narrow-passage', confidence: 'high' },
  { pattern: /\b(highway|road|pavement|footpath|public (road|path|footway))\b/i, feature: 'highway-proximity', confidence: 'medium' },
  { pattern: /\b(neighbour|neighbouring|next door|adjacent (property|building|house))\b/i, feature: 'neighbour-proximity', confidence: 'medium' },
];

// ─── ROOF TYPE PATTERNS ───────────────────────────────────────────────────────

const ROOF_TYPE_PATTERNS: Array<{ pattern: RegExp; roofType: RoofType; confidence: EntityConfidence }> = [
  { pattern: /\b(pitched roof|pitched)\b/i, roofType: 'pitched', confidence: 'high' },
  { pattern: /\b(flat roof|flat.?roofed)\b/i, roofType: 'flat', confidence: 'high' },
  { pattern: /\b(mansard)\b/i, roofType: 'mansard', confidence: 'high' },
  { pattern: /\b(hipped roof|hip roof|hipped)\b/i, roofType: 'hipped', confidence: 'high' },
  { pattern: /\b(gable (roof|end)|gable.?ended)\b/i, roofType: 'gable', confidence: 'high' },
  { pattern: /\b(slate|slate roof|slate tiles?)\b/i, roofType: 'slate', confidence: 'high' },
  { pattern: /\b(tile|tiled|concrete tile|clay tile|roof tile)\b/i, roofType: 'tile', confidence: 'medium' },
  { pattern: /\b(felt|felt roof|torch.?on felt|mineral felt)\b/i, roofType: 'felt', confidence: 'high' },
  { pattern: /\b(metal roof|standing seam|zinc|copper|aluminium roof)\b/i, roofType: 'metal', confidence: 'high' },
];

// ─── TIMESCALE PATTERNS ───────────────────────────────────────────────────────

const TIMESCALE_PATTERNS: Array<{ pattern: RegExp; timescale: Timescale; confidence: EntityConfidence }> = [
  { pattern: /\b(immediately|right away|right now|as soon as possible|asap|urgent(ly)?|today|this week|emergency)\b/i, timescale: 'immediate', confidence: 'high' },
  { pattern: /\b(within (a |the )?(month|4 weeks|few weeks)|next (month|few weeks)|this month|in (a |the )?month)\b/i, timescale: 'within-month', confidence: 'high' },
  { pattern: /\b(in (a few months?|2|3|4|5|6) months?|later (this year|in the year)|planning (ahead|for later)|a few months? (away|time)|not (yet|for a while))\b/i, timescale: 'planned', confidence: 'high' },
  { pattern: /\b(flexible|no (fixed|specific|set) (date|time)|whenever|any time|no rush|not urgent|open.?ended)\b/i, timescale: 'flexible', confidence: 'high' },
];

// ─── OCCUPIED STATUS PATTERNS ─────────────────────────────────────────────────

const OCCUPIED_PATTERNS: Array<{ pattern: RegExp; status: OccupiedStatus; confidence: EntityConfidence }> = [
  { pattern: /\b(occupied|people (living|staying|there)|tenants?|residents?|family (is |are )?(there|living|staying)|we('?re| are) (living|staying|there)|someone (is |will be )?(there|in|home))\b/i, status: 'occupied', confidence: 'high' },
  { pattern: /\b(empty|vacant|unoccupied|nobody (there|home|living)|no one (there|home|living)|no tenants?|void property)\b/i, status: 'unoccupied', confidence: 'high' },
  { pattern: /\b(partially occupied|partly occupied|some (people|tenants?|residents?)|part (occupied|empty|vacant))\b/i, status: 'partially', confidence: 'high' },
];

// ─── MEASUREMENT EXTRACTION ───────────────────────────────────────────────────

/** Approximate language markers */
const APPROX_MARKERS = /\b(about|roughly|around|approximately|approx|maybe|perhaps|sort of|kind of|ish|or so|give or take)\b/i;

/** Measurement value patterns */
const MEASUREMENT_PATTERNS = [
  // Metres: "6 metres", "6m", "6.5m", "6 m"
  // eslint-disable-next-line security/detect-unsafe-regex
  /(\d+(?:\.\d+)?)\s*(?:metres?|m\b)/i,
  // Feet: "20 feet", "20ft", "20'"
  // eslint-disable-next-line security/detect-unsafe-regex
  /(\d+(?:\.\d+)?)\s*(?:feet|foot|ft|')/i,
  // "X by Y" dimensions
  // eslint-disable-next-line security/detect-unsafe-regex
  /(\d+(?:\.\d+)?)\s*(?:metres?|m\b|feet|foot|ft)?\s*(?:by|x)\s*(\d+(?:\.\d+)?)\s*(?:metres?|m\b|feet|foot|ft)?/i,
];

/** Subject keywords for measurement attachment */
const MEASUREMENT_SUBJECTS: Array<{ pattern: RegExp; subject: string }> = [
  { pattern: /\b(conservatory)\b/i, subject: 'conservatory' },
  { pattern: /\b(rear|back) (elevation|wall|face)\b/i, subject: 'rear-elevation' },
  { pattern: /\b(front) (elevation|wall|face|of (the |my )?house)\b/i, subject: 'front-elevation' },
  { pattern: /\b(left) (elevation|side|wall)\b/i, subject: 'left-elevation' },
  { pattern: /\b(right) (elevation|side|wall)\b/i, subject: 'right-elevation' },
  { pattern: /\b(roof)\b/i, subject: 'roof' },
  { pattern: /\b(chimney|stack)\b/i, subject: 'chimney' },
  { pattern: /\b(fascia|soffit|gutter)\b/i, subject: 'fascia-soffit' },
  { pattern: /\b(side passage|side (path|alley|gap|access)|passage(way)?)\b/i, subject: 'side-passage' },
  { pattern: /\b(extension)\b/i, subject: 'extension' },
  { pattern: /\b(garage)\b/i, subject: 'garage' },
];

/**
 * Convert a raw measurement string to metres.
 * Returns null if conversion is not possible.
 */
function toMetres(value: string, unit: string): number | null {
  const num = parseFloat(value);
  if (isNaN(num)) return null;
  const u = unit.toLowerCase();
  if (u.startsWith('m')) return num;
  if (u === 'ft' || u === 'feet' || u === 'foot' || u === "'") return Math.round(num * 0.3048 * 100) / 100;
  return null;
}

/**
 * Extract measurements from the raw input, attaching each to the most
 * likely subject based on surrounding context.
 */
function extractMeasurements(rawInput: string): ExtractedMeasurement[] {
  const results: ExtractedMeasurement[] = [];
  const lower = rawInput.toLowerCase();

  for (const mp of MEASUREMENT_PATTERNS) {
    const match = rawInput.match(mp);
    if (!match) continue;

    const rawValue = match[0];
    const isApproximate = APPROX_MARKERS.test(rawInput);

    // Determine subject from surrounding context (±60 chars)
    const matchIdx = rawInput.indexOf(match[0]);
    const contextWindow = rawInput.slice(Math.max(0, matchIdx - 60), matchIdx + 60).toLowerCase();

    let subject = 'general';
    for (const ms of MEASUREMENT_SUBJECTS) {
      if (ms.pattern.test(contextWindow)) {
        subject = ms.subject;
        break;
      }
    }

    // Determine dimension
    let dimension: ExtractedMeasurement['dimension'] = 'note';
    if (/\b(wide|width|across)\b/i.test(contextWindow)) dimension = 'width';
    else if (/\b(tall|height|high)\b/i.test(contextWindow)) dimension = 'height';
    else if (/\b(long|length|run)\b/i.test(contextWindow)) dimension = 'length';
    else if (/\b(area|square)\b/i.test(contextWindow)) dimension = 'area';
    else if (/\b(by|x)\b/i.test(rawValue)) dimension = 'area';
    else dimension = 'length'; // default for single measurements

    // Parse numeric value
    // eslint-disable-next-line security/detect-unsafe-regex
    const numMatch = rawValue.match(/(\d+(?:\.\d+)?)/);
    const unitMatch = rawValue.match(/(?:metres?|m\b|feet|foot|ft|')/i);
    const metresValue = numMatch && unitMatch
      ? toMetres(numMatch[1], unitMatch[0])
      : null;

    // Avoid duplicate extractions for the same raw value
    if (!results.some(r => r.rawValue === rawValue && r.subject === subject)) {
      results.push({
        subject,
        dimension,
        rawValue,
        metresValue,
        isApproximate,
        sourcePhrase: rawValue,
      });
    }
  }

  return results;
}

// ─── ADDRESS EXTRACTION ───────────────────────────────────────────────────────

const ADDRESS_PATTERNS = [
  // Full address with postcode
  /\b(\d+[a-z]?\s+[\w\s,]+,?\s*[a-z]{1,2}\d{1,2}\s*\d[a-z]{2})\b/i,
  // Street number + street name
  /\b(\d+[a-z]?\s+(?:road|street|avenue|lane|drive|close|way|place|court|gardens?|grove|crescent|terrace|walk|mews|row|square|hill|rise|view|park|green|common|high street|broadway|bypass|roundabout)\b[\w\s,]*)/i,
  // Postcode alone
  /\b([a-z]{1,2}\d{1,2}[a-z]?\s*\d[a-z]{2})\b/i,
];

function extractAddress(rawInput: string): ExtractedAddress | null {
  for (const pattern of ADDRESS_PATTERNS) {
    const match = rawInput.match(pattern);
    if (match) {
      const rawAddress = match[1].trim();
      const hasPostcode = /[a-z]{1,2}\d{1,2}[a-z]?\s*\d[a-z]{2}/i.test(rawAddress);
      const hasStreetNumber = /^\d+/.test(rawAddress);
      const isComplete = hasPostcode || (hasStreetNumber && rawAddress.length > 10);
      return {
        rawAddress,
        isComplete,
        confidence: isComplete ? 'high' : 'medium',
      };
    }
  }
  return null;
}

// ─── CORRECTION FIELD DETECTION ───────────────────────────────────────────────

/**
 * Detect which field is being corrected, if any.
 * Returns the field name or null.
 */
function detectCorrectedField(rawInput: string): string | null {
  const lower = rawInput.toLowerCase();
  if (/\b(storey|floor|storeys|floors)\b/i.test(lower)) return 'storeys';
  if (/\b(detached|semi|terraced|bungalow|flat|maisonette|end.?of.?terrace)\b/i.test(lower)) return 'buildingType';
  if (/\b(front|rear|back|left|right|side|elevation)\b/i.test(lower)) return 'elevations';
  if (/\b(roof|chimney|render|paint|window|extension|loft|solar|gutter|fascia)\b/i.test(lower)) return 'work';
  return null;
}

// ─── MAIN ENTRY POINT ─────────────────────────────────────────────────────────

/**
 * Produce a SemanticInterpretation for a single customer message.
 *
 * Pure function — no side effects, no mutation.
 * Called as Step 0 in addTurn() before any other processing.
 *
 * @param rawInput   The raw customer message, exactly as received
 * @param context    Minimal session context for discourse role detection
 */
export function interpretMessage(
  rawInput: string,
  context: SemanticSessionContext,
): SemanticInterpretation {
  const trimmed = rawInput.trim();
  const lower = trimmed.toLowerCase();
  const normalisedInput = lower.replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const originalTokenCount = trimmed.split(/\s+/).filter(Boolean).length;

  // ── 1. Acknowledgement detection ─────────────────────────────────────────
  const isAcknowledgement = ACKNOWLEDGEMENT_PATTERNS.some(p => p.test(trimmed));

  // ── 2. Scaffolding content detection ─────────────────────────────────────
  const hasScaffoldingContent = isAcknowledgement
    ? false
    : SCAFFOLDING_CONTENT_SIGNALS.some(p => p.test(trimmed));

  // ── 3. Signal detection ───────────────────────────────────────────────────
  const hasCorrectionSignal = CORRECTION_SIGNALS.some(p => p.test(trimmed));
  const hasPriceRequestSignal = PRICE_REQUEST_SIGNALS.some(p => p.test(trimmed));
  const hasContactRequestSignal = CONTACT_REQUEST_SIGNALS.some(p => p.test(trimmed));

  // ── 4. Entity extraction ──────────────────────────────────────────────────

  // Work category
  let work: ExtractedEntity<WorkCategory> | null = null;
  for (const wp of WORK_PATTERNS) {
    const match = trimmed.match(wp.pattern);
    if (match) {
      work = { value: wp.work, confidence: wp.confidence, sourcePhrase: match[0] };
      break;
    }
  }

  // Building type
  let buildingType: ExtractedEntity<BuildingType> | null = null;
  for (const bp of BUILDING_TYPE_PATTERNS) {
    const match = trimmed.match(bp.pattern);
    if (match) {
      buildingType = { value: bp.type, confidence: bp.confidence, sourcePhrase: match[0] };
      break;
    }
  }

  // Storeys
  let storeys: ExtractedEntity<Storeys> | null = null;
  for (const sp of STOREY_PATTERNS) {
    const match = trimmed.match(sp.pattern);
    if (match) {
      storeys = { value: sp.storeys, confidence: sp.confidence, sourcePhrase: match[0] };
      break;
    }
  }

  // Elevations (multiple)
  const elevations: ExtractedEntity<Elevation>[] = [];
  for (const ep of ELEVATION_PATTERNS) {
    const match = trimmed.match(ep.pattern);
    if (match && !elevations.some(e => e.value === ep.elevation)) {
      elevations.push({ value: ep.elevation, confidence: ep.confidence, sourcePhrase: match[0] });
    }
  }

  // Access routes (multiple)
  const accessRoutes: ExtractedEntity<AccessRoute>[] = [];
  for (const ap of ACCESS_PATTERNS) {
    const match = trimmed.match(ap.pattern);
    if (match && !accessRoutes.some(a => a.value === ap.route)) {
      accessRoutes.push({ value: ap.route, confidence: ap.confidence, sourcePhrase: match[0] });
    }
  }

  // Features (multiple)
  const features: ExtractedEntity<ScopeFeature>[] = [];
  for (const fp of FEATURE_PATTERNS) {
    const match = trimmed.match(fp.pattern);
    if (match && !features.some(f => f.value === fp.feature)) {
      features.push({ value: fp.feature, confidence: fp.confidence, sourcePhrase: match[0] });
    }
  }

  // Roof type
  let roofType: ExtractedEntity<RoofType> | null = null;
  for (const rp of ROOF_TYPE_PATTERNS) {
    const match = trimmed.match(rp.pattern);
    if (match) {
      roofType = { value: rp.roofType, confidence: rp.confidence, sourcePhrase: match[0] };
      break;
    }
  }

  // Timescale
  let timescale: ExtractedEntity<Timescale> | null = null;
  for (const tp of TIMESCALE_PATTERNS) {
    const match = trimmed.match(tp.pattern);
    if (match) {
      timescale = { value: tp.timescale, confidence: tp.confidence, sourcePhrase: match[0] };
      break;
    }
  }

  // Occupied status
  let occupiedStatus: ExtractedEntity<OccupiedStatus> | null = null;
  for (const op of OCCUPIED_PATTERNS) {
    const match = trimmed.match(op.pattern);
    if (match) {
      occupiedStatus = { value: op.status, confidence: op.confidence, sourcePhrase: match[0] };
      break;
    }
  }

  // Measurements
  const measurements = extractMeasurements(trimmed);

  // Address
  const address = extractAddress(trimmed);

  const entities: ExtractedEntities = {
    work,
    buildingType,
    storeys,
    elevations,
    accessRoutes,
    features,
    roofType,
    timescale,
    occupiedStatus,
    measurements,
    address,
    hasCorrectionSignal,
    hasPriceRequestSignal,
    hasContactRequestSignal,
  };

  // ── 5. Answer detection ───────────────────────────────────────────────────
  // A message is "answering the last question" when:
  //   - There is an unanswered question in the session
  //   - The message content is consistent with an answer to that question
  //   - The message does not contain a topic reset signal
  let isAnsweringLastQuestion = false;
  if (context.lastQuestion && context.lastQuestion.answeredAtTurn === null) {
    const q = context.lastQuestion;
    switch (q.seekingType) {
      case 'storeys':
        isAnsweringLastQuestion = storeys !== null || /\b(\d+|one|two|three|four|five)\b/i.test(trimmed);
        break;
      case 'building-type':
        isAnsweringLastQuestion = buildingType !== null;
        break;
      case 'elevation':
        isAnsweringLastQuestion = elevations.length > 0;
        break;
      case 'access':
        isAnsweringLastQuestion = accessRoutes.length > 0 || /\b(yes|no|there is|there isn'?t|i (have|haven'?t)|can|can'?t)\b/i.test(trimmed);
        break;
      case 'yes-no':
        isAnsweringLastQuestion = /\b(yes|no|yeah|nope|yep|nah|correct|that'?s right|not really|kind of|sort of)\b/i.test(trimmed);
        break;
      case 'dimension':
        // eslint-disable-next-line security/detect-unsafe-regex
        isAnsweringLastQuestion = measurements.length > 0 || /\b(\d+(?:\.\d+)?)\s*(?:metres?|m\b|feet|foot|ft|')/i.test(trimmed);
        break;
      case 'roof-type':
        isAnsweringLastQuestion = roofType !== null;
        break;
      case 'timescale':
        isAnsweringLastQuestion = timescale !== null;
        break;
      case 'choice':
      case 'general':
        isAnsweringLastQuestion = originalTokenCount <= 8 && !hasScaffoldingContent;
        break;
    }
  }

  // ── 6. Discourse role classification ─────────────────────────────────────
  let discourseRole: DiscourseRole;
  let correctedField: string | null = null;

  if (isAcknowledgement) {
    discourseRole = 'ambiguous';
  } else if (hasContactRequestSignal) {
    discourseRole = 'contact-request';
  } else if (hasPriceRequestSignal) {
    discourseRole = 'price-request';
  } else if (hasCorrectionSignal) {
    discourseRole = 'correction';
    correctedField = detectCorrectedField(trimmed);
  } else if (isAnsweringLastQuestion) {
    discourseRole = 'answer';
  } else if (hasScaffoldingContent || work !== null || buildingType !== null || storeys !== null || elevations.length > 0) {
    discourseRole = 'new-info';
  } else if (originalTokenCount <= 3 && context.turnCount > 0) {
    discourseRole = 'ambiguous';
  } else {
    discourseRole = 'off-topic';
  }

  return {
    discourseRole,
    entities,
    hasScaffoldingContent,
    isAcknowledgement,
    isAnsweringLastQuestion,
    correctedField,
    normalisedInput,
    originalTokenCount,
  };
}
