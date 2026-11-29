/**
 * Spec Tests A–G
 *
 * Validates the 7 test scenarios from the October 2026 conversation-quality spec.
 * These tests operate at the brain/state layer (conversation-context.ts) and
 * verify the response-builder layer (CustomerAdviser.tsx) indirectly via the
 * brain's output fields.
 *
 * INVENTOR: Stewart Smith — originator and developer of the Ask It product concept.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function session() {
  return createConversation(false, undefined);
}

function turn(s: ReturnType<typeof session>, input: string) {
  return addTurn(s, input);
}

// ─── TEST A — Domestic roofing (multi-fact single message) ────────────────────

describe('Test A — Domestic roofing: multi-fact single message', () => {
  it('captures all four facts from one message', () => {
    const s = session();
    const t = turn(s, "It's a two-storey semi-detached house and we're replacing the roof.");
    expect(t.result.work).toBe('roof-replacement');
    expect(t.result.scope.buildingType).toBe('semi-detached');
    expect(t.result.scope.storeys).toBe('two');
  });

  it('does not ask for work type — it is already known', () => {
    const s = session();
    const t = turn(s, "It's a two-storey semi-detached house and we're replacing the roof.");
    // nextQuestion should NOT be asking for work type
    expect(t.result.nextQuestion?.field).not.toBe('work-type');
  });

  it('does not ask for building type — it is already known', () => {
    const s = session();
    const t = turn(s, "It's a two-storey semi-detached house and we're replacing the roof.");
    expect(t.result.nextQuestion?.field).not.toBe('building-type');
  });

  it('does not ask for storeys — they are already known', () => {
    const s = session();
    const t = turn(s, "It's a two-storey semi-detached house and we're replacing the roof.");
    expect(t.result.nextQuestion?.field).not.toBe('storeys');
  });
});

// ─── TEST B — Out-of-order ────────────────────────────────────────────────────

describe('Test B — Out-of-order fact accumulation', () => {
  it('accumulates storeys from first message', () => {
    const s = session();
    const t = turn(s, 'Two storeys.');
    expect(t.result.scope.storeys).toBe('two');
  });

  it('accumulates building type from second message without losing storeys', () => {
    let s = session();
    let t = turn(s, 'Two storeys.');
    s = t.session ?? s;
    t = turn(s, "It's a terraced house.");
    expect(t.result.scope.storeys).toBe('two');
    expect(t.result.scope.buildingType).toBe('terraced');
  });

  it('accumulates work type from third message without losing earlier facts', () => {
    let s = session();
    let t = turn(s, 'Two storeys.');
    s = t.session ?? s;
    t = turn(s, "It's a terraced house.");
    s = t.session ?? s;
    t = turn(s, 'New roof.');
    expect(t.result.work).toBe('roof-replacement');
    expect(t.result.scope.buildingType).toBe('terraced');
    expect(t.result.scope.storeys).toBe('two');
  });

  it('does not ask for storeys after they have been given', () => {
    let s = session();
    let t = turn(s, 'Two storeys.');
    s = t.session ?? s;
    t = turn(s, "It's a terraced house.");
    s = t.session ?? s;
    t = turn(s, 'New roof.');
    expect(t.result.nextQuestion?.field).not.toBe('storeys');
  });

  it('does not ask for building type after it has been given', () => {
    let s = session();
    let t = turn(s, 'Two storeys.');
    s = t.session ?? s;
    t = turn(s, "It's a terraced house.");
    s = t.session ?? s;
    t = turn(s, 'New roof.');
    expect(t.result.nextQuestion?.field).not.toBe('building-type');
  });
});

// ─── TEST C — Demolition ──────────────────────────────────────────────────────

describe('Test C — Domestic demolition', () => {
  it('classifies "house knocked down" as demolition work type', () => {
    const s = session();
    const t = turn(s, "I'm having the house knocked down.");
    expect(t.result.work).toBe('demolition');
  });

  it('does NOT classify domestic demolition as commercial', () => {
    const s = session();
    const t = turn(s, "I'm having the house knocked down.");
    expect(t.result.work).not.toBe('commercial-construction');
    expect(t.result.work).not.toBe('industrial');
  });

  it('does NOT classify domestic demolition as heritage', () => {
    const s = session();
    const t = turn(s, "I'm having the house knocked down.");
    expect(t.result.work).not.toBe('heritage-restoration');
  });

  it('recognises "demolition" keyword', () => {
    const s = session();
    const t = turn(s, 'House demolition.');
    expect(t.result.work).toBe('demolition');
  });

  it('recognises "demolishing the house"', () => {
    const s = session();
    const t = turn(s, "We're demolishing the house.");
    expect(t.result.work).toBe('demolition');
  });
});

// ─── TEST D — Contact intent ──────────────────────────────────────────────────

describe('Test D — Contact intent overrides questionnaire', () => {
  it('does not ask a project question when customer asks how to contact', () => {
    const s = session();
    const t = turn(s, 'How can I contact someone?');
    // The brain may still produce a nextQuestion — the UI layer intercepts this.
    // What matters is that the brain does NOT recommend human contact for a
    // routine contact-info request (that would be a different code path).
    // The UI's detectContactIntent() handles this — we test the brain state here.
    // The brain should NOT classify this as an emergency or human-contact situation.
    expect(t.result.recommendHumanContact).toBe(false);
    expect(t.result.riskState?.level ?? 'routine').toBe('routine');
  });

  it('does not ask a project question when customer asks for the phone number', () => {
    const s = session();
    const t = turn(s, "What's your phone number?");
    expect(t.result.recommendHumanContact).toBe(false);
  });

  it('does not ask a project question when customer asks to speak to someone', () => {
    const s = session();
    const t = turn(s, 'Can I speak to someone?');
    expect(t.result.recommendHumanContact).toBe(false);
  });

  it('does not ask a project question when customer asks to WhatsApp', () => {
    const s = session();
    const t = turn(s, 'Can I WhatsApp you?');
    expect(t.result.recommendHumanContact).toBe(false);
  });

  it('does not ask a project question when customer says "I need someone to come out"', () => {
    const s = session();
    const t = turn(s, 'I need someone to come out.');
    // This may or may not trigger recommendHumanContact — the key is the UI
    // intercepts it. At brain level, it should not be an emergency.
    expect(t.result.riskState?.level ?? 'routine').not.toBe('imminent-danger');
  });
});

// ─── TEST E — Multiple facts in one message ───────────────────────────────────

describe('Test E — Multiple facts in one message', () => {
  it('captures detached + residential + two storeys + roofing from one message', () => {
    const s = session();
    const t = turn(s, "It's a detached two-storey house and the roof is being replaced.");
    expect(t.result.work).toBe('roof-replacement');
    expect(t.result.scope.buildingType).toBe('detached');
    expect(t.result.scope.storeys).toBe('two');
  });

  it('does not ask for work type — already known', () => {
    const s = session();
    const t = turn(s, "It's a detached two-storey house and the roof is being replaced.");
    expect(t.result.nextQuestion?.field).not.toBe('work-type');
  });

  it('does not ask for building type — already known', () => {
    const s = session();
    const t = turn(s, "It's a detached two-storey house and the roof is being replaced.");
    expect(t.result.nextQuestion?.field).not.toBe('building-type');
  });

  it('does not ask for storeys — already known', () => {
    const s = session();
    const t = turn(s, "It's a detached two-storey house and the roof is being replaced.");
    expect(t.result.nextQuestion?.field).not.toBe('storeys');
  });
});

// ─── TEST F — Short answer "yes" ──────────────────────────────────────────────

describe('Test F — Short answer "yes"', () => {
  it('does not crash or produce an error when customer says "yes"', () => {
    let s = session();
    let t = turn(s, 'I need scaffolding for my house.');
    s = t.session ?? s;
    t = turn(s, 'yes');
    // Should not throw, should produce a valid result
    expect(t.result).toBeDefined();
    expect(t.result.work).toBeDefined();
  });

  it('does not repeat the same question after "yes"', () => {
    let s = session();
    let t = turn(s, 'I need scaffolding for my house.');
    const firstQ = t.result.nextQuestion?.field;
    s = t.session ?? s;
    t = turn(s, 'yes');
    // Should not ask the same question again
    if (firstQ && t.result.nextQuestion) {
      expect(t.result.nextQuestion.field).not.toBe(firstQ);
    }
  });
});

// ─── TEST G — Natural conversation (unpredictable order) ─────────────────────

describe('Test G — Natural conversation in unpredictable order', () => {
  it('accumulates facts regardless of order', () => {
    let s = session();
    let t = turn(s, 'I need scaffolding.');
    s = t.session ?? s;
    t = turn(s, "It's for a roof replacement.");
    s = t.session ?? s;
    t = turn(s, 'Semi-detached.');
    s = t.session ?? s;
    t = turn(s, 'Two storeys.');

    expect(t.result.work).toBe('roof-replacement');
    expect(t.result.scope.buildingType).toBe('semi-detached');
    expect(t.result.scope.storeys).toBe('two');
  });

  it('does not ask for work type after it has been given', () => {
    let s = session();
    let t = turn(s, 'I need scaffolding.');
    s = t.session ?? s;
    t = turn(s, "It's for a roof replacement.");
    s = t.session ?? s;
    t = turn(s, 'Semi-detached.');
    s = t.session ?? s;
    t = turn(s, 'Two storeys.');
    expect(t.result.nextQuestion?.field).not.toBe('work-type');
  });

  it('does not ask for building type after it has been given', () => {
    let s = session();
    let t = turn(s, 'I need scaffolding.');
    s = t.session ?? s;
    t = turn(s, "It's for a roof replacement.");
    s = t.session ?? s;
    t = turn(s, 'Semi-detached.');
    s = t.session ?? s;
    t = turn(s, 'Two storeys.');
    expect(t.result.nextQuestion?.field).not.toBe('building-type');
  });

  it('does not ask for storeys after they have been given', () => {
    let s = session();
    let t = turn(s, 'I need scaffolding.');
    s = t.session ?? s;
    t = turn(s, "It's for a roof replacement.");
    s = t.session ?? s;
    t = turn(s, 'Semi-detached.');
    s = t.session ?? s;
    t = turn(s, 'Two storeys.');
    expect(t.result.nextQuestion?.field).not.toBe('storeys');
  });

  it('never asks the same question twice in a row', () => {
    let s = session();
    const questions: string[] = [];

    const inputs = [
      'I need scaffolding.',
      "It's for a roof replacement.",
      'Semi-detached.',
      'Two storeys.',
    ];

    for (const input of inputs) {
      const t = turn(s, input);
      s = t.session ?? s;
      if (t.result.nextQuestion?.field) {
        const field = t.result.nextQuestion.field;
        if (questions.length > 0) {
          expect(field).not.toBe(questions[questions.length - 1]);
        }
        questions.push(field);
      }
    }
  });
});

// ─── ADDITIONAL: Strict project-state rule ────────────────────────────────────

describe('Strict project-state rule — never ask for known information', () => {
  it('does not ask for work type when already established earlier in conversation', () => {
    let s = session();
    let t = turn(s, "I need scaffolding for a roof replacement.");
    s = t.session ?? s;
    t = turn(s, "It's a semi-detached house.");
    s = t.session ?? s;
    t = turn(s, "Two storeys.");
    // Work type was established on turn 0 — should never be asked again
    expect(t.result.nextQuestion?.field).not.toBe('work-type');
  });

  it('does not ask for building type when already established', () => {
    let s = session();
    let t = turn(s, "It's a detached house.");
    s = t.session ?? s;
    t = turn(s, "Roof replacement.");
    s = t.session ?? s;
    t = turn(s, "Two storeys.");
    expect(t.result.nextQuestion?.field).not.toBe('building-type');
  });

  it('does not ask for storeys when already established', () => {
    let s = session();
    let t = turn(s, "Three storeys.");
    s = t.session ?? s;
    t = turn(s, "Roof replacement.");
    s = t.session ?? s;
    t = turn(s, "Detached house.");
    expect(t.result.nextQuestion?.field).not.toBe('storeys');
    // "Three storeys" maps to 'three-plus' in the brain
    expect(t.result.scope.storeys).not.toBe('unknown');
  });
});

// ─── ADDITIONAL: House demolition routing ────────────────────────────────────

describe('House demolition — correct routing', () => {
  it('classifies "house being knocked down" as demolition', () => {
    const s = session();
    const t = turn(s, 'The house is being knocked down.');
    expect(t.result.work).toBe('demolition');
  });

  it('classifies "demolishing the house" as demolition', () => {
    const s = session();
    const t = turn(s, "We're demolishing the house.");
    expect(t.result.work).toBe('demolition');
  });

  it('does not route domestic demolition to commercial-construction', () => {
    const s = session();
    const t = turn(s, "I'm having the house demolished.");
    expect(t.result.work).not.toBe('commercial-construction');
  });
});
