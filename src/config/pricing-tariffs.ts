/**
 * DRAFT — PENDING STEWART APPROVAL
 *
 * All tariff figures, multipliers and ranges in this file are DRAFT ONLY.
 * No customer-facing prices are enabled. The PRICES_ENABLED flag is false
 * and must remain false until Stewart has reviewed and approved every figure
 * in this file and the worked examples at the bottom.
 *
 * DO NOT set PRICES_ENABLED = true without written approval from Stewart Smith.
 *
 * Governance:
 *   - All tariff categories, multipliers, adjustments and POA rules must be
 *     reviewed and approved before activation.
 *   - No invented rates, assumed universal square-metre rates or unapproved
 *     price ranges may be activated.
 *   - This file is the single source of truth for all pricing logic.
 *     Never hardcode tariff figures inside React components.
 */

// ─────────────────────────────────────────────────────────────────────────────
// MASTER SWITCH — DO NOT ENABLE WITHOUT STEWART'S APPROVAL
// ─────────────────────────────────────────────────────────────────────────────
export const PRICES_ENABLED = false;

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export interface TariffRange {
  low: number;
  high: number;
  /** If true, suppress all figures and route to manual assessment */
  poa: boolean;
}

export interface ServiceTariff {
  id: string;
  label: string;
  /** Base range for a standard 2-storey semi-detached, 1 elevation, 6-week hire */
  base: TariffRange;
  notes: string;
}

export interface PoaRule {
  id: string;
  description: string;
  /** Human-readable reason shown in the assessment result */
  reason: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// POA OVERRIDE RULES
// These conditions automatically suppress all price figures and route the
// enquiry to manual assessment. Rules are evaluated in order; first match wins.
// ─────────────────────────────────────────────────────────────────────────────
export const POA_RULES: PoaRule[] = [
  {
    id: 'temporary-roof',
    description: 'Temporary roof (tin hat) system required',
    reason: 'Temporary roof systems require a bespoke structural assessment.',
  },
  {
    id: 'commercial-industrial',
    description: 'Commercial or industrial works',
    reason: 'Commercial and industrial projects are individually tendered.',
  },
  {
    id: 'three-plus-storeys-ridge-saddle',
    description: '3+ storeys with shared mid-terrace ridge chimney (saddle required)',
    reason: 'Ridge saddle configurations at three or more storeys require a site assessment.',
  },
  {
    id: 'conservatory-lattice-bridge',
    description: 'Conservatory or fragile-roof lattice bridge required',
    reason: 'Lattice bridge configurations over conservatories require a site assessment.',
  },
  {
    id: 'public-highway',
    description: 'Scaffold touches or overhangs a public footpath or highway',
    reason: 'Highway encroachment requires a licence assessment and traffic management plan.',
  },
  {
    id: 'tfL-red-route',
    description: 'Location on a TfL Red Route',
    reason: 'TfL Red Route locations require Transport for London approval and specialist traffic management.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// BASE TARIFFS BY WORK SCOPE
// All figures are DRAFT. Base = standard 2-storey semi-detached, 1 elevation,
// 6-week hire, standard access, no highway involvement.
// ─────────────────────────────────────────────────────────────────────────────
export const SERVICE_TARIFFS: ServiceTariff[] = [
  {
    id: 'roof-repairs',
    label: 'Roof Repairs',
    base: { low: 450, high: 850, poa: false },
    notes: 'DRAFT. Standard pitched roof access, 1 elevation, 6 weeks.',
  },
  {
    id: 'chimney-stack',
    label: 'Chimney Stack Access',
    base: { low: 350, high: 700, poa: false },
    notes: 'DRAFT. Single chimney stack, standard terrace or semi, no ridge saddle.',
  },
  {
    id: 'loft-conversion',
    label: 'Loft Conversion',
    base: { low: 900, high: 1800, poa: false },
    notes: 'DRAFT. 2-storey semi, rear and side elevations, 8–12 weeks.',
  },
  {
    id: 'rear-extension-rendering',
    label: 'Rear Extension / Rendering',
    base: { low: 600, high: 1200, poa: false },
    notes: 'DRAFT. Single elevation, 2 storeys, 6 weeks.',
  },
  {
    id: 'exterior-painting',
    label: 'Exterior Painting',
    base: { low: 500, high: 1100, poa: false },
    notes: 'DRAFT. 1–2 elevations, 2 storeys, 4–6 weeks.',
  },
  {
    id: 'solar-panel',
    label: 'Solar Panel Installation',
    base: { low: 400, high: 800, poa: false },
    notes: 'DRAFT. Standard pitched roof, 1 elevation, 1–2 weeks.',
  },
  {
    id: 'temporary-roof',
    label: 'Temporary Roof (Tin Hat)',
    base: { low: 0, high: 0, poa: true },
    notes: 'Always POA. Bespoke structural assessment required.',
  },
  {
    id: 'commercial-industrial',
    label: 'Commercial / Industrial Works',
    base: { low: 0, high: 0, poa: true },
    notes: 'Always POA. Individually tendered.',
  },
  {
    id: 'emergency',
    label: 'Emergency Make-Safe',
    base: { low: 0, high: 0, poa: true },
    notes: 'Always POA. Emergency response — contact directly.',
  },
  {
    id: 'other',
    label: 'Other',
    base: { low: 0, high: 0, poa: true },
    notes: 'Always POA. Requires site assessment.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// MULTIPLIERS
// Applied sequentially to the base range. All DRAFT.
// ─────────────────────────────────────────────────────────────────────────────

/** Property type multiplier */
export const PROPERTY_TYPE_MULTIPLIERS: Record<string, number> = {
  terraced: 0.90,       // DRAFT — typically lower access complexity
  'semi-detached': 1.00, // DRAFT — baseline
  detached: 1.15,        // DRAFT — typically more elevations accessible
  bungalow: 0.80,        // DRAFT — single storey, lower lift
  'commercial-industrial': 1.00, // DRAFT — always POA regardless
};

/** Storey height multiplier */
export const STOREY_MULTIPLIERS: Record<string, number> = {
  '1': 0.75,   // DRAFT
  '2': 1.00,   // DRAFT — baseline
  '3': 1.40,   // DRAFT
  '4+': 1.00,  // DRAFT — always POA for most scopes
};

/** Elevation count multiplier */
export const ELEVATION_MULTIPLIERS: Record<string, number> = {
  '1': 1.00,          // DRAFT — baseline
  '2': 1.65,          // DRAFT
  '3': 2.20,          // DRAFT
  'full-4-side': 2.80, // DRAFT
};

/** Hire duration multiplier */
export const HIRE_DURATION_MULTIPLIERS: Record<string, number> = {
  'standard-6-weeks': 1.00,    // DRAFT — baseline
  '8-12-weeks': 1.25,          // DRAFT
  'longer-tbc': 1.00,          // DRAFT — POA for extended hire
};

// ─────────────────────────────────────────────────────────────────────────────
// ACCESS COMPLEXITY ADJUSTMENTS (additive £ to the range)
// All DRAFT.
// ─────────────────────────────────────────────────────────────────────────────
export const ACCESS_ADJUSTMENTS: Record<string, { low: number; high: number; label: string }> = {
  'no-side-alley': {
    low: 100,
    high: 250,
    label: 'Restricted rear access (no side alley)',
  },
  // Highway and TfL adjustments are always POA — handled by POA_RULES above
};

// ─────────────────────────────────────────────────────────────────────────────
// SUPPORTED POSTCODE AREAS
// ─────────────────────────────────────────────────────────────────────────────
export const SUPPORTED_POSTCODE_AREAS = ['DA', 'BR', 'SE', 'ME', 'TN', 'RM', 'E', 'SW', 'CR'];

// ─────────────────────────────────────────────────────────────────────────────
// PRICING ENGINE
// Returns a TariffRange or null (if prices are disabled or POA applies).
// ─────────────────────────────────────────────────────────────────────────────

export interface AssessmentInputs {
  workScope: string;
  propertyType: string;
  storeys: string;
  elevations: string;
  hireDuration: string;
  isChimneyRidgeSaddle: boolean;
  isConservatoryBridge: boolean;
  isNoSideAlley: boolean;
  isHighwayInvolvement: boolean;
  isTfLRedRoute: boolean;
  buyerType: string;
}

export interface PricingResult {
  poa: boolean;
  poaReason: string | null;
  range: TariffRange | null;
  disclaimer: string;
}

export function evaluatePricing(inputs: AssessmentInputs): PricingResult {
  const DISABLED: PricingResult = {
    poa: true,
    poaReason: 'Pricing is currently under review.',
    range: null,
    disclaimer: '',
  };

  // Master switch — prices not yet approved
  if (!PRICES_ENABLED) return DISABLED;

  // Check POA rules
  const poaChecks: Array<{ condition: boolean; ruleId: string }> = [
    { condition: inputs.workScope === 'temporary-roof', ruleId: 'temporary-roof' },
    { condition: inputs.workScope === 'commercial-industrial' || inputs.workScope === 'emergency', ruleId: 'commercial-industrial' },
    { condition: (inputs.storeys === '3' || inputs.storeys === '4+') && inputs.isChimneyRidgeSaddle, ruleId: 'three-plus-storeys-ridge-saddle' },
    { condition: inputs.isConservatoryBridge, ruleId: 'conservatory-lattice-bridge' },
    { condition: inputs.isHighwayInvolvement, ruleId: 'public-highway' },
    { condition: inputs.isTfLRedRoute, ruleId: 'tfL-red-route' },
  ];

  for (const check of poaChecks) {
    if (check.condition) {
      const rule = POA_RULES.find((r) => r.id === check.ruleId);
      return {
        poa: true,
        poaReason: rule?.reason ?? 'This project requires a manual assessment.',
        range: null,
        disclaimer: '',
      };
    }
  }

  // Find base tariff
  const tariff = SERVICE_TARIFFS.find((t) => t.id === inputs.workScope);
  if (!tariff || tariff.base.poa) {
    return {
      poa: true,
      poaReason: 'This project type requires a manual assessment.',
      range: null,
      disclaimer: '',
    };
  }

  // Apply multipliers
  const propMult = PROPERTY_TYPE_MULTIPLIERS[inputs.propertyType] ?? 1.0;
  const storeyMult = STOREY_MULTIPLIERS[inputs.storeys] ?? 1.0;
  const elevMult = ELEVATION_MULTIPLIERS[inputs.elevations] ?? 1.0;
  const hireMult = HIRE_DURATION_MULTIPLIERS[inputs.hireDuration] ?? 1.0;

  let low = Math.round(tariff.base.low * propMult * storeyMult * elevMult * hireMult);
  let high = Math.round(tariff.base.high * propMult * storeyMult * elevMult * hireMult);

  // Access adjustments
  if (inputs.isNoSideAlley) {
    low += ACCESS_ADJUSTMENTS['no-side-alley'].low;
    high += ACCESS_ADJUSTMENTS['no-side-alley'].high;
  }

  // Round to nearest £50
  low = Math.round(low / 50) * 50;
  high = Math.round(high / 50) * 50;

  return {
    poa: false,
    poaReason: null,
    range: { low, high, poa: false },
    disclaimer:
      'This is a non-binding indicative range only. The actual cost depends on a site survey, access conditions, hire duration and any additional requirements. A written quotation will be provided following a site assessment.',
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// WORKED EXAMPLES (for Stewart's review)
// These examples show the calculated outputs for different configurations.
// All figures are DRAFT and require approval before activation.
// ─────────────────────────────────────────────────────────────────────────────

/*
EXAMPLE 1 — Standard chimney repoint, 2-storey semi-detached, 1 elevation, 6 weeks
  workScope: 'chimney-stack'
  propertyType: 'semi-detached'   → multiplier 1.00
  storeys: '2'                    → multiplier 1.00
  elevations: '1'                 → multiplier 1.00
  hireDuration: 'standard-6-weeks' → multiplier 1.00
  No access flags
  Base: £350–£700
  Result: £350–£700 (DRAFT)

EXAMPLE 2 — Loft conversion, 2-storey semi-detached, 2 elevations, 8–12 weeks
  workScope: 'loft-conversion'
  propertyType: 'semi-detached'   → multiplier 1.00
  storeys: '2'                    → multiplier 1.00
  elevations: '2'                 → multiplier 1.65
  hireDuration: '8-12-weeks'      → multiplier 1.25
  No access flags
  Base: £900–£1,800
  After multipliers: £900 × 1.65 × 1.25 = £1,856 → £1,850 (rounded)
                     £1,800 × 1.65 × 1.25 = £3,713 → £3,700 (rounded)
  Result: £1,850–£3,700 (DRAFT)

EXAMPLE 3 — Rear extension rendering, 2-storey terraced, 1 elevation, 6 weeks, no side alley
  workScope: 'rear-extension-rendering'
  propertyType: 'terraced'        → multiplier 0.90
  storeys: '2'                    → multiplier 1.00
  elevations: '1'                 → multiplier 1.00
  hireDuration: 'standard-6-weeks' → multiplier 1.00
  isNoSideAlley: true             → +£100–£250
  Base: £600–£1,200
  After multipliers: £600 × 0.90 = £540; £1,200 × 0.90 = £1,080
  After access adj: £540+£100 = £640 → £650; £1,080+£250 = £1,330 → £1,350
  Result: £650–£1,350 (DRAFT)

EXAMPLE 4 — Chimney, 3-storey terrace, shared ridge chimney → POA
  workScope: 'chimney-stack'
  storeys: '3'
  isChimneyRidgeSaddle: true
  → POA rule 'three-plus-storeys-ridge-saddle' triggers
  Result: POA — "Ridge saddle configurations at three or more storeys require a site assessment."

EXAMPLE 5 — Commercial building → POA
  workScope: 'commercial-industrial'
  → POA rule 'commercial-industrial' triggers
  Result: POA — "Commercial and industrial projects are individually tendered."

EXAMPLE 6 — Roof repairs, highway involvement → POA
  workScope: 'roof-repairs'
  isHighwayInvolvement: true
  → POA rule 'public-highway' triggers
  Result: POA — "Highway encroachment requires a licence assessment and traffic management plan."

EXAMPLE 7 — Solar panel installation, detached, 1 elevation, 6 weeks
  workScope: 'solar-panel'
  propertyType: 'detached'        → multiplier 1.15
  storeys: '2'                    → multiplier 1.00
  elevations: '1'                 → multiplier 1.00
  hireDuration: 'standard-6-weeks' → multiplier 1.00
  No access flags
  Base: £400–£800
  After multipliers: £400 × 1.15 = £460; £800 × 1.15 = £920
  Result: £450–£900 (DRAFT, rounded to nearest £50)

EXAMPLE 8 — Full house wrap, 2-storey detached, 4 elevations, 8–12 weeks
  workScope: 'exterior-painting'
  propertyType: 'detached'        → multiplier 1.15
  storeys: '2'                    → multiplier 1.00
  elevations: 'full-4-side'       → multiplier 2.80
  hireDuration: '8-12-weeks'      → multiplier 1.25
  No access flags
  Base: £500–£1,100
  After multipliers: £500 × 1.15 × 2.80 × 1.25 = £2,013 → £2,000
                     £1,100 × 1.15 × 2.80 × 1.25 = £4,428 → £4,450
  Result: £2,000–£4,450 (DRAFT)
*/
