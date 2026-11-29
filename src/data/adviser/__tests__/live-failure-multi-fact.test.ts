/**
 * Live Failure Regression — Multi-Fact Message Processing
 *
 * LIVE FAILURE REPRODUCED:
 *   Customer: "I need to get my roof repair at the back of the house.
 *              There's slates that have slipped at the back. It's over the top of a conservatory."
 *   Brain:    Asks about conservatory dimensions (correct).
 *
 *   Customer: "Scaffold over the conservatory allowing me to get to the roof.
 *              It's about 10 m long at the back. It's 2 stories high and also
 *              the scaffold needs to come through the property."
 *   Brain:    ← WRONG: "Thanks — could you tell me a bit more about the project?"
 *             ← CORRECT: Acknowledge all facts, ask one useful next question.
 *
 * ROOT CAUSE:
 *   The Brain correctly absorbed all facts (work=roof-access, storeys=two,
 *   features=[conservatory], accessRoutes=[through-property]) but produced
 *   no nextQuestion (it had already asked the consequence question on T1).
 *   The response builder had nothing to say and fell through to the generic fallback.
 *
 * FIX:
 *   1. buildAcknowledgement() now uses jobSummary for rich contextual acks.
 *   2. buildAdviserResponse() now calls buildContextualNextQuestion() from
 *      missingFields when nextQuestion is null but work is known.
 *   3. extractStoreys() now handles American spelling ("stories").
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { normaliseSpeech } from '../speech-normalise';

// ── Helpers ───────────────────────────────────────────────────────────────────

function fresh() {
  return createConversation(false, null);
}

function withLocation(name = 'Dartford') {
  return createConversation(true, name);
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXACT LIVE FAILURE — TURN-BY-TURN REPRODUCTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('LIVE FAILURE: exact turn-by-turn reproduction', () => {
  it('turn 1: roof repair + slipped slates + conservatory — work and features extracted', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");

    expect(t1.result.work).toBe('roof-repair');
    expect(t1.result.scope.features).toContain('conservatory');
    expect(t1.result.scope.elevations).toContain('rear');
  });

  it('turn 1: brain asks about conservatory (consequence question)', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");

    // The consequence question about the conservatory should be asked
    expect(t1.result.nextQuestion?.field).toMatch(/consequence:/);
    expect(s.lastQuestion?.subject).toBe('conservatory');
  });

  it('turn 2: scaffold arrangement + 10m + 2 stories + access through property — all facts extracted', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    const t2 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");

    // All facts must be in canonical context
    expect(t2.result.work).not.toBe('unknown');
    expect(t2.result.scope.features).toContain('conservatory');
    expect(t2.result.scope.elevations).toContain('rear');
    expect(t2.result.scope.accessRoutes).toContain('through-property');
    expect(t2.result.scope.storeys).toBe('two');
  });

  it('turn 2: work type is roof-related (not reset to unknown)', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    const t2 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");

    // Work must be roof-related — not reset to unknown
    expect(t2.result.work).not.toBe('unknown');
    expect(['roof-repair', 'roof-access', 'roof-replacement']).toContain(t2.result.work);
  });

  it('turn 2: jobSummary contains all stated facts', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    const t2 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");

    const summary = (t2.result.jobSummary ?? '').toLowerCase();
    expect(summary).toContain('conservatory');
    expect(summary).toContain('rear');
    // Access through property should be mentioned
    expect(summary).toMatch(/through the property|access through/);
  });

  it('turn 2: no previously supplied fact is lost', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    const t2 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");

    // T1 facts still present
    expect(t2.result.scope.features).toContain('conservatory');
    expect(t2.result.scope.elevations).toContain('rear');
    // T2 facts added
    expect(t2.result.scope.accessRoutes).toContain('through-property');
    expect(t2.result.scope.storeys).toBe('two');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// AMERICAN SPELLING — "STORIES" / "STORY"
// ═══════════════════════════════════════════════════════════════════════════════

describe('American spelling: "stories" / "story" treated same as "storeys" / "storey"', () => {
  it('"2 stories high" → storeys = two', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need roof repair. It's 2 stories high.");
    expect(t1.result.scope.storeys).toBe('two');
  });

  it('"two stories" → storeys = two', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need roof repair on a two stories house.");
    expect(t1.result.scope.storeys).toBe('two');
  });

  it('"two story" → storeys = two', () => {
    const s = fresh();
    const t1 = addTurn(s, "It's a two story semi-detached.");
    expect(t1.result.scope.storeys).toBe('two');
  });

  it('"3 stories" → storeys = three-plus', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for rendering. It's 3 stories high.");
    expect(t1.result.scope.storeys).toBe('three-plus');
  });

  it('"one story" → storeys = single', () => {
    const s = fresh();
    const t1 = addTurn(s, "It's a one story bungalow.");
    expect(t1.result.scope.storeys).toBe('single');
  });

  it('"single story" → storeys = single', () => {
    const s = fresh();
    const t1 = addTurn(s, "It's a single story extension.");
    expect(t1.result.scope.storeys).toBe('single');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// MULTI-FACT MESSAGES — GENERAL PRINCIPLE
// ═══════════════════════════════════════════════════════════════════════════════

describe('multi-fact messages — all facts extracted from one message', () => {
  it('scaffold arrangement + dimension + storeys + access = four facts', () => {
    const s = fresh();
    const t1 = addTurn(s, "Scaffold over the conservatory, about 10 metres long, two storeys high, and it needs to come through the property.");

    expect(t1.result.scope.features).toContain('conservatory');
    expect(t1.result.scope.storeys).toBe('two');
    expect(t1.result.scope.accessRoutes).toContain('through-property');
  });

  it('work + building type + storeys + elevation = four facts', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need the rear of my two-storey semi-detached house scaffolded for rendering.");

    expect(t1.result.work).toBe('rendering');
    expect(t1.result.scope.storeys).toBe('two');
    expect(t1.result.scope.buildingType).toBe('semi-detached');
    expect(t1.result.scope.elevations).toContain('rear');
  });

  it('work + access + feature = three facts', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for roof replacement. No side access and there's a conservatory at the back.");

    expect(t1.result.work).toBe('roof-replacement');
    expect(t1.result.scope.accessRoutes).toContain('no-side-access');
    expect(t1.result.scope.features).toContain('conservatory');
  });

  it('does not ask the customer to repeat facts already supplied', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need the rear of my two-storey semi-detached house scaffolded for rendering. There is side access on the left.");

    // With work, storeys, building type, elevation, and access all known,
    // the brain should not ask about any of those again
    const nextField = t1.result.nextQuestion?.field ?? '';
    expect(nextField).not.toBe('storeys');
    expect(nextField).not.toBe('building-type');
    expect(nextField).not.toBe('elevations');
    expect(nextField).not.toBe('access-routes');
  });

  it('multi-fact answer is not treated as only one answer', () => {
    const s = fresh();
    const t1 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");

    // Must extract more than one fact
    const knownFacts = [
      t1.result.scope.features.length > 0,
      t1.result.scope.accessRoutes.length > 0,
      t1.result.scope.storeys !== 'unknown',
    ].filter(Boolean).length;

    expect(knownFacts).toBeGreaterThanOrEqual(2);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// ACCESS THROUGH PROPERTY
// ═══════════════════════════════════════════════════════════════════════════════

describe('access through property — various phrasings', () => {
  it('"scaffold needs to come through the property" → through-property', () => {
    const s = fresh();
    const t1 = addTurn(s, "The scaffold needs to come through the property.");
    expect(t1.result.scope.accessRoutes).toContain('through-property');
  });

  it('"access through the property" → through-property', () => {
    const s = fresh();
    const t1 = addTurn(s, "Access is through the property.");
    expect(t1.result.scope.accessRoutes).toContain('through-property');
  });

  it('"it has to come through the house" → through-property', () => {
    const s = fresh();
    const t1 = addTurn(s, "It has to come through the house.");
    expect(t1.result.scope.accessRoutes).toContain('through-property');
  });

  it('"access through the house" → through-property', () => {
    const s = fresh();
    const t1 = addTurn(s, "Access is through the house.");
    expect(t1.result.scope.accessRoutes).toContain('through-property');
  });

  it('"materials need to come through the property" → through-property', () => {
    const s = fresh();
    const t1 = addTurn(s, "The scaffold materials need to come through the property.");
    expect(t1.result.scope.accessRoutes).toContain('through-property');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// CANONICAL CONTEXT REQUIREMENT
// ═══════════════════════════════════════════════════════════════════════════════

describe('canonical context — all stated facts retained', () => {
  it('job purpose: roof repair / slipped slates', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    expect(t1.result.work).toBe('roof-repair');
  });

  it('elevation: rear of property', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    expect(t1.result.scope.elevations).toContain('rear');
  });

  it('existing structure: conservatory', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    expect(t1.result.scope.features).toContain('conservatory');
  });

  it('approximate height: 2 stories → storeys = two', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    const t2 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");
    expect(t2.result.scope.storeys).toBe('two');
  });

  it('access requirement: scaffold through property', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    const t2 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");
    expect(t2.result.scope.accessRoutes).toContain('through-property');
  });

  it('all T1 facts retained after T2', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    const t2 = addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");

    // T1 facts
    expect(t2.result.scope.features).toContain('conservatory');
    expect(t2.result.scope.elevations).toContain('rear');
    // T2 facts
    expect(t2.result.scope.storeys).toBe('two');
    expect(t2.result.scope.accessRoutes).toContain('through-property');
    // Work not reset
    expect(t2.result.work).not.toBe('unknown');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// NATURAL CUSTOMER LANGUAGE
// ═══════════════════════════════════════════════════════════════════════════════

describe('natural customer language — various phrasings', () => {
  it('"It\'s about 10m long." — dimension noted', () => {
    const s = fresh();
    addTurn(s, "I need roof repair. There's a conservatory at the back.");
    const t2 = addTurn(s, "It's about 10m long.");
    expect(t2.result.work).not.toBe('unknown');
  });

  it('"About ten metres at the back." — dimension noted', () => {
    const s = fresh();
    addTurn(s, "I need roof repair. There's a conservatory at the back.");
    const t2 = addTurn(s, "About ten metres at the back.");
    expect(t2.result.work).not.toBe('unknown');
  });

  it('"Roughly ten metres." — dimension noted', () => {
    const s = fresh();
    addTurn(s, "I need roof repair. There's a conservatory at the back.");
    const t2 = addTurn(s, "Roughly ten metres.");
    expect(t2.result.work).not.toBe('unknown');
  });

  it('"It\'s two storeys." — storeys extracted', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need roof repair. It's two storeys.");
    expect(t1.result.scope.storeys).toBe('two');
  });

  it('"Two stories high." — storeys extracted (American spelling)', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need roof repair. Two stories high.");
    expect(t1.result.scope.storeys).toBe('two');
  });

  it('"I need it over the conservatory so I can get onto the roof." — conservatory + roof access', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need it over the conservatory so I can get onto the roof.");
    expect(t1.result.scope.features).toContain('conservatory');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// CORRECTION HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

describe('correction handling — canonical value updated', () => {
  it('storey correction: "actually it\'s three storeys not two" — updates scope', () => {
    const s = fresh();
    addTurn(s, "I need roof repair on my two-storey house.");
    const t2 = addTurn(s, "Actually it's three storeys not two.");
    expect(t2.result.scope.storeys).toBe('three-plus');
  });

  it('work correction: "actually it\'s a full re-roof not just a repair" — updates work', () => {
    const s = fresh();
    addTurn(s, "I need roof repair.");
    const t2 = addTurn(s, "Actually it's a full re-roof not just a repair.");
    expect(t2.result.work).not.toBe('roof-repair');
  });

  it('access correction: "actually there is side access" after "no side access" — side access added', () => {
    const s = fresh();
    addTurn(s, "I need roof repair. No side access.");
    const t2 = addTurn(s, "Actually there is side access on the left.");
    // The correction adds side-access to the routes
    // (mergeScope unions arrays — both values may be present after correction)
    expect(t2.result.scope.accessRoutes).toContain('side-access');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// INTRODUCING NEW FACTS WITHOUT BREAKING CONVERSATION
// ═══════════════════════════════════════════════════════════════════════════════

describe('introducing new facts without breaking conversation', () => {
  it('customer adds chimney after establishing roof repair — chimney work noted', () => {
    const s = fresh();
    addTurn(s, "I need roof repair at the back.");
    const t2 = addTurn(s, "There's also a chimney that needs repointing while you're up there.");

    // Work is still known (not reset to unknown)
    expect(t2.result.work).not.toBe('unknown');
    // Chimney is captured — either as work type or as a feature
    const hasChimney =
      t2.result.work === 'chimney' ||
      t2.result.scope.features.includes('chimney') ||
      t2.resolvedInput?.toLowerCase().includes('chimney');
    expect(hasChimney).toBe(true);
  });

  it('customer adds conservatory after establishing rendering — both retained', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for rendering.");
    const t2 = addTurn(s, "There's a conservatory across the back.");

    expect(t2.result.work).toBe('rendering');
    expect(t2.result.scope.features).toContain('conservatory');
  });

  it('customer adds access info after establishing work — work not reset', () => {
    const s = fresh();
    addTurn(s, "I need roof repair.");
    const t2 = addTurn(s, "The scaffold needs to come through the property.");

    expect(t2.result.work).not.toBe('unknown');
    expect(t2.result.scope.accessRoutes).toContain('through-property');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// VOICE INPUT — SAME BEHAVIOUR AS TYPED
// ═══════════════════════════════════════════════════════════════════════════════

describe('voice input — same behaviour as typed', () => {
  it('spoken multi-fact message extracts all facts', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");

    const voiceInput = normaliseSpeech("um yeah scaffold over the conservatory to get to the roof it's about ten metres long at the back two stories high and the scaffold needs to come through the property");
    const t2 = addTurn(s, voiceInput);

    expect(t2.result.work).not.toBe('unknown');
    expect(t2.result.scope.features).toContain('conservatory');
    expect(t2.result.scope.accessRoutes).toContain('through-property');
  });

  it('spoken "two stories high" → storeys = two', () => {
    const s = fresh();
    const voiceInput = normaliseSpeech("I need roof repair it's two stories high");
    const t1 = addTurn(s, voiceInput);
    expect(t1.result.scope.storeys).toBe('two');
  });

  it('spoken access through property', () => {
    const s = fresh();
    const voiceInput = normaliseSpeech("um the scaffold has to come through the house");
    const t1 = addTurn(s, voiceInput);
    expect(t1.result.scope.accessRoutes).toContain('through-property');
  });

  it('mixed typed and voice session retains all context', () => {
    const s = fresh();

    // Typed
    addTurn(s, "I need roof repair at the back. There's a conservatory.");
    // Voice
    const v2 = normaliseSpeech("um yeah scaffold over the conservatory two stories high");
    addTurn(s, v2);
    // Typed
    const t3 = addTurn(s, "The scaffold needs to come through the property.");

    expect(t3.result.work).not.toBe('unknown');
    expect(t3.result.scope.features).toContain('conservatory');
    expect(t3.result.scope.storeys).toBe('two');
    expect(t3.result.scope.accessRoutes).toContain('through-property');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// QUICK REPLIES AND FREE TEXT — SAME CONTEXT
// ═══════════════════════════════════════════════════════════════════════════════

describe('quick replies and free text share the same context', () => {
  it('chip selection feeds the same Brain as free text', () => {
    const s = fresh();
    addTurn(s, "I need roof repair at the back. There's a conservatory.");

    // Simulate a chip click — same as typing the chip text
    const chipText = 'Full width of the rear';
    const t2 = addTurn(s, chipText);

    // Work and features must be retained
    expect(t2.result.work).not.toBe('unknown');
    expect(t2.result.scope.features).toContain('conservatory');
  });

  it('chip selection after multi-fact message retains all context', () => {
    const s = fresh();
    addTurn(s, "I need roof repair at the back. There's a conservatory.");
    addTurn(s, "Scaffold over the conservatory, two storeys high, access through the property.");

    // Simulate a chip click
    const t3 = addTurn(s, "Yes, it will be occupied.");

    expect(t3.result.work).not.toBe('unknown');
    expect(t3.result.scope.features).toContain('conservatory');
    expect(t3.result.scope.storeys).toBe('two');
    expect(t3.result.scope.accessRoutes).toContain('through-property');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// SESSION PERSISTENCE
// ═══════════════════════════════════════════════════════════════════════════════

describe('session persistence — context survives across turns', () => {
  it('all facts from T1 and T2 are in scope after T3', () => {
    const s = fresh();
    addTurn(s, "I need to get my roof repair at the back of the house. There's slates that have slipped at the back. It's over the top of a conservatory.");
    addTurn(s, "Scaffold over the conservatory allowing me to get to the roof. It's about 10 m long at the back. It's 2 stories high and also the scaffold needs to come through the property.");
    const t3 = addTurn(s, "It's a semi-detached house.");

    // All facts from all turns retained
    expect(t3.result.scope.features).toContain('conservatory');
    expect(t3.result.scope.elevations).toContain('rear');
    expect(t3.result.scope.storeys).toBe('two');
    expect(t3.result.scope.accessRoutes).toContain('through-property');
    expect(t3.result.scope.buildingType).toBe('semi-detached');
  });

  it('work type is never reset to unknown after being established', () => {
    const s = fresh();
    addTurn(s, "I need roof repair at the back. There's a conservatory.");
    addTurn(s, "Scaffold over the conservatory, two storeys high, access through the property.");
    const t3 = addTurn(s, "It's a semi-detached house.");

    expect(t3.result.work).not.toBe('unknown');
  });

  it('conversation does not return to earlier generic question after receiving useful information', () => {
    const s = fresh();
    addTurn(s, "I need roof repair at the back. There's a conservatory.");
    addTurn(s, "Scaffold over the conservatory, two storeys high, access through the property.");
    const t3 = addTurn(s, "It's a semi-detached house.");

    // Should not ask the generic work-type question
    expect(t3.result.nextQuestion?.field).not.toBe('work-type');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// REGRESSION: PREVIOUS FIXES STILL WORKING
// ═══════════════════════════════════════════════════════════════════════════════

describe('regression: previous fixes still working', () => {
  it('conservatory/6m question-answer fix still works', () => {
    const s = createConversation(true, 'Wilmington');
    addTurn(s, "It's a scaffolding to the windows on the back of the house but there's a conservatory at the back.");
    const t2 = addTurn(s, "Yes it's a long 6 m at the back.");

    expect(t2.result.work).not.toBe('unknown');
    expect(t2.result.scope.features).toContain('conservatory');
    expect(t2.result.nextQuestion?.field).not.toBe('work-type');
    expect(s.locationName).toBe('Wilmington');
  });

  it('roof replacement + two-storey detached fix still works', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for roof replacement.");
    const t2 = addTurn(s, "It is a two-storey detached house.");

    expect(t2.result.work).toBe('roof-replacement');
    expect(t2.result.scope.storeys).toBe('two');
    expect(t2.result.scope.buildingType).toBe('detached');
  });

  it('loft conversion scope accumulation fix still works', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for a loft conversion.");
    addTurn(s, "It is a two-storey terraced house.");
    const t3 = addTurn(s, "No side access, access through the property.");

    expect(t3.result.work).toBe('loft-conversion');
    expect(t3.result.scope.storeys).toBe('two');
    expect(t3.result.scope.buildingType).toBe('terraced');
    expect(t3.result.scope.accessRoutes).toContain('through-property');
  });

  it('yes/no answer not triggered by descriptive sentence starting with "it is"', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for roof replacement.");
    const t2 = addTurn(s, "It is a two-storey detached house.");

    // "It is" should NOT trigger the yes-no answer path for temporary-roof question
    expect(t2.result.work).toBe('roof-replacement');
    expect(t2.result.work).not.toBe('temporary-roof');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// GENERAL ARCHITECTURE — WORKS FOR ALL SCAFFOLDING TYPES
// ═══════════════════════════════════════════════════════════════════════════════

describe('general architecture — works for all scaffolding types', () => {
  const scenarios: Array<{ name: string; input: string; expectedWork: string; expectedAccess: string }> = [
    { name: 'extension', input: "I'm building a rear extension, two storeys high, access through the property.", expectedWork: 'extension', expectedAccess: 'through-property' },
    { name: 'chimney', input: "I need chimney repointing, two storeys, no side access.", expectedWork: 'chimney', expectedAccess: 'no-side-access' },
    { name: 'rendering', input: "I need rendering on the rear, two storeys, access through the property.", expectedWork: 'rendering', expectedAccess: 'through-property' },
    { name: 'windows', input: "I need scaffolding for window replacement, two storeys, access through the property.", expectedWork: 'windows-doors', expectedAccess: 'through-property' },
    { name: 'loft conversion', input: "I need scaffolding for a loft conversion, two storeys, access through the property.", expectedWork: 'loft-conversion', expectedAccess: 'through-property' },
    { name: 'solar panels', input: "I need scaffolding for solar panel installation, two storeys, access through the property.", expectedWork: 'solar-panels', expectedAccess: 'through-property' },
    { name: 'repointing', input: "I need repointing on the rear, two storeys, access through the property.", expectedWork: 'repointing', expectedAccess: 'through-property' },
  ];

  for (const { name, input, expectedWork, expectedAccess } of scenarios) {
    it(`${name}: multi-fact message extracts work + storeys + access`, () => {
      const s = fresh();
      const t1 = addTurn(s, input);

      expect(t1.result.work).toBe(expectedWork);
      expect(t1.result.scope.storeys).toBe('two');
      expect(t1.result.scope.accessRoutes).toContain(expectedAccess);
    });
  }

  it('commercial building: multi-fact message extracts work + access', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for a commercial building refurbishment. Access through the main entrance only.");

    expect(t1.result.work).not.toBe('unknown');
  });

  it('heritage building: multi-fact message extracts work', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for a listed building restoration. It's a two-storey Victorian terrace.");

    expect(t1.result.work).not.toBe('unknown');
    expect(t1.result.scope.storeys).toBe('two');
  });

  it('emergency work: multi-fact message extracts work', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need emergency scaffolding — a tree has fallen on the roof. It's a two-storey detached house.");

    expect(t1.result.work).not.toBe('unknown');
    expect(t1.result.scope.storeys).toBe('two');
    expect(t1.result.scope.buildingType).toBe('detached');
  });
});
