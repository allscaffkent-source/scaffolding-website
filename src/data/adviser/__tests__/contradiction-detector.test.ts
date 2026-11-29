/**
 * Contradiction Detector Tests
 *
 * Covers:
 * - Measurement contradiction detection
 * - Scope field contradiction detection
 * - No contradiction when values match
 * - No contradiction for correction signals
 * - Resolution and deferral
 * - Query helpers
 * - Contradiction question building
 * - Immutability (resolve/defer return new records)
 */

import { describe, it, expect } from 'vitest';
import {
  detectMeasurementContradiction,
  detectScopeContradiction,
  resolveContradiction,
  deferContradiction,
  getOpenContradictions,
  getResolvedContradictions,
  buildContradictionQuestion,
  describeContradiction,
  type ContradictionRecord,
} from '../contradiction-detector';
import type { MeasurementFact } from '../conversation-context';

// ─── MEASUREMENT CONTRADICTION DETECTION ─────────────────────────────────────

describe('detectMeasurementContradiction', () => {
  const existingFact: MeasurementFact = {
    subject: 'rear-elevation',
    dimension: 'width',
    rawValue: '8 metres',
    provenance: 'customer-stated',
    turnIndex: 1,
  };

  it('detects a contradiction when values differ', () => {
    const newFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '12 metres',
      provenance: 'customer-stated',
      turnIndex: 3,
    };

    const result = detectMeasurementContradiction([existingFact], newFact, 0);
    expect(result).not.toBeNull();
    expect(result!.field).toBe('rear-elevation-width');
    expect(result!.firstValue).toBe('8 metres');
    expect(result!.secondValue).toBe('12 metres');
    expect(result!.status).toBe('open');
  });

  it('returns null when values are the same', () => {
    const newFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '8 metres',
      provenance: 'customer-stated',
      turnIndex: 3,
    };

    const result = detectMeasurementContradiction([existingFact], newFact, 0);
    expect(result).toBeNull();
  });

  it('returns null when no existing fact for that subject+dimension', () => {
    const newFact: MeasurementFact = {
      subject: 'front-elevation',
      dimension: 'width',
      rawValue: '6 metres',
      provenance: 'customer-stated',
      turnIndex: 2,
    };

    const result = detectMeasurementContradiction([existingFact], newFact, 0);
    expect(result).toBeNull();
  });

  it('returns null when new value contains a correction signal', () => {
    const newFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: 'sorry, actually 10 metres',
      provenance: 'customer-stated',
      turnIndex: 3,
    };

    const result = detectMeasurementContradiction([existingFact], newFact, 0);
    expect(result).toBeNull();
  });

  it('normalises values for comparison (ignores "about", "roughly")', () => {
    const approxFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: 'about 8 metres',
      provenance: 'customer-approximate',
      turnIndex: 1,
    };

    const newFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '8 metres',
      provenance: 'customer-stated',
      turnIndex: 3,
    };

    // "about 8 metres" normalises to "8 metres" — no contradiction
    const result = detectMeasurementContradiction([approxFact], newFact, 0);
    expect(result).toBeNull();
  });

  it('assigns the correct id format', () => {
    const newFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '12 metres',
      provenance: 'customer-stated',
      turnIndex: 3,
    };

    const result = detectMeasurementContradiction([existingFact], newFact, 5);
    expect(result!.id).toBe('contradiction-5');
  });

  it('preserves provenance of both sides', () => {
    const approxFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: 'roughly 8 metres',
      provenance: 'customer-approximate',
      turnIndex: 1,
    };

    const newFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '12 metres',
      provenance: 'customer-stated',
      turnIndex: 3,
    };

    const result = detectMeasurementContradiction([approxFact], newFact, 0);
    expect(result!.firstProvenance).toBe('customer-approximate');
    expect(result!.secondProvenance).toBe('customer-stated');
  });

  it('preserves turn indices of both sides', () => {
    const newFact: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '12 metres',
      provenance: 'customer-stated',
      turnIndex: 5,
    };

    const result = detectMeasurementContradiction([existingFact], newFact, 0);
    expect(result!.firstTurnIndex).toBe(1);
    expect(result!.secondTurnIndex).toBe(5);
  });
});

// ─── SCOPE CONTRADICTION DETECTION ───────────────────────────────────────────

describe('detectScopeContradiction', () => {
  it('detects a contradiction when scope values differ', () => {
    const result = detectScopeContradiction(
      'storeys',
      'two',
      1,
      'customer-stated',
      'three',
      4,
      'customer-stated',
      0,
    );

    expect(result).not.toBeNull();
    expect(result!.field).toBe('storeys');
    expect(result!.firstValue).toBe('two');
    expect(result!.secondValue).toBe('three');
    expect(result!.status).toBe('open');
  });

  it('returns null when values are the same', () => {
    const result = detectScopeContradiction(
      'storeys',
      'two',
      1,
      'customer-stated',
      'two',
      4,
      'customer-stated',
      0,
    );
    expect(result).toBeNull();
  });

  it('returns null when either value is "unknown"', () => {
    const result1 = detectScopeContradiction('storeys', 'unknown', 1, 'unknown', 'two', 4, 'customer-stated', 0);
    expect(result1).toBeNull();

    const result2 = detectScopeContradiction('storeys', 'two', 1, 'customer-stated', 'unknown', 4, 'unknown', 0);
    expect(result2).toBeNull();
  });

  it('returns null for correction signals', () => {
    const result = detectScopeContradiction(
      'storeys',
      'two',
      1,
      'customer-stated',
      'sorry actually three',
      4,
      'customer-stated',
      0,
    );
    expect(result).toBeNull();
  });

  it('includes a description', () => {
    const result = detectScopeContradiction(
      'buildingType',
      'detached',
      1,
      'customer-stated',
      'semi-detached',
      3,
      'customer-stated',
      0,
    );
    expect(result!.description).toContain('buildingType');
    expect(result!.description).toContain('detached');
    expect(result!.description).toContain('semi-detached');
  });
});

// ─── RESOLUTION ───────────────────────────────────────────────────────────────

describe('resolveContradiction', () => {
  const openContradiction: ContradictionRecord = {
    id: 'contradiction-0',
    field: 'storeys',
    description: 'Conflicting storeys.',
    firstValue: 'two',
    firstProvenance: 'customer-stated',
    firstTurnIndex: 1,
    secondValue: 'three',
    secondProvenance: 'customer-stated',
    secondTurnIndex: 4,
    status: 'open',
    resolution: null,
    resolvedValue: null,
    resolvedAtTurn: null,
    notes: null,
  };

  it('resolves a contradiction without mutating the original', () => {
    const resolved = resolveContradiction(openContradiction, 'second-value-confirmed', 'three', 5);

    expect(openContradiction.status).toBe('open'); // original unchanged
    expect(resolved.status).toBe('resolved');
    expect(resolved.resolution).toBe('second-value-confirmed');
    expect(resolved.resolvedValue).toBe('three');
    expect(resolved.resolvedAtTurn).toBe(5);
  });

  it('preserves all other fields when resolving', () => {
    const resolved = resolveContradiction(openContradiction, 'first-value-confirmed', 'two', 6);
    expect(resolved.field).toBe('storeys');
    expect(resolved.firstValue).toBe('two');
    expect(resolved.secondValue).toBe('three');
    expect(resolved.id).toBe('contradiction-0');
  });

  it('can resolve with trade-verified', () => {
    const resolved = resolveContradiction(openContradiction, 'trade-verified', 'three', 7);
    expect(resolved.resolution).toBe('trade-verified');
  });

  it('can add notes when resolving', () => {
    const resolved = resolveContradiction(openContradiction, 'customer-corrected', 'three', 5, 'Customer confirmed three storeys on site visit.');
    expect(resolved.notes).toBe('Customer confirmed three storeys on site visit.');
  });
});

describe('deferContradiction', () => {
  it('defers a contradiction without mutating the original', () => {
    const contradiction: ContradictionRecord = {
      id: 'contradiction-1',
      field: 'rear-elevation-width',
      description: 'Conflicting width.',
      firstValue: '8 metres',
      firstProvenance: 'customer-stated',
      firstTurnIndex: 1,
      secondValue: '12 metres',
      secondProvenance: 'customer-stated',
      secondTurnIndex: 3,
      status: 'open',
      resolution: null,
      resolvedValue: null,
      resolvedAtTurn: null,
      notes: null,
    };

    const deferred = deferContradiction(contradiction, 'Awaiting trade verification on site.');
    expect(contradiction.status).toBe('open'); // original unchanged
    expect(deferred.status).toBe('deferred');
    expect(deferred.notes).toBe('Awaiting trade verification on site.');
  });
});

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

describe('getOpenContradictions', () => {
  it('returns only open contradictions', () => {
    const contradictions: ContradictionRecord[] = [
      { id: 'c-0', field: 'storeys', description: '', firstValue: 'two', firstProvenance: 'customer-stated', firstTurnIndex: 1, secondValue: 'three', secondProvenance: 'customer-stated', secondTurnIndex: 3, status: 'open', resolution: null, resolvedValue: null, resolvedAtTurn: null, notes: null },
      { id: 'c-1', field: 'width', description: '', firstValue: '8m', firstProvenance: 'customer-stated', firstTurnIndex: 2, secondValue: '12m', secondProvenance: 'customer-stated', secondTurnIndex: 4, status: 'resolved', resolution: 'second-value-confirmed', resolvedValue: '12m', resolvedAtTurn: 5, notes: null },
    ];

    const open = getOpenContradictions(contradictions);
    expect(open).toHaveLength(1);
    expect(open[0].id).toBe('c-0');
  });
});

describe('getResolvedContradictions', () => {
  it('returns only resolved contradictions', () => {
    const contradictions: ContradictionRecord[] = [
      { id: 'c-0', field: 'storeys', description: '', firstValue: 'two', firstProvenance: 'customer-stated', firstTurnIndex: 1, secondValue: 'three', secondProvenance: 'customer-stated', secondTurnIndex: 3, status: 'open', resolution: null, resolvedValue: null, resolvedAtTurn: null, notes: null },
      { id: 'c-1', field: 'width', description: '', firstValue: '8m', firstProvenance: 'customer-stated', firstTurnIndex: 2, secondValue: '12m', secondProvenance: 'customer-stated', secondTurnIndex: 4, status: 'resolved', resolution: 'second-value-confirmed', resolvedValue: '12m', resolvedAtTurn: 5, notes: null },
    ];

    const resolved = getResolvedContradictions(contradictions);
    expect(resolved).toHaveLength(1);
    expect(resolved[0].id).toBe('c-1');
  });
});

// ─── QUESTION BUILDING ────────────────────────────────────────────────────────

describe('buildContradictionQuestion', () => {
  it('builds a question that includes both values', () => {
    const contradiction: ContradictionRecord = {
      id: 'c-0',
      field: 'storeys',
      description: 'Conflicting storeys.',
      firstValue: 'two',
      firstProvenance: 'customer-stated',
      firstTurnIndex: 1,
      secondValue: 'three',
      secondProvenance: 'customer-stated',
      secondTurnIndex: 4,
      status: 'open',
      resolution: null,
      resolvedValue: null,
      resolvedAtTurn: null,
      notes: null,
    };

    const question = buildContradictionQuestion(contradiction);
    expect(question).toContain('storeys');
    expect(question).toContain('two');
    expect(question).toContain('three');
    expect(question).toContain('Which is correct?');
  });
});

describe('describeContradiction', () => {
  it('includes "(open)" for open contradictions', () => {
    const contradiction: ContradictionRecord = {
      id: 'c-0',
      field: 'storeys',
      description: 'Conflicting storeys.',
      firstValue: 'two',
      firstProvenance: 'customer-stated',
      firstTurnIndex: 1,
      secondValue: 'three',
      secondProvenance: 'customer-stated',
      secondTurnIndex: 4,
      status: 'open',
      resolution: null,
      resolvedValue: null,
      resolvedAtTurn: null,
      notes: null,
    };

    expect(describeContradiction(contradiction)).toContain('open');
  });

  it('includes the resolved value for resolved contradictions', () => {
    const contradiction: ContradictionRecord = {
      id: 'c-0',
      field: 'storeys',
      description: 'Conflicting storeys.',
      firstValue: 'two',
      firstProvenance: 'customer-stated',
      firstTurnIndex: 1,
      secondValue: 'three',
      secondProvenance: 'customer-stated',
      secondTurnIndex: 4,
      status: 'resolved',
      resolution: 'second-value-confirmed',
      resolvedValue: 'three',
      resolvedAtTurn: 5,
      notes: null,
    };

    const desc = describeContradiction(contradiction);
    expect(desc).toContain('three');
    expect(desc).toContain('resolved');
  });
});

// ─── NEVER SILENTLY OVERWRITE ─────────────────────────────────────────────────

describe('contradiction detector — never silently overwrite principle', () => {
  it('returns a contradiction record rather than silently updating the value', () => {
    const existing: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '8 metres',
      provenance: 'customer-stated',
      turnIndex: 1,
    };

    const conflicting: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '15 metres',
      provenance: 'customer-stated',
      turnIndex: 5,
    };

    // The detector returns a contradiction — it does NOT modify the existing fact
    const contradiction = detectMeasurementContradiction([existing], conflicting, 0);
    expect(contradiction).not.toBeNull();

    // The existing fact is unchanged
    expect(existing.rawValue).toBe('8 metres');
    expect(existing.turnIndex).toBe(1);
  });

  it('a resolved contradiction preserves both original values', () => {
    const existing: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '8 metres',
      provenance: 'customer-stated',
      turnIndex: 1,
    };

    const conflicting: MeasurementFact = {
      subject: 'rear-elevation',
      dimension: 'width',
      rawValue: '15 metres',
      provenance: 'customer-stated',
      turnIndex: 5,
    };

    const contradiction = detectMeasurementContradiction([existing], conflicting, 0)!;
    const resolved = resolveContradiction(contradiction, 'second-value-confirmed', '15 metres', 6);

    // Both original values are preserved in the resolved record
    expect(resolved.firstValue).toBe('8 metres');
    expect(resolved.secondValue).toBe('15 metres');
    expect(resolved.resolvedValue).toBe('15 metres');
  });
});
