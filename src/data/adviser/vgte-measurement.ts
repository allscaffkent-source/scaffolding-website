/**
 * Visual Gesture Transit Engine (VGTE) — Measurement Engine
 *
 * Pure functions for creating, updating, and querying VGTE measurements.
 *
 * RULES:
 * - All functions are pure (no side effects beyond the store they return).
 * - Measurements are NEVER destroyed — old values move to revisionHistory.
 * - Confidence can only be promoted upward (higher rank), never demoted,
 *   except by explicit correction with a reason.
 * - Scale is NEVER manufactured. If no scale is available, metres is null.
 * - No external dependencies. No npm packages.
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import type {
  VGTEMeasurement,
  VGTEMeasurementStore,
  VGTEDelta,
  VGTEAffectedField,
  VGTEElevation,
  VGTEDimensionType,
  VGTEScaleSource,
  VGTEScaleReference,
  MeasurementConfidence,
  ImagePoint,
  MeasurementRevision,
  ElevationTapResult,
} from './vgte-types';
import { CONFIDENCE_RANK } from './vgte-types';

// ─── ID GENERATION ────────────────────────────────────────────────────────────

/**
 * Generate a collision-safe VGTE identifier.
 *
 * Uses the same pattern as makeId() in project-brain.ts and
 * makeFactId() in declared-facts.ts: base-36 timestamp + counter.
 *
 * The counter must be unique within the current operation (e.g. the
 * current length of the measurements array).
 */
export function makeVGTEId(prefix: string, counter: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  return `vgte-${prefix}-${ts}-${counter}`;
}

// ─── STORE CREATION ───────────────────────────────────────────────────────────

/**
 * Create an empty VGTEMeasurementStore for a given address.
 */
export function createMeasurementStore(address: string | null): VGTEMeasurementStore {
  return {
    measurements: {},
    order: [],
    address,
    createdAt: new Date().toISOString(),
  };
}

// ─── MEASUREMENT CREATION ─────────────────────────────────────────────────────

export interface CreateMeasurementParams {
  address: string;
  elevation: VGTEElevation;
  dimensionType: VGTEDimensionType;
  label: string;
  pixelDistance: number;
  metres: number | null;
  scaleSource: VGTEScaleSource;
  confidence: MeasurementConfidence;
  imageSource: string | null;
  pointA: ImagePoint;
  pointB: ImagePoint;
  scaleReference: VGTEScaleReference | null;
  operator: string;
  turnIndex: number;
  notes: string | null;
}

/**
 * Create a new measurement and add it to the store.
 *
 * Returns the updated store and the new measurement ID.
 */
export function createMeasurement(
  store: VGTEMeasurementStore,
  params: CreateMeasurementParams,
): { store: VGTEMeasurementStore; measurementId: string } {
  const id = makeVGTEId('meas', store.order.length);
  const now = new Date().toISOString();

  const measurement: VGTEMeasurement = {
    id,
    address: params.address,
    elevation: params.elevation,
    dimensionType: params.dimensionType,
    label: params.label,
    pixelDistance: params.pixelDistance,
    metres: params.metres,
    scaleSource: params.scaleSource,
    confidence: params.confidence,
    imageSource: params.imageSource,
    pointA: params.pointA,
    pointB: params.pointB,
    scaleReference: params.scaleReference,
    operator: params.operator,
    createdAt: now,
    updatedAt: now,
    turnIndex: params.turnIndex,
    revisionHistory: [],
    verified: false,
    notes: params.notes,
  };

  return {
    store: {
      ...store,
      measurements: { ...store.measurements, [id]: measurement },
      order: [...store.order, id],
    },
    measurementId: id,
  };
}

// ─── MEASUREMENT UPDATE ───────────────────────────────────────────────────────

export interface UpdateMeasurementParams {
  /** New pixel distance */
  pixelDistance: number;
  /** New metres value (null if no scale available) */
  metres: number | null;
  /** New scale source */
  scaleSource: VGTEScaleSource;
  /** New confidence level */
  confidence: MeasurementConfidence;
  /** New scale reference (if changed) */
  scaleReference: VGTEScaleReference | null;
  /** New image points (if the measurement was re-drawn) */
  pointA?: ImagePoint;
  pointB?: ImagePoint;
  /** Why this measurement is being updated */
  reason: string;
  /** Who is making the update */
  operator: string;
  /** New notes (if changed) */
  notes?: string | null;
}

/**
 * Update an existing measurement.
 *
 * The old value is NEVER destroyed — it is moved to revisionHistory.
 * Returns the updated store and a delta record describing the change.
 *
 * Throws if the measurement ID does not exist in the store.
 */
export function updateMeasurement(
  store: VGTEMeasurementStore,
  measurementId: string,
  params: UpdateMeasurementParams,
): { store: VGTEMeasurementStore; delta: VGTEDelta } {
  const existing = store.measurements[measurementId];
  if (!existing) {
    throw new Error(`VGTE: measurement ${measurementId} not found in store`);
  }

  const now = new Date().toISOString();

  // Build the revision record from the current (about-to-be-superseded) values
  const revision: MeasurementRevision = {
    previousMetres: existing.metres,
    previousPixelDistance: existing.pixelDistance,
    previousConfidence: existing.confidence,
    previousScaleSource: existing.scaleSource,
    reason: params.reason,
    operator: params.operator,
    revisedAt: now,
  };

  const updated: VGTEMeasurement = {
    ...existing,
    pixelDistance: params.pixelDistance,
    metres: params.metres,
    scaleSource: params.scaleSource,
    confidence: params.confidence,
    scaleReference: params.scaleReference,
    pointA: params.pointA ?? existing.pointA,
    pointB: params.pointB ?? existing.pointB,
    notes: params.notes !== undefined ? params.notes : existing.notes,
    updatedAt: now,
    revisionHistory: [...existing.revisionHistory, revision],
  };

  const delta = buildDelta(measurementId, existing, updated, now);

  return {
    store: {
      ...store,
      measurements: { ...store.measurements, [measurementId]: updated },
    },
    delta,
  };
}

// ─── CONFIDENCE PROMOTION ─────────────────────────────────────────────────────

/**
 * Promote a measurement's confidence level.
 *
 * Confidence can only be promoted upward (higher rank).
 * Attempting to demote confidence throws an error — use updateMeasurement
 * with an explicit reason if a correction is genuinely needed.
 *
 * Returns the updated store and a delta record.
 */
export function promoteMeasurementConfidence(
  store: VGTEMeasurementStore,
  measurementId: string,
  newConfidence: MeasurementConfidence,
  params: {
    metres: number | null;
    scaleSource: VGTEScaleSource;
    scaleReference: VGTEScaleReference | null;
    reason: string;
    operator: string;
  },
): { store: VGTEMeasurementStore; delta: VGTEDelta } {
  const existing = store.measurements[measurementId];
  if (!existing) {
    throw new Error(`VGTE: measurement ${measurementId} not found in store`);
  }

  const currentRank = CONFIDENCE_RANK[existing.confidence];
  const newRank = CONFIDENCE_RANK[newConfidence];

  if (newRank < currentRank) {
    throw new Error(
      `VGTE: cannot demote confidence from ${existing.confidence} (rank ${currentRank}) ` +
      `to ${newConfidence} (rank ${newRank}). Use updateMeasurement with an explicit reason.`
    );
  }

  return updateMeasurement(store, measurementId, {
    pixelDistance: existing.pixelDistance,
    metres: params.metres,
    scaleSource: params.scaleSource,
    confidence: newConfidence,
    scaleReference: params.scaleReference,
    reason: params.reason,
    operator: params.operator,
  });
}

// ─── DELTA DETECTION ─────────────────────────────────────────────────────────

/**
 * Build a VGTEDelta record describing the change between two measurement states.
 *
 * The delta identifies which downstream construction values may be affected
 * by the change. These are recorded for review — never silently overwritten.
 */
function buildDelta(
  measurementId: string,
  before: VGTEMeasurement,
  after: VGTEMeasurement,
  recordedAt: string,
): VGTEDelta {
  const affectedFields = detectAffectedFields(before, after);

  return {
    measurementId,
    previousMetres: before.metres,
    newMetres: after.metres,
    previousConfidence: before.confidence,
    newConfidence: after.confidence,
    affectedFields,
    recordedAt,
  };
}

/**
 * Determine which downstream project fields may be affected by a measurement change.
 *
 * This is the VGTE's integration point with the Delta Engine.
 * The returned fields are advisory — they must be reviewed, not auto-applied.
 */
function detectAffectedFields(
  before: VGTEMeasurement,
  after: VGTEMeasurement,
): VGTEAffectedField[] {
  const fields: VGTEAffectedField[] = [];

  // If the metres value changed, downstream quantities are affected
  const metresChanged = before.metres !== after.metres;
  if (!metresChanged) return fields;

  switch (after.dimensionType) {
    case 'elevation-width':
      fields.push({
        field: 'scaffold-area',
        description: 'Scaffold area depends on elevation width × working height',
        requiresReview: true,
      });
      fields.push({
        field: 'lift-count',
        description: 'Number of scaffold lifts may change with elevation width',
        requiresReview: false,
      });
      fields.push({
        field: 'quote-total',
        description: 'Quote total depends on scaffold area',
        requiresReview: true,
      });
      break;

    case 'working-height':
      fields.push({
        field: 'scaffold-area',
        description: 'Scaffold area depends on working height × elevation width',
        requiresReview: true,
      });
      fields.push({
        field: 'lift-count',
        description: 'Number of scaffold lifts depends on working height',
        requiresReview: true,
      });
      fields.push({
        field: 'quote-total',
        description: 'Quote total depends on scaffold area and lift count',
        requiresReview: true,
      });
      break;

    case 'scaffold-area':
      fields.push({
        field: 'quantities',
        description: 'Material quantities depend on scaffold area',
        requiresReview: true,
      });
      fields.push({
        field: 'quote-total',
        description: 'Quote total depends on scaffold area',
        requiresReview: true,
      });
      break;

    case 'return-width':
      fields.push({
        field: 'scaffold-area',
        description: 'Scaffold area includes return dimensions',
        requiresReview: true,
      });
      break;

    case 'chimney-height':
    case 'chimney-width':
      fields.push({
        field: 'chimney-scaffold-type',
        description: 'Chimney scaffold approach depends on chimney dimensions',
        requiresReview: true,
      });
      fields.push({
        field: 'quote-total',
        description: 'Quote total may change with chimney dimensions',
        requiresReview: true,
      });
      break;

    case 'access-width':
      fields.push({
        field: 'scaffold-access-type',
        description: 'Scaffold access configuration depends on access width',
        requiresReview: false,
      });
      break;

    default:
      // For other dimension types, flag for general review
      fields.push({
        field: 'project-dimensions',
        description: `${after.dimensionType} dimension changed — review project dimensions`,
        requiresReview: false,
      });
  }

  return fields;
}

// ─── ELEVATION TAP DETECTION ─────────────────────────────────────────────────

/**
 * Determine which elevation the user tapped on a property image.
 *
 * The image is divided into four quadrants. The tap position determines
 * which elevation is most likely. If the tap is near the centre (ambiguous),
 * the result is UNKNOWN and the UI must show the explicit selection buttons.
 *
 * This is a simple geometric heuristic — it does not use computer vision
 * or any external service. It is honest about its limitations.
 *
 * @param tapX  Tap X position as a fraction of image width (0–1)
 * @param tapY  Tap Y position as a fraction of image height (0–1)
 * @param imageWidth   Image width in pixels
 * @param imageHeight  Image height in pixels
 */
export function detectElevationFromTap(
  tapX: number,
  tapY: number,
  imageWidth: number,
  imageHeight: number,
): ElevationTapResult {
  const tapPoint = {
    x: Math.round(tapX * imageWidth),
    y: Math.round(tapY * imageHeight),
  };

  // Normalised position (0–1)
  const nx = tapX;
  const ny = tapY;

  // Ambiguity zone: within 20% of centre in either axis
  const AMBIGUITY_MARGIN = 0.20;
  const centreX = 0.5;
  const centreY = 0.5;

  const nearCentreX = Math.abs(nx - centreX) < AMBIGUITY_MARGIN;
  const nearCentreY = Math.abs(ny - centreY) < AMBIGUITY_MARGIN;

  if (nearCentreX && nearCentreY) {
    // Tap is in the ambiguous centre zone — cannot determine elevation
    return { elevation: 'UNKNOWN', confident: false, tapPoint };
  }

  // Determine the dominant axis
  const distFromCentreX = Math.abs(nx - centreX);
  const distFromCentreY = Math.abs(ny - centreY);

  if (distFromCentreX > distFromCentreY) {
    // Horizontal tap — left or right side
    return {
      elevation: nx < centreX ? 'LEFT' : 'RIGHT',
      confident: distFromCentreX > 0.30,
      tapPoint,
    };
  } else {
    // Vertical tap — front (top) or rear (bottom)
    // Convention: top of image = front elevation, bottom = rear
    return {
      elevation: ny < centreY ? 'FRONT' : 'REAR',
      confident: distFromCentreY > 0.30,
      tapPoint,
    };
  }
}

// ─── PIXEL DISTANCE ───────────────────────────────────────────────────────────

/**
 * Calculate the pixel distance between two image points.
 */
export function pixelDistance(a: ImagePoint, b: ImagePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// ─── SCALE CONVERSION ─────────────────────────────────────────────────────────

/**
 * Convert a pixel distance to metres using a scale reference.
 *
 * Returns null if no scale reference is available.
 * Never manufactures accuracy.
 */
export function pixelsToMetres(
  pixels: number,
  scaleReference: VGTEScaleReference | null,
): number | null {
  if (!scaleReference || scaleReference.pixelsPerMetre <= 0) return null;
  return pixels / scaleReference.pixelsPerMetre;
}

/**
 * Build a scale reference from a user-supplied known dimension.
 *
 * @param pointA         First point of the reference line in image coordinates
 * @param pointB         Second point of the reference line in image coordinates
 * @param knownMetres    The real-world dimension the user supplied
 * @param description    What the reference represents (e.g. "front door height")
 */
export function buildScaleReference(
  pointA: ImagePoint,
  pointB: ImagePoint,
  knownMetres: number,
  description: string | null,
): VGTEScaleReference {
  const pixels = pixelDistance(pointA, pointB);
  return {
    pointA,
    pointB,
    pixelDistance: pixels,
    knownMetres,
    pixelsPerMetre: pixels / knownMetres,
    setAt: new Date().toISOString(),
    description,
  };
}

// ─── STORE QUERIES ────────────────────────────────────────────────────────────

/**
 * Get all measurements for a specific elevation.
 */
export function getMeasurementsForElevation(
  store: VGTEMeasurementStore,
  elevation: VGTEElevation,
): VGTEMeasurement[] {
  return store.order
    .map(id => store.measurements[id])
    .filter(m => m.elevation === elevation);
}

/**
 * Get all measurements of a specific dimension type.
 */
export function getMeasurementsByType(
  store: VGTEMeasurementStore,
  dimensionType: VGTEDimensionType,
): VGTEMeasurement[] {
  return store.order
    .map(id => store.measurements[id])
    .filter(m => m.dimensionType === dimensionType);
}

/**
 * Get the most authoritative measurement for a given elevation + dimension type.
 *
 * "Most authoritative" = highest confidence rank.
 * If multiple measurements have the same confidence, the most recent is returned.
 */
export function getMostAuthoritativeMeasurement(
  store: VGTEMeasurementStore,
  elevation: VGTEElevation,
  dimensionType: VGTEDimensionType,
): VGTEMeasurement | null {
  const candidates = store.order
    .map(id => store.measurements[id])
    .filter(m => m.elevation === elevation && m.dimensionType === dimensionType);

  if (candidates.length === 0) return null;

  return candidates.reduce((best, current) => {
    const bestRank = CONFIDENCE_RANK[best.confidence];
    const currentRank = CONFIDENCE_RANK[current.confidence];
    if (currentRank > bestRank) return current;
    if (currentRank === bestRank && current.updatedAt > best.updatedAt) return current;
    return best;
  });
}

/**
 * Check whether a measurement store has any measurements requiring review
 * (i.e. measurements with pending deltas that have requiresReview fields).
 */
export function hasUnreviewedMeasurements(
  store: VGTEMeasurementStore,
): boolean {
  return store.order.some(id => {
    const m = store.measurements[id];
    return m.revisionHistory.length > 0 && !m.verified;
  });
}

/**
 * Format a measurement value for display.
 *
 * If metres is available, shows e.g. "8.7m".
 * If no scale is available, shows "~{pixels}px (scale not set)".
 * Never claims accuracy that isn't there.
 */
export function formatMeasurement(measurement: VGTEMeasurement): string {
  if (measurement.metres !== null) {
    return `${measurement.metres.toFixed(2)}m`;
  }
  return `${Math.round(measurement.pixelDistance)}px (set scale to convert)`;
}

/**
 * Get a human-readable confidence label for display.
 * The internal confidence tier names are never shown to the user.
 */
export function formatConfidenceLabel(confidence: MeasurementConfidence): string {
  switch (confidence) {
    case 'IMAGE_ESTIMATE':          return 'Image estimate';
    case 'USER_CALIBRATED_MEASUREMENT': return 'Calibrated';
    case 'TRADE_VERIFIED':          return 'Trade verified';
    case 'PHYSICALLY_SURVEYED':     return 'Site measured';
  }
}

// ─── DIMENSION INPUT PARSER ───────────────────────────────────────────────────

/**
 * Result of parsing a natural-language dimension string.
 *
 * INVARIANT: rawInput is always preserved exactly as the user typed it.
 * interpretedMetres is null when the input cannot be parsed.
 */
export interface ParsedDimension {
  /** Exact string the user typed — never modified */
  rawInput: string;
  /** Normalised value in metres, or null if unparseable */
  interpretedMetres: number | null;
  /** The unit detected in the input */
  unit: 'metres' | 'feet' | 'millimetres' | 'centimetres' | 'unknown';
  /** Whether the value was successfully parsed */
  valid: boolean;
}

/**
 * Parse a natural-language dimension string into metres.
 *
 * Handles all formats specified in the Ask It product spec:
 *
 *   6 metres          → 6.00 m
 *   6.5 metres        → 6.50 m
 *   6m                → 6.00 m
 *   2 metres 40       → 2.40 m  (metres + centimetres)
 *   2400 millimetres  → 2.40 m
 *   240 centimetres   → 2.40 m
 *   20 feet           → 6.10 m
 *   20 foot 6         → 6.25 m  (feet + inches)
 *   20 feet 6 inches  → 6.25 m
 *   20ft 6in          → 6.25 m
 *   8.5               → 8.50 m  (bare number assumed metres)
 *
 * RULES:
 * - Never invents a value. Returns null when the input is genuinely ambiguous.
 * - Bare numbers (no unit) are assumed to be metres — the UK default.
 * - Preserves rawInput exactly.
 * - No external dependencies.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */
export function parseDimensionInput(raw: string): ParsedDimension {
  const input = raw.trim();
  const lower = input.toLowerCase().replace(/[,]/g, '');

  // ── Millimetres ─────────────────────────────────────────────────────────────
  // "2400 millimetres", "2400mm", "2400 mm"
  // eslint-disable-next-line security/detect-unsafe-regex
  const mmMatch = lower.match(/^(\d+(?:\.\d+)?)\s*(?:millimetres?|millimeters?|mm)$/);
  if (mmMatch) {
    const mm = parseFloat(mmMatch[1]);
    return { rawInput: input, interpretedMetres: round2(mm / 1000), unit: 'millimetres', valid: true };
  }

  // ── Centimetres ─────────────────────────────────────────────────────────────
  // "240 centimetres", "240cm", "240 cm"
  // eslint-disable-next-line security/detect-unsafe-regex
  const cmMatch = lower.match(/^(\d+(?:\.\d+)?)\s*(?:centimetres?|centimeters?|cm)$/);
  if (cmMatch) {
    const cm = parseFloat(cmMatch[1]);
    return { rawInput: input, interpretedMetres: round2(cm / 100), unit: 'centimetres', valid: true };
  }

  // ── Feet + inches ───────────────────────────────────────────────────────────
  // "20 feet 6 inches", "20 foot 6", "20ft 6in", "20' 6\"", "20'6\""
  const ftInMatch = lower.match(
    // eslint-disable-next-line security/detect-unsafe-regex
    /^(\d+(?:\.\d+)?)\s*(?:feet|foot|ft|')[\s]*(\d+(?:\.\d+)?)\s*(?:inches?|in|")?$/
  );
  if (ftInMatch) {
    const ft = parseFloat(ftInMatch[1]);
    const inches = parseFloat(ftInMatch[2]);
    return { rawInput: input, interpretedMetres: round2((ft * 12 + inches) * 0.0254), unit: 'feet', valid: true };
  }

  // ── Feet only ───────────────────────────────────────────────────────────────
  // "20 feet", "20 foot", "20ft", "20'"
  // eslint-disable-next-line security/detect-unsafe-regex
  const ftMatch = lower.match(/^(\d+(?:\.\d+)?)\s*(?:feet|foot|ft|')$/);
  if (ftMatch) {
    const ft = parseFloat(ftMatch[1]);
    return { rawInput: input, interpretedMetres: round2(ft * 0.3048), unit: 'feet', valid: true };
  }

  // ── Metres + centimetres ────────────────────────────────────────────────────
  // "2 metres 40", "2m 40", "2 m 40cm", "2.0 metres 40"
  const mCmMatch = lower.match(
    // eslint-disable-next-line security/detect-unsafe-regex
    /^(\d+(?:\.\d+)?)\s*(?:metres?|meters?|m)\s+(\d+(?:\.\d+)?)\s*(?:centimetres?|centimeters?|cm)?$/
  );
  if (mCmMatch) {
    const m = parseFloat(mCmMatch[1]);
    const cm = parseFloat(mCmMatch[2]);
    return { rawInput: input, interpretedMetres: round2(m + cm / 100), unit: 'metres', valid: true };
  }

  // ── Metres only ─────────────────────────────────────────────────────────────
  // "6 metres", "6.5 metres", "6m", "6 m", "6meter"
  // eslint-disable-next-line security/detect-unsafe-regex
  const mMatch = lower.match(/^(\d+(?:\.\d+)?)\s*(?:metres?|meters?|m)$/);
  if (mMatch) {
    const m = parseFloat(mMatch[1]);
    return { rawInput: input, interpretedMetres: round2(m), unit: 'metres', valid: true };
  }

  // ── Bare number — assumed metres (UK default) ────────────────────────────────
  // "8.5", "6", "12"
  // eslint-disable-next-line security/detect-unsafe-regex
  const bareMatch = lower.match(/^(\d+(?:\.\d+)?)$/);
  if (bareMatch) {
    const m = parseFloat(bareMatch[1]);
    // Sanity check: scaffolding dimensions are typically 0.5–100 metres
    if (m >= 0.5 && m <= 100) {
      return { rawInput: input, interpretedMetres: round2(m), unit: 'metres', valid: true };
    }
  }

  // ── Unparseable ─────────────────────────────────────────────────────────────
  return { rawInput: input, interpretedMetres: null, unit: 'unknown', valid: false };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
