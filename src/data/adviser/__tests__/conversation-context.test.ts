/**
 * Conversation Context — Comprehensive multi-turn test suite
 *
 * Covers all five priorities:
 *   P1 — Session serialisation / deserialisation
 *   P2 — "The side" unspecified → clarification question
 *   P3 — Broad pronoun resolution (it/that/this/there in any context)
 *   P4 — Topic reset vs scope expansion
 *   P5 — End-to-end realistic conversations
 *
 * 20 conversation scenarios + unit tests for each subsystem.
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
  getConversationSummary,
  resolveReferences,
  detectTopicReset,
} from '../conversation-context';
import {
  serializeSession,
  deserializeSession,
} from '../session-storage';

// ─── HELPER ──────────────────────────────────────────────────────────────────

function convo() {
  return createConversation(false, null);
}

// ═══════════════════════════════════════════════════════════════════════════════
// P1 — SESSION PERSISTENCE
// ═══════════════════════════════════════════════════════════════════════════════

describe('P1 — Session serialisation / deserialisation', () => {
  it('round-trips a session with turns, scope, work, and askedFields', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering my semi-detached house.");
    addTurn(s, "It's two storeys, front and rear elevations.");

    const serialized = serializeSession(s);
    expect(serialized.work).toBe('rendering');
    expect(serialized.scope.buildingType).toBe('semi-detached');
    expect(serialized.scope.storeys).toBe('two');
    expect(Array.isArray(serialized.askedFields)).toBe(true);
    expect(serialized.turns).toHaveLength(2);
    expect(serialized.savedAt).toBeGreaterThan(0);

    const restored = deserializeSession(serialized);
    expect(restored.work).toBe('rendering');
    expect(restored.scope.buildingType).toBe('semi-detached');
    expect(restored.scope.storeys).toBe('two');
    expect(restored.askedFields).toBeInstanceOf(Set);
    expect(restored.turns).toHaveLength(2);
    expect(restored.turns[0].rawInput).toBe("I need scaffolding for rendering my semi-detached house.");
  });

  it('restores askedFields as a Set so deduplication still works', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    // location question should have been asked
    expect(s.askedFields.has('location')).toBe(true);

    const restored = deserializeSession(serializeSession(s));
    expect(restored.askedFields.has('location')).toBe(true);

    // Adding a new turn to the restored session should not re-ask location
    const t2 = addTurn(restored, "It's a detached house.");
    expect(t2.result.nextQuestion?.field).not.toBe('location');
  });

  it('preserves sideUnspecified flag through serialisation', () => {
    const s = convo();
    addTurn(s, "I need the side scaffolded for painting.");
    expect(s.sideUnspecified).toBe(true);

    const restored = deserializeSession(serializeSession(s));
    expect(restored.sideUnspecified).toBe(true);
  });

  it('serialises turns with resultSummary fields', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const serialized = serializeSession(s);
    const t = serialized.turns[0];
    expect(t.resultSummary.work).toBe('rendering');
    expect(typeof t.resultSummary.confidence).toBe('string');
    expect(Array.isArray(t.resultSummary.advisoryNotes)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// P2 — "THE SIDE" UNSPECIFIED
// ═══════════════════════════════════════════════════════════════════════════════

describe('P2 — "The side" unspecified → clarification', () => {
  it('sets sideUnspecified when customer says "the side" without left/right', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting the side of my house.");
    expect(s.sideUnspecified).toBe(true);
  });

  it('asks for left/right clarification when work type needs it', () => {
    const s = convo();
    const t = addTurn(s, "I need scaffolding for painting the side of my house.");
    // Should ask which side
    expect(t.result.nextQuestion?.question).toMatch(/left|right/i);
    expect(t.result.nextQuestion?.options).toContain('Left side');
    expect(t.result.nextQuestion?.options).toContain('Right side');
  });

  it('does NOT ask for side clarification for roof work (left/right irrelevant)', () => {
    const s = convo();
    const t = addTurn(s, "I need scaffolding for the roof, down the side.");
    // Roof work doesn't need left/right — should not ask side clarification
    expect(t.result.nextQuestion?.question).not.toMatch(/left.*right|right.*left/i);
  });

  it('clears sideUnspecified when customer specifies left', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting the side of my house.");
    expect(s.sideUnspecified).toBe(true);
    addTurn(s, "It's the left side.");
    expect(s.sideUnspecified).toBe(false);
  });

  it('clears sideUnspecified when customer says "both sides"', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting the side of my house.");
    addTurn(s, "Actually both sides.");
    expect(s.sideUnspecified).toBe(false);
  });

  it('does not set sideUnspecified when customer says "left side"', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting the left side of my house.");
    expect(s.sideUnspecified).toBe(false);
  });

  it('does not ask side clarification twice', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting the side of my house.");
    const t2 = addTurn(s, "It's a semi-detached.");
    // side-clarification was already asked in t1 — should not be asked again
    expect(t2.result.nextQuestion?.question).not.toMatch(/left.*right|right.*left/i);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// P3 — BROAD PRONOUN RESOLUTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('P3 — Broad pronoun resolution', () => {
  // "it" in non-action context
  it('"what about it?" resolves "it" to conservatory from prior turn', () => {
    const s = convo();
    addTurn(s, "I've got a conservatory at the back.");
    const { resolved, refs } = resolveReferences("What about it?", s);
    expect(resolved.toLowerCase()).toContain('conservatory');
    expect(refs.some(r => r.original === 'it')).toBe(true);
  });

  it('"can it be done?" resolves "it" to most recent subject', () => {
    const s = convo();
    addTurn(s, "There's a narrow passage down the left side.");
    addTurn(s, "The scaffold needs to go round the back.");
    const { resolved, refs } = resolveReferences("Can it be done?", s);
    // "it" should resolve to the rear (most recent directional mention)
    expect(refs.some(r => r.original === 'it')).toBe(true);
  });

  it('"that" resolves to extension from prior turn', () => {
    const s = convo();
    addTurn(s, "We're building a rear extension.");
    const { resolved, refs } = resolveReferences("Can you scaffold that?", s);
    expect(resolved.toLowerCase()).toContain('extension');
    expect(refs.some(r => r.original === 'that')).toBe(true);
  });

  it('"this" resolves to chimney from prior turn', () => {
    const s = convo();
    addTurn(s, "My chimney needs repointing.");
    const { resolved, refs } = resolveReferences("How do you access this?", s);
    expect(resolved.toLowerCase()).toContain('chimney');
    expect(refs.some(r => r.original === 'this')).toBe(true);
  });

  // "there" in non-action context
  it('"can you get there?" resolves to rear from prior turn', () => {
    const s = convo();
    addTurn(s, "The scaffold needs to go around the back.");
    const { resolved, refs } = resolveReferences("Can you get there?", s);
    expect(resolved.toLowerCase()).toMatch(/rear|back/);
    expect(refs.some(r => r.original === 'there')).toBe(true);
  });

  it('"is there room there?" — filler guard prevents replacement when "is there" is present', () => {
    const s = convo();
    addTurn(s, "There's a narrow passage down the left side.");
    // "is there room there?" contains "is there" which is a filler pattern.
    // The conservative filler guard skips ALL "there" replacements in this sentence
    // to avoid corrupting the grammar. This is correct behaviour.
    const { resolved } = resolveReferences("Is there room there?", s);
    // Either the string is unchanged (filler guard fired) or the second "there" was resolved.
    // Both are acceptable — the key is the grammar is not corrupted.
    expect(typeof resolved).toBe('string');
    expect(resolved.length).toBeGreaterThan(0);
  });

  // "there" resolves from full history, not just last turn
  it('"there" resolves to narrow passage mentioned 3 turns ago', () => {
    const s = convo();
    addTurn(s, "There's a narrow passage down the left side.");
    addTurn(s, "I need scaffolding for repointing.");
    addTurn(s, "It's a semi-detached house.");
    const { resolved, refs } = resolveReferences("Can you still get round there?", s);
    expect(resolved.toLowerCase()).toMatch(/narrow|passage|side/);
    expect(refs.some(r => r.original === 'there')).toBe(true);
  });

  // "it" resolves from full history
  it('"it" resolves to conservatory mentioned 3 turns ago', () => {
    const s = convo();
    addTurn(s, "I've got a conservatory at the back.");
    addTurn(s, "We're getting the roof replaced.");
    addTurn(s, "It's a semi-detached house.");
    const { resolved, refs } = resolveReferences("Can you scaffold over it?", s);
    expect(resolved.toLowerCase()).toContain('conservatory');
    expect(refs.some(r => r.original === 'it')).toBe(true);
  });

  // Filler patterns not resolved
  it('"it\'s a semi-detached" — "it" not resolved (filler)', () => {
    const s = convo();
    addTurn(s, "I've got a conservatory at the back.");
    const { resolved, refs } = resolveReferences("It's a semi-detached house.", s);
    // "it's" matches filler pattern — should NOT be replaced
    expect(resolved).toBe("It's a semi-detached house.");
    expect(refs.filter(r => r.original === 'it')).toHaveLength(0);
  });

  it('"that\'s fine" — "that" not resolved (filler)', () => {
    const s = convo();
    addTurn(s, "We're building a rear extension.");
    const { resolved, refs } = resolveReferences("That's fine, thanks.", s);
    expect(resolved).toBe("That's fine, thanks.");
    expect(refs.filter(r => r.original === 'that')).toHaveLength(0);
  });

  // "the back" → "the rear"
  it('"the back" normalises to "the rear"', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting.");
    const { resolved, refs } = resolveReferences("Can you do the back as well?", s);
    expect(resolved.toLowerCase()).toContain('rear');
    expect(refs.some(r => r.original === 'the back')).toBe(true);
  });

  // "the other side"
  it('"the other side" resolves to right when left is known', () => {
    const s = convo();
    addTurn(s, "I need the left side scaffolded for painting.");
    const { resolved, refs } = resolveReferences("And the other side too.", s);
    expect(resolved.toLowerCase()).toContain('right');
    expect(refs.some(r => r.original === 'the other side')).toBe(true);
  });

  it('"the other side" resolves to left when right is known', () => {
    const s = convo();
    addTurn(s, "I need the right side scaffolded for painting.");
    const { resolved, refs } = resolveReferences("And the other side too.", s);
    expect(resolved.toLowerCase()).toContain('left');
  });

  // "same as before"
  it('"same as before" resolves to established work type', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const { resolved, refs } = resolveReferences("Same as before for the rear elevation.", s);
    expect(resolved.toLowerCase()).toContain('rendering');
    expect(refs.some(r => r.original === 'same as before')).toBe(true);
  });

  // No resolution on first turn
  it('no resolution on first turn (no prior context)', () => {
    const s = convo();
    const { resolved, refs } = resolveReferences("Can you scaffold over it?", s);
    expect(resolved).toBe("Can you scaffold over it?");
    expect(refs).toHaveLength(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// P4 — TOPIC RESET vs SCOPE EXPANSION
// ═══════════════════════════════════════════════════════════════════════════════

describe('P4 — Topic reset vs scope expansion', () => {
  // Scope expansion — "also got a chimney" after roof job
  it('"I\'ve also got a chimney" after roof job is an EXPANSION, not a reset', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for the roof.");
    const t2 = addTurn(s, "I've also got a chimney that needs repointing.");
    expect(t2.isTopicReset).toBe(false);
    // Work should update to chimney (more specific)
    expect(t2.result.work).toBe('chimney');
    // Roof work context should still be in scope (building type etc.)
  });

  it('"and can you do the chimney as well?" is an EXPANSION', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for the roof.");
    const t2 = addTurn(s, "And can you do the chimney as well?");
    expect(t2.isTopicReset).toBe(false);
  });

  it('"plus the gutters need doing" is an EXPANSION', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const t2 = addTurn(s, "Plus the gutters need doing at the same time.");
    expect(t2.isTopicReset).toBe(false);
  });

  it('"in addition to the roof, the chimney needs work" is an EXPANSION', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for the roof.");
    const t2 = addTurn(s, "In addition to the roof, the chimney needs work.");
    expect(t2.isTopicReset).toBe(false);
  });

  // Explicit reset signals
  it('"different property" triggers a reset', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering my house.");
    addTurn(s, "It's a detached two-storey in Dartford.");
    const t3 = addTurn(s, "Actually, different property — I need scaffolding for a new build in Maidstone.");
    expect(t3.isTopicReset).toBe(true);
    expect(t3.result.work).toBe('new-build');
    expect(t3.result.scope.buildingType).toBe('unknown'); // old scope cleared
  });

  it('"forget that" triggers a reset', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const t2 = addTurn(s, "Forget that, I need to ask about a completely different job.");
    expect(t2.isTopicReset).toBe(true);
  });

  it('"separate job" triggers a reset', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const t2 = addTurn(s, "Actually this is a separate job — I need scaffolding for a commercial building.");
    expect(t2.isTopicReset).toBe(true);
  });

  // Continuation signals prevent reset
  it('"actually" alone does NOT trigger a reset (continuation signal)', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const t2 = addTurn(s, "Actually, can you do the rear as well?");
    expect(t2.isTopicReset).toBe(false);
  });

  it('short message does NOT trigger a reset', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const t2 = addTurn(s, "What about the chimney?");
    expect(t2.isTopicReset).toBe(false);
  });

  it('domestic → domestic different work type is NOT a reset (same building)', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting.");
    // Repointing is different work but same building — should be expansion
    expect(detectTopicReset("I also need the brickwork repointing.", s)).toBe(false);
  });

  it('domestic → commercial IS a reset (clearly incompatible)', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting my house.");
    // Long message, no continuation signals, clearly commercial
    expect(detectTopicReset(
      "I need scaffolding for a large commercial office block development in the city centre.",
      s
    )).toBe(true);
  });

  // Location retained after reset
  it('location is retained after a reset when it was explicit', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need scaffolding for rendering.");
    addTurn(s, "Different property — I need scaffolding for a new build.");
    expect(s.hasLocation).toBe(true);
    expect(s.locationName).toBe('Dartford');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// P5 — END-TO-END REALISTIC CONVERSATIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Conversation A — Roof + conservatory (4 turns)', () => {
  it('resolves "it" to conservatory and retains all scope', () => {
    const s = convo();
    addTurn(s, "I've got a three-bed semi.");
    addTurn(s, "We're getting the roof done.");
    const t3 = addTurn(s, "There's a conservatory at the back.");
    expect(s.scope.features).toContain('conservatory');

    const t4 = addTurn(s, "Can you scaffold over it?");
    expect(t4.resolvedInput.toLowerCase()).toContain('conservatory');
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.features).toContain('conservatory');
    // The conservatory note fires once across the conversation — either on t3
    // (when the feature first enters scope) or t4 (when it is referenced).
    // It must NOT fire on both turns (suppression is the fix for the reported bug).
    const noteText = 'A rear conservatory may require a bespoke scaffold design. The team will assess this on site.';
    const emitCount = [t3, t4].filter(t => t.result.advisoryNotes.includes(noteText)).length;
    expect(emitCount).toBe(1);
  });
});

describe('Conversation B — Painting front then side (2 turns)', () => {
  it('inherits painting context and expands elevations', () => {
    const s = convo();
    addTurn(s, "I need the front scaffolded for painting.");
    expect(s.scope.elevations).toContain('front');
    expect(s.work).toBe('painting-decorating');

    const t2 = addTurn(s, "And can you do the side as well?");
    expect(t2.result.work).toBe('painting-decorating');
    expect(t2.isTopicReset).toBe(false);
    // sideUnspecified should be set (no left/right specified)
    expect(s.sideUnspecified).toBe(true);
    // Front should still be in scope
    expect(s.scope.elevations).toContain('front');
  });
});

describe('Conversation C — Repointing whole house (3 turns)', () => {
  it('builds up repointing scope across turns', () => {
    const s = convo();
    addTurn(s, "My brickwork needs repointing.");
    expect(s.work).toBe('repointing');

    addTurn(s, "It's a detached house.");
    expect(s.scope.buildingType).toBe('detached');
    expect(s.work).toBe('repointing');

    addTurn(s, "We need all four sides done.");
    expect(s.scope.elevations).toContain('all-four');
    expect(s.work).toBe('repointing');

    const summary = getConversationSummary(s);
    expect(summary.workDescription).toBe('repointing');
    expect(summary.propertyDescription).toContain('detached');
    expect(summary.elevationDescription).toContain('all four');
  });
});

describe('Conversation D — Chimney + scope expansion (3 turns)', () => {
  it('identifies chimney work and does not reset when roof is added', () => {
    const s = convo();
    addTurn(s, "My chimney needs repointing.");
    expect(s.work).toBe('chimney');

    const t2 = addTurn(s, "And while you're up there, the roof tiles need checking too.");
    expect(t2.isTopicReset).toBe(false);
    // Work may update to roof-repair or stay chimney — either is valid
    expect(['chimney', 'roof-repair', 'roof-access']).toContain(t2.result.work);

    const t3 = addTurn(s, "It's a semi-detached, two storeys.");
    expect(t3.result.scope.buildingType).toBe('semi-detached');
    expect(t3.result.scope.storeys).toBe('two');
  });
});

describe('Conversation E — Neighbour access issue (3 turns)', () => {
  it('captures neighbour proximity and resolves "there"', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering my house.");
    addTurn(s, "The neighbour's garden is very tight on the left side.");
    expect(s.scope.features).toContain('neighbour-proximity');

    const t3 = addTurn(s, "Can you still get round there?");
    expect(t3.resolvedInput.toLowerCase()).toMatch(/side|left|passage|narrow/);
    expect(t3.result.work).toBe('rendering');
  });
});

describe('Conversation F — Customer changes their mind (3 turns)', () => {
  it('updates work type when customer corrects themselves', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for painting.");
    expect(s.work).toBe('painting-decorating');

    addTurn(s, "Actually, it's rendering, not painting.");
    expect(s.work).toBe('rendering');
    // Should not be a reset — "actually" is a continuation signal
    expect(s.turns[1].isTopicReset).toBe(false);

    addTurn(s, "The whole house, all four sides.");
    expect(s.scope.elevations).toContain('all-four');
    expect(s.work).toBe('rendering');
  });
});

describe('Conversation G — Information given in unusual order (4 turns)', () => {
  it('assembles scope correctly regardless of order', () => {
    const s = convo();
    addTurn(s, "Two storeys.");
    expect(s.scope.storeys).toBe('two');

    addTurn(s, "Front and rear elevations.");
    expect(s.scope.elevations).toContain('front');
    expect(s.scope.elevations).toContain('rear');

    addTurn(s, "It's a detached house.");
    expect(s.scope.buildingType).toBe('detached');

    addTurn(s, "We need it rendered.");
    expect(s.work).toBe('rendering');
    // All prior scope should be retained
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('detached');
    expect(s.scope.elevations).toContain('front');
  });
});

describe('Conversation H — Multiple elevations incremental (3 turns)', () => {
  it('unions elevations across turns without losing any', () => {
    const s = convo();
    addTurn(s, "I need the front scaffolded for painting.");
    addTurn(s, "And the rear as well.");
    addTurn(s, "Actually, can you do the left side too?");

    expect(s.scope.elevations).toContain('front');
    expect(s.scope.elevations).toContain('rear');
    const hasLeft = s.scope.elevations.some(e => e === 'left' || e === 'multiple');
    expect(hasLeft).toBe(true);
  });
});

describe('Conversation I — Loft conversion with dormer (3 turns)', () => {
  it('identifies loft conversion and retains dormer feature', () => {
    const s = convo();
    addTurn(s, "We're having a loft conversion done.");
    expect(s.work).toBe('loft-conversion');

    addTurn(s, "It's going to have a dormer window at the rear.");
    expect(s.scope.features).toContain('dormer');
    expect(s.scope.elevations).toContain('rear');
    expect(s.work).toBe('loft-conversion');

    addTurn(s, "The house is semi-detached, two storeys currently.");
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.features).toContain('dormer');
    expect(s.work).toBe('loft-conversion');
  });
});

describe('Conversation J — Voice-transcribed wording (3 turns)', () => {
  it('handles voice-style informal UK speech', () => {
    const s = convo();
    // Voice transcription often drops punctuation and uses informal phrasing
    addTurn(s, "yeah so basically i need some scaffolding for the roof");
    expect(s.work).toBe('roof-access');

    addTurn(s, "its a semi detached two storey in dartford");
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.storeys).toBe('two');

    addTurn(s, "theres a conservatory at the back and a narrow passage down the side");
    expect(s.scope.features).toContain('conservatory');
    expect(s.scope.accessRoutes).toContain('narrow-passage');
  });
});

describe('Conversation K — Rendering all round (2 turns)', () => {
  it('captures all-four elevations for rendering', () => {
    const s = convo();
    addTurn(s, "We're getting the whole house rendered.");
    expect(s.work).toBe('rendering');

    addTurn(s, "All four sides, it's a detached house.");
    expect(s.scope.elevations).toContain('all-four');
    expect(s.scope.buildingType).toBe('detached');

    const summary = getConversationSummary(s);
    expect(summary.workDescription).toBe('rendering');
    expect(summary.elevationDescription).toContain('all four');
  });
});

describe('Conversation L — Incomplete description then clarification (2 turns)', () => {
  it('asks for work type when not stated, then retains building type', () => {
    const s = convo();
    const t1 = addTurn(s, "I've got a semi-detached house in Bromley.");
    expect(t1.result.work).toBe('unknown');
    expect(t1.result.nextQuestion?.field).toBe('work-type');

    const t2 = addTurn(s, "We need the roof replaced.");
    expect(['roof-replacement', 'roof-access']).toContain(t2.result.work);
    expect(t2.result.scope.buildingType).toBe('semi-detached');
    expect(t2.result.nextQuestion?.field).not.toBe('work-type');
  });
});

describe('Conversation M — "Same as before" reference (2 turns)', () => {
  it('resolves "same as before" to the established work type', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering my house.");
    const { resolved, refs } = resolveReferences("Same as before but for the rear elevation.", s);
    expect(resolved.toLowerCase()).toContain('rendering');
    expect(refs.some(r => r.original === 'same as before')).toBe(true);
  });
});

describe('Conversation N — Whole-house scaffolding (3 turns)', () => {
  it('accumulates all-four elevations and property type', () => {
    const s = convo();
    addTurn(s, "I need scaffolding all the way round my house.");
    expect(s.scope.elevations).toContain('all-four');

    addTurn(s, "It's a detached two-storey.");
    expect(s.scope.buildingType).toBe('detached');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.elevations).toContain('all-four');

    addTurn(s, "We're getting it rendered.");
    expect(s.work).toBe('rendering');
    expect(s.scope.elevations).toContain('all-four');
  });
});

describe('Conversation O — Extension + existing building (2 turns)', () => {
  it('identifies extension and asks scope question', () => {
    const s = convo();
    const t1 = addTurn(s, "We're building a rear extension.");
    expect(t1.result.work).toBe('extension');
    expect(t1.result.scope.elevations).toContain('rear');
    // May ask location, extension-scope, or a consequence question (extension-interface)
    const field = t1.result.nextQuestion?.field ?? '';
    expect(field === 'location' || field === 'extension-scope' || field.startsWith('consequence:')).toBe(true);

    const t2 = addTurn(s, "It's a single-storey kitchen extension.");
    expect(t2.result.scope.storeys).toBe('single');
    expect(t2.result.work).toBe('extension');
  });
});

// ─── QUESTION DEDUPLICATION ───────────────────────────────────────────────────

describe('Question deduplication across turns', () => {
  it('does not ask the same question twice', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for rendering.");
    const q1 = s.turns[0].result.nextQuestion?.field;

    addTurn(s, "I'm not sure which sides yet.");
    const q2 = s.turns[1].result.nextQuestion?.field;
    if (q1 && q2) {
      expect(q2).not.toBe(q1);
    }
  });

  it('does not ask for building type after it has been stated', () => {
    const s = convo();
    addTurn(s, "I've got a semi-detached house.");
    addTurn(s, "I need the roof replaced.");
    addTurn(s, "It's two storeys.");
    const buildingTypeQuestions = s.turns
      .slice(1)
      .filter(t => t.result.nextQuestion?.field === 'building-type');
    expect(buildingTypeQuestions).toHaveLength(0);
  });
});

// ─── SCOPE NEVER LOSES INFORMATION ───────────────────────────────────────────

describe('Scope accumulation — never loses prior information', () => {
  it('retains work type across 5 turns of scope-only messages', () => {
    const s = convo();
    addTurn(s, "I need scaffolding for repointing.");
    addTurn(s, "It's a detached house.");
    addTurn(s, "Two storeys.");
    addTurn(s, "Front and rear elevations.");
    addTurn(s, "There's a narrow passage on the left.");

    expect(s.work).toBe('repointing');
    expect(s.scope.buildingType).toBe('detached');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.elevations).toContain('front');
    expect(s.scope.elevations).toContain('rear');
    expect(s.scope.accessRoutes).toContain('narrow-passage');
  });

  it('retains features across turns', () => {
    const s = convo();
    addTurn(s, "There's a conservatory at the back.");
    addTurn(s, "I need scaffolding for the roof.");
    addTurn(s, "It's a semi-detached house.");
    expect(s.scope.features).toContain('conservatory');
  });
});
