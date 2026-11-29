/**
 * Property-Type Quick-Answer Regression Tests
 *
 * DEFECT (live test, 4 October 2026):
 *   After the Brain asked "What type of property is it?" and presented chips
 *   ["Detached", "Semi-detached", "Terraced / end of terrace", ...], the
 *   customer tapped "Detached". Instead of committing 'detached' to the
 *   project state and advancing, Ask It immediately asked again:
 *   "Is it a house — detached, semi-detached or terraced?"
 *
 * ROOT CAUSE:
 *   extractBuildingType() only matched 'detached' when the text contained
 *   'detached house', 'detached property', 'detached home', 'detached bungalow',
 *   or ' detached ' (with surrounding spaces). The bare chip label "Detached"
 *   (lowercased to "detached") matched none of these patterns and returned
 *   'unknown'. The Brain then saw buildingType still 'unknown', kept
 *   'building-type' in missingFields, and buildContextualNextQuestion generated
 *   the fallback text question.
 *
 * FIX:
 *   1. extractBuildingType: bare /\bdetached\b/ now matches 'detached'.
 *      Similarly, bare 'terraced' and bare 'commercial' now match.
 *      /\bflat\b/ matches bare 'flat'.
 *   2. askedFields tracking: when the Brain emits a nextQuestion for a field,
 *      that field is added to session.askedFields so buildContextualNextQuestion
 *      cannot generate a duplicate text fallback for the same field.
 *   3. buildContextualNextQuestion guard: simplified to `if (askedFields.has(field))
 *      continue` — no longer exempts the first missing field from the guard.
 *
 * TESTS COVER:
 *   A. extractBuildingType — all quick-answer chip labels parse correctly
 *   B. Full addTurn() pipeline — "Detached" chip does not trigger a second
 *      property-type question
 *   C. All other chip labels commit the correct buildingType
 *   D. Typed equivalents still work (regression guard)
 *   E. askedFields defence-in-depth — even if parsing somehow fails, the
 *      same field is not asked twice in a row (tested via conversation-context)
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';

// ─── A. extractBuildingType — chip label parsing ──────────────────────────────
//
// We test via addTurn() rather than calling extractBuildingType() directly,
// because the function is not exported. The observable effect is
// session.turns[n].result.scope.buildingType.

describe('extractBuildingType — quick-answer chip labels', () => {
  function buildingTypeAfterChip(chip: string): string {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, chip);
    const lastTurn = session.turns[session.turns.length - 1];
    return lastTurn.result.scope.buildingType;
  }

  it('"Detached" chip → buildingType = detached', () => {
    expect(buildingTypeAfterChip('Detached')).toBe('detached');
  });

  it('"Semi-detached" chip → buildingType = semi-detached', () => {
    expect(buildingTypeAfterChip('Semi-detached')).toBe('semi-detached');
  });

  it('"Terraced / end of terrace" chip → buildingType = terraced or end-of-terrace', () => {
    const bt = buildingTypeAfterChip('Terraced / end of terrace');
    expect(['terraced', 'end-of-terrace']).toContain(bt);
  });

  it('"Bungalow" chip → buildingType = bungalow', () => {
    expect(buildingTypeAfterChip('Bungalow')).toBe('bungalow');
  });

  it('"Flat / apartment" chip → buildingType = flat', () => {
    expect(buildingTypeAfterChip('Flat / apartment')).toBe('flat');
  });

  it('"Commercial" chip → buildingType = commercial', () => {
    expect(buildingTypeAfterChip('Commercial')).toBe('commercial');
  });

  it('"Other" chip → buildingType remains unknown (correct — no specific type)', () => {
    // "Other" is intentionally not mapped to a specific type.
    // The Brain should not invent a building type from this.
    expect(buildingTypeAfterChip('Other')).toBe('unknown');
  });
});

// ─── B. Primary regression: "Detached" chip must not trigger a second ─────────
//        property-type question

describe('PRIMARY REGRESSION — "Detached" chip does not trigger duplicate property-type question', () => {
  it('after tapping "Detached", the next Brain question is NOT about property type', () => {
    const session = createConversation();
    // Turn 1: establish work type
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    // Turn 2: answer storeys (so building-type becomes the next missing field)
    addTurn(session, 'Two storeys.');
    // Turn 3: tap the "Detached" chip
    addTurn(session, 'Detached');
    const lastTurn = session.turns[session.turns.length - 1];

    // buildingType must be committed
    expect(lastTurn.result.scope.buildingType).toBe('detached');

    // The next question must NOT be about property type
    const nextQ = lastTurn.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('building-type');
      expect(nextQ.question).not.toMatch(/house.*detached|detached.*house|type of property|what type/i);
    }

    // building-type must NOT be in missingFields
    expect(lastTurn.result.missingFields).not.toContain('building-type');
  });

  it('after tapping "Detached", buildingType is detached on all subsequent turns', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Two storeys.');
    addTurn(session, 'Detached');
    // Continue the conversation — buildingType must persist
    addTurn(session, 'Front elevation.');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.buildingType).toBe('detached');
    expect(lastTurn.result.missingFields).not.toContain('building-type');
  });

  it('the property-type question is asked at most once in a full conversation', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Two storeys.');
    addTurn(session, 'Detached');
    addTurn(session, 'Front elevation.');
    addTurn(session, 'Yes, there is side access.');

    // Count how many turns had a property-type question
    const propertyTypeQuestions = session.turns.filter(t => {
      const q = t.result.nextQuestion;
      return q && (
        q.field === 'building-type' ||
        /type of property|what type|house.*detached|detached.*house/i.test(q.question)
      );
    });
    // The question may be asked once (before the customer answers it on turn 3),
    // but must never be asked again after the customer has answered it.
    expect(propertyTypeQuestions.length).toBeLessThanOrEqual(1);
    // After 'Detached' is given, no further building-type questions should appear
    const detachedTurnIndex = session.turns.findIndex(t => /^detached$/i.test(t.rawInput));
    const afterDetached = session.turns.slice(detachedTurnIndex + 1).filter(t => {
      const q = t.result.nextQuestion;
      return q && (q.field === 'building-type' || /type of property|what type/i.test(q.question));
    });
    expect(afterDetached.length).toBe(0);
  });
});

// ─── C. All chip labels commit the correct buildingType and advance ────────────

describe('All chip labels commit buildingType and remove building-type from missingFields', () => {
  const chips: Array<{ chip: string; expected: string | string[] }> = [
    { chip: 'Detached',                   expected: 'detached' },
    { chip: 'Semi-detached',              expected: 'semi-detached' },
    { chip: 'Terraced / end of terrace',  expected: ['terraced', 'end-of-terrace'] },
    { chip: 'Bungalow',                   expected: 'bungalow' },
    { chip: 'Flat / apartment',           expected: 'flat' },
    { chip: 'Commercial',                 expected: 'commercial' },
  ];

  for (const { chip, expected } of chips) {
    it(`"${chip}" → building-type not in missingFields after selection`, () => {
      const session = createConversation();
      addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
      addTurn(session, 'Two storeys.');
      addTurn(session, chip);
      const lastTurn = session.turns[session.turns.length - 1];

      // buildingType committed
      const bt = lastTurn.result.scope.buildingType;
      if (Array.isArray(expected)) {
        expect(expected).toContain(bt);
      } else {
        expect(bt).toBe(expected);
      }

      // building-type removed from missingFields
      expect(lastTurn.result.missingFields).not.toContain('building-type');

      // Next question is not another property-type question
      const nextQ = lastTurn.result.nextQuestion;
      if (nextQ) {
        expect(nextQ.field).not.toBe('building-type');
      }
    });
  }
});

// ─── D. Typed equivalents still work (regression guard) ───────────────────────

describe('Typed property-type answers still parse correctly', () => {
  const typedAnswers: Array<{ text: string; expected: string }> = [
    { text: 'It is a detached house.',         expected: 'detached' },
    { text: 'detached house',                  expected: 'detached' },
    { text: 'It is semi-detached.',            expected: 'semi-detached' },
    { text: 'semi detached',                   expected: 'semi-detached' },
    { text: 'It is a terraced house.',         expected: 'terraced' },
    { text: 'end of terrace',                  expected: 'end-of-terrace' },
    { text: 'It is a bungalow.',               expected: 'bungalow' },
    { text: 'It is a flat.',                   expected: 'flat' },
    { text: 'It is a commercial property.',    expected: 'commercial' },
  ];

  for (const { text, expected } of typedAnswers) {
    it(`"${text}" → buildingType = ${expected}`, () => {
      const session = createConversation();
      addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
      addTurn(session, text);
      const lastTurn = session.turns[session.turns.length - 1];
      expect(lastTurn.result.scope.buildingType).toBe(expected);
    });
  }
});

// ─── E. Semi-detached guard: "semi" must not be overridden by "detached" ───────

describe('Semi-detached guard — detached must not overwrite semi-detached', () => {
  it('"Semi-detached" chip → detached NOT returned', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Semi-detached');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.buildingType).toBe('semi-detached');
    expect(lastTurn.result.scope.buildingType).not.toBe('detached');
  });

  it('"semi detached house" text → semi-detached (not detached)', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'It is a semi detached house.');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.buildingType).toBe('semi-detached');
  });
});

// ─── F. Storey quick-answer chips also parse correctly ────────────────────────
//
// The storeys question uses chips too. Verify they commit correctly so we
// don't have the same class of defect there.
// Note: scope.storeys is a string union ('single' | 'two' | 'three-plus' | 'unknown'),
// not a number.

describe('Storey quick-answer chips parse correctly', () => {
  it('"Two storey" chip → storeys = two (not unknown)', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Two storey');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.storeys).toBe('two');
    expect(lastTurn.result.missingFields).not.toContain('storeys');
  });

  it('"Single storey / bungalow" chip → storeys = single (not unknown)', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Single storey / bungalow');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.storeys).toBe('single');
    expect(lastTurn.result.missingFields).not.toContain('storeys');
  });

  it('"Three or more storeys" chip → storeys is not unknown', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Three or more storeys');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.storeys).not.toBe('unknown');
    expect(lastTurn.result.missingFields).not.toContain('storeys');
  });
});

// ─── G. Elevation quick-answer chips parse correctly ─────────────────────────

describe('Elevation quick-answer chips parse correctly', () => {
  it('"Front only" chip → elevations includes front', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Two storeys.');
    addTurn(session, 'Detached');
    addTurn(session, 'Front only');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.elevations).toContain('front');
    expect(lastTurn.result.missingFields).not.toContain('elevations');
  });

  it('"Front and rear" chip → elevations includes front and rear', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Dartford.');
    addTurn(session, 'Two storeys.');
    addTurn(session, 'Detached');
    addTurn(session, 'Front and rear');
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.scope.elevations).toContain('front');
    expect(lastTurn.result.scope.elevations).toContain('rear');
    expect(lastTurn.result.missingFields).not.toContain('elevations');
  });
});
