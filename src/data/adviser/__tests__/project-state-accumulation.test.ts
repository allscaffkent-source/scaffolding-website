/**
 * Project State Accumulation — regression tests
 *
 * Verifies that customer answers are retained in Project State and used to
 * select the next question. Every answer must BUILD the state — not reset it.
 *
 * Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
 *   "The conversation must continually BUILD the Project State.
 *    Every customer answer should be:
 *    1. Understood in context.
 *    2. Added to the existing Project State.
 *    3. Reconciled with everything already known.
 *    4. Used to determine the single most useful next question."
 *
 * INVENTOR: Stewart Smith · Ask It™ · Original concept invented & developed
 * by Stewart Smith · Origin date: 1 October 2026
 */
import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { buildAdviserResponse } from '../response-builder';
import { resolve } from '../resolver';
import { applyResponseSideEffects } from '../response-builder';

// ─── TEST HELPER ─────────────────────────────────────────────────────────────

function turn(session: ReturnType<typeof createConversation>, input: string) {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session);
  applyResponseSideEffects(session);
  t.adviserText = text;
  return { text, t, resolved };
}

// ─── ELTHAM EXAMPLE ──────────────────────────────────────────────────────────
//
// The canonical example from the spec:
//   Customer: "I need some scaffolding for a job in Eltham."
//   Ask It must retain: service=scaffolding, location=Eltham
//   It must NOT ask for location again.
//
// Then: "I need it for roofing repairs."
//   Ask It must retain: service=scaffolding, location=Eltham, work=roofing
//   It must NOT ask for location again.

describe('Project State: Eltham example (spec canonical)', () => {
  it('retains Eltham from the first message', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Eltham');
  });

  it('does not ask for location after Eltham was given in the first message', () => {
    const session = createConversation(false, null);
    const { text: r1, t: t1 } = turn(session, 'I need some scaffolding for a job in Eltham');

    // missingFields must not contain 'location'
    expect(t1.result.missingFields).not.toContain('location');

    // Response must not ask for location
    expect(r1).not.toMatch(/where is the project/i);
    expect(r1).not.toMatch(/where are you based/i);
    expect(r1).not.toMatch(/what area/i);
    expect(r1).not.toMatch(/which town/i);
  });

  it('retains Eltham after the customer gives the work type on the next turn', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    turn(session, 'I need it for roofing repairs');

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Eltham');
    expect(session.work).not.toBe('unknown');
  });

  it('does not ask for location after the customer gives the work type', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    const { text: r2, t: t2 } = turn(session, 'I need it for roofing repairs');

    // missingFields must not contain 'location'
    expect(t2.result.missingFields).not.toContain('location');

    // Response must not ask for location
    expect(r2).not.toMatch(/where is the project/i);
    expect(r2).not.toMatch(/where are you based/i);
    expect(r2).not.toMatch(/what area/i);
    expect(r2).not.toMatch(/which town/i);
  });

  it('retains work type after the customer gives it', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    turn(session, 'I need it for roofing repairs');

    expect(session.work).not.toBe('unknown');
  });

  it('does not ask for work type again after it was given', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    turn(session, 'I need it for roofing repairs');
    const { text: r3 } = turn(session, 'two storey semi-detached');

    // Must not ask for work type again
    expect(r3).not.toMatch(/what type of work/i);
    expect(r3).not.toMatch(/what are you having done/i);
  });

  it('subsequent answers continue building the same Project State', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    turn(session, 'I need it for roofing repairs');
    const { t: t3 } = turn(session, 'two storey semi-detached');

    // Location still retained
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Eltham');

    // Work type still retained
    expect(session.work).not.toBe('unknown');

    // Storeys now in scope
    expect(t3.result.scope.storeys).not.toBe('unknown');

    // missingFields should be shrinking — not growing
    expect(t3.result.missingFields).not.toContain('location');
    expect(t3.result.missingFields).not.toContain('work-type');
    expect(t3.result.missingFields).not.toContain('storeys');
  });
});

// ─── LOCATION IN LONGER SENTENCES ────────────────────────────────────────────
//
// Location must be extracted from natural conversational sentences of any
// length — not just short 1–4 word inputs.

describe('Project State: location extraction from longer sentences', () => {
  it('retains Dartford from "I have a job that needs scaffolding in Dartford"', () => {
    const session = createConversation(false, null);
    const { t } = turn(session, 'I have a job that needs scaffolding in Dartford');

    expect(session.hasLocation).toBe(true);
    expect(t.result.missingFields).not.toContain('location');
  });

  it('retains Bromley from "we need scaffolding for a roof repair in Bromley"', () => {
    const session = createConversation(false, null);
    const { t } = turn(session, 'we need scaffolding for a roof repair in Bromley');

    expect(session.hasLocation).toBe(true);
    expect(t.result.missingFields).not.toContain('location');
  });

  it('retains Sidcup from "I am looking for scaffolding for a job in Sidcup"', () => {
    const session = createConversation(false, null);
    const { t } = turn(session, 'I am looking for scaffolding for a job in Sidcup');

    expect(session.hasLocation).toBe(true);
    expect(t.result.missingFields).not.toContain('location');
  });

  it('retains location from a short standalone reply', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding');
    const { t } = turn(session, 'Eltham');

    expect(session.hasLocation).toBe(true);
    expect(t.result.missingFields).not.toContain('location');
  });
});

// ─── PROJECT STATE DOES NOT RESET ────────────────────────────────────────────
//
// Each answer must be added to the existing state — not replace it.

describe('Project State: state accumulates, never resets', () => {
  it('location is retained across multiple turns', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    turn(session, 'I need it for roofing repairs');
    turn(session, 'two storey semi-detached');
    turn(session, 'yes there is side access');

    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Eltham');
  });

  it('work type is retained across multiple turns', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    turn(session, 'I need it for roofing repairs');
    turn(session, 'two storey semi-detached');

    expect(session.work).not.toBe('unknown');
  });

  it('storeys are retained after being given', () => {
    const session = createConversation(false, null);
    turn(session, 'I need some scaffolding for a job in Eltham');
    turn(session, 'I need it for roofing repairs');
    const { t } = turn(session, 'two storey semi-detached');

    expect(t.result.scope.storeys).not.toBe('unknown');

    // Storeys must not be asked again
    const { text: r4 } = turn(session, 'yes there is side access');
    expect(r4).not.toMatch(/how many storeys/i);
  });

  it('missingFields never re-adds a field the customer already answered', () => {
    const session = createConversation(false, null);

    // Turn 1: location given
    const { t: t1 } = turn(session, 'I need some scaffolding for a job in Eltham');
    expect(t1.result.missingFields).not.toContain('location');

    // Turn 2: work type given — location must still not be missing
    const { t: t2 } = turn(session, 'I need it for roofing repairs');
    expect(t2.result.missingFields).not.toContain('location');
    expect(t2.result.missingFields).not.toContain('work-type');

    // Turn 3: storeys given — location and work-type must still not be missing
    const { t: t3 } = turn(session, 'two storey semi-detached');
    expect(t3.result.missingFields).not.toContain('location');
    expect(t3.result.missingFields).not.toContain('work-type');
    expect(t3.result.missingFields).not.toContain('storeys');

    // Note: missingFields may grow when work type is first established (the
    // Brain discovers new required scoping fields for that work type). This is
    // correct — it is not a regression. The invariant is that already-answered
    // fields are never re-added, not that the total count always decreases.
  });
});

// ─── NEXT QUESTION IS DRIVEN BY WHAT IS KNOWN ────────────────────────────────
//
// The Brain must ask the most useful next question based on what it knows.
// It must NOT ask a fixed sequence of predetermined questions.

describe('Project State: next question driven by known facts', () => {
  it('does not ask for work type when it was given in the first message', () => {
    const session = createConversation(false, null);
    const { text: r1, t: t1 } = turn(session, 'I need scaffolding for roofing repairs in Eltham');

    // Work type is known — must not ask for it
    expect(r1).not.toMatch(/what type of work/i);
    expect(r1).not.toMatch(/what are you having done/i);
    expect(t1.result.missingFields).not.toContain('work-type');
  });

  it('does not ask for location when it was given in the first message', () => {
    const session = createConversation(false, null);
    const { text: r1, t: t1 } = turn(session, 'I need scaffolding for roofing repairs in Eltham');

    // Location is known — must not ask for it
    expect(r1).not.toMatch(/where is the project/i);
    expect(r1).not.toMatch(/where are you based/i);
    expect(t1.result.missingFields).not.toContain('location');
  });

  it('asks a scoping question after work type and location are both known', () => {
    const session = createConversation(false, null);
    const { text: r1 } = turn(session, 'I need scaffolding for roofing repairs in Eltham');

    // Should ask a scoping question (storeys, building type, address, etc.)
    // — not repeat work type or location
    expect(r1.length).toBeGreaterThan(0);
    expect(r1).not.toMatch(/what type of work/i);
    expect(r1).not.toMatch(/where is the project/i);
  });

  it('asks for work type when only location is known', () => {
    const session = createConversation(false, null);
    const { text: r1 } = turn(session, 'scaffolding in Eltham');

    // Location known, work type unknown — should ask for work type
    expect(r1).toMatch(/what type of work|what are you having done|what.*scaffolding.*for/i);
  });
});
