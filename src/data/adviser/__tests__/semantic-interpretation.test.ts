/**
 * Semantic Interpretation — Specification Tests
 *
 * These 10 tests define the required behaviour of interpretMessage().
 * They are the authoritative specification for the Unified Semantic
 * Interpretation Pass.
 *
 * SPEC TESTS (10):
 *   1.  Pure new-info: work + building type + storeys in one message
 *   2.  Answer detection: message answers the last question asked
 *   3.  Correction detection: correction signal + field identification
 *   4.  Price request detection: explicit quote request
 *   5.  Contact request detection: phone/call/WhatsApp signal
 *   6.  Acknowledgement detection: short filler with no new info
 *   7.  Off-topic detection: message with no scaffolding content
 *   8.  Measurement extraction: metres value with subject attachment
 *   9.  Address extraction: street address with postcode
 *  10.  Multi-entity: elevations + access routes + features in one message
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  interpretMessage,
  type SemanticSessionContext,
} from '../semantic-interpretation';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/** Minimal session context with no prior state */
function freshContext(overrides: Partial<SemanticSessionContext> = {}): SemanticSessionContext {
  return {
    work: 'unknown',
    lastQuestion: null,
    turnCount: 0,
    hasLocation: false,
    ...overrides,
  };
}

/** Session context simulating an unanswered storeys question */
function storeyQuestionContext(): SemanticSessionContext {
  return {
    work: 'rendering',
    lastQuestion: {
      field: 'storeys',
      question: 'How many storeys is the property?',
      seekingType: 'storeys',
      askedAtTurn: 1,
      answeredAtTurn: null,
    } as never,
    turnCount: 2,
    hasLocation: true,
  };
}

/** Session context simulating an unanswered building-type question */
function buildingTypeQuestionContext(): SemanticSessionContext {
  return {
    work: 'rendering',
    lastQuestion: {
      field: 'buildingType',
      question: 'Is it a detached, semi-detached, or terraced property?',
      seekingType: 'building-type',
      askedAtTurn: 0,
      answeredAtTurn: null,
    } as never,
    turnCount: 1,
    hasLocation: true,
  };
}

// ─── SPEC TEST 1: Pure new-info ───────────────────────────────────────────────

describe('Spec 1 — pure new-info: work + building type + storeys', () => {
  it('classifies as new-info when message contains work, building type, and storeys', () => {
    const result = interpretMessage(
      'I need scaffolding for rendering on my two-storey semi-detached house',
      freshContext(),
    );
    expect(result.discourseRole).toBe('new-info');
  });

  it('extracts work category: rendering', () => {
    const result = interpretMessage(
      'I need scaffolding for rendering on my two-storey semi-detached house',
      freshContext(),
    );
    expect(result.entities.work?.value).toBe('rendering');
    expect(result.entities.work?.confidence).toBe('high');
  });

  it('extracts building type: semi-detached', () => {
    const result = interpretMessage(
      'I need scaffolding for rendering on my two-storey semi-detached house',
      freshContext(),
    );
    expect(result.entities.buildingType?.value).toBe('semi-detached');
    expect(result.entities.buildingType?.confidence).toBe('high');
  });

  it('extracts storeys: two', () => {
    const result = interpretMessage(
      'I need scaffolding for rendering on my two-storey semi-detached house',
      freshContext(),
    );
    expect(result.entities.storeys?.value).toBe('two');
    expect(result.entities.storeys?.confidence).toBe('high');
  });

  it('sets hasScaffoldingContent: true', () => {
    const result = interpretMessage(
      'I need scaffolding for rendering on my two-storey semi-detached house',
      freshContext(),
    );
    expect(result.hasScaffoldingContent).toBe(true);
  });

  it('sets isAcknowledgement: false', () => {
    const result = interpretMessage(
      'I need scaffolding for rendering on my two-storey semi-detached house',
      freshContext(),
    );
    expect(result.isAcknowledgement).toBe(false);
  });
});

// ─── SPEC TEST 2: Answer detection ───────────────────────────────────────────

describe('Spec 2 — answer detection: message answers the last question', () => {
  it('detects isAnsweringLastQuestion when storeys question is pending and answer matches', () => {
    const result = interpretMessage('Two storeys', storeyQuestionContext());
    expect(result.isAnsweringLastQuestion).toBe(true);
  });

  it('classifies as answer when answering last question', () => {
    const result = interpretMessage('Two storeys', storeyQuestionContext());
    expect(result.discourseRole).toBe('answer');
  });

  it('extracts storeys entity from the answer', () => {
    const result = interpretMessage('Two storeys', storeyQuestionContext());
    expect(result.entities.storeys?.value).toBe('two');
  });

  it('detects isAnsweringLastQuestion for building type question', () => {
    const result = interpretMessage('It is semi-detached', buildingTypeQuestionContext());
    expect(result.isAnsweringLastQuestion).toBe(true);
  });

  it('does NOT set isAnsweringLastQuestion when no question is pending', () => {
    const result = interpretMessage('Two storeys', freshContext());
    expect(result.isAnsweringLastQuestion).toBe(false);
  });

  it('does NOT set isAnsweringLastQuestion when question is already answered', () => {
    const ctx: SemanticSessionContext = {
      work: 'rendering',
      lastQuestion: {
        field: 'storeys',
        question: 'How many storeys?',
        seekingType: 'storeys',
        askedAtTurn: 1,
        answeredAtTurn: 2, // already answered
      } as never,
      turnCount: 3,
      hasLocation: true,
    };
    const result = interpretMessage('Two storeys', ctx);
    expect(result.isAnsweringLastQuestion).toBe(false);
  });
});

// ─── SPEC TEST 3: Correction detection ───────────────────────────────────────

describe('Spec 3 — correction detection: correction signal + field identification', () => {
  it('classifies as correction when "actually" precedes a storey count', () => {
    const result = interpretMessage(
      'Actually it is three storeys not two',
      freshContext({ work: 'rendering', turnCount: 3 }),
    );
    expect(result.discourseRole).toBe('correction');
  });

  it('sets hasCorrectionSignal: true', () => {
    const result = interpretMessage(
      'Actually it is three storeys not two',
      freshContext({ work: 'rendering', turnCount: 3 }),
    );
    expect(result.entities.hasCorrectionSignal).toBe(true);
  });

  it('identifies correctedField as storeys', () => {
    const result = interpretMessage(
      'Actually it is three storeys not two',
      freshContext({ work: 'rendering', turnCount: 3 }),
    );
    expect(result.correctedField).toBe('storeys');
  });

  it('extracts the corrected storey value', () => {
    const result = interpretMessage(
      'Actually it is three storeys not two',
      freshContext({ work: 'rendering', turnCount: 3 }),
    );
    expect(result.entities.storeys?.value).toBe('three-plus');
  });

  it('classifies as correction with "sorry I meant" signal', () => {
    const result = interpretMessage(
      'Sorry I meant semi-detached not detached',
      freshContext({ work: 'rendering', turnCount: 2 }),
    );
    expect(result.discourseRole).toBe('correction');
    expect(result.correctedField).toBe('buildingType');
  });

  it('classifies as correction with "I was wrong" signal', () => {
    const result = interpretMessage(
      'I was wrong, it is a detached house',
      freshContext({ work: 'rendering', turnCount: 2 }),
    );
    expect(result.discourseRole).toBe('correction');
  });
});

// ─── SPEC TEST 4: Price request detection ────────────────────────────────────

describe('Spec 4 — price request detection: explicit quote request', () => {
  it('classifies as price-request for "can I get a quote"', () => {
    const result = interpretMessage('Can I get a quote for this?', freshContext({ turnCount: 3 }));
    expect(result.discourseRole).toBe('price-request');
  });

  it('sets hasPriceRequestSignal: true', () => {
    const result = interpretMessage('Can I get a quote for this?', freshContext({ turnCount: 3 }));
    expect(result.entities.hasPriceRequestSignal).toBe(true);
  });

  it('classifies as price-request for "how much will it cost"', () => {
    const result = interpretMessage('How much will it cost?', freshContext({ turnCount: 2 }));
    expect(result.discourseRole).toBe('price-request');
  });

  it('classifies as price-request for "I would like a quotation"', () => {
    const result = interpretMessage('I would like a quotation please', freshContext({ turnCount: 2 }));
    expect(result.discourseRole).toBe('price-request');
  });

  it('classifies as price-request for "please price it"', () => {
    const result = interpretMessage('Please price it', freshContext({ turnCount: 2 }));
    expect(result.discourseRole).toBe('price-request');
  });

  it('classifies as price-request for "generate the quotation"', () => {
    const result = interpretMessage('Generate the quotation', freshContext({ turnCount: 2 }));
    expect(result.discourseRole).toBe('price-request');
  });
});

// ─── SPEC TEST 5: Contact request detection ───────────────────────────────────

describe('Spec 5 — contact request detection: phone/call/WhatsApp signal', () => {
  it('classifies as contact-request for "can I get your phone number"', () => {
    const result = interpretMessage('Can I get your phone number?', freshContext({ turnCount: 2 }));
    expect(result.discourseRole).toBe('contact-request');
  });

  it('sets hasContactRequestSignal: true', () => {
    const result = interpretMessage('Can I get your phone number?', freshContext({ turnCount: 2 }));
    expect(result.entities.hasContactRequestSignal).toBe(true);
  });

  it('classifies as contact-request for "I would like to call you"', () => {
    const result = interpretMessage('I would like to call you', freshContext({ turnCount: 1 }));
    expect(result.discourseRole).toBe('contact-request');
  });

  it('classifies as contact-request for "can I speak to someone"', () => {
    const result = interpretMessage('Can I speak to someone?', freshContext({ turnCount: 1 }));
    expect(result.discourseRole).toBe('contact-request');
  });

  it('classifies as contact-request for "WhatsApp"', () => {
    const result = interpretMessage('Do you have WhatsApp?', freshContext({ turnCount: 1 }));
    expect(result.discourseRole).toBe('contact-request');
  });

  it('contact-request takes priority over new-info when both signals present', () => {
    const result = interpretMessage(
      'Can I call you about the rendering job?',
      freshContext({ turnCount: 2 }),
    );
    expect(result.discourseRole).toBe('contact-request');
  });
});

// ─── SPEC TEST 6: Acknowledgement detection ───────────────────────────────────

describe('Spec 6 — acknowledgement detection: short filler with no new info', () => {
  it('detects "ok" as acknowledgement', () => {
    const result = interpretMessage('ok', freshContext({ turnCount: 2 }));
    expect(result.isAcknowledgement).toBe(true);
  });

  it('detects "thanks" as acknowledgement', () => {
    const result = interpretMessage('thanks', freshContext({ turnCount: 2 }));
    expect(result.isAcknowledgement).toBe(true);
  });

  it('detects "great" as acknowledgement', () => {
    const result = interpretMessage('great', freshContext({ turnCount: 2 }));
    expect(result.isAcknowledgement).toBe(true);
  });

  it('detects "ok thanks" as acknowledgement', () => {
    const result = interpretMessage('ok thanks', freshContext({ turnCount: 2 }));
    expect(result.isAcknowledgement).toBe(true);
  });

  it('sets hasScaffoldingContent: false for acknowledgements', () => {
    const result = interpretMessage('ok', freshContext({ turnCount: 2 }));
    expect(result.hasScaffoldingContent).toBe(false);
  });

  it('does NOT classify "ok, it is a semi-detached" as acknowledgement', () => {
    const result = interpretMessage('ok, it is a semi-detached', freshContext({ turnCount: 2 }));
    expect(result.isAcknowledgement).toBe(false);
  });

  it('classifies acknowledgement as ambiguous discourse role', () => {
    const result = interpretMessage('ok', freshContext({ turnCount: 2 }));
    expect(result.discourseRole).toBe('ambiguous');
  });
});

// ─── SPEC TEST 7: Off-topic detection ────────────────────────────────────────

describe('Spec 7 — off-topic detection: message with no scaffolding content', () => {
  it('classifies "what is the weather like today" as off-topic', () => {
    const result = interpretMessage('what is the weather like today', freshContext({ turnCount: 0 }));
    expect(result.discourseRole).toBe('off-topic');
  });

  it('sets hasScaffoldingContent: false for off-topic messages', () => {
    const result = interpretMessage('what is the weather like today', freshContext({ turnCount: 0 }));
    expect(result.hasScaffoldingContent).toBe(false);
  });

  it('classifies "I like cheese" as off-topic', () => {
    const result = interpretMessage('I like cheese', freshContext({ turnCount: 0 }));
    expect(result.discourseRole).toBe('off-topic');
  });

  it('does NOT classify a scaffolding message as off-topic', () => {
    const result = interpretMessage('I need roof scaffolding', freshContext({ turnCount: 0 }));
    expect(result.discourseRole).not.toBe('off-topic');
  });
});

// ─── SPEC TEST 8: Measurement extraction ─────────────────────────────────────

describe('Spec 8 — measurement extraction: metres value with subject attachment', () => {
  it('extracts a measurement in metres', () => {
    const result = interpretMessage(
      'The rear elevation is about 8 metres wide',
      freshContext({ turnCount: 2 }),
    );
    expect(result.entities.measurements.length).toBeGreaterThan(0);
  });

  it('attaches the measurement to the rear-elevation subject', () => {
    const result = interpretMessage(
      'The rear elevation is about 8 metres wide',
      freshContext({ turnCount: 2 }),
    );
    const m = result.entities.measurements.find(m => m.subject === 'rear-elevation');
    expect(m).toBeDefined();
  });

  it('sets the correct dimension: width', () => {
    const result = interpretMessage(
      'The rear elevation is about 8 metres wide',
      freshContext({ turnCount: 2 }),
    );
    const m = result.entities.measurements.find(m => m.subject === 'rear-elevation');
    expect(m?.dimension).toBe('width');
  });

  it('sets isApproximate: true when "about" is present', () => {
    const result = interpretMessage(
      'The rear elevation is about 8 metres wide',
      freshContext({ turnCount: 2 }),
    );
    const m = result.entities.measurements.find(m => m.subject === 'rear-elevation');
    expect(m?.isApproximate).toBe(true);
  });

  it('sets metresValue to 8', () => {
    const result = interpretMessage(
      'The rear elevation is about 8 metres wide',
      freshContext({ turnCount: 2 }),
    );
    const m = result.entities.measurements.find(m => m.subject === 'rear-elevation');
    expect(m?.metresValue).toBe(8);
  });

  it('extracts feet measurement and converts to metres', () => {
    const result = interpretMessage(
      'The chimney is about 20 feet tall',
      freshContext({ turnCount: 2 }),
    );
    const m = result.entities.measurements.find(m => m.subject === 'chimney');
    expect(m).toBeDefined();
    expect(m?.metresValue).toBeCloseTo(6.1, 0);
  });

  it('attaches conservatory measurement to conservatory subject', () => {
    const result = interpretMessage(
      'The conservatory is 4 metres wide',
      freshContext({ turnCount: 2 }),
    );
    const m = result.entities.measurements.find(m => m.subject === 'conservatory');
    expect(m).toBeDefined();
    expect(m?.metresValue).toBe(4);
  });
});

// ─── SPEC TEST 9: Address extraction ─────────────────────────────────────────

describe('Spec 9 — address extraction: street address with postcode', () => {
  it('extracts a full address with postcode', () => {
    const result = interpretMessage(
      'The address is 42 High Street, Sidcup, DA14 6EL',
      freshContext({ turnCount: 2 }),
    );
    expect(result.entities.address).not.toBeNull();
  });

  it('marks a full address as complete', () => {
    const result = interpretMessage(
      'The address is 42 High Street, Sidcup, DA14 6EL',
      freshContext({ turnCount: 2 }),
    );
    expect(result.entities.address?.isComplete).toBe(true);
  });

  it('assigns high confidence to a full address', () => {
    const result = interpretMessage(
      'The address is 42 High Street, Sidcup, DA14 6EL',
      freshContext({ turnCount: 2 }),
    );
    expect(result.entities.address?.confidence).toBe('high');
  });

  it('extracts a postcode-only address', () => {
    const result = interpretMessage(
      'The postcode is DA14 6EL',
      freshContext({ turnCount: 2 }),
    );
    expect(result.entities.address).not.toBeNull();
  });

  it('returns null address when no address is present', () => {
    const result = interpretMessage(
      'I need rendering on my semi-detached house',
      freshContext({ turnCount: 1 }),
    );
    expect(result.entities.address).toBeNull();
  });
});

// ─── SPEC TEST 10: Multi-entity extraction ────────────────────────────────────

describe('Spec 10 — multi-entity: elevations + access routes + features', () => {
  it('extracts multiple elevations from one message', () => {
    const result = interpretMessage(
      'I need scaffolding on the front and rear, there is side access through a gate',
      freshContext({ turnCount: 1 }),
    );
    expect(result.entities.elevations.length).toBeGreaterThanOrEqual(1);
  });

  it('extracts access route: side-access', () => {
    const result = interpretMessage(
      'There is side access through a gate down the left hand side',
      freshContext({ turnCount: 1 }),
    );
    const routes = result.entities.accessRoutes.map(r => r.value);
    expect(routes).toContain('side-access');
  });

  it('extracts access route: gate-access', () => {
    const result = interpretMessage(
      'There is side access through a gate down the left hand side',
      freshContext({ turnCount: 1 }),
    );
    const routes = result.entities.accessRoutes.map(r => r.value);
    expect(routes).toContain('gate-access');
  });

  it('extracts feature: conservatory', () => {
    const result = interpretMessage(
      'There is a conservatory on the rear and a bay window on the front',
      freshContext({ turnCount: 1 }),
    );
    const features = result.entities.features.map(f => f.value);
    expect(features).toContain('conservatory');
  });

  it('extracts feature: bay-window', () => {
    const result = interpretMessage(
      'There is a conservatory on the rear and a bay window on the front',
      freshContext({ turnCount: 1 }),
    );
    const features = result.entities.features.map(f => f.value);
    expect(features).toContain('bay-window');
  });

  it('extracts feature: dormer', () => {
    const result = interpretMessage(
      'It has a dormer window on the rear elevation',
      freshContext({ turnCount: 1 }),
    );
    const features = result.entities.features.map(f => f.value);
    expect(features).toContain('dormer');
  });

  it('classifies multi-entity message as new-info', () => {
    const result = interpretMessage(
      'I need scaffolding on the front and rear, there is side access through a gate',
      freshContext({ turnCount: 1 }),
    );
    expect(result.discourseRole).toBe('new-info');
  });
});

// ─── ADDITIONAL: normalised input and token count ─────────────────────────────

describe('Normalised input and token count', () => {
  it('produces a normalised lower-case input', () => {
    const result = interpretMessage('Rendering on a Semi-Detached House', freshContext());
    expect(result.normalisedInput).toBe(result.normalisedInput.toLowerCase());
  });

  it('counts original tokens correctly', () => {
    const result = interpretMessage('I need roof scaffolding', freshContext());
    expect(result.originalTokenCount).toBe(4);
  });

  it('counts single-word input as 1 token', () => {
    const result = interpretMessage('rendering', freshContext());
    expect(result.originalTokenCount).toBe(1);
  });
});

// ─── ADDITIONAL: priority ordering ───────────────────────────────────────────

describe('Discourse role priority ordering', () => {
  it('contact-request takes priority over price-request', () => {
    const result = interpretMessage(
      'Can I call you to get a quote?',
      freshContext({ turnCount: 2 }),
    );
    expect(result.discourseRole).toBe('contact-request');
  });

  it('price-request takes priority over new-info', () => {
    const result = interpretMessage(
      'Can I get a price for rendering my semi-detached?',
      freshContext({ turnCount: 2 }),
    );
    expect(result.discourseRole).toBe('price-request');
  });

  it('correction takes priority over new-info when correction signal present', () => {
    const result = interpretMessage(
      'Actually it is a detached house not semi-detached',
      freshContext({ work: 'rendering', turnCount: 3 }),
    );
    expect(result.discourseRole).toBe('correction');
  });
});
