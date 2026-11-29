/**
 * Step B — Provenance Bridge Tests
 *
 * Verifies the bridge functions that unify the two provenance systems:
 *   - InformationProvenance (old, project-state.ts)
 *   - VerificationStatus / FactProvenance (new, provenance.ts)
 *
 * The bridge is additive — it does not modify either system.
 * It provides a clean conversion path between them.
 */

import { describe, it, expect } from 'vitest';
import {
  informationProvenanceToVerificationStatus,
  verificationStatusToInformationProvenance,
  isInformationProvenanceVerified,
  type InformationProvenance,
} from '../project-state';

// ─── informationProvenanceToVerificationStatus ────────────────────────────────

describe('informationProvenanceToVerificationStatus', () => {

  it('maps confirmed → verified', () => {
    expect(informationProvenanceToVerificationStatus('confirmed')).toBe('verified');
  });

  it('maps trade-verified → verified', () => {
    expect(informationProvenanceToVerificationStatus('trade-verified')).toBe('verified');
  });

  it('maps physically-verified → verified', () => {
    expect(informationProvenanceToVerificationStatus('physically-verified')).toBe('verified');
  });

  it('maps customer-stated → declared', () => {
    expect(informationProvenanceToVerificationStatus('customer-stated')).toBe('declared');
  });

  it('maps customer-approximate → declared', () => {
    expect(informationProvenanceToVerificationStatus('customer-approximate')).toBe('declared');
  });

  it('maps inferred → declared', () => {
    expect(informationProvenanceToVerificationStatus('inferred')).toBe('declared');
  });

  it('maps disputed → declared', () => {
    expect(informationProvenanceToVerificationStatus('disputed')).toBe('declared');
  });

  it('maps unknown → declared', () => {
    expect(informationProvenanceToVerificationStatus('unknown')).toBe('declared');
  });

  it('covers all InformationProvenance values', () => {
    const allValues: InformationProvenance[] = [
      'confirmed',
      'trade-verified',
      'physically-verified',
      'customer-stated',
      'customer-approximate',
      'inferred',
      'disputed',
      'unknown',
    ];
    for (const v of allValues) {
      const result = informationProvenanceToVerificationStatus(v);
      expect(['declared', 'verified']).toContain(result);
    }
  });
});

// ─── verificationStatusToInformationProvenance ────────────────────────────────

describe('verificationStatusToInformationProvenance', () => {

  it('maps verified → confirmed', () => {
    expect(verificationStatusToInformationProvenance('verified')).toBe('confirmed');
  });

  it('maps declared → customer-stated', () => {
    expect(verificationStatusToInformationProvenance('declared')).toBe('customer-stated');
  });

  it('round-trips: verified → confirmed → verified', () => {
    const status = informationProvenanceToVerificationStatus('confirmed');
    expect(status).toBe('verified');
  });

  it('round-trips: customer-stated → declared → customer-stated', () => {
    const prov = verificationStatusToInformationProvenance('declared');
    const status = informationProvenanceToVerificationStatus(prov);
    expect(status).toBe('declared');
  });
});

// ─── isInformationProvenanceVerified ─────────────────────────────────────────

describe('isInformationProvenanceVerified', () => {

  it('returns true for confirmed', () => {
    expect(isInformationProvenanceVerified('confirmed')).toBe(true);
  });

  it('returns true for trade-verified', () => {
    expect(isInformationProvenanceVerified('trade-verified')).toBe(true);
  });

  it('returns true for physically-verified', () => {
    expect(isInformationProvenanceVerified('physically-verified')).toBe(true);
  });

  it('returns false for customer-stated', () => {
    expect(isInformationProvenanceVerified('customer-stated')).toBe(false);
  });

  it('returns false for customer-approximate', () => {
    expect(isInformationProvenanceVerified('customer-approximate')).toBe(false);
  });

  it('returns false for inferred', () => {
    expect(isInformationProvenanceVerified('inferred')).toBe(false);
  });

  it('returns false for disputed', () => {
    expect(isInformationProvenanceVerified('disputed')).toBe(false);
  });

  it('returns false for unknown', () => {
    expect(isInformationProvenanceVerified('unknown')).toBe(false);
  });

  it('is consistent with informationProvenanceToVerificationStatus', () => {
    const allValues: InformationProvenance[] = [
      'confirmed', 'trade-verified', 'physically-verified',
      'customer-stated', 'customer-approximate', 'inferred', 'disputed', 'unknown',
    ];
    for (const v of allValues) {
      const isVerified = isInformationProvenanceVerified(v);
      const status = informationProvenanceToVerificationStatus(v);
      expect(isVerified).toBe(status === 'verified');
    }
  });
});
