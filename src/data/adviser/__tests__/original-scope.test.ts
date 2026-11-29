/**
 * Original Scope Tests
 *
 * Covers:
 * - Snapshot creation
 * - Immutability (snapshot never modified)
 * - Scope delta detection
 * - Delta descriptions
 * - Superseded snapshots
 * - Empty delta when scopes match
 */

import { describe, it, expect } from 'vitest';
import {
  createOriginalScopeSnapshot,
  markSnapshotSuperseded,
  detectScopeDelta,
  describeScopeDelta,
  type OriginalScopeSnapshot,
} from '../original-scope';
import { emptyScope } from '../scaffolder-brain';

// ─── SNAPSHOT CREATION ────────────────────────────────────────────────────────

describe('createOriginalScopeSnapshot', () => {
  it('creates a snapshot with the correct fields', () => {
    const scope = emptyScope();
    scope.buildingType = 'detached';
    scope.storeys = 'two';
    scope.elevations = ['front', 'rear'];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 3,
      reason: 'price-requested',
      work: 'roofing',
      scope,
      knownAddress: '12 High Street, Dartford',
      locationName: 'Dartford',
    });

    expect(snapshot.snapshotTurnIndex).toBe(3);
    expect(snapshot.reason).toBe('price-requested');
    expect(snapshot.work).toBe('roofing');
    expect(snapshot.knownAddress).toBe('12 High Street, Dartford');
    expect(snapshot.locationName).toBe('Dartford');
    expect(snapshot.superseded).toBe(false);
    expect(snapshot.supersededAtTurn).toBeNull();
  });

  it('deep-copies the scope (snapshot is independent of original)', () => {
    const scope = emptyScope();
    scope.elevations = ['front'];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope,
      knownAddress: null,
      locationName: null,
    });

    // Mutate the original scope
    scope.elevations.push('rear');

    // Snapshot should be unchanged
    expect(snapshot.scope.elevations).toHaveLength(1);
    expect(snapshot.scope.elevations[0]).toBe('front');
  });

  it('creates a snapshot with null address when not known', () => {
    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 2,
      reason: 'enquiry-submitted',
      work: 'rendering',
      scope: emptyScope(),
      knownAddress: null,
      locationName: 'Bromley',
    });

    expect(snapshot.knownAddress).toBeNull();
    expect(snapshot.locationName).toBe('Bromley');
  });
});

// ─── SUPERSEDED SNAPSHOTS ─────────────────────────────────────────────────────

describe('markSnapshotSuperseded', () => {
  it('marks a snapshot as superseded without mutating the original', () => {
    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: emptyScope(),
      knownAddress: null,
      locationName: null,
    });

    const superseded = markSnapshotSuperseded(snapshot, 5);

    expect(snapshot.superseded).toBe(false); // original unchanged
    expect(superseded.superseded).toBe(true);
    expect(superseded.supersededAtTurn).toBe(5);
  });
});

// ─── SCOPE DELTA DETECTION ────────────────────────────────────────────────────

describe('detectScopeDelta', () => {
  it('returns empty array when scopes are identical', () => {
    const scope = emptyScope();
    scope.buildingType = 'detached';
    scope.storeys = 'two';
    scope.elevations = ['front', 'rear'];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope,
      knownAddress: null,
      locationName: null,
    });

    const deltas = detectScopeDelta(snapshot, 'roofing', scope);
    expect(deltas).toHaveLength(0);
  });

  it('detects a work category change', () => {
    const scope = emptyScope();
    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope,
      knownAddress: null,
      locationName: null,
    });

    const deltas = detectScopeDelta(snapshot, 'rendering', scope);
    expect(deltas.some(d => d.field === 'work')).toBe(true);
    const workDelta = deltas.find(d => d.field === 'work')!;
    expect(workDelta.originalValue).toBe('roofing');
    expect(workDelta.currentValue).toBe('rendering');
    expect(workDelta.couldAffectPrice).toBe(true);
  });

  it('detects a storeys change', () => {
    const originalScope = emptyScope();
    originalScope.storeys = 'two';

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: originalScope,
      knownAddress: null,
      locationName: null,
    });

    const currentScope = emptyScope();
    currentScope.storeys = 'three-plus';

    const deltas = detectScopeDelta(snapshot, 'roofing', currentScope);
    expect(deltas.some(d => d.field === 'storeys')).toBe(true);
    const storeysDelta = deltas.find(d => d.field === 'storeys')!;
    expect(storeysDelta.originalValue).toBe('two');
    expect(storeysDelta.currentValue).toBe('three-plus');
    expect(storeysDelta.couldAffectPrice).toBe(true);
  });

  it('detects added elevations', () => {
    const originalScope = emptyScope();
    originalScope.elevations = ['front'];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: originalScope,
      knownAddress: null,
      locationName: null,
    });

    const currentScope = emptyScope();
    currentScope.elevations = ['front', 'rear', 'left'];

    const deltas = detectScopeDelta(snapshot, 'roofing', currentScope);
    expect(deltas.some(d => d.field === 'elevations-added')).toBe(true);
    const elevDelta = deltas.find(d => d.field === 'elevations-added')!;
    expect(elevDelta.couldAffectPrice).toBe(true);
    expect(elevDelta.recordedAsVariation).toBe(false);
  });

  it('detects removed elevations', () => {
    const originalScope = emptyScope();
    originalScope.elevations = ['front', 'rear'];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: originalScope,
      knownAddress: null,
      locationName: null,
    });

    const currentScope = emptyScope();
    currentScope.elevations = ['front'];

    const deltas = detectScopeDelta(snapshot, 'roofing', currentScope);
    expect(deltas.some(d => d.field === 'elevations-removed')).toBe(true);
  });

  it('detects added features', () => {
    const originalScope = emptyScope();
    originalScope.features = [];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: originalScope,
      knownAddress: null,
      locationName: null,
    });

    const currentScope = emptyScope();
    currentScope.features = ['chimney', 'conservatory'];

    const deltas = detectScopeDelta(snapshot, 'roofing', currentScope);
    expect(deltas.some(d => d.field === 'features-added')).toBe(true);
    const featureDelta = deltas.find(d => d.field === 'features-added')!;
    expect(featureDelta.couldAffectPrice).toBe(true);
  });

  it('detects added access routes', () => {
    const originalScope = emptyScope();
    originalScope.accessRoutes = [];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: originalScope,
      knownAddress: null,
      locationName: null,
    });

    const currentScope = emptyScope();
    currentScope.accessRoutes = ['side-access'];

    const deltas = detectScopeDelta(snapshot, 'roofing', currentScope);
    expect(deltas.some(d => d.field === 'access-added')).toBe(true);
  });

  it('does NOT detect a change when work is "unknown"', () => {
    const originalScope = emptyScope();
    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: originalScope,
      knownAddress: null,
      locationName: null,
    });

    // 'unknown' work should not be flagged as a change
    const deltas = detectScopeDelta(snapshot, 'unknown', originalScope);
    expect(deltas.some(d => d.field === 'work')).toBe(false);
  });

  it('does NOT detect a storeys change when either is "unknown"', () => {
    const originalScope = emptyScope();
    originalScope.storeys = 'unknown';

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: originalScope,
      knownAddress: null,
      locationName: null,
    });

    const currentScope = emptyScope();
    currentScope.storeys = 'two';

    const deltas = detectScopeDelta(snapshot, 'roofing', currentScope);
    expect(deltas.some(d => d.field === 'storeys')).toBe(false);
  });
});

// ─── DELTA DESCRIPTIONS ───────────────────────────────────────────────────────

describe('describeScopeDelta', () => {
  it('describes a work change', () => {
    const delta = { field: 'work', originalValue: 'roofing', currentValue: 'rendering', couldAffectPrice: true, recordedAsVariation: false };
    const desc = describeScopeDelta(delta);
    expect(desc).toContain('roofing');
    expect(desc).toContain('rendering');
    expect(desc).toContain('may affect price');
  });

  it('describes an elevations-added change', () => {
    const delta = { field: 'elevations-added', originalValue: 'front', currentValue: 'front, rear', couldAffectPrice: true, recordedAsVariation: false };
    const desc = describeScopeDelta(delta);
    expect(desc).toContain('Additional elevations');
    expect(desc).toContain('front, rear');
  });

  it('describes a features-added change', () => {
    const delta = { field: 'features-added', originalValue: 'none', currentValue: 'chimney', couldAffectPrice: true, recordedAsVariation: false };
    const desc = describeScopeDelta(delta);
    expect(desc).toContain('Additional features');
    expect(desc).toContain('chimney');
  });

  it('includes no price impact note when couldAffectPrice is false', () => {
    const delta = { field: 'features-removed', originalValue: 'porch', currentValue: 'none', couldAffectPrice: false, recordedAsVariation: false };
    const desc = describeScopeDelta(delta);
    expect(desc).toContain('no price impact expected');
  });
});

// ─── ORIGINAL SCOPE IMMUTABILITY PRINCIPLE ────────────────────────────────────

describe('original scope immutability principle', () => {
  it('the snapshot scope is independent of the session scope', () => {
    const sessionScope = emptyScope();
    sessionScope.elevations = ['front'];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 1,
      reason: 'price-requested',
      work: 'roofing',
      scope: sessionScope,
      knownAddress: null,
      locationName: null,
    });

    // Customer adds rear elevation after price request
    sessionScope.elevations.push('rear');

    // The snapshot still shows only 'front'
    expect(snapshot.scope.elevations).toHaveLength(1);
    expect(snapshot.scope.elevations[0]).toBe('front');

    // The delta is detectable
    const deltas = detectScopeDelta(snapshot, 'roofing', sessionScope);
    expect(deltas.some(d => d.field === 'elevations-added')).toBe(true);
  });

  it('the snapshot features are independent of the session features', () => {
    const sessionScope = emptyScope();
    sessionScope.features = ['chimney'];

    const snapshot = createOriginalScopeSnapshot({
      turnIndex: 2,
      reason: 'price-requested',
      work: 'roofing',
      scope: sessionScope,
      knownAddress: null,
      locationName: null,
    });

    // Customer adds conservatory after price request
    sessionScope.features.push('conservatory');

    expect(snapshot.scope.features).toHaveLength(1);
    expect(snapshot.scope.features[0]).toBe('chimney');
  });
});
