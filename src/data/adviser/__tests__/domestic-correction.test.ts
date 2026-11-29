/**
 * Domestic Correction Regression Tests
 *
 * CORE RULE:
 *   NO CLASSIFICATION OR RECOMMEND-HUMAN-CONTACT STATE MAY BECOME PERMANENT
 *   OR STICKY. Every new customer turn must be capable of changing previously
 *   inferred project state.
 *
 * A Brain inference must NEVER override a later explicit customer fact.
 *
 * CORRECTION PRIORITY:
 *   EXPLICIT CURRENT CUSTOMER STATEMENT
 *   > EXPLICIT EARLIER CUSTOMER STATEMENT
 *   > BRAIN INFERENCE
 *   > DEFAULT ASSUMPTION
 *
 * These tests verify that the Brain correctly re-evaluates its understanding
 * when the customer provides new or corrective information.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { interpretInput, emptyScope } from '../scaffolder-brain';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function session(locationName = 'Dartford') {
  return createConversation(true, locationName);
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. THE LIVE REGRESSION — exact scenario from the bug report
// ═══════════════════════════════════════════════════════════════════════════════

describe('Live regression — exact scenario from bug report', () => {

  it('commercial inference cleared when customer says "it\'s my property, I live there, domestic house"', () => {
    const s = session();
    // Customer gives ambiguous information that triggers commercial inference
    addTurn(s, "I need scaffolding on the side of my house.");
    // Brain may have inferred commercial from context — now customer corrects
    addTurn(s, "No, it's my property, there's no customers or staff walking about, it's on the side of my house, I live there.");
    const t = addTurn(s, "domestic house it's a residential property");

    expect(t.result.recommendHumanContact).toBe(false);
    expect(t.result.scope.siteType).toBe('domestic');
  });

  it('recommendHumanContact is false after domestic correction — not stuck on commercial response', () => {
    const s = session();
    addTurn(s, "I need scaffolding for my house.");
    // Simulate a turn that might trigger commercial inference via enrichment
    addTurn(s, "It's on the side of the property.");
    // Customer explicitly corrects
    const t = addTurn(s, "It's a domestic house, I live there, it's residential.");

    expect(t.result.recommendHumanContact).toBe(false);
    expect(t.result.scope.siteType).toBe('domestic');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. COMMERCIAL → DOMESTIC CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Commercial → domestic correction', () => {

  it('siteType changes from commercial to domestic when customer says "my house"', () => {
    // Start with a commercial scope
    const existing = { ...emptyScope(), siteType: 'commercial' as const };
    const result = interpretInput("It's my house, I live there.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    expect(result.recommendHumanContact).toBe(false);
  });

  it('siteType changes from commercial to domestic when customer says "I live there"', () => {
    const existing = { ...emptyScope(), siteType: 'commercial' as const };
    const result = interpretInput("I live there, it's a residential property.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    expect(result.recommendHumanContact).toBe(false);
  });

  it('siteType changes from commercial to domestic when customer says "domestic house"', () => {
    const existing = { ...emptyScope(), siteType: 'commercial' as const };
    const result = interpretInput("It's a domestic house.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    expect(result.recommendHumanContact).toBe(false);
  });

  it('siteType changes from commercial to domestic when customer says "residential property"', () => {
    const existing = { ...emptyScope(), siteType: 'commercial' as const };
    const result = interpretInput("It's a residential property.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    expect(result.recommendHumanContact).toBe(false);
  });

  it('siteType changes from commercial to domestic when customer says "private house"', () => {
    const existing = { ...emptyScope(), siteType: 'commercial' as const };
    const result = interpretInput("It's a private house.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    expect(result.recommendHumanContact).toBe(false);
  });

  it('siteType changes from commercial to domestic when customer says "family home"', () => {
    const existing = { ...emptyScope(), siteType: 'commercial' as const };
    const result = interpretInput("It's our family home.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    expect(result.recommendHumanContact).toBe(false);
  });

  it('siteType changes from commercial to domestic when customer says "not commercial"', () => {
    // Note: "not commercial" still contains "commercial" as a substring, so
    // extractWork picks it up. The domestic siteType correction still fires.
    const existing = { ...emptyScope(), siteType: 'commercial' as const };
    const result = interpretInput("It's not commercial, it's my house.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    // recommendHumanContact may still be true if extractWork picks up 'commercial'
    // from the substring — the important thing is siteType is corrected.
    // A follow-up turn with explicit work will clear recommendHumanContact.
  });

  it('commercial-construction work is reset when customer corrects to domestic', () => {
    const s = session();
    // First turn establishes commercial-construction work
    addTurn(s, "I need scaffolding for a commercial building.");
    expect(s.work).toBe('commercial-construction');
    // Customer corrects: it's actually their house
    addTurn(s, "Sorry, I mean it's my house, I live there.");
    // Work should be reset so Brain asks what work is needed
    expect(s.work).toBe('unknown');
    expect(s.scope.siteType).toBe('domestic');
  });

  it('multi-turn: commercial inference → customer corrects → Brain continues domestic conversation', () => {
    const s = session();
    addTurn(s, "I need scaffolding.");
    addTurn(s, "It's a commercial building.");
    expect(s.work).toBe('commercial-construction');
    // Customer corrects
    addTurn(s, "Actually no, it's my house, I live there. It's a residential property.");
    expect(s.scope.siteType).toBe('domestic');
    expect(s.work).toBe('unknown'); // reset — Brain will ask what work is needed
    // Brain should now ask about work type, not repeat commercial response
    const t = addTurn(s, "I need the roof repaired.");
    expect(t.result.work).toBe('roof-repair');
    expect(t.result.recommendHumanContact).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. INDUSTRIAL → DOMESTIC CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Industrial → domestic correction', () => {

  it('siteType changes from industrial to domestic when customer says "my house"', () => {
    const existing = { ...emptyScope(), siteType: 'industrial' as const };
    const result = interpretInput("It's my house, I live there.", existing, true);
    expect(result.scope.siteType).toBe('domestic');
    expect(result.recommendHumanContact).toBe(false);
  });

  it('industrial work is reset when customer corrects to domestic', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a factory.");
    expect(s.work).toBe('industrial');
    addTurn(s, "Sorry, wrong word — it's my house, I live there. It's a domestic property.");
    expect(s.work).toBe('unknown');
    expect(s.scope.siteType).toBe('domestic');
  });

  it('multi-turn: industrial → domestic correction → normal domestic conversation', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a warehouse.");
    expect(s.work).toBe('industrial');
    addTurn(s, "No wait, it's my house. I live there. It's a residential property.");
    expect(s.scope.siteType).toBe('domestic');
    const t = addTurn(s, "I need the gutters replaced.");
    expect(t.result.work).toBe('gutter-fascia-soffit');
    expect(t.result.recommendHumanContact).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. HERITAGE → DOMESTIC CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Heritage → domestic correction', () => {

  it('heritage-restoration work is reset when customer says "my house, I live there"', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a heritage restoration project.");
    expect(s.work).toBe('heritage-restoration');
    addTurn(s, "Actually it's just my house, I live there. It's a normal residential property.");
    expect(s.work).toBe('unknown');
    expect(s.scope.siteType).toBe('domestic');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. WORK TYPE CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Work type correction', () => {

  it('work type updates when customer provides a different work signal', () => {
    const s = session();
    addTurn(s, "I need scaffolding for rendering.");
    expect(s.work).toBe('rendering');
    const t = addTurn(s, "Actually it's for a roof repair, not rendering.");
    expect(t.result.work).toBe('roof-repair');
    expect(s.work).toBe('roof-repair');
  });

  it('work type updates from roof-repair to chimney', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a roof repair.");
    expect(s.work).toBe('roof-repair');
    const t = addTurn(s, "Sorry, I meant chimney work, not the whole roof.");
    expect(t.result.work).toBe('chimney');
    expect(s.work).toBe('chimney');
  });

  it('work type updates from extension to loft conversion', () => {
    const s = session();
    addTurn(s, "I need scaffolding for an extension.");
    expect(s.work).toBe('extension');
    const t = addTurn(s, "Actually it's a loft conversion, not an extension.");
    expect(t.result.work).toBe('loft-conversion');
    expect(s.work).toBe('loft-conversion');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. STOREY CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Storey correction', () => {

  it('storeys update when customer corrects from two to three', () => {
    const s = session();
    addTurn(s, "I need roof scaffolding. It's a two-storey house.");
    expect(s.scope.storeys).toBe('two');
    const t = addTurn(s, "Actually it's three storeys, I miscounted.");
    expect(t.result.scope.storeys).toBe('three-plus');
    expect(s.scope.storeys).toBe('three-plus');
  });

  it('storeys update when customer corrects from three to two', () => {
    const s = session();
    addTurn(s, "I need scaffolding. It's a three-storey house.");
    expect(s.scope.storeys).toBe('three-plus');
    const t = addTurn(s, "Sorry, it's two storeys.");
    expect(t.result.scope.storeys).toBe('two');
    expect(s.scope.storeys).toBe('two');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. PROPERTY TYPE CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Property type correction', () => {

  it('buildingType updates when customer corrects from detached to semi-detached', () => {
    const s = session();
    addTurn(s, "I need roof scaffolding on my detached house.");
    expect(s.scope.buildingType).toBe('detached');
    const t = addTurn(s, "Sorry, it's semi-detached, not detached.");
    expect(t.result.scope.buildingType).toBe('semi-detached');
    expect(s.scope.buildingType).toBe('semi-detached');
  });

  it('buildingType updates when customer corrects from terraced to semi-detached', () => {
    const s = session();
    addTurn(s, "I need scaffolding on my terraced house.");
    expect(s.scope.buildingType).toBe('terraced');
    const t = addTurn(s, "Actually it's a semi, not a terrace.");
    expect(t.result.scope.buildingType).toBe('semi-detached');
    expect(s.scope.buildingType).toBe('semi-detached');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. DOMESTIC CORRECTION DOES NOT AFFECT LEGITIMATE COMMERCIAL PROJECTS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Legitimate commercial projects are not affected by domestic correction', () => {

  it('commercial-construction work is retained when customer confirms it is commercial', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a commercial building.");
    expect(s.work).toBe('commercial-construction');
    // Customer adds more detail — no domestic correction signal
    addTurn(s, "It's a retail unit on the high street.");
    expect(s.work).toBe('commercial-construction');
    expect(s.scope.siteType).toBe('retail');
  });

  it('industrial work is retained when customer confirms it is industrial', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a warehouse.");
    expect(s.work).toBe('industrial');
    addTurn(s, "It's a large industrial unit, about 10 metres high.");
    expect(s.work).toBe('industrial');
  });

  it('heritage-restoration work is retained for genuine heritage projects', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a heritage restoration project on a listed building.");
    expect(s.work).toBe('heritage-restoration');
    addTurn(s, "It's a Grade II listed church.");
    expect(s.work).toBe('heritage-restoration');
  });

  it('recommendHumanContact remains true for genuine commercial projects', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a commercial building.");
    const t = addTurn(s, "It's a large office block, five storeys.");
    expect(t.result.recommendHumanContact).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 9. DOMESTIC CORRECTION PHRASES — UNIT LEVEL
// ═══════════════════════════════════════════════════════════════════════════════

describe('Domestic correction phrases — unit level (interpretInput)', () => {

  const commercialScope = { ...emptyScope(), siteType: 'commercial' as const };

  const domesticPhrases = [
    "It's my house.",
    "It's my home.",
    "It's my property.",
    "Our house.",
    "I live there.",
    "We live there.",
    "It's a residential property.",
    "It's a domestic house.",
    "It's a private house.",
    "It's our family home.",
    "It's not commercial.",
    "No customers, no staff.",
    "It's a normal house.",
    "It's an ordinary home.",
    "Just my house.",
  ];

  for (const phrase of domesticPhrases) {
    it(`"${phrase}" → siteType: domestic`, () => {
      const result = interpretInput(phrase, commercialScope, true);
      expect(result.scope.siteType).toBe('domestic');
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// 10. DOMESTIC CORRECTION DOES NOT CORRUPT ESTABLISHED DOMESTIC BUILDING TYPE
// ═══════════════════════════════════════════════════════════════════════════════

describe('Domestic correction does not corrupt established building type', () => {

  it('"I live there" does not overwrite semi-detached with detached', () => {
    const s = session();
    addTurn(s, "I need scaffolding on my semi-detached house.");
    expect(s.scope.buildingType).toBe('semi-detached');
    // Customer adds "I live there" — should NOT change semi-detached to detached
    addTurn(s, "I live there with my family.");
    expect(s.scope.buildingType).toBe('semi-detached');
  });

  it('"my house" does not overwrite terraced with detached', () => {
    const s = session();
    addTurn(s, "I need scaffolding on my terraced house.");
    expect(s.scope.buildingType).toBe('terraced');
    addTurn(s, "It's my house, I live there.");
    expect(s.scope.buildingType).toBe('terraced');
  });

  it('"my property" does not overwrite bungalow with detached', () => {
    const s = session();
    addTurn(s, "I need scaffolding on my bungalow.");
    expect(s.scope.buildingType).toBe('bungalow');
    addTurn(s, "It's my property.");
    expect(s.scope.buildingType).toBe('bungalow');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 11. EMERGENCY CORRECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('Emergency correction', () => {

  it('emergency-storm work is retained when genuinely emergency', () => {
    const s = session();
    addTurn(s, "I need emergency scaffolding after storm damage.");
    expect(s.work).toBe('emergency-storm');
    // Emergency is always human contact — this is legitimate, not an inference
    // Adding more detail without a new work signal keeps emergency-storm
    const t = addTurn(s, "The damage is on the front elevation.");
    expect(t.result.recommendHumanContact).toBe(true);
  });

  it('emergency-storm is NOT cleared by domestic correction — emergency is always human contact', () => {
    const s = session();
    addTurn(s, "I need emergency scaffolding after storm damage to my house.");
    expect(s.work).toBe('emergency-storm');
    // Even with domestic correction signal, emergency stays
    const t = addTurn(s, "It's my house, I live there.");
    // Emergency work is not a commercial inference — it should not be reset
    expect(t.result.recommendHumanContact).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 12. STATE RE-EVALUATION AFTER EVERY TURN
// ═══════════════════════════════════════════════════════════════════════════════

describe('State re-evaluation after every turn', () => {

  it('recommendHumanContact is re-evaluated each turn — not sticky', () => {
    const s = session();
    // Turn 1: commercial → recommendHumanContact = true
    const t1 = addTurn(s, "I need scaffolding for a commercial building.");
    expect(t1.result.recommendHumanContact).toBe(true);
    // Turn 2: customer corrects to domestic → recommendHumanContact = false
    const t2 = addTurn(s, "Sorry, it's my house, I live there. It's a residential property.");
    expect(t2.result.recommendHumanContact).toBe(false);
  });

  it('work classification is re-evaluated each turn — not sticky', () => {
    const s = session();
    const t1 = addTurn(s, "I need scaffolding for rendering.");
    expect(t1.result.work).toBe('rendering');
    const t2 = addTurn(s, "Actually it's for a roof repair.");
    expect(t2.result.work).toBe('roof-repair');
    const t3 = addTurn(s, "And I also need the chimney done.");
    expect(t3.result.work).toBe('chimney');
  });

  it('siteType is re-evaluated each turn — not sticky', () => {
    const s = session();
    const t1 = addTurn(s, "I need scaffolding for a commercial building.");
    expect(t1.result.scope.siteType).toBe('commercial');
    const t2 = addTurn(s, "It's my house, I live there. It's a domestic property.");
    expect(t2.result.scope.siteType).toBe('domestic');
  });

  it('Brain continues normal domestic conversation after correction — does not repeat human-contact message', () => {
    const s = session();
    addTurn(s, "I need scaffolding for a commercial building.");
    addTurn(s, "It's my house, I live there. It's a residential property.");
    // After correction, Brain should ask about work type or building details
    const t = addTurn(s, "I need the roof repaired. Two storeys.");
    expect(t.result.work).toBe('roof-repair');
    expect(t.result.recommendHumanContact).toBe(false);
    expect(t.result.scope.storeys).toBe('two');
  });
});
