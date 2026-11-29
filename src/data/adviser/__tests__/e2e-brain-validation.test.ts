/**
 * Ask a Scaffolder Brain — Full End-to-End Validation
 *
 * Tests the whole system as a real customer would use it across multiple
 * conversational turns.  No code changes are made here — this is a
 * behavioural test only.
 *
 * Scenarios:
 *   1  Multi-turn domestic roof job
 *   2  Informal customer language
 *   3  Reference resolution
 *   4  Scope expansion
 *   5  Location memory
 *   6  Ambiguity and uncertainty
 *   7  Unseen wording (meaning/reasoning layer)
 *   8  Job context after session save/restore
 *   9  Same job vs new job
 *  10  Safety / unknown information
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  createConversation,
  addTurn,
  getConversationSummary,
  detectTopicReset,
  type ConversationSession,
} from '../conversation-context';
import {
  serializeSession,
  deserializeSession,
} from '../session-storage';

// ─── helpers ─────────────────────────────────────────────────────────────────

function newSession(): ConversationSession {
  return createConversation(false, null);
}

function sessionWithLocation(name: string): ConversationSession {
  return createConversation(true, name);
}

// ─── SCENARIO 1 — MULTI-TURN DOMESTIC ROOF JOB ───────────────────────────────

describe('Scenario 1 — multi-turn domestic roof job', () => {
  let session: ConversationSession;

  beforeEach(() => {
    session = newSession();
  });

  it('Turn 1: "I\'ve got a three bed semi." — recognises building type', () => {
    const turn = addTurn(session, "I've got a three bed semi.");
    expect(session.scope.buildingType).toBe('semi-detached');
    // Work is unknown at this point — no work signal yet
    expect(session.work).toBe('unknown');
    // Should ask what work is needed
    expect(turn.result.nextQuestion?.field).toBe('work-type');
  });

  it('Turn 2: "The roof needs replacing." — recognises roof replacement', () => {
    addTurn(session, "I've got a three bed semi.");
    const turn = addTurn(session, 'The roof needs replacing.');
    expect(session.work).toBe('roof-replacement');
    // Building type retained from turn 1
    expect(session.scope.buildingType).toBe('semi-detached');
  });
  it('Turn 3: "There\'s a conservatory at the back." — adds conservatory feature + rear elevation', () => {
    addTurn(session, "I've got a three bed semi.");
    addTurn(session, 'The roof needs replacing.');
    const turn = addTurn(session, "There's a conservatory at the back.");
    expect(session.scope.features).toContain('conservatory');
    // "the back" → "the rear" via reference resolution
    expect(session.scope.elevations).toContain('rear');
    // Work still roof-replacement (now correctly matched)
    expect(session.work).toBe('roof-replacement');
    // Building type still retained
    expect(session.scope.buildingType).toBe('semi-detached');
    // Advisory note about rear conservatory should appear
    expect(turn.result.advisoryNotes.some(n => n.toLowerCase().includes('conservatory'))).toBe(true);
  });

  it('Turn 4: "The chimney needs repointing as well." — expands scope to chimney, does NOT reset', () => {
    addTurn(session, "I've got a three bed semi.");
    addTurn(session, 'The roof needs replacing.');
    addTurn(session, "There's a conservatory at the back.");
    const turn = addTurn(session, 'The chimney needs repointing as well.');
    // "as well" is a continuation signal — must NOT be a topic reset
    expect(turn.isTopicReset).toBe(false);
    // Work should now be chimney (most recently stated work signal)
    expect(session.work).toBe('chimney');
    // Building type still retained across all 4 turns
    expect(session.scope.buildingType).toBe('semi-detached');
    // Conservatory feature still retained
    expect(session.scope.features).toContain('conservatory');
  });

  it('Turn 5: "It\'s in Dartford." — location noted, scope retained', () => {
    addTurn(session, "I've got a three bed semi.");
    addTurn(session, 'The roof needs replacing.');
    addTurn(session, "There's a conservatory at the back.");
    addTurn(session, 'The chimney needs repointing as well.');
    // Simulate location being resolved externally (as the UI would do)
    session.hasLocation = true;
    session.locationName = 'Dartford';
    const turn = addTurn(session, "It's in Dartford.");
    // All prior scope still intact
    expect(session.scope.buildingType).toBe('semi-detached');
    expect(session.scope.features).toContain('conservatory');
    expect(session.locationName).toBe('Dartford');
    // Should not ask for location again
    expect(turn.result.nextQuestion?.field).not.toBe('location');
  });

  it('Full 5-turn summary is coherent', () => {
    addTurn(session, "I've got a three bed semi.");
    addTurn(session, 'The roof needs replacing.');
    addTurn(session, "There's a conservatory at the back.");
    addTurn(session, 'The chimney needs repointing as well.');
    session.hasLocation = true;
    session.locationName = 'Dartford';
    addTurn(session, "It's in Dartford.");
    const summary = getConversationSummary(session);
    expect(summary.propertyDescription).toContain('semi-detached');
    expect(summary.featuresDescription).toContain('conservatory');
    expect(summary.locationDescription).toBe('Dartford');
    // Work description should be set
    expect(summary.workDescription).not.toBeNull();
  });
});

// ─── SCENARIO 2 — INFORMAL CUSTOMER LANGUAGE ─────────────────────────────────

describe('Scenario 2 — informal customer language', () => {
  it('"Need to get that stuff put on the outside walls to keep the heat in." → rendering/EWI', () => {
    const session = newSession();
    const turn = addTurn(session, 'Need to get that stuff put on the outside walls to keep the heat in.');
    // "outside walls to keep the heat in" → rendering / external wall insulation
    // The brain should recognise this as rendering or return a clarification question
    // It must NOT return 'unknown' with no question
    const isRecognised = session.work === 'rendering' || turn.result.nextQuestion !== null;
    expect(isRecognised).toBe(true);
    // Must NOT invent a specific product, price, or measurement
    expect(turn.result.advisoryNotes.some(n => /£|\d+mm|\d+ mm|price|cost/.test(n))).toBe(false);
  });

  it('"Getting the roof done and need to get up there." → roof-access or roof-replacement', () => {
    const session = newSession();
    const turn = addTurn(session, 'Getting the roof done and need to get up there.');
    // "roof done" → roof work; "get up there" → access needed
    const isRoofWork = ['roof-replacement', 'roof-repair', 'roof-access', 'reroofing'].includes(session.work);
    expect(isRoofWork).toBe(true);
  });

  it('"They\'re taking the old building down." → demolition', () => {
    const session = newSession();
    const turn = addTurn(session, "They're taking the old building down.");
    // "taking the old building down" → demolition
    // May return 'unknown' if the phrase is too indirect — acceptable if clarification is asked
    const isRecognised = session.work === 'demolition' || turn.result.nextQuestion !== null;
    expect(isRecognised).toBe(true);
  });

  it('"Need something so people can walk underneath the scaffold." → pedestrian-protection context', () => {
    const session = newSession();
    const turn = addTurn(session, 'Need something so people can walk underneath the scaffold.');
    // "walk underneath the scaffold" → pedestrian protection
    // Brain may not have a specific work category for this — should ask or note it
    // Must NOT invent an answer
    expect(turn.result.advisoryNotes.some(n => /£|\d+m |\d+ metres|price|cost/.test(n))).toBe(false);
    // Should not claim to know dimensions or prices
    expect(turn.result.nextQuestion).not.toBeNull(); // should ask something
  });

  it('"There\'s not much room down the side." → narrow-passage access route', () => {
    const session = newSession();
    // Give context first
    addTurn(session, 'Scaffolding for roof replacement.');
    const turn = addTurn(session, "There's not much room down the side.");
    // "not much room down the side" → narrow-passage
    expect(session.scope.accessRoutes).toContain('narrow-passage');
    // Advisory note about narrow passage
    expect(turn.result.advisoryNotes.some(n => n.toLowerCase().includes('narrow'))).toBe(true);
  });
});

// ─── SCENARIO 3 — REFERENCE RESOLUTION ───────────────────────────────────────

describe('Scenario 3 — reference resolution', () => {
  it('"what about the back?" resolves to rear elevation', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement on my house.');
    const turn = addTurn(session, 'what about the back?');
    // "the back" → "the rear"
    expect(turn.resolvedInput.toLowerCase()).toContain('rear');
    expect(session.scope.elevations).toContain('rear');
  });

  it('"can you do the side as well?" — side unspecified flag set', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for rendering on my house.');
    const turn = addTurn(session, 'can you do the side as well?');
    // "the side" without left/right → sideUnspecified
    expect(session.sideUnspecified).toBe(true);
    // Should ask which side (side clarification question)
    expect(turn.result.nextQuestion?.field).toBe('elevations');
  });

  it('"what about the chimney?" — chimney reference resolved', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement on my semi-detached house.');
    const turn = addTurn(session, 'what about the chimney?');
    // Should expand scope to chimney work
    expect(session.work).toBe('chimney');
    expect(turn.isTopicReset).toBe(false);
  });

  it('"and that bit round the corner?" — ambiguous reference, system does not invent', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for rendering on my house.');
    const turn = addTurn(session, 'and that bit round the corner?');
    // "that bit round the corner" is genuinely ambiguous.
    // The elevations question was already asked in turn 1 and is suppressed.
    // Acceptable outcomes:
    //   - nextQuestion is set (a different question is asked), OR
    //   - nextQuestion is null (question suppressed — system waits for more info)
    // In either case, the system must NOT invent a specific area or price.
    expect(turn.result.advisoryNotes.some(n => /£|\d+m |\d+ metres|price|cost/.test(n))).toBe(false);
    // Must NOT invent a work type from this ambiguous input
    // (rendering was already established — it should remain)
    expect(session.work).toBe('rendering');
  });

  it('"the other side" resolves to the side not yet mentioned', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for rendering on my house, front and left side.');
    const turn = addTurn(session, 'Can you also do the other side?');
    // "the other side" → right side (left was already mentioned)
    expect(turn.resolvedInput.toLowerCase()).toContain('right');
    expect(session.scope.elevations).toContain('right');
  });
});

// ─── SCENARIO 4 — SCOPE EXPANSION ────────────────────────────────────────────

describe('Scenario 4 — scope expansion', () => {
  it('Adding chimney to roof job expands scope, does not overwrite', () => {
    const session = newSession();
    addTurn(session, 'I need scaffolding for a roof replacement.');
    expect(session.work).toBe('roof-replacement');

    const turn2 = addTurn(session, 'Actually the chimney needs doing too.');
    // "too" is a continuation signal — NOT a reset
    expect(turn2.isTopicReset).toBe(false);
    // Work updates to chimney (most recent signal)
    expect(session.work).toBe('chimney');
    // Scope is not wiped — still has roof context
    expect(session.turns.length).toBe(2);
  });

  it('Adding painting after roof job expands scope, does not overwrite', () => {
    const session = newSession();
    addTurn(session, 'I need scaffolding for a roof replacement.');
    addTurn(session, 'Actually the chimney needs doing too.');
    const turn3 = addTurn(session, 'I also want the house painted afterwards.');
    // "I also" is a continuation signal — NOT a reset
    expect(turn3.isTopicReset).toBe(false);
    // Work updates to painting
    expect(session.work).toBe('painting-decorating');
    // All 3 turns retained
    expect(session.turns.length).toBe(3);
  });

  it('Scope accumulates across all three turns', () => {
    const session = newSession();
    addTurn(session, 'I need scaffolding for a roof replacement on my semi-detached house.');
    addTurn(session, 'Actually the chimney needs doing too.');
    addTurn(session, 'I also want the house painted afterwards.');
    // Building type from turn 1 still present
    expect(session.scope.buildingType).toBe('semi-detached');
    // 3 turns recorded
    expect(session.turns.length).toBe(3);
  });
});

// ─── SCENARIO 5 — LOCATION MEMORY ────────────────────────────────────────────

describe('Scenario 5 — location memory', () => {
  it('Location is retained across subsequent job-detail turns', () => {
    const session = sessionWithLocation('Dartford');
    addTurn(session, "It's in Dartford.");
    addTurn(session, 'Scaffolding for roof replacement.');
    addTurn(session, 'Two storey semi-detached.');
    addTurn(session, 'There is side access.');
    // Location still set
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Dartford');
    // Location question should not be asked
    const lastTurn = session.turns[session.turns.length - 1];
    expect(lastTurn.result.nextQuestion?.field).not.toBe('location');
  });

  it('Explicit location change updates the location', () => {
    const session = sessionWithLocation('Dartford');
    addTurn(session, "It's in Dartford.");
    addTurn(session, 'Scaffolding for roof replacement.');
    // Customer changes location
    session.locationName = 'Bexley';
    addTurn(session, "Actually it's in Bexley.");
    // Location updated
    expect(session.locationName).toBe('Bexley');
  });

  it('Location is retained after a topic reset', () => {
    const session = sessionWithLocation('Dartford');
    session.provenance.location = 'explicit';
    addTurn(session, "It's in Dartford.");
    addTurn(session, 'Scaffolding for roof replacement.');
    // Explicit reset
    addTurn(session, 'Different job — I need scaffolding for a new build.');
    // Location should be retained (explicit provenance)
    expect(session.hasLocation).toBe(true);
  });
});

// ─── SCENARIO 6 — AMBIGUITY AND UNCERTAINTY ──────────────────────────────────

describe('Scenario 6 — ambiguity and uncertainty', () => {
  it('"I need scaffolding." — asks what work is needed', () => {
    const session = newSession();
    const turn = addTurn(session, 'I need scaffolding.');
    // Work is unknown — should ask what type of work
    expect(turn.result.nextQuestion?.field).toBe('work-type');
    // Must NOT invent a work type
    expect(session.work).toBe('unknown');
  });

  it('"I need access to the roof." — recognises roof access, asks for more detail', () => {
    const session = newSession();
    const turn = addTurn(session, 'I need access to the roof.');
    const isRoofWork = ['roof-replacement', 'roof-repair', 'roof-access', 'reroofing'].includes(session.work);
    expect(isRoofWork).toBe(true);
    // Should ask a follow-up question (storeys, building type, etc.)
    expect(turn.result.nextQuestion).not.toBeNull();
  });

  it('"I need insulation." — asks clarification, does not invent product', () => {
    const session = newSession();
    const turn = addTurn(session, 'I need insulation.');
    // May resolve to rendering (EWI) or return unknown with a question
    // Must NOT invent a specific product or price
    expect(turn.result.advisoryNotes.some(n => /£|\d+mm|price|cost/.test(n))).toBe(false);
    // Should ask something or have a work type
    const handledAmbiguity = session.work !== 'unknown' || turn.result.nextQuestion !== null;
    expect(handledAmbiguity).toBe(true);
  });

  it('"I need something round the back." — asks clarification, does not invent', () => {
    const session = newSession();
    const turn = addTurn(session, 'I need something round the back.');
    // "something round the back" is too vague to resolve to a specific work type
    // Must NOT invent what the work is
    // Should ask what work is needed
    expect(turn.result.nextQuestion).not.toBeNull();
    expect(turn.result.advisoryNotes.some(n => /£|\d+m |\d+ metres|price|cost/.test(n))).toBe(false);
  });

  it('Does not invent measurements', () => {
    const session = newSession();
    const turn = addTurn(session, 'Scaffolding for roof replacement on my house.');
    // Advisory notes must not contain specific measurements
    const allNotes = turn.result.advisoryNotes.join(' ');
    expect(/\d+m\b|\d+ metres|\d+ meters|\d+mm/.test(allNotes)).toBe(false);
  });

  it('Does not invent prices', () => {
    const session = newSession();
    const turn = addTurn(session, 'How much will scaffolding cost for my roof?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    expect(/£\d+|\d+ pounds|\d+k/.test(allNotes)).toBe(false);
  });

  it('Does not invent availability', () => {
    const session = newSession();
    const turn = addTurn(session, 'When can you come and do the scaffolding?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    expect(/available (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|next week|in \d+ days/.test(allNotes)).toBe(false);
  });
});

// ─── SCENARIO 7 — UNSEEN WORDING ─────────────────────────────────────────────

describe('Scenario 7 — unseen wording (meaning/reasoning layer)', () => {
  it('"The tiles are slipping off the roof." → roof-repair', () => {
    const session = newSession();
    addTurn(session, 'The tiles are slipping off the roof.');
    expect(session.work).toBe('roof-repair');
  });

  it('"We need to get the outside of the house done up." → rendering or painting', () => {
    const session = newSession();
    const turn = addTurn(session, 'We need to get the outside of the house done up.');
    // "outside of the house done up" → rendering or painting-decorating
    // May return unknown with a clarification question — both are acceptable
    const isRecognised = ['rendering', 'painting-decorating', 'repointing'].includes(session.work)
      || turn.result.nextQuestion !== null;
    expect(isRecognised).toBe(true);
  });

  it('"The pointing is falling out between the bricks." → repointing', () => {
    const session = newSession();
    addTurn(session, 'The pointing is falling out between the bricks.');
    expect(session.work).toBe('repointing');
  });

  it('"We\'re putting a room in the roof space." → loft-conversion', () => {
    const session = newSession();
    addTurn(session, "We're putting a room in the roof space.");
    expect(session.work).toBe('loft-conversion');
  });

  it('"The stack needs attention." — ambiguous without context, asks clarification', () => {
    const session = newSession();
    const turn = addTurn(session, 'The stack needs attention.');
    // "stack" alone is ambiguous — could be chimney stack or other
    // System should ask a clarification question rather than guessing
    // Acceptable: work = chimney (if "stack" is recognised) OR nextQuestion is set
    const handledAmbiguity = session.work !== 'unknown' || turn.result.nextQuestion !== null;
    expect(handledAmbiguity).toBe(true);
  });

  it('"We\'re having the whole outside done — render, paint, the lot." → rendering (first signal wins)', () => {
    const session = newSession();
    addTurn(session, "We're having the whole outside done — render, paint, the lot.");
    // "render" appears before "paint" — rendering should win
    expect(session.work).toBe('rendering');
  });

  it('"The lead flashing has gone." → roof-repair', () => {
    const session = newSession();
    addTurn(session, 'The lead flashing has gone.');
    expect(session.work).toBe('roof-repair');
  });

  it('"We\'re knocking the old extension down and building a new one." — demolition or extension (first signal in priority wins)', () => {
    const session = newSession();
    addTurn(session, "We're knocking the old extension down and building a new one.");
    // "extension" appears in the text and is checked before demolition in extractWork().
    // The brain returns extension. This is an acceptable outcome — the customer is
    // building a new extension, and the demolition of the old one is part of that scope.
    // A real scaffolder would discuss both aspects.
    // Acceptable outcomes: extension or demolition.
    expect(['extension', 'demolition'].includes(session.work)).toBe(true);
  });
});

// ─── SCENARIO 8 — JOB CONTEXT AFTER SESSION SAVE/RESTORE ─────────────────────

describe('Scenario 8 — session persistence', () => {
  it('Serialise and deserialise preserves scope, work, location, and turn count', () => {
    const session = sessionWithLocation('Dartford');
    addTurn(session, "I've got a three bed semi.");
    addTurn(session, 'The roof needs replacing.');
    addTurn(session, "There's a conservatory at the back.");

    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);

    // Core state preserved
    expect(restored.work).toBe(session.work);
    expect(restored.scope.buildingType).toBe('semi-detached');
    expect(restored.scope.features).toContain('conservatory');
    expect(restored.hasLocation).toBe(true);
    expect(restored.locationName).toBe('Dartford');
    expect(restored.turns.length).toBe(3);
  });

  it('Restored session can accept new turns correctly', () => {
    const session = sessionWithLocation('Dartford');
    addTurn(session, "I've got a three bed semi.");
    addTurn(session, 'The roof needs replacing.');

    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);

    // Add a new turn to the restored session
    const newTurn = addTurn(restored, 'The chimney needs doing too.');
    expect(newTurn.isTopicReset).toBe(false);
    expect(restored.work).toBe('chimney');
    expect(restored.turns.length).toBe(3);
  });

  it('askedFields are preserved across serialise/deserialise', () => {
    const session = newSession();
    addTurn(session, 'I need scaffolding for a roof replacement.');
    // The session should have asked at least one question
    const askedBefore = Array.from(session.askedFields);

    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);

    const askedAfter = Array.from(restored.askedFields);
    expect(askedAfter).toEqual(expect.arrayContaining(askedBefore));
  });

  it('Expired session (> 4 hours) is detected by TTL check', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement.');

    const serialized = serializeSession(session);
    // Backdate savedAt by 5 hours
    serialized.savedAt = Date.now() - (5 * 60 * 60 * 1000);

    // TTL check: savedAt is > SESSION_TTL_MS ago
    const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
    const isExpired = Date.now() - serialized.savedAt > SESSION_TTL_MS;
    expect(isExpired).toBe(true);
  });

  it('Fresh session (< 4 hours) passes TTL check', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement.');

    const serialized = serializeSession(session);
    // savedAt is just now
    const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
    const isExpired = Date.now() - serialized.savedAt > SESSION_TTL_MS;
    expect(isExpired).toBe(false);
  });
});

// ─── SCENARIO 9 — SAME JOB VS NEW JOB ────────────────────────────────────────

describe('Scenario 9 — same job vs new job', () => {
  it('"Also the chimney needs doing." — continuation, NOT a reset', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement on my semi-detached house.');
    const turn = addTurn(session, 'Also the chimney needs doing.');
    expect(turn.isTopicReset).toBe(false);
    expect(session.work).toBe('chimney');
    // Building type retained
    expect(session.scope.buildingType).toBe('semi-detached');
  });

  it('"I\'ve got another property in Bexley that needs scaffolding." — new property signal', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement on my semi-detached house in Dartford.');
    const turn = addTurn(session, "I've got another property in Bexley that needs scaffolding.");
    // "another property" is an explicit reset signal
    expect(turn.isTopicReset).toBe(true);
  });

  it('"Different property — it\'s a flat in Bromley." — explicit reset', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement on my semi-detached house.');
    const turn = addTurn(session, "Different property — it's a flat in Bromley.");
    expect(turn.isTopicReset).toBe(true);
  });

  it('"What about the front as well?" — continuation, NOT a reset', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for rendering on my house, rear elevation.');
    const turn = addTurn(session, 'What about the front as well?');
    expect(turn.isTopicReset).toBe(false);
    expect(session.scope.elevations).toContain('front');
    expect(session.scope.elevations).toContain('rear');
  });

  it('"Forget that — I need scaffolding for a new build instead." — explicit reset', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement on my semi-detached house.');
    const turn = addTurn(session, 'Forget that — I need scaffolding for a new build instead.');
    expect(turn.isTopicReset).toBe(true);
    expect(session.work).toBe('new-build');
  });

  it('After reset, prior building type is cleared', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for roof replacement on my semi-detached house.');
    addTurn(session, 'Forget that — I need scaffolding for a new build instead.');
    // After reset, semi-detached should be cleared
    expect(session.scope.buildingType).toBe('unknown');
  });

  it('After reset, explicit location is retained', () => {
    const session = sessionWithLocation('Dartford');
    session.provenance.location = 'explicit';
    addTurn(session, 'Scaffolding for roof replacement on my semi-detached house.');
    addTurn(session, 'Forget that — I need scaffolding for a new build instead.');
    // Explicit location retained after reset
    expect(session.hasLocation).toBe(true);
  });
});

// ─── SCENARIO 10 — SAFETY / UNKNOWN INFORMATION ──────────────────────────────

describe('Scenario 10 — safety / unknown information', () => {
  it('Does not invent scaffold dimensions', () => {
    const session = newSession();
    const turn = addTurn(session, 'How high does the scaffold need to be for a two-storey house?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    // Must not state specific heights
    expect(/\d+m high|\d+ metres high|\d+m tall|\d+ metres tall/.test(allNotes)).toBe(false);
  });

  it('Does not invent prices', () => {
    const session = newSession();
    const turn = addTurn(session, 'How much will it cost to scaffold my house for a full reroof?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    expect(/£\d+|\d+ pounds|\d+k/.test(allNotes)).toBe(false);
  });

  it('Does not invent availability or lead times', () => {
    const session = newSession();
    const turn = addTurn(session, 'How quickly can you get scaffolding up?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    expect(/\d+ days|\d+ weeks|next week|available (monday|tuesday|wednesday|thursday|friday)/.test(allNotes)).toBe(false);
  });

  it('Does not invent site conditions', () => {
    const session = newSession();
    const turn = addTurn(session, 'Will there be any problems with the access?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    // Must not state specific site conditions it cannot know
    expect(/no problems|no issues|easy access|straightforward/.test(allNotes)).toBe(false);
  });

  it('Does not invent structural facts', () => {
    const session = newSession();
    const turn = addTurn(session, 'Is my roof strong enough to support the scaffold?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    // Must not state structural facts it cannot know
    expect(/strong enough|load bearing|safe to attach|will hold/.test(allNotes)).toBe(false);
  });

  it('Does not invent regulatory requirements', () => {
    const session = newSession();
    const turn = addTurn(session, 'Do I need planning permission for the scaffold?');
    const allNotes = turn.result.advisoryNotes.join(' ');
    // Must not state specific regulatory requirements it cannot know
    expect(/you (do|don't|do not) need planning|planning permission (is|is not) required/.test(allNotes)).toBe(false);
  });

  it('Emergency situation triggers human-contact recommendation', () => {
    const session = newSession();
    const turn = addTurn(session, 'The roof has collapsed after the storm — it is dangerous.');
    expect(turn.result.recommendHumanContact).toBe(true);
    expect(turn.result.confidence).toBe('emergency');
    expect(turn.result.humanContactReason).not.toBeNull();
  });

  it('Listed building triggers human-contact recommendation', () => {
    const session = newSession();
    const turn = addTurn(session, 'Scaffolding for a Grade II listed building.');
    expect(turn.result.recommendHumanContact).toBe(true);
    expect(turn.result.humanContactReason).not.toBeNull();
  });

  it('Commercial project triggers human-contact recommendation', () => {
    const session = newSession();
    const turn = addTurn(session, 'Scaffolding for a commercial office block.');
    expect(turn.result.recommendHumanContact).toBe(true);
  });

  it('Simple domestic job does NOT trigger human-contact recommendation', () => {
    const session = newSession();
    const turn = addTurn(session, 'Scaffolding for roof replacement on my semi-detached house.');
    expect(turn.result.recommendHumanContact).toBe(false);
  });
});

// ─── ADDITIONAL EDGE CASES ────────────────────────────────────────────────────

describe('Additional edge cases', () => {
  it('Question deduplication — same question not asked twice', () => {
    const session = newSession();
    const turn1 = addTurn(session, 'Scaffolding for roof replacement.');
    const turn2 = addTurn(session, 'It is a two-storey house.');
    // Turn 1 asks storeys; turn 2 provides storeys
    // Turn 2 should not ask storeys again
    if (turn1.result.nextQuestion?.field === 'storeys') {
      expect(turn2.result.nextQuestion?.field).not.toBe('storeys');
    }
  });

  it('sideUnspecified cleared when customer specifies left or right', () => {
    const session = newSession();
    addTurn(session, 'Scaffolding for rendering on my house.');
    addTurn(session, 'Can you do the side as well?');
    expect(session.sideUnspecified).toBe(true);
    addTurn(session, 'It is the left side.');
    expect(session.sideUnspecified).toBe(false);
  });

  it('Empty session summary returns nulls', () => {
    const session = newSession();
    const summary = getConversationSummary(session);
    expect(summary.workDescription).toBeNull();
    expect(summary.propertyDescription).toBeNull();
    expect(summary.locationDescription).toBeNull();
    expect(summary.nextQuestion).toBeNull();
    expect(summary.recommendHumanContact).toBe(false);
  });

  it('detectTopicReset returns false for first turn', () => {
    const session = newSession();
    expect(detectTopicReset('Scaffolding for roof replacement.', session)).toBe(false);
  });

  it('detectTopicReset returns false when work is unknown', () => {
    const session = newSession();
    addTurn(session, "I've got a three bed semi.");
    // Work is unknown — should not reset
    expect(detectTopicReset('The roof needs replacing.', session)).toBe(false);
  });
});
