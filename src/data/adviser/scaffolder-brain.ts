/**
 * Universal Adviser — Scaffolder Brain
 *
 * A deterministic reasoning layer that models how an experienced scaffolder
 * thinks about a customer's project.
 *
 * RULES:
 * - No external AI. No npm packages. Pure TypeScript logic.
 * - Never invent scaffold dimensions, load classes, prices, availability,
 *   response times, structural calculations, or TG20 claims.
 * - Never assume information the customer has not stated.
 * - Ask one question at a time — the single most useful missing fact.
 * - Cumulative: merging new input into existing scope never loses prior facts.
 * - Controlled human-fallback when ambiguity is too high.
 *
 * GROUNDING CONSTRAINTS (absolute — never override):
 * - This company is NOT a member of NASC. Never claim NASC membership.
 * - Never invent prices, cost estimates or indicative ranges.
 * - Never promise a free site survey. Survey availability is determined by the company.
 * - Never invent availability, start dates or response times.
 * - Never provide unsupported engineering assurances for a specific project.
 * - Active enquiries must be routed to /project-centre/ or WhatsApp 07956 491594.
 * - Verified credentials: Constructionline Gold 1394354, Achilles SSIP,
 *   £10m PLI, 100% CISRS, 34+ years experience. Do not invent others.
 *
 * Entry points:
 *   interpretInput(raw, existing?)  → BrainResult
 *   mergeScope(existing, patch)     → ProjectScope
 *
 * This file is intentionally isolated from resolver.ts.
 * It will be wired in when the visible adviser is built.
 */

import type {
  ProjectType,
  BuildingType,
  Storeys,
  Elevation,
  AccessRoute,
  ScopeFeature,
  WorkingLevel,
  ProjectScope,
  RoofType,
  Timescale,
  OccupiedStatus,
  SiteType,
} from './types';

// ─── WORK CATEGORY ───────────────────────────────────────────────────────────

/**
 * Internal work category — more granular than ProjectType for reasoning.
 * Maps to one or more ProjectType values for service URL resolution.
 */
export type WorkCategory =
  | 'roof-replacement'
  | 'roof-repair'
  | 'reroofing'
  | 'roof-access'
  | 'gutter-fascia-soffit'
  | 'rendering'
  | 'painting-decorating'
  | 'repointing'
  | 'brickwork-masonry'
  | 'chimney'
  | 'windows-doors'
  | 'extension'
  | 'loft-conversion'
  | 'new-build'
  | 'demolition'
  | 'commercial-construction'
  | 'industrial'
  | 'heritage-restoration'
  | 'solar-panels'
  | 'emergency-storm'
  | 'temporary-roof'
  | 'scaffolding-hire'
  | 'unknown';

// ─── BRAIN RESULT ────────────────────────────────────────────────────────────

/** Confidence in the overall interpretation */
export type BrainConfidence =
  | 'high'       // work + scope well understood; ready to recommend
  | 'medium'     // work understood; some scope gaps remain
  | 'low'        // work unclear or multiple interpretations possible
  | 'emergency'; // situation requires prompt human contact

/**
 * The structured output of the scaffolder brain for a given customer input.
 */
export interface BrainResult {
  /** The interpreted work category */
  work: WorkCategory;
  /** Mapped ProjectType(s) for service URL resolution */
  projectTypes: ProjectType[];
  /** What the scaffold needs to reach */
  accessTarget: AccessTarget;
  /** Structured project scope — all known facts */
  scope: ProjectScope;
  /** Fields still unknown that would help a scaffolder */
  missingFields: MissingField[];
  /** The single most useful next question to ask, or null if nothing critical is missing */
  nextQuestion: NextQuestion | null;
  /** Overall confidence in the interpretation */
  confidence: BrainConfidence;
  /** True when the project is complex enough that a human conversation is recommended */
  recommendHumanContact: boolean;
  /** Human-readable reason for human-contact recommendation */
  humanContactReason: string | null;
  /** Notes for the adviser — things to mention but not ask */
  advisoryNotes: string[];
  /**
   * Detected consequences — combinations of facts that change what matters.
   * Ordered by priority (highest first). Used by the UI to surface proactive
   * intelligence without exposing internal reasoning.
   */
  consequences: Consequence[];
  /**
   * A natural summary of the job as understood so far.
   * null until at least work + one scope fact are known.
   * Only contains information the customer has actually stated.
   */
  jobSummary: string | null;
  /**
   * True when the customer's input on THIS turn contains a clear, explicit
   * signal that they want a price or quote — e.g. "can I get a price?",
   * "yes, let's go ahead", "can you quote it?".
   *
   * This is a per-turn signal derived from the raw input text.
   * It does NOT persist across turns — use ConversationSession.customerHasRequestedPrice
   * for the durable "customer has ever asked for a price" flag.
   */
  customerWantsPrice: boolean;
  /**
   * True when the enquiry form should be shown to the customer.
   *
   * REQUIRES BOTH:
   *   1. The customer has explicitly asked for a price (customerHasRequestedPrice on session)
   *   2. Work is known (not 'unknown')
   *
   * The form must NOT appear merely because the Brain has no more questions,
   * confidence is high, or enough information exists.
   * The CUSTOMER controls the handoff — not the Brain's internal state.
   *
   * NEVER set when recommendHumanContact is true (those go direct to phone/WhatsApp).
   * NEVER set when work is 'unknown'.
   * NEVER set when work is 'emergency-storm'.
   */
  readyForEnquiry: boolean;
  /**
   * True when the Brain detected that the customer explicitly corrected a
   * previously inferred commercial/industrial/heritage classification to
   * domestic/residential. The caller should reset session.work to 'unknown'
   * so the Brain can ask what work is needed on their home.
   */
  domesticCorrectionApplied: boolean;
}

/** What the scaffold needs to reach for the work to be done */
export type AccessTarget =
  | 'roof-surface'
  | 'roof-eaves'
  | 'gutter-fascia'
  | 'chimney-stack'
  | 'window-level'
  | 'elevation-surface'
  | 'high-level-masonry'
  | 'multiple-areas'
  | 'full-building'
  | 'unknown';

/** A field that is still unknown and would be useful to know */
export type MissingField =
  | 'location'
  | 'building-type'
  | 'storeys'
  | 'elevations'
  | 'access-routes'
  | 'features'
  | 'work-type'
  | 'chimney-scope'
  | 'window-scope'
  | 'temporary-roof-needed'
  | 'extension-scope'
  | 'roof-type'
  | 'timescale'
  | 'occupied-status'
  | 'site-type'
  | 'commercial-property-type';

/** A single question to ask the customer */
export interface NextQuestion {
  field: MissingField;
  question: string;
  /** Optional answer chips to offer */
  options?: string[];
}

// ─── EMPTY SCOPE ─────────────────────────────────────────────────────────────

export function emptyScope(): ProjectScope {
  return {
    buildingType: 'unknown',
    storeys: 'unknown',
    elevations: [],
    accessRoutes: [],
    features: [],
    workingLevel: 'unknown',
    roofType: 'unknown',
    timescale: 'unknown',
    occupiedStatus: 'unknown',
    siteType: 'unknown',
  };
}

// ─── SCOPE MERGE ─────────────────────────────────────────────────────────────

/**
 * Merge a partial scope patch into an existing scope.
 * Never overwrites a known value with 'unknown'.
 * Arrays are unioned (no duplicates).
 */
export function mergeScope(existing: ProjectScope, patch: Partial<ProjectScope>): ProjectScope {
  return {
    buildingType:   (patch.buildingType   && patch.buildingType   !== 'unknown') ? patch.buildingType   : existing.buildingType,
    storeys:        (patch.storeys        && patch.storeys        !== 'unknown') ? patch.storeys        : existing.storeys,
    elevations:     unionArray(existing.elevations,   patch.elevations   ?? []),
    accessRoutes:   unionArray(existing.accessRoutes, patch.accessRoutes ?? []),
    features:       unionArray(existing.features,     patch.features     ?? []),
    workingLevel:   (patch.workingLevel   && patch.workingLevel   !== 'unknown') ? patch.workingLevel   : existing.workingLevel,
    roofType:       (patch.roofType       && patch.roofType       !== 'unknown') ? patch.roofType       : existing.roofType,
    timescale:      (patch.timescale      && patch.timescale      !== 'unknown') ? patch.timescale      : existing.timescale,
    occupiedStatus: (patch.occupiedStatus && patch.occupiedStatus !== 'unknown') ? patch.occupiedStatus : existing.occupiedStatus,
    siteType:       (patch.siteType       && patch.siteType       !== 'unknown') ? patch.siteType       : existing.siteType,
  };
}

function unionArray<T>(a: T[], b: T[]): T[] {
  const set = new Set([...a, ...b]);
  return Array.from(set);
}

// ─── NORMALISATION ───────────────────────────────────────────────────────────

function norm(s: string): string {
  return s.toLowerCase().replace(/['']/g, "'").replace(/\s+/g, ' ').trim();
}

function has(text: string, ...terms: string[]): boolean {
  return terms.some(t => text.includes(t));
}

/**
 * Word-boundary aware version of has().
 * Use for short terms (<=6 chars) that could appear as substrings of
 * unrelated words — e.g. "oast" inside "toast", "inn" inside "innovations".
 * Each term is matched only when surrounded by word boundaries.
 */
function hasWord(text: string, ...terms: string[]): boolean {
  return terms.some(t => new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(text));
}

// ─── WORK EXTRACTION ─────────────────────────────────────────────────────────

function extractWork(text: string): WorkCategory {
  // Emergency / storm — check first (highest priority)
  if (has(text, 'emergency', 'storm damage', 'storm', 'urgent', 'collapse', 'fallen', 'dangerous', 'unsafe', 'structural damage', 'fire damage', 'flood damage', 'wind damage'))
    return 'emergency-storm';

  // Temporary roof / weather protection
  if (has(text, 'temporary roof', 'temp roof', 'weather protection', 'monarflex', 'debris netting', 'shrink wrap', 'scaffold sheeting', 'open to weather', 'open roof', 'exposed roof'))
    return 'temporary-roof';

  // Roof replacement / reroofing — checked BEFORE chimney so that a message
  // containing both "replacing the roof" and "chimney" (e.g. "replacing the roof
  // and the roofer wants access around the chimney") correctly returns
  // 'roof-replacement'. Chimney access in that context is a feature/consequence
  // of the roof work, not the primary work type.
  if (has(text,
    'reroof', 're-roof', 'new roof', 'roof replacement', 'replace the roof', 'replacing the roof',
    'roof replaced', 'roof being replaced', 'strip and re', 'strip roof', 'full roof',
    // Natural customer language — "needs replacing" / "getting done" forms
    'roof needs replacing', 'roof needs to be replaced', 'roof needs redoing', 'roof needs doing',
    'getting the roof replaced', 'getting a new roof', 'having the roof replaced', 'having a new roof',
    'roof is being replaced', 'roof will be replaced', 'redo the roof',
    'take the roof off', 'taking the roof off', 'strip the roof', 'stripping the roof',
    // "getting the roof done" — common informal phrasing
    'getting the roof done', 'having the roof done', 'roof done', 'roof being done',
    'roof needs to come off', 'roof coming off',
  ))
    return 'roof-replacement';

  // Chimney — after roof-replacement so "replacing the roof + chimney access"
  // doesn't misclassify as chimney-only work. Chimney wins only when there is
  // no roof-replacement signal in the message.
  if (has(text, 'chimney'))
    return 'chimney';

  // Roof repair
  if (has(text,
    'roof repair', 'repair the roof', 'repairing the roof', 'fix the roof', 'patch the roof',
    'roof leak', 'leaking roof', 'roof tile', 'replace tiles', 'broken tiles', 'missing tiles',
    'slipped tiles', 'ridge tile', 'hip tile', 'valley', 'flashing', 'lead flashing', 'felt', 'roof felt',
    // Natural customer language — tiles slipping / falling
    'tiles slipping', 'tiles are slipping', 'tiles falling', 'tiles coming off', 'tiles coming loose',
    'tiles have slipped', 'tiles have come off', 'tiles blown off', 'tiles missing',
    'slates slipping', 'slates coming off', 'slates missing', 'slates blown off',
  ))
    return 'roof-repair';

  // Reroofing (generic)
  if (has(text, 'reroofing'))
    return 'reroofing';

  // Gutter / fascia / soffit
  if (has(text, 'gutter', 'guttering', 'fascia', 'soffit', 'bargeboards', 'bargeboard', 'uPVC', 'upvc', 'downpipe', 'rainwater pipe', 'rainwater goods'))
    return 'gutter-fascia-soffit';

  // Solar panels
  if (has(text, 'solar', 'solar panel', 'pv panel', 'photovoltaic'))
    return 'solar-panels';

  // Rendering
  if (has(text, 'render', 'rendering', 'k-rend', 'krend', 'monocouche', 'silicone render', 'sand and cement', 'tyrolean', 'pebbledash', 'roughcast', 'external insulation', 'ewi', 'external wall insulation'))
    return 'rendering';

  // Painting / decorating
  if (has(text, 'paint', 'painting', 'decorating', 'exterior paint', 'external paint', 'masonry paint', 'redecorate', 'repaint'))
    return 'painting-decorating';

  // Repointing / brickwork
  if (has(text, 'repoint', 'repointing', 'pointing', 'brickwork', 'masonry', 'tuckpointing', 'mortar', 'brick repair', 'stonework', 'stone repair', 'flintwork', 'bricklayer', 'bricklayers', 'brickies', 'brickie'))
    return 'repointing';

  // Loft conversion — check BEFORE windows/doors so "dormer window" doesn't fall into windows-doors
  if (has(text,
    'loft conversion', 'loft room', 'loft extension', 'dormer loft', 'dormer window', 'dormer', 'velux', 'mansard',
    // Natural customer language — "room in the roof" / "room in the loft"
    'room in the roof', 'room in the loft', 'room in the attic', 'room in the roof space',
    'converting the loft', 'converting the attic', 'converting the roof space',
    'loft into a room', 'attic into a room', 'roof space into a room',
    'putting a room in the roof', 'putting a room in the loft', 'putting a room in the attic',
  ))
    return 'loft-conversion';

  // Windows / doors
  if (has(text, 'window', 'windows', 'door', 'doors', 'glazing', 'double glazing', 'window replacement', 'window installation', 'window fitting'))
    return 'windows-doors';

  // Extension
  if (has(text, 'extension', 'house extension', 'single storey extension', 'two storey extension', 'rear extension', 'side extension', 'side return', 'wraparound', 'wrap around', 'orangery', 'sunroom'))
    return 'extension';

  // New build
  if (has(text, 'new build', 'new-build', 'new house', 'new development', 'self build', 'self-build', 'plot', 'groundwork', 'foundations'))
    return 'new-build';

  // Commercial construction
  if (has(text, 'commercial', 'office block', 'office building', 'retail unit', 'shop fit', 'shopfront', 'hotel', 'school', 'hospital', 'care home', 'block of flats', 'apartment block'))
    return 'commercial-construction';

  // Industrial
  if (has(text, 'industrial', 'factory', 'warehouse', 'plant', 'industrial unit', 'shed', 'hangar'))
    return 'industrial';

  // Heritage / restoration
  // Heritage / restoration — use hasWord() for short terms that could appear
  // as substrings of unrelated words (e.g. "oast" inside "toast").
  if (
    has(text, 'heritage', 'listed building', 'conservation area', 'historic', 'restoration', 'barn conversion', 'period property', 'victorian', 'edwardian', 'georgian') ||
    hasWord(text, 'listed', 'oast', 'church', 'chapel')
  )
    return 'heritage-restoration';

  // Demolition
  if (has(text,
    'demolition', 'demolish', 'knock down', 'knocked down', 'strip out',
    // Natural customer language — "-ing" forms and informal phrasing
    'knocking down', 'knocking it down', 'knocking the', 'pulling down', 'pulling it down',
    'tearing down', 'tearing it down', 'taking down', 'taking it down', 'taking the building down',
    'taking the old', 'coming down', 'being knocked down', 'being pulled down', 'being demolished',
    // "having it knocked down", "having the house knocked down", "getting it knocked down"
    'having it knocked', 'having the house knocked', 'having the property knocked',
    'getting it knocked', 'getting the house knocked', 'getting knocked down',
  ))
    return 'demolition';

  // Scaffolding hire / general access
  if (has(text, 'scaffold hire', 'hire scaffold', 'scaffolding hire', 'hire scaffolding', 'access scaffold', 'access platform', 'working platform', 'general access'))
    return 'scaffolding-hire';

  // Generic roof access (after all specific roof types)
  if (has(text, 'roof', 'roofing', 'roofer', 'roof access'))
    return 'roof-access';

  return 'unknown';
}

// ─── PROJECT TYPE MAPPING ─────────────────────────────────────────────────────

function workToProjectTypes(work: WorkCategory): ProjectType[] {
  const map: Record<WorkCategory, ProjectType[]> = {
    'roof-replacement':       ['roofing'],
    'roof-repair':            ['roofing'],
    'reroofing':              ['roofing'],
    'roof-access':            ['roofing'],
    'gutter-fascia-soffit':   ['access-maintenance'],
    'rendering':              ['refurbishment'],
    'painting-decorating':    ['access-maintenance'],
    'repointing':             ['repointing'],
    'brickwork-masonry':      ['repointing'],
    'chimney':                ['chimney'],
    'windows-doors':          ['window-door'],
    'extension':              ['extension'],
    'loft-conversion':        ['loft-conversion'],
    'new-build':              ['new-build'],
    'demolition':             ['demolition'],
    'commercial-construction':['commercial-development'],
    'industrial':             ['industrial'],
    'heritage-restoration':   ['heritage-listed'],
    'solar-panels':           ['solar-energy'],
    'emergency-storm':        ['emergency'],
    'temporary-roof':         ['temporary-protection'],
    'scaffolding-hire':       ['access-maintenance'],
    'unknown':                [],
  };
  return map[work] ?? [];
}

// ─── ACCESS TARGET INFERENCE ─────────────────────────────────────────────────

function inferAccessTarget(work: WorkCategory, scope: ProjectScope): AccessTarget {
  switch (work) {
    case 'roof-replacement':
    case 'roof-repair':
    case 'reroofing':
    case 'roof-access':
      return 'roof-surface';
    case 'gutter-fascia-soffit':
      return 'gutter-fascia';
    case 'chimney':
      return 'chimney-stack';
    case 'windows-doors':
      return 'window-level';
    case 'rendering':
    case 'painting-decorating':
    case 'repointing':
    case 'brickwork-masonry':
      if (scope.elevations.length > 1) return 'multiple-areas';
      return 'elevation-surface';
    case 'loft-conversion':
    case 'extension':
      return 'multiple-areas';
    case 'new-build':
    case 'commercial-construction':
    case 'industrial':
      return 'full-building';
    case 'solar-panels':
      return 'roof-surface';
    case 'emergency-storm':
    case 'temporary-roof':
      return 'roof-surface';
    case 'heritage-restoration':
      return 'multiple-areas';
    default:
      return 'unknown';
  }
}

// ─── WORKING LEVEL INFERENCE ─────────────────────────────────────────────────

function inferWorkingLevel(work: WorkCategory, scope: ProjectScope): WorkingLevel {
  // If storeys are known, use them to refine
  const twoPlus = scope.storeys === 'two' || scope.storeys === 'three-plus';

  switch (work) {
    case 'roof-replacement':
    case 'roof-repair':
    case 'reroofing':
    case 'roof-access':
    case 'solar-panels':
    case 'temporary-roof':
    case 'emergency-storm':
      return twoPlus ? 'roof-ridge' : 'roof-eaves';
    case 'gutter-fascia-soffit':
      return 'gutter-fascia';
    case 'chimney':
      return 'chimney';
    case 'windows-doors':
      return scope.storeys === 'single' ? 'first-floor' : 'second-floor';
    case 'rendering':
    case 'painting-decorating':
    case 'repointing':
    case 'brickwork-masonry':
      if (scope.storeys === 'single') return 'first-floor';
      if (scope.storeys === 'two') return 'second-floor';
      if (scope.storeys === 'three-plus') return 'full-height';
      return 'varies';
    case 'loft-conversion':
      return 'roof-ridge';
    case 'extension':
      return 'roof-eaves';
    case 'new-build':
    case 'commercial-construction':
    case 'industrial':
    case 'heritage-restoration':
      return 'full-height';
    default:
      return 'unknown';
  }
}

// ─── SCOPE EXTRACTION ────────────────────────────────────────────────────────

function extractBuildingType(text: string): BuildingType {
  // Semi-detached must be checked before detached (substring overlap)
  if (has(text, 'semi-detached', 'semi detached', 'semi house', 'semi property', 'three-bed semi', 'three bed semi', '3 bed semi', 'four-bed semi', '4 bed semi', 'two-bed semi', '2 bed semi', 'semi ') || /\bsemi\b/.test(text)) return 'semi-detached';
  // 'detached' alone (e.g. quick-answer button label) must match after semi-detached guard.
  // Also matches 'detached house', 'detached property', 'detached home', ' detached '.
  if (has(text, 'detached house', 'detached property', 'detached home', 'detached bungalow', ' detached ') || /\bdetached\b/.test(text)) return 'detached';
  if (has(text, 'end of terrace', 'end-of-terrace', 'end terrace')) return 'end-of-terrace';
  if (has(text, 'terraced house', 'terraced property', 'terrace house', 'mid terrace', 'mid-terrace', 'terraced')) return 'terraced';
  if (has(text, 'bungalow')) return 'bungalow';
  if (has(text, 'flat ', 'apartment', 'maisonette', 'block of flats', 'apartment block') || /\bflat\b/.test(text)) return 'flat';
  if (has(text, 'listed building', 'listed property', 'grade i', 'grade ii', 'grade 1', 'grade 2')) return 'listed';
  if (has(text, 'barn', 'oast', 'oast house', 'farm building', 'agricultural')) return 'barn';
  if (has(text, 'factory', 'warehouse', 'industrial unit', 'industrial building')) return 'industrial';
  // 'commercial' alone (e.g. quick-answer button label) must match.
  // Also matches commercial property type chip answers from the commercial branch.
  if (has(text, 'office', 'office building', 'retail', 'shop', 'commercial building', 'commercial property', 'hotel', 'school', 'hospital', 'care home', 'commercial', 'mixed-use', 'mixed use', 'hospitality')) return 'commercial';
  if (has(text, 'warehouse', 'industrial unit', 'industrial building', 'factory')) return 'industrial';
  // Generic "house" / "home" / "property" → unknown (could be any domestic type)
  return 'unknown';
}

/**
 * Detect whether the customer's raw message contains an explicit domestic/
 * residential correction signal — i.e. they are telling us it's their home.
 * Used by interpretInput() to detect domestic corrections without corrupting
 * the buildingType extraction (which must not overwrite 'semi-detached' with
 * 'detached' just because the customer says "I live there").
 */
function hasDomesticCorrectionSignal(text: string): boolean {
  return has(text,
    'my house', 'my home', 'my property', 'our house', 'our home', 'our property',
    'i live there', 'i live here', 'we live there', 'we live here',
    "it's my house", "it's my home", "it's my property",
    "it's our house", "it's our home", "it's our property",
    'residential property', 'residential house', 'domestic property', 'domestic house',
    'private house', 'private property', 'private residence',
    'it is my house', 'it is my home', 'it is my property',
    'it is our house', 'it is our home', 'it is our property',
    "it's a house", "it's a home", 'it is a house', 'it is a home',
    'just a house', 'just a home', 'just my house', 'just my home',
    'normal house', 'normal home', 'ordinary house', 'ordinary home',
    'family home', 'family house',
    'no customers', 'no staff', 'no public', 'not commercial', 'not a business',
    'not a commercial', 'not industrial', 'not a shop', 'not an office',
  );
}

function extractStoreys(text: string): Storeys {
  if (has(text, 'single storey', 'one storey', '1 storey', 'single-storey', 'bungalow', 'single story', 'one story', '1 story', 'single level', 'one level', '1 level')) return 'single';
  // Check three-plus BEFORE two — when a message mentions both (e.g. "three-storey house
  // but the rear extension is only two storeys"), the main building's count wins.
  if (has(text, 'three storey', '3 storey', 'three-storey', '3-storey', 'three floors', '3 floors', 'four storey', '4 storey', 'five storey', 'multi-storey', 'multi storey', 'three stories', '3 stories', 'four stories', '4 stories', 'three or more', '3 or more', 'three levels', '3 levels', 'three floor', '3 floor', 'four levels', '4 levels', 'four floor', '4 floor', 'five levels', '5 levels', 'five floor', '5 floor')) return 'three-plus';
  if (has(text, 'two storey', '2 storey', 'two-storey', '2-storey', 'double storey', 'two floors', '2 floors', 'two floor', 'two stories', '2 stories', 'two story', '2 story', 'two levels', '2 levels', 'two level', '2 level')) return 'two';
  return 'unknown';
}

function extractElevations(text: string): Elevation[] {
  const elevations: Elevation[] = [];

  const allFour = has(text, 'all four', 'all 4', 'all sides', 'all elevations', 'all around', 'all the way round', 'full wrap', 'wraparound', 'wrap around', 'whole house', 'whole property', 'entire house', 'entire property', 'all of the house', 'all of the property');
  if (allFour) return ['all-four'];

  const front = has(text, 'front', 'front elevation', 'front of the house', 'front of the property', 'front face');
  const rear  = has(text, 'rear', 'back', 'back of the house', 'back of the property', 'rear elevation', 'rear of the');
  const left  = has(text, 'left side', 'left elevation', 'left hand side', 'left-hand side', 'lhs', 'the left');
  const right = has(text, 'right side', 'right elevation', 'right hand side', 'right-hand side', 'rhs', 'the right');
  const both  = has(text, 'both sides', 'either side', 'each side', 'side elevations', 'both elevations');
  // "the side" / "a side" without left/right specified → treat as left (will be refined later)
  const sideUnspecified = !left && !right && !both && has(text, 'the side', 'a side', 'one side', 'side of the house', 'side of the property', 'side of my house');

  if (front) elevations.push('front');
  if (rear)  elevations.push('rear');
  if (both) {
    if (!elevations.includes('left'))  elevations.push('left');
    if (!elevations.includes('right')) elevations.push('right');
  } else {
    if (left)  elevations.push('left');
    if (right) elevations.push('right');
    if (sideUnspecified) elevations.push('left'); // placeholder — will be clarified
  }

  if (elevations.length === 0) return [];
  if (elevations.length === 4) return ['all-four'];
  if (elevations.length > 1)   return ['multiple', ...elevations] as Elevation[];
  return elevations;
}

function extractAccessRoutes(text: string): AccessRoute[] {
  const routes: AccessRoute[] = [];
  if (has(text, 'no side access', 'no access down the side', 'no side passage', 'no side gate', 'no side path')) routes.push('no-side-access');
  if (has(text,
    'narrow passage', 'narrow side passage', 'narrow side access', 'narrow gap', 'tight passage', 'tight access', 'narrow alley',
    // Natural customer language — "not much room" / "very tight" / "only just fits"
    'not much room down the side', 'not much room on the side', 'not much room at the side',
    'very tight down the side', 'very tight on the side', 'tight down the side',
    'only just fits down the side', 'barely fits down the side',
    'limited room down the side', 'limited space down the side',
    'not a lot of room down the side', 'not a lot of space down the side',
  )) routes.push('narrow-passage');
  if (has(text, 'side access', 'side gate', 'side path', 'side passage', 'side of the house', 'side of the property',
      'good access', 'good side access', 'clear access', 'easy access', 'no problem with access', 'access is fine', 'access is good')) {
    if (!routes.includes('narrow-passage') && !routes.includes('no-side-access')) routes.push('side-access');
  }
  if (has(text, 'rear access', 'back access', 'access to the rear', 'access to the back', 'rear gate', 'back gate')) routes.push('rear-access');
  if (has(text, 'through the house', 'through the property', 'through property', 'through the building')) routes.push('through-property');
  if (has(text, 'restricted access', 'difficult access', 'limited access', 'access issues', 'access problem', 'access challenge')) routes.push('restricted');
  if (has(text, 'gate', 'gates', 'gated')) {
    if (!routes.some(r => r === 'rear-access' || r === 'side-access')) routes.push('gate-access');
  }
  if (has(text, 'road closure', 'highway', 'pavement', 'footpath', 'public footpath', 'traffic management', 'skip permit', 'scaffolding licence')) routes.push('road-closure-likely');
  return routes;
}

function extractFeatures(text: string): ScopeFeature[] {
  const features: ScopeFeature[] = [];

  // Negation guard: "there is no conservatory", "no chimney", "without a garage" etc.
  // Check for explicit negation immediately before the feature word.
  // Pattern: (no|not|without|there is no|there isn't a|there are no|doesn't have|does not have|haven't got|don't have) + feature
  function isNegated(featureTerm: string): boolean {
    const negationPattern = new RegExp(
      '(\\bno\\b|\\bnot\\b|\\bwithout\\b|there is no|there isn.?t a|there are no|doesn.?t have|does not have|haven.?t got|don.?t have|no longer|isn.?t a|is not a|are not|aren.?t).{0,20}' +
      featureTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    return negationPattern.test(text);
  }

  if (has(text, 'conservatory') && !isNegated('conservatory')) features.push('conservatory');
  if (has(text, 'extension', 'house extension', 'rear extension', 'side extension') && !isNegated('extension')) features.push('extension');
  if (has(text, 'garage', 'integral garage', 'attached garage') && !isNegated('garage')) features.push('garage');
  if (has(text, 'outbuilding', ' shed ', 'workshop', ' store ', 'outhouse') && !isNegated('outbuilding') && !isNegated('shed') && !isNegated('workshop')) features.push('outbuilding');
  if (has(text, 'bay window', 'bay windows', 'bay front') && !isNegated('bay window')) features.push('bay-window');
  if (has(text, 'porch', 'canopy', 'entrance canopy') && !isNegated('porch') && !isNegated('canopy')) features.push('porch');
  if (has(text, 'flat roof', 'flat-roof', 'flat roofed') && !isNegated('flat roof')) features.push('flat-roof');
  if (has(text, 'dormer', 'dormer window', 'dormer loft') && !isNegated('dormer')) features.push('dormer');
  if (has(text, 'balcony', 'roof terrace', 'roof-terrace') && !isNegated('balcony') && !isNegated('roof terrace')) features.push('balcony');
  if (has(text, 'narrow passage', 'narrow side', 'tight passage')) features.push('narrow-passage');
  if (has(text, 'next to the road', 'on the road', 'roadside', 'busy road', 'main road', 'highway', 'pavement', 'footpath')) features.push('highway-proximity');
  if (has(text, 'neighbour', 'neighboring', 'neighbouring', 'party wall', 'shared wall', 'adjacent property', 'next door')) features.push('neighbour-proximity');
  return features;
}

// ─── MISSING FIELDS & NEXT QUESTION ──────────────────────────────────────────

function extractRoofType(text: string): RoofType {
  if (has(text, 'mansard')) return 'mansard';
  if (has(text, 'hipped roof', 'hip roof', 'hipped')) return 'hipped';
  if (has(text, 'gable', 'gable end', 'gable roof')) return 'gable';
  // felt before flat — "torch-on felt flat roof" should resolve to felt
  if (has(text, 'felt roof', 'torch-on felt', 'torch on felt', 'felt flat', 'mineral felt')) return 'felt';
  if (has(text, 'flat roof', 'flat-roof', 'flat roofed', 'flat roofing')) return 'flat';
  if (has(text, 'slate roof', 'slate tiles', 'natural slate', 'welsh slate', 'slates')) return 'slate';
  if (has(text, 'concrete tile', 'clay tile', 'interlocking tile', 'plain tile', 'pantile', 'roof tiles', 'tiled roof')) return 'tile';
  if (has(text, 'metal roof', 'standing seam', 'corrugated metal', 'zinc roof', 'copper roof', 'lead roof')) return 'metal';
  if (has(text, 'pitched roof', 'pitched', 'pitched roofing')) return 'pitched';
  return 'unknown';
}

function extractTimescale(text: string): Timescale {
  if (has(text,
    'asap', 'as soon as possible', 'urgently', 'urgent', 'immediately', 'right away', 'straight away',
    'this week', 'today', 'tomorrow', 'next week', 'as soon as', 'need it now', 'need it asap',
    'emergency', 'storm', 'dangerous', 'unsafe',
  )) return 'immediate';
  if (has(text,
    'this month', 'next month', 'within the month', 'in the next few weeks', 'few weeks',
    'couple of weeks', 'a few weeks', 'in a few weeks', 'within a month', 'within 4 weeks',
    'within the next month', 'in the next month',
  )) return 'within-month';
  if (has(text,
    'a few months', 'few months', 'in a few months', 'couple of months', 'a couple of months',
    'later this year', 'next year', 'spring', 'summer', 'autumn', 'winter',
    'planning ahead', 'planning for', 'planning to', 'getting quotes', 'getting prices',
    'just enquiring', 'just asking', 'just getting an idea', 'just looking',
    'not for a while', 'not yet', 'not urgent',
  )) return 'planned';
  if (has(text,
    'flexible', 'no rush', 'whenever', 'when you can', 'when you are free', 'no fixed date',
    'no particular date', 'no specific date', 'anytime', 'any time',
  )) return 'flexible';
  return 'unknown';
}

function extractOccupiedStatus(text: string): OccupiedStatus {
  if (has(text,
    'empty property', 'empty house', 'vacant', 'unoccupied', 'no one living there',
    'nobody living there', 'no one in', 'nobody in', 'not occupied', 'currently empty',
    'between tenants', 'between lets', 'void property',
  )) return 'unoccupied';
  if (has(text,
    'partially occupied', 'partly occupied', 'some rooms', 'some areas',
    'still using', 'still living in part', 'still working in part',
  )) return 'partially';
  if (has(text,
    'we live there', 'we are living there', "we're living there", 'i live there',
    'family living there', 'tenants in', 'tenants living', 'occupied', 'people living',
    'people in the property', 'residents', 'still occupied', 'lived in',
    "we'll be in", 'we will be in', "we're in", 'we are in',
    'kids at home', 'children at home', 'elderly', 'vulnerable',
    'school is open', 'school will be open', 'care home is open', 'patients',
    'hospital is open', 'hotel guests', 'guests staying',
  )) return 'occupied';
  return 'unknown';
}

/**
 * Extract site type from text signals only.
 * Does NOT infer from buildingType or work — that inference happens in
 * interpretInput() where the existing scope is available, so we only
 * infer when siteType is still unknown (never overwrite a known value).
 */
function extractSiteType(text: string): SiteType {
  // Domestic/residential signals are checked FIRST so that phrases like
  // "not commercial, it's my house" return 'domestic' rather than 'commercial'.
  // Explicit customer statements about their own home override any incidental
  // mention of commercial/industrial vocabulary in the same message.
  if (has(text,
    'my house', 'my home', 'my property', 'our house', 'our home', 'our property',
    'i live there', 'i live here', 'we live there', 'we live here',
    "it's my house", "it's my home", "it's my property",
    "it's our house", "it's our home", "it's our property",
    'residential property', 'residential house', 'domestic property', 'domestic house',
    'private house', 'private property', 'private residence',
    'it is my house', 'it is my home', 'it is my property',
    'it is our house', 'it is our home', 'it is our property',
    "it's a house", "it's a home", 'it is a house', 'it is a home',
    'just a house', 'just a home', 'just my house', 'just my home',
    'normal house', 'normal home', 'ordinary house', 'ordinary home',
    'family home', 'family house', 'residential', 'domestic',
    'no customers', 'no staff', 'no public', 'not commercial', 'not a business',
    'not a commercial', 'not industrial', 'not a shop', 'not an office',
    // Storey + property-type combinations that confirm domestic context
    // (e.g. "my two-storey house" — "my house" is not a substring of that)
    'storey house', 'storey semi', 'storey detached', 'storey terraced',
    'storey bungalow', 'storey flat', 'storey property', 'storey home',
  )) return 'domestic';
  if (has(text, 'school', 'academy', 'college', 'university', 'nursery', 'primary school', 'secondary school')) return 'school';
  if (has(text, 'care home', 'nursing home', 'residential home', 'sheltered housing', 'retirement home', 'assisted living')) return 'care-home';
  if (has(text, 'hospital', 'nhs', 'clinic', 'medical centre', 'health centre', 'surgery')) return 'hospital';
  if (has(text, 'hotel', "b&b", 'bed and breakfast', 'guest house', 'guesthouse', 'airbnb', 'holiday let')) return 'hotel';
  if (has(text, 'retail', 'shop', 'store ', 'supermarket', 'shopping centre')) return 'retail';
  if (has(text, 'office', 'office block', 'office building', 'business park', 'co-working')) return 'office';
  if (has(text, 'listed building', 'listed property', 'conservation area', 'heritage', 'historic building', 'church', 'chapel', 'grade i', 'grade ii', 'grade 1', 'grade 2')) return 'heritage';
  return 'unknown';
}

/**
 * Infer site type from building type and work category when no explicit
 * text signal was present. Only called when siteType is still 'unknown'.
 */
function inferSiteTypeFromContext(buildingType: BuildingType, work: WorkCategory): SiteType {
  if (buildingType === 'industrial' || work === 'industrial') return 'industrial';
  if (buildingType === 'commercial' || work === 'commercial-construction') return 'commercial';
  if (['detached', 'semi-detached', 'terraced', 'end-of-terrace', 'bungalow', 'flat', 'maisonette'].includes(buildingType)) return 'domestic';
  return 'unknown';
}


/**
 * Determine which fields are still unknown, in priority order for the given work type.
 */
function getMissingFields(work: WorkCategory, scope: ProjectScope, hasLocation: boolean): MissingField[] {
  const missing: MissingField[] = [];

  if (!hasLocation) missing.push('location');
  if (work === 'unknown') { missing.push('work-type'); return missing; }

  // Emergency — no questions, go straight to human contact
  if (work === 'emergency-storm') return missing;

  // Work-specific missing field priorities
  switch (work) {
    case 'roof-replacement':
    case 'roof-repair':
    case 'reroofing':
    case 'roof-access':
    case 'solar-panels':
    case 'temporary-roof':
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.buildingType === 'unknown') missing.push('building-type');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'gutter-fascia-soffit':
      if (scope.elevations.length === 0) missing.push('elevations');
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'chimney':
      missing.push('chimney-scope'); // always ask: chimney-only or wider roof work?
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'rendering':
    case 'painting-decorating':
    case 'repointing':
    case 'brickwork-masonry':
      if (scope.elevations.length === 0) missing.push('elevations');
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.buildingType === 'unknown') missing.push('building-type');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'windows-doors':
      missing.push('window-scope'); // which windows / which level?
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'extension':
    case 'loft-conversion':
      missing.push('extension-scope'); // new build, existing, or both?
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'new-build':
    case 'demolition':
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'commercial-construction':
    case 'industrial':
      // Commercial/industrial: gather property type, access, storeys via normal flow
      if (scope.buildingType === 'unknown') missing.push('commercial-property-type');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      if (scope.storeys === 'unknown') missing.push('storeys');
      break;

    case 'heritage-restoration':
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.accessRoutes.length === 0) missing.push('access-routes');
      break;

    case 'emergency-storm':
      // For emergency, don't ask questions — go straight to human contact
      break;

    default:
      if (scope.storeys === 'unknown') missing.push('storeys');
      if (scope.elevations.length === 0) missing.push('elevations');
      break;
  }

  return missing;
}

// ─── CONTEXTUAL QUESTION HELPERS ─────────────────────────────────────────────

/**
 * Build a short property context prefix for use in questions.
 * e.g. "your two-storey semi-detached" or "the property"
 */
export function buildPropertyContext(scope: ProjectScope): string {
  const parts: string[] = [];
  if (scope.storeys !== 'unknown') {
    const stLabels: Record<string, string> = {
      'single': 'single-storey', 'two': 'two-storey', 'three-plus': 'three-plus-storey',
    };
    parts.push(stLabels[scope.storeys] ?? scope.storeys);
  }
  if (scope.buildingType !== 'unknown') {
    const btLabels: Record<string, string> = {
      'detached': 'detached', 'semi-detached': 'semi-detached', 'terraced': 'terraced',
      'end-of-terrace': 'end-of-terrace', 'bungalow': 'bungalow', 'flat': 'flat',
      'maisonette': 'maisonette', 'commercial': 'commercial property',
      'industrial': 'industrial property', 'barn': 'barn', 'listed': 'listed building',
      'other': 'property',
    };
    parts.push(btLabels[scope.buildingType] ?? scope.buildingType);
  }
  if (parts.length === 0) return 'the property';
  return `your ${parts.join(' ')}`;
}

/**
 * Select the single most useful next question from the missing fields list.
 * Questions reference what is already known to feel natural and contextual.
 * Consequence follow-up questions take priority over generic missing-field questions.
 * Returns null if nothing critical is missing.
 */
function selectNextQuestion(
  missing: MissingField[],
  work: WorkCategory,
  scope: ProjectScope,
  consequences: Consequence[],
  askedFields?: Set<string>,
): NextQuestion | null {
  if (missing.length === 0 && consequences.length === 0) return null;

  const propCtx = buildPropertyContext(scope);

  // ── Consequence follow-up questions take highest priority ─────────────────
  // Find the highest-priority consequence that has a follow-up question
  // and whose consequence ID hasn't already been asked.
  for (const consequence of consequences) {
    if (!consequence.followUpQuestion) continue;
    // Use consequence ID as the deduplication key (not the generic field name)
    // so consequence questions don't collide with generic question suppression.
    const consequenceKey = `consequence:${consequence.id}`;
    if (askedFields && askedFields.has(consequenceKey)) continue;
    return {
      ...consequence.followUpQuestion,
      field: consequenceKey as never,
    };
  }

  if (missing.length === 0) return null;

  // Work type is always first
  if (missing.includes('work-type')) {
    return {
      field: 'work-type',
      question: 'What type of work are you having done?',
      options: ['Roofing', 'Rendering', 'Painting / decorating', 'Gutters / fascia', 'Chimney', 'Windows', 'Extension', 'Something else'],
    };
  }

  // Location is always second
  if (missing.includes('location')) {
    return {
      field: 'location',
      question: 'Where is the property? We cover Kent, South East London, Central London, Essex & Thurrock, Surrey and West Sussex.',
    };
  }

  // Work-specific question priority
  if (missing.includes('chimney-scope')) {
    return {
      field: 'chimney-scope',
      question: 'Is the work just to the chimney, or does it also involve the surrounding roof area?',
      options: ['Chimney only', 'Chimney and roof area', 'Not sure yet'],
    };
  }

  if (missing.includes('window-scope')) {
    return {
      field: 'window-scope',
      question: `Which windows on ${propCtx} need access — is it all floors, just upstairs, or specific windows?`,
      options: ['All floors', 'Ground floor only', 'First floor / upstairs only', 'Specific windows'],
    };
  }

  if (missing.includes('extension-scope')) {
    return {
      field: 'extension-scope',
      question: 'Does the scaffolding need to cover the new extension, the existing building, or both?',
      options: ['New extension only', 'Existing building only', 'Both'],
    };
  }

  if (missing.includes('temporary-roof-needed')) {
    return {
      field: 'temporary-roof-needed',
      question: 'Will the roof be open to the weather during the work, or do you need weather protection over the scaffold?',
      options: ['Yes, weather protection needed', 'No, standard roofing access only', 'Not sure yet'],
    };
  }

  // Elevations before storeys for rendering/painting (most impactful)
  if (missing.includes('elevations') && (work === 'rendering' || work === 'painting-decorating' || work === 'repointing' || work === 'gutter-fascia-soffit')) {
    const q = propCtx !== 'the property'
      ? `Which sides of ${propCtx} need access?`
      : 'Which sides of the property need access?';
    return {
      field: 'elevations',
      question: q,
      options: ['Front only', 'Rear only', 'Front and rear', 'All four sides', 'Not sure yet'],
    };
  }

  if (missing.includes('storeys')) {
    const q = scope.buildingType !== 'unknown'
      ? `How many storeys is ${propCtx}?`
      : 'How many storeys is the property?';
    return {
      field: 'storeys',
      question: q,
      options: ['Single storey / bungalow', 'Two storey', 'Three or more storeys'],
    };
  }

  if (missing.includes('elevations')) {
    const q = propCtx !== 'the property'
      ? `Which sides of ${propCtx} need scaffold access?`
      : 'Which sides of the property need scaffold access?';
    return {
      field: 'elevations',
      question: q,
      options: ['Front only', 'Rear only', 'Front and rear', 'All four sides', 'Not sure yet'],
    };
  }

  if (missing.includes('commercial-property-type')) {
    return {
      field: 'commercial-property-type',
      question: 'What type of commercial property is it?',
      options: ['Warehouse / industrial unit', 'Office building', 'Retail / shop', 'Hotel / hospitality', 'School / college', 'Care home', 'Mixed-use building', 'Other commercial'],
    };
  }

  if (missing.includes('building-type')) {
    return {
      field: 'building-type',
      question: 'What type of property is it?',
      options: ['Detached', 'Semi-detached', 'Terraced / end of terrace', 'Bungalow', 'Flat / apartment', 'Commercial', 'Other'],
    };
  }

  if (missing.includes('access-routes')) {
    const q = propCtx !== 'the property'
      ? `Is there side access to ${propCtx}, or any access restrictions we should know about?`
      : 'Is there side access to the property, or any access restrictions we should know about?';
    return {
      field: 'access-routes',
      question: q,
      options: ['Side access available', 'Narrow side passage', 'No side access', 'Rear access only', 'Not sure'],
    };
  }

  return null;
}

// ─── CONSEQUENCE DETECTION ENGINE ────────────────────────────────────────────

/**
 * A detected consequence — a combination of known facts that changes what
 * matters about the job, what needs asking, or what needs flagging.
 *
 * The consequence engine reasons the way an experienced scaffolder would:
 * "What does this new information change? What does it make relevant?"
 *
 * RULES:
 * - Never claim a definite scaffold solution from a consequence alone.
 * - Use hedged language: "may affect", "could mean", "worth checking".
 * - Only fire when the combination is genuinely present in the scope.
 * - Each consequence fires at most once per conversation (suppressed by emittedNotes).
 */
export interface Consequence {
  /** Stable identifier — used for deduplication */
  id: string;
  /**
   * Natural customer-facing note explaining the implication.
   * Must use hedged language. Never claim a definite solution.
   */
  note: string;
  /**
   * Optional follow-up question more specific than the generic missing-fields
   * question. When present, this takes priority in selectNextQuestion().
   */
  followUpQuestion?: NextQuestion;
  /**
   * Priority — higher-priority consequences surface their question first.
   * 1 = highest (safety/access-critical), 5 = lowest (nice-to-know).
   */
  priority: 1 | 2 | 3 | 4 | 5;
}

/**
 * Analyse the current scope and work category to detect consequences —
 * combinations of facts that change what matters about the job.
 *
 * Returns consequences in priority order (highest first).
 * Each consequence fires only when its triggering combination is present.
 */
export function detectConsequences(work: WorkCategory, scope: ProjectScope): Consequence[] {
  const consequences: Consequence[] = [];
  const propCtx = buildPropertyContext(scope);

  // ── 1. HEIGHT + RESTRICTED ACCESS ────────────────────────────────────────
  // Three-plus storeys with restricted or no side access — access strategy
  // becomes critical before anything else.
  if (
    scope.storeys === 'three-plus' &&
    (scope.accessRoutes.includes('no-side-access') || scope.accessRoutes.includes('restricted'))
  ) {
    consequences.push({
      id: 'height-restricted-access',
      note: 'At three or more storeys with restricted access, the approach to erecting and loading the scaffold may need careful planning.',
      followUpQuestion: {
        field: 'access-routes',
        question: `With ${propCtx} at three or more storeys, how does the team get materials to the rear — is there any route around the building, or would everything need to go through the property?`,
        options: ['Route around the building', 'Through the property', 'No clear route yet', 'Not sure'],
      },
      priority: 1,
    });
  }

  // ── 2. REAR ELEVATION + CONSERVATORY ─────────────────────────────────────
  // Rear scaffold + conservatory — the conservatory may obstruct the standard
  // scaffold base and affect the design significantly.
  const hasRearWork = scope.elevations.includes('rear') || scope.elevations.includes('all-four') || scope.elevations.includes('multiple');
  if (hasRearWork && scope.features.includes('conservatory')) {
    consequences.push({
      id: 'rear-conservatory',
      note: 'A conservatory along the rear wall can affect how the scaffold is arranged — the team may need to work around or over it.',
      followUpQuestion: {
        field: 'features',
        question: 'Does the conservatory run the full width of the rear, or just part of it? And roughly how tall is it?',
        options: ['Full width of the rear', 'Part of the rear only', 'Not sure of the width'],
      },
      priority: 2,
    });
  }

  // ── 3. REAR ELEVATION + NARROW SIDE ACCESS ───────────────────────────────
  // Rear scaffold + narrow passage — getting materials to the rear may be
  // difficult or impossible through the passage.
  if (hasRearWork && scope.accessRoutes.includes('narrow-passage')) {
    consequences.push({
      id: 'rear-narrow-access',
      note: 'A narrow side passage can make it difficult to get scaffold materials to the rear. The team will need to assess whether the passage is wide enough.',
      followUpQuestion: {
        field: 'access-routes',
        question: 'Roughly how wide is the side passage? Even an approximate idea helps — for example, can a person walk through comfortably, or is it very tight?',
        options: ['Wide enough to walk through easily', 'Tight — person can squeeze through', 'Very narrow — barely passable', 'Not sure'],
      },
      priority: 2,
    });
  }

  // ── 4. PAVEMENT / HIGHWAY PROXIMITY ──────────────────────────────────────
  // Front scaffold on a property directly onto a pavement or road — a highway
  // licence is likely required and pedestrian management may be needed.
  const hasFrontWork = scope.elevations.includes('front') || scope.elevations.includes('all-four') || scope.elevations.includes('multiple');
  if (
    (hasFrontWork || work === 'roof-replacement' || work === 'roof-repair' || work === 'chimney') &&
    (scope.features.includes('highway-proximity') || scope.accessRoutes.includes('road-closure-likely'))
  ) {
    consequences.push({
      id: 'pavement-highway',
      note: 'Where a scaffold extends over a pavement or public footpath, a highway licence is usually required. Lead times for these can vary, so it is worth factoring this in.',
      followUpQuestion: {
        field: 'access-routes',
        question: 'Is there a pavement directly in front of the property that the scaffold would need to extend over?',
        options: ['Yes, scaffold would be over the pavement', 'No, there is a front garden / setback', 'Not sure'],
      },
      priority: 1,
    });
  }

  // ── 5. CHIMNEY + ROOF ACCESS ─────────────────────────────────────────────
  // Chimney work — the approach depends heavily on whether the chimney is
  // accessible from the roof or needs an independent scaffold.
  if (work === 'chimney') {
    const hasRoofAccess = scope.features.includes('dormer') || scope.roofType !== 'unknown';
    if (!hasRoofAccess) {
      consequences.push({
        id: 'chimney-roof-access',
        note: 'Chimney scaffolding can be done from a roof scaffold, a hanging scaffold off the chimney itself, or an independent tower — the best approach depends on the chimney height and roof type.',
        followUpQuestion: {
          field: 'chimney-scope',
          question: 'Is the chimney near the ridge of the roof, or is it lower down? And is the roof pitched or flat?',
          options: ['Near the ridge, pitched roof', 'Lower on the slope, pitched roof', 'Flat roof', 'Not sure'],
        },
        priority: 2,
      });
    }
  }

  // ── 6. ROOF WORK + FRAGILE / FLAT ROOF ───────────────────────────────────
  // Roof work on a flat roof — edge protection requirements differ from a
  // pitched roof and the scaffold design may need to account for this.
  const isRoofWork = ['roof-replacement', 'roof-repair', 'reroofing', 'roof-access', 'solar-panels', 'temporary-roof'].includes(work);
  if (isRoofWork && scope.roofType === 'flat') {
    consequences.push({
      id: 'flat-roof-edge-protection',
      note: 'Flat roofs require specific edge protection arrangements — the approach differs from a pitched roof and will need to be confirmed on site.',
      priority: 3,
    });
  }

  // ── 7. TEMPORARY ROOF + WEATHER PROTECTION ───────────────────────────────
  // Roof replacement where the roof will be open — weather protection may be
  // needed, especially for longer jobs or in exposed locations.
  if ((work === 'roof-replacement' || work === 'reroofing') && scope.roofType !== 'flat') {
    consequences.push({
      id: 'temporary-roof-weather',
      note: 'If the roof will be open to the weather during the work, a temporary roof system can protect the building. This is worth discussing with the team, particularly for longer jobs.',
      followUpQuestion: {
        field: 'temporary-roof-needed',
        question: 'Will the roof be fully stripped and open to the weather at any point, or is the work more localised? A temporary roof system may be worth considering.',
        options: ['Yes, full strip — weather protection needed', 'Localised repair only', 'Not sure yet'],
      },
      priority: 3,
    });
  }

  // ── 8. OCCUPIED PROPERTY + ACCESS / ENTRANCE ─────────────────────────────
  // Occupied property — the scaffold may affect the main entrance or windows,
  // which matters more when people are living or working there.
  if (scope.occupiedStatus === 'occupied') {
    const affectsEntrance = hasFrontWork || work === 'windows-doors';
    if (affectsEntrance) {
      consequences.push({
        id: 'occupied-entrance-access',
        note: 'As the property will be occupied, the team will need to ensure the main entrance remains accessible throughout the works.',
        followUpQuestion: {
          field: 'access-routes',
          question: 'Is the main entrance at the front of the property? The team will need to plan around keeping it accessible while the scaffold is up.',
          options: ['Yes, front entrance', 'Side or rear entrance', 'Multiple entrances'],
        },
        priority: 2,
      });
    }
  }

  // ── 9. NEIGHBOURING PROPERTY + BOUNDARY ──────────────────────────────────
  // Neighbour proximity — the scaffold may need to cross the boundary or
  // be tied to the neighbouring structure.
  if (scope.features.includes('neighbour-proximity')) {
    const hasLateralWork = scope.elevations.includes('left') || scope.elevations.includes('right') ||
      scope.elevations.includes('all-four') || scope.elevations.includes('multiple');
    if (hasLateralWork || work === 'rendering' || work === 'repointing' || work === 'painting-decorating') {
      consequences.push({
        id: 'neighbour-boundary',
        note: 'Where the scaffold is close to a neighbouring property, there may be party wall or boundary considerations. The team will discuss this with you.',
        followUpQuestion: {
          field: 'access-routes',
          question: 'How close is the neighbouring property — is there a gap between the buildings, or are they joined or very close together?',
          options: ['Detached — gap between buildings', 'Semi-detached or terraced — joined', 'Very close but separate', 'Not sure'],
        },
        priority: 3,
      });
    }
  }

  // ── 10. COMMERCIAL / PUBLIC ACCESS ───────────────────────────────────────
  // Commercial premises with public or employee access — the scaffold needs
  // to maintain safe access for customers and staff.
  if (scope.siteType === 'commercial' || scope.siteType === 'retail' || scope.siteType === 'office') {
    consequences.push({
      id: 'commercial-public-access',
      note: 'On commercial premises, the scaffold will need to maintain safe access for customers and staff throughout the works. The team will plan this with you.',
      followUpQuestion: {
        field: 'access-routes',
        question: 'Will the premises remain open to customers or staff during the works, or will it be closed?',
        options: ['Open throughout', 'Closed during works', 'Partially open', 'Not yet decided'],
      },
      priority: 2,
    });
  }

  // ── 11. HERITAGE / LISTED BUILDING + ATTACHMENT ──────────────────────────
  // Listed or heritage building — standard scaffold ties may not be permitted;
  // the attachment method needs specialist consideration.
  if (scope.buildingType === 'listed' || scope.siteType === 'heritage') {
    consequences.push({
      id: 'heritage-attachment',
      note: 'Listed buildings and heritage properties may have restrictions on how scaffold is attached to the structure. The team will advise on the appropriate approach.',
      priority: 2,
    });
  }

  // ── 12. DIFFICULT GROUND CONDITIONS ──────────────────────────────────────
  // Soft ground, slopes, or underground features — base plates and sole boards
  // may need special consideration.
  const hasDifficultGround = scope.features.includes('outbuilding') ||
    has(propCtx, 'barn') ||
    scope.accessRoutes.includes('restricted');
  if (hasDifficultGround && (work === 'new-build' || work === 'commercial-construction' || work === 'industrial')) {
    consequences.push({
      id: 'difficult-ground',
      note: 'Ground conditions can affect how the scaffold is founded. The team will assess this on site.',
      priority: 4,
    });
  }

  // ── 13. LARGE COMMERCIAL / INDUSTRIAL + DESIGN ───────────────────────────
  // Large or complex commercial/industrial jobs may require a scaffold design
  // or engineering input beyond a standard domestic erection.
  if (
    (work === 'commercial-construction' || work === 'industrial' || work === 'new-build') &&
    scope.storeys === 'three-plus'
  ) {
    consequences.push({
      id: 'large-commercial-design',
      note: 'Larger commercial and industrial projects at significant height may require a scaffold design or engineering input. The team will advise on what is needed.',
      priority: 3,
    });
  }

  // ── 14. THREE-PLUS STOREYS + FRONT ONTO ROAD ─────────────────────────────
  // High building directly onto a public road — height and public access
  // combine to make this a more complex situation.
  if (
    scope.storeys === 'three-plus' &&
    (scope.features.includes('highway-proximity') || scope.accessRoutes.includes('road-closure-likely'))
  ) {
    // Only add if pavement-highway consequence not already added
    if (!consequences.find(c => c.id === 'pavement-highway')) {
      consequences.push({
        id: 'height-highway',
        note: 'A tall building directly onto a public road or pavement may require traffic management or a highway licence in addition to the scaffold itself.',
        priority: 1,
      });
    }
  }

  // ── 15. EXTENSION + EXISTING BUILDING INTERFACE ──────────────────────────
  // Extension work — the scaffold may need to cover both the new extension
  // and the existing building at the interface.
  if (work === 'extension' || work === 'loft-conversion') {
    consequences.push({
      id: 'extension-interface',
      note: 'Where an extension meets the existing building, the scaffold may need to cover both the new structure and the existing wall at the junction.',
      followUpQuestion: {
        field: 'extension-scope',
        question: 'Does the scaffolding need to cover just the new extension, or does it also need to reach the existing building where they join?',
        options: ['New extension only', 'Extension and existing building junction', 'Full building wrap', 'Not sure yet'],
      },
      priority: 3,
    });
  }

  // Sort by priority (highest = lowest number first)
  return consequences.sort((a, b) => a.priority - b.priority);
}

// ─── ADVISORY NOTES ──────────────────────────────────────────────────────────

function buildAdvisoryNotes(work: WorkCategory, scope: ProjectScope): string[] {
  const notes: string[] = [];

  // Roof replacement — mention temporary roof option if not already in scope
  if ((work === 'roof-replacement' || work === 'reroofing') && !scope.features.includes('flat-roof')) {
    notes.push('If the roof will be open to the weather during the work, a temporary roof system may be worth discussing with the team.');
  }

  // Narrow passage — flag for the team
  if (scope.accessRoutes.includes('narrow-passage') || scope.features.includes('narrow-passage')) {
    notes.push('A narrow side passage may affect how the scaffold is erected. The team will assess this on site.');
  }

  // Conservatory at rear — flag for the team
  if (scope.features.includes('conservatory') && (scope.elevations.includes('rear') || scope.elevations.includes('all-four') || scope.elevations.includes('multiple'))) {
    notes.push('A rear conservatory may require a bespoke scaffold design. The team will assess this on site.');
  }

  // Highway proximity
  if (scope.features.includes('highway-proximity') || scope.accessRoutes.includes('road-closure-likely')) {
    notes.push('If the scaffold needs to extend over a pavement or road, a highway licence may be required. The team can advise.');
  }

  // Listed building
  if (scope.buildingType === 'listed' || scope.siteType === 'heritage') {
    notes.push('Listed buildings and heritage properties may have restrictions on how scaffold is attached. The team will advise on the appropriate approach.');
  }

  // No side access + all-four elevations
  if (scope.accessRoutes.includes('no-side-access') && scope.elevations.includes('all-four')) {
    notes.push('With no side access and all-four elevations required, the team will need to discuss the access strategy with you.');
  }

  // Occupied property — working hours and dust/noise
  if (scope.occupiedStatus === 'occupied') {
    notes.push('As the property will be occupied during the works, the team will discuss working hours and minimising disruption with you.');
  }

  // Sensitive sites — schools, care homes, hospitals
  if (scope.siteType === 'school') {
    notes.push('School sites require careful planning around term times, pupil safety zones, and site access. The team will discuss this with you.');
  }
  if (scope.siteType === 'care-home' || scope.siteType === 'hospital') {
    notes.push('Care homes and hospitals require a sensitive approach to minimise disruption to residents and patients. The team will plan accordingly.');
  }

  // Flat roof — different edge protection requirements
  if (scope.roofType === 'flat' || scope.features.includes('flat-roof')) {
    notes.push('Flat roofs require specific edge protection arrangements. The team will confirm the appropriate setup on site.');
  }

  // Timescale pressure — immediate but not emergency
  if (scope.timescale === 'immediate' && work !== 'emergency-storm') {
    notes.push('If this is time-sensitive, please call or WhatsApp us directly so we can check availability as quickly as possible.');
  }

  // Neighbour proximity — party wall / shared access considerations
  if (scope.features.includes('neighbour-proximity')) {
    notes.push('Where the scaffold is close to a neighbouring property, the team will discuss any party wall or shared access considerations with you.');
  }

  return notes;
}

// ─── HUMAN CONTACT RECOMMENDATION ────────────────────────────────────────────

function assessHumanContact(work: WorkCategory, scope: ProjectScope, missing: MissingField[]): { recommend: boolean; reason: string | null } {
  // Emergency always → human contact
  if (work === 'emergency-storm') {
    return { recommend: true, reason: 'Emergency and storm-damage situations require prompt assessment by the team. Please call or message us directly.' };
  }

  // Listed building → recommend human contact
  if (scope.buildingType === 'listed' || scope.siteType === 'heritage') {
    return { recommend: true, reason: 'Listed buildings and heritage properties often require a specialist approach. We recommend speaking with the team directly.' };
  }

  // Complex access combination
  if (scope.accessRoutes.includes('no-side-access') && scope.accessRoutes.includes('restricted')) {
    return { recommend: true, reason: 'The access constraints described suggest this project would benefit from a direct conversation with the team.' };
  }

  // Commercial / industrial — do NOT dead-end with a human-contact gate.
  // These projects gather details through the normal conversation flow
  // (property type, access, storeys) and then offer the enquiry form alongside
  // the option to call. Only heritage restoration remains a human-contact
  // recommendation because it requires specialist knowledge.
  if (work === 'heritage-restoration') {
    const conf = assessConfidence(work, scope, missing);
    if (conf === 'low') {
      return { recommend: false, reason: null };
    }
    return { recommend: true, reason: 'Heritage restoration projects often require a specialist approach. We recommend speaking with the team directly to discuss your requirements.' };
  }
  // commercial-construction and industrial: let the conversation gather details normally.

  // Sensitive sites — schools, care homes, hospitals always benefit from direct conversation
  if (scope.siteType === 'school' || scope.siteType === 'care-home' || scope.siteType === 'hospital') {
    return { recommend: true, reason: 'Sensitive sites such as schools, care homes and hospitals benefit from a direct conversation with the team to plan the work carefully.' };
  }

  // Too many unknowns for a complex project
  if (missing.length >= 4 && (work === 'new-build' || work === 'demolition')) {
    return { recommend: true, reason: 'This type of project benefits from a direct conversation with the team to ensure we understand the full scope.' };
  }

  return { recommend: false, reason: null };
}

// ─── CONFIDENCE ASSESSMENT ────────────────────────────────────────────────────

function assessConfidence(work: WorkCategory, scope: ProjectScope, missing: MissingField[]): BrainConfidence {
  if (work === 'emergency-storm') return 'emergency';
  if (work === 'unknown') return 'low';

  const criticalMissing = missing.filter(f => f !== 'access-routes' && f !== 'features');
  if (criticalMissing.length === 0) return 'high';
  if (criticalMissing.length <= 2) return 'medium';
  return 'low';
}

// ─── JOB SUMMARY BUILDER ─────────────────────────────────────────────────────

/**
 * Build a natural summary of the job as understood so far.
 * Returns null until at least work + one scope fact are known.
 * ONLY uses information the customer has actually stated — never invents details.
 * Uses hedged language where appropriate.
 *
 * Example output:
 * "So, you're looking at the rear elevation of a two-storey semi-detached house
 *  for rendering, with a conservatory across the back and access through a
 *  narrow side passage."
 */
export function buildJobSummary(
  work: WorkCategory,
  scope: ProjectScope,
  hasLocation = false,
  locationName: string | null = null,
): string | null {
  if (work === 'unknown') return null;

  const workLabels: Record<WorkCategory, string> = {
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
    'extension':               'an extension',
    'loft-conversion':         'a loft conversion',
    'new-build':               'a new build',
    'demolition':              'demolition',
    'commercial-construction': 'commercial construction',
    'industrial':              'industrial work',
    'heritage-restoration':    'heritage restoration',
    'solar-panels':            'solar panel installation',
    'emergency-storm':         'emergency / storm damage',
    'temporary-roof':          'a temporary roof',
    'scaffolding-hire':        'scaffolding hire',
    'unknown':                 '',
  };

  const workLabel = workLabels[work] ?? work;

  // Count known facts (beyond work type)
  let knownFacts = 0;
  if (scope.buildingType !== 'unknown') knownFacts++;
  if (scope.storeys !== 'unknown') knownFacts++;
  if (scope.elevations.length > 0) knownFacts++;
  if (scope.accessRoutes.length > 0) knownFacts++;
  if (scope.features.length > 0) knownFacts++;
  if (hasLocation && locationName) knownFacts++;

  // Need at least one fact beyond work type to produce a useful summary
  if (knownFacts === 0) return null;

  const parts: string[] = [];

  // ── Property description ──────────────────────────────────────────────────
  const propParts: string[] = [];
  if (scope.storeys !== 'unknown') {
    const stLabels: Record<string, string> = {
      'single': 'single-storey', 'two': 'two-storey', 'three-plus': 'three or more storey',
    };
    propParts.push(stLabels[scope.storeys] ?? scope.storeys);
  }
  if (scope.buildingType !== 'unknown') {
    const btLabels: Record<string, string> = {
      'detached': 'detached', 'semi-detached': 'semi-detached', 'terraced': 'terraced',
      'end-of-terrace': 'end-of-terrace', 'bungalow': 'bungalow', 'flat': 'flat',
      'maisonette': 'maisonette', 'commercial': 'commercial property',
      'industrial': 'industrial property', 'barn': 'barn', 'listed': 'listed building',
      'other': 'property',
    };
    propParts.push(btLabels[scope.buildingType] ?? scope.buildingType);
  }
  const propDesc = propParts.length > 0 ? propParts.join(' ') : 'property';

  // ── Elevation description ─────────────────────────────────────────────────
  let elevDesc = '';
  if (scope.elevations.length > 0) {
    const unique = [...new Set(scope.elevations)].filter(e => e !== 'multiple');
    if (unique.includes('all-four')) {
      elevDesc = 'all four sides';
    } else {
      const elevLabels: Record<string, string> = {
        'front': 'the front', 'rear': 'the rear', 'left': 'the left side',
        'right': 'the right side', 'front-rear': 'front and rear',
        'front-sides': 'front and sides', 'specific-area': 'a specific area',
      };
      elevDesc = unique.map(e => elevLabels[e] ?? e).join(' and ');
    }
  }

  // ── Build the core sentence ───────────────────────────────────────────────
  // "So, you're looking at [elevation of] a [property] for [work]"
  let coreSentence: string;
  if (elevDesc) {
    coreSentence = `So, you're looking at ${elevDesc} of a ${propDesc} for ${workLabel}`;
  } else {
    coreSentence = `So, you're looking at ${workLabel} on a ${propDesc}`;
  }

  if (hasLocation && locationName) {
    coreSentence += ` in ${locationName}`;
  }
  parts.push(coreSentence);

  // ── Features ──────────────────────────────────────────────────────────────
  const featureNotes: string[] = [];
  if (scope.features.includes('conservatory')) featureNotes.push('a conservatory');
  if (scope.features.includes('extension')) featureNotes.push('an extension');
  if (scope.features.includes('flat-roof')) featureNotes.push('a flat roof area');
  if (scope.features.includes('dormer')) featureNotes.push('a dormer');
  if (scope.features.includes('bay-window')) featureNotes.push('a bay window');
  if (scope.features.includes('garage')) featureNotes.push('a garage');
  if (scope.features.includes('balcony')) featureNotes.push('a balcony');
  if (featureNotes.length > 0) {
    parts.push(`with ${featureNotes.join(' and ')}`);
  }

  // ── Access notes ──────────────────────────────────────────────────────────
  const accessNotes: string[] = [];
  if (scope.accessRoutes.includes('narrow-passage')) accessNotes.push('access through a narrow side passage');
  if (scope.accessRoutes.includes('no-side-access')) accessNotes.push('no side access');
  if (scope.accessRoutes.includes('through-property')) accessNotes.push('access through the property');
  if (scope.accessRoutes.includes('road-closure-likely')) accessNotes.push('the property is close to a public road or pavement');
  if (scope.features.includes('highway-proximity') && !scope.accessRoutes.includes('road-closure-likely')) {
    accessNotes.push('the property is close to a road or pavement');
  }
  if (accessNotes.length > 0) {
    const connector = featureNotes.length > 0 ? 'and' : 'with';
    parts.push(`${connector} ${accessNotes.join(', ')}`);
  }

  // ── Occupied status ───────────────────────────────────────────────────────
  if (scope.occupiedStatus === 'occupied') {
    parts.push('— the property will be occupied during the works');
  } else if (scope.occupiedStatus === 'unoccupied') {
    parts.push('— the property will be empty during the works');
  }

  // ── Roof type ─────────────────────────────────────────────────────────────
  if (scope.roofType !== 'unknown' && (work === 'roof-replacement' || work === 'roof-repair' || work === 'reroofing')) {
    const roofLabels: Record<string, string> = {
      'slate': 'slate', 'tile': 'tiled', 'felt': 'felt', 'metal': 'metal',
      'flat': 'flat', 'pitched': 'pitched', 'hipped': 'hipped', 'gable': 'gable', 'mansard': 'mansard',
    };
    const roofLabel = roofLabels[scope.roofType];
    if (roofLabel) parts.push(`(${roofLabel} roof)`);
  }

  // Join parts naturally
  const summary = parts.join(', ');
  // Ensure it ends with a full stop
  return summary.endsWith('.') ? summary : `${summary}.`;
}

// ─── ENQUIRY READINESS ────────────────────────────────────────────────────────

/**
 * Detect whether the customer's input contains a clear, explicit signal
 * that they want a price, quote, or to proceed with an enquiry.
 *
 * CONSERVATIVE -- only fires on genuine price-intent phrases.
 * A customer asking a clarification question, adding a detail, or saying
 * "yes" to a factual question must NOT trigger this.
 *
 * This function is for UNPROMPTED price intent only.
 * For affirmations in response to a pricing invitation, use
 * detectContextualPriceAffirmation() together with the
 * lastAdviserMessageWasPricingInvitation session flag.
 */
export function detectPriceIntent(text: string): boolean {
  const t = text.toLowerCase().trim();

  // ── STRICT RULE ──────────────────────────────────────────────────────────────
  // The enquiry form MUST NOT open unless the customer has explicitly asked for
  // a price, quote, cost, or estimate in THIS message.
  //
  // The following are NOT price intent and must NOT match:
  //   "OK", "right", "I see", "that's fine", "that's everything", "yes please",
  //   "yes, go ahead", "go ahead", "I don't know", "that works", "sounds good",
  //   answering a question, adding a job detail, asking a clarification question.
  //
  // Every pattern below REQUIRES an explicit price/quote/cost/estimate word,
  // OR an unambiguous procedural phrase that can ONLY mean "price this job".
  // ─────────────────────────────────────────────────────────────────────────────

  // "can I get a price", "can you give me a quote", "I need a quote", etc.
  if (/\b(get|have|give me|send me|need)\s+a\s+(price|quote|quotation|estimate)\b/.test(t)) return true;

  // "get me a price", "get me a quote", "get me a bloody quote" — "get me a" variant
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\bget\s+me\s+a\s+(\w+\s+)?(price|quote|quotation|estimate)\b/.test(t)) return true;

  // "can you price it", "could you quote this", "please estimate"
  if (/\b(can you|could you|please)\s+(price|quote|estimate)\b/.test(t)) return true;

  // "I'd like a price", "I want a quote", "I'm looking for an estimate"
  // Also matches "I would like a price/quote/quotation/estimate"
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\b(i'?d like|i would like|i want|i need|i'?m looking for)\s+(a[n]?\s+)?(price|quote|quotation|estimate)\b/.test(t)) return true;

  // "price it", "quote this", "price the job"
  if (/\bprice\s+(it|this|that|the job|the work|the scaffold)\b/.test(t)) return true;
  if (/\bquote\s+(it|this|that|the job|the work|the scaffold)\b/.test(t)) return true;

  // "send it over for a price", "put it in for a quote"
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\b(send|submit|put)\s+(it\s+)?(\w+\s+)?for\s+a\s+(price|quote)\b/.test(t)) return true;

  // "please price", "please quote"
  if (/\bplease\s+(price|quote)\b/.test(t)) return true;

  // "how much would it cost", "how much will it be", "how much do you charge"
  if (/\bhow\s+much\s+(would|will|does|do|is|are|could|can)\b/.test(t)) return true;
  if (/\bhow\s+much\s+(do\s+you\s+charge|is\s+it|are\s+you)\b/.test(t)) return true;

  // "what would it cost", "what will it cost", "what does it cost"
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\bwhat\s+(would|will|does|is)\s+(it\s+)?(cost|price)\b/.test(t)) return true;

  // "what's the cost", "what's the price", "what's your rate"
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\bwhat'?s\s+(the\s+|your\s+)?(cost|price|charge|rate)\b/.test(t)) return true;

  // "get back to me with a price", "contact me with a quote"
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\b(get\s+back\s+to\s+me|contact\s+me)\s+(with\s+)?(a\s+)?(price|quote)\b/.test(t)) return true;

  // "proceed with the enquiry", "submit the enquiry", "submit the form"
  // (only when explicitly about the enquiry/form/quote — not bare "proceed")
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\bproceed\s+with\s+(the\s+)?(enquiry|quote|price)\b/.test(t)) return true;
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\bsubmit\s+(the\s+)?(enquiry|form|details)\b/.test(t)) return true;

  // "yes, I'd like a price", "yes, I want a quote" — affirmation PLUS price word
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\byes[,.]?\s+(i'?d like|i want)\s+(a\s+)?(price|quote)\b/.test(t)) return true;

  // "let's get a price", "ready to get a quote" — procedural PLUS price word
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\b(let'?s|ready to|want to|like to)\s+(get\s+)?(a\s+)?(price|quote|quotation|estimate)\b/.test(t)) return true;

  // "that's everything, I'd like a price" — only when price word follows
  if (/\bthat'?s\s+everything.*(price|quote|quotation|estimate)\b/.test(t)) return true;

  // Spec phrases: "That's all I need", "Please price it", "Generate the quote"
  // "I'd like a quotation please", "Can you quote this?", "I want a price"
  if (/\bthat'?s\s+all\s+i\s+need.*(price|quote|quotation|estimate)\b/.test(t)) return true;
  if (/\bthat'?s\s+all\s+i\s+need\b/.test(t) && /\b(price|quote|quotation|estimate)\b/.test(t)) return true;
  if (/\bplease\s+price\s+it\b/.test(t)) return true;
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/\bgenerate\s+(the\s+)?(quote|quotation|price)\b/.test(t)) return true;
  if (/\b(i'?d like|i would like|i want|i need)\s+a\s+quotation\b/.test(t)) return true;
  if (/\bcan\s+you\s+quote\s+(this|it|the job|the work)\b/.test(t)) return true;
  if (/\bi\s+want\s+a\s+price\b/.test(t)) return true;

  return false;
}

/**
 * Detect a bare affirmation that ONLY counts as pricing intent when the
 * immediately preceding Ask It message was an explicit pricing invitation.
 *
 * These phrases are ambiguous in isolation — "yes please" could be answering
 * any question. They are ONLY safe to treat as pricing intent when the
 * customer is clearly responding to "Would you like me to price this?".
 *
 * Use this alongside session.lastAdviserMessageWasPricingInvitation.
 * NEVER use this function without checking that flag first.
 */
export function detectContextualPriceAffirmation(text: string): boolean {
  const t = text.toLowerCase().trim();

  // Bare yes / yes please / yeah
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^(yes|yeah|yep|yup)[,.]?(\s+please)?[.!]?$/.test(t)) return true;
  if (/^yes[,.]?\s+please[.!]?$/.test(t)) return true;

  // "yes I would" / "yes I would like that" / "yes I would like to"
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^yes[,.]?\s+i\s+would(\s+(like|love)\s+(that|to|one|it))?[.!]?$/.test(t)) return true;
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^i\s+would(\s+(like|love)\s+(that|to|one|it))?[.!]?$/.test(t)) return true;

  // "yes please, I would like a quotation/price/quote" — affirmation + price word
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^yes[,.]?\s+please[,.]?\s+(i'?d like|i would like|i want|i need)\s+(a\s+)?(price|quote|quotation|estimate)\b/.test(t)) return true;

  // Go ahead / please go ahead / yes go ahead
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^(yes[,.]?\s+)?(please\s+)?go\s+ahead[.!]?$/.test(t)) return true;

  // That's fine / that's great / that works / sounds good / perfect
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^(yes[,.]?\s+)?(that'?s\s+(fine|great|perfect|good)|that\s+works|sounds\s+good|perfect)[.!]?$/.test(t)) return true;

  // Sure / of course / absolutely / definitely
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^(yes[,.]?\s+)?(sure|of\s+course|absolutely|definitely|please)[.!]?$/.test(t)) return true;

  // OK / okay / alright
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^(ok|okay|alright)[,.]?(\s+please)?[.!]?$/.test(t)) return true;

  // "Yes, let's do that" / "let's do it"
  // eslint-disable-next-line security/detect-unsafe-regex
  if (/^(yes[,.]?\s+)?let'?s\s+(do\s+(it|that)|go\s+ahead)[.!]?$/.test(t)) return true;

  // "Please do" / "please proceed"
  if (/^please\s+(do|proceed)[.!]?$/.test(t)) return true;

  return false;
}

/**
 * Detect whether an Ask It response text is a pricing invitation —
 * i.e. it explicitly asks the customer whether they want a price/quote.
 *
 * Used to set session.lastAdviserMessageWasPricingInvitation after each turn.
 * Only messages that genuinely ask "do you want a price?" qualify.
 * Holding messages that merely mention price as an option do NOT qualify.
 */
export function isPricingInvitation(adviserText: string): boolean {
  const t = adviserText.toLowerCase();

  // ── IMPORTANT: the holdingLine ("Would you like me to put this forward for
  // a price, or is there anything else you'd like to add?") must NOT be
  // treated as a pricing invitation. The holdingLine is a soft prompt issued
  // before all scoping questions are answered; the pricing invitation is the
  // formal "I've got enough — shall I quote?" issued after all scoping is done.
  //
  // The holdingLine uses "for a price" (not "for a quotation"). The re-ask
  // text ("Would you like me to put this forward for a quotation, or is there
  // anything else you'd like to add?") uses "quotation" and IS a pricing
  // invitation — the customer can say "yes" to it.
  //
  // Exclusion rule: "for a price" + "or is there anything else" = holdingLine.
  // "for a quotation" + "or is there anything else" = re-ask = IS an invitation.
  //
  // ROOT CAUSE OF PRICING LOOP: without this distinction, the holdingLine set
  // lastAdviserMessageWasPricingInvitation=true. The customer's next answer
  // ("front elevation", "side access", etc.) was then tested against
  // detectContextualPriceAffirmation — which returned false, so
  // customerHasRequestedPrice stayed false. But the re-ask path in
  // buildAdviserResponse fired again on every subsequent turn because
  // askedFields.has('pricing-invitation') was true and parts.length===0.
  // This produced the pricing invitation text on turns 4, 5, 6, and 7.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (/put (this|it) forward for a price/.test(t) && /or is there anything else/i.test(t)) return false;

  // Explicit "would you like [me/us] to price/quote this"
  if (/would you like (me|us) to (price|quote|cost up|put (this|it) forward for a (price|quotation))/.test(t)) return true;

  // New language: "Would you like someone from our team to contact you about a quotation?"
  if (/would you like someone from our team to contact you about a quotation/.test(t)) return true;

  // Stage 10 linear transition: "Would you like me to prepare a quotation?"
  if (/would you like (me|us) to prepare a quotation/.test(t)) return true;

  // "shall I get a price" / "shall I put this forward"
  if (/shall i (get|put (this|it)|send (this|it))/.test(t) && /(price|quote|pricing|enquiry)/.test(t)) return true;

  // "do you want me to price this" / "do you want a price"
  if (/do you want (me to (price|quote)|a (price|quote))/.test(t)) return true;

  // "ready for a price?" / "ready to get a price?"
  if (/ready (for|to get) a (price|quote)/.test(t)) return true;

  // "can I get you a price" / "can I put this forward for a price"
  if (/can i (get you|put (this|it) forward for) a (price|quote)/.test(t)) return true;

  return false;
}

/**
 * Assess whether the Brain's internal state allows an enquiry.
 * NECESSARY but NOT SUFFICIENT -- the customer must also have explicitly
 * requested a price (ConversationSession.customerHasRequestedPrice).
 */
export function assessBrainReadyForEnquiry(work: WorkCategory, recommend: boolean): boolean {
  if (work === 'unknown') return false;
  if (work === 'emergency-storm') return false;
  if (recommend) return false;
  return true;
}

// ─── MAIN ENTRY POINT ─────────────────────────────────────────────────────────

/**
 * Interpret a customer's raw input and return a structured BrainResult.
 *
 * @param rawInput      The customer's message (single turn or full conversation so far)
 * @param existing      Optional existing scope from previous turns (for cumulative understanding)
 * @param hasLocation   Whether the resolver has already identified a location
 * @param previousWork  Work category resolved in a prior turn — retained when this turn
 *                      contains no work signal (e.g. the customer just adds "front and rear")
 */
export function interpretInput(
  rawInput: string,
  existing?: ProjectScope,
  hasLocation = false,
  previousWork?: WorkCategory,
): BrainResult {
  const text = norm(rawInput);

  // Extract work category — fall back to previousWork if this turn has no signal
  const extractedWork = extractWork(text);
  let work: WorkCategory = (extractedWork !== 'unknown') ? extractedWork : (previousWork ?? 'unknown');

  // Extract scope from this input
  const buildingType = extractBuildingType(text);
  const extractedSiteType = extractSiteType(text);
  const patch: Partial<ProjectScope> = {
    buildingType,
    storeys:        extractStoreys(text),
    elevations:     extractElevations(text),
    accessRoutes:   extractAccessRoutes(text),
    features:       extractFeatures(text),
    workingLevel:   'unknown', // inferred below after merge
    roofType:       extractRoofType(text),
    timescale:      extractTimescale(text),
    occupiedStatus: extractOccupiedStatus(text),
    siteType:       extractedSiteType,
  };

  // Merge with existing scope (cumulative understanding)
  const baseScope = existing ?? emptyScope();
  const mergedScope = mergeScope(baseScope, patch);

  // DOMESTIC CORRECTION: if the customer explicitly states this is a domestic/
  // residential property, and the current work classification is a commercial,
  // industrial or heritage inference (not an explicit customer statement), reset
  // work to 'unknown' so the Brain asks what work is needed on their home.
  // This prevents a previous Brain inference from locking the conversation into
  // the wrong path when the customer corrects us.
  //
  // NOTE: This check uses rawInput (not the enriched text) so that applyQuestionContext
  // enrichment cannot accidentally trigger a domestic correction. Only explicit
  // customer words in the original message count.
  const rawNorm = norm(rawInput);
  const domesticOverride = (
    extractSiteType(rawNorm) === 'domestic' ||
    hasDomesticCorrectionSignal(rawNorm)
  );
  const workWasCommercialInference = (
    work === 'commercial-construction' || work === 'industrial' || work === 'heritage-restoration'
  ) && extractedWork === 'unknown'; // only reset if THIS turn didn't explicitly state commercial work
  if (domesticOverride && workWasCommercialInference) {
    work = 'unknown';
  }

  // Re-derive siteType after merge:
  // If siteType is still unknown after merging the text signal, try to infer
  // it from the now-merged buildingType and work. This handles the case where
  // the customer says "I've got a semi-detached" on turn 1 (no explicit site
  // type signal) — we infer 'domestic' from the building type.
  // We NEVER overwrite a known siteType with an inferred one.
  const finalSiteType = mergedScope.siteType !== 'unknown'
    ? mergedScope.siteType
    : inferSiteTypeFromContext(mergedScope.buildingType, work);
  const scopeWithSiteType = { ...mergedScope, siteType: finalSiteType };

  // Infer working level from work + merged scope
  const workingLevel = inferWorkingLevel(work, scopeWithSiteType);
  const scope: ProjectScope = { ...scopeWithSiteType, workingLevel };

  // Derive everything else
  const projectTypes  = workToProjectTypes(work);
  const accessTarget  = inferAccessTarget(work, scope);
  const missingFields = getMissingFields(work, scope, hasLocation);
  const consequences  = detectConsequences(work, scope);
  const nextQuestion  = selectNextQuestion(missingFields, work, scope, consequences);
  const advisoryNotes = buildAdvisoryNotes(work, scope);
  const { recommend, reason } = assessHumanContact(work, scope, missingFields);
  const confidence    = assessConfidence(work, scope, missingFields);
  const jobSummary    = buildJobSummary(work, scope, hasLocation);
  const customerWantsPrice = detectPriceIntent(rawInput);
  // readyForEnquiry starts false; conversation-context.ts recomputes it
  // after combining with customerHasRequestedPrice from the session.
  const readyForEnquiry = false;

  return {
    work,
    projectTypes,
    accessTarget,
    scope,
    missingFields,
    nextQuestion,
    confidence,
    recommendHumanContact: recommend,
    humanContactReason: reason,
    advisoryNotes,
    consequences,
    jobSummary,
    customerWantsPrice,
    readyForEnquiry,
    domesticCorrectionApplied: domesticOverride && workWasCommercialInference,
  };
}
