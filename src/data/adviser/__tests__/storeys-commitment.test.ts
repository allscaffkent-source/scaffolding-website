/**
 * Storeys Fact Commitment Tests
 *
 * Requirement: ONCE A CUSTOMER HAS CLEARLY PROVIDED A FACT, ASK IT MUST COMMIT
 * THAT FACT TO THE AUTHORITATIVE PROJECT STATE AND MUST NEVER ASK FOR THAT SAME
 * FACT AGAIN UNLESS THE CUSTOMER EXPLICITLY CORRECTS OR CHANGES IT.
 *
 * These tests cover the full path:
 *   customer input → applyQuestionContext → interpretInput → session.scope.storeys
 *   → buildContextualNextQuestion → response builder → UI
 *
 * Tests are parameterised over all natural human phrasings — bare numbers,
 * compound phrases, hedged answers, and answers embedded in longer sentences.
 * No special-casing of specific phrases is permitted in the implementation.
 */
import { describe, it, expect } from 'vitest';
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

/**
 * Set up a session that has work + address established, ready for the storeys
 * question. Mirrors the real app state after confirmAddress() is called.
 */
function sessionAfterAddress(): Session {
  const session = createConversation(false, null);
  respond(session, 'I need scaffolding for a roof replacement in Sidcup');
  session.knownAddress = '14 High Street, Sidcup, DA14 6EB';
  session.hasLocation = true;
  session.askedFields.add('address-request');
  return session;
}

function assertStoreysCommitted(session: Session, label: string): void {
  expect(session.scope.storeys, `storeys must be committed after "${label}"`).not.toBe('unknown');
}

function assertStoreysNotReAsked(response: string, label: string): void {
  expect(response.toLowerCase(), `storeys must not be re-asked after "${label}"`).not.toMatch(
    /how many storey|how many floor|how many level/
  );
}

// ─── Suite 1: Bare answers given in response to the storeys question ──────────
//
// The Brain asks "How many storeys is the property?" and the customer replies
// with a bare number or word. applyQuestionContext must augment the input so
// interpretInput can extract the fact.

describe('Storeys commitment — bare answers to the storeys question', () => {
  const bareAnswers: Array<[string, string]> = [
    ['three',   'three-plus'],
    ['3',       'three-plus'],
    ['two',     'two'],
    ['2',       'two'],
    ['one',     'single'],
    ['1',       'single'],
    ['four',    'three-plus'],
    ['4',       'three-plus'],
    ['five',    'three-plus'],
    ['5',       'three-plus'],
  ];

  for (const [answer, expectedStoreys] of bareAnswers) {
    it(`commits storeys from bare answer "${answer}"`, () => {
      const session = sessionAfterAddress();
      // Trigger the storeys question
      respond(session, "It's a semi-detached house");
      expect(session.lastQuestion?.seekingType, 'storeys question must be recorded').toBe('storeys');

      // Answer with bare value
      const r = respond(session, answer);
      assertStoreysCommitted(session, answer);
      assertStoreysNotReAsked(r, answer);
      expect(session.scope.storeys).toBe(expectedStoreys);
    });
  }
});

// ─── Suite 2: Natural compound phrases — no question context needed ───────────
//
// These phrases contain enough signal for extractStoreys() in the Brain to
// extract the fact directly, without needing applyQuestionContext augmentation.

describe('Storeys commitment — natural compound phrases (no question context)', () => {
  const compoundPhrases: Array<[string, string]> = [
    ["It's a three-storey house",                 'three-plus'],
    ["It's a two-storey semi",                    'two'],
    ["three storey detached",                     'three-plus'],
    ["two storey",                                'two'],
    ["single storey bungalow",                    'single'],
    ["It's three floors",                         'three-plus'],
    ["There are three floors",                    'three-plus'],
    ["The property is three stories",             'three-plus'],
    ["three stories tall",                        'three-plus'],
    ["two floors",                                'two'],
    ["It has two floors",                         'two'],
    ["three levels",                              'three-plus'],
    ["two levels",                                'two'],
    ["We've got three levels",                    'three-plus'],
    ["It's three levels",                         'three-plus'],
    ["I think it's three storeys",                'three-plus'],
    ["It's a three-storey house with a loft",     'three-plus'],
    ["three-storey end-of-terrace",               'three-plus'],
    ["It's a 3 storey house",                     'three-plus'],
    ["3 floors",                                  'three-plus'],
    ["2 storeys",                                 'two'],
    ["2 floors",                                  'two'],
    ["It's got 2 floors",                         'two'],
  ];

  for (const [phrase, expectedStoreys] of compoundPhrases) {
    it(`commits storeys from "${phrase}"`, () => {
      const session = sessionAfterAddress();
      const r = respond(session, phrase);
      assertStoreysCommitted(session, phrase);
      assertStoreysNotReAsked(r, phrase);
      expect(session.scope.storeys).toBe(expectedStoreys);
    });
  }
});

// ─── Suite 3: Storeys given in the first message ──────────────────────────────
//
// Customer provides storeys in the very first message alongside work + location.
// The Brain must extract it and never ask again.

describe('Storeys commitment — given in the first message', () => {
  it('commits storeys from first message with compound phrase', () => {
    const session = createConversation(false, null);
    respond(session, 'I need scaffolding for a full roof replacement on my three-storey detached house in Sidcup');
    session.knownAddress = '14 High Street, Sidcup, DA14 6EB';
    session.hasLocation = true;
    session.askedFields.add('address-request');
    const r = respond(session, 'Front and rear elevations');
    assertStoreysNotReAsked(r, 'storeys in first message');
    expect(session.scope.storeys).toBe('three-plus');
  });

  it('commits storeys from first message — two storey', () => {
    const session = createConversation(false, null);
    respond(session, 'Need scaffolding for rendering on a two-storey semi in Bromley');
    session.knownAddress = '5 Market Square, Bromley, BR1 1NA';
    session.hasLocation = true;
    session.askedFields.add('address-request');
    const r = respond(session, 'Front and side');
    assertStoreysNotReAsked(r, 'two-storey in first message');
    expect(session.scope.storeys).toBe('two');
  });
});

// ─── Suite 4: Storeys given in a multi-fact message ───────────────────────────
//
// Customer provides storeys alongside other facts in a single message.

describe('Storeys commitment — given alongside other facts', () => {
  it('commits storeys from "It\'s a three-storey semi-detached house"', () => {
    const session = sessionAfterAddress();
    const r = respond(session, "It's a three-storey semi-detached house");
    assertStoreysCommitted(session, 'three-storey semi-detached');
    assertStoreysNotReAsked(r, 'three-storey semi-detached');
    expect(session.scope.storeys).toBe('three-plus');
    expect(session.scope.buildingType).toBe('semi-detached');
  });

  it('commits storeys from "two storey detached with front and rear"', () => {
    const session = sessionAfterAddress();
    const r = respond(session, 'two storey detached with front and rear');
    assertStoreysCommitted(session, 'two storey detached with front and rear');
    assertStoreysNotReAsked(r, 'two storey detached with front and rear');
    expect(session.scope.storeys).toBe('two');
  });
});

// ─── Suite 5: Once committed, storeys must never be re-asked ─────────────────
//
// After the storeys fact is committed, subsequent turns must not re-ask it
// regardless of what the customer says.

describe('Storeys commitment — never re-asked once committed', () => {
  it('does not re-ask storeys after it was given in the first message', () => {
    const session = createConversation(false, null);
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    session.knownAddress = '14 High Street, Sidcup, DA14 6EB';
    session.hasLocation = true;
    session.askedFields.add('address-request');
    respond(session, "It's a two-storey semi-detached house");
    expect(session.scope.storeys).toBe('two');

    // Subsequent turns must not re-ask storeys
    const r1 = respond(session, 'Front and rear elevations');
    assertStoreysNotReAsked(r1, 'after storeys committed — elevations turn');

    const r2 = respond(session, 'There is side access on the left');
    assertStoreysNotReAsked(r2, 'after storeys committed — access turn');
  });

  it('does not re-ask storeys after bare answer to the storeys question', () => {
    const session = sessionAfterAddress();
    respond(session, "It's a semi-detached house");
    expect(session.lastQuestion?.seekingType).toBe('storeys');

    respond(session, 'two');
    expect(session.scope.storeys).toBe('two');

    const r = respond(session, 'Front and rear');
    assertStoreysNotReAsked(r, 'after bare "two" answer');
  });

  it('does not re-ask storeys after "3" answer', () => {
    const session = sessionAfterAddress();
    respond(session, "It's a detached house");
    expect(session.lastQuestion?.seekingType).toBe('storeys');

    respond(session, '3');
    expect(session.scope.storeys).toBe('three-plus');

    const r = respond(session, 'Front, rear and left side');
    assertStoreysNotReAsked(r, 'after "3" answer');
  });
});

// ─── Suite 6: Correction handling ────────────────────────────────────────────
//
// If the customer corrects a previously given storeys value, the new value
// must be committed and the old one discarded.

describe('Storeys commitment — correction handling', () => {
  it('accepts a correction from two to three storeys', () => {
    const session = sessionAfterAddress();
    respond(session, "It's a two-storey semi-detached house");
    expect(session.scope.storeys).toBe('two');

    respond(session, "Actually, sorry — it's three storeys, I miscounted");
    expect(session.scope.storeys).toBe('three-plus');
  });

  it('accepts a correction from three to two storeys', () => {
    const session = sessionAfterAddress();
    respond(session, "It's a three-storey detached house");
    expect(session.scope.storeys).toBe('three-plus');

    respond(session, "Sorry, I meant two storeys — I was thinking of a different property");
    expect(session.scope.storeys).toBe('two');
  });
});
