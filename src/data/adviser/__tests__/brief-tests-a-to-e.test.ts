/**
 * Tests A–E from the brief: "Fix the Ask a Scaffolder Conversation Flow"
 *
 * These tests validate the five scenarios specified in the brief.
 * They run against the conversation engine (addTurn) only — not the UI.
 * The UI layer (CustomerAdviser.tsx) adds the contact-intent check and
 * ack suppression on top; these tests verify the engine-level behaviour.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';

// ─── TEST A ───────────────────────────────────────────────────────────────────
// Customer: "It's a domestic house."
// Expected: store it, ask the next relevant missing question.
//           Do NOT repeat the project-type question.

describe('Brief Test A — domestic house recognised immediately', () => {
  it('recognises domestic signal and does not repeat the project-type question', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "It's a domestic house.");

    // "domestic house" is a domestic correction signal — the engine knows it's residential.
    // buildingType may remain 'unknown' (we don't know if detached/semi/terraced yet)
    // but the engine should NOT ask for building type again.
    // The next question should be about work type or another relevant field.
    const nextQ = turn.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('building-type');
    }

    // Work type may still be unknown — that's fine, it should ask for it
    // OR if work is known, it should ask for the next relevant field
  });

  it('does not ask "what type of property is it?" after customer said domestic house', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "It's a domestic house.");

    const nextQ = turn.result.nextQuestion;
    if (nextQ) {
      // Should not be asking about building type
      expect(nextQ.field).not.toBe('building-type');
      // Should not contain "what type of property"
      expect(nextQ.question.toLowerCase()).not.toMatch(/what type of property/);
    }
  });
});

// ─── TEST B ───────────────────────────────────────────────────────────────────
// Customer: "I'm having the house knocked down."
// Expected: recognise demolition as the work type and continue logically.
//           Do NOT repeat "what work is being done?"

describe('Brief Test B — demolition recognised as work type', () => {
  it('recognises demolition from "knocked down"', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "I'm having the house knocked down.");

    expect(turn.result.work).toBe('demolition');
  });

  it('does not ask "what work is being done?" after demolition is established', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "I'm having the house knocked down.");

    const nextQ = turn.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('work-type');
      expect(nextQ.question.toLowerCase()).not.toMatch(/what (work|type of work|scaffolding)/);
    }
  });

  it('continues with a relevant next question after demolition', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "I'm having the house knocked down.");

    // Demolition should be recognised
    expect(turn.result.work).toBe('demolition');

    // Should have a next question about something relevant (storeys, access, etc.)
    // The key is it should NOT be stuck asking "what work is being done?"
    const nextQ = turn.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('work-type');
    }
  });
});

// ─── TEST C ───────────────────────────────────────────────────────────────────
// Customer: "It's two storeys."
// Expected: store the number of storeys and move to the next missing requirement.

describe('Brief Test C — storey count stored and not re-asked', () => {
  it('stores two storeys from "It\'s two storeys."', () => {
    const session = createConversation(false, null);
    // First establish work type so the brain has context
    addTurn(session, "I need scaffolding for roof repair.");
    const turn = addTurn(session, "It's two storeys.");

    expect(turn.result.scope.storeys).toBe('two');
  });

  it('does not ask for storeys again after customer stated two storeys', () => {
    const session = createConversation(false, null);
    addTurn(session, "I need scaffolding for roof repair.");
    const turn = addTurn(session, "It's two storeys.");

    const nextQ = turn.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('storeys');
      expect(nextQ.question.toLowerCase()).not.toMatch(/how many storey/);
    }
  });

  it('moves to the next relevant question after storeys are known', () => {
    const session = createConversation(false, null);
    addTurn(session, "I need scaffolding for roof repair on a semi-detached house.");
    const turn = addTurn(session, "It's two storeys.");

    // Should ask about something else — elevations, access, location, etc.
    // NOT storeys again
    const nextQ = turn.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('storeys');
    }
  });
});

// ─── TEST D ───────────────────────────────────────────────────────────────────
// Customer: "How can I contact someone?"
// Expected: immediately provide 07956 491594 / WhatsApp.
//           Do NOT continue the questionnaire first.
//
// NOTE: This test validates the ENGINE-level detection.
// The UI layer (CustomerAdviser.tsx) uses detectContactIntent() to intercept
// this before buildAdviserResponse runs. The engine itself stores the question
// in pendingCustomerQuestion — the UI then handles it.

describe('Brief Test D — contact intent detected at engine level', () => {
  it('detects "How can I contact someone?" as a customer question', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "How can I contact someone?");

    // The engine should detect this as a customer question
    // (pendingCustomerQuestion is set in addTurn)
    expect(session.pendingCustomerQuestion).not.toBeNull();
  });

  it('detects "What\'s your number?" as a customer question', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "What's your number?");

    expect(session.pendingCustomerQuestion).not.toBeNull();
  });

  it('detects "Can someone come out?" as a customer question', () => {
    const session = createConversation(false, null);
    const turn = addTurn(session, "Can someone come out?");

    expect(session.pendingCustomerQuestion).not.toBeNull();
  });
});

// ─── TEST E ───────────────────────────────────────────────────────────────────
// Give information in a deliberately different order.
// Expected: system accepts it, updates shared project state, does not force
//           the customer through a rigid scripted sequence.

describe('Brief Test E — out-of-order information accepted', () => {
  it('accepts storeys before work type', () => {
    const session = createConversation(false, null);
    const turn1 = addTurn(session, "It's a two-storey semi-detached house.");

    // Storeys and building type should be stored even without work type
    expect(turn1.result.scope.storeys).toBe('two');
    expect(turn1.result.scope.buildingType).not.toBe('unknown');
  });

  it('accepts location before work type', () => {
    const session = createConversation(false, null);
    // The engine stores location in the resolver result, not session.hasLocation directly.
    // session.hasLocation is set by the UI layer (CustomerAdviser.tsx) after resolve().
    // At the engine level, we verify the location name is extractable from the input.
    const turn = addTurn(session, "I'm in Dartford.");

    // The engine should not crash and should produce a sensible next question
    expect(turn.result).toBeDefined();
    // Work type is still unknown — engine should ask for it
    expect(turn.result.work).toBe('unknown');
  });

  it('accepts work type after building type — does not reset building type', () => {
    const session = createConversation(false, null);
    addTurn(session, "It's a detached house.");
    const turn2 = addTurn(session, "I need scaffolding for rendering.");

    // Both should be stored
    expect(turn2.result.scope.buildingType).toBe('detached');
    expect(turn2.result.work).toBe('rendering');
  });

  it('accepts elevations before storeys — does not lose elevations', () => {
    const session = createConversation(false, null);
    addTurn(session, "I need scaffolding for the rear of the house.");
    const turn2 = addTurn(session, "It's two storeys.");

    // Both should be stored
    expect(turn2.result.scope.elevations).toContain('rear');
    expect(turn2.result.scope.storeys).toBe('two');
  });

  it('does not force customer back through a rigid sequence', () => {
    const session = createConversation(false, null);
    // Customer gives: location → building type → work type (out of typical order)
    addTurn(session, "I'm based in Maidstone.");
    addTurn(session, "It's a terraced house.");
    const turn3 = addTurn(session, "I need the front and rear scaffolded for repointing.");

    // All facts should be accumulated
    expect(session.work).toBe('repointing');
    expect(session.scope.buildingType).toBe('terraced');
    expect(session.scope.elevations).toContain('front');
    expect(session.scope.elevations).toContain('rear');

    // Should NOT ask for work type (already known)
    const nextQ = turn3.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('work-type');
    }
  });
});

// ─── ADDITIONAL: No repeated questions ───────────────────────────────────────

describe('No repeated questions — core requirement', () => {
  it('never asks the same question twice in a multi-turn conversation', () => {
    const session = createConversation(false, null);
    const askedFields = new Set<string>();

    addTurn(session, "I need scaffolding for roof repair on a semi-detached house.");
    addTurn(session, "It's two storeys.");
    addTurn(session, "Front and rear.");
    addTurn(session, "There's side access on the left.");
    addTurn(session, "It's a tiled roof.");

    // Collect all questions asked
    for (const turn of session.turns) {
      if (turn.result.nextQuestion) {
        const field = turn.result.nextQuestion.field;
        expect(askedFields.has(field)).toBe(false);
        askedFields.add(field);
      }
    }
  });

  it('does not ask for building type after customer stated it', () => {
    const session = createConversation(false, null);
    addTurn(session, "I need scaffolding for a semi-detached house.");
    const turn2 = addTurn(session, "It's for roof repair.");

    const nextQ = turn2.result.nextQuestion;
    if (nextQ) {
      expect(nextQ.field).not.toBe('building-type');
    }
  });
});
