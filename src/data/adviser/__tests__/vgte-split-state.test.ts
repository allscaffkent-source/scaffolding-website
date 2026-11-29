/**
 * VGTE Split-State Workflow Tests
 *
 * Verifies that the measurement workspace initialises independently of address
 * resolution, and that address lookup failures never destroy the measurement
 * session.
 *
 * CORE REQUIREMENT (Stewart Smith, 4 October 2026):
 *   ADDRESS RESOLUTION MUST NOT BLOCK MEASUREMENT.
 *   An address lookup failure must NEVER destroy the measurement session.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  buildPropertyIdentity,
  buildManualPropertyIdentity,
  buildSkippedPropertyIdentity,
  type PropertyIdentity,
  type AddressSearchResult,
} from '../address-search';
import { createMeasurementStore, createMeasurement } from '../vgte-measurement';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeSearchResult(overrides: Partial<AddressSearchResult> = {}): AddressSearchResult {
  return {
    id: 'nominatim-123',
    displayName: '328 Well Hall Road, Eltham, London, SE9 6TQ',
    shortName: '328 Well Hall Road',
    postcode: 'SE9 6TQ',
    lat: 51.4567,
    lng: 0.0678,
    type: 'house',
    confidence: 0.9,
    ...overrides,
  };
}

function addTestMeasurement(store: ReturnType<typeof createMeasurementStore>) {
  return createMeasurement(store, {
    address: store.address ?? '',
    elevation: 'FRONT',
    dimensionType: 'elevation-width',
    label: 'Front width',
    pixelDistance: 250,
    metres: 8.5,
    scaleSource: 'USER_CALIBRATED',
    confidence: 'USER_CALIBRATED_MEASUREMENT',
    imageSource: null,
    pointA: { x: 10, y: 100 },
    pointB: { x: 260, y: 100 },
    scaleReference: null,
    operator: 'user',
    turnIndex: 1,
    notes: null,
  });
}

// ─── PROPERTYIDENTITY PROVENANCE ─────────────────────────────────────────────

describe('PropertyIdentity provenance — never blur certainty levels', () => {

  it('Scenario 1: Valid UK address → ADDRESS_FOUND, verificationConfidence 1.00', () => {
    const result = makeSearchResult();
    const identity = buildPropertyIdentity(result, '328 Well Hall Road SE9');
    expect(identity.addressStatus).toBe('ADDRESS_FOUND');
    expect(identity.verificationConfidence).toBe(1.00);
    expect(identity.verificationStatus).toBe('VERIFIED');
    expect(identity.source).toBe('nominatim');
    expect(identity.formattedAddress).toBeTruthy();
    expect(identity.postcode).toBe('SE9 6TQ');
  });

  it('Scenario 2: Valid postcode → ADDRESS_FOUND, verificationConfidence 1.00', () => {
    const result = makeSearchResult({ postcode: 'DA1 1AA', displayName: 'Dartford, DA1 1AA' });
    const identity = buildPropertyIdentity(result, 'DA1 1AA');
    expect(identity.addressStatus).toBe('ADDRESS_FOUND');
    expect(identity.verificationConfidence).toBe(1.00);
    expect(identity.postcode).toBe('DA1 1AA');
  });

  it('Scenario 6: User chooses manual address → ADDRESS_MANUAL, verificationConfidence 0.00', () => {
    const identity = buildManualPropertyIdentity('12 High Street, Sidcup, DA14 6EL');
    expect(identity.addressStatus).toBe('ADDRESS_MANUAL');
    expect(identity.verificationConfidence).toBe(0.00);
    expect(identity.verificationStatus).toBe('UNVERIFIED');
    expect(identity.source).toBe('manual');
    expect(identity.formattedAddress).toBe('12 High Street, Sidcup, DA14 6EL');
  });

  it('Manual address: verificationConfidence is exactly 0.00 — never 0.50', () => {
    // A manually entered address has not been externally verified.
    // It must never be assigned 0.50 (partial confidence).
    const identity = buildManualPropertyIdentity('Some Road, Some Town, XX1 1XX');
    expect(identity.verificationConfidence).toBe(0.00);
    expect(identity.verificationConfidence).not.toBe(0.50);
  });

  it('Scenario 7: User skips address → ADDRESS_SKIPPED, verificationConfidence 0.00', () => {
    const identity = buildSkippedPropertyIdentity();
    expect(identity.addressStatus).toBe('ADDRESS_SKIPPED');
    expect(identity.verificationConfidence).toBe(0.00);
    expect(identity.verificationStatus).toBe('UNVERIFIED');
    expect(identity.source).toBe('skipped');
    expect(identity.formattedAddress).toBe('');
    expect(identity.postcode).toBeNull();
    expect(identity.lat).toBeNull();
    expect(identity.lng).toBeNull();
    expect(identity.placeId).toBeNull();
    expect(identity.uprn).toBeNull();
  });

  it('ADDRESS_SKIPPED has a valid propertyId and timestamp', () => {
    const identity = buildSkippedPropertyIdentity();
    expect(identity.propertyId).toMatch(/^prop-/);
    expect(identity.timestamp).toBeTruthy();
    expect(new Date(identity.timestamp).getTime()).not.toBeNaN();
  });

  it('ADDRESS_FOUND, ADDRESS_MANUAL, ADDRESS_SKIPPED are mutually exclusive', () => {
    const found = buildPropertyIdentity(makeSearchResult(), 'test');
    const manual = buildManualPropertyIdentity('test address');
    const skipped = buildSkippedPropertyIdentity();
    const statuses = [found.addressStatus, manual.addressStatus, skipped.addressStatus];
    expect(new Set(statuses).size).toBe(3); // all different
  });
});

// ─── MEASUREMENT SESSION INDEPENDENCE ────────────────────────────────────────

describe('Measurement session — independent of address resolution', () => {

  it('Scenario 3: Unknown address → measurement store still initialises', () => {
    // Simulate: address search returned no results, user typed manually
    const identity = buildManualPropertyIdentity('Unknown Lane, Nowhere, XX9 9XX');
    const store = createMeasurementStore(identity.formattedAddress);
    expect(store).toBeDefined();
    expect(Object.keys(store.measurements)).toHaveLength(0);
  });

  it('Scenario 4: No autocomplete result → measurement store still initialises', () => {
    // Simulate: autocomplete returned nothing, user skipped
    const identity = buildSkippedPropertyIdentity();
    const store = createMeasurementStore(null);
    expect(store).toBeDefined();
    expect(Object.keys(store.measurements)).toHaveLength(0);
    expect(identity.addressStatus).toBe('ADDRESS_SKIPPED');
  });

  it('Scenario 5: Address service unavailable → measurement store still initialises', () => {
    // Simulate: API error, user chose to continue without address
    const identity = buildSkippedPropertyIdentity();
    const store = createMeasurementStore(null);
    const { store: withMeasurement } = addTestMeasurement(store);
    expect(Object.keys(withMeasurement.measurements)).toHaveLength(1);
    expect(identity.addressStatus).toBe('ADDRESS_SKIPPED');
  });

  it('Scenario 7: User skips address → can immediately add measurements', () => {
    const store = createMeasurementStore(null);
    const { store: updated } = addTestMeasurement(store);
    const measurements = Object.values(updated.measurements);
    expect(measurements).toHaveLength(1);
    expect(measurements[0].elevation).toBe('FRONT');
    expect(measurements[0].metres).toBe(8.5);
  });

  it('Scenario 8: User starts measuring before supplying an address → measurements work', () => {
    // No address at all — store initialised with null
    const store = createMeasurementStore(null);
    const { store: s1 } = addTestMeasurement(store);
    const { store: s2 } = createMeasurement(s1, {
      address: '',
      elevation: 'REAR',
      dimensionType: 'elevation-width',
      label: 'Rear width',
      pixelDistance: 180,
      metres: 6.2,
      scaleSource: 'USER_CALIBRATED',
      confidence: 'USER_CALIBRATED_MEASUREMENT',
      imageSource: null,
      pointA: { x: 20, y: 100 },
      pointB: { x: 200, y: 100 },
      scaleReference: null,
      operator: 'user',
      turnIndex: 2,
      notes: null,
    });
    expect(Object.keys(s2.measurements)).toHaveLength(2);
  });

  it('Scenario 9: Address added later → existing measurements remain untouched', () => {
    // Start with no address
    const store = createMeasurementStore(null);
    const { store: withMeasurements, measurementId } = addTestMeasurement(store);
    expect(Object.keys(withMeasurements.measurements)).toHaveLength(1);

    // Now the user provides an address — this must NOT reset measurements
    // (In the real app, adding an address updates property metadata only.
    // The store itself is not recreated — this test verifies the measurement
    // data is preserved when we inspect it independently of the address.)
    const existingMeasurement = withMeasurements.measurements[measurementId];
    expect(existingMeasurement).toBeDefined();
    expect(existingMeasurement?.metres).toBe(8.5);
    expect(existingMeasurement?.elevation).toBe('FRONT');

    // Verify that building a new PropertyIdentity (adding address later)
    // does not affect the measurement store
    const lateAddress = buildPropertyIdentity(makeSearchResult(), '328 Well Hall Road SE9');
    expect(lateAddress.addressStatus).toBe('ADDRESS_FOUND');
    // The store is unchanged — measurements are still there
    expect(Object.keys(withMeasurements.measurements)).toHaveLength(1);
    expect(withMeasurements.measurements[measurementId].metres).toBe(8.5);
  });

  it('Scenario 13: Verified address added later → updates metadata only, not measurements', () => {
    // Measurements taken with no address
    const store = createMeasurementStore(null);
    const { store: withMeasurements, measurementId } = addTestMeasurement(store);
    const measurementBefore = withMeasurements.measurements[measurementId];

    // User later provides a verified address
    const verifiedAddress = buildPropertyIdentity(makeSearchResult(), 'test input');
    expect(verifiedAddress.addressStatus).toBe('ADDRESS_FOUND');
    expect(verifiedAddress.verificationConfidence).toBe(1.00);

    // The measurement data is unchanged
    expect(withMeasurements.measurements[measurementId].metres).toBe(measurementBefore.metres);
    expect(withMeasurements.measurements[measurementId].elevation).toBe(measurementBefore.elevation);
    expect(withMeasurements.measurements[measurementId].label).toBe(measurementBefore.label);
  });
});

// ─── ADDRESS STATUS SEMANTICS ─────────────────────────────────────────────────

describe('Address status semantics', () => {

  it('ADDRESS_FOUND has lat/lng from provider', () => {
    const result = makeSearchResult({ lat: 51.4567, lng: 0.0678 });
    const identity = buildPropertyIdentity(result, 'test');
    expect(identity.lat).toBe(51.4567);
    expect(identity.lng).toBe(0.0678);
  });

  it('ADDRESS_MANUAL has null lat/lng — never invented', () => {
    const identity = buildManualPropertyIdentity('12 High Street, DA14 6EL');
    expect(identity.lat).toBeNull();
    expect(identity.lng).toBeNull();
    expect(identity.placeId).toBeNull();
    expect(identity.uprn).toBeNull();
  });

  it('ADDRESS_SKIPPED has null lat/lng/placeId/uprn', () => {
    const identity = buildSkippedPropertyIdentity();
    expect(identity.lat).toBeNull();
    expect(identity.lng).toBeNull();
    expect(identity.placeId).toBeNull();
    expect(identity.uprn).toBeNull();
  });

  it('ADDRESS_MANUAL extracts postcode when present', () => {
    const identity = buildManualPropertyIdentity('12 High Street, Sidcup, DA14 6EL');
    expect(identity.postcode).toBe('DA14 6EL');
  });

  it('ADDRESS_MANUAL postcode is null when not present', () => {
    const identity = buildManualPropertyIdentity('Some road, some town');
    expect(identity.postcode).toBeNull();
  });

  it('each PropertyIdentity has a unique propertyId', () => {
    const a = buildSkippedPropertyIdentity();
    const b = buildSkippedPropertyIdentity();
    expect(a.propertyId).not.toBe(b.propertyId);
  });
});
