/**
 * Delta Engine — Classified Consequence Analysis
 *
 * When a construction fact changes, this engine identifies the downstream
 * entities that are potentially affected and classifies each consequence.
 *
 * CONSEQUENCE CLASSIFICATION:
 *
 *   AUTOMATIC       — the consequence follows deterministically from the change.
 *                     No human decision required. The system may apply it.
 *                     Example: height increases → lift count increases.
 *
 *   RULE_BASED      — a validated rule determines the consequence.
 *                     The rule must be explicitly registered and versioned.
 *                     Example: height > 9m → additional inspection required
 *                     (only when that rule has been validated and registered).
 *
 *   REQUIRES_REVIEW — the consequence cannot be determined without human
 *                     professional judgement. The system must stop and ask.
 *                     Example: access changes → structural tie arrangement
 *                     may need reassessment.
 *
 *   NO_CHANGE       — the change does not affect this dependency.
 *                     Explicitly recorded so the audit trail is complete.
 *
 * CRITICAL SAFETY RULES:
 *
 * - The engine NEVER invents structural engineering decisions.
 * - The engine NEVER automatically determines beam sizes, tie arrangements,
 *   load paths, cantilever solutions, or structural design.
 * - A REQUIRES_REVIEW consequence stops downstream automation.
 * - A conservative scenario is labelled as a scenario — it never silently
 *   becomes the authoritative project value.
 *
 * CONSTRUCTION RULES:
 * Any rule involving TG20, NASC guidance, HSE requirements, statutory
 * requirements, pavement licences, scaffold loading, tie patterns, wind
 * loading, public protection, structural design, or inspection requirements
 * is treated as REQUIRES_REVIEW until that rule has been explicitly validated
 * and registered in the rule registry with authoritative source and version.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 *
 * No external dependencies. No npm packages. Pure types and pure functions.
 */

// ─── CONSEQUENCE CLASSIFICATION ───────────────────────────────────────────────

/**
 * How certain the system is about a downstream consequence.
 *
 * AUTOMATIC       — deterministic; system may apply without human input
 * RULE_BASED      — follows from a registered, validated rule
 * REQUIRES_REVIEW — professional judgement required; automation stops
 * NO_CHANGE       — explicitly confirmed as unaffected
 */
export type ConsequenceClassification =
  | 'AUTOMATIC'
  | 'RULE_BASED'
  | 'REQUIRES_REVIEW'
  | 'NO_CHANGE';

// ─── DEPENDENCY DOMAIN ────────────────────────────────────────────────────────

/**
 * The domain of a downstream dependency.
 *
 * Used to group consequences for display and for routing to the correct
 * professional review path.
 */
export type DependencyDomain =
  | 'scaffold-geometry'
  | 'lift-configuration'
  | 'material-quantities'
  | 'pricing'
  | 'vehicle-load'
  | 'programme'
  | 'inspection'
  | 'design-review'
  | 'variation'
  | 'access-licence'
  | 'public-protection'
  | 'structural-assessment'
  | 'regulatory-compliance'
  | 'commercial';

// ─── DELTA CONSEQUENCE ────────────────────────────────────────────────────────

/**
 * A single downstream consequence of a project-state change.
 *
 * Every consequence is classified. The classification determines whether
 * the system may act automatically or must stop for human review.
 */
export interface DeltaConsequence {
  /**
   * Stable identifier for this consequence.
   * Format: 'dc-{base36-timestamp}-{counter}'
   */
  id: string;

  /**
   * The dependency that is affected.
   * e.g. 'lift-configuration', 'material-quantities', 'pricing'
   */
  dependency: string;

  /**
   * The domain of this dependency.
   */
  domain: DependencyDomain;

  /**
   * How this consequence is classified.
   */
  classification: ConsequenceClassification;

  /**
   * Plain-English description of the consequence.
   * Written for a trade professional — factual, not alarming.
   * No internal architecture terminology.
   */
  description: string;

  /**
   * Plain-English reason why this consequence was classified as it was.
   * Factual — never invented.
   */
  reason: string;

  /**
   * Whether this consequence requires a human decision before proceeding.
   * true for REQUIRES_REVIEW; false for AUTOMATIC, RULE_BASED, NO_CHANGE.
   */
  requiresHumanDecision: boolean;

  /**
   * The rule ID that triggered this consequence, if RULE_BASED.
   * null for AUTOMATIC, REQUIRES_REVIEW, NO_CHANGE.
   */
  ruleId: string | null;

  /**
   * Whether this consequence is safety-critical.
   * Safety-critical consequences always require human review.
   */
  safetyCritical: boolean;
}

// ─── DELTA ANALYSIS RESULT ────────────────────────────────────────────────────

/**
 * The full result of analysing the downstream consequences of a change.
 */
export interface DeltaAnalysisResult {
  /**
   * The attribute that changed.
   */
  attribute: string;

  /**
   * The previous value (null if this is the first assignment).
   */
  previousValue: string | null;

  /**
   * The new value.
   */
  newValue: string;

  /**
   * All downstream consequences, classified.
   */
  consequences: DeltaConsequence[];

  /**
   * Whether any consequence requires human review.
   * Convenience flag — equivalent to consequences.some(c => c.requiresHumanDecision).
   */
  requiresHumanReview: boolean;

  /**
   * Whether any consequence is safety-critical.
   */
  hasSafetyCriticalConsequence: boolean;

  /**
   * Plain-English summary of the most important consequences.
   * Suitable for display to a trade professional.
   * No internal architecture terminology.
   */
  summary: string;
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _dcCounter = 0;

function makeDcId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _dcCounter += 1;
  return `dc-${ts}-${_dcCounter}`;
}

// ─── CONSEQUENCE BUILDER ──────────────────────────────────────────────────────

function consequence(
  dependency: string,
  domain: DependencyDomain,
  classification: ConsequenceClassification,
  description: string,
  reason: string,
  safetyCritical = false,
  ruleId: string | null = null,
): DeltaConsequence {
  return {
    id: makeDcId(),
    dependency,
    domain,
    classification,
    description,
    reason,
    requiresHumanDecision: classification === 'REQUIRES_REVIEW',
    ruleId,
    safetyCritical,
  };
}

function noChange(
  dependency: string,
  domain: DependencyDomain,
  reason: string,
): DeltaConsequence {
  return consequence(dependency, domain, 'NO_CHANGE', `${dependency}: no change`, reason);
}

// ─── KNOWN ATTRIBUTES ─────────────────────────────────────────────────────────

/**
 * The set of construction attributes the delta engine understands.
 *
 * Attributes not in this set are treated as non-structural and produce
 * only a NO_CHANGE consequence for all dependencies.
 */
const STRUCTURAL_ATTRIBUTES = new Set([
  'building-height',
  'elevation-width',
  'elevation-length',
  'access-type',
  'rear-return',
  'side-return',
  'duration',
  'storeys',
  'roof-type',
  'conservatory',
  'bay-window',
  'balcony',
  'obstruction',
  'ground-conditions',
  'public-footpath',
  'highway-proximity',
]);

// ─── MAIN ANALYSIS FUNCTION ───────────────────────────────────────────────────

/**
 * Analyse the downstream consequences of a change to a construction fact.
 *
 * @param attribute     The attribute that changed (kebab-case)
 * @param previousValue The previous value (null if first assignment)
 * @param newValue      The new value
 * @param context       Optional context about the project state
 *
 * Returns a DeltaAnalysisResult with all consequences classified.
 *
 * Pure function — no side effects.
 */
export function analyseChange(
  attribute: string,
  previousValue: string | null,
  newValue: string,
  context: DeltaContext = {},
): DeltaAnalysisResult {
  const consequences: DeltaConsequence[] = [];

  if (!STRUCTURAL_ATTRIBUTES.has(attribute)) {
    // Non-structural attribute — no downstream consequences
    consequences.push(
      noChange('scaffold-geometry', 'scaffold-geometry',
        `"${attribute}" is not a structural attribute — scaffold geometry unaffected.`),
      noChange('material-quantities', 'material-quantities',
        `"${attribute}" is not a structural attribute — material quantities unaffected.`),
      noChange('pricing', 'pricing',
        `"${attribute}" is not a structural attribute — pricing unaffected.`),
    );
  } else {
    // Structural attribute — analyse each dependency
    switch (attribute) {
      case 'building-height':
        consequences.push(...analyseHeightChange(previousValue, newValue, context));
        break;
      case 'access-type':
        consequences.push(...analyseAccessChange(previousValue, newValue, context));
        break;
      case 'rear-return':
      case 'side-return':
        consequences.push(...analyseReturnChange(attribute, previousValue, newValue, context));
        break;
      case 'duration':
        consequences.push(...analyseDurationChange(previousValue, newValue, context));
        break;
      case 'conservatory':
      case 'bay-window':
      case 'balcony':
      case 'obstruction':
        consequences.push(...analyseObstructionChange(attribute, previousValue, newValue));
        break;
      case 'public-footpath':
      case 'highway-proximity':
        consequences.push(...analysePublicAccessChange(attribute, previousValue, newValue));
        break;
      default:
        consequences.push(...analyseGenericStructuralChange(attribute, previousValue, newValue));
    }
  }

  const requiresHumanReview = consequences.some(c => c.requiresHumanDecision);
  const hasSafetyCriticalConsequence = consequences.some(c => c.safetyCritical);

  const reviewItems = consequences
    .filter(c => c.requiresHumanDecision)
    .map(c => c.description);

  const automaticItems = consequences
    .filter(c => c.classification === 'AUTOMATIC')
    .map(c => c.description);

  const summaryParts: string[] = [];
  if (automaticItems.length > 0) {
    summaryParts.push(`Automatic updates: ${automaticItems.join('; ')}.`);
  }
  if (reviewItems.length > 0) {
    summaryParts.push(
      `Requires review: ${reviewItems.join('; ')}.`,
    );
  }
  if (summaryParts.length === 0) {
    summaryParts.push('No downstream consequences identified.');
  }

  return {
    attribute,
    previousValue,
    newValue,
    consequences,
    requiresHumanReview,
    hasSafetyCriticalConsequence,
    summary: summaryParts.join(' '),
  };
}

// ─── CONTEXT ──────────────────────────────────────────────────────────────────

/**
 * Optional project context that improves consequence analysis.
 */
export interface DeltaContext {
  /** Current building height in metres, if known */
  currentHeightMetres?: number | null;
  /** Whether the project is on a public highway */
  isPublicHighway?: boolean;
  /** Whether there is a rear return */
  hasRearReturn?: boolean;
  /** Current duration in weeks */
  currentDurationWeeks?: number | null;
}

// ─── ATTRIBUTE-SPECIFIC ANALYSERS ─────────────────────────────────────────────

function analyseHeightChange(
  previousValue: string | null,
  newValue: string,
  _context: DeltaContext,
): DeltaConsequence[] {
  const results: DeltaConsequence[] = [];

  // Lift configuration — AUTOMATIC (deterministic from height)
  results.push(consequence(
    'lift-configuration',
    'lift-configuration',
    'AUTOMATIC',
    'Lift configuration will need to be recalculated based on the new height.',
    'Lift count and spacing are determined directly from building height.',
  ));

  // Material quantities — AUTOMATIC
  results.push(consequence(
    'material-quantities',
    'material-quantities',
    'AUTOMATIC',
    'Material quantities will change with the revised height.',
    'Tube, fitting, and board quantities are calculated from scaffold dimensions.',
  ));

  // Pricing — AUTOMATIC (quantity-driven)
  results.push(consequence(
    'pricing',
    'pricing',
    'AUTOMATIC',
    'Estimated price will change as material quantities change.',
    'Price is calculated from material quantities and hire period.',
  ));

  // Programme — RULE_BASED (erection time scales with height)
  results.push(consequence(
    'programme',
    'programme',
    'RULE_BASED',
    'Erection and strike time may change with the revised height.',
    'Programme is estimated from scaffold complexity and height.',
    false,
    'rule:programme-height-scaling',
  ));

  // Inspection — REQUIRES_REVIEW
  // NOTE: Specific height thresholds for mandatory inspection are governed by
  // TG20, NASC guidance, and HSE requirements. These rules require authoritative
  // validation before becoming executable system logic. Until validated, this
  // consequence is always REQUIRES_REVIEW.
  results.push(consequence(
    'inspection-requirements',
    'inspection',
    'REQUIRES_REVIEW',
    'Inspection requirements should be reviewed for the revised height.',
    'Height-related inspection thresholds require professional assessment. ' +
    'Rules involving TG20/NASC/HSE are not automatically applied.',
    true,
  ));

  // Design review — REQUIRES_REVIEW
  results.push(consequence(
    'design-review',
    'design-review',
    'REQUIRES_REVIEW',
    'A design review may be required at the revised height.',
    'Structural design requirements depend on height, loading, and site conditions. ' +
    'Professional judgement required.',
    true,
  ));

  // Vehicle/load — REQUIRES_REVIEW
  results.push(consequence(
    'vehicle-load-requirements',
    'vehicle-load',
    'REQUIRES_REVIEW',
    'Vehicle and load requirements should be reviewed for the revised height.',
    'Load requirements depend on material quantities and site access. ' +
    'Professional assessment required.',
  ));

  // Previous value context
  const prev = previousValue !== null ? ` (was ${previousValue})` : '';
  results[0] = {
    ...results[0],
    description: `Lift configuration will need to be recalculated for ${newValue}${prev}.`,
  };

  return results;
}

function analyseAccessChange(
  previousValue: string | null,
  newValue: string,
  _context: DeltaContext,
): DeltaConsequence[] {
  const results: DeltaConsequence[] = [];
  const isPublic = /public|footpath|pavement|highway|road/i.test(newValue);
  const wasPublic = previousValue !== null &&
    /public|footpath|pavement|highway|road/i.test(previousValue);

  if (isPublic && !wasPublic) {
    // Access changed to public — significant consequences
    results.push(consequence(
      'access-licence',
      'access-licence',
      'REQUIRES_REVIEW',
      'A pavement licence or highway licence may be required for public access.',
      'Public access scaffolding is subject to local authority licensing requirements. ' +
      'Professional and legal assessment required.',
      true,
    ));

    results.push(consequence(
      'public-protection',
      'public-protection',
      'REQUIRES_REVIEW',
      'Public protection measures (fans, sheeting, lighting, signage) will need to be assessed.',
      'Public access scaffolding requires specific protection measures. ' +
      'Requirements depend on site conditions and local authority guidance.',
      true,
    ));

    results.push(consequence(
      'scaffold-geometry',
      'scaffold-geometry',
      'REQUIRES_REVIEW',
      'Scaffold geometry may need to change to accommodate public access requirements.',
      'Public access may affect bay widths, fan positions, and tie arrangements. ' +
      'Professional assessment required.',
      true,
    ));

    results.push(consequence(
      'pricing',
      'pricing',
      'AUTOMATIC',
      'Price will increase to reflect public access requirements.',
      'Public access scaffolding typically requires additional materials and licences.',
    ));
  } else if (!isPublic && wasPublic) {
    // Access changed from public to private
    results.push(consequence(
      'access-licence',
      'access-licence',
      'REQUIRES_REVIEW',
      'Confirm whether any existing pavement licence needs to be cancelled.',
      'If a licence was obtained for public access, it may need to be returned.',
    ));

    results.push(consequence(
      'pricing',
      'pricing',
      'AUTOMATIC',
      'Price may decrease as public access requirements are removed.',
      'Private access typically requires fewer materials and no licence costs.',
    ));
  } else {
    // Access type changed but both are same category
    results.push(consequence(
      'scaffold-geometry',
      'scaffold-geometry',
      'REQUIRES_REVIEW',
      'Access change should be reviewed to confirm scaffold geometry remains appropriate.',
      'Access type affects scaffold positioning and approach.',
    ));

    results.push(consequence(
      'pricing',
      'pricing',
      'RULE_BASED',
      'Price may change based on the revised access type.',
      'Access type affects material requirements and programme.',
      false,
      'rule:access-type-pricing',
    ));
  }

  return results;
}

function analyseReturnChange(
  attribute: string,
  previousValue: string | null,
  newValue: string,
  _context: DeltaContext,
): DeltaConsequence[] {
  const results: DeltaConsequence[] = [];
  const label = attribute === 'rear-return' ? 'Rear return' : 'Side return';
  const isAdded = /yes|true|present|added/i.test(newValue) &&
    (previousValue === null || /no|false|absent|removed/i.test(previousValue));
  const isRemoved = /no|false|absent|removed/i.test(newValue) &&
    previousValue !== null && /yes|true|present|added/i.test(previousValue);

  if (isAdded) {
    results.push(consequence(
      'scaffold-geometry',
      'scaffold-geometry',
      'REQUIRES_REVIEW',
      `${label} added — scaffold geometry will need to be reassessed.`,
      `A ${label.toLowerCase()} changes the scaffold footprint and may affect tie arrangements. ` +
      'Professional assessment required.',
      true,
    ));

    results.push(consequence(
      'material-quantities',
      'material-quantities',
      'AUTOMATIC',
      `${label} added — material quantities will increase.`,
      'Additional scaffold sections are required to cover the return.',
    ));

    results.push(consequence(
      'pricing',
      'pricing',
      'AUTOMATIC',
      `${label} added — price will increase.`,
      'Additional material and erection time required for the return.',
    ));

    results.push(consequence(
      'programme',
      'programme',
      'RULE_BASED',
      `${label} added — programme may extend.`,
      'Additional scaffold sections require additional erection and strike time.',
      false,
      'rule:return-programme-extension',
    ));
  } else if (isRemoved) {
    results.push(consequence(
      'scaffold-geometry',
      'scaffold-geometry',
      'REQUIRES_REVIEW',
      `${label} removed — scaffold geometry should be reviewed.`,
      'Removing a return changes the scaffold footprint. Confirm the revised design is appropriate.',
    ));

    results.push(consequence(
      'material-quantities',
      'material-quantities',
      'AUTOMATIC',
      `${label} removed — material quantities will decrease.`,
      'Fewer scaffold sections required without the return.',
    ));

    results.push(consequence(
      'pricing',
      'pricing',
      'AUTOMATIC',
      `${label} removed — price will decrease.`,
      'Fewer materials and less erection time required.',
    ));
  } else {
    // Changed but not clearly added or removed
    results.push(consequence(
      'scaffold-geometry',
      'scaffold-geometry',
      'REQUIRES_REVIEW',
      `${label} changed — scaffold geometry should be reviewed.`,
      'Return dimensions affect scaffold footprint and material quantities.',
    ));

    results.push(consequence(
      'material-quantities',
      'material-quantities',
      'RULE_BASED',
      `${label} changed — material quantities may change.`,
      'Return dimensions affect the number of scaffold sections required.',
      false,
      'rule:return-material-quantities',
    ));

    results.push(consequence(
      'pricing',
      'pricing',
      'RULE_BASED',
      `${label} changed — price may change.`,
      'Material quantities affect the estimated price.',
      false,
      'rule:return-pricing',
    ));
  }

  return results;
}

function analyseDurationChange(
  previousValue: string | null,
  newValue: string,
  _context: DeltaContext,
): DeltaConsequence[] {
  const results: DeltaConsequence[] = [];

  // Hire period — AUTOMATIC
  results.push(consequence(
    'hire-period',
    'programme',
    'AUTOMATIC',
    `Hire period updated to ${newValue}.`,
    'Duration directly determines the hire period.',
  ));

  // Pricing — AUTOMATIC (hire cost is duration-driven)
  results.push(consequence(
    'pricing',
    'pricing',
    'AUTOMATIC',
    'Hire cost will change with the revised duration.',
    'Hire cost is calculated from the hire period.',
  ));

  // Inspection — REQUIRES_REVIEW
  // NOTE: Inspection frequency rules (e.g. 7-day inspection cycle) are governed
  // by NASC/HSE guidance. Until validated and registered, always REQUIRES_REVIEW.
  results.push(consequence(
    'inspection-schedule',
    'inspection',
    'REQUIRES_REVIEW',
    'Inspection schedule should be reviewed for the revised duration.',
    'Inspection frequency requirements depend on duration and site conditions. ' +
    'Rules involving NASC/HSE guidance require professional assessment.',
    true,
  ));

  // Variation — REQUIRES_REVIEW if duration extends
  const prevWeeks = previousValue !== null ? parseFloat(previousValue) : null;
  const newWeeks = parseFloat(newValue);
  if (!isNaN(newWeeks) && prevWeeks !== null && !isNaN(prevWeeks) && newWeeks > prevWeeks) {
    results.push(consequence(
      'variation-required',
      'variation',
      'REQUIRES_REVIEW',
      'Duration extension may require a formal variation to the agreed contract.',
      'Extensions beyond the agreed hire period typically require a variation order.',
    ));
  }

  return results;
}

function analyseObstructionChange(
  attribute: string,
  _previousValue: string | null,
  _newValue: string,
): DeltaConsequence[] {
  const label = attribute.replace(/-/g, ' ');
  return [
    consequence(
      'scaffold-geometry',
      'scaffold-geometry',
      'REQUIRES_REVIEW',
      `${label} — scaffold geometry will need to be assessed.`,
      `A ${label} may affect normal scaffold support and access. ` +
      'Professional assessment required before scaffold design can proceed.',
      true,
    ),
    consequence(
      'structural-assessment',
      'structural-assessment',
      'REQUIRES_REVIEW',
      `${label} — structural assessment may be required.`,
      `A ${label} may affect load paths and tie arrangements. ` +
      'This requires professional structural assessment — the system cannot determine this automatically.',
      true,
    ),
    consequence(
      'pricing',
      'pricing',
      'REQUIRES_REVIEW',
      `${label} — price cannot be confirmed until the geometry is assessed.`,
      'Price depends on the scaffold geometry, which requires professional assessment.',
    ),
  ];
}

function analysePublicAccessChange(
  attribute: string,
  _previousValue: string | null,
  _newValue: string,
): DeltaConsequence[] {
  const label = attribute === 'public-footpath' ? 'Public footpath' : 'Highway proximity';
  return [
    consequence(
      'access-licence',
      'access-licence',
      'REQUIRES_REVIEW',
      `${label} — licensing requirements should be assessed.`,
      'Public access scaffolding is subject to local authority licensing. ' +
      'Professional and legal assessment required.',
      true,
    ),
    consequence(
      'public-protection',
      'public-protection',
      'REQUIRES_REVIEW',
      `${label} — public protection measures should be assessed.`,
      'Public access scaffolding requires specific protection measures. ' +
      'Requirements depend on site conditions and local authority guidance.',
      true,
    ),
  ];
}

function analyseGenericStructuralChange(
  attribute: string,
  _previousValue: string | null,
  _newValue: string,
): DeltaConsequence[] {
  return [
    consequence(
      'scaffold-geometry',
      'scaffold-geometry',
      'REQUIRES_REVIEW',
      `${attribute} changed — scaffold geometry should be reviewed.`,
      `Changes to ${attribute} may affect scaffold design. Professional assessment recommended.`,
    ),
    consequence(
      'material-quantities',
      'material-quantities',
      'RULE_BASED',
      `${attribute} changed — material quantities may change.`,
      `${attribute} may affect the number of scaffold sections required.`,
      false,
      'rule:generic-structural-quantities',
    ),
    consequence(
      'pricing',
      'pricing',
      'RULE_BASED',
      `${attribute} changed — price may change.`,
      'Material quantities affect the estimated price.',
      false,
      'rule:generic-structural-pricing',
    ),
  ];
}

// ─── SPEC EXAMPLE TEST ────────────────────────────────────────────────────────

/**
 * The spec example delta test (section 8 of the build spec).
 *
 * Initial state:
 *   Height = 8.5m, Length = 22m, Access = Private Driveway,
 *   Rear Return = No, Duration = 1 week
 *
 * Changed state:
 *   Height = 9.2m, Access = Public Footpath,
 *   Rear Return = Yes, Duration = 2 weeks
 *
 * Returns the full delta analysis for each changed attribute.
 */
export interface SpecExampleDeltaResult {
  heightDelta: DeltaAnalysisResult;
  accessDelta: DeltaAnalysisResult;
  rearReturnDelta: DeltaAnalysisResult;
  durationDelta: DeltaAnalysisResult;
}

export function runSpecExampleDelta(): SpecExampleDeltaResult {
  return {
    heightDelta: analyseChange('building-height', '8.5m', '9.2m'),
    accessDelta: analyseChange('access-type', 'Private Driveway', 'Public Footpath'),
    rearReturnDelta: analyseChange('rear-return', 'No', 'Yes'),
    durationDelta: analyseChange('duration', '1 week', '2 weeks'),
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Get all consequences that require human review from a delta result.
 */
export function getReviewRequired(result: DeltaAnalysisResult): DeltaConsequence[] {
  return result.consequences.filter(c => c.requiresHumanDecision);
}

/**
 * Get all automatic consequences from a delta result.
 */
export function getAutomaticConsequences(result: DeltaAnalysisResult): DeltaConsequence[] {
  return result.consequences.filter(c => c.classification === 'AUTOMATIC');
}

/**
 * Get all safety-critical consequences from a delta result.
 */
export function getSafetyCriticalConsequences(
  result: DeltaAnalysisResult,
): DeltaConsequence[] {
  return result.consequences.filter(c => c.safetyCritical);
}

/**
 * Build a plain-English summary of a delta result suitable for display
 * to a trade professional. No internal architecture terminology.
 */
export function buildDeltaSummary(result: DeltaAnalysisResult): string {
  const parts: string[] = [
    `${result.attribute}: ${result.previousValue ?? 'not set'} → ${result.newValue}`,
  ];

  const automatic = getAutomaticConsequences(result);
  const review = getReviewRequired(result);
  const safetyCritical = getSafetyCriticalConsequences(result);

  if (automatic.length > 0) {
    parts.push(`Will update automatically: ${automatic.map(c => c.dependency).join(', ')}.`);
  }

  if (review.length > 0) {
    parts.push(
      `Needs professional review: ${review.map(c => c.dependency).join(', ')}.`,
    );
  }

  if (safetyCritical.length > 0) {
    parts.push(
      `Safety-critical items requiring review: ${safetyCritical.map(c => c.dependency).join(', ')}.`,
    );
  }

  return parts.join(' ');
}
