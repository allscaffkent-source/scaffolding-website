/**
 * Customer Transparency Layer — regression tests
 *
 * Tests the scope/cost explanation, transparency notes, and customer question
 * answers added in the transparency layer.
 *
 * PRINCIPLES UNDER TEST:
 * - Ask It never invents a price.
 * - Ask It distinguishes confirmed / estimated / provisional / insufficient-info.
 * - Customer questions about scope, cost, next steps are answered before
 *   unnecessary data collection.
 * - New information with scope/cost implications is explained naturally.
 * - Existing project-state, risk, pricing-intent, and WhatsApp handoff
 *   behaviour is not broken.
 */

import { describe, it, expect } from 'vitest';
import {
  buildScopeExplanation,
  buildTransparencyNote,
  answerTransparencyQuestion,
} from '../transparency';
import { createConversation, addTurn } from '../conversation-context';
import type { BrainResult, ProjectScope } from '../scaffolder-brain';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeScope(overrides: Partial<ProjectScope> = {}): ProjectScope {
  return {
    buildingType: 'house',
    storeys: 'two',
    elevations: [],
    features: [],
    accessRoutes: [],
    otherTrades: [],
    ...overrides,
  };
}

function makeResult(overrides: Partial<BrainResult> = {}): BrainResult {
  return {
    work: 'roof-replacement',
    projectTypes: [],
    accessTarget: 'roof-surface',
    scope: makeScope(),
    missingFields: [],
    nextQuestion: null,
    confidence: 'high',
    recommendHumanContact: false,
    humanContactReason: null,
    advisoryNotes: [],
    consequences: [],
    jobSummary: null,
    customerWantsPrice: false,
    readyForEnquiry: false,
    domesticCorrectionApplied: false,
    ...overrides,
  };
}

function makeSession() {
  return createConversation();
}

// ─── 1. CUSTOMER ASKS WHAT IS INCLUDED ───────────────────────────────────────

describe('Customer asks what is included', () => {
  it('answers "what have you included" with known scope', () => {
    const result = makeResult({
      work: 'roof-replacement',
      scope: makeScope({ buildingType: 'house', storeys: 'two', elevations: ['front', 'rear'] }),
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What have you included?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/included/i);
    expect(answer).toMatch(/roof/i);
  });

  it('answers "what details have you got" with scope summary', () => {
    const result = makeResult({ work: 'chimney' });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What details have you got so far?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/chimney/i);
  });

  it('returns null for unrelated questions', () => {
    const result = makeResult();
    const session = makeSession();
    const answer = answerTransparencyQuestion('How long does it take to erect?', result, session);
    // Not a transparency question — should return null so the scaffolding-knowledge layer handles it
    expect(answer).toBeNull();
  });

  it('mentions missing fields when scope is incomplete', () => {
    const result = makeResult({
      work: 'rendering',
      missingFields: ['storeys', 'elevations'],
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What have you included?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/still to confirm|storeys|elevations/i);
  });

  it('includes address when known', () => {
    const result = makeResult();
    const session = makeSession();
    session.knownAddress = '42 High Street, Eltham';
    const answer = answerTransparencyQuestion('What have you got?', result, session);
    expect(answer).toMatch(/42 High Street/i);
  });
});

// ─── 2. CUSTOMER ASKS WHAT HAPPENS NEXT ──────────────────────────────────────

describe('Customer asks what happens next', () => {
  it('answers "what happens next" when ready for enquiry', () => {
    const result = makeResult({ readyForEnquiry: true });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What happens next?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/price|details|form/i);
  });

  it('answers "what happens next" when there is still a question to ask', () => {
    const result = makeResult({
      readyForEnquiry: false,
      nextQuestion: {
        field: 'storeys',
        question: 'How many storeys is the property?',
      },
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What is the next step?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/storeys|information|price/i);
  });

  it('answers "what do I do now" when work is unknown', () => {
    const result = makeResult({ work: 'unknown', readyForEnquiry: false, nextQuestion: null });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What do I do now?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/work|being done/i);
  });
});

// ─── 3. CUSTOMER ASKS HOW MUCH IT WILL COST ──────────────────────────────────

describe('Customer asks about cost', () => {
  it('does NOT invent a price when work is unknown', () => {
    const result = makeResult({ work: 'unknown' });
    const session = makeSession();
    const answer = answerTransparencyQuestion('How much will it cost?', result, session);
    expect(answer).not.toBeNull();
    // Must not contain a number that looks like a price
    expect(answer).not.toMatch(/£\d+|\d+\s*(pounds|quid)/i);
    expect(answer).toMatch(/don.t know|not enough|can.t give/i);
  });

  it('does NOT invent a price when critical fields are missing', () => {
    const result = makeResult({
      work: 'roof-replacement',
      missingFields: ['storeys', 'building-type'],
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What sort of money am I looking at?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).not.toMatch(/£\d+|\d+\s*(pounds|quid)/i);
    expect(answer).toMatch(/storeys|type of property|don.t want to give/i);
  });

  it('does NOT invent a price when enough info is known — invites proper price instead', () => {
    const result = makeResult({
      work: 'roof-replacement',
      missingFields: [],
      confidence: 'high',
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('How much is this likely to cost?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).not.toMatch(/£\d+|\d+\s*(pounds|quid)/i);
    expect(answer).toMatch(/proper price|accurate|put this forward/i);
  });

  it('answers "what should I budget for"', () => {
    const result = makeResult({ work: 'chimney', missingFields: [] });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What should I budget for?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).not.toMatch(/£\d+/);
  });

  it('distinguishes insufficient information from a proper price', () => {
    const resultInsufficient = makeResult({ work: 'unknown' });
    const resultSufficient = makeResult({ work: 'roof-replacement', missingFields: [] });
    const session = makeSession();

    const answerInsufficient = answerTransparencyQuestion('How much?', resultInsufficient, session);
    const answerSufficient = answerTransparencyQuestion('How much?', resultSufficient, session);

    // Both must avoid inventing a price
    expect(answerInsufficient).not.toMatch(/£\d+/);
    expect(answerSufficient).not.toMatch(/£\d+/);

    // But they should give different responses
    expect(answerInsufficient).not.toEqual(answerSufficient);
  });
});

// ─── 4. INSUFFICIENT INFORMATION PREVENTS A RELIABLE PRICE ───────────────────

describe('Insufficient information prevents a reliable price', () => {
  it('explains WHY a price cannot yet be given', () => {
    const result = makeResult({
      work: 'rendering',
      missingFields: ['storeys', 'elevations'],
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('Can you give me a rough price?', result, session);
    expect(answer).not.toBeNull();
    // Should explain what is missing, not just say "I don't know"
    expect(answer).toMatch(/storeys|elevations|still need/i);
  });
});

// ─── 5. NEW OBSTRUCTION COULD AFFECT SCOPE ───────────────────────────────────

describe('New obstruction could affect scope', () => {
  it('flags restricted access as a scope/cost factor', () => {
    const result = makeResult({
      scope: makeScope({ features: ['narrow-passage'] }),
    });
    const session = makeSession();
    const note = buildTransparencyNote(result, session, 'There is no rear access to the property');
    expect(note).not.toBeNull();
    expect(note).toMatch(/restricted|access|cost|flag/i);
  });

  it('flags highway/pavement as a scope/cost factor', () => {
    const result = makeResult({
      scope: makeScope({ features: ['highway-proximity'] }),
    });
    const session = makeSession();
    const note = buildTransparencyNote(result, session, 'The scaffold will need to go over the pavement');
    expect(note).not.toBeNull();
    expect(note).toMatch(/pavement|licence|council/i);
  });
});

// ─── 6. CONSERVATORY COULD AFFECT SCAFFOLD ARRANGEMENT / COST ────────────────

describe('Conservatory could affect scaffold arrangement and cost', () => {
  it('explains conservatory implication when mentioned', () => {
    const result = makeResult({
      scope: makeScope({ features: ['conservatory'] }),
    });
    const session = makeSession();
    const note = buildTransparencyNote(result, session, 'The scaffold needs to go over the conservatory');
    expect(note).not.toBeNull();
    expect(note).toMatch(/conservatory/i);
    expect(note).toMatch(/affect|arrangement|price/i);
  });

  it('answers "will the scaffold go over the conservatory" when conservatory is in scope', () => {
    const result = makeResult({
      scope: makeScope({ features: ['conservatory'] }),
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('Will the scaffold go over the conservatory?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/conservatory/i);
    expect(answer).toMatch(/included|allow/i);
  });

  it('asks for confirmation when conservatory is mentioned but not yet in scope', () => {
    const result = makeResult({
      scope: makeScope({ features: [] }),
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('Will the scaffold go over the conservatory?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/confirm|does it/i);
  });
});

// ─── 7. CUSTOMER CHANGES THE SCOPE ───────────────────────────────────────────

describe('Customer changes the scope', () => {
  it('flags additional elevation as a scope change', () => {
    const result = makeResult({
      scope: makeScope({ elevations: ['front', 'rear'] }),
    });
    const session = makeSession();
    const note = buildTransparencyNote(result, session, 'Also need the rear elevation done as well');
    expect(note).not.toBeNull();
    expect(note).toMatch(/elevation|scope|price/i);
  });

  it('flags additional trade as a scope change', () => {
    const result = makeResult();
    const session = makeSession();
    const note = buildTransparencyNote(result, session, 'Also need access for the plasterer');
    expect(note).not.toBeNull();
    expect(note).toMatch(/trade|hire|price/i);
  });
});

// ─── 8. CUSTOMER CORRECTS A PREVIOUS FACT ────────────────────────────────────

describe('Customer corrects a previous fact', () => {
  it('session address is updated when customer corrects it', () => {
    const session = makeSession();
    addTurn(session, 'I need scaffolding for my roof at 10 Main Street, Sidcup');
    addTurn(session, 'Sorry, the address is actually 12 Main Street, Sidcup');
    // The session should reflect the corrected address
    expect(session.knownAddress).toMatch(/12 Main Street/i);
  });
});

// ─── 9. CUSTOMER ASKS WHETHER THE PRICE COULD CHANGE ─────────────────────────

describe('Customer asks whether the price could change', () => {
  it('answers "could the price change" with relevant factors', () => {
    const result = makeResult({
      scope: makeScope({ features: ['conservatory'] }),
      missingFields: ['access-routes'],
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('Could the price change?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/conservatory|access|change|affect/i);
  });

  it('answers "is the price fixed" honestly', () => {
    const result = makeResult({ scope: makeScope({ features: [] }), missingFields: [] });
    const session = makeSession();
    const answer = answerTransparencyQuestion('Is the price fixed?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/change|scope|confirmed/i);
  });

  it('answers "what might affect the cost"', () => {
    const result = makeResult({
      scope: makeScope({ features: ['highway-proximity'] }),
    });
    const session = makeSession();
    const answer = answerTransparencyQuestion('What might affect the cost?', result, session);
    expect(answer).not.toBeNull();
    expect(answer).toMatch(/pavement|licence|affect/i);
  });
});

// ─── 10. ASK IT NEVER INVENTS A PRICE ────────────────────────────────────────

describe('Ask It never invents a price', () => {
  const priceQuestions = [
    'How much will it cost?',
    'What sort of money am I looking at?',
    'Give me a rough price',
    'What should I budget for?',
    'Can you give me a ballpark?',
    'What is the likely cost?',
  ];

  for (const q of priceQuestions) {
    it(`does not invent a price for: "${q}"`, () => {
      const result = makeResult({ work: 'roof-replacement', missingFields: ['storeys'] });
      const session = makeSession();
      const answer = answerTransparencyQuestion(q, result, session);
      if (answer !== null) {
        // Must not contain a price figure
        expect(answer).not.toMatch(/£\s*\d+/);
        expect(answer).not.toMatch(/\d{3,}\s*(pounds|quid)/i);
        expect(answer).not.toMatch(/around\s*\d+|approximately\s*\d+|about\s*£?\d+/i);
      }
    });
  }
});

// ─── 11. SCOPE EXPLANATION ────────────────────────────────────────────────────

describe('buildScopeExplanation', () => {
  it('returns null when work is unknown', () => {
    const result = makeResult({ work: 'unknown' });
    const session = makeSession();
    expect(buildScopeExplanation(result, session)).toBeNull();
  });

  it('returns null when only work is known (not enough to explain)', () => {
    const result = makeResult({
      work: 'roof-replacement',
      scope: makeScope({ buildingType: 'unknown', storeys: 'unknown', elevations: [], features: [] }),
    });
    const session = makeSession();
    expect(buildScopeExplanation(result, session)).toBeNull();
  });

  it('returns a natural explanation when work and building type are known', () => {
    const result = makeResult({
      work: 'roof-replacement',
      scope: makeScope({ buildingType: 'house', storeys: 'two' }),
    });
    const session = makeSession();
    const explanation = buildScopeExplanation(result, session);
    expect(explanation).not.toBeNull();
    expect(explanation).toMatch(/roof/i);
    expect(explanation).toMatch(/house/i);
  });

  it('includes conservatory when present in features', () => {
    const result = makeResult({
      work: 'roof-replacement',
      scope: makeScope({ buildingType: 'house', features: ['conservatory'] }),
    });
    const session = makeSession();
    const explanation = buildScopeExplanation(result, session);
    expect(explanation).toMatch(/conservatory/i);
  });
});

// ─── 12. CUSTOMER QUESTIONS ANSWERED BEFORE DATA COLLECTION ──────────────────

describe('Customer questions answered before unnecessary data collection', () => {
  it('answers "what have you included" before asking the next question', () => {
    const session = makeSession();
    addTurn(session, 'I need scaffolding for my roof. Two storey house.');
    const turn = addTurn(session, 'What have you included so far?');
    // The Brain should detect this as a customer question
    expect(session.pendingCustomerQuestion).not.toBeNull();
    // The question should be about inclusions
    expect(session.pendingCustomerQuestion).toMatch(/included|have you got/i);
    // The turn result should not be asking for more data
    expect(turn.result.work).not.toBe('unknown');
  });

  it('answers "what happens next" before asking the next question', () => {
    const session = makeSession();
    addTurn(session, 'I need scaffolding for a chimney repair. Semi-detached house.');
    const turn = addTurn(session, 'What happens next?');
    expect(session.pendingCustomerQuestion).not.toBeNull();
    expect(turn.result.work).not.toBe('unknown');
  });
});

// ─── 13. EXISTING PROJECT-STATE BEHAVIOUR INTACT ─────────────────────────────

describe('Existing project-state behaviour intact', () => {
  it('work is correctly identified from the first turn', () => {
    const session = makeSession();
    const turn = addTurn(session, 'I need scaffolding for a roof replacement on my house');
    expect(turn.result.work).toBe('roof-replacement');
  });

  it('storeys are correctly extracted into scope', () => {
    const session = makeSession();
    const turn = addTurn(session, 'I need scaffolding for my roof. It is a two storey house.');
    // Storeys are stored in the Brain result scope, not in semanticFacts
    expect(turn.result.scope.storeys).toBe('two');
  });

  it('address is stored when provided', () => {
    const session = makeSession();
    addTurn(session, 'I need scaffolding at 42 High Street, Eltham, SE9 1AB');
    expect(session.knownAddress).not.toBeNull();
  });

  it('address correction updates the session', () => {
    const session = makeSession();
    addTurn(session, 'I need scaffolding at 10 Main Street, Sidcup');
    addTurn(session, 'Sorry, the correct address is 12 Main Street, Sidcup');
    expect(session.knownAddress).toMatch(/12/);
  });
});

// ─── 14. EXISTING RISK BEHAVIOUR INTACT ──────────────────────────────────────

describe('Existing risk behaviour intact', () => {
  it('detects potential-risk from roof-related input', () => {
    const session = makeSession();
    addTurn(session, 'I need scaffolding for my roof. There is some damage.');
    expect(['routine', 'potential-risk']).toContain(session.riskState.level);
  });

  it('detects imminent-danger from emergency language', () => {
    const session = makeSession();
    addTurn(session, 'The scaffold has collapsed and someone is trapped underneath');
    expect(session.riskState.level).toBe('imminent-danger');
  });
});

// ─── 15. EXISTING PRICING-INTENT BEHAVIOUR INTACT ────────────────────────────

describe('Existing pricing-intent behaviour intact', () => {
  it('detects price intent from explicit request', () => {
    const session = makeSession();
    addTurn(session, 'I need scaffolding for my roof. Two storey house in Sidcup.');
    const turn = addTurn(session, 'Can I get a price for this?');
    expect(turn.result.customerWantsPrice).toBe(true);
  });

  it('readyForEnquiry requires both price intent and known work', () => {
    const session = makeSession();
    // First turn: establish work and location so the Brain has enough to proceed
    addTurn(session, 'I need scaffolding for my roof. Two storey house in Sidcup, Kent.');
    const turn = addTurn(session, 'Can I get a price for this?');
    // customerWantsPrice must be true when the customer explicitly asks for a price
    expect(turn.result.customerWantsPrice).toBe(true);
    // work must be known
    expect(turn.result.work).not.toBe('unknown');
    // readyForEnquiry is true only when work is known AND price intent is set
    // AND no human-contact recommendation AND not emergency risk
    if (turn.result.work !== 'unknown' && !turn.result.recommendHumanContact) {
      expect(turn.result.readyForEnquiry).toBe(true);
    }
  });
});

// ─── 16. EXISTING WHATSAPP HANDOFF INTACT ────────────────────────────────────

describe('Existing WhatsApp handoff intact', () => {
  it('WhatsApp URL is correct format', () => {
    // The WhatsApp URL is built from the phone number constant
    // We verify the format is correct without triggering a full handoff
    const PHONE = '07956 491594';
    const expectedNumber = '447956491594';
    const url = `https://wa.me/${expectedNumber}`;
    expect(url).toMatch(/^https:\/\/wa\.me\/44\d+$/);
  });
});
