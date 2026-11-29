/**
 * Fundamental Conversation / Customer-Control Fixes — regression tests
 *
 * Six confirmed issues from a live customer test (Stewart Smith, October 2026).
 * These tests prove each fix is in place and must never regress.
 *
 * Issues:
 *   1. ONE QUESTION AT A TIME — no bundled questions
 *   2. CUSTOMER INFORMATION RETAINED — location/work type never lost
 *   3. NEVER INVENT INFORMATION — extension ≠ conservatory
 *   4. ADDRESS CAPTURE EXPLICITLY CONFIRMED — always echo back
 *   5. EVERY IMPORTANT INPUT EDITABLE — correction path in response
 *   6. ADDRESS LOOKUP MUST NOT OVERRIDE CUSTOMER INPUT (UI layer)
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */
import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { buildAdviserResponse, applyResponseSideEffects } from '../response-builder';
import { resolve } from '../resolver';

// ─── TEST HELPER ─────────────────────────────────────────────────────────────

function turn(session: ReturnType<typeof createConversation>, input: string) {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session);
  applyResponseSideEffects(session);
  t.adviserText = text;
  return { text, t, resolved };
}

// ─── ISSUE 1: ONE QUESTION AT A TIME ─────────────────────────────────────────
//
// Ask It must ask ONE question at a time.
// A transparency note must be the complete response — not bundled with a question.

describe('Issue 1: one question at a time', () => {
  it('transparency note is the complete response — no question bundled with it', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { text } = turn(session, "I'm having an extension done on the back of a house");

    // The transparency note fires — it must be the only content (no question mark)
    // OR if there is a question mark, it must be part of the note itself, not a
    // separate question appended after it.
    //
    // The transparency note ends with a full stop. A question mark means a
    // separate question was bundled in.
    const questionMarks = (text.match(/\?/g) || []).length;
    expect(questionMarks).toBe(0);
  });

  it('address request is a standalone response — not bundled with an acknowledgement question', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    const { text } = turn(session, 'single storey');

    // Address request fires — must be exactly one question
    const questionMarks = (text.match(/\?/g) || []).length;
    expect(questionMarks).toBe(1);
  });

  it('does not bundle multiple questions in a single response for roofing work', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing repairs in Eltham');
    const { text } = turn(session, 'two storey semi-detached');

    // Must ask at most one question
    const questionMarks = (text.match(/\?/g) || []).length;
    expect(questionMarks).toBeLessThanOrEqual(1);
  });

  it('does not bundle "Could you provide more details" with a primary question', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { text } = turn(session, "I'm having an extension done on the back of a house");

    // Must not contain a secondary request for more details
    expect(text).not.toMatch(/could you provide more details/i);
    expect(text).not.toMatch(/can you tell me more/i);
    expect(text).not.toMatch(/please provide/i);
  });
});

// ─── ISSUE 2: CUSTOMER INFORMATION RETAINED ──────────────────────────────────
//
// Every customer answer must be retained in Project State.
// Location and work type must never be lost between turns.

describe('Issue 2: customer information retained and used', () => {
  it('retains Sidcup from the first message', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Sidcup');
  });

  it('does not ask for location after Sidcup was given', () => {
    const session = createConversation(false, null);
    const { t } = turn(session, 'I need some scaffolding on a job in Sidcup');

    expect(t.result.missingFields).not.toContain('location');
  });

  it('retains Sidcup after the customer gives the work type', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Sidcup');
  });

  it('does not ask for location after the customer gives the work type', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { text, t } = turn(session, "I'm having an extension done on the back of a house");

    expect(t.result.missingFields).not.toContain('location');
    expect(text).not.toMatch(/where is the project/i);
    expect(text).not.toMatch(/whereabouts/i);
    expect(text).not.toMatch(/what area/i);
  });

  it('retains work type after it is given', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");

    expect(session.work).toBe('extension');
  });

  it('retains rear elevation from "back of a house"', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { t } = turn(session, "I'm having an extension done on the back of a house");

    expect(t.result.scope.elevations).toContain('rear');
  });

  it('retains all known facts across three turns', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    const { t } = turn(session, 'single storey');

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Sidcup');
    expect(session.work).toBe('extension');
    expect(t.result.scope.storeys).toBe('single');
  });
});

// ─── ISSUE 3: NEVER INVENT INFORMATION ───────────────────────────────────────
//
// Ask It must NEVER introduce a project detail the customer has not supplied.
// Extension ≠ conservatory.

describe('Issue 3: never invent information', () => {
  it('does not mention conservatory when customer said extension', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { text } = turn(session, "I'm having an extension done on the back of a house");

    expect(text.toLowerCase()).not.toContain('conservatory');
  });

  it('does not add conservatory to features when customer said extension', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { t } = turn(session, "I'm having an extension done on the back of a house");

    expect(t.result.scope.features).not.toContain('conservatory');
  });

  it('uses "the extension" in the transparency note when customer said extension', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { text } = turn(session, "I'm having an extension done on the back of a house");

    // The transparency note should reference the extension, not the conservatory
    expect(text.toLowerCase()).toContain('extension');
  });

  it('uses "the conservatory" in the transparency note when customer said conservatory', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding in Bromley');
    const { text } = turn(session, "I'm having work done at the rear — there's a conservatory across the back");

    expect(text.toLowerCase()).toContain('conservatory');
    expect(text.toLowerCase()).not.toContain('extension');
  });

  it('does not invent storeys when none were given', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { t } = turn(session, "I'm having an extension done on the back of a house");

    expect(t.result.scope.storeys).toBe('unknown');
  });

  it('does not invent building type when none was given', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    const { t } = turn(session, "I'm having an extension done on the back of a house");

    expect(t.result.scope.buildingType).toBe('unknown');
  });
});

// ─── ISSUE 4: ADDRESS CAPTURE EXPLICITLY CONFIRMED ───────────────────────────
//
// When the customer supplies an address, Ask It must echo it back and ask
// for confirmation. It must NOT silently accept and move on.

describe('Issue 4: address capture explicitly confirmed', () => {
  it('echoes the address back when customer types a full address', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    turn(session, 'single storey');
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');

    expect(text).toContain('25 Halfway Street');
  });

  it('asks for confirmation when customer types a full address', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    turn(session, 'single storey');
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');

    expect(text).toMatch(/is that correct|is that right|correct\?/i);
  });

  it('sets addressNeedsConfirmation = true for a full address', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    turn(session, 'single storey');
    turn(session, '25 Halfway Street, Sidcup, DA15 8BX');

    expect(session.addressNeedsConfirmation).toBe(true);
    expect(session.addressConfirmed).toBe(false);
  });

  it('does not silently accept a confident address without confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding in Eltham');
    turn(session, 'roofing repairs');
    const { text } = turn(session, '14 High Street, Eltham, SE9 1BT');

    // Must not move on to the next question — must confirm the address first
    expect(text).toMatch(/is that correct|is that right|correct\?/i);
    expect(text).toContain('14 High Street');
  });

  it('echoes the spec example address exactly', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    turn(session, 'single storey');
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');

    // Spec: "I've got 25 Halfway Street, Sidcup, DA15 8BX. Is that correct?"
    expect(text).toContain('25 Halfway Street');
    expect(text).toContain('Sidcup');
    expect(text).toContain('DA15 8BX');
  });
});

// ─── ISSUE 5: EVERY IMPORTANT INPUT EDITABLE / RECTIFIABLE ───────────────────
//
// The customer must have a clear opportunity to correct information.
// The address confirmation response must include a correction path.

describe('Issue 5: every important input editable / rectifiable', () => {
  it('address confirmation response includes a correction path', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    turn(session, 'single storey');
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');

    // Must tell the customer how to correct it
    expect(text).toMatch(/if not|if that.s not right|just type|correct address|update it/i);
  });

  it('meta-intent "what address do you have" returns the address with edit path', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");
    turn(session, 'single storey');
    // Simulate address confirmed
    session.knownAddress = '25 Halfway Street, Sidcup, DA15 8BX';
    session.addressNeedsConfirmation = false;
    session.addressConfirmed = true;

    const { text } = turn(session, 'what address do you have?');

    expect(text).toContain('25 Halfway Street');
    expect(text).toMatch(/not right|correct|update/i);
  });

  it('customer can correct work type by stating a different one', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding on a job in Sidcup');
    turn(session, "I'm having an extension done on the back of a house");

    // Customer corrects themselves
    const { t } = turn(session, 'actually it is a conservatory not an extension');

    // Work type should still be extension (conservatory is a feature, not a work type)
    // but the conservatory feature should now be present
    expect(t.result.scope.features).toContain('conservatory');
  });
});

// ─── LIVE TEST CASE (spec canonical) ─────────────────────────────────────────
//
// The exact scenario from the spec document.

describe('Live test case: Sidcup extension scenario (spec canonical)', () => {
  it('full scenario: Sidcup → extension → single storey → address confirmation', () => {
    const session = createConversation(false, null);

    // Turn 1
    const { t: t1 } = turn(session, 'I need some scaffolding on a job in Sidcup');
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Sidcup');
    expect(t1.result.missingFields).not.toContain('location');

    // Turn 2
    const { text: r2, t: t2 } = turn(session, "I'm having an extension done on the back of a house");
    expect(session.work).toBe('extension');
    expect(t2.result.scope.features).toContain('extension');
    expect(t2.result.scope.elevations).toContain('rear');
    expect(r2.toLowerCase()).not.toContain('conservatory');
    expect(r2.toLowerCase()).toContain('extension');
    // No question bundled with transparency note
    expect((r2.match(/\?/g) || []).length).toBe(0);

    // Turn 3 — single storey
    const { t: t3 } = turn(session, 'single storey');
    expect(t3.result.scope.storeys).toBe('single');
    expect(session.hasLocation).toBe(true);
    expect(session.work).toBe('extension');

    // Turn 4 — address
    const { text: r4 } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    expect(r4).toContain('25 Halfway Street');
    expect(r4).toContain('Sidcup');
    expect(r4).toContain('DA15 8BX');
    expect(r4).toMatch(/is that correct|is that right/i);
    expect(r4).toMatch(/if not|just type|update/i);
    expect(session.addressNeedsConfirmation).toBe(true);
    expect(session.addressConfirmed).toBe(false);
  });
});
