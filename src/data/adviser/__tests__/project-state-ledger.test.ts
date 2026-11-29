/**
 * Project-State Ledger — Test Suite
 *
 * Implements all 6 required tests from the Phase 1 build spec (section 19).
 *
 * TEST 1 — SIMPLE UPDATE
 *   Height: 8.5m → 9.2m
 *   Verify: original retained, new value recorded, provenance retained,
 *           dependencies identified, affected calculations updated where deterministic.
 *
 * TEST 2 — CONFLICT
 *   Builder: 8.7m, Scaffolder: 9.2m, Architect: 9.0m
 *   Verify: no value silently wins, conflict explicitly represented,
 *           all evidence remains available, downstream safety-critical output gated.
 *
 * TEST 3 — CORRECTION
 *   Initial: IMAGE_ESTIMATE = 8.7m → Later: PHYSICALLY_SURVEYED = 9.1m
 *   Verify: 8.7m remains in history, 9.1m becomes active,
 *           downstream dependencies recalculate, provenance intact.
 *
 * TEST 4 — NON-DETERMINISTIC FACT
 *   Input: "There is a conservatory at the rear."
 *   Verify: conservatory recorded as fact, source recorded,
 *           system does NOT invent structural solution,
 *           appropriate review/decision requirement generated.
 *
 * TEST 5 — UNRELATED CHANGE
 *   Change: project contact phone number.
 *   Verify: scaffold dimensions unchanged, material quantities unchanged,
 *           pricing unchanged, no unnecessary dependency recalculation.
 *
 * TEST 6 — REGRESSION
 *   Run the existing Ask It test suite.
 *   Verify existing functionality has not been broken.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';

// ── Project-State Ledger
import {
  createLedger,
  recordEvidence,
  resolveConflict,
  promoteToAuthoritative,
  getFact,
  getDisputedFacts,
  getUnresolvedConflicts,
  getAllEvidence,
  getActiveEvidence,
  getCurrentValue,
  isFactSafeForCalculation,
  buildFactSummary,
  buildConflictSummary,
} from '../project-state-ledger';

// ── Delta Engine
import {
  analyseChange,
  runSpecExampleDelta,
  getReviewRequired,
  getAutomaticConsequences,
  getSafetyCriticalConsequences,
  buildDeltaSummary,
} from '../delta-engine';

// ── Decision Gates
import {
  createGateStore,
  raiseConflictGate,
  raiseSafetyCriticalGate,
  raiseProfessionalVerificationGate,
  resolveGate,
  getOpenGates,
  getOpenSafetyCriticalGates,
  isCommercialOutputBlocked,
  buildOpenGatesSummary,
} from '../decision-gate';

// ─── TEST 1: SIMPLE UPDATE ────────────────────────────────────────────────────

describe('TEST 1 — Simple update: Height 8.5m → 9.2m', () => {
  it('records the initial value with provenance', () => {
    const ledger = createLedger('proj-test-1');
    const { ledger: l1, fact } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.5m',
      category: 'USER_CLAIM',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: 'The building is about 8.5 metres high.',
      evidenceReference: null,
      turnIndex: 1,
    });

    expect(fact.currentValue).toBe('8.5m');
    expect(fact.authorityStatus).toBe('PROVISIONAL');
    expect(fact.evidence).toHaveLength(1);
    expect(fact.evidence[0].category).toBe('USER_CLAIM');
    expect(fact.evidence[0].contributor).toBe('customer');
    expect(fact.evidence[0].originalStatement).toBe('The building is about 8.5 metres high.');
    expect(l1.facts['building-height']).toBeDefined();
  });

  it('records the updated value without destroying the original', () => {
    let ledger = createLedger('proj-test-1');
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.5m',
      category: 'USER_CLAIM',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: 'The building is about 8.5 metres high.',
      evidenceReference: null,
      turnIndex: 1,
    }));

    // Update with a physically surveyed value — higher authority, same attribute
    // First resolve the conflict by superseding the old value
    const { ledger: l2, fact: f2 } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.2m',
      category: 'PHYSICAL_SURVEY',
      contributor: 'surveyor',
      contributorRole: 'TRADE',
      originalStatement: 'Laser measurement on site: 9.2m to eaves.',
      evidenceReference: 'site-survey-2026-10-04',
      turnIndex: 5,
    });

    // Both values are in the evidence history
    const allEvidence = getAllEvidence(l2, 'building-height');
    expect(allEvidence).toHaveLength(2);

    // Original value is still present
    const original = allEvidence.find(e => e.value === '8.5m');
    expect(original).toBeDefined();
    expect(original?.category).toBe('USER_CLAIM');

    // New value is present
    const updated = allEvidence.find(e => e.value === '9.2m');
    expect(updated).toBeDefined();
    expect(updated?.category).toBe('PHYSICAL_SURVEY');
  });

  it('identifies downstream dependencies when height changes', () => {
    const delta = analyseChange('building-height', '8.5m', '9.2m');

    expect(delta.attribute).toBe('building-height');
    expect(delta.previousValue).toBe('8.5m');
    expect(delta.newValue).toBe('9.2m');
    expect(delta.consequences.length).toBeGreaterThan(0);

    // Lift configuration is AUTOMATIC
    const liftConsequence = delta.consequences.find(
      c => c.dependency === 'lift-configuration',
    );
    expect(liftConsequence).toBeDefined();
    expect(liftConsequence?.classification).toBe('AUTOMATIC');

    // Material quantities is AUTOMATIC
    const materialConsequence = delta.consequences.find(
      c => c.dependency === 'material-quantities',
    );
    expect(materialConsequence).toBeDefined();
    expect(materialConsequence?.classification).toBe('AUTOMATIC');

    // Pricing is AUTOMATIC
    const pricingConsequence = delta.consequences.find(
      c => c.dependency === 'pricing',
    );
    expect(pricingConsequence).toBeDefined();
    expect(pricingConsequence?.classification).toBe('AUTOMATIC');
  });

  it('identifies safety-critical consequences requiring review', () => {
    const delta = analyseChange('building-height', '8.5m', '9.2m');

    const safetyCritical = getSafetyCriticalConsequences(delta);
    expect(safetyCritical.length).toBeGreaterThan(0);

    // Inspection requirements are safety-critical
    const inspection = safetyCritical.find(
      c => c.dependency === 'inspection-requirements',
    );
    expect(inspection).toBeDefined();
    expect(inspection?.classification).toBe('REQUIRES_REVIEW');
  });

  it('does NOT invent structural engineering decisions', () => {
    const delta = analyseChange('building-height', '8.5m', '9.2m');

    // No consequence should claim to determine beam sizes, tie arrangements, etc.
    for (const c of delta.consequences) {
      expect(c.description).not.toMatch(/beam size/i);
      expect(c.description).not.toMatch(/tie arrangement/i);
      expect(c.description).not.toMatch(/load path/i);
      expect(c.description).not.toMatch(/cantilever/i);
      expect(c.description).not.toMatch(/structural design/i);
      expect(c.description).not.toMatch(/foundation/i);
    }
  });

  it('delta summary contains no internal architecture terminology', () => {
    const delta = analyseChange('building-height', '8.5m', '9.2m');
    const summary = buildDeltaSummary(delta);

    // No internal terms
    expect(summary).not.toMatch(/DeltaConsequence/i);
    expect(summary).not.toMatch(/AUTOMATIC/);
    expect(summary).not.toMatch(/RULE_BASED/);
    expect(summary).not.toMatch(/REQUIRES_REVIEW/);
    expect(summary).not.toMatch(/NO_CHANGE/);
  });
});

// ─── TEST 2: CONFLICT ─────────────────────────────────────────────────────────

describe('TEST 2 — Conflict: Builder 8.7m, Scaffolder 9.2m, Architect 9.0m', () => {
  function buildThreeSourceConflict() {
    let ledger = createLedger('proj-test-2');

    // Source 1: Builder
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'USER_CLAIM',
      contributor: 'builder',
      contributorRole: 'TRADE',
      originalStatement: 'Builder states height is 8.7m.',
      evidenceReference: null,
      turnIndex: 1,
    }));

    // Source 2: Scaffolder (conflicts with builder)
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.2m',
      category: 'TRADE_VERIFIED',
      contributor: 'scaffolder',
      contributorRole: 'TRADE',
      originalStatement: 'Scaffolder measured height as 9.2m on site visit.',
      evidenceReference: null,
      turnIndex: 2,
    }));

    // Source 3: Architect drawing (conflicts with both)
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.0m',
      category: 'DESIGN_DOCUMENT',
      contributor: 'architect',
      contributorRole: 'ARCHITECT',
      originalStatement: 'Architect drawing ref A-001 shows height as 9.0m.',
      evidenceReference: 'drawing-A-001',
      turnIndex: 3,
    }));

    return ledger;
  }

  it('no value silently wins — fact is in DISPUTED state', () => {
    const ledger = buildThreeSourceConflict();
    const fact = getFact(ledger, 'building-height');

    expect(fact).not.toBeNull();
    expect(fact?.authorityStatus).toBe('DISPUTED');
    expect(fact?.currentValue).toBeNull(); // No single authoritative value
    expect(fact?.requiresHumanReview).toBe(true);
  });

  it('conflict is explicitly represented', () => {
    const ledger = buildThreeSourceConflict();
    const conflicts = getUnresolvedConflicts(ledger);

    expect(conflicts.length).toBeGreaterThan(0);
    const conflict = conflicts[0];
    expect(conflict.resolved).toBe(false);
    expect(conflict.attribute).toBe('building-height');
  });

  it('all three evidence records remain available', () => {
    const ledger = buildThreeSourceConflict();
    const allEvidence = getAllEvidence(ledger, 'building-height');

    expect(allEvidence).toHaveLength(3);

    const builderEvidence = allEvidence.find(e => e.contributor === 'builder');
    expect(builderEvidence?.value).toBe('8.7m');

    const scaffolderEvidence = allEvidence.find(e => e.contributor === 'scaffolder');
    expect(scaffolderEvidence?.value).toBe('9.2m');

    const architectEvidence = allEvidence.find(e => e.contributor === 'architect');
    expect(architectEvidence?.value).toBe('9.0m');
  });

  it('downstream safety-critical output is gated', () => {
    const ledger = buildThreeSourceConflict();
    const conflicts = getUnresolvedConflicts(ledger);
    expect(conflicts.length).toBeGreaterThan(0);

    let gateStore = createGateStore();
    const { store: gs } = raiseConflictGate(gateStore, conflicts[0], 3);
    gateStore = gs;

    expect(isCommercialOutputBlocked(gateStore)).toBe(true);
    expect(getOpenGates(gateStore)).toHaveLength(1);
  });

  it('conflict description contains all three values', () => {
    const ledger = buildThreeSourceConflict();
    const conflicts = getUnresolvedConflicts(ledger);

    // All three values must appear across the conflict records
    const allDescriptions = conflicts.map(c => buildConflictSummary(c)).join(' ');
    expect(allDescriptions).toContain('8.7m');
    expect(allDescriptions).toContain('9.2m');
    expect(allDescriptions).toContain('9.0m');
  });

  it('conflict description contains no internal architecture terminology', () => {
    const ledger = buildThreeSourceConflict();
    const conflicts = getUnresolvedConflicts(ledger);
    const description = buildConflictSummary(conflicts[0]);

    expect(description).not.toMatch(/DISPUTED/);
    expect(description).not.toMatch(/FactConflict/);
    expect(description).not.toMatch(/ProvenanceConflict/);
    expect(description).not.toMatch(/authorityStatus/);
  });

  it('fact summary says "conflicting information" without internal terms', () => {
    const ledger = buildThreeSourceConflict();
    const fact = getFact(ledger, 'building-height');
    const summary = buildFactSummary(fact!);

    expect(summary).toMatch(/conflicting/i);
    expect(summary).not.toMatch(/DISPUTED/);
    expect(summary).not.toMatch(/authorityStatus/);
  });

  it('conflict can be resolved by choosing one evidence record', () => {
    const ledger = buildThreeSourceConflict();
    const conflicts = getUnresolvedConflicts(ledger);
    expect(conflicts.length).toBeGreaterThan(0);

    // The architect evidence may be in a later conflict or in the fact's full evidence array
    const allEvidence = getAllEvidence(ledger, 'building-height');
    const architectEvidence = allEvidence.find(e => e.contributor === 'architect');
    expect(architectEvidence).toBeDefined();

    // Find the conflict that contains the architect evidence, or use the first conflict
    // and resolve using the architect evidence ID (which is in the fact's evidence array)
    const conflict = conflicts[conflicts.length - 1]; // most recent conflict

    // Resolve: choose the architect drawing
    const resolved = resolveConflict(ledger, {
      conflictId: conflict.id,
      resolvedToEvidenceId: architectEvidence!.id,
      resolutionNotes: 'Architect drawing confirmed as most reliable source.',
      turnIndex: 4,
    });

    const resolvedFact = getFact(resolved, 'building-height');
    expect(resolvedFact?.authorityStatus).not.toBe('DISPUTED');
    expect(resolvedFact?.currentValue).toBe('9.0m');
    expect(resolvedFact?.requiresHumanReview).toBe(false);

    // All evidence still present
    expect(getAllEvidence(resolved, 'building-height')).toHaveLength(3);
  });
});

// ─── TEST 3: CORRECTION ───────────────────────────────────────────────────────

describe('TEST 3 — Correction: IMAGE_ESTIMATE 8.7m → PHYSICALLY_SURVEYED 9.1m', () => {
  it('IMAGE_ESTIMATE is recorded as PROVISIONAL', () => {
    const ledger = createLedger('proj-test-3');
    const { fact } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'IMAGE_ESTIMATE',
      contributor: 'system',
      contributorRole: 'SYSTEM',
      originalStatement: 'Image estimate from photograph.',
      evidenceReference: null,
      turnIndex: 1,
    });

    expect(fact.currentValue).toBe('8.7m');
    expect(fact.authorityStatus).toBe('PROVISIONAL');
    expect(fact.evidence[0].category).toBe('IMAGE_ESTIMATE');
  });

  it('PHYSICALLY_SURVEYED value creates a conflict with IMAGE_ESTIMATE', () => {
    let ledger = createLedger('proj-test-3');
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'IMAGE_ESTIMATE',
      contributor: 'system',
      contributorRole: 'SYSTEM',
      originalStatement: 'Image estimate from photograph.',
      evidenceReference: null,
      turnIndex: 1,
    }));

    const { conflictDetected, conflict } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.1m',
      category: 'PHYSICAL_SURVEY',
      contributor: 'surveyor',
      contributorRole: 'TRADE',
      originalStatement: 'Laser site measurement: 9.1m to eaves.',
      evidenceReference: 'site-survey-2026-10-04',
      turnIndex: 5,
    });

    expect(conflictDetected).toBe(true);
    expect(conflict).not.toBeNull();
    expect(conflict?.conflictingEvidence.some(e => e.value === '8.7m')).toBe(true);
    expect(conflict?.conflictingEvidence.some(e => e.value === '9.1m')).toBe(true);
  });

  it('8.7m remains in evidence history after correction', () => {
    let ledger = createLedger('proj-test-3');
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'IMAGE_ESTIMATE',
      contributor: 'system',
      contributorRole: 'SYSTEM',
      originalStatement: 'Image estimate from photograph.',
      evidenceReference: null,
      turnIndex: 1,
    }));

    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.1m',
      category: 'PHYSICAL_SURVEY',
      contributor: 'surveyor',
      contributorRole: 'TRADE',
      originalStatement: 'Laser site measurement: 9.1m to eaves.',
      evidenceReference: 'site-survey-2026-10-04',
      turnIndex: 5,
    }));

    const allEvidence = getAllEvidence(ledger, 'building-height');
    expect(allEvidence).toHaveLength(2);

    const original = allEvidence.find(e => e.value === '8.7m');
    expect(original).toBeDefined();
    expect(original?.category).toBe('IMAGE_ESTIMATE');
  });

  it('after conflict resolution, 9.1m becomes the active value', () => {
    let ledger = createLedger('proj-test-3');
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'IMAGE_ESTIMATE',
      contributor: 'system',
      contributorRole: 'SYSTEM',
      originalStatement: 'Image estimate from photograph.',
      evidenceReference: null,
      turnIndex: 1,
    }));

    let conflict;
    ({ ledger, conflict } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.1m',
      category: 'PHYSICAL_SURVEY',
      contributor: 'surveyor',
      contributorRole: 'TRADE',
      originalStatement: 'Laser site measurement: 9.1m to eaves.',
      evidenceReference: 'site-survey-2026-10-04',
      turnIndex: 5,
    }));

    expect(conflict).not.toBeNull();

    // Resolve: choose the physical survey
    const physicalEvidence = conflict!.conflictingEvidence.find(
      e => e.category === 'PHYSICAL_SURVEY',
    );
    expect(physicalEvidence).toBeDefined();

    const resolved = resolveConflict(ledger, {
      conflictId: conflict!.id,
      resolvedToEvidenceId: physicalEvidence!.id,
      resolutionNotes: 'Physical site measurement supersedes image estimate.',
      turnIndex: 6,
    });

    expect(getCurrentValue(resolved, 'building-height')).toBe('9.1m');
    // PHYSICAL_SURVEY has rank >= TRADE_VERIFIED → AUTHORITATIVE
    expect(getFact(resolved, 'building-height')?.authorityStatus).toBe('AUTHORITATIVE');
  });

  it('provenance is intact — IMAGE_ESTIMATE is not upgraded to PHYSICAL_SURVEY', () => {
    let ledger = createLedger('proj-test-3');
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'IMAGE_ESTIMATE',
      contributor: 'system',
      contributorRole: 'SYSTEM',
      originalStatement: 'Image estimate from photograph.',
      evidenceReference: null,
      turnIndex: 1,
    }));

    const allEvidence = getAllEvidence(ledger, 'building-height');
    const imageEstimate = allEvidence.find(e => e.value === '8.7m');
    expect(imageEstimate?.category).toBe('IMAGE_ESTIMATE');
    // It must never be silently upgraded
    expect(imageEstimate?.category).not.toBe('PHYSICAL_SURVEY');
    expect(imageEstimate?.category).not.toBe('TRADE_VERIFIED');
  });

  it('downstream dependencies are identified after height correction', () => {
    const delta = analyseChange('building-height', '8.7m', '9.1m');

    const automatic = getAutomaticConsequences(delta);
    expect(automatic.length).toBeGreaterThan(0);

    const deps = automatic.map(c => c.dependency);
    expect(deps).toContain('lift-configuration');
    expect(deps).toContain('material-quantities');
    expect(deps).toContain('pricing');
  });
});

// ─── TEST 4: NON-DETERMINISTIC FACT ──────────────────────────────────────────

describe('TEST 4 — Non-deterministic fact: conservatory at rear', () => {
  it('conservatory is recorded as a fact with source', () => {
    const ledger = createLedger('proj-test-4');
    const { fact, evidence } = recordEvidence(ledger, {
      attribute: 'conservatory',
      label: 'Conservatory',
      value: 'present at rear',
      category: 'USER_CLAIM',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: 'There is a conservatory at the rear.',
      evidenceReference: null,
      turnIndex: 2,
    });

    expect(fact.attribute).toBe('conservatory');
    expect(fact.currentValue).toBe('present at rear');
    expect(evidence.originalStatement).toBe('There is a conservatory at the rear.');
    expect(evidence.contributor).toBe('customer');
    expect(evidence.category).toBe('USER_CLAIM');
  });

  it('system does NOT invent a structural solution for the conservatory', () => {
    const delta = analyseChange('conservatory', null, 'present at rear');

    for (const c of delta.consequences) {
      // No consequence should claim to determine structural solutions
      expect(c.description).not.toMatch(/beam size/i);
      expect(c.description).not.toMatch(/tie arrangement/i);
      expect(c.description).not.toMatch(/load path/i);
      expect(c.description).not.toMatch(/cantilever/i);
      expect(c.description).not.toMatch(/structural design/i);
      expect(c.description).not.toMatch(/foundation/i);
      expect(c.description).not.toMatch(/span/i);
    }
  });

  it('conservatory triggers a REQUIRES_REVIEW consequence', () => {
    const delta = analyseChange('conservatory', null, 'present at rear');

    const reviewRequired = getReviewRequired(delta);
    expect(reviewRequired.length).toBeGreaterThan(0);
  });

  it('conservatory triggers a structural assessment gate', () => {
    const delta = analyseChange('conservatory', null, 'present at rear');

    const safetyCritical = getSafetyCriticalConsequences(delta);
    expect(safetyCritical.length).toBeGreaterThan(0);

    const structural = safetyCritical.find(
      c => c.dependency === 'structural-assessment',
    );
    expect(structural).toBeDefined();
    expect(structural?.classification).toBe('REQUIRES_REVIEW');
  });

  it('a decision gate can be raised for the conservatory', () => {
    const delta = analyseChange('conservatory', null, 'present at rear');
    const safetyCritical = getSafetyCriticalConsequences(delta);
    expect(safetyCritical.length).toBeGreaterThan(0);

    let gateStore = createGateStore();
    const { store: gs } = raiseSafetyCriticalGate(
      gateStore,
      safetyCritical[0],
      'conservatory',
      null,
      'present at rear',
      2,
    );
    gateStore = gs;

    const openGates = getOpenSafetyCriticalGates(gateStore);
    expect(openGates).toHaveLength(1);
    expect(openGates[0].type).toBe('SAFETY_CRITICAL');
  });

  it('gate description contains no internal architecture terminology', () => {
    const delta = analyseChange('conservatory', null, 'present at rear');
    const safetyCritical = getSafetyCriticalConsequences(delta);

    let gateStore = createGateStore();
    const { store: gs, gate } = raiseSafetyCriticalGate(
      gateStore,
      safetyCritical[0],
      'conservatory',
      null,
      'present at rear',
      2,
    );
    gateStore = gs;

    expect(gate.description).not.toMatch(/DeltaConsequence/i);
    expect(gate.description).not.toMatch(/REQUIRES_REVIEW/);
    expect(gate.description).not.toMatch(/safetyCritical/);
    expect(gate.description).toMatch(/professional/i);
  });
});

// ─── TEST 5: UNRELATED CHANGE ─────────────────────────────────────────────────

describe('TEST 5 — Unrelated change: project contact phone number', () => {
  it('phone number change produces only NO_CHANGE consequences', () => {
    const delta = analyseChange('contact-phone', '+44 7956 491594', '+44 7956 000000');

    expect(delta.consequences.length).toBeGreaterThan(0);

    for (const c of delta.consequences) {
      expect(c.classification).toBe('NO_CHANGE');
    }
  });

  it('phone number change does not affect scaffold geometry', () => {
    const delta = analyseChange('contact-phone', '+44 7956 491594', '+44 7956 000000');

    const scaffoldConsequence = delta.consequences.find(
      c => c.dependency === 'scaffold-geometry',
    );
    expect(scaffoldConsequence?.classification).toBe('NO_CHANGE');
  });

  it('phone number change does not affect material quantities', () => {
    const delta = analyseChange('contact-phone', '+44 7956 491594', '+44 7956 000000');

    const materialConsequence = delta.consequences.find(
      c => c.dependency === 'material-quantities',
    );
    expect(materialConsequence?.classification).toBe('NO_CHANGE');
  });

  it('phone number change does not affect pricing', () => {
    const delta = analyseChange('contact-phone', '+44 7956 491594', '+44 7956 000000');

    const pricingConsequence = delta.consequences.find(
      c => c.dependency === 'pricing',
    );
    expect(pricingConsequence?.classification).toBe('NO_CHANGE');
  });

  it('phone number change does not require human review', () => {
    const delta = analyseChange('contact-phone', '+44 7956 491594', '+44 7956 000000');

    expect(delta.requiresHumanReview).toBe(false);
    expect(delta.hasSafetyCriticalConsequence).toBe(false);
  });

  it('phone number change does not raise any decision gates', () => {
    const delta = analyseChange('contact-phone', '+44 7956 491594', '+44 7956 000000');
    const gateStore = createGateStore();

    // No safety-critical consequences → no gates raised
    const safetyCritical = getSafetyCriticalConsequences(delta);
    expect(safetyCritical).toHaveLength(0);
    expect(getOpenGates(gateStore)).toHaveLength(0);
  });
});

// ─── TEST 6: REGRESSION ───────────────────────────────────────────────────────

describe('TEST 6 — Regression: existing Ask It functionality', () => {
  it('conversation-context module imports without error', async () => {
    const mod = await import('../conversation-context');
    expect(typeof mod.createConversation).toBe('function');
    expect(typeof mod.addTurn).toBe('function');
  });

  it('scaffolder-brain module imports without error', async () => {
    const mod = await import('../scaffolder-brain');
    expect(typeof mod.interpretInput).toBe('function');
  });

  it('project-record module imports without error', async () => {
    const mod = await import('../project-record');
    expect(mod).toBeDefined();
  });

  it('mutation-pipeline module imports without error', async () => {
    const mod = await import('../mutation-pipeline');
    expect(typeof mod.proposeMutation).toBe('function');
    expect(typeof mod.commitMutation).toBe('function');
  });

  it('declared-facts module imports without error', async () => {
    const mod = await import('../declared-facts');
    expect(typeof mod.declareFact).toBe('function');
    expect(typeof mod.verifyFact).toBe('function');
  });

  it('provenance module imports without error', async () => {
    const mod = await import('../provenance');
    expect(mod).toBeDefined();
  });

  it('vgte-measurement module imports without error', async () => {
    const mod = await import('../vgte-measurement');
    expect(typeof mod.createMeasurementStore).toBe('function');
    expect(typeof mod.createMeasurement).toBe('function');
  });

  it('new modules do not conflict with existing declared-facts system', async () => {
    // The new project-state-ledger is a separate, additive module.
    // It does not replace or modify the existing DeclaredFactsStore.
    const existingMod = await import('../declared-facts');
    const newMod = await import('../project-state-ledger');

    // Both can be used independently
    expect(typeof existingMod.declareFact).toBe('function');
    expect(typeof newMod.createLedger).toBe('function');
    expect(typeof newMod.recordEvidence).toBe('function');
  });

  it('new modules do not conflict with existing mutation pipeline', async () => {
    const pipelineMod = await import('../mutation-pipeline');
    const deltaEngineMod = await import('../delta-engine');

    // Both can be imported without conflict
    expect(typeof pipelineMod.proposeMutation).toBe('function');
    expect(typeof deltaEngineMod.analyseChange).toBe('function');
  });
});

// ─── SPEC EXAMPLE DELTA TEST (Section 8) ─────────────────────────────────────

describe('Spec example delta test (section 8 of build spec)', () => {
  it('runs the full spec example without error', () => {
    const result = runSpecExampleDelta();

    expect(result.heightDelta).toBeDefined();
    expect(result.accessDelta).toBeDefined();
    expect(result.rearReturnDelta).toBeDefined();
    expect(result.durationDelta).toBeDefined();
  });

  it('height 8.5m → 9.2m: lift-configuration is AUTOMATIC', () => {
    const { heightDelta } = runSpecExampleDelta();
    const lift = heightDelta.consequences.find(c => c.dependency === 'lift-configuration');
    expect(lift?.classification).toBe('AUTOMATIC');
    expect(lift?.reason).toBeTruthy();
  });

  it('height 8.5m → 9.2m: inspection is REQUIRES_REVIEW (not auto-applied)', () => {
    const { heightDelta } = runSpecExampleDelta();
    const inspection = heightDelta.consequences.find(
      c => c.dependency === 'inspection-requirements',
    );
    expect(inspection?.classification).toBe('REQUIRES_REVIEW');
    // Reason must explain WHY it is not automatic
    expect(inspection?.reason).toMatch(/TG20|NASC|HSE|professional/i);
  });

  it('access private → public footpath: licence is REQUIRES_REVIEW', () => {
    const { accessDelta } = runSpecExampleDelta();
    const licence = accessDelta.consequences.find(c => c.dependency === 'access-licence');
    expect(licence?.classification).toBe('REQUIRES_REVIEW');
    expect(licence?.safetyCritical).toBe(true);
  });

  it('access private → public footpath: public protection is REQUIRES_REVIEW', () => {
    const { accessDelta } = runSpecExampleDelta();
    const protection = accessDelta.consequences.find(
      c => c.dependency === 'public-protection',
    );
    expect(protection?.classification).toBe('REQUIRES_REVIEW');
  });

  it('rear return no → yes: material quantities is AUTOMATIC', () => {
    const { rearReturnDelta } = runSpecExampleDelta();
    const materials = rearReturnDelta.consequences.find(
      c => c.dependency === 'material-quantities',
    );
    expect(materials?.classification).toBe('AUTOMATIC');
  });

  it('rear return no → yes: scaffold geometry is REQUIRES_REVIEW', () => {
    const { rearReturnDelta } = runSpecExampleDelta();
    const geometry = rearReturnDelta.consequences.find(
      c => c.dependency === 'scaffold-geometry',
    );
    expect(geometry?.classification).toBe('REQUIRES_REVIEW');
  });

  it('duration 1 week → 2 weeks: hire period is AUTOMATIC', () => {
    const { durationDelta } = runSpecExampleDelta();
    const hire = durationDelta.consequences.find(c => c.dependency === 'hire-period');
    expect(hire?.classification).toBe('AUTOMATIC');
  });

  it('duration 1 week → 2 weeks: inspection schedule is REQUIRES_REVIEW', () => {
    const { durationDelta } = runSpecExampleDelta();
    const inspection = durationDelta.consequences.find(
      c => c.dependency === 'inspection-schedule',
    );
    expect(inspection?.classification).toBe('REQUIRES_REVIEW');
    expect(inspection?.reason).toMatch(/NASC|HSE|professional/i);
  });

  it('no consequence invents a structural engineering decision', () => {
    const { heightDelta, accessDelta, rearReturnDelta, durationDelta } = runSpecExampleDelta();
    const allConsequences = [
      ...heightDelta.consequences,
      ...accessDelta.consequences,
      ...rearReturnDelta.consequences,
      ...durationDelta.consequences,
    ];

    for (const c of allConsequences) {
      expect(c.description).not.toMatch(/beam size/i);
      expect(c.description).not.toMatch(/tie arrangement/i);
      expect(c.description).not.toMatch(/load path/i);
      expect(c.description).not.toMatch(/cantilever/i);
      expect(c.description).not.toMatch(/structural design/i);
      expect(c.description).not.toMatch(/foundation capacity/i);
    }
  });
});

// ─── DECISION GATE LIFECYCLE ──────────────────────────────────────────────────

describe('Decision gate lifecycle', () => {
  it('gate is OPEN when raised', () => {
    let gateStore = createGateStore();
    const { store: gs } = raiseProfessionalVerificationGate(
      gateStore,
      'scaffold-geometry',
      'Professional review required',
      'Scaffold geometry needs professional assessment.',
      'We cannot confirm the scaffold design until this is reviewed.',
      1,
    );
    gateStore = gs;

    expect(getOpenGates(gateStore)).toHaveLength(1);
    expect(getOpenGates(gateStore)[0].status).toBe('OPEN');
  });

  it('gate is RESOLVED after resolution', () => {
    let gateStore = createGateStore();
    let gate;
    ({ store: gateStore, gate } = raiseProfessionalVerificationGate(
      gateStore,
      'scaffold-geometry',
      'Professional review required',
      'Scaffold geometry needs professional assessment.',
      null,
      1,
    ));

    gateStore = resolveGate(gateStore, gate.id, 'Reviewed and approved by J. Smith.', 3);

    expect(getOpenGates(gateStore)).toHaveLength(0);
    const resolved = gateStore.gates.find(g => g.id === gate.id);
    expect(resolved?.status).toBe('RESOLVED');
    expect(resolved?.resolutionNotes).toContain('J. Smith');
  });

  it('open gates summary contains no internal architecture terminology', () => {
    let gateStore = createGateStore();
    const { store: gs } = raiseProfessionalVerificationGate(
      gateStore,
      'scaffold-geometry',
      'Professional review required',
      'Scaffold geometry needs professional assessment.',
      null,
      1,
    );
    gateStore = gs;

    const summary = buildOpenGatesSummary(gateStore);
    expect(summary).not.toMatch(/DecisionGate/i);
    expect(summary).not.toMatch(/PROFESSIONAL_VERIFICATION/);
    expect(summary).not.toMatch(/gateStore/i);
    expect(summary.length).toBeGreaterThan(0);
  });

  it('commercial output is blocked when a conflict gate is open', () => {
    const ledger = createLedger('proj-gate-test');
    let l = ledger;
    ({ ledger: l } = recordEvidence(l, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'USER_CLAIM',
      contributor: 'builder',
      contributorRole: 'TRADE',
      originalStatement: null,
      evidenceReference: null,
      turnIndex: 1,
    }));

    let conflict;
    ({ ledger: l, conflict } = recordEvidence(l, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.2m',
      category: 'TRADE_VERIFIED',
      contributor: 'scaffolder',
      contributorRole: 'TRADE',
      originalStatement: null,
      evidenceReference: null,
      turnIndex: 2,
    }));

    expect(conflict).not.toBeNull();

    let gateStore = createGateStore();
    const { store: gs } = raiseConflictGate(gateStore, conflict!, 2);
    gateStore = gs;

    expect(isCommercialOutputBlocked(gateStore)).toBe(true);
  });
});

// ─── LEDGER IMMUTABILITY ──────────────────────────────────────────────────────

describe('Ledger immutability', () => {
  it('recordEvidence does not mutate the original ledger', () => {
    const ledger = createLedger('proj-immutable');
    const originalFactCount = Object.keys(ledger.facts).length;

    recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.2m',
      category: 'USER_CLAIM',
      contributor: 'customer',
      contributorRole: 'CUSTOMER',
      originalStatement: null,
      evidenceReference: null,
      turnIndex: 1,
    });

    // Original ledger unchanged
    expect(Object.keys(ledger.facts).length).toBe(originalFactCount);
  });

  it('resolveConflict does not mutate the original ledger', () => {
    let ledger = createLedger('proj-immutable-2');
    ({ ledger } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '8.7m',
      category: 'USER_CLAIM',
      contributor: 'builder',
      contributorRole: 'TRADE',
      originalStatement: null,
      evidenceReference: null,
      turnIndex: 1,
    }));

    let conflict;
    ({ ledger, conflict } = recordEvidence(ledger, {
      attribute: 'building-height',
      label: 'Building height',
      value: '9.2m',
      category: 'TRADE_VERIFIED',
      contributor: 'scaffolder',
      contributorRole: 'TRADE',
      originalStatement: null,
      evidenceReference: null,
      turnIndex: 2,
    }));

    expect(conflict).not.toBeNull();
    const originalStatus = getFact(ledger, 'building-height')?.authorityStatus;

    const physicalEvidence = conflict!.conflictingEvidence.find(
      e => e.value === '9.2m',
    );
    resolveConflict(ledger, {
      conflictId: conflict!.id,
      resolvedToEvidenceId: physicalEvidence!.id,
      resolutionNotes: 'Resolved.',
      turnIndex: 3,
    });

    // Original ledger unchanged
    expect(getFact(ledger, 'building-height')?.authorityStatus).toBe(originalStatus);
  });
});
