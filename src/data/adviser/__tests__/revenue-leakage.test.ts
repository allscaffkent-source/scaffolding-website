/**
 * Revenue Leakage Detection Tests
 *
 * Covers:
 * - Variation-unpriced detection
 * - Hire extension unpriced detection
 * - Scope delta unrecorded detection
 * - Scope change unagreed detection
 * - No false positives (declined variations, no price impact)
 * - Resolution
 * - Advisory note building
 * - Never invents prices
 */

import { describe, it, expect } from 'vitest';
import {
  detectRevenueLeakage,
  resolveRevenueLeakageFlag,
  getUnresolvedLeakageFlags,
  hasRevenueLeakage,
  buildRevenueLeakageAdvisory,
  type RevenueLeakageFlag,
} from '../revenue-leakage';
import { createVariationRecord, updateVariationStatus } from '../variation-engine';
import { createHirePeriod, applyHireSignal } from '../hire-period';
import type { ScopeChangeRecord } from '../project-state';
import type { ScopeDelta } from '../original-scope';

// ─── VARIATION-UNPRICED DETECTION ─────────────────────────────────────────────

describe('detectRevenueLeakage — variation-unpriced', () => {
  it('flags a proposed variation with price impact and no agreed price', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    // variation.couldAffectPrice = true, priceAgreed = null, status = 'proposed'

    const flags = detectRevenueLeakage({
      variations: [variation],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'variation-unpriced')).toBe(true);
    expect(flags.find(f => f.category === 'variation-unpriced')!.relatedEntityId).toBe(variation.id);
  });

  it('flags an accepted variation with no agreed price', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    const accepted = updateVariationStatus(variation, 'accepted', 5);

    const flags = detectRevenueLeakage({
      variations: [accepted],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'variation-unpriced')).toBe(true);
  });

  it('does NOT flag a declined variation', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    const declined = updateVariationStatus(variation, 'declined', 5);

    const flags = detectRevenueLeakage({
      variations: [declined],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'variation-unpriced')).toBe(false);
  });

  it('does NOT flag a variation with no price impact', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    // Force couldAffectPrice to false
    const noImpact = { ...variation, couldAffectPrice: false as const };

    const flags = detectRevenueLeakage({
      variations: [noImpact],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'variation-unpriced')).toBe(false);
  });

  it('does NOT flag a clarification-required variation', () => {
    const variation = createVariationRecord('Can you do a bit more?', 3, 0);
    // classifyVariation returns 'clarification-required' for vague requests

    const flags = detectRevenueLeakage({
      variations: [variation],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [],
    });

    // clarification-required should not be flagged
    expect(flags.some(f => f.category === 'variation-unpriced')).toBe(false);
  });

  it('includes the variation description in the flag', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);

    const flags = detectRevenueLeakage({
      variations: [variation],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [],
    });

    const flag = flags.find(f => f.category === 'variation-unpriced');
    expect(flag!.description).toContain('chimney');
  });
});

// ─── HIRE EXTENSION UNPRICED ──────────────────────────────────────────────────

describe('detectRevenueLeakage — hire-extension-unpriced', () => {
  it('flags a hire extension with no agreed price', () => {
    const hire = createHirePeriod();
    const withExtension = applyHireSignal(hire, 'extension-requested', 'Can you leave it up another two weeks?');

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [],
      hirePeriod: withExtension,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'hire-extension-unpriced')).toBe(true);
  });

  it('does NOT flag when extension is declined', () => {
    const hire = createHirePeriod();
    const withExtension = applyHireSignal(hire, 'extension-requested', 'Can you leave it up another two weeks?');
    const declined = applyHireSignal(withExtension, 'extension-declined', '');

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [],
      hirePeriod: declined,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'hire-extension-unpriced')).toBe(false);
  });

  it('does NOT flag when no extension requested', () => {
    const hire = createHirePeriod();
    const active = applyHireSignal(hire, 'active', 'Scaffold is up.');

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [],
      hirePeriod: active,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'hire-extension-unpriced')).toBe(false);
  });

  it('includes the extension duration in the flag description when known', () => {
    const hire = createHirePeriod();
    const withExtension = applyHireSignal(hire, 'extension-requested', 'Can you leave it up another two weeks?');

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [],
      hirePeriod: withExtension,
      scopeDeltas: [],
    });

    const flag = flags.find(f => f.category === 'hire-extension-unpriced');
    expect(flag!.description).toContain('extension');
  });
});

// ─── SCOPE DELTA UNRECORDED ───────────────────────────────────────────────────

describe('detectRevenueLeakage — scope-delta-unrecorded', () => {
  it('flags a scope delta with price impact not recorded as variation', () => {
    const delta: ScopeDelta = {
      field: 'elevations-added',
      originalValue: 'front',
      currentValue: 'front, rear',
      couldAffectPrice: true,
      recordedAsVariation: false,
    };

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [delta],
    });

    expect(flags.some(f => f.category === 'scope-delta-unrecorded')).toBe(true);
  });

  it('does NOT flag a delta already recorded as variation', () => {
    const delta: ScopeDelta = {
      field: 'elevations-added',
      originalValue: 'front',
      currentValue: 'front, rear',
      couldAffectPrice: true,
      recordedAsVariation: true,
    };

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [delta],
    });

    expect(flags.some(f => f.category === 'scope-delta-unrecorded')).toBe(false);
  });

  it('does NOT flag a delta with no price impact', () => {
    const delta: ScopeDelta = {
      field: 'features-removed',
      originalValue: 'porch',
      currentValue: 'none',
      couldAffectPrice: false,
      recordedAsVariation: false,
    };

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [delta],
    });

    expect(flags.some(f => f.category === 'scope-delta-unrecorded')).toBe(false);
  });
});

// ─── SCOPE CHANGE UNAGREED ────────────────────────────────────────────────────

describe('detectRevenueLeakage — scope-change-unagreed', () => {
  it('flags a scope change with price impact not agreed with trade', () => {
    const change: ScopeChangeRecord = {
      id: 'change-0',
      type: 'addition',
      description: 'Rear elevation added.',
      couldAffectPrice: true,
      agreedWithTrade: null,
      recordedAtTurn: 3,
      notes: null,
    };

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [change],
      hirePeriod: null,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'scope-change-unagreed')).toBe(true);
  });

  it('does NOT flag a scope change agreed with trade', () => {
    const change: ScopeChangeRecord = {
      id: 'change-0',
      type: 'addition',
      description: 'Rear elevation added.',
      couldAffectPrice: true,
      agreedWithTrade: true,
      recordedAtTurn: 3,
      notes: null,
    };

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [change],
      hirePeriod: null,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'scope-change-unagreed')).toBe(false);
  });

  it('does NOT flag a scope change with no price impact', () => {
    const change: ScopeChangeRecord = {
      id: 'change-0',
      type: 'clarification',
      description: 'Building type clarified.',
      couldAffectPrice: false,
      agreedWithTrade: null,
      recordedAtTurn: 2,
      notes: null,
    };

    const flags = detectRevenueLeakage({
      variations: [],
      scopeChanges: [change],
      hirePeriod: null,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'scope-change-unagreed')).toBe(false);
  });
});

// ─── RESOLUTION ───────────────────────────────────────────────────────────────

describe('resolveRevenueLeakageFlag', () => {
  it('resolves a flag without mutating the original', () => {
    const flag: RevenueLeakageFlag = {
      id: 'leakage-0',
      category: 'variation-unpriced',
      description: 'Chimney variation unpriced.',
      relatedEntityId: 'var-3-0',
      resolved: false,
      resolutionNote: null,
    };

    const resolved = resolveRevenueLeakageFlag(flag, 'Price agreed at £350.');
    expect(flag.resolved).toBe(false); // original unchanged
    expect(resolved.resolved).toBe(true);
    expect(resolved.resolutionNote).toBe('Price agreed at £350.');
  });
});

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

describe('getUnresolvedLeakageFlags', () => {
  it('returns only unresolved flags', () => {
    const flags: RevenueLeakageFlag[] = [
      { id: 'l-0', category: 'variation-unpriced', description: 'A', relatedEntityId: null, resolved: false, resolutionNote: null },
      { id: 'l-1', category: 'hire-extension-unpriced', description: 'B', relatedEntityId: null, resolved: true, resolutionNote: 'Agreed.' },
    ];

    const unresolved = getUnresolvedLeakageFlags(flags);
    expect(unresolved).toHaveLength(1);
    expect(unresolved[0].id).toBe('l-0');
  });
});

describe('hasRevenueLeakage', () => {
  it('returns true when unresolved flags exist', () => {
    const flags: RevenueLeakageFlag[] = [
      { id: 'l-0', category: 'variation-unpriced', description: 'A', relatedEntityId: null, resolved: false, resolutionNote: null },
    ];
    expect(hasRevenueLeakage(flags)).toBe(true);
  });

  it('returns false when no flags', () => {
    expect(hasRevenueLeakage([])).toBe(false);
  });

  it('returns false when all flags are resolved', () => {
    const flags: RevenueLeakageFlag[] = [
      { id: 'l-0', category: 'variation-unpriced', description: 'A', relatedEntityId: null, resolved: true, resolutionNote: 'Agreed.' },
    ];
    expect(hasRevenueLeakage(flags)).toBe(false);
  });
});

// ─── ADVISORY NOTE ────────────────────────────────────────────────────────────

describe('buildRevenueLeakageAdvisory', () => {
  it('returns null when no unresolved flags', () => {
    expect(buildRevenueLeakageAdvisory([])).toBeNull();
  });

  it('includes the flag descriptions', () => {
    const flags: RevenueLeakageFlag[] = [
      { id: 'l-0', category: 'variation-unpriced', description: 'Chimney variation unpriced.', relatedEntityId: null, resolved: false, resolutionNote: null },
    ];

    const advisory = buildRevenueLeakageAdvisory(flags);
    expect(advisory).not.toBeNull();
    expect(advisory).toContain('Chimney variation unpriced.');
    expect(advisory).toContain('REVENUE LEAKAGE ADVISORY');
  });

  it('never invents prices', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    const flags = detectRevenueLeakage({
      variations: [variation],
      scopeChanges: [],
      hirePeriod: null,
      scopeDeltas: [],
    });

    const advisory = buildRevenueLeakageAdvisory(flags);
    // Advisory must not contain any invented price
    expect(advisory).not.toMatch(/£\d+/);
    expect(advisory).not.toMatch(/\d+\.\d{2}/);
    // But it should mention that prices have not been invented
    expect(advisory).toContain('No prices have been invented');
  });

  it('returns null when all flags are resolved', () => {
    const flags: RevenueLeakageFlag[] = [
      { id: 'l-0', category: 'variation-unpriced', description: 'A', relatedEntityId: null, resolved: true, resolutionNote: 'Agreed.' },
    ];
    expect(buildRevenueLeakageAdvisory(flags)).toBeNull();
  });
});

// ─── MULTIPLE FLAGS ───────────────────────────────────────────────────────────

describe('detectRevenueLeakage — multiple flags', () => {
  it('detects multiple leakage types simultaneously', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    const hire = applyHireSignal(createHirePeriod(), 'extension-requested', 'Leave it up another two weeks.');
    const change: ScopeChangeRecord = {
      id: 'change-0',
      type: 'addition',
      description: 'Rear elevation added.',
      couldAffectPrice: true,
      agreedWithTrade: null,
      recordedAtTurn: 2,
      notes: null,
    };

    const flags = detectRevenueLeakage({
      variations: [variation],
      scopeChanges: [change],
      hirePeriod: hire,
      scopeDeltas: [],
    });

    expect(flags.some(f => f.category === 'variation-unpriced')).toBe(true);
    expect(flags.some(f => f.category === 'hire-extension-unpriced')).toBe(true);
    expect(flags.some(f => f.category === 'scope-change-unagreed')).toBe(true);
  });

  it('assigns unique IDs to each flag', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    const hire = applyHireSignal(createHirePeriod(), 'extension-requested', 'Leave it up another two weeks.');

    const flags = detectRevenueLeakage({
      variations: [variation],
      scopeChanges: [],
      hirePeriod: hire,
      scopeDeltas: [],
    });

    const ids = flags.map(f => f.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});
