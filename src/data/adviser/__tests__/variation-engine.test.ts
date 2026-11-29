/**
 * Variation Engine Tests
 *
 * Covers:
 * - Trade voice update classification
 * - Variation detection
 * - Variation lifecycle classification
 * - VariationRecord creation and status updates
 * - Human handover trigger detection
 * - Handover summary building
 */

import { describe, it, expect } from 'vitest';
import {
  classifyTradeUpdate,
  detectVariationRequest,
  classifyVariation,
  createVariationRecord,
  updateVariationStatus,
  detectHumanHandoverTrigger,
  buildHandoverSummary,
  type TradeUpdateClassification,
  type VariationStatus,
} from '../variation-engine';

// ─── TRADE UPDATE CLASSIFICATION ─────────────────────────────────────────────

describe('classifyTradeUpdate — hire updates', () => {
  it('classifies "Job is ready to strike Friday" as hire-update', () => {
    const result = classifyTradeUpdate('Job is ready to strike Friday.', 3);
    expect(result.classification).toBe('hire-update');
    expect(result.relatesTo).toBe('hire-period');
    expect(result.couldAffectPrice).toBe(false);
    expect(result.requiresHumanAssessment).toBe(false);
  });

  it('classifies "Customer wants the rear scaffold left up another two weeks" as hire-update', () => {
    const result = classifyTradeUpdate(
      'Customer wants the rear scaffold left up another two weeks.',
      2,
    );
    expect(result.classification).toBe('hire-update');
    expect(result.couldAffectPrice).toBe(true);
    expect(result.requiresCustomerConfirmation).toBe(false);
  });

  it('classifies "Ready to strike the scaffold" as hire-update', () => {
    const result = classifyTradeUpdate('Ready to strike the scaffold.', 5);
    expect(result.classification).toBe('hire-update');
    expect(result.couldAffectPrice).toBe(false);
  });

  it('classifies "Scaffold left up another fortnight" as hire-update', () => {
    const result = classifyTradeUpdate('Scaffold left up another fortnight.', 4);
    expect(result.classification).toBe('hire-update');
    expect(result.couldAffectPrice).toBe(true);
  });
});

describe('classifyTradeUpdate — progress updates', () => {
  it('classifies "Scaffold is erected and ready for inspection" as progress-update', () => {
    const result = classifyTradeUpdate('Scaffold is erected and ready for inspection.', 1);
    expect(result.classification).toBe('progress-update');
    expect(result.relatesTo).toBe('progress');
    expect(result.couldAffectPrice).toBe(false);
  });

  it('classifies "Striking complete this morning" as progress-update', () => {
    const result = classifyTradeUpdate('Striking complete this morning.', 8);
    expect(result.classification).toBe('progress-update');
    expect(result.couldAffectPrice).toBe(false);
  });

  it('classifies "Job is complete, scaffold is up" as progress-update', () => {
    const result = classifyTradeUpdate('Job is complete, scaffold is up.', 2);
    expect(result.classification).toBe('progress-update');
  });
});

describe('classifyTradeUpdate — variation proposed', () => {
  it('classifies "They\'ve asked us to scaffold the chimney as well" as variation-proposed', () => {
    const result = classifyTradeUpdate(
      "They've asked us to scaffold the chimney as well.",
      3,
    );
    expect(result.classification).toBe('variation-proposed');
    expect(result.relatesTo).toBe('scope');
    expect(result.couldAffectPrice).toBe(true);
    expect(result.requiresCustomerConfirmation).toBe(true);
  });

  it('classifies "Customer wants an extra lift on the rear" as variation-proposed', () => {
    const result = classifyTradeUpdate('Customer wants an extra lift on the rear.', 2);
    expect(result.classification).toBe('variation-proposed');
    expect(result.couldAffectPrice).toBe(true);
  });

  it('classifies "They asked us to add additional boarding" as variation-proposed', () => {
    const result = classifyTradeUpdate('They asked us to add additional boarding.', 4);
    expect(result.classification).toBe('variation-proposed');
  });
});

describe('classifyTradeUpdate — fact updates', () => {
  it('classifies "We\'ve found the access is tighter than expected" as fact-update', () => {
    const result = classifyTradeUpdate(
      "We've found the access is tighter than expected.",
      2,
    );
    expect(result.classification).toBe('fact-update');
    expect(result.relatesTo).toBe('access');
    expect(result.couldAffectPrice).toBe(true);
  });

  it('classifies "Turns out the passage is narrower than we thought" as fact-update', () => {
    const result = classifyTradeUpdate(
      'Turns out the passage is narrower than we thought.',
      3,
    );
    expect(result.classification).toBe('fact-update');
    expect(result.couldAffectPrice).toBe(true);
  });

  it('classifies "It\'s actually higher than expected" as fact-update', () => {
    const result = classifyTradeUpdate("It's actually higher than expected.", 2);
    expect(result.classification).toBe('fact-update');
  });
});

describe('classifyTradeUpdate — needs human intervention', () => {
  it('classifies "This needs a structural engineer to sign off" as needs-human-intervention', () => {
    const result = classifyTradeUpdate(
      'This needs a structural engineer to sign off.',
      4,
    );
    expect(result.classification).toBe('needs-human-intervention');
    expect(result.requiresHumanAssessment).toBe(true);
    expect(result.couldAffectPrice).toBe(true);
  });

  it('classifies "Complex bridging required over the conservatory" as needs-human-intervention', () => {
    const result = classifyTradeUpdate(
      'Complex bridging required over the conservatory.',
      3,
    );
    expect(result.classification).toBe('needs-human-intervention');
    expect(result.requiresHumanAssessment).toBe(true);
  });

  it('classifies "Temporary roof needed — specialist design required" as needs-human-intervention', () => {
    const result = classifyTradeUpdate(
      'Temporary roof needed — specialist design required.',
      5,
    );
    expect(result.classification).toBe('needs-human-intervention');
  });
});

describe('classifyTradeUpdate — needs customer confirmation', () => {
  it('classifies "Waiting for customer to confirm the extension" as needs-customer-confirmation', () => {
    const result = classifyTradeUpdate(
      'Waiting for customer to confirm the extension.',
      3,
    );
    expect(result.classification).toBe('needs-customer-confirmation');
    expect(result.requiresCustomerConfirmation).toBe(true);
  });

  it('classifies "Customer needs to authorise the additional work" as needs-customer-confirmation', () => {
    const result = classifyTradeUpdate(
      'Customer needs to authorise the additional work.',
      4,
    );
    expect(result.classification).toBe('needs-customer-confirmation');
  });
});

describe('classifyTradeUpdate — unresolved issues', () => {
  it('classifies "Neighbour is objecting to the scaffold" as unresolved-issue', () => {
    const result = classifyTradeUpdate(
      'Neighbour is objecting to the scaffold.',
      3,
    );
    expect(result.classification).toBe('unresolved-issue');
    expect(result.relatesTo).toBe('issue');
  });

  it('classifies "Council permit is still pending" as unresolved-issue', () => {
    const result = classifyTradeUpdate('Council permit is still pending.', 2);
    expect(result.classification).toBe('unresolved-issue');
  });

  it('classifies "Can\'t access the rear — gate is locked" as unresolved-issue', () => {
    const result = classifyTradeUpdate("Can't access the rear — gate is locked.", 3);
    expect(result.classification).toBe('unresolved-issue');
  });
});

describe('classifyTradeUpdate — summary text', () => {
  it('produces a non-empty summary for every classification', () => {
    const inputs: Array<[string, TradeUpdateClassification]> = [
      ['Job is ready to strike Friday.', 'hire-update'],
      ['Scaffold is erected.', 'progress-update'],
      ["They've asked us to scaffold the chimney as well.", 'variation-proposed'],
      ["We've found the access is tighter than expected.", 'fact-update'],
      ['Neighbour is objecting.', 'unresolved-issue'],
      ['Waiting for customer to confirm.', 'needs-customer-confirmation'],
      ['Complex bridging required — specialist design needed.', 'needs-human-intervention'],
    ];

    for (const [text, expectedClass] of inputs) {
      const result = classifyTradeUpdate(text, 1);
      expect(result.classification).toBe(expectedClass);
      expect(result.summary.length).toBeGreaterThan(0);
      expect(result.rawText).toBe(text);
    }
  });
});

// ─── VARIATION DETECTION ─────────────────────────────────────────────────────

describe('detectVariationRequest', () => {
  it('detects "Can you scaffold the chimney as well?"', () => {
    expect(detectVariationRequest('Can you scaffold the chimney as well?')).toBe(true);
  });

  it('detects "Can you leave the scaffold up another two weeks?"', () => {
    expect(detectVariationRequest('Can you leave the scaffold up another two weeks?')).toBe(true);
  });

  it('detects "Can you add a lift around the back?"', () => {
    expect(detectVariationRequest('Can you add a lift around the back?')).toBe(true);
  });

  it('detects "Can you bridge the conservatory?"', () => {
    expect(detectVariationRequest('Can you bridge the conservatory?')).toBe(true);
  });

  it('detects "Can you board another section?"', () => {
    expect(detectVariationRequest('Can you board another section?')).toBe(true);
  });

  it('detects "While you\'re at it, can you do the chimney too?"', () => {
    expect(detectVariationRequest("While you're at it, can you do the chimney too?")).toBe(true);
  });

  it('detects "Leave it up another fortnight"', () => {
    expect(detectVariationRequest('Leave it up another fortnight')).toBe(true);
  });

  it('does NOT flag a normal enquiry as a variation', () => {
    expect(detectVariationRequest('I need scaffolding for my roof.')).toBe(false);
  });

  it('does NOT flag a question about price as a variation', () => {
    expect(detectVariationRequest('How much will it cost?')).toBe(false);
  });

  it('does NOT flag a location statement as a variation', () => {
    expect(detectVariationRequest('I am in Dartford.')).toBe(false);
  });
});

// ─── VARIATION CLASSIFICATION ─────────────────────────────────────────────────

describe('classifyVariation', () => {
  it('classifies a chimney addition as proposed with price impact', () => {
    const result = classifyVariation('Can you scaffold the chimney as well?');
    expect(result.status).toBe('proposed');
    expect(result.couldAffectPrice).toBe(true);
    expect(result.requiresSpecialistAssessment).toBe(false);
    expect(result.description).toContain('chimney');
  });

  it('classifies a hire extension as proposed with price impact', () => {
    const result = classifyVariation('Can you leave the scaffold up another two weeks?');
    expect(result.status).toBe('proposed');
    expect(result.couldAffectPrice).toBe(true);
    expect(result.requiresSpecialistAssessment).toBe(false);
    expect(result.notes).toMatch(/charge/i);
  });

  it('classifies a temporary roof as requiring human assessment', () => {
    const result = classifyVariation('Can you add a temporary roof over the extension?');
    expect(result.status).toBe('requires-human-assessment');
    expect(result.couldAffectPrice).toBe(true);
    expect(result.requiresSpecialistAssessment).toBe(true);
  });

  it('classifies complex bridging as requiring human assessment', () => {
    const result = classifyVariation('Can you do complex bridging over the conservatory?');
    expect(result.status).toBe('requires-human-assessment');
    expect(result.requiresSpecialistAssessment).toBe(true);
  });

  it('classifies an additional lift as proposed', () => {
    const result = classifyVariation('Can you add a lift around the back?');
    expect(result.status).toBe('proposed');
    expect(result.couldAffectPrice).toBe(true);
  });

  it('classifies a vague request as clarification-required', () => {
    const result = classifyVariation('Can you do a bit more?');
    expect(result.status).toBe('clarification-required');
    expect(result.couldAffectPrice).toBeNull();
  });

  it('classifies a conservatory bridge as proposed', () => {
    const result = classifyVariation('Can you bridge the conservatory?');
    expect(result.status).toBe('proposed');
    expect(result.couldAffectPrice).toBe(true);
  });
});

// ─── VARIATION RECORD CREATION ────────────────────────────────────────────────

describe('createVariationRecord', () => {
  it('creates a record with the correct id format', () => {
    const record = createVariationRecord('Can you scaffold the chimney?', 3, 0);
    expect(record.id).toBe('var-3-0');
    expect(record.recordedAtTurn).toBe(3);
    expect(record.statusChangedAtTurn).toBe(3);
  });

  it('starts with priceAgreed null and agreedPrice null', () => {
    const record = createVariationRecord('Can you add a lift?', 2, 1);
    expect(record.priceAgreed).toBeNull();
    expect(record.agreedPrice).toBeNull();
  });

  it('preserves the raw request text', () => {
    const raw = 'Can you leave the scaffold up another two weeks?';
    const record = createVariationRecord(raw, 4, 0);
    expect(record.rawRequest).toBe(raw);
  });

  it('sets status from classification', () => {
    const record = createVariationRecord('Can you scaffold the chimney?', 1, 0);
    expect(record.status).toBe('proposed');
  });
});

describe('updateVariationStatus', () => {
  it('updates status without mutating the original', () => {
    const original = createVariationRecord('Can you scaffold the chimney?', 1, 0);
    const updated = updateVariationStatus(original, 'accepted', 5);

    expect(original.status).toBe('proposed');
    expect(updated.status).toBe('accepted');
    expect(updated.statusChangedAtTurn).toBe(5);
    expect(updated.recordedAtTurn).toBe(1); // unchanged
  });

  it('can decline a variation', () => {
    const original = createVariationRecord('Can you add a lift?', 2, 0);
    const declined = updateVariationStatus(original, 'declined', 4, 'Customer decided not to proceed.');
    expect(declined.status).toBe('declined');
    expect(declined.notes).toBe('Customer decided not to proceed.');
  });

  it('preserves all other fields when updating status', () => {
    const original = createVariationRecord('Can you scaffold the chimney?', 1, 0);
    const updated = updateVariationStatus(original, 'accepted', 3);
    expect(updated.rawRequest).toBe(original.rawRequest);
    expect(updated.description).toBe(original.description);
    expect(updated.couldAffectPrice).toBe(original.couldAffectPrice);
    expect(updated.requiresSpecialistAssessment).toBe(original.requiresSpecialistAssessment);
  });
});

// ─── HUMAN HANDOVER TRIGGER DETECTION ────────────────────────────────────────

describe('detectHumanHandoverTrigger', () => {
  it('triggers on "complex temporary roof"', () => {
    const reason = detectHumanHandoverTrigger('We need a complex temporary roof over the extension.');
    expect(reason).not.toBeNull();
    expect(reason).toMatch(/temporary roof/i);
  });

  it('triggers on "major cantilevered structure"', () => {
    const reason = detectHumanHandoverTrigger('This requires a major cantilevered structure.');
    expect(reason).not.toBeNull();
    expect(reason).toMatch(/cantilever/i);
  });

  it('triggers on "unusual loading arrangements"', () => {
    const reason = detectHumanHandoverTrigger('There are unusual loading arrangements here.');
    expect(reason).not.toBeNull();
    expect(reason).toMatch(/loading/i);
  });

  it('triggers on "specialist design required"', () => {
    const reason = detectHumanHandoverTrigger('Specialist design is required for this job.');
    expect(reason).not.toBeNull();
    expect(reason).toMatch(/specialist/i);
  });

  it('triggers on "complex highway situation"', () => {
    const reason = detectHumanHandoverTrigger('This is a complex highway situation requiring traffic management.');
    expect(reason).not.toBeNull();
    expect(reason).toMatch(/highway/i);
  });

  it('triggers on "unusual ground conditions"', () => {
    const reason = detectHumanHandoverTrigger('The ground conditions are unusual here.');
    expect(reason).not.toBeNull();
    expect(reason).toMatch(/ground/i);
  });

  it('does NOT trigger on a normal domestic job', () => {
    const reason = detectHumanHandoverTrigger('I need scaffolding for my roof in Dartford.');
    expect(reason).toBeNull();
  });

  it('does NOT trigger on a chimney job', () => {
    const reason = detectHumanHandoverTrigger('I need scaffolding to repoint my chimney.');
    expect(reason).toBeNull();
  });

  it('does NOT trigger on a standard extension job', () => {
    const reason = detectHumanHandoverTrigger('I am building a rear extension and need scaffolding.');
    expect(reason).toBeNull();
  });
});

// ─── HANDOVER SUMMARY ────────────────────────────────────────────────────────

describe('buildHandoverSummary', () => {
  it('includes the handover reason', () => {
    const summary = buildHandoverSummary({
      work: 'roofing',
      locationName: 'Dartford',
      knownAddress: '12 High Street, Dartford',
      buildingType: 'detached',
      storeys: 'two',
      elevations: ['front', 'rear'],
      features: ['chimney'],
      accessRoutes: ['side-access'],
      semanticFacts: [],
      variations: [],
      handoverReason: 'Complex temporary roof — requires specialist assessment.',
    });

    expect(summary).toContain('Complex temporary roof');
    expect(summary).toContain('HANDOVER SUMMARY');
  });

  it('includes the known address', () => {
    const summary = buildHandoverSummary({
      work: 'roofing',
      locationName: 'Dartford',
      knownAddress: '12 High Street, Dartford',
      buildingType: 'detached',
      storeys: 'two',
      elevations: [],
      features: [],
      accessRoutes: [],
      semanticFacts: [],
      variations: [],
      handoverReason: null,
    });

    expect(summary).toContain('12 High Street, Dartford');
  });

  it('falls back to locationName when no address is known', () => {
    const summary = buildHandoverSummary({
      work: 'roofing',
      locationName: 'Dartford',
      knownAddress: null,
      buildingType: 'unknown',
      storeys: 'unknown',
      elevations: [],
      features: [],
      accessRoutes: [],
      semanticFacts: [],
      variations: [],
      handoverReason: null,
    });

    expect(summary).toContain('Dartford');
  });

  it('includes semantic facts with provenance', () => {
    const summary = buildHandoverSummary({
      work: 'rendering',
      locationName: 'Bromley',
      knownAddress: null,
      buildingType: 'semi-detached',
      storeys: 'two',
      elevations: ['rear'],
      features: [],
      accessRoutes: [],
      semanticFacts: [
        {
          subject: 'rear-elevation',
          dimension: 'width',
          rawValue: 'about 8 metres',
          provenance: 'customer-approximate',
        },
      ],
      variations: [],
      handoverReason: null,
    });

    expect(summary).toContain('rear-elevation');
    expect(summary).toContain('about 8 metres');
    expect(summary).toContain('customer-approximate');
  });

  it('includes pending variations', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    const summary = buildHandoverSummary({
      work: 'roofing',
      locationName: 'Sidcup',
      knownAddress: null,
      buildingType: 'detached',
      storeys: 'two',
      elevations: ['front'],
      features: [],
      accessRoutes: [],
      semanticFacts: [],
      variations: [variation],
      handoverReason: null,
    });

    expect(summary).toContain('chimney');
    expect(summary).toContain('proposed');
  });

  it('includes the note that the customer does not need to repeat information', () => {
    const summary = buildHandoverSummary({
      work: 'unknown',
      locationName: null,
      knownAddress: null,
      buildingType: 'unknown',
      storeys: 'unknown',
      elevations: [],
      features: [],
      accessRoutes: [],
      semanticFacts: [],
      variations: [],
      handoverReason: null,
    });

    expect(summary).toContain('does not need to repeat');
  });

  it('omits unknown fields from the summary', () => {
    const summary = buildHandoverSummary({
      work: 'unknown',
      locationName: null,
      knownAddress: null,
      buildingType: 'unknown',
      storeys: 'unknown',
      elevations: [],
      features: [],
      accessRoutes: [],
      semanticFacts: [],
      variations: [],
      handoverReason: null,
    });

    // Should not contain 'unknown' as a displayed value
    expect(summary).not.toContain('Work type: unknown');
    expect(summary).not.toContain('Building type: unknown');
    expect(summary).not.toContain('Storeys: unknown');
  });
});

// ─── VARIATION LIFECYCLE INTEGRITY ───────────────────────────────────────────

describe('variation lifecycle — original scope preservation', () => {
  it('a variation record never overwrites the original scope', () => {
    // The variation record is a separate object — it does not touch the session scope
    const record = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);

    // The record has its own description — it does not modify any scope object
    expect(record.status).toBe('proposed');
    expect(record.priceAgreed).toBeNull();
    expect(record.agreedPrice).toBeNull();

    // Accepting a variation only changes the record's status
    const accepted = updateVariationStatus(record, 'accepted', 5);
    expect(accepted.status).toBe('accepted');
    // The original record is unchanged
    expect(record.status).toBe('proposed');
  });

  it('a variation that requires human assessment is never auto-accepted', () => {
    const record = createVariationRecord(
      'Can you add a temporary roof over the extension?',
      2,
      0,
    );
    expect(record.status).toBe('requires-human-assessment');
    // It is NOT 'accepted' — human must assess first
    expect(record.status).not.toBe('accepted');
  });

  it('a hire extension variation flags potential charges', () => {
    const record = createVariationRecord(
      'Can you leave the scaffold up another two weeks?',
      4,
      0,
    );
    expect(record.couldAffectPrice).toBe(true);
    expect(record.notes).toMatch(/charge/i);
  });
});

// ─── VALID STATUS TRANSITIONS ─────────────────────────────────────────────────

describe('variation status transitions', () => {
  const validTransitions: Array<[VariationStatus, VariationStatus]> = [
    ['new-request', 'proposed'],
    ['new-request', 'clarification-required'],
    ['proposed', 'accepted'],
    ['proposed', 'declined'],
    ['proposed', 'requires-human-assessment'],
    ['clarification-required', 'proposed'],
    ['clarification-required', 'declined'],
    ['requires-human-assessment', 'accepted'],
    ['requires-human-assessment', 'declined'],
  ];

  for (const [from, to] of validTransitions) {
    it(`can transition from ${from} to ${to}`, () => {
      const record = createVariationRecord('Can you scaffold the chimney?', 1, 0);
      // Force the starting status
      const atFrom = { ...record, status: from as VariationStatus };
      const updated = updateVariationStatus(atFrom, to, 5);
      expect(updated.status).toBe(to);
    });
  }
});
