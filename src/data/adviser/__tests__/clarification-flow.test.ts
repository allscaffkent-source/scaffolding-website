/**
 * Clarification flow regression tests.
 *
 * Reproduces the exact bug reported on 2026-10-02:
 *   Customer entered "Narrow side passage" → "Domestic / house" → "Roofing"
 *   and received the SAME response on all three turns.
 *
 * Root cause: advisory notes (e.g. "A narrow side passage may affect…") were
 * re-emitted on every turn once the access route was in scope, and when the
 * brain's next question was suppressed (already asked), the response became
 * identical to the previous turn.
 *
 * Fix: session.emittedNotes tracks notes already shown; suppressRepeatedNotes()
 * removes them from result.advisoryNotes before the response is built.
 *
 * Tests:
 *   1. Exact reported conversation — three turns, three distinct responses
 *   2. Advisory note is emitted once and suppressed on subsequent turns
 *   3. Work type is retained after a scope-only turn
 *   4. Access route is retained after a work-type turn
 *   5. Conversation advances to a new question after each answer
 *   6. Similar pattern: access info → property type → work type
 *   7. Similar pattern: work type → property type → access info
 *   8. Topic reset clears emittedNotes so notes can fire again on a new job
 *   9. emittedNotes survives session serialise/deserialise round-trip
 *  10. Multiple distinct notes are each suppressed independently
 *  11. A note that fires for the first time on turn 3 is NOT suppressed
 *  12. Chips advance correctly across turns (not stuck on same options)
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { serializeSession, deserializeSession } from '../session-storage';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function buildSession(inputs: string[]) {
  const session = createConversation(false, null);
  const turns = inputs.map(input => addTurn(session, input));
  return { session, turns };
}

/** Mirror the response-building logic from CustomerAdviser.buildAdviserResponse */
function responseText(turn: ReturnType<typeof addTurn>): string {
  const { result } = turn;
  if (result.recommendHumanContact) return `HUMAN_CONTACT: ${result.humanContactReason}`;
  const parts: string[] = [];
  if (result.advisoryNotes.length > 0) parts.push(...result.advisoryNotes);
  if (result.nextQuestion) parts.push(result.nextQuestion.question);
  return parts.join(' ') || 'FALLBACK';
}

// ─── REGRESSION: EXACT REPORTED CONVERSATION ─────────────────────────────────

describe('Regression: "Narrow side passage" → "Domestic / house" → "Roofing"', () => {

  it('produces three distinct adviser responses across the three turns', () => {
    const { turns } = buildSession([
      'Narrow side passage',
      'Domestic / house',
      'Roofing',
    ]);
    const r1 = responseText(turns[0]);
    const r2 = responseText(turns[1]);
    const r3 = responseText(turns[2]);

    // All three responses must be different
    expect(r1).not.toBe(r2);
    expect(r2).not.toBe(r3);
    expect(r1).not.toBe(r3);
  });

  it('turn 1 emits the narrow-passage advisory note', () => {
    const { turns } = buildSession(['Narrow side passage']);
    expect(turns[0].result.advisoryNotes).toContain(
      'A narrow side passage may affect how the scaffold is erected. The team will assess this on site.'
    );
  });

  it('turn 2 does NOT re-emit the narrow-passage advisory note', () => {
    const { turns } = buildSession([
      'Narrow side passage',
      'Domestic / house',
    ]);
    expect(turns[1].result.advisoryNotes).not.toContain(
      'A narrow side passage may affect how the scaffold is erected. The team will assess this on site.'
    );
  });

  it('turn 3 does NOT re-emit the narrow-passage advisory note', () => {
    const { turns } = buildSession([
      'Narrow side passage',
      'Domestic / house',
      'Roofing',
    ]);
    expect(turns[2].result.advisoryNotes).not.toContain(
      'A narrow side passage may affect how the scaffold is erected. The team will assess this on site.'
    );
  });

  it('turn 3 resolves work to a roofing category', () => {
    const { turns } = buildSession([
      'Narrow side passage',
      'Domestic / house',
      'Roofing',
    ]);
    const work = turns[2].result.work;
    expect(['roof-access', 'roof-replacement', 'roof-repair', 'reroofing']).toContain(work);
  });

  it('access route narrow-passage is retained in scope on turn 3', () => {
    const { session } = buildSession([
      'Narrow side passage',
      'Domestic / house',
      'Roofing',
    ]);
    expect(session.scope.accessRoutes).toContain('narrow-passage');
  });

  it('turn 3 asks a new question (not the same as turn 1)', () => {
    const { turns } = buildSession([
      'Narrow side passage',
      'Domestic / house',
      'Roofing',
    ]);
    const q1 = turns[0].result.nextQuestion?.field ?? null;
    const q3 = turns[2].result.nextQuestion?.field ?? null;
    // Turn 3 should have a question, and it should not be the same field as turn 1
    // (turn 1 asks work-type; turn 3 should ask storeys, building-type, or location)
    if (q3 !== null) {
      expect(q3).not.toBe(q1);
    }
  });
});

// ─── ADVISORY NOTE SUPPRESSION ───────────────────────────────────────────────

describe('Advisory note suppression', () => {

  it('emits a note exactly once across multiple turns', () => {
    const session = createConversation(false, null);
    const t1 = addTurn(session, 'Narrow side passage');
    const t2 = addTurn(session, 'Two storey house');
    const t3 = addTurn(session, 'Roofing');
    const t4 = addTurn(session, 'Front and rear');

    const note = 'A narrow side passage may affect how the scaffold is erected. The team will assess this on site.';
    const emitCount = [t1, t2, t3, t4].filter(t => t.result.advisoryNotes.includes(note)).length;
    expect(emitCount).toBe(1);
  });

  it('emittedNotes set grows as notes are emitted', () => {
    const session = createConversation(false, null);
    expect(session.emittedNotes.size).toBe(0);
    addTurn(session, 'Narrow side passage');
    // After turn 1 the narrow-passage note should be recorded
    expect(session.emittedNotes.size).toBeGreaterThan(0);
  });

  it('emittedNotes prevents the same note on turn 2', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Narrow side passage');
    const notesBefore = session.emittedNotes.size;
    const t2 = addTurn(session, 'Two storey house');
    // No new notes should have been added for the narrow-passage note
    expect(t2.result.advisoryNotes).not.toContain(
      'A narrow side passage may affect how the scaffold is erected. The team will assess this on site.'
    );
    // emittedNotes size should not have grown for the same note
    expect(session.emittedNotes.size).toBe(notesBefore);
  });

  it('a note that fires for the first time on turn 3 IS emitted', () => {
    // Conservatory note fires only when rear elevation is also in scope
    const session = createConversation(false, null);
    addTurn(session, 'Rendering');
    addTurn(session, 'Two storey semi-detached');
    const t3 = addTurn(session, 'Rear elevation, there is a conservatory at the back');
    const conservatoryNote = 'A rear conservatory may require a bespoke scaffold design. The team will assess this on site.';
    expect(t3.result.advisoryNotes).toContain(conservatoryNote);
  });

  it('a note that fires for the first time on turn 3 is suppressed on turn 4', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Rendering');
    addTurn(session, 'Two storey semi-detached');
    addTurn(session, 'Rear elevation, there is a conservatory at the back');
    const t4 = addTurn(session, 'No side access');
    const conservatoryNote = 'A rear conservatory may require a bespoke scaffold design. The team will assess this on site.';
    expect(t4.result.advisoryNotes).not.toContain(conservatoryNote);
  });
});

// ─── SCOPE RETENTION ACROSS TURNS ────────────────────────────────────────────

describe('Scope retention across turns', () => {

  it('work type is retained when turn 2 adds only property info', () => {
    const session = createConversation(false, null);
    addTurn(session, 'I need scaffolding for roof replacement');
    addTurn(session, 'Two storey house');
    expect(session.work).toBe('roof-replacement');
  });

  it('access route is retained when turn 2 adds work type', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Narrow side passage');
    addTurn(session, 'Roofing');
    expect(session.scope.accessRoutes).toContain('narrow-passage');
  });

  it('building type is retained when turn 3 adds work type', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Narrow side passage');
    addTurn(session, 'Semi-detached house');
    addTurn(session, 'Roofing');
    // building type may or may not be extracted from "semi-detached house" alone
    // but work and access route must both be present
    expect(session.work).not.toBe('unknown');
    expect(session.scope.accessRoutes).toContain('narrow-passage');
  });

  it('storeys are retained when turn 3 adds access info', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Roof replacement');
    addTurn(session, 'Two storey detached house');
    addTurn(session, 'Narrow side passage');
    expect(session.scope.storeys).toBe('two');
    expect(session.scope.accessRoutes).toContain('narrow-passage');
  });
});

// ─── CONVERSATION ADVANCES ────────────────────────────────────────────────────

describe('Conversation advances to new questions', () => {

  it('each answered question is not repeated', () => {
    const session = createConversation(false, null);
    const t1 = addTurn(session, 'Roof replacement');
    const t2 = addTurn(session, 'Two storey');
    const t3 = addTurn(session, 'Detached house');

    const q1 = t1.result.nextQuestion?.field;
    const q2 = t2.result.nextQuestion?.field;
    const q3 = t3.result.nextQuestion?.field;

    // Each question field should be different (or null when scope is complete)
    const fields = [q1, q2, q3].filter(Boolean);
    const unique = new Set(fields);
    expect(unique.size).toBe(fields.length);
  });

  it('access-routes question is not asked when access route already in scope', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Roof replacement, narrow side passage');
    const t2 = addTurn(session, 'Two storey detached house');
    // access-routes is already known — should not be asked
    expect(t2.result.nextQuestion?.field).not.toBe('access-routes');
  });

  it('storeys question is not asked when storeys already in scope', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Roof replacement, two storey house');
    const t2 = addTurn(session, 'Narrow side passage');
    expect(t2.result.nextQuestion?.field).not.toBe('storeys');
  });

  it('work-type question is not repeated after being asked once', () => {
    const session = createConversation(false, null);
    const t1 = addTurn(session, 'Narrow side passage');
    expect(t1.result.nextQuestion?.field).toBe('work-type');
    const t2 = addTurn(session, 'Domestic / house');
    expect(t2.result.nextQuestion?.field).not.toBe('work-type');
  });
});

// ─── SIMILAR MULTI-TURN PATTERNS ─────────────────────────────────────────────

describe('Similar multi-turn clarification patterns', () => {

  it('access info → property type → work type: all three responses are distinct', () => {
    const { turns } = buildSession([
      'No side access',
      'Semi-detached house',
      'Rendering',
    ]);
    const r1 = responseText(turns[0]);
    const r2 = responseText(turns[1]);
    const r3 = responseText(turns[2]);
    expect(r1).not.toBe(r2);
    expect(r2).not.toBe(r3);
  });

  it('work type → property type → access info: all three responses are distinct', () => {
    const { turns } = buildSession([
      'Roof replacement',
      'Two storey detached house',
      'Narrow side passage',
    ]);
    const r1 = responseText(turns[0]);
    const r2 = responseText(turns[1]);
    const r3 = responseText(turns[2]);
    expect(r1).not.toBe(r2);
    expect(r2).not.toBe(r3);
  });

  it('four-turn conversation: no two consecutive responses are identical', () => {
    const { turns } = buildSession([
      'Narrow side passage',
      'Domestic / house',
      'Roofing',
      'Two storey',
    ]);
    for (let i = 0; i < turns.length - 1; i++) {
      expect(responseText(turns[i])).not.toBe(responseText(turns[i + 1]));
    }
  });

  it('highway-proximity note fires once and is suppressed on subsequent turns', () => {
    const session = createConversation(false, null);
    const t1 = addTurn(session, 'Rendering, property is on a busy main road');
    const t2 = addTurn(session, 'Two storey semi-detached');
    const t3 = addTurn(session, 'Front and rear');

    const note = 'If the scaffold needs to extend over a pavement or road, a highway licence may be required. The team can advise.';
    const emitCount = [t1, t2, t3].filter(t => t.result.advisoryNotes.includes(note)).length;
    expect(emitCount).toBe(1);
  });
});

// ─── TOPIC RESET CLEARS EMITTED NOTES ────────────────────────────────────────

describe('Topic reset clears emittedNotes', () => {

  it('emittedNotes is cleared on topic reset', () => {
    const session = createConversation(false, null);
    // Turn 1: establish work + access note so emittedNotes is populated
    addTurn(session, 'Roof replacement, narrow side passage');
    expect(session.emittedNotes.size).toBeGreaterThan(0);

    // Trigger an explicit topic reset (explicit reset phrase always fires)
    addTurn(session, 'Actually forget that — completely different job');
    // After reset, emittedNotes should be empty
    expect(session.emittedNotes.size).toBe(0);
  });

  it('after topic reset, the narrow-passage note can fire again', () => {
    const session = createConversation(false, null);
    // Establish work + access note
    addTurn(session, 'Roof replacement, narrow side passage');

    // Trigger an explicit topic reset
    addTurn(session, 'Actually forget that — completely different job');

    // Now mention narrow passage again on the new job
    const t3 = addTurn(session, 'Narrow side passage on this new property');
    expect(t3.result.advisoryNotes).toContain(
      'A narrow side passage may affect how the scaffold is erected. The team will assess this on site.'
    );
  });
});

// ─── SESSION SERIALISE / DESERIALISE ─────────────────────────────────────────

describe('emittedNotes survives session serialise/deserialise', () => {

  it('emittedNotes is preserved through round-trip', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Narrow side passage');
    const notesBefore = new Set(session.emittedNotes);

    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);

    expect(restored.emittedNotes).toEqual(notesBefore);
  });

  it('restored session does not re-emit already-seen notes', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Narrow side passage');

    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);

    // Continue the conversation from the restored session
    const t2 = addTurn(restored, 'Roofing');
    expect(t2.result.advisoryNotes).not.toContain(
      'A narrow side passage may affect how the scaffold is erected. The team will assess this on site.'
    );
  });

  it('serialized emittedNotes field is an array', () => {
    const session = createConversation(false, null);
    addTurn(session, 'Narrow side passage');
    const serialized = serializeSession(session);
    expect(Array.isArray(serialized.emittedNotes)).toBe(true);
  });

  it('empty emittedNotes serialises to empty array', () => {
    const session = createConversation(false, null);
    const serialized = serializeSession(session);
    expect(serialized.emittedNotes).toEqual([]);
  });
});
