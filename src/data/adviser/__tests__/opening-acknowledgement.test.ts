/**
 * Opening Conversation Acknowledgement — regression tests
 *
 * Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
 *
 *   "If the customer says 'I need some scaffolding on a project I've got.
 *    I'm in Shooter's Hill.' Ask It must recognise BOTH that they are
 *    looking for scaffolding AND that the project is in Shooter's Hill.
 *    The response should be along the lines of:
 *    'Okay, I've got a scaffolding enquiry for work in Shooter's Hill.
 *     What work are you having done?'"
 *
 * Three root causes fixed:
 *
 *   1. APOSTROPHE NORMALISATION — "Shooter's Hill" (with apostrophe) was not
 *      matched against the term "shooters hill" (without apostrophe) because
 *      the word-boundary regex \bshooters hill\b never appears in the input.
 *      Fix: strip apostrophes from the lowercased input before regex matching.
 *
 *   2. LOCATION ACKNOWLEDGED ON TURN 0 — buildAcknowledgement returned ''
 *      when work was unknown on turn 0, even when session.locationName was set.
 *      The location was captured silently and never spoken.
 *      Fix: when location is known on turn 0 (even with unknown work), build
 *      a brief acknowledgement that names the location.
 *
 *   3. WORK TYPE ACKNOWLEDGED WITH LOCATION — when work is known on turn 0,
 *      the acknowledgement now includes the location name if available.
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

// ─── SPEC CANONICAL EXAMPLE ──────────────────────────────────────────────────

describe("Spec canonical: Shooter's Hill opening", () => {
  it("recognises Shooter's Hill (with apostrophe) as a known location", () => {
    const session = createConversation(false, null);
    turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Shooters Hill');
  });

  it("acknowledges Shooter's Hill in the opening response", () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    expect(text.toLowerCase()).toMatch(/shooter'?s hill|shooters hill/i);
  });

  it('asks exactly one question in the opening response', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    const questionMarks = (text.match(/\?/g) || []).length;
    expect(questionMarks).toBe(1);
  });

  it('asks for the property address as the one question', () => {
    // Spec update (Stewart Smith, Ask It™ — 5 October 2026):
    //   "I need some scaffolding for a project on Shooter's Hill."
    //   → Ask It should ask for the property address next, not work type.
    //   When location is given, address is the next most useful missing fact.
    const session = createConversation(false, null);
    const { text } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    expect(text.toLowerCase()).toMatch(/address|postcode|street/);
  });

  it('matches the spec response pattern exactly', () => {
    // Spec update (Stewart Smith, Ask It™ — 5 October 2026):
    //   When location is given, acknowledge it and ask for the property address.
    const session = createConversation(false, null);
    const { text } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    expect(text).toMatch(/scaffolding enquiry for work in shooter'?s hill/i);
    expect(text.toLowerCase()).toMatch(/address|postcode|street/);
  });
});

// ─── APOSTROPHE NORMALISATION ─────────────────────────────────────────────────

describe('Apostrophe normalisation in place-name matching', () => {
  it("matches Shooter's Hill (apostrophe) to Shooters Hill (no apostrophe)", () => {
    const session = createConversation(false, null);
    turn(session, "I'm in Shooter's Hill");

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Shooters Hill');
  });

  it('matches Shooters Hill (no apostrophe) as before', () => {
    const session = createConversation(false, null);
    turn(session, "I'm in Shooters Hill");

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Shooters Hill');
  });

  it("matches Shooter's Hill in a longer sentence", () => {
    const session = createConversation(false, null);
    // Use the place name only — SE18 is shared with Greenwich and Woolwich
    // so a postcode-only input is genuinely ambiguous.
    turn(session, "I need scaffolding for a job in Shooter's Hill");

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Shooters Hill');
  });

  it("does not re-ask for location after Shooter's Hill is given", () => {
    const session = createConversation(false, null);
    const { t } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    expect(t.result.missingFields).not.toContain('location');
  });
});

// ─── LOCATION ACKNOWLEDGED ON TURN 0 ─────────────────────────────────────────

describe('Location acknowledged on turn 0 (work unknown)', () => {
  it('acknowledges Sidcup when work is unknown', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding in Sidcup');

    expect(text.toLowerCase()).toContain('sidcup');
  });

  it('acknowledges Eltham when work is unknown', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need some scaffolding in Eltham');

    expect(text.toLowerCase()).toContain('eltham');
  });

  it('acknowledges Bromley when work is unknown', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a job in Bromley');

    expect(text.toLowerCase()).toContain('bromley');
  });

  it('asks for the property address after acknowledging location', () => {
    // Spec update (Stewart Smith, Ask It™ — 5 October 2026):
    //   When location is given, address is the next most useful missing fact.
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding in Sidcup');

    expect(text.toLowerCase()).toMatch(/address|postcode|street/);
  });

  it('asks exactly one question when location is known but work is unknown', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding in Sidcup');

    const questionMarks = (text.match(/\?/g) || []).length;
    expect(questionMarks).toBe(1);
  });

  it('does not ask for location again when it was given in the opening', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding in Sidcup');

    expect(text).not.toMatch(/where is the project/i);
    expect(text).not.toMatch(/whereabouts/i);
    expect(text).not.toMatch(/what area/i);
    expect(text).not.toMatch(/which area/i);
  });
});

// ─── WORK TYPE ACKNOWLEDGED WITH LOCATION ────────────────────────────────────

describe('Work type acknowledged with location on turn 0', () => {
  it('includes location in acknowledgement when work and location are both known', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for roofing repairs in Sidcup');

    expect(text.toLowerCase()).toContain('sidcup');
  });

  it('includes location in acknowledgement for extension work', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for an extension in Bromley');

    expect(text.toLowerCase()).toContain('bromley');
  });
});

// ─── FULL SPEC SCENARIO ───────────────────────────────────────────────────────

describe("Full spec scenario: Shooter's Hill → extension", () => {
  it('completes the two-turn spec scenario correctly', () => {
    // Spec update (Stewart Smith, Ask It™ — 5 October 2026):
    //   Turn 1: location given → acknowledge + ask for address (not work type).
    //   Turn 2: extension given → acknowledge extension, no conservatory invented.
    const session = createConversation(false, null);

    // Turn 1 — spec canonical opening
    const { text: r1 } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Shooters Hill');
    expect(r1).toMatch(/shooter'?s hill/i);
    // Address is the next question (not work type)
    expect(r1.toLowerCase()).toMatch(/address|postcode|street/);
    expect((r1.match(/\?/g) || []).length).toBe(1);

    // Turn 2 — extension on the back (given before address is confirmed)
    const { text: r2, t: t2 } = turn(session, "I'm having an extension put on the back of my property.");
    expect(t2.result.work).toBe('extension');
    expect(r2.toLowerCase()).toContain('extension');
    expect(r2.toLowerCase()).not.toContain('conservatory');
    // Must NOT invent access implications
    expect(r2).not.toMatch(/that changes the access/i);
  });

  it('retains location across both turns', () => {
    const session = createConversation(false, null);
    turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");
    turn(session, "I'm having an extension put on the back of my property.");

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Shooters Hill');
  });

  it('does not ask for location on turn 2', () => {
    const session = createConversation(false, null);
    turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");
    const { text: r2, t: t2 } = turn(session, "I'm having an extension put on the back of my property.");

    expect(t2.result.missingFields).not.toContain('location');
    expect(r2).not.toMatch(/where is the project/i);
    expect(r2).not.toMatch(/whereabouts/i);
  });
});

// ─── GENERAL RULE: ACKNOWLEDGE ALL USEFUL INFORMATION ────────────────────────

describe('General rule: acknowledge all useful information immediately', () => {
  it('does not give a generic "tell me about your project" when location is known', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding in Sidcup');

    expect(text).not.toMatch(/tell me (about|more about) your project/i);
    expect(text).not.toMatch(/can you tell me more/i);
    expect(text).not.toMatch(/what can I help you with/i);
  });

  it('does not ignore location when it is given alongside a scaffolding request', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    // Must not be a generic response that ignores the location
    expect(text.toLowerCase()).not.toBe('what type of work are you having done?');
  });

  it('captures location from a combined scaffolding + location sentence', () => {
    const session = createConversation(false, null);
    turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).not.toBeNull();
  });

  it('does not ask multiple questions in the opening response', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need some scaffolding on a project I've got. I'm in Shooter's Hill.");

    const questionMarks = (text.match(/\?/g) || []).length;
    expect(questionMarks).toBeLessThanOrEqual(1);
  });
});
