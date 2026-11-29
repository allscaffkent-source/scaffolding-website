/**
 * Original Scope — Agreed Scope Preservation
 *
 * Records a snapshot of the agreed project scope at the point when the
 * customer first confirms or requests a price. This snapshot is IMMUTABLE
 * after creation — it represents what was originally agreed.
 *
 * When variations are proposed, the original scope is preserved alongside
 * the current scope. This allows:
 * - Transparent comparison of what changed
 * - Revenue-leakage detection (scope grew without agreed price)
 * - Audit trail of what was originally agreed
 * - Customer transparency ("here is what we originally discussed")
 *
 * PRINCIPLES:
 * - The original scope snapshot is NEVER overwritten.
 * - Variations are recorded separately — they do not modify the original.
 * - If the customer corrects a fact BEFORE the scope is agreed, the
 *   correction is applied normally (no snapshot yet).
 * - If the customer corrects a fact AFTER the scope is agreed, it is
 *   recorded as a variation or contradiction, not a silent overwrite.
 * - Never invent scope facts.
 *
 * No external dependencies. No npm packages.
 */

import type { ProjectScope, WorkCategory } from './scaffolder-brain';

// ─── ORIGINAL SCOPE SNAPSHOT ─────────────────────────────────────────────────

/**
 * A snapshot of the project scope at the point of first agreement.
 *
 * Immutable after creation. Never modify this record.
 */
export interface OriginalScopeSnapshot {
  /**
   * The turn index at which this snapshot was taken.
   * Used for audit trail and delta detection.
   */
  snapshotTurnIndex: number;
  /**
   * ISO 8601 timestamp when the snapshot was taken.
   * null when not available (e.g. during testing).
   */
  snapshotTimestamp: string | null;
  /**
   * The reason this snapshot was taken.
   *
   * - 'price-requested'    — customer explicitly asked for a price
   * - 'enquiry-submitted'  — customer submitted the enquiry form
   * - 'trade-agreed'       — trade confirmed the scope verbally
   * - 'manual'             — manually triggered (e.g. for testing)
   */
  reason: 'price-requested' | 'enquiry-submitted' | 'trade-agreed' | 'manual';
  /** The work category at the time of snapshot */
  work: WorkCategory;
  /** The full scope at the time of snapshot */
  scope: ProjectScope;
  /**
   * The known address at the time of snapshot, if any.
   * null when not yet established.
   */
  knownAddress: string | null;
  /**
   * The location name at the time of snapshot, if any.
   */
  locationName: string | null;
  /**
   * Whether this snapshot has been superseded by a later agreed variation.
   * When true, the snapshot still exists but is no longer the "current" agreed scope.
   * The variation records explain what changed.
   */
  superseded: boolean;
  /**
   * The turn index at which this snapshot was superseded, if applicable.
   * null when not superseded.
   */
  supersededAtTurn: number | null;
}

// ─── SCOPE DELTA ─────────────────────────────────────────────────────────────

/**
 * A detected difference between the original agreed scope and the current scope.
 *
 * Used for revenue-leakage detection and variation identification.
 * Never invented — only detected from genuine scope differences.
 */
export interface ScopeDelta {
  /**
   * The field that changed.
   * e.g. 'elevations', 'features', 'storeys', 'buildingType', 'accessRoutes'
   */
  field: string;
  /**
   * The original value (from the snapshot).
   * Stored as a plain-English string for display.
   */
  originalValue: string;
  /**
   * The current value.
   * Stored as a plain-English string for display.
   */
  currentValue: string;
  /**
   * Whether this delta could affect the price.
   * null = not yet assessed.
   */
  couldAffectPrice: boolean | null;
  /**
   * Whether this delta has been recorded as a variation.
   * false until a VariationRecord is created for it.
   */
  recordedAsVariation: boolean;
}

// ─── FACTORY ─────────────────────────────────────────────────────────────────

/**
 * Create an original scope snapshot from the current session state.
 *
 * Call this when the customer first requests a price or submits an enquiry.
 * The snapshot is immutable after creation.
 */
export function createOriginalScopeSnapshot(params: {
  turnIndex: number;
  reason: OriginalScopeSnapshot['reason'];
  work: WorkCategory;
  scope: ProjectScope;
  knownAddress: string | null;
  locationName: string | null;
}): OriginalScopeSnapshot {
  // Deep-copy the scope to ensure immutability
  const scopeCopy = deepCopyScope(params.scope);

  return {
    snapshotTurnIndex: params.turnIndex,
    snapshotTimestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
    reason: params.reason,
    work: params.work,
    scope: scopeCopy,
    knownAddress: params.knownAddress,
    locationName: params.locationName,
    superseded: false,
    supersededAtTurn: null,
  };
}

/**
 * Mark a snapshot as superseded by a later agreed variation.
 *
 * Returns a new snapshot — never mutates the original.
 */
export function markSnapshotSuperseded(
  snapshot: OriginalScopeSnapshot,
  atTurn: number,
): OriginalScopeSnapshot {
  return {
    ...snapshot,
    superseded: true,
    supersededAtTurn: atTurn,
  };
}

// ─── DELTA DETECTION ─────────────────────────────────────────────────────────

/**
 * Detect differences between the original agreed scope and the current scope.
 *
 * Returns an array of ScopeDelta records for each field that has changed.
 * Returns an empty array when the scopes are identical.
 *
 * Never invents deltas — only reports genuine differences.
 */
export function detectScopeDelta(
  original: OriginalScopeSnapshot,
  currentWork: WorkCategory,
  currentScope: ProjectScope,
): ScopeDelta[] {
  const deltas: ScopeDelta[] = [];

  // Work category change
  if (original.work !== currentWork && currentWork !== 'unknown') {
    deltas.push({
      field: 'work',
      originalValue: original.work,
      currentValue: currentWork,
      couldAffectPrice: true,
      recordedAsVariation: false,
    });
  }

  // Building type change
  if (
    original.scope.buildingType !== 'unknown' &&
    currentScope.buildingType !== 'unknown' &&
    original.scope.buildingType !== currentScope.buildingType
  ) {
    deltas.push({
      field: 'buildingType',
      originalValue: original.scope.buildingType,
      currentValue: currentScope.buildingType,
      couldAffectPrice: true,
      recordedAsVariation: false,
    });
  }

  // Storeys change
  if (
    original.scope.storeys !== 'unknown' &&
    currentScope.storeys !== 'unknown' &&
    original.scope.storeys !== currentScope.storeys
  ) {
    deltas.push({
      field: 'storeys',
      originalValue: original.scope.storeys,
      currentValue: currentScope.storeys,
      couldAffectPrice: true,
      recordedAsVariation: false,
    });
  }

  // Elevations added
  const originalElevations = new Set(original.scope.elevations);
  const currentElevations = new Set(currentScope.elevations);
  const addedElevations = [...currentElevations].filter(e => !originalElevations.has(e));
  const removedElevations = [...originalElevations].filter(e => !currentElevations.has(e));

  if (addedElevations.length > 0) {
    deltas.push({
      field: 'elevations-added',
      originalValue: original.scope.elevations.join(', ') || 'none',
      currentValue: currentScope.elevations.join(', '),
      couldAffectPrice: true,
      recordedAsVariation: false,
    });
  }

  if (removedElevations.length > 0) {
    deltas.push({
      field: 'elevations-removed',
      originalValue: original.scope.elevations.join(', '),
      currentValue: currentScope.elevations.join(', ') || 'none',
      couldAffectPrice: true,
      recordedAsVariation: false,
    });
  }

  // Features added
  const originalFeatures = new Set(original.scope.features);
  const currentFeatures = new Set(currentScope.features);
  const addedFeatures = [...currentFeatures].filter(f => !originalFeatures.has(f));
  const removedFeatures = [...originalFeatures].filter(f => !currentFeatures.has(f));

  if (addedFeatures.length > 0) {
    deltas.push({
      field: 'features-added',
      originalValue: original.scope.features.join(', ') || 'none',
      currentValue: currentScope.features.join(', '),
      couldAffectPrice: true,
      recordedAsVariation: false,
    });
  }

  if (removedFeatures.length > 0) {
    deltas.push({
      field: 'features-removed',
      originalValue: original.scope.features.join(', '),
      currentValue: currentScope.features.join(', ') || 'none',
      couldAffectPrice: null,
      recordedAsVariation: false,
    });
  }

  // Access routes added
  const originalAccess = new Set(original.scope.accessRoutes);
  const currentAccess = new Set(currentScope.accessRoutes);
  const addedAccess = [...currentAccess].filter(a => !originalAccess.has(a));

  if (addedAccess.length > 0) {
    deltas.push({
      field: 'access-added',
      originalValue: original.scope.accessRoutes.join(', ') || 'none',
      currentValue: currentScope.accessRoutes.join(', '),
      couldAffectPrice: true,
      recordedAsVariation: false,
    });
  }

  return deltas;
}

/**
 * Build a plain-English description of a scope delta.
 *
 * Used for transparency responses and audit summaries.
 */
export function describeScopeDelta(delta: ScopeDelta): string {
  const priceNote = delta.couldAffectPrice === true
    ? ' (may affect price)'
    : delta.couldAffectPrice === false
      ? ' (no price impact expected)'
      : '';

  switch (delta.field) {
    case 'work':
      return `Work type changed from "${delta.originalValue}" to "${delta.currentValue}"${priceNote}.`;
    case 'buildingType':
      return `Building type changed from "${delta.originalValue}" to "${delta.currentValue}"${priceNote}.`;
    case 'storeys':
      return `Storeys changed from "${delta.originalValue}" to "${delta.currentValue}"${priceNote}.`;
    case 'elevations-added':
      return `Additional elevations added: ${delta.currentValue}${priceNote}.`;
    case 'elevations-removed':
      return `Elevations removed from scope: ${delta.originalValue}${priceNote}.`;
    case 'features-added':
      return `Additional features added: ${delta.currentValue}${priceNote}.`;
    case 'features-removed':
      return `Features removed from scope: ${delta.originalValue}${priceNote}.`;
    case 'access-added':
      return `Additional access routes identified: ${delta.currentValue}${priceNote}.`;
    default:
      return `Scope change detected in "${delta.field}": was "${delta.originalValue}", now "${delta.currentValue}"${priceNote}.`;
  }
}

// ─── INTERNAL HELPERS ─────────────────────────────────────────────────────────

/**
 * Deep-copy a ProjectScope to ensure the snapshot is immutable.
 *
 * Arrays are copied — not referenced. Primitive fields are copied by value.
 */
function deepCopyScope(scope: ProjectScope): ProjectScope {
  return {
    buildingType: scope.buildingType,
    storeys: scope.storeys,
    elevations: [...scope.elevations],
    accessRoutes: [...scope.accessRoutes],
    features: [...scope.features],
  };
}
