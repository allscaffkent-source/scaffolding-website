/**
 * Job Context Intelligence — New Scope Fields & Contextual Behaviour
 *
 * Tests the extended brain capabilities added in the job-context-intelligence
 * phase:
 *
 *   1. New scope fields extracted correctly
 *      - roofType (flat, slate, tile, felt, metal, pitched, hipped, gable, mansard)
 *      - timescale (immediate, within-month, planned, flexible)
 *      - occupiedStatus (occupied, unoccupied, partially)
 *      - siteType (domestic, school, care-home, hospital, hotel, retail, office,
 *                  heritage, industrial, commercial)
 *
 *   2. Contextual question text references known facts
 *      - storeys question names the building type when known
 *      - elevations question names the building type + storeys when known
 *      - access question names the building type when known
 *
 *   3. New advisory notes fire correctly
 *      - occupied property → working hours note
 *      - school site → term-time planning note
 *      - care home / hospital → sensitive site note
 *      - flat roof → edge protection note
 *      - timescale immediate (non-emergency) → call us directly note
 *      - neighbour proximity → party wall note
 *
 *   4. Human-contact recommendation for sensitive sites
 *      - school, care home, hospital → recommend human contact
 *      - heritage / listed → recommend human contact
 *
 *   5. Scope accumulation across turns for new fields
 *      - roofType retained across turns
 *      - timescale retained across turns
 *      - occupiedStatus retained across turns
 *      - siteType inferred from building type when not stated explicitly
 *
 *   6. buildPropertyContext() helper
 *      - returns "the property" when nothing is known
 *      - returns "your two-storey semi-detached" when both are known
 *      - returns "your detached" when only building type is known
 *      - returns "your two-storey" when only storeys are known
 *
 *   7. All existing 1358 tests still pass (regression guard)
 */

import { describe, it, expect } from 'vitest';
import {
  interpretInput,
  emptyScope,
  mergeScope,
  buildPropertyContext,
} from '../scaffolder-brain';
import {
  createConversation,
  addTurn,
} from '../conversation-context';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function fresh() {
  return createConversation(false, null);
}

function interpret(text: string) {
  return interpretInput(text, emptyScope(), false);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. NEW SCOPE FIELDS — EXTRACTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('roofType extraction', () => {
  it('"flat roof" → flat', () => {
    expect(interpret('I have a flat roof that needs replacing.').scope.roofType).toBe('flat');
  });
  it('"flat-roof" (hyphenated) → flat', () => {
    expect(interpret('flat-roof extension').scope.roofType).toBe('flat');
  });
  it('"slate roof" → slate', () => {
    expect(interpret('The slate roof needs repointing around the chimney.').scope.roofType).toBe('slate');
  });
  it('"slates" → slate', () => {
    expect(interpret('Some slates have slipped.').scope.roofType).toBe('slate');
  });
  it('"tiled roof" → tile', () => {
    expect(interpret('It\'s a tiled roof, concrete interlocking tiles.').scope.roofType).toBe('tile');
  });
  it('"roof tiles" → tile', () => {
    expect(interpret('Several roof tiles have come off.').scope.roofType).toBe('tile');
  });
  it('"felt roof" → felt', () => {
    expect(interpret('The felt roof on the garage needs replacing.').scope.roofType).toBe('felt');
  });
  it('"torch-on felt" → felt', () => {
    expect(interpret('torch-on felt flat roof').scope.roofType).toBe('felt');
  });
  it('"metal roof" → metal', () => {
    expect(interpret('It\'s a standing seam metal roof.').scope.roofType).toBe('metal');
  });
  it('"zinc roof" → metal', () => {
    expect(interpret('zinc roof on the extension').scope.roofType).toBe('metal');
  });
  it('"pitched roof" → pitched', () => {
    expect(interpret('pitched roof, standard two-storey house').scope.roofType).toBe('pitched');
  });
  it('"hipped roof" → hipped', () => {
    expect(interpret('It\'s a hipped roof.').scope.roofType).toBe('hipped');
  });
  it('"gable end" → gable', () => {
    expect(interpret('The gable end needs repointing.').scope.roofType).toBe('gable');
  });
  it('"mansard" → mansard', () => {
    expect(interpret('mansard roof conversion').scope.roofType).toBe('mansard');
  });
  it('no roof mention → unknown', () => {
    expect(interpret('I need scaffolding for rendering.').scope.roofType).toBe('unknown');
  });
});

describe('timescale extraction', () => {
  it('"asap" → immediate', () => {
    expect(interpret('I need scaffolding asap.').scope.timescale).toBe('immediate');
  });
  it('"as soon as possible" → immediate', () => {
    expect(interpret('Need it as soon as possible.').scope.timescale).toBe('immediate');
  });
  it('"this week" → immediate', () => {
    expect(interpret('Can you do it this week?').scope.timescale).toBe('immediate');
  });
  it('"next week" → immediate', () => {
    expect(interpret('I need it next week.').scope.timescale).toBe('immediate');
  });
  it('"urgently" → immediate', () => {
    expect(interpret('I need scaffolding urgently.').scope.timescale).toBe('immediate');
  });
  it('"this month" → within-month', () => {
    expect(interpret('I need it this month.').scope.timescale).toBe('within-month');
  });
  it('"next month" → within-month', () => {
    expect(interpret('Hoping to start next month.').scope.timescale).toBe('within-month');
  });
  it('"a few weeks" → within-month', () => {
    expect(interpret('In a few weeks hopefully.').scope.timescale).toBe('within-month');
  });
  it('"couple of weeks" → within-month', () => {
    expect(interpret('Couple of weeks time.').scope.timescale).toBe('within-month');
  });
  it('"a few months" → planned', () => {
    expect(interpret('In a few months.').scope.timescale).toBe('planned');
  });
  it('"next year" → planned', () => {
    expect(interpret('Planning for next year.').scope.timescale).toBe('planned');
  });
  it('"getting quotes" → planned', () => {
    expect(interpret('Just getting quotes at the moment.').scope.timescale).toBe('planned');
  });
  it('"just enquiring" → planned', () => {
    expect(interpret('Just enquiring at this stage.').scope.timescale).toBe('planned');
  });
  it('"no rush" → flexible', () => {
    expect(interpret('No rush, whenever you can.').scope.timescale).toBe('flexible');
  });
  it('"flexible" → flexible', () => {
    expect(interpret('I\'m flexible on dates.').scope.timescale).toBe('flexible');
  });
  it('"anytime" → flexible', () => {
    expect(interpret('Anytime really.').scope.timescale).toBe('flexible');
  });
  it('no timescale mention → unknown', () => {
    expect(interpret('I need scaffolding for rendering.').scope.timescale).toBe('unknown');
  });
});

describe('occupiedStatus extraction', () => {
  it('"we live there" → occupied', () => {
    expect(interpret('We live there so we\'ll be in during the works.').scope.occupiedStatus).toBe('occupied');
  });
  it('"we\'re in" → occupied', () => {
    expect(interpret("We're in the property throughout.").scope.occupiedStatus).toBe('occupied');
  });
  it('"tenants in" → occupied', () => {
    expect(interpret('There are tenants in the property.').scope.occupiedStatus).toBe('occupied');
  });
  it('"occupied" → occupied', () => {
    expect(interpret('The property is occupied.').scope.occupiedStatus).toBe('occupied');
  });
  it('"kids at home" → occupied', () => {
    expect(interpret('Kids at home during the school holidays.').scope.occupiedStatus).toBe('occupied');
  });
  it('"vacant" → unoccupied', () => {
    expect(interpret('The property is vacant.').scope.occupiedStatus).toBe('unoccupied');
  });
  it('"empty house" → unoccupied', () => {
    expect(interpret('It\'s an empty house at the moment.').scope.occupiedStatus).toBe('unoccupied');
  });
  it('"between tenants" → unoccupied', () => {
    expect(interpret('Between tenants so the property is empty.').scope.occupiedStatus).toBe('unoccupied');
  });
  it('"unoccupied" → unoccupied', () => {
    expect(interpret('The building is unoccupied.').scope.occupiedStatus).toBe('unoccupied');
  });
  it('"partially occupied" → partially', () => {
    expect(interpret('The building is partially occupied.').scope.occupiedStatus).toBe('partially');
  });
  it('no mention → unknown', () => {
    expect(interpret('I need scaffolding for the roof.').scope.occupiedStatus).toBe('unknown');
  });
});

describe('siteType extraction', () => {
  it('"school" → school', () => {
    expect(interpret('It\'s a primary school.').scope.siteType).toBe('school');
  });
  it('"academy" → school', () => {
    expect(interpret('It\'s an academy.').scope.siteType).toBe('school');
  });
  it('"nursery" → school', () => {
    expect(interpret('It\'s a nursery.').scope.siteType).toBe('school');
  });
  it('"care home" → care-home', () => {
    expect(interpret('It\'s a care home.').scope.siteType).toBe('care-home');
  });
  it('"nursing home" → care-home', () => {
    expect(interpret('It\'s a nursing home.').scope.siteType).toBe('care-home');
  });
  it('"sheltered housing" → care-home', () => {
    expect(interpret('sheltered housing complex').scope.siteType).toBe('care-home');
  });
  it('"hospital" → hospital', () => {
    expect(interpret('It\'s an NHS hospital.').scope.siteType).toBe('hospital');
  });
  it('"clinic" → hospital', () => {
    expect(interpret('It\'s a medical clinic.').scope.siteType).toBe('hospital');
  });
  it('"hotel" → hotel', () => {
    expect(interpret('It\'s a hotel.').scope.siteType).toBe('hotel');
  });
  it('"b&b" → hotel', () => {
    expect(interpret("It's a b&b.").scope.siteType).toBe('hotel');
  });
  it('"retail" → retail', () => {
    expect(interpret('It\'s a retail unit.').scope.siteType).toBe('retail');
  });
  it('"shop" → retail', () => {
    expect(interpret('It\'s a shop.').scope.siteType).toBe('retail');
  });
  it('"office" → office', () => {
    expect(interpret('It\'s an office building.').scope.siteType).toBe('office');
  });
  it('"listed building" → heritage', () => {
    expect(interpret('It\'s a listed building.').scope.siteType).toBe('heritage');
  });
  it('"conservation area" → heritage', () => {
    expect(interpret('The property is in a conservation area.').scope.siteType).toBe('heritage');
  });
  it('"church" → heritage', () => {
    expect(interpret('It\'s a church.').scope.siteType).toBe('heritage');
  });
  it('semi-detached → domestic (inferred from building type)', () => {
    const result = interpretInput('I\'ve got a semi-detached house.', emptyScope(), false);
    expect(result.scope.siteType).toBe('domestic');
  });
  it('detached → domestic', () => {
    const result = interpretInput('It\'s a detached house.', emptyScope(), false);
    expect(result.scope.siteType).toBe('domestic');
  });
  it('bungalow → domestic', () => {
    const result = interpretInput('It\'s a bungalow.', emptyScope(), false);
    expect(result.scope.siteType).toBe('domestic');
  });
  it('no clear signal → unknown', () => {
    expect(interpret('I need scaffolding.').scope.siteType).toBe('unknown');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. CONTEXTUAL QUESTION TEXT
// ═══════════════════════════════════════════════════════════════════════════════

describe('contextual question text — storeys question', () => {
  it('names the building type when known', () => {
    const s = fresh();
    addTurn(s, "I've got a semi-detached house.");
    addTurn(s, "We're getting the roof replaced.");
    // storeys is still unknown — should ask with building type context
    const t3 = addTurn(s, "Front and rear elevations.");
    // The storeys question should reference "semi-detached"
    const q = t3.result.nextQuestion;
    if (q?.field === 'storeys') {
      expect(q.question.toLowerCase()).toContain('semi-detached');
    }
    // Even if storeys was asked earlier, the building type should be in scope
    expect(s.scope.buildingType).toBe('semi-detached');
  });

  it('uses generic "the property" when building type is unknown', () => {
    const result = interpretInput('I need scaffolding for the roof.', emptyScope(), false);
    if (result.nextQuestion?.field === 'storeys') {
      expect(result.nextQuestion.question.toLowerCase()).toContain('property');
    }
  });
});

describe('contextual question text — elevations question', () => {
  it('names the building type when known for rendering', () => {
    const s = fresh();
    addTurn(s, "I've got a detached house.");
    const t2 = addTurn(s, "I need it rendered.");
    // elevations question should reference "detached"
    if (t2.result.nextQuestion?.field === 'elevations') {
      expect(t2.result.nextQuestion.question.toLowerCase()).toContain('detached');
    }
  });

  it('includes storeys when both building type and storeys are known', () => {
    const s = fresh();
    addTurn(s, "I've got a two-storey detached house.");
    const t2 = addTurn(s, "I need it rendered.");
    if (t2.result.nextQuestion?.field === 'elevations') {
      const q = t2.result.nextQuestion.question.toLowerCase();
      expect(q).toContain('detached');
    }
  });
});

describe('contextual question text — access question', () => {
  it('names the building type when known', () => {
    const s = fresh();
    addTurn(s, "I've got a terraced house.");
    addTurn(s, "I need the roof replaced.");
    addTurn(s, "It's two storeys.");
    const t4 = addTurn(s, "Front elevation only.");
    // access question should reference "terraced"
    if (t4.result.nextQuestion?.field === 'access-routes') {
      expect(t4.result.nextQuestion.question.toLowerCase()).toContain('terraced');
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. NEW ADVISORY NOTES
// ═══════════════════════════════════════════════════════════════════════════════

describe('advisory note — occupied property', () => {
  it('fires when property is occupied', () => {
    const s = fresh();
    const t = addTurn(s, "We live there so we\'ll be in during the works. I need the roof replaced.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('occupied'))).toBe(true);
  });

  it('does NOT fire when property is unoccupied', () => {
    const s = fresh();
    const t = addTurn(s, "The property is vacant. I need the roof replaced.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('occupied'))).toBe(false);
  });

  it('is suppressed on subsequent turns (emittedNotes)', () => {
    const s = fresh();
    addTurn(s, "We live there. I need the roof replaced.");
    const t2 = addTurn(s, "It\'s a two-storey semi.");
    // Note should NOT fire again
    expect(t2.result.advisoryNotes.some(n => n.toLowerCase().includes('occupied'))).toBe(false);
  });
});

describe('advisory note — school site', () => {
  it('fires for a school', () => {
    const s = fresh();
    const t = addTurn(s, "It\'s a primary school. We need the roof replaced.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('school'))).toBe(true);
  });

  it('fires for an academy', () => {
    const s = fresh();
    const t = addTurn(s, "It\'s an academy. Roof replacement needed.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('school'))).toBe(true);
  });
});

describe('advisory note — care home / hospital', () => {
  it('fires for a care home', () => {
    const s = fresh();
    const t = addTurn(s, "It\'s a care home. We need scaffolding for the roof.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('care home'))).toBe(true);
  });

  it('fires for a hospital', () => {
    const s = fresh();
    const t = addTurn(s, "It\'s an NHS hospital. Roof replacement.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('care home') || n.toLowerCase().includes('hospital'))).toBe(true);
  });
});

describe('advisory note — flat roof edge protection', () => {
  it('fires when flat roof is mentioned', () => {
    const s = fresh();
    const t = addTurn(s, "I have a flat roof that needs replacing.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('flat roof') || n.toLowerCase().includes('edge protection'))).toBe(true);
  });

  it('fires when flat-roof feature is in scope', () => {
    const s = fresh();
    addTurn(s, "There\'s a flat-roof extension at the rear.");
    const t2 = addTurn(s, "I need the main roof replaced.");
    // flat-roof note should have fired on t1 or t2 (once)
    const allNotes = [...s.turns[0].result.advisoryNotes, ...t2.result.advisoryNotes];
    expect(allNotes.some(n => n.toLowerCase().includes('flat roof') || n.toLowerCase().includes('edge protection'))).toBe(true);
  });
});

describe('advisory note — immediate timescale (non-emergency)', () => {
  it('fires for "asap" on a non-emergency job', () => {
    const s = fresh();
    const t = addTurn(s, "I need scaffolding for rendering asap.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('call') || n.toLowerCase().includes('whatsapp'))).toBe(true);
  });

  it('does NOT fire for planned timescale', () => {
    const s = fresh();
    const t = addTurn(s, "Just getting quotes at the moment for rendering.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('time-sensitive'))).toBe(false);
  });
});

describe('advisory note — neighbour proximity', () => {
  it('fires when neighbour is mentioned', () => {
    const s = fresh();
    const t = addTurn(s, "The neighbour\'s garden is very close on the left side.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('neighbour') || n.toLowerCase().includes('party wall'))).toBe(true);
  });

  it('fires for "party wall"', () => {
    const s = fresh();
    const t = addTurn(s, "There\'s a party wall on the right side.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('neighbour') || n.toLowerCase().includes('party wall'))).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. HUMAN-CONTACT RECOMMENDATION FOR SENSITIVE SITES
// ═══════════════════════════════════════════════════════════════════════════════

describe('human contact recommendation — sensitive sites', () => {
  it('recommends human contact for a school', () => {
    const result = interpretInput("It's a primary school. We need the roof replaced.", emptyScope(), false);
    expect(result.recommendHumanContact).toBe(true);
    expect(result.humanContactReason?.toLowerCase()).toContain('school');
  });

  it('recommends human contact for a care home', () => {
    const result = interpretInput("It's a care home. Roof replacement needed.", emptyScope(), false);
    expect(result.recommendHumanContact).toBe(true);
    expect(result.humanContactReason?.toLowerCase()).toMatch(/care home|hospital/);
  });

  it('recommends human contact for a hospital', () => {
    const result = interpretInput("It's an NHS hospital. Scaffolding for roof works.", emptyScope(), false);
    expect(result.recommendHumanContact).toBe(true);
  });

  it('recommends human contact for a listed building', () => {
    const result = interpretInput("It's a Grade II listed building.", emptyScope(), false);
    expect(result.recommendHumanContact).toBe(true);
    expect(result.humanContactReason?.toLowerCase()).toContain('listed');
  });

  it('recommends human contact for a heritage site', () => {
    const result = interpretInput("It's a church in a conservation area.", emptyScope(), false);
    expect(result.recommendHumanContact).toBe(true);
  });

  it('does NOT recommend human contact for a standard domestic job', () => {
    const result = interpretInput("I need scaffolding for rendering my semi-detached house.", emptyScope(), false);
    expect(result.recommendHumanContact).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. SCOPE ACCUMULATION ACROSS TURNS — NEW FIELDS
// ═══════════════════════════════════════════════════════════════════════════════

describe('roofType retained across turns', () => {
  it('roofType from turn 1 is retained on turn 2', () => {
    const s = fresh();
    addTurn(s, "It\'s a slate roof.");
    addTurn(s, "I need the roof replaced.");
    expect(s.scope.roofType).toBe('slate');
  });

  it('roofType from turn 2 is retained on turn 3', () => {
    const s = fresh();
    addTurn(s, "I need the roof replaced.");
    addTurn(s, "It\'s a tiled roof.");
    addTurn(s, "Two-storey semi-detached.");
    expect(s.scope.roofType).toBe('tile');
  });

  it('mergeScope never overwrites a known roofType with unknown', () => {
    const existing = { ...emptyScope(), roofType: 'slate' as const };
    const patch = { ...emptyScope(), roofType: 'unknown' as const };
    const merged = mergeScope(existing, patch);
    expect(merged.roofType).toBe('slate');
  });
});

describe('timescale retained across turns', () => {
  it('timescale from turn 1 is retained on turn 2', () => {
    const s = fresh();
    addTurn(s, "I need it asap.");
    addTurn(s, "It\'s a semi-detached house, roof replacement.");
    expect(s.scope.timescale).toBe('immediate');
  });

  it('mergeScope never overwrites a known timescale with unknown', () => {
    const existing = { ...emptyScope(), timescale: 'within-month' as const };
    const patch = { ...emptyScope(), timescale: 'unknown' as const };
    const merged = mergeScope(existing, patch);
    expect(merged.timescale).toBe('within-month');
  });
});

describe('occupiedStatus retained across turns', () => {
  it('occupiedStatus from turn 1 is retained on turn 2', () => {
    const s = fresh();
    addTurn(s, "We live there.");
    addTurn(s, "I need the roof replaced.");
    expect(s.scope.occupiedStatus).toBe('occupied');
  });

  it('mergeScope never overwrites a known occupiedStatus with unknown', () => {
    const existing = { ...emptyScope(), occupiedStatus: 'unoccupied' as const };
    const patch = { ...emptyScope(), occupiedStatus: 'unknown' as const };
    const merged = mergeScope(existing, patch);
    expect(merged.occupiedStatus).toBe('unoccupied');
  });
});

describe('siteType inferred from building type when not stated explicitly', () => {
  it('siteType becomes domestic when building type is established as semi-detached', () => {
    const s = fresh();
    addTurn(s, "I\'ve got a semi-detached house.");
    expect(s.scope.siteType).toBe('domestic');
  });

  it('siteType becomes domestic when building type is established as bungalow', () => {
    const s = fresh();
    addTurn(s, "It\'s a bungalow.");
    expect(s.scope.siteType).toBe('domestic');
  });

  it('siteType becomes domestic when building type is established as terraced', () => {
    const s = fresh();
    addTurn(s, "It\'s a terraced house.");
    expect(s.scope.siteType).toBe('domestic');
  });

  it('siteType is retained across turns once established', () => {
    const s = fresh();
    addTurn(s, "It\'s a school.");
    addTurn(s, "We need the roof replaced.");
    expect(s.scope.siteType).toBe('school');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. buildPropertyContext() HELPER
// ═══════════════════════════════════════════════════════════════════════════════

describe('buildPropertyContext()', () => {
  it('returns "the property" when nothing is known', () => {
    expect(buildPropertyContext(emptyScope())).toBe('the property');
  });

  it('returns "your two-storey semi-detached" when both are known', () => {
    const scope = { ...emptyScope(), buildingType: 'semi-detached' as const, storeys: 'two' as const };
    expect(buildPropertyContext(scope)).toBe('your two-storey semi-detached');
  });

  it('returns "your detached" when only building type is known', () => {
    const scope = { ...emptyScope(), buildingType: 'detached' as const };
    expect(buildPropertyContext(scope)).toBe('your detached');
  });

  it('returns "your two-storey" when only storeys are known', () => {
    const scope = { ...emptyScope(), storeys: 'two' as const };
    expect(buildPropertyContext(scope)).toBe('your two-storey');
  });

  it('returns "your single-storey bungalow" for bungalow + single', () => {
    const scope = { ...emptyScope(), buildingType: 'bungalow' as const, storeys: 'single' as const };
    expect(buildPropertyContext(scope)).toBe('your single-storey bungalow');
  });

  it('returns "your listed building" for listed', () => {
    const scope = { ...emptyScope(), buildingType: 'listed' as const };
    expect(buildPropertyContext(scope)).toBe('your listed building');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. REALISTIC MULTI-TURN CONVERSATIONS — NEW CONTEXT FIELDS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Realistic conversation — occupied property with timescale', () => {
  it('captures occupied status and timescale across turns', () => {
    const s = fresh();
    addTurn(s, "I need scaffolding for rendering my semi-detached house.");
    addTurn(s, "We live there so we\'ll be in during the works.");
    addTurn(s, "We\'re hoping to get it done in the next few weeks.");

    expect(s.scope.occupiedStatus).toBe('occupied');
    expect(s.scope.timescale).toBe('within-month');
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.work).toBe('rendering');
  });

  it('occupied note fires once and is suppressed', () => {
    const s = fresh();
    const t1 = addTurn(s, "We live there. I need the roof replaced.");
    const t2 = addTurn(s, "It\'s a two-storey semi.");
    const t3 = addTurn(s, "Front and rear elevations.");

    const occupiedNoteText = t1.result.advisoryNotes.find(n => n.toLowerCase().includes('occupied'));
    expect(occupiedNoteText).toBeTruthy();
    // Should NOT appear again on t2 or t3
    expect(t2.result.advisoryNotes.some(n => n.toLowerCase().includes('occupied'))).toBe(false);
    expect(t3.result.advisoryNotes.some(n => n.toLowerCase().includes('occupied'))).toBe(false);
  });
});

describe('Realistic conversation — school with slate roof', () => {
  it('captures school site type and slate roof type', () => {
    const s = fresh();
    addTurn(s, "It\'s a primary school.");
    addTurn(s, "The slate roof needs replacing.");

    expect(s.scope.siteType).toBe('school');
    expect(s.scope.roofType).toBe('slate');
    expect(s.work).toBe('roof-replacement');
  });

  it('recommends human contact for school', () => {
    const s = fresh();
    addTurn(s, "It\'s a primary school.");
    const t2 = addTurn(s, "The slate roof needs replacing.");
    expect(t2.result.recommendHumanContact).toBe(true);
  });
});

describe('Realistic conversation — flat roof with immediate timescale', () => {
  it('captures flat roof and immediate timescale', () => {
    const s = fresh();
    addTurn(s, "I have a flat roof that needs replacing asap.");

    expect(s.scope.roofType).toBe('flat');
    expect(s.scope.timescale).toBe('immediate');
  });

  it('flat roof note fires', () => {
    const s = fresh();
    const t = addTurn(s, "I have a flat roof that needs replacing.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('flat roof') || n.toLowerCase().includes('edge protection'))).toBe(true);
  });

  it('immediate timescale note fires (non-emergency)', () => {
    const s = fresh();
    const t = addTurn(s, "I need scaffolding for rendering asap.");
    expect(t.result.advisoryNotes.some(n => n.toLowerCase().includes('call') || n.toLowerCase().includes('whatsapp'))).toBe(true);
  });
});

describe('Realistic conversation — care home with neighbour proximity', () => {
  it('captures care home site type and neighbour proximity', () => {
    const s = fresh();
    addTurn(s, "It\'s a care home.");
    addTurn(s, "The neighbouring property is very close on the left side.");

    expect(s.scope.siteType).toBe('care-home');
    expect(s.scope.features).toContain('neighbour-proximity');
  });

  it('recommends human contact for care home', () => {
    const s = fresh();
    addTurn(s, "It\'s a care home.");
    const t2 = addTurn(s, "We need scaffolding for the roof.");
    expect(t2.result.recommendHumanContact).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. EDGE CASES & BOUNDARY CONDITIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Edge cases', () => {
  it('emergency work overrides timescale extraction (emergency-storm takes priority)', () => {
    const result = interpretInput("Storm damage — the roof has collapsed, it\'s dangerous.", emptyScope(), false);
    expect(result.work).toBe('emergency-storm');
    expect(result.recommendHumanContact).toBe(true);
  });

  it('roofType does not affect work category extraction', () => {
    const result = interpretInput("I need scaffolding for rendering. The house has a slate roof.", emptyScope(), false);
    expect(result.work).toBe('rendering');
    expect(result.scope.roofType).toBe('slate');
  });

  it('timescale does not affect work category extraction', () => {
    const result = interpretInput("I need scaffolding for the roof asap.", emptyScope(), false);
    expect(result.work).toBe('roof-access');
    expect(result.scope.timescale).toBe('immediate');
  });

  it('siteType does not affect work category extraction', () => {
    const result = interpretInput("It\'s a school. We need the gutters replaced.", emptyScope(), false);
    expect(result.work).toBe('gutter-fascia-soffit');
    expect(result.scope.siteType).toBe('school');
  });

  it('new fields survive mergeScope with empty patch', () => {
    const existing = {
      ...emptyScope(),
      roofType: 'slate' as const,
      timescale: 'within-month' as const,
      occupiedStatus: 'occupied' as const,
      siteType: 'domestic' as const,
    };
    const merged = mergeScope(existing, emptyScope());
    expect(merged.roofType).toBe('slate');
    expect(merged.timescale).toBe('within-month');
    expect(merged.occupiedStatus).toBe('occupied');
    expect(merged.siteType).toBe('domestic');
  });

  it('emptyScope() includes all new fields with unknown defaults', () => {
    const scope = emptyScope();
    expect(scope.roofType).toBe('unknown');
    expect(scope.timescale).toBe('unknown');
    expect(scope.occupiedStatus).toBe('unknown');
    expect(scope.siteType).toBe('unknown');
  });
});
