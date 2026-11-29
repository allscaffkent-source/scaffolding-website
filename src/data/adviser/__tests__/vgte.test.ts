/**
 * Visual Gesture Transit Engine (VGTE) — Test Suite
 *
 * Tests all 14+ items from the spec:
 *   1.  Address selection
 *   2.  Property identification (store creation)
 *   3.  Elevation tap — confident result
 *   4.  Elevation tap — fallback (UNKNOWN) when near centre
 *   5.  Touch point capture (measurement creation)
 *   6.  Point movement (measurement update)
 *   7.  Zoom / pan (transform — UI layer, tested via coordinate conversion)
 *   8.  Image estimate (no scale)
 *   9.  Missing scale — metres is null
 *  10.  User calibration (USER_CALIBRATED_MEASUREMENT)
 *  11.  Trade verification (TRADE_VERIFIED)
 *  12.  Physical survey verification (PHYSICALLY_SURVEYED)
 *  13.  Measurement correction (immutable history)
 *  14.  Immutable history — old values preserved
 *  15.  Confidence transitions — promotion only
 *  16.  Confidence demotion — throws
 *  17.  Delta propagation — affected fields
 *  18.  Project-State integration — store queries
 *  19.  Mobile/touch interaction — pixel distance calculation
 *  20.  Scale validation
 *  21.  Identifier safety — no collisions
 *  22.  Regression against existing Ask It functionality
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  makeVGTEId,
  createMeasurementStore,
  createMeasurement,
  updateMeasurement,
  promoteMeasurementConfidence,
  detectElevationFromTap,
  pixelDistance,
  pixelsToMetres,
  buildScaleReference,
  getMeasurementsForElevation,
  getMeasurementsByType,
  getMostAuthoritativeMeasurement,
  hasUnreviewedMeasurements,
  formatMeasurement,
  formatConfidenceLabel,
} from '../vgte-measurement';
import {
  calculateImageEstimate,
  calculateUserCalibratedMeasurement,
  applyScaleReference,
  recordPhysicallySurveyedMeasurement,
  validateScaleReference,
  isScaleSourceSufficientForConfidence,
  determineConfidence,
} from '../vgte-scale';
import { CONFIDENCE_RANK } from '../vgte-types';
import type { VGTEMeasurementStore } from '../vgte-types';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function makeStore(address = '328 Well Hall Road, Eltham, SE9 6SX'): VGTEMeasurementStore {
  return createMeasurementStore(address);
}

const PT_A = { x: 100, y: 200 };
const PT_B = { x: 400, y: 200 }; // 300px horizontal

// ─── 1. ADDRESS SELECTION ─────────────────────────────────────────────────────

describe('1. Address selection — store creation', () => {
  it('creates a store with the given address', () => {
    const store = makeStore('328 Well Hall Road');
    expect(store.address).toBe('328 Well Hall Road');
  });

  it('creates an empty store', () => {
    const store = makeStore();
    expect(store.order).toHaveLength(0);
    expect(Object.keys(store.measurements)).toHaveLength(0);
  });

  it('creates a store with null address', () => {
    const store = createMeasurementStore(null);
    expect(store.address).toBeNull();
  });

  it('createdAt is an ISO 8601 string', () => {
    const store = makeStore();
    expect(store.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});

// ─── 2. PROPERTY IDENTIFICATION ───────────────────────────────────────────────

describe('2. Property identification', () => {
  it('store address is preserved through measurement creation', () => {
    const store = makeStore('328 Well Hall Road');
    const { store: updated } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    expect(updated.address).toBe('328 Well Hall Road');
  });
});

// ─── 3. ELEVATION TAP — CONFIDENT ─────────────────────────────────────────────

describe('3. Elevation tap — confident result', () => {
  it('tap on left side returns LEFT', () => {
    const result = detectElevationFromTap(0.1, 0.5, 800, 600);
    expect(result.elevation).toBe('LEFT');
    expect(result.confident).toBe(true);
  });

  it('tap on right side returns RIGHT', () => {
    const result = detectElevationFromTap(0.9, 0.5, 800, 600);
    expect(result.elevation).toBe('RIGHT');
    expect(result.confident).toBe(true);
  });

  it('tap on top returns FRONT', () => {
    const result = detectElevationFromTap(0.5, 0.1, 800, 600);
    expect(result.elevation).toBe('FRONT');
    expect(result.confident).toBe(true);
  });

  it('tap on bottom returns REAR', () => {
    const result = detectElevationFromTap(0.5, 0.9, 800, 600);
    expect(result.elevation).toBe('REAR');
    expect(result.confident).toBe(true);
  });

  it('tap point is in image coordinates', () => {
    const result = detectElevationFromTap(0.1, 0.5, 800, 600);
    expect(result.tapPoint.x).toBe(80);
    expect(result.tapPoint.y).toBe(300);
  });
});

// ─── 4. ELEVATION TAP — FALLBACK (UNKNOWN) ────────────────────────────────────

describe('4. Elevation tap — fallback when near centre', () => {
  it('tap at exact centre returns UNKNOWN', () => {
    const result = detectElevationFromTap(0.5, 0.5, 800, 600);
    expect(result.elevation).toBe('UNKNOWN');
    expect(result.confident).toBe(false);
  });

  it('tap near centre (within ambiguity margin) returns UNKNOWN', () => {
    const result = detectElevationFromTap(0.55, 0.52, 800, 600);
    expect(result.elevation).toBe('UNKNOWN');
    expect(result.confident).toBe(false);
  });

  it('tap just outside ambiguity margin is not UNKNOWN', () => {
    const result = detectElevationFromTap(0.15, 0.5, 800, 600);
    expect(result.elevation).not.toBe('UNKNOWN');
  });
});

// ─── 5. TOUCH POINT CAPTURE ───────────────────────────────────────────────────

describe('5. Touch point capture — measurement creation', () => {
  it('creates a measurement with two points', () => {
    const store = makeStore();
    const { store: updated, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const m = updated.measurements[measurementId];
    expect(m.pointA).toEqual(PT_A);
    expect(m.pointB).toEqual(PT_B);
    expect(m.pixelDistance).toBe(300);
  });

  it('measurement is added to store.order', () => {
    const store = makeStore();
    const { store: updated, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    expect(updated.order).toContain(measurementId);
    expect(updated.order).toHaveLength(1);
  });

  it('measurement has empty revision history on creation', () => {
    const store = makeStore();
    const { store: updated, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    expect(updated.measurements[measurementId].revisionHistory).toHaveLength(0);
  });
});

// ─── 6. POINT MOVEMENT ────────────────────────────────────────────────────────

describe('6. Point movement — measurement update', () => {
  it('updating a measurement changes the pixel distance', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = updateMeasurement(s1, measurementId, {
      pixelDistance: 350,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      scaleReference: null,
      pointB: { x: 450, y: 200 },
      reason: 'Point B moved',
      operator: 'user',
    });
    expect(s2.measurements[measurementId].pixelDistance).toBe(350);
    expect(s2.measurements[measurementId].pointB).toEqual({ x: 450, y: 200 });
  });

  it('updating a measurement preserves pointA when not specified', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = updateMeasurement(s1, measurementId, {
      pixelDistance: 350,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      scaleReference: null,
      reason: 'Adjusted',
      operator: 'user',
    });
    expect(s2.measurements[measurementId].pointA).toEqual(PT_A);
  });
});

// ─── 7. ZOOM / PAN ────────────────────────────────────────────────────────────

describe('7. Zoom / pan — coordinate conversion', () => {
  it('pixel distance is correct for horizontal line', () => {
    const dist = pixelDistance({ x: 0, y: 0 }, { x: 300, y: 0 });
    expect(dist).toBe(300);
  });

  it('pixel distance is correct for diagonal line', () => {
    const dist = pixelDistance({ x: 0, y: 0 }, { x: 3, y: 4 });
    expect(dist).toBe(5); // 3-4-5 triangle
  });

  it('pixel distance is zero for same point', () => {
    const dist = pixelDistance({ x: 100, y: 200 }, { x: 100, y: 200 });
    expect(dist).toBe(0);
  });
});

// ─── 8. IMAGE ESTIMATE (NO SCALE) ─────────────────────────────────────────────

describe('8. Image estimate — no scale available', () => {
  it('calculateImageEstimate returns null metres', () => {
    const result = calculateImageEstimate(PT_A, PT_B);
    expect(result.metres).toBeNull();
  });

  it('calculateImageEstimate returns IMAGE_ESTIMATE confidence', () => {
    const result = calculateImageEstimate(PT_A, PT_B);
    expect(result.confidence).toBe('IMAGE_ESTIMATE');
  });

  it('calculateImageEstimate returns NONE scale source', () => {
    const result = calculateImageEstimate(PT_A, PT_B);
    expect(result.scaleSource).toBe('NONE');
  });

  it('calculateImageEstimate returns the pixel distance', () => {
    const result = calculateImageEstimate(PT_A, PT_B);
    expect(result.pixelDistance).toBe(300);
  });

  it('calculateImageEstimate includes an accuracy note', () => {
    const result = calculateImageEstimate(PT_A, PT_B);
    expect(result.accuracyNote).not.toBeNull();
  });
});

// ─── 9. MISSING SCALE ─────────────────────────────────────────────────────────

describe('9. Missing scale — metres is null', () => {
  it('pixelsToMetres returns null when no scale reference', () => {
    expect(pixelsToMetres(300, null)).toBeNull();
  });

  it('formatMeasurement shows pixel count when metres is null', () => {
    const store = makeStore();
    const { store: updated, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const display = formatMeasurement(updated.measurements[measurementId]);
    expect(display).toContain('px');
    expect(display).not.toContain('m');
  });
});

// ─── 10. USER CALIBRATION ─────────────────────────────────────────────────────

describe('10. User calibration — USER_CALIBRATED_MEASUREMENT', () => {
  it('calculateUserCalibratedMeasurement returns metres', () => {
    // Reference: 200px = 2.0m → 100px/m
    const result = calculateUserCalibratedMeasurement(
      PT_A, PT_B,          // measure 300px
      { x: 0, y: 0 }, { x: 200, y: 0 }, // reference 200px = 2.0m
      2.0,
      'door height',
    );
    expect(result.metres).toBe(3.0); // 300px / 100px/m = 3.0m
  });

  it('calculateUserCalibratedMeasurement returns USER_CALIBRATED_MEASUREMENT confidence', () => {
    const result = calculateUserCalibratedMeasurement(
      PT_A, PT_B,
      { x: 0, y: 0 }, { x: 200, y: 0 },
      2.0,
      'door height',
    );
    expect(result.confidence).toBe('USER_CALIBRATED_MEASUREMENT');
  });

  it('calculateUserCalibratedMeasurement returns USER_REFERENCE scale source', () => {
    const result = calculateUserCalibratedMeasurement(
      PT_A, PT_B,
      { x: 0, y: 0 }, { x: 200, y: 0 },
      2.0,
      'door height',
    );
    expect(result.scaleSource).toBe('USER_REFERENCE');
  });

  it('throws when knownMetres is zero', () => {
    expect(() =>
      calculateUserCalibratedMeasurement(PT_A, PT_B, { x: 0, y: 0 }, { x: 200, y: 0 }, 0, null)
    ).toThrow();
  });

  it('applyScaleReference uses existing scale reference', () => {
    const ref = buildScaleReference({ x: 0, y: 0 }, { x: 200, y: 0 }, 2.0, 'door');
    const result = applyScaleReference(PT_A, PT_B, ref);
    expect(result.metres).toBe(3.0);
    expect(result.confidence).toBe('USER_CALIBRATED_MEASUREMENT');
  });

  it('buildScaleReference calculates pixelsPerMetre correctly', () => {
    const ref = buildScaleReference({ x: 0, y: 0 }, { x: 210, y: 0 }, 2.1, 'door height');
    expect(ref.pixelsPerMetre).toBe(100); // 210px / 2.1m = 100px/m
    expect(ref.knownMetres).toBe(2.1);
    expect(ref.description).toBe('door height');
  });
});

// ─── 11. TRADE VERIFICATION ───────────────────────────────────────────────────

describe('11. Trade verification — TRADE_VERIFIED', () => {
  it('promoteMeasurementConfidence promotes to TRADE_VERIFIED', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 3.0,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: buildScaleReference({ x: 0, y: 0 }, { x: 200, y: 0 }, 2.0, null),
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = promoteMeasurementConfidence(s1, measurementId, 'TRADE_VERIFIED', {
      metres: 3.0,
      scaleSource: 'USER_REFERENCE',
      scaleReference: null,
      reason: 'Verified by site surveyor',
      operator: 'surveyor',
    });
    expect(s2.measurements[measurementId].confidence).toBe('TRADE_VERIFIED');
  });

  it('TRADE_VERIFIED has higher rank than USER_CALIBRATED_MEASUREMENT', () => {
    expect(CONFIDENCE_RANK['TRADE_VERIFIED']).toBeGreaterThan(
      CONFIDENCE_RANK['USER_CALIBRATED_MEASUREMENT']
    );
  });
});

// ─── 12. PHYSICAL SURVEY VERIFICATION ────────────────────────────────────────

describe('12. Physical survey — PHYSICALLY_SURVEYED', () => {
  it('recordPhysicallySurveyedMeasurement returns PHYSICALLY_SURVEYED', () => {
    const result = recordPhysicallySurveyedMeasurement(9.1, 'J. Smith', 'laser measure');
    expect(result.confidence).toBe('PHYSICALLY_SURVEYED');
  });

  it('recordPhysicallySurveyedMeasurement returns PHYSICAL_SURVEY scale source', () => {
    const result = recordPhysicallySurveyedMeasurement(9.1, 'J. Smith', 'laser measure');
    expect(result.scaleSource).toBe('PHYSICAL_SURVEY');
  });

  it('a laser site measure is PHYSICALLY_SURVEYED, not USER_CALIBRATED_MEASUREMENT', () => {
    const result = recordPhysicallySurveyedMeasurement(9.1, 'J. Smith', 'laser measure');
    expect(result.confidence).toBe('PHYSICALLY_SURVEYED');
    expect(result.confidence).not.toBe('USER_CALIBRATED_MEASUREMENT');
  });

  it('PHYSICALLY_SURVEYED has the highest confidence rank', () => {
    expect(CONFIDENCE_RANK['PHYSICALLY_SURVEYED']).toBeGreaterThan(CONFIDENCE_RANK['TRADE_VERIFIED']);
    expect(CONFIDENCE_RANK['PHYSICALLY_SURVEYED']).toBeGreaterThan(CONFIDENCE_RANK['USER_CALIBRATED_MEASUREMENT']);
    expect(CONFIDENCE_RANK['PHYSICALLY_SURVEYED']).toBeGreaterThan(CONFIDENCE_RANK['IMAGE_ESTIMATE']);
  });

  it('promoteMeasurementConfidence promotes to PHYSICALLY_SURVEYED', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = promoteMeasurementConfidence(s1, measurementId, 'PHYSICALLY_SURVEYED', {
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      scaleReference: null,
      reason: 'Physical laser site measurement',
      operator: 'surveyor',
    });
    expect(s2.measurements[measurementId].confidence).toBe('PHYSICALLY_SURVEYED');
    expect(s2.measurements[measurementId].metres).toBe(9.1);
  });
});

// ─── 13. MEASUREMENT CORRECTION ───────────────────────────────────────────────

describe('13. Measurement correction', () => {
  it('updateMeasurement changes the active value', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = updateMeasurement(s1, measurementId, {
      pixelDistance: 320,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
      scaleReference: null,
      reason: 'Physical site measurement',
      operator: 'surveyor',
    });
    expect(s2.measurements[measurementId].metres).toBe(9.1);
    expect(s2.measurements[measurementId].confidence).toBe('PHYSICALLY_SURVEYED');
  });

  it('updateMeasurement throws when measurement ID does not exist', () => {
    const store = makeStore();
    expect(() =>
      updateMeasurement(store, 'nonexistent-id', {
        pixelDistance: 300,
        metres: null,
        scaleSource: 'NONE',
        confidence: 'IMAGE_ESTIMATE',
        scaleReference: null,
        reason: 'Test',
        operator: 'user',
      })
    ).toThrow();
  });
});

// ─── 14. IMMUTABLE HISTORY ────────────────────────────────────────────────────

describe('14. Immutable history — old values preserved', () => {
  it('original value is in revisionHistory after update', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = updateMeasurement(s1, measurementId, {
      pixelDistance: 320,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
      scaleReference: null,
      reason: 'Physical site measurement',
      operator: 'surveyor',
    });
    const history = s2.measurements[measurementId].revisionHistory;
    expect(history).toHaveLength(1);
    expect(history[0].previousMetres).toBe(8.7);
    expect(history[0].previousConfidence).toBe('USER_CALIBRATED_MEASUREMENT');
    expect(history[0].reason).toBe('Physical site measurement');
    expect(history[0].operator).toBe('surveyor');
  });

  it('multiple updates accumulate in revisionHistory', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = updateMeasurement(s1, measurementId, {
      pixelDistance: 310,
      metres: 8.9,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      scaleReference: null,
      reason: 'Recalibrated',
      operator: 'user',
    });
    const { store: s3 } = updateMeasurement(s2, measurementId, {
      pixelDistance: 320,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
      scaleReference: null,
      reason: 'Physical site measurement',
      operator: 'surveyor',
    });
    expect(s3.measurements[measurementId].revisionHistory).toHaveLength(2);
    expect(s3.measurements[measurementId].revisionHistory[0].previousMetres).toBe(8.7);
    expect(s3.measurements[measurementId].revisionHistory[1].previousMetres).toBe(8.9);
  });

  it('original store is not mutated by update', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    updateMeasurement(s1, measurementId, {
      pixelDistance: 320,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
      scaleReference: null,
      reason: 'Physical site measurement',
      operator: 'surveyor',
    });
    // s1 must be unchanged
    expect(s1.measurements[measurementId].metres).toBe(8.7);
    expect(s1.measurements[measurementId].revisionHistory).toHaveLength(0);
  });
});

// ─── 15. CONFIDENCE TRANSITIONS — PROMOTION ONLY ─────────────────────────────

describe('15. Confidence transitions — promotion only', () => {
  it('IMAGE_ESTIMATE → USER_CALIBRATED_MEASUREMENT is allowed', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE',
      confidence: 'IMAGE_ESTIMATE',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = promoteMeasurementConfidence(s1, measurementId, 'USER_CALIBRATED_MEASUREMENT', {
      metres: 3.0,
      scaleSource: 'USER_REFERENCE',
      scaleReference: null,
      reason: 'User set scale',
      operator: 'user',
    });
    expect(s2.measurements[measurementId].confidence).toBe('USER_CALIBRATED_MEASUREMENT');
  });

  it('USER_CALIBRATED_MEASUREMENT → TRADE_VERIFIED is allowed', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 3.0,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { store: s2 } = promoteMeasurementConfidence(s1, measurementId, 'TRADE_VERIFIED', {
      metres: 3.0,
      scaleSource: 'USER_REFERENCE',
      scaleReference: null,
      reason: 'Trade verified',
      operator: 'trade',
    });
    expect(s2.measurements[measurementId].confidence).toBe('TRADE_VERIFIED');
  });

  it('same confidence level is allowed (no-op promotion)', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 3.0,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    expect(() =>
      promoteMeasurementConfidence(s1, measurementId, 'USER_CALIBRATED_MEASUREMENT', {
        metres: 3.0,
        scaleSource: 'USER_REFERENCE',
        scaleReference: null,
        reason: 'Same level',
        operator: 'user',
      })
    ).not.toThrow();
  });
});

// ─── 16. CONFIDENCE DEMOTION — THROWS ─────────────────────────────────────────

describe('16. Confidence demotion — throws', () => {
  it('TRADE_VERIFIED → USER_CALIBRATED_MEASUREMENT throws', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 3.0,
      scaleSource: 'USER_REFERENCE',
      confidence: 'TRADE_VERIFIED',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    expect(() =>
      promoteMeasurementConfidence(s1, measurementId, 'USER_CALIBRATED_MEASUREMENT', {
        metres: 3.0,
        scaleSource: 'USER_REFERENCE',
        scaleReference: null,
        reason: 'Demotion attempt',
        operator: 'user',
      })
    ).toThrow();
  });

  it('PHYSICALLY_SURVEYED → IMAGE_ESTIMATE throws', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'surveyor',
      turnIndex: 1,
      notes: null,
    });
    expect(() =>
      promoteMeasurementConfidence(s1, measurementId, 'IMAGE_ESTIMATE', {
        metres: null,
        scaleSource: 'NONE',
        scaleReference: null,
        reason: 'Demotion attempt',
        operator: 'user',
      })
    ).toThrow();
  });
});

// ─── 17. DELTA PROPAGATION ────────────────────────────────────────────────────

describe('17. Delta propagation — affected fields', () => {
  it('updating elevation-width produces scaffold-area delta', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { delta } = updateMeasurement(s1, measurementId, {
      pixelDistance: 320,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
      scaleReference: null,
      reason: 'Physical site measurement',
      operator: 'surveyor',
    });
    const fields = delta.affectedFields.map(f => f.field);
    expect(fields).toContain('scaffold-area');
    expect(fields).toContain('quote-total');
  });

  it('delta records previous and new metres', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { delta } = updateMeasurement(s1, measurementId, {
      pixelDistance: 320,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
      scaleReference: null,
      reason: 'Physical site measurement',
      operator: 'surveyor',
    });
    expect(delta.previousMetres).toBe(8.7);
    expect(delta.newMetres).toBe(9.1);
  });

  it('no affected fields when metres does not change', () => {
    const store = makeStore();
    const { store: s1, measurementId } = createMeasurement(store, {
      address: '328 Well Hall Road',
      elevation: 'FRONT',
      dimensionType: 'elevation-width',
      label: 'Front width',
      pixelDistance: 300,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    });
    const { delta } = updateMeasurement(s1, measurementId, {
      pixelDistance: 300,
      metres: 8.7, // same value
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      scaleReference: null,
      reason: 'Notes updated',
      operator: 'user',
      notes: 'Measured to eaves',
    });
    expect(delta.affectedFields).toHaveLength(0);
  });
});

// ─── 18. PROJECT-STATE INTEGRATION ───────────────────────────────────────────

describe('18. Project-State integration — store queries', () => {
  it('getMeasurementsForElevation returns only FRONT measurements', () => {
    let store = makeStore();
    const params = {
      address: '328 Well Hall Road',
      dimensionType: 'elevation-width' as const,
      label: 'Width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE' as const,
      confidence: 'IMAGE_ESTIMATE' as const,
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    };
    ({ store } = createMeasurement(store, { ...params, elevation: 'FRONT' }));
    ({ store } = createMeasurement(store, { ...params, elevation: 'REAR' }));
    ({ store } = createMeasurement(store, { ...params, elevation: 'FRONT' }));

    const front = getMeasurementsForElevation(store, 'FRONT');
    expect(front).toHaveLength(2);
    expect(front.every(m => m.elevation === 'FRONT')).toBe(true);
  });

  it('getMostAuthoritativeMeasurement returns highest confidence', () => {
    let store = makeStore();
    const base = {
      address: '328 Well Hall Road',
      elevation: 'FRONT' as const,
      dimensionType: 'elevation-width' as const,
      label: 'Width',
      pixelDistance: 300,
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    };
    ({ store } = createMeasurement(store, {
      ...base,
      metres: 8.7,
      scaleSource: 'USER_REFERENCE',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
    }));
    ({ store } = createMeasurement(store, {
      ...base,
      metres: 9.1,
      scaleSource: 'PHYSICAL_SURVEY',
      confidence: 'PHYSICALLY_SURVEYED',
    }));

    const best = getMostAuthoritativeMeasurement(store, 'FRONT', 'elevation-width');
    expect(best?.confidence).toBe('PHYSICALLY_SURVEYED');
    expect(best?.metres).toBe(9.1);
  });
});

// ─── 19. MOBILE/TOUCH INTERACTION ─────────────────────────────────────────────

describe('19. Mobile/touch interaction', () => {
  it('pixel distance is symmetric', () => {
    const d1 = pixelDistance({ x: 100, y: 200 }, { x: 400, y: 200 });
    const d2 = pixelDistance({ x: 400, y: 200 }, { x: 100, y: 200 });
    expect(d1).toBe(d2);
  });

  it('pixel distance handles non-axis-aligned lines', () => {
    // 3-4-5 right triangle
    const d = pixelDistance({ x: 0, y: 0 }, { x: 30, y: 40 });
    expect(d).toBe(50);
  });

  it('elevation tap returns image coordinates scaled to image dimensions', () => {
    const result = detectElevationFromTap(0.1, 0.5, 1000, 800);
    expect(result.tapPoint.x).toBe(100);
    expect(result.tapPoint.y).toBe(400);
  });
});

// ─── 20. SCALE VALIDATION ─────────────────────────────────────────────────────

describe('20. Scale validation', () => {
  it('valid scale reference produces no warnings', () => {
    const ref = buildScaleReference({ x: 0, y: 0 }, { x: 210, y: 0 }, 2.1, 'door');
    const warnings = validateScaleReference(ref);
    expect(warnings).toHaveLength(0);
  });

  it('zero-length reference line produces a warning', () => {
    const ref = buildScaleReference({ x: 100, y: 100 }, { x: 100, y: 100 }, 2.1, 'door');
    const warnings = validateScaleReference(ref);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it('isScaleSourceSufficientForConfidence: NONE is sufficient for IMAGE_ESTIMATE', () => {
    expect(isScaleSourceSufficientForConfidence('NONE', 'IMAGE_ESTIMATE')).toBe(true);
  });

  it('isScaleSourceSufficientForConfidence: NONE is NOT sufficient for USER_CALIBRATED_MEASUREMENT', () => {
    expect(isScaleSourceSufficientForConfidence('NONE', 'USER_CALIBRATED_MEASUREMENT')).toBe(false);
  });

  it('isScaleSourceSufficientForConfidence: PHYSICAL_SURVEY is sufficient for PHYSICALLY_SURVEYED', () => {
    expect(isScaleSourceSufficientForConfidence('PHYSICAL_SURVEY', 'PHYSICALLY_SURVEYED')).toBe(true);
  });

  it('isScaleSourceSufficientForConfidence: USER_REFERENCE is NOT sufficient for PHYSICALLY_SURVEYED', () => {
    expect(isScaleSourceSufficientForConfidence('USER_REFERENCE', 'PHYSICALLY_SURVEYED')).toBe(false);
  });
});

// ─── 21. IDENTIFIER SAFETY ────────────────────────────────────────────────────

describe('21. Identifier safety — no collisions', () => {
  it('makeVGTEId produces different IDs for different counters', () => {
    const id1 = makeVGTEId('meas', 0);
    const id2 = makeVGTEId('meas', 1);
    expect(id1).not.toBe(id2);
  });

  it('makeVGTEId includes the prefix', () => {
    const id = makeVGTEId('meas', 0);
    expect(id).toContain('vgte-meas-');
  });

  it('multiple measurements in a store have unique IDs', () => {
    let store = makeStore();
    const base = {
      address: '328 Well Hall Road',
      elevation: 'FRONT' as const,
      dimensionType: 'elevation-width' as const,
      label: 'Width',
      pixelDistance: 300,
      metres: null,
      scaleSource: 'NONE' as const,
      confidence: 'IMAGE_ESTIMATE' as const,
      imageSource: null,
      pointA: PT_A,
      pointB: PT_B,
      scaleReference: null,
      operator: 'user',
      turnIndex: 1,
      notes: null,
    };
    let id1: string;
    let id2: string;
    ({ store, measurementId: id1 } = createMeasurement(store, base) as { store: VGTEMeasurementStore; measurementId: string });
    ({ store, measurementId: id2 } = createMeasurement(store, base) as { store: VGTEMeasurementStore; measurementId: string });
    expect(id1).not.toBe(id2);
  });
});

// ─── 22. REGRESSION AGAINST EXISTING ASK IT FUNCTIONALITY ────────────────────

describe('22. Regression — existing Ask It functionality unaffected', () => {
  it('VGTE imports do not break conversation-context imports', async () => {
    // Dynamic import to verify no circular dependency or module error
    const mod = await import('../conversation-context');
    expect(typeof mod.createConversation).toBe('function');
    expect(typeof mod.addTurn).toBe('function');
  });

  it('VGTE imports do not break scaffolder-brain imports', async () => {
    const mod = await import('../scaffolder-brain');
    expect(typeof mod.interpretInput).toBe('function');
  });

  it('VGTE types do not conflict with existing project-record types', async () => {
    const mod = await import('../project-record');
    expect(mod).toBeDefined();
  });

  it('determineConfidence returns correct levels', () => {
    expect(determineConfidence('NONE', false, false)).toBe('IMAGE_ESTIMATE');
    expect(determineConfidence('USER_REFERENCE', false, false)).toBe('USER_CALIBRATED_MEASUREMENT');
    expect(determineConfidence('USER_REFERENCE', false, true)).toBe('TRADE_VERIFIED');
    expect(determineConfidence('PHYSICAL_SURVEY', true, false)).toBe('PHYSICALLY_SURVEYED');
  });

  it('formatConfidenceLabel returns user-friendly strings (no internal tier names)', () => {
    expect(formatConfidenceLabel('IMAGE_ESTIMATE')).toBe('Image estimate');
    expect(formatConfidenceLabel('USER_CALIBRATED_MEASUREMENT')).toBe('Calibrated');
    expect(formatConfidenceLabel('TRADE_VERIFIED')).toBe('Trade verified');
    expect(formatConfidenceLabel('PHYSICALLY_SURVEYED')).toBe('Site measured');
    // None of the internal names should appear in the user-facing labels
    expect(formatConfidenceLabel('IMAGE_ESTIMATE')).not.toContain('IMAGE_ESTIMATE');
    expect(formatConfidenceLabel('USER_CALIBRATED_MEASUREMENT')).not.toContain('USER_CALIBRATED_MEASUREMENT');
    expect(formatConfidenceLabel('PHYSICALLY_SURVEYED')).not.toContain('PHYSICALLY_SURVEYED');
  });
});
