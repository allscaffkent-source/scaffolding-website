/**
 * Visual Gesture Transit Engine (VGTE) — Scale Calculation Engine
 *
 * Handles the conversion between pixel distances and real-world metres.
 *
 * ACCURACY RULES:
 * - Never manufacture measurement accuracy.
 * - External imagery is an evidence source, not a calibrated instrument.
 * - Where reliable scale is unavailable, return null for metres and
 *   IMAGE_ESTIMATE for confidence.
 * - The user must supply a known reference dimension to get a calibrated result.
 * - A physical site measurement must be classified as PHYSICALLY_SURVEYED,
 *   not USER_CALIBRATED_MEASUREMENT.
 *
 * KNOWN LIMITATIONS OF EXTERNAL IMAGERY:
 * - Perspective distortion
 * - Image resolution
 * - Camera angle
 * - Building orientation
 * - Obstructions
 * - Image age
 * - Missing scale
 * - Incorrect property identification
 * - Incomplete geographic coverage
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import type {
  VGTEScaleReference,
  VGTEScaleSource,
  MeasurementConfidence,
  ImagePoint,
} from './vgte-types';
import { pixelDistance, buildScaleReference } from './vgte-measurement';

// ─── SCALE CALCULATION RESULT ─────────────────────────────────────────────────

/**
 * The result of a scale calculation attempt.
 */
export interface ScaleCalculationResult {
  /** The measurement in metres, or null if scale is unavailable */
  metres: number | null;
  /** The pixel distance (always available) */
  pixelDistance: number;
  /** How the scale was established */
  scaleSource: VGTEScaleSource;
  /** The confidence level appropriate for this result */
  confidence: MeasurementConfidence;
  /** The scale reference used, if any */
  scaleReference: VGTEScaleReference | null;
  /**
   * A human-readable note about the accuracy of this measurement.
   * Shown to the user when the measurement has limitations.
   */
  accuracyNote: string | null;
}

// ─── IMAGE ESTIMATE (NO SCALE) ────────────────────────────────────────────────

/**
 * Calculate a measurement from pixel distance only, with no scale information.
 *
 * Returns metres: null and confidence: IMAGE_ESTIMATE.
 * The user must set a scale reference to get a real measurement.
 *
 * This is the honest result when no calibration is available.
 */
export function calculateImageEstimate(
  pointA: ImagePoint,
  pointB: ImagePoint,
): ScaleCalculationResult {
  const pixels = pixelDistance(pointA, pointB);

  return {
    metres: null,
    pixelDistance: pixels,
    scaleSource: 'NONE',
    confidence: 'IMAGE_ESTIMATE',
    scaleReference: null,
    accuracyNote: 'Set a scale reference to convert this to metres.',
  };
}

// ─── USER CALIBRATED MEASUREMENT ─────────────────────────────────────────────

/**
 * Calculate a measurement using a user-supplied scale reference.
 *
 * The user has identified two points on the image that correspond to a
 * known real-world dimension (e.g. "the door is 2.1m tall").
 *
 * Returns confidence: USER_CALIBRATED_MEASUREMENT.
 *
 * @param measurePointA   First point of the measurement line
 * @param measurePointB   Second point of the measurement line
 * @param refPointA       First point of the reference line
 * @param refPointB       Second point of the reference line
 * @param knownMetres     The real-world dimension of the reference line
 * @param refDescription  What the reference represents (e.g. "front door height")
 */
export function calculateUserCalibratedMeasurement(
  measurePointA: ImagePoint,
  measurePointB: ImagePoint,
  refPointA: ImagePoint,
  refPointB: ImagePoint,
  knownMetres: number,
  refDescription: string | null,
): ScaleCalculationResult {
  if (knownMetres <= 0) {
    throw new Error('VGTE scale: knownMetres must be greater than zero');
  }

  const scaleReference = buildScaleReference(
    refPointA,
    refPointB,
    knownMetres,
    refDescription,
  );

  const pixels = pixelDistance(measurePointA, measurePointB);
  const metres = pixels / scaleReference.pixelsPerMetre;

  return {
    metres: roundToTwoDecimalPlaces(metres),
    pixelDistance: pixels,
    scaleSource: 'USER_REFERENCE',
    confidence: 'USER_CALIBRATED_MEASUREMENT',
    scaleReference,
    accuracyNote: buildCalibrationAccuracyNote(scaleReference),
  };
}

/**
 * Apply an existing scale reference to a new measurement.
 *
 * Used when the user has already set a scale reference and is measuring
 * additional dimensions on the same image.
 */
export function applyScaleReference(
  measurePointA: ImagePoint,
  measurePointB: ImagePoint,
  scaleReference: VGTEScaleReference,
): ScaleCalculationResult {
  const pixels = pixelDistance(measurePointA, measurePointB);
  const metres = pixels / scaleReference.pixelsPerMetre;

  return {
    metres: roundToTwoDecimalPlaces(metres),
    pixelDistance: pixels,
    scaleSource: 'USER_REFERENCE',
    confidence: 'USER_CALIBRATED_MEASUREMENT',
    scaleReference,
    accuracyNote: buildCalibrationAccuracyNote(scaleReference),
  };
}

// ─── PHYSICAL SURVEY UPDATE ───────────────────────────────────────────────────

/**
 * Record a physically surveyed measurement.
 *
 * This is used when a competent person has physically measured the dimension
 * on site (e.g. with a laser measure or tape measure).
 *
 * The confidence is PHYSICALLY_SURVEYED — NOT USER_CALIBRATED_MEASUREMENT.
 * A "laser site measure update" must use this function, not
 * calculateUserCalibratedMeasurement.
 *
 * @param metres      The physically measured value in metres
 * @param operator    Who performed the measurement
 * @param instrument  The measuring instrument used (e.g. "laser measure", "tape")
 */
export function recordPhysicallySurveyedMeasurement(
  metres: number,
  operator: string,
  instrument: string,
): {
  metres: number;
  scaleSource: VGTEScaleSource;
  confidence: MeasurementConfidence;
  accuracyNote: string;
} {
  return {
    metres: roundToTwoDecimalPlaces(metres),
    scaleSource: 'PHYSICAL_SURVEY',
    confidence: 'PHYSICALLY_SURVEYED',
    accuracyNote: `Physically measured on site by ${operator} using ${instrument}.`,
  };
}

// ─── SCALE VALIDATION ─────────────────────────────────────────────────────────

/**
 * Validate that a scale reference is geometrically reasonable.
 *
 * Returns a list of warnings. An empty array means the reference is valid.
 *
 * Checks:
 * - The reference line has non-zero length
 * - The known dimension is positive
 * - The pixels-per-metre ratio is within a plausible range for property imagery
 *   (too high = image is very small; too low = image is very large)
 */
export function validateScaleReference(
  ref: VGTEScaleReference,
): string[] {
  const warnings: string[] = [];

  if (ref.pixelDistance <= 0) {
    warnings.push('Reference line has zero length — tap two different points.');
  }

  if (ref.knownMetres <= 0) {
    warnings.push('Known dimension must be greater than zero.');
  }

  if (ref.pixelsPerMetre < 1) {
    warnings.push(
      'Scale reference produces a very low pixels-per-metre ratio. ' +
      'Check that the reference dimension is correct.'
    );
  }

  if (ref.pixelsPerMetre > 2000) {
    warnings.push(
      'Scale reference produces a very high pixels-per-metre ratio. ' +
      'Check that the reference dimension is correct.'
    );
  }

  return warnings;
}

/**
 * Determine whether a scale source is sufficient for a given confidence level.
 *
 * IMAGE_ESTIMATE requires no scale.
 * USER_CALIBRATED_MEASUREMENT requires USER_REFERENCE.
 * TRADE_VERIFIED requires USER_REFERENCE or PHYSICAL_SURVEY.
 * PHYSICALLY_SURVEYED requires PHYSICAL_SURVEY.
 */
export function isScaleSourceSufficientForConfidence(
  scaleSource: VGTEScaleSource,
  confidence: MeasurementConfidence,
): boolean {
  switch (confidence) {
    case 'IMAGE_ESTIMATE':
      return true; // No scale needed
    case 'USER_CALIBRATED_MEASUREMENT':
      return scaleSource === 'USER_REFERENCE' || scaleSource === 'PHYSICAL_SURVEY';
    case 'TRADE_VERIFIED':
      return scaleSource === 'USER_REFERENCE' || scaleSource === 'PHYSICAL_SURVEY';
    case 'PHYSICALLY_SURVEYED':
      return scaleSource === 'PHYSICAL_SURVEY';
  }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function roundToTwoDecimalPlaces(n: number): number {
  return Math.round(n * 100) / 100;
}

function buildCalibrationAccuracyNote(ref: VGTEScaleReference): string {
  const refDesc = ref.description ?? 'reference dimension';
  return (
    `Calibrated using ${refDesc} (${ref.knownMetres}m). ` +
    `Accuracy depends on image geometry and the precision of the reference.`
  );
}

// ─── CONFIDENCE TRANSITION RULES ─────────────────────────────────────────────

/**
 * Determine the appropriate confidence level for a measurement given its
 * scale source and how it was obtained.
 *
 * This enforces the correction rules from the spec:
 * - IMAGE_ESTIMATE → USER_CALIBRATED_MEASUREMENT when user sets scale
 * - → TRADE_VERIFIED when a competent trade verifies
 * - → PHYSICALLY_SURVEYED when physically measured on site
 *
 * A "laser site measure update" must produce PHYSICALLY_SURVEYED.
 */
export function determineConfidence(
  scaleSource: VGTEScaleSource,
  isPhysicallySurveyed: boolean,
  isTradeVerified: boolean,
): MeasurementConfidence {
  if (isPhysicallySurveyed) return 'PHYSICALLY_SURVEYED';
  if (isTradeVerified) return 'TRADE_VERIFIED';
  if (scaleSource === 'USER_REFERENCE') return 'USER_CALIBRATED_MEASUREMENT';
  return 'IMAGE_ESTIMATE';
}
