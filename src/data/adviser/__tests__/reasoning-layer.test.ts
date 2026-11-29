/**
 * Reasoning Layer — Practical Scaffolding Intelligence
 *
 * Tests the consequence detection engine, dynamic question prioritisation,
 * natural job summary builder, and correction/conflict handling.
 *
 * Coverage:
 *   1.  Consequence detection — all major combinations
 *   2.  Consequence question priority over generic questions
 *   3.  Proactive intelligence — noticing what the customer hasn't mentioned
 *   4.  Dynamic question selection — different jobs, different paths
 *   5.  Job summary accuracy — only stated facts, natural language
 *   6.  Correction handling — customer corrects a stated fact
 *   7.  No invented facts — summary never adds information
 *   8.  No false certainty — hedged language in notes
 *   9.  Natural conversational progression
 *  10.  Appropriate handoff to contact form
 *  11.  Consequence suppression — same consequence not repeated
 *  12.  Realistic multi-turn scenarios
 */

import { describe, it, expect } from 'vitest';
import {
  interpretInput,
  emptyScope,
  detectConsequences,
  buildJobSummary,
  buildPropertyContext,
  type WorkCategory,
} from '../scaffolder-brain';
import {
  createConversation,
  addTurn,
  getConversationSummary,
} from '../conversation-context';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function fresh() {
  return createConversation(false, null);
}

function interpret(text: string) {
  return interpretInput(text, emptyScope(), false);
}

function consequenceIds(work: WorkCategory, scopeOverrides: Partial<ReturnType<typeof emptyScope>>) {
  const scope = { ...emptyScope(), ...scopeOverrides };
  return detectConsequences(work, scope).map(c => c.id);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. CONSEQUENCE DETECTION — ALL MAJOR COMBINATIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Consequence: height + restricted access', () => {
  it('fires when three-plus storeys + no side access', () => {
    const ids = consequenceIds('roof-replacement', {
      storeys: 'three-plus',
      accessRoutes: ['no-side-access'],
    });
    expect(ids).toContain('height-restricted-access');
  });

  it('fires when three-plus storeys + restricted', () => {
    const ids = consequenceIds('rendering', {
      storeys: 'three-plus',
      accessRoutes: ['restricted'],
    });
    expect(ids).toContain('height-restricted-access');
  });

  it('does NOT fire for two-storey + no side access', () => {
    const ids = consequenceIds('roof-replacement', {
      storeys: 'two',
      accessRoutes: ['no-side-access'],
    });
    expect(ids).not.toContain('height-restricted-access');
  });

  it('does NOT fire for three-plus storeys with side access', () => {
    const ids = consequenceIds('roof-replacement', {
      storeys: 'three-plus',
      accessRoutes: ['side-access'],
    });
    expect(ids).not.toContain('height-restricted-access');
  });
});

describe('Consequence: rear elevation + conservatory', () => {
  it('fires when rear elevation + conservatory feature', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['rear'],
      features: ['conservatory'],
    });
    expect(ids).toContain('rear-conservatory');
  });

  it('fires when all-four elevations + conservatory', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['all-four'],
      features: ['conservatory'],
    });
    expect(ids).toContain('rear-conservatory');
  });

  it('fires when multiple elevations + conservatory', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['multiple', 'front', 'rear'],
      features: ['conservatory'],
    });
    expect(ids).toContain('rear-conservatory');
  });

  it('does NOT fire when front-only + conservatory', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['front'],
      features: ['conservatory'],
    });
    expect(ids).not.toContain('rear-conservatory');
  });

  it('does NOT fire when rear elevation + no conservatory', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['rear'],
      features: [],
    });
    expect(ids).not.toContain('rear-conservatory');
  });
});

describe('Consequence: rear elevation + narrow side access', () => {
  it('fires when rear elevation + narrow passage', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['rear'],
      accessRoutes: ['narrow-passage'],
    });
    expect(ids).toContain('rear-narrow-access');
  });

  it('fires when all-four + narrow passage', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['all-four'],
      accessRoutes: ['narrow-passage'],
    });
    expect(ids).toContain('rear-narrow-access');
  });

  it('does NOT fire when front-only + narrow passage', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['front'],
      accessRoutes: ['narrow-passage'],
    });
    expect(ids).not.toContain('rear-narrow-access');
  });
});

describe('Consequence: pavement / highway proximity', () => {
  it('fires when front work + highway proximity feature', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['front'],
      features: ['highway-proximity'],
    });
    expect(ids).toContain('pavement-highway');
  });

  it('fires when roof work + road-closure-likely access route', () => {
    const ids = consequenceIds('roof-replacement', {
      elevations: [],
      accessRoutes: ['road-closure-likely'],
    });
    expect(ids).toContain('pavement-highway');
  });

  it('fires for chimney work + highway proximity', () => {
    const ids = consequenceIds('chimney', {
      features: ['highway-proximity'],
    });
    expect(ids).toContain('pavement-highway');
  });

  it('does NOT fire when no highway signal', () => {
    const ids = consequenceIds('rendering', {
      elevations: ['front'],
      features: [],
    });
    expect(ids).not.toContain('pavement-highway');
  });
});

describe('Consequence: chimney + roof access', () => {
  it('fires for chimney work when no roof type or dormer known', () => {
    const ids = consequenceIds('chimney', {
      roofType: 'unknown',
      features: [],
    });
    expect(ids).toContain('chimney-roof-access');
  });

  it('does NOT fire when roof type is known', () => {
    const ids = consequenceIds('chimney', {
      roofType: 'slate',
      features: [],
    });
    expect(ids).not.toContain('chimney-roof-access');
  });

  it('does NOT fire for non-chimney work', () => {
    const ids = consequenceIds('rendering', {});
    expect(ids).not.toContain('chimney-roof-access');
  });
});

describe('Consequence: flat roof + edge protection', () => {
  it('fires for roof-replacement + flat roof type', () => {
    const ids = consequenceIds('roof-replacement', {
      roofType: 'flat',
    });
    expect(ids).toContain('flat-roof-edge-protection');
  });

  it('fires for roof-repair + flat roof type', () => {
    const ids = consequenceIds('roof-repair', {
      roofType: 'flat',
    });
    expect(ids).toContain('flat-roof-edge-protection');
  });

  it('does NOT fire for rendering + flat roof', () => {
    const ids = consequenceIds('rendering', {
      roofType: 'flat',
    });
    expect(ids).not.toContain('flat-roof-edge-protection');
  });

  it('does NOT fire for roof-replacement + slate roof', () => {
    const ids = consequenceIds('roof-replacement', {
      roofType: 'slate',
    });
    expect(ids).not.toContain('flat-roof-edge-protection');
  });
});

describe('Consequence: temporary roof + weather protection', () => {
  it('fires for roof-replacement + non-flat roof', () => {
    const ids = consequenceIds('roof-replacement', {
      roofType: 'slate',
    });
    expect(ids).toContain('temporary-roof-weather');
  });

  it('fires for roof-replacement + unknown roof type', () => {
    const ids = consequenceIds('roof-replacement', {
      roofType: 'unknown',
    });
    expect(ids).toContain('temporary-roof-weather');
  });

  it('does NOT fire for roof-replacement + flat roof (flat roofs handled differently)', () => {
    const ids = consequenceIds('roof-replacement', {
      roofType: 'flat',
    });
    expect(ids).not.toContain('temporary-roof-weather');
  });

  it('does NOT fire for rendering', () => {
    const ids = consequenceIds('rendering', {});
    expect(ids).not.toContain('temporary-roof-weather');
  });
});

describe('Consequence: occupied property + entrance access', () => {
  it('fires when occupied + front work', () => {
    const ids = consequenceIds('rendering', {
      occupiedStatus: 'occupied',
      elevations: ['front'],
    });
    expect(ids).toContain('occupied-entrance-access');
  });

  it('fires when occupied + window work', () => {
    const ids = consequenceIds('windows-doors', {
      occupiedStatus: 'occupied',
    });
    expect(ids).toContain('occupied-entrance-access');
  });

  it('does NOT fire when unoccupied', () => {
    const ids = consequenceIds('rendering', {
      occupiedStatus: 'unoccupied',
      elevations: ['front'],
    });
    expect(ids).not.toContain('occupied-entrance-access');
  });

  it('does NOT fire when occupied + rear-only work', () => {
    const ids = consequenceIds('rendering', {
      occupiedStatus: 'occupied',
      elevations: ['rear'],
    });
    expect(ids).not.toContain('occupied-entrance-access');
  });
});

describe('Consequence: neighbouring property + boundary', () => {
  it('fires when neighbour proximity + lateral work', () => {
    const ids = consequenceIds('rendering', {
      features: ['neighbour-proximity'],
      elevations: ['left'],
    });
    expect(ids).toContain('neighbour-boundary');
  });

  it('fires when neighbour proximity + rendering (even without explicit elevation)', () => {
    const ids = consequenceIds('rendering', {
      features: ['neighbour-proximity'],
    });
    expect(ids).toContain('neighbour-boundary');
  });

  it('fires when neighbour proximity + repointing', () => {
    const ids = consequenceIds('repointing', {
      features: ['neighbour-proximity'],
    });
    expect(ids).toContain('neighbour-boundary');
  });

  it('does NOT fire when no neighbour proximity', () => {
    const ids = consequenceIds('rendering', {
      features: [],
      elevations: ['left'],
    });
    expect(ids).not.toContain('neighbour-boundary');
  });
});

describe('Consequence: commercial / public access', () => {
  it('fires for commercial site type', () => {
    const ids = consequenceIds('rendering', {
      siteType: 'commercial',
    });
    expect(ids).toContain('commercial-public-access');
  });

  it('fires for retail site type', () => {
    const ids = consequenceIds('rendering', {
      siteType: 'retail',
    });
    expect(ids).toContain('commercial-public-access');
  });

  it('fires for office site type', () => {
    const ids = consequenceIds('rendering', {
      siteType: 'office',
    });
    expect(ids).toContain('commercial-public-access');
  });

  it('does NOT fire for domestic site type', () => {
    const ids = consequenceIds('rendering', {
      siteType: 'domestic',
    });
    expect(ids).not.toContain('commercial-public-access');
  });
});

describe('Consequence: heritage / listed building + attachment', () => {
  it('fires for listed building type', () => {
    const ids = consequenceIds('rendering', {
      buildingType: 'listed',
    });
    expect(ids).toContain('heritage-attachment');
  });

  it('fires for heritage site type', () => {
    const ids = consequenceIds('rendering', {
      siteType: 'heritage',
    });
    expect(ids).toContain('heritage-attachment');
  });

  it('does NOT fire for standard domestic', () => {
    const ids = consequenceIds('rendering', {
      buildingType: 'semi-detached',
      siteType: 'domestic',
    });
    expect(ids).not.toContain('heritage-attachment');
  });
});

describe('Consequence: extension interface', () => {
  it('fires for extension work', () => {
    const ids = consequenceIds('extension', {});
    expect(ids).toContain('extension-interface');
  });

  it('fires for loft conversion', () => {
    const ids = consequenceIds('loft-conversion', {});
    expect(ids).toContain('extension-interface');
  });

  it('does NOT fire for rendering', () => {
    const ids = consequenceIds('rendering', {});
    expect(ids).not.toContain('extension-interface');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. CONSEQUENCE QUESTION PRIORITY OVER GENERIC QUESTIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Consequence questions take priority over generic questions', () => {
  it('rear + conservatory → asks about conservatory width, not generic storeys', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need the back of my house scaffolded for rendering.");
    const t2 = addTurn(s, "There is a conservatory across the whole back.");
    // The consequence question about conservatory width should take priority
    // over the generic "how many storeys" question
    const q = t2.result.nextQuestion;
    expect(q).not.toBeNull();
    if (q) {
      expect(q.question.toLowerCase()).toMatch(/conservatory|width|full width/);
    }
  });

  it('rear + narrow passage → asks about passage width, not generic building type', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need the rear of my house rendered.");
    const t2 = addTurn(s, "There is a narrow side passage.");
    const q = t2.result.nextQuestion;
    expect(q).not.toBeNull();
    if (q) {
      expect(q.question.toLowerCase()).toMatch(/passage|wide|narrow|width/);
    }
  });

  it('chimney work → asks about chimney position / roof type, not generic storeys', () => {
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "I need scaffolding for the chimney.");
    const q = t1.result.nextQuestion;
    expect(q).not.toBeNull();
    if (q) {
      // Should ask about chimney scope or chimney/roof type, not generic storeys
      expect(q.question.toLowerCase()).toMatch(/chimney|ridge|roof|pitched|flat/);
    }
  });

  it('pavement proximity → asks about pavement, not generic access routes', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need the front of my house scaffolded for rendering.");
    const t2 = addTurn(s, "The house is directly onto the pavement.");
    const q = t2.result.nextQuestion;
    expect(q).not.toBeNull();
    if (q) {
      expect(q.question.toLowerCase()).toMatch(/pavement|footpath|highway|road/);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. PROACTIVE INTELLIGENCE
// ═══════════════════════════════════════════════════════════════════════════════

describe('Proactive intelligence — noticing what the customer has not mentioned', () => {
  it('notices conservatory relevance when rear scaffold is mentioned', () => {
    const s = fresh();
    addTurn(s, "I need the rear of my two-storey semi-detached scaffolded for rendering.");
    const t2 = addTurn(s, "There is a conservatory at the back.");
    // Should have a consequence about the conservatory
    expect(t2.result.consequences.some(c => c.id === 'rear-conservatory')).toBe(true);
  });

  it('notices highway relevance when front scaffold is mentioned on a road-fronting property', () => {
    const s = fresh();
    addTurn(s, "I need the front of my house scaffolded.");
    const t2 = addTurn(s, "The house is on a main road with a pavement directly in front.");
    expect(t2.result.consequences.some(c => c.id === 'pavement-highway')).toBe(true);
  });

  it('notices temporary roof relevance for roof replacement', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for a full roof replacement on my semi-detached.");
    // Should have temporary-roof-weather consequence
    expect(t1.result.consequences.some(c => c.id === 'temporary-roof-weather')).toBe(true);
  });

  it('notices access difficulty for three-storey + no side access', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for roof repairs.");
    addTurn(s, "It's a three-storey house.");
    const t3 = addTurn(s, "There is no side access.");
    expect(t3.result.consequences.some(c => c.id === 'height-restricted-access')).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. DYNAMIC QUESTION SELECTION — DIFFERENT JOBS, DIFFERENT PATHS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Different job types produce different conversation paths', () => {
  it('chimney job asks about chimney scope, not elevations', () => {
    // Use a session with location known so location question doesn't interfere
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "I need scaffolding for the chimney.");
    const q = t1.result.nextQuestion;
    expect(q?.field).not.toBe('elevations');
    // Should ask about chimney scope or chimney position
    if (q) {
      expect(['chimney-scope', 'storeys', 'access-routes'].includes(q.field) ||
        q.question.toLowerCase().includes('chimney')).toBe(true);
    }
  });

  it('rendering job asks about elevations first (when location known)', () => {
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "I need scaffolding for rendering my semi-detached house.");
    const q = t1.result.nextQuestion;
    // For rendering with known building type and location, elevations should be first
    expect(q?.field).toBe('elevations');
  });

  it('roof replacement asks about storeys or temporary roof first (when location known)', () => {
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "I need scaffolding for a full roof replacement.");
    const q = t1.result.nextQuestion;
    // Roof replacement may ask about temporary roof (consequence) or storeys
    expect(['storeys', 'temporary-roof-needed'].includes(q?.field ?? '') ||
      (q?.field ?? '').startsWith('consequence:')).toBe(true);
  });

  it('extension job asks about extension scope (when location known)', () => {
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "I need scaffolding for a rear extension.");
    const q = t1.result.nextQuestion;
    // May ask extension-scope or consequence question (extension-interface)
    expect(q?.field === 'extension-scope' || (q?.field ?? '').startsWith('consequence:')).toBe(true);
  });

  it('window job asks about window scope (when location known)', () => {
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "I need scaffolding for window replacement.");
    const q = t1.result.nextQuestion;
    expect(q?.field).toBe('window-scope');
  });

  it('emergency job goes straight to human contact, no questions', () => {
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "Storm damage — the roof has collapsed, it's dangerous.");
    expect(t1.result.recommendHumanContact).toBe(true);
    expect(t1.result.nextQuestion).toBeNull();
  });

  it('commercial construction recommends human contact', () => {
    const result = interpret("I need scaffolding for a commercial office block construction.");
    expect(result.recommendHumanContact).toBe(true);
  });

  it('scaffolding hire asks about storeys and elevations', () => {
    const result = interpret("I need to hire some scaffolding.");
    const q = result.nextQuestion;
    expect(q).not.toBeNull();
    // Should ask work type, location, or storeys
    expect(['work-type', 'location', 'storeys', 'elevations'].includes(q?.field ?? '')).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. JOB SUMMARY ACCURACY
// ═══════════════════════════════════════════════════════════════════════════════

describe('buildJobSummary — only stated facts, natural language', () => {
  it('returns null when only work type is known', () => {
    const summary = buildJobSummary('rendering', emptyScope());
    expect(summary).toBeNull();
  });

  it('returns null when work is unknown', () => {
    const summary = buildJobSummary('unknown', emptyScope());
    expect(summary).toBeNull();
  });

  it('includes work type and building type when both known', () => {
    const scope = { ...emptyScope(), buildingType: 'semi-detached' as const };
    const summary = buildJobSummary('rendering', scope);
    expect(summary).not.toBeNull();
    expect(summary?.toLowerCase()).toContain('rendering');
    expect(summary?.toLowerCase()).toContain('semi-detached');
  });

  it('includes storeys when known', () => {
    const scope = { ...emptyScope(), buildingType: 'detached' as const, storeys: 'two' as const };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.toLowerCase()).toContain('two-storey');
    expect(summary?.toLowerCase()).toContain('detached');
  });

  it('includes elevation when known', () => {
    const scope = { ...emptyScope(), buildingType: 'semi-detached' as const, elevations: ['rear'] as never };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.toLowerCase()).toContain('rear');
  });

  it('includes conservatory feature when present', () => {
    const scope = {
      ...emptyScope(),
      buildingType: 'semi-detached' as const,
      elevations: ['rear'] as never,
      features: ['conservatory'] as never,
    };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.toLowerCase()).toContain('conservatory');
  });

  it('includes narrow passage access when present', () => {
    const scope = {
      ...emptyScope(),
      buildingType: 'semi-detached' as const,
      elevations: ['rear'] as never,
      accessRoutes: ['narrow-passage'] as never,
    };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.toLowerCase()).toContain('narrow');
  });

  it('includes location name when provided', () => {
    const scope = { ...emptyScope(), buildingType: 'detached' as const };
    const summary = buildJobSummary('rendering', scope, true, 'Dartford');
    expect(summary?.toLowerCase()).toContain('dartford');
  });

  it('includes occupied status when known', () => {
    const scope = { ...emptyScope(), buildingType: 'semi-detached' as const, occupiedStatus: 'occupied' as const };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.toLowerCase()).toContain('occupied');
  });

  it('includes roof type for roof work', () => {
    const scope = { ...emptyScope(), buildingType: 'detached' as const, roofType: 'slate' as const };
    const summary = buildJobSummary('roof-replacement', scope);
    expect(summary?.toLowerCase()).toContain('slate');
  });

  it('does NOT include roof type for non-roof work', () => {
    const scope = { ...emptyScope(), buildingType: 'detached' as const, roofType: 'slate' as const };
    const summary = buildJobSummary('rendering', scope);
    // Slate roof should not appear in a rendering summary
    expect(summary?.toLowerCase()).not.toContain('slate');
  });

  it('ends with a full stop', () => {
    const scope = { ...emptyScope(), buildingType: 'semi-detached' as const };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.endsWith('.')).toBe(true);
  });

  it('starts with "So, you\'re looking at"', () => {
    const scope = { ...emptyScope(), buildingType: 'semi-detached' as const };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.startsWith("So, you're looking at")).toBe(true);
  });
});

describe('Job summary in multi-turn conversation', () => {
  it('summary grows as more facts are added', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need the rear of my house scaffolded for rendering.");
    const t2 = addTurn(s, "It's a two-storey semi-detached.");
    const t3 = addTurn(s, "There is a conservatory across the back.");

    // t1: work + elevation known → summary should exist
    expect(t1.result.jobSummary).not.toBeNull();
    // t3: more facts → summary should include conservatory
    expect(t3.result.jobSummary?.toLowerCase()).toContain('conservatory');
    expect(t3.result.jobSummary?.toLowerCase()).toContain('semi-detached');
    expect(t3.result.jobSummary?.toLowerCase()).toContain('two-storey');
  });

  it('summary only contains stated facts — never invents details', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for rendering.");
    // Only work type known — no building type, no elevation
    // Summary should be null (not enough facts)
    expect(t1.result.jobSummary).toBeNull();
  });

  it('summary includes location name when session has location', () => {
    const s = createConversation(true, 'Maidstone');
    const t1 = addTurn(s, "I need the front of my semi-detached rendered.");
    expect(t1.result.jobSummary?.toLowerCase()).toContain('maidstone');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. CORRECTION HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

describe('Correction handling — customer corrects a stated fact', () => {
  it('corrects storeys when customer says "actually three storeys"', () => {
    const s = fresh();
    addTurn(s, "It's a two-storey semi-detached house.");
    addTurn(s, "I need the roof replaced.");
    addTurn(s, "Sorry, it's actually three storeys.");

    expect(s.scope.storeys).toBe('three-plus');
    expect(s.corrections.length).toBeGreaterThan(0);
    expect(s.corrections[0].field).toBe('storeys');
    expect(s.corrections[0].oldValue).toBe('two');
    expect(s.corrections[0].newValue).toBe('three-plus');
  });

  it('corrects storeys when customer says "wait, it\'s actually two storeys"', () => {
    const s = fresh();
    addTurn(s, "It's a three-storey house.");
    addTurn(s, "Wait, it's actually two storeys.");

    expect(s.scope.storeys).toBe('two');
  });

  it('corrects building type when customer says "actually it\'s detached"', () => {
    const s = fresh();
    addTurn(s, "I've got a semi-detached house.");
    addTurn(s, "Actually it's detached.");

    expect(s.scope.buildingType).toBe('detached');
    expect(s.corrections.some(c => c.field === 'buildingType')).toBe(true);
  });

  it('records the old and new values in the correction', () => {
    const s = fresh();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "Sorry, it's actually three storeys.");

    const correction = s.corrections.find(c => c.field === 'storeys');
    expect(correction).toBeDefined();
    expect(correction?.oldValue).toBe('two');
    expect(correction?.newValue).toBe('three-plus');
  });

  it('uses the corrected value in subsequent reasoning', () => {
    const s = fresh();
    addTurn(s, "I need the roof replaced on my two-storey house.");
    addTurn(s, "Sorry, it's actually three storeys.");
    const t3 = addTurn(s, "Front elevation only.");

    // After correction, scope should reflect three-plus
    expect(t3.result.scope.storeys).toBe('three-plus');
  });

  it('does NOT record a correction when no correction signal is present', () => {
    const s = fresh();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "I need the roof replaced.");

    expect(s.corrections.length).toBe(0);
  });

  it('does NOT record a correction when the new value matches the old value', () => {
    const s = fresh();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "Actually it's two storeys.");

    expect(s.corrections.length).toBe(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. NO INVENTED FACTS
// ═══════════════════════════════════════════════════════════════════════════════

describe('No invented facts', () => {
  it('summary does not mention building type when not stated', () => {
    const scope = { ...emptyScope(), storeys: 'two' as const };
    const summary = buildJobSummary('rendering', scope);
    // Should not mention specific building types
    expect(summary?.toLowerCase()).not.toContain('semi-detached');
    expect(summary?.toLowerCase()).not.toContain('detached');
    expect(summary?.toLowerCase()).not.toContain('terraced');
  });

  it('summary does not mention access when not stated', () => {
    const scope = { ...emptyScope(), buildingType: 'semi-detached' as const };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.toLowerCase()).not.toContain('narrow');
    expect(summary?.toLowerCase()).not.toContain('no side access');
    expect(summary?.toLowerCase()).not.toContain('passage');
  });

  it('summary does not mention features when not stated', () => {
    const scope = { ...emptyScope(), buildingType: 'detached' as const };
    const summary = buildJobSummary('rendering', scope);
    expect(summary?.toLowerCase()).not.toContain('conservatory');
    expect(summary?.toLowerCase()).not.toContain('extension');
    expect(summary?.toLowerCase()).not.toContain('garage');
  });

  it('consequence notes use hedged language', () => {
    const consequences = detectConsequences('rendering', {
      ...emptyScope(),
      elevations: ['rear'],
      features: ['conservatory'],
    });
    const conservatoryConsequence = consequences.find(c => c.id === 'rear-conservatory');
    expect(conservatoryConsequence).toBeDefined();
    // Note should use hedged language
    const note = conservatoryConsequence?.note.toLowerCase() ?? '';
    expect(note).toMatch(/may|could|might|can|would need/);
    // Note should NOT claim a definite solution
    expect(note).not.toMatch(/will definitely|is definitely|must be|has to be/);
  });

  it('consequence notes never claim a site inspection has been done', () => {
    const consequences = detectConsequences('roof-replacement', {
      ...emptyScope(),
      storeys: 'three-plus',
      accessRoutes: ['no-side-access'],
    });
    for (const c of consequences) {
      expect(c.note.toLowerCase()).not.toContain('inspected');
      expect(c.note.toLowerCase()).not.toContain('we have inspected');
      expect(c.note.toLowerCase()).not.toContain('site visit');
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. NO FALSE CERTAINTY — HEDGED LANGUAGE
// ═══════════════════════════════════════════════════════════════════════════════

describe('No false certainty in consequence notes', () => {
  it('height + restricted access note uses hedged language', () => {
    const consequences = detectConsequences('roof-replacement', {
      ...emptyScope(),
      storeys: 'three-plus',
      accessRoutes: ['no-side-access'],
    });
    const c = consequences.find(c => c.id === 'height-restricted-access');
    expect(c?.note.toLowerCase()).toMatch(/may|could|might|can|would/);
  });

  it('pavement / highway note uses hedged language', () => {
    const consequences = detectConsequences('rendering', {
      ...emptyScope(),
      elevations: ['front'],
      features: ['highway-proximity'],
    });
    const c = consequences.find(c => c.id === 'pavement-highway');
    expect(c?.note.toLowerCase()).toMatch(/usually|may|typically|often|can/);
  });

  it('heritage attachment note uses hedged language', () => {
    const consequences = detectConsequences('rendering', {
      ...emptyScope(),
      buildingType: 'listed',
    });
    const c = consequences.find(c => c.id === 'heritage-attachment');
    expect(c?.note.toLowerCase()).toMatch(/may|could|might|can/);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 9. NATURAL CONVERSATIONAL PROGRESSION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Natural conversational progression', () => {
  it('does not ask the same question twice', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need the rear of my house rendered.");
    addTurn(s, "It's two storeys.");
    const t3 = addTurn(s, "Semi-detached.");

    // storeys was answered — should not ask again
    const storey_asked_count = s.turns.filter(t =>
      t.result.nextQuestion?.field === 'storeys'
    ).length;
    expect(storey_asked_count).toBeLessThanOrEqual(1);

    // t3 should not ask about storeys again
    expect(t3.result.nextQuestion?.field).not.toBe('storeys');
  });

  it('progresses to the next most useful question after each answer', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need the rear of my house rendered.");
    // First question: "rear" is already extracted from the input, so elevations is known.
    // Next question should be storeys or a consequence question.
    const t1 = s.turns[0];
    expect(t1.result.nextQuestion).not.toBeNull();

    addTurn(s, "Two storeys.");
    // After storeys: building type or access or consequence question
    const t2 = s.turns[1];
    if (t2.result.nextQuestion) {
      expect(['building-type', 'access-routes'].includes(t2.result.nextQuestion.field) ||
        t2.result.nextQuestion.field.startsWith('consequence:')).toBe(true);
    }
  });

  it('consequence question takes priority over generic question mid-conversation', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need the rear of my house rendered.");
    addTurn(s, "Rear only.");
    // Now add conservatory — consequence question should take priority
    const t3 = addTurn(s, "There is a conservatory across the back.");
    const q = t3.result.nextQuestion;
    // Should ask about conservatory, not generic storeys
    if (q) {
      expect(q.question.toLowerCase()).toMatch(/conservatory|width|full width/);
    }
  });

  it('confidence increases as more facts are provided', () => {
    const s = createConversation(true, 'Dartford');
    const t1 = addTurn(s, "I need scaffolding for rendering.");
    const t2 = addTurn(s, "It's a two-storey semi-detached.");
    const t3 = addTurn(s, "Front and rear elevations.");
    const t4 = addTurn(s, "Side access available.");

    // Confidence should be low → medium → medium/high as facts accumulate
    expect(t1.result.confidence).toBe('low');
    expect(['medium', 'high'].includes(t3.result.confidence)).toBe(true);
    expect(['medium', 'high'].includes(t4.result.confidence)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 10. APPROPRIATE HANDOFF TO CONTACT FORM
// ═══════════════════════════════════════════════════════════════════════════════

describe('Appropriate handoff to contact form', () => {
  it('recommends human contact for emergency', () => {
    const result = interpret("Storm damage — the roof has collapsed.");
    expect(result.recommendHumanContact).toBe(true);
    expect(result.confidence).toBe('emergency');
  });

  it('recommends human contact for listed building', () => {
    const result = interpret("It's a Grade II listed building. I need the roof replaced.");
    expect(result.recommendHumanContact).toBe(true);
  });

  it('recommends human contact for commercial construction', () => {
    const result = interpret("I need scaffolding for a commercial office block.");
    expect(result.recommendHumanContact).toBe(true);
  });

  it('recommends human contact for school', () => {
    const result = interpret("It's a primary school. We need the roof replaced.");
    expect(result.recommendHumanContact).toBe(true);
  });

  it('does NOT recommend human contact for standard domestic job', () => {
    const result = interpret("I need scaffolding for rendering my semi-detached house.");
    expect(result.recommendHumanContact).toBe(false);
  });

  it('high confidence reached for well-described domestic job', () => {
    const s = fresh();
    addTurn(s, "I need the front and rear of my two-storey semi-detached rendered.");
    addTurn(s, "There is side access on the left.");
    const t3 = addTurn(s, "The property is in Dartford.");
    // Should reach medium or high confidence
    expect(['medium', 'high'].includes(t3.result.confidence)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 11. CONSEQUENCE SUPPRESSION — SAME CONSEQUENCE NOT REPEATED
// ═══════════════════════════════════════════════════════════════════════════════

describe('Consequence suppression', () => {
  it('consequence follow-up question is not repeated after being asked', () => {
    const s = createConversation(true, 'Dartford');
    addTurn(s, "I need the rear of my house rendered.");
    addTurn(s, "There is a conservatory across the back.");
    // First time: consequence question about conservatory should appear
    const t2 = s.turns[1];
    const q2 = t2.result.nextQuestion;
    expect(q2?.question.toLowerCase()).toMatch(/conservatory|width/);

    // Second time: consequence question should be suppressed
    const t3 = addTurn(s, "It's two storeys.");
    const q3 = t3.result.nextQuestion;
    // Should NOT ask about conservatory again
    if (q3) {
      expect(q3.question.toLowerCase()).not.toMatch(/conservatory width/);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 12. REALISTIC MULTI-TURN SCENARIOS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Scenario: rear rendering with conservatory and narrow access', () => {
  it('captures all facts and produces a complete summary', () => {
    const s = fresh();
    addTurn(s, "I need the back of my two-storey house scaffolded for rendering.");
    addTurn(s, "There is a conservatory across the whole back.");
    addTurn(s, "There is a narrow side passage on the left.");
    addTurn(s, "It's a semi-detached house.");

    expect(s.scope.work ?? s.work).toBe('rendering');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.features).toContain('conservatory');
    expect(s.scope.accessRoutes).toContain('narrow-passage');

    const summary = getConversationSummary(s);
    expect(summary.jobSummary?.toLowerCase()).toContain('rendering');
    expect(summary.jobSummary?.toLowerCase()).toContain('semi-detached');
    expect(summary.jobSummary?.toLowerCase()).toContain('conservatory');
    expect(summary.jobSummary?.toLowerCase()).toContain('narrow');
  });
});

describe('Scenario: roof repairs on three-storey house directly onto pavement', () => {
  it('detects height + highway consequences', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for roof repairs.");
    addTurn(s, "It's a three-storey house.");
    const t3 = addTurn(s, "The front is directly onto a pavement.");

    const ids = t3.result.consequences.map(c => c.id);
    expect(ids).toContain('pavement-highway');
  });

  it('asks about pavement proactively', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for roof repairs.");
    addTurn(s, "It's a three-storey house.");
    const t3 = addTurn(s, "The front is directly onto a pavement.");
    const q = t3.result.nextQuestion;
    if (q) {
      expect(q.question.toLowerCase()).toMatch(/pavement|footpath|highway|road/);
    }
  });
});

describe('Scenario: chimney scaffolding', () => {
  it('asks about chimney position and roof type', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need the chimney scaffolded.");
    const q = t1.result.nextQuestion;
    expect(q).not.toBeNull();
    if (q) {
      // Should ask about chimney scope or chimney/roof type
      expect(q.question.toLowerCase()).toMatch(/chimney|ridge|roof|pitched|flat/);
    }
  });

  it('does not follow generic house-scaffold script', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need the chimney scaffolded.");
    // Should NOT ask about elevations (which sides) — chimney is a specific access point
    expect(t1.result.nextQuestion?.field).not.toBe('elevations');
  });
});

describe('Scenario: occupied property with front scaffold', () => {
  it('detects occupied + entrance access consequence', () => {
    const s = fresh();
    addTurn(s, "I need the front of my house scaffolded for rendering.");
    const t2 = addTurn(s, "We live there so we'll be in during the works.");

    const ids = t2.result.consequences.map(c => c.id);
    expect(ids).toContain('occupied-entrance-access');
  });

  it('asks about entrance access when occupied + front work', () => {
    const s = fresh();
    addTurn(s, "I need the front of my house scaffolded for rendering.");
    const t2 = addTurn(s, "We live there so we'll be in during the works.");
    const q = t2.result.nextQuestion;
    if (q) {
      expect(q.question.toLowerCase()).toMatch(/entrance|access|front/);
    }
  });
});

describe('Scenario: customer correction mid-conversation', () => {
  it('updates scope and uses corrected value in summary', () => {
    const s = fresh();
    addTurn(s, "I need the roof replaced on my two-storey detached house.");
    addTurn(s, "Sorry, it's actually three storeys.");
    const t3 = addTurn(s, "Front elevation only.");

    expect(s.scope.storeys).toBe('three-plus');
    expect(t3.result.jobSummary?.toLowerCase()).toContain('three');
    expect(t3.result.jobSummary?.toLowerCase()).not.toContain('two-storey');
  });
});

describe('Scenario: heritage / listed building', () => {
  it('detects heritage attachment consequence', () => {
    const s = fresh();
    const t1 = addTurn(s, "It's a Grade II listed building. I need the roof replaced.");
    expect(t1.result.consequences.some(c => c.id === 'heritage-attachment')).toBe(true);
  });

  it('recommends human contact for listed building', () => {
    const s = fresh();
    const t1 = addTurn(s, "It's a Grade II listed building. I need the roof replaced.");
    expect(t1.result.recommendHumanContact).toBe(true);
  });
});

describe('Scenario: extension with existing building interface', () => {
  it('detects extension interface consequence', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for a rear extension.");
    expect(t1.result.consequences.some(c => c.id === 'extension-interface')).toBe(true);
  });

  it('asks about extension scope', () => {
    const s = fresh();
    const t1 = addTurn(s, "I need scaffolding for a rear extension.");
    // Consequence question (extension-interface) takes priority over extension-scope
    expect(t1.result.nextQuestion?.field === 'extension-scope' ||
      (t1.result.nextQuestion?.field ?? '').startsWith('consequence:')).toBe(true);
  });
});
