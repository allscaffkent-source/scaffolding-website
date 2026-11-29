/**
 * Meta-Intent Detection Tests
 *
 * Requirement: when a customer communicates ABOUT Ask It rather than answering
 * a scaffolding question, Ask It must detect the meta-intent and respond to
 * the customer's concern — NOT treat the statement as an answer to the
 * current question.
 *
 * Covers:
 *   - Voice / microphone complaints
 *   - System / Ask It complaints
 *   - Confusion and help requests
 *   - Repeat / clarification requests
 *   - Correction intent
 *   - Input method change requests
 *   - Go-back / start-over requests
 *   - Frustration expressions
 *   - Integration: meta-intent in a live conversation does not advance the
 *     questionnaire or commit wrong facts
 *
 * LIVE FAILURE THAT TRIGGERED THIS: during real human testing, Ask It asked
 * "Is it a house — detached, semi-detached, or terraced?" and the customer
 * said "There's something wrong with the listening device." Ask It treated
 * this as an answer to the building-type question and continued/repeated it.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD: Stewart Smith — originator and developer
 * of the Ask It product concept, workflow and specification.
 */
import { describe, it, expect } from 'vitest';
import { detectMetaIntent } from '../response-builder';
import { createConversation, addTurn } from '../conversation-context';
import { resolve } from '../resolver';
import { buildAdviserResponse } from '../response-builder';

// ─── Helpers ─────────────────────────────────────────────────────────────────

type Session = ReturnType<typeof createConversation>;

function respond(session: Session, input: string): string {
  const turn = addTurn(session, input);
  const resolved = resolve(input);
  return buildAdviserResponse(turn, resolved, session);
}

function sessionAfterBuildingTypeQuestion(): Session {
  const session = createConversation(false, null);
  respond(session, 'I need scaffolding for a roof replacement in Sidcup');
  session.knownAddress = '14 High Street, Sidcup, DA14 6EB';
  session.hasLocation = true;
  session.askedFields.add('address-request');
  // Ask It has asked "Is it a house — detached, semi-detached, or terraced?"
  // Set lastQuestion to building-type so the meta-intent test is realistic
  session.lastQuestion = {
    field: 'building-type',
    questionText: 'Is it a house — detached, semi-detached, or terraced?',
    askedAtTurn: session.turns.length,
    seekingType: 'building-type',
    subject: null,
    answeredAtTurn: null,
  };
  return session;
}

// ─── Suite 1: detectMetaIntent() unit tests ───────────────────────────────────

describe('detectMetaIntent — voice/microphone complaints', () => {
  const voiceComplaints = [
    "There's something wrong with the listening device",
    "the microphone isn't working",
    "something's wrong with the mic",
    "it's not listening",
    "it's not listening to me",
    "I can't hear you",
    "the voice isn't working",
    "the audio isn't working",
    "it's not picking up what I say",
    "it's not recognising my voice",
    "the listening device is broken",
    "the mic doesn't work",
    "voice input isn't working",
    "it's not hearing me",
    "the microphone doesn't work",
    "something is wrong with the listening",
    "there's a problem with the microphone",
  ];

  for (const phrase of voiceComplaints) {
    it(`detects voice complaint: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('voice-complaint');
    });
  }
});

describe('detectMetaIntent — system/Ask It complaints', () => {
  const systemComplaints = [
    "it's asking me the same thing",
    "it's asking me the same question",
    "you've already asked me that",
    "you just asked me that",
    "it keeps asking me the same thing",
    "why is it asking me the same question",
    "something's wrong with this",
    "something's wrong with you",
    "why is it doing that",
    "it's doing something wrong",
    "it's asking that again",
    "you already asked me that",
  ];

  for (const phrase of systemComplaints) {
    it(`detects system complaint: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('system-complaint');
    });
  }
});

describe('detectMetaIntent — confusion and help requests', () => {
  const confusionPhrases = [
    "I don't understand",
    "I don't understand what you mean",
    "what am I supposed to do?",
    "what do you mean?",
    "I'm confused",
    "I'm not sure what you're asking",
    "I don't know what to say",
    "help",
    "can you help me",
    "I need help",
    "I'm lost",
    "what does that mean?",
    "I don't get it",
    "what are you asking?",
    "what do you want me to say?",
  ];

  for (const phrase of confusionPhrases) {
    it(`detects confusion: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('confusion');
    });
  }
});

describe('detectMetaIntent — repeat requests', () => {
  const repeatPhrases = [
    "can you say that again",
    "can you repeat that",
    "say that again",
    "repeat that",
    "what did you ask?",
    "what did you say?",
    "I didn't catch that",
    "I didn't hear that",
    "I couldn't hear what you said",
    "come again?",
  ];

  for (const phrase of repeatPhrases) {
    it(`detects repeat request: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('repeat-request');
    });
  }

  // These short phrases are ambiguous — they may be classified as either
  // 'repeat-request' or 'confusion', both of which are valid meta-intent types.
  const ambiguousPhrases = ["pardon?", "sorry?"];
  for (const phrase of ambiguousPhrases) {
    it(`detects meta-intent (repeat or confusion) for "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(['repeat-request', 'confusion']).toContain(result!.type);
    });
  }
});

describe('detectMetaIntent — correction intent', () => {
  const correctionPhrases = [
    "that's not what I meant",
    "I didn't mean that",
    "I made a mistake",
    "I said the wrong thing",
    "wrong answer",
    "can I change that",
    "I want to correct that",
    "I meant to say something else",
  ];

  for (const phrase of correctionPhrases) {
    it(`detects correction intent: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('correction-intent');
    });
  }
});

describe('detectMetaIntent — input method change', () => {
  const inputChangePhrases = [
    "I want to type instead",
    "can I type?",
    "I'd rather type",
    "I prefer to type",
    "turn off the microphone",
    "stop the mic",
    "I want to use the keyboard",
    "can I use text instead",
  ];

  for (const phrase of inputChangePhrases) {
    it(`detects input method change: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('input-method-change');
    });
  }
});

describe('detectMetaIntent — go back / start over', () => {
  const goBackPhrases = [
    "can I go back?",
    "start again",
    "start over",
    "I want to start again",
    "restart",
    "begin again",
    "start from scratch",
  ];

  for (const phrase of goBackPhrases) {
    it(`detects go-back intent: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('go-back');
    });
  }
});

describe('detectMetaIntent — frustration', () => {
  const frustrationPhrases = [
    "this is ridiculous",
    "this is useless",
    "this is terrible",
    "why is it so confusing",
    "what a mess",
    "this is a joke",
  ];

  for (const phrase of frustrationPhrases) {
    it(`detects frustration: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `expected meta-intent for: "${phrase}"`).not.toBeNull();
      expect(result!.type).toBe('frustration');
    });
  }
});

describe('detectMetaIntent — genuine scaffolding answers are NOT meta-intent', () => {
  const genuineAnswers = [
    "It's a semi-detached house",
    "detached",
    "terraced",
    "two storeys",
    "three",
    "front and rear",
    "yes",
    "no",
    "I don't know",
    "not sure",
    "Sidcup",
    "roof replacement",
    "I need scaffolding for a chimney repair",
    "the property is in Bromley",
    "it's a two-storey semi",
    "there's no side access",
    "the roof is pitched",
    "it will be occupied",
    "I'd like a quote please",
    "yes please",
    "no thank you",
    "about 6 metres wide",
    "the front elevation",
    "both sides",
  ];

  for (const phrase of genuineAnswers) {
    it(`does NOT flag genuine answer as meta-intent: "${phrase}"`, () => {
      const result = detectMetaIntent(phrase);
      expect(result, `"${phrase}" should NOT be meta-intent`).toBeNull();
    });
  }
});

// ─── Suite 2: Integration — meta-intent in a live conversation ────────────────
//
// The LIVE FAILURE: Ask It asked "Is it a house — detached, semi-detached, or
// terraced?" and the customer said "There's something wrong with the listening
// device." Ask It must NOT treat this as an answer to the building-type question.

describe('Meta-intent integration — live conversation', () => {
  it('LIVE FAILURE: voice complaint is not treated as building-type answer', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const r = respond(session, "There's something wrong with the listening device");

    // Must NOT commit a building type from this statement
    expect(session.scope.buildingType, 'building type must not be committed from a complaint').toBe('unknown');

    // Must NOT repeat the question as if it was answered
    // (the response should address the complaint, not just re-ask the question)
    expect(r).toMatch(/sorry|problem|microphone|type|text/i);

    // Must still contain the outstanding question (so the customer knows what to answer)
    expect(r).toMatch(/house|detached|semi|terraced/i);
  });

  it('voice complaint does not advance the questionnaire', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const turnsBefore = session.turns.length;
    respond(session, "the microphone isn't working");

    // A turn was added (the complaint is recorded) but building type is still unknown
    expect(session.turns.length).toBe(turnsBefore + 1);
    expect(session.scope.buildingType).toBe('unknown');
  });

  it('confusion does not commit a wrong building type', () => {
    const session = sessionAfterBuildingTypeQuestion();
    respond(session, "I don't understand what you mean");
    expect(session.scope.buildingType).toBe('unknown');
  });

  it('repeat request re-asks the outstanding question', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const r = respond(session, "can you say that again?");
    // Must contain the outstanding question
    expect(r).toMatch(/house|detached|semi|terraced/i);
    // Must not commit a building type
    expect(session.scope.buildingType).toBe('unknown');
  });

  it('system complaint does not commit a wrong fact', () => {
    const session = sessionAfterBuildingTypeQuestion();
    respond(session, "it's asking me the same thing");
    expect(session.scope.buildingType).toBe('unknown');
  });

  it('after meta-intent, a genuine answer on the next turn is committed correctly', () => {
    const session = sessionAfterBuildingTypeQuestion();
    // First turn: meta-intent (complaint)
    respond(session, "There's something wrong with the listening device");
    expect(session.scope.buildingType).toBe('unknown');

    // Second turn: genuine answer
    respond(session, "It's a semi-detached house");
    expect(session.scope.buildingType).toBe('semi-detached');
  });

  it('meta-intent during storeys question does not commit a wrong storey count', () => {
    const session = createConversation(false, null);
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    session.knownAddress = '14 High Street, Sidcup, DA14 6EB';
    session.hasLocation = true;
    session.askedFields.add('address-request');
    respond(session, "It's a semi-detached house");
    // At this point Ask It has asked "How many storeys?"
    expect(session.lastQuestion?.seekingType).toBe('storeys');

    // Customer complains instead of answering
    respond(session, "I don't understand what you're asking");
    expect(session.scope.storeys).toBe('unknown');

    // Customer then answers correctly
    respond(session, 'two');
    expect(session.scope.storeys).toBe('two');
  });

  it('natural variation of the live failure phrase is handled', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const r = respond(session, "something's wrong with the listening");
    expect(session.scope.buildingType).toBe('unknown');
    expect(r).toMatch(/sorry|problem|microphone|type|text/i);
  });

  it('"I can\'t hear you" is handled as meta-intent', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const r = respond(session, "I can't hear you");
    expect(session.scope.buildingType).toBe('unknown');
    expect(r).toMatch(/sorry|problem|microphone|type|text/i);
  });

  it('"why is it doing that?" is handled as meta-intent', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const r = respond(session, "why is it doing that?");
    expect(session.scope.buildingType).toBe('unknown');
    expect(r).toMatch(/sorry|right|concern/i);
  });

  it('"I want to type instead" is handled as meta-intent', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const r = respond(session, "I want to type instead");
    expect(session.scope.buildingType).toBe('unknown');
    expect(r).toMatch(/type|keyboard|text/i);
  });

  it('"that\'s not what I meant" is handled as correction intent', () => {
    const session = sessionAfterBuildingTypeQuestion();
    const r = respond(session, "that's not what I meant");
    expect(session.scope.buildingType).toBe('unknown');
    expect(r).toMatch(/correct|change|update|fix/i);
  });
});
