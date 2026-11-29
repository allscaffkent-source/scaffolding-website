/**
 * Universal Adviser — Type Definitions
 *
 * Defines the data structures for the customer-language → service/location
 * resolution layer. No runtime logic here — pure types only.
 *
 * Population happens in separate files:
 *   adviser/intents.ts      — work types, synonyms, service mappings
 *   adviser/locations.ts    — location/postcode/region lookup index
 *   adviser/clarifications.ts — ambiguity rules and clarification questions
 */

// ─── REGIONS ────────────────────────────────────────────────────────────────

export type Region =
  | 'Kent'
  | 'South East London'
  | 'Central London'
  | 'Essex & Thurrock'
  | 'Surrey'
  | 'West Sussex'
  | 'South London Fringe';

// ─── SERVICE REFERENCE ──────────────────────────────────────────────────────

/**
 * A pointer to an existing page on the site.
 * url must be an existing route — never invent new URLs.
 */
export interface ServiceRef {
  /** Display label used in adviser responses */
  label: string;
  /** Existing site URL, e.g. '/roofing-scaffolding' */
  url: string;
}

// ─── LOCATION ENTRY ─────────────────────────────────────────────────────────

/**
 * A single location the adviser can resolve to.
 * Mirrors LocationEntry in location-search.ts but adds adviser-specific fields.
 */
export interface AdviserLocation {
  /** Display name, e.g. 'Dartford' */
  name: string;
  /** Existing location page URL */
  url: string;
  region: Region;
  /** Regional hub page URL */
  hubUrl: string;
  /**
   * All terms that should match this location:
   * town names, postcode prefixes, village names, aliases.
   * Lower-case. Partial-match safe.
   */
  terms: string[];
}

// ─── INTENT ─────────────────────────────────────────────────────────────────

/**
 * A resolved work intent — what the customer actually needs scaffolding for.
 *
 * One intent can map to multiple service pages (e.g. "replacing my roof"
 * maps to both /roofing-scaffolding and potentially /temporary-roof-systems).
 */
export interface Intent {
  /** Stable machine identifier, kebab-case */
  id: string;
  /** Short human label, e.g. 'Roof replacement' */
  label: string;
  /**
   * All customer phrases, trade terms, and natural descriptions
   * that should resolve to this intent.
   * Lower-case. Partial-match safe.
   */
  phrases: string[];
  /**
   * Primary service page(s) this intent resolves to.
   * Listed in priority order — first is the best match.
   */
  primaryServices: ServiceRef[];
  /**
   * Secondary / related service pages that may also be relevant.
   * Shown as "you might also need" suggestions.
   */
  relatedServices: ServiceRef[];
  /**
   * If true, the adviser must ask a clarification question before
   * resolving to a single service. The clarification rule is looked
   * up by this intent's id in clarifications.ts.
   */
  requiresClarification: boolean;
  /**
   * Broad project category — used for grouping and fallback messaging.
   */
  projectType: ProjectType;
  /**
   * Customer/context tags — used to surface sector-specific pages
   * when the customer identifies themselves (e.g. 'roofer', 'landlord').
   */
  contextTags: ContextTag[];
}

// ─── PROJECT TYPE ────────────────────────────────────────────────────────────

/**
 * Broad category of construction/maintenance work.
 * Used for grouping intents and fallback copy.
 */
export type ProjectType =
  | 'roofing'
  | 'chimney'
  | 'extension'
  | 'loft-conversion'
  | 'new-build'
  | 'refurbishment'
  | 'rendering'
  | 'repointing'
  | 'window-door'
  | 'solar-energy'
  | 'cladding-facade'
  | 'commercial-development'
  | 'industrial'
  | 'heritage-listed'
  | 'demolition'
  | 'temporary-protection'
  | 'access-maintenance'
  | 'emergency'
  | 'specialist-access'
  | 'property-type';

// ─── CONTEXT TAG ─────────────────────────────────────────────────────────────

/**
 * Who the customer is, or what kind of project they have.
 * Used to surface trade/sector pages alongside the primary service.
 */
export type ContextTag =
  | 'domestic'
  | 'commercial'
  | 'industrial'
  | 'roofer'
  | 'builder'
  | 'bricklayer'
  | 'painter-decorator'
  | 'window-fitter'
  | 'solar-installer'
  | 'developer'
  | 'main-contractor'
  | 'maintenance-contractor'
  | 'landlord'
  | 'housing-association'
  | 'property-manager'
  | 'facilities-manager'
  | 'insurance'
  | 'heritage'
  | 'listed-building'
  | 'school'
  | 'hospital'
  | 'hotel'
  | 'retail'
  | 'office'
  | 'warehouse'
  | 'emergency';

// ─── CLARIFICATION RULE ──────────────────────────────────────────────────────

/**
 * When an intent is ambiguous, the adviser asks ONE question.
 * Each option resolves to a different set of service pages.
 */
export interface ClarificationOption {
  /** Short label shown as a button/chip */
  label: string;
  /** The service pages this option resolves to */
  services: ServiceRef[];
}

export interface ClarificationRule {
  /** Matches Intent.id */
  intentId: string;
  /** The single question to ask */
  question: string;
  /** Two or more options the customer can choose from */
  options: ClarificationOption[];
}

// ─── CONTEXT SIGNAL ──────────────────────────────────────────────────────────

/**
 * A detected customer/trade context signal extracted from free text.
 * Multiple signals can be detected from a single input.
 *
 * e.g. "I'm a roofer" → { tag: 'roofer', confidence: 'high' }
 *      "commercial job" → { tag: 'commercial', confidence: 'medium' }
 */
export interface ContextSignal {
  tag: ContextTag;
  /** How confident the match is */
  confidence: 'high' | 'medium';
}

/**
 * A trade or sector page surfaced because of a detected context signal.
 * Shown alongside primary service results as "relevant for your trade/situation".
 */
export interface TradeRef extends ServiceRef {
  /** Why this was surfaced — the context tag that triggered it */
  reason: ContextTag;
}

// ─── RESOLUTION RESULT ───────────────────────────────────────────────────────

/**
 * What the adviser returns after processing customer input.
 */
export type ResolutionStatus =
  | 'resolved'            // confident match — show results
  | 'needs-location'      // intent known, location unknown
  | 'needs-clarification' // intent ambiguous — ask one question
  | 'no-match';           // could not resolve — show fallback

export interface AdviserResult {
  status: ResolutionStatus;
  intent: Intent | null;
  location: AdviserLocation | null;
  /** Primary service URL(s) to present */
  primaryUrls: ServiceRef[];
  /** Related service suggestions */
  relatedUrls: ServiceRef[];
  /** Location-specific URL if both intent + location resolved */
  locationUrl: string | null;
  /** Populated when status === 'needs-clarification' */
  clarification: ClarificationRule | null;
  /** Populated when status === 'needs-location' */
  locationPrompt: string | null;
  /**
   * Detected customer/trade context signals.
   * Empty array when none detected.
   */
  contextSignals: ContextSignal[];
  /**
   * Trade/sector pages surfaced by context signals.
   * Empty array when none detected.
   * Shown as "also relevant for your situation" alongside primary results.
   */
  tradeUrls: TradeRef[];
  /**
   * Structured project-scope data extracted from the customer's input.
   * Fields are 'unknown' (or empty array) when not mentioned — never assumed.
   * Optional until resolver.ts is updated to populate it.
   */
  scope?: ProjectScope;
}

// ─── PROJECT SCOPE MODEL ─────────────────────────────────────────────────────

/**
 * Physical building type the customer is describing.
 */
export type BuildingType =
  | 'detached'
  | 'semi-detached'
  | 'terraced'
  | 'end-of-terrace'
  | 'bungalow'
  | 'flat'
  | 'maisonette'
  | 'commercial'
  | 'industrial'
  | 'barn'
  | 'listed'
  | 'other'
  | 'unknown';

/**
 * Number of storeys / overall height category.
 */
export type Storeys =
  | 'single'
  | 'two'
  | 'three-plus'
  | 'unknown';

/**
 * Which face(s) of the building need scaffold access.
 */
export type Elevation =
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'front-rear'
  | 'front-sides'
  | 'all-four'
  | 'multiple'
  | 'specific-area'
  | 'unknown';

/**
 * How the scaffold crew can reach the working area.
 */
export type AccessRoute =
  | 'side-access'
  | 'rear-access'
  | 'narrow-passage'
  | 'gate-access'
  | 'through-property'
  | 'restricted'
  | 'no-side-access'
  | 'road-closure-likely'
  | 'unknown';

/**
 * Physical features or obstructions that affect scaffold design.
 */
export type ScopeFeature =
  | 'conservatory'
  | 'extension'
  | 'garage'
  | 'outbuilding'
  | 'bay-window'
  | 'porch'
  | 'flat-roof'
  | 'dormer'
  | 'balcony'
  | 'narrow-passage'
  | 'highway-proximity'
  | 'neighbour-proximity'
  | 'other'
  | 'unknown';

/**
 * The working level the scaffold must reach, derived from the work type.
 * The adviser infers this from the intent — it is never asked of the customer
 * and never expressed as a precise dimension.
 */
export type WorkingLevel =
  | 'ground-floor'
  | 'first-floor'
  | 'second-floor'
  | 'roof-eaves'
  | 'roof-ridge'
  | 'chimney'
  | 'gutter-fascia'
  | 'window-level'
  | 'full-height'
  | 'varies'
  | 'unknown';

// ─── ROOF TYPE ───────────────────────────────────────────────────────────────

/**
 * The type of roof covering or structure.
 * Affects scaffold design (e.g. flat roofs need different edge protection).
 */
export type RoofType =
  | 'pitched'
  | 'flat'
  | 'mansard'
  | 'hipped'
  | 'gable'
  | 'slate'
  | 'tile'
  | 'felt'
  | 'metal'
  | 'mixed'
  | 'unknown';

// ─── TIMESCALE ───────────────────────────────────────────────────────────────

/**
 * When the customer needs the scaffolding.
 * Affects planning, permit lead times, and team scheduling.
 */
export type Timescale =
  | 'immediate'     // needs it now / this week
  | 'within-month'  // within the next month
  | 'planned'       // a few months away / planning ahead
  | 'flexible'      // no fixed date
  | 'unknown';

// ─── OCCUPIED STATUS ─────────────────────────────────────────────────────────

/**
 * Whether the property is occupied during the works.
 * Affects working hours, noise, dust management, and access arrangements.
 */
export type OccupiedStatus =
  | 'occupied'        // people living / working there during works
  | 'unoccupied'      // empty / vacant during works
  | 'partially'       // some areas occupied, some not
  | 'unknown';

// ─── SITE TYPE ───────────────────────────────────────────────────────────────

/**
 * The nature of the site — used to surface sector-specific considerations.
 * Distinct from BuildingType (which describes the physical structure).
 */
export type SiteType =
  | 'domestic'
  | 'commercial'
  | 'industrial'
  | 'school'
  | 'care-home'
  | 'hospital'
  | 'hotel'
  | 'retail'
  | 'office'
  | 'heritage'
  | 'unknown';

/**
 * All structured project-scope data extracted from a single customer input.
 *
 * Every field defaults to 'unknown' (or empty array) when not mentioned.
 * The adviser must NEVER assume or infer a value that the customer did not state.
 * Multiple values are supported where the customer mentions more than one
 * (e.g. elevations: ['front', 'rear', 'left']).
 *
 * Example — "rendering my detached two-storey house in Dartford, front and both
 * sides, narrow passage on the left, conservatory at the rear":
 * {
 *   buildingType: 'detached',
 *   storeys: 'two',
 *   elevations: ['front', 'left', 'right'],
 *   accessRoutes: ['narrow-passage'],
 *   features: ['conservatory'],
 *   workingLevel: 'full-height',
 *   roofType: 'unknown',
 *   timescale: 'unknown',
 *   occupiedStatus: 'unknown',
 *   siteType: 'domestic',
 * }
 */
export interface ProjectScope {
  buildingType: BuildingType;
  storeys: Storeys;
  /** One or more elevations mentioned by the customer */
  elevations: Elevation[];
  /** One or more access constraints mentioned by the customer */
  accessRoutes: AccessRoute[];
  /** One or more physical features or obstructions mentioned */
  features: ScopeFeature[];
  /**
   * Inferred from the resolved intent — the level the scaffold must reach.
   * Set by the resolver based on projectType; never asked of the customer.
   */
  workingLevel: WorkingLevel;
  /** Roof covering / structure type if mentioned */
  roofType: RoofType;
  /** When the customer needs the scaffolding */
  timescale: Timescale;
  /** Whether the property is occupied during works */
  occupiedStatus: OccupiedStatus;
  /** Nature of the site — for sector-specific considerations */
  siteType: SiteType;
}
