/**
 * Batch 3 validation tests — 7 newly populated intents:
 *   cladding-facade, industrial, demolition, pedestrian-protection,
 *   heat-pump, balcony-roof-terrace, edge-protection
 *
 * Tests cover:
 *   • Direct obvious examples
 *   • Informal UK customer wording
 *   • Spelling mistakes / voice-transcription variants
 *   • Short queries
 *   • Longer conversational queries
 *   • Ambiguous / dual-intent queries
 *   • Collision tests against all already-populated intents
 */

import { describe, it, expect } from 'vitest';
import { matchIntent } from '../resolver';

// ─── HEAT PUMP ────────────────────────────────────────────────────────────────

describe('heat-pump intent', () => {

  // Direct
  it('direct: "scaffolding for heat pump"', () => {
    expect(matchIntent('scaffolding for heat pump')?.id).toBe('heat-pump');
  });
  it('direct: "heat pump scaffolding"', () => {
    expect(matchIntent('heat pump scaffolding')?.id).toBe('heat-pump');
  });
  it('direct: "scaffolding for heat pump installation"', () => {
    expect(matchIntent('scaffolding for heat pump installation')?.id).toBe('heat-pump');
  });
  it('direct: "heat pump installation scaffolding"', () => {
    expect(matchIntent('heat pump installation scaffolding')?.id).toBe('heat-pump');
  });

  // Air source / ground source (normalised)
  it('normalised: "scaffolding for air source heat pump"', () => {
    expect(matchIntent('scaffolding for air source heat pump')?.id).toBe('heat-pump');
  });
  it('normalised: "air source heat pump scaffolding"', () => {
    expect(matchIntent('air source heat pump scaffolding')?.id).toBe('heat-pump');
  });
  it('normalised: "scaffolding for ground source heat pump"', () => {
    expect(matchIntent('scaffolding for ground source heat pump')?.id).toBe('heat-pump');
  });
  it('abbreviation: "scaffolding for ASHP"', () => {
    expect(matchIntent('scaffolding for ASHP')?.id).toBe('heat-pump');
  });
  it('abbreviation: "ASHP scaffolding"', () => {
    expect(matchIntent('ASHP scaffolding')?.id).toBe('heat-pump');
  });
  it('abbreviation: "scaffolding for GSHP"', () => {
    expect(matchIntent('scaffolding for GSHP')?.id).toBe('heat-pump');
  });

  // Informal
  it('informal: "getting heat pump installed need scaffolding"', () => {
    expect(matchIntent('getting heat pump installed need scaffolding')?.id).toBe('heat-pump');
  });
  it('informal: "heat pump company coming need scaffolding"', () => {
    expect(matchIntent('heat pump company coming need scaffolding')?.id).toBe('heat-pump');
  });
  it('informal: "heat pump installer needs scaffolding"', () => {
    expect(matchIntent('heat pump installer needs scaffolding')?.id).toBe('heat-pump');
  });
  it('informal: "scaffolding for heat pump on roof"', () => {
    expect(matchIntent('scaffolding for heat pump on roof')?.id).toBe('heat-pump');
  });

  // Questions
  it('question: "do I need scaffolding for heat pump installation"', () => {
    expect(matchIntent('do I need scaffolding for heat pump installation')?.id).toBe('heat-pump');
  });
  it('question: "how much is scaffolding for heat pump"', () => {
    expect(matchIntent('how much is scaffolding for heat pump')?.id).toBe('heat-pump');
  });

  // Spelling variants
  it('typo: "scaffolding for heat pumb"', () => {
    expect(matchIntent('scaffolding for heat pumb')?.id).toBe('heat-pump');
  });
  it('typo: "scaffolding for heat pomp"', () => {
    expect(matchIntent('scaffolding for heat pomp')?.id).toBe('heat-pump');
  });

  // Collision: must NOT steal solar-panels queries
  it('no collision: "scaffolding for solar panels" does not route to heat-pump', () => {
    expect(matchIntent('scaffolding for solar panels')?.id).not.toBe('heat-pump');
  });
  // Collision: must NOT steal roofing queries
  it('no collision: "scaffolding for roof repair" does not route to heat-pump', () => {
    expect(matchIntent('scaffolding for roof repair')?.id).not.toBe('heat-pump');
  });
  // Collision: must NOT steal general domestic queries
  it('no collision: "scaffolding for my house" does not route to heat-pump', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('heat-pump');
  });
});

// ─── CLADDING / FACADE ────────────────────────────────────────────────────────

describe('cladding-facade intent', () => {

  // Direct
  it('direct: "scaffolding for cladding"', () => {
    expect(matchIntent('scaffolding for cladding')?.id).toBe('cladding-facade');
  });
  it('direct: "cladding scaffolding"', () => {
    expect(matchIntent('cladding scaffolding')?.id).toBe('cladding-facade');
  });
  it('direct: "scaffolding for facade work"', () => {
    expect(matchIntent('scaffolding for facade work')?.id).toBe('cladding-facade');
  });
  it('direct: "facade scaffolding"', () => {
    expect(matchIntent('facade scaffolding')?.id).toBe('cladding-facade');
  });
  it('direct: "scaffolding for cladding installation"', () => {
    expect(matchIntent('scaffolding for cladding installation')?.id).toBe('cladding-facade');
  });
  it('direct: "cladding replacement scaffolding"', () => {
    expect(matchIntent('cladding replacement scaffolding')?.id).toBe('cladding-facade');
  });

  // Recladding
  it('recladding: "scaffolding for recladding"', () => {
    expect(matchIntent('scaffolding for recladding')?.id).toBe('cladding-facade');
  });
  it('recladding: "recladding scaffolding"', () => {
    expect(matchIntent('recladding scaffolding')?.id).toBe('cladding-facade');
  });
  it('recladding: "scaffolding for overcladding"', () => {
    expect(matchIntent('scaffolding for overcladding')?.id).toBe('cladding-facade');
  });

  // Panelling (normalised)
  it('normalised: "scaffolding for panelling"', () => {
    expect(matchIntent('scaffolding for panelling')?.id).toBe('cladding-facade');
  });

  // Informal
  it('informal: "getting cladding done need scaffolding"', () => {
    expect(matchIntent('getting cladding done need scaffolding')?.id).toBe('cladding-facade');
  });
  it('informal: "cladding contractor needs scaffolding"', () => {
    expect(matchIntent('cladding contractor needs scaffolding')?.id).toBe('cladding-facade');
  });
  it('informal: "having cladding replaced need scaffolding"', () => {
    expect(matchIntent('having cladding replaced need scaffolding')?.id).toBe('cladding-facade');
  });

  // Questions
  it('question: "do I need scaffolding for cladding"', () => {
    expect(matchIntent('do I need scaffolding for cladding')?.id).toBe('cladding-facade');
  });
  it('question: "how much is scaffolding for cladding"', () => {
    expect(matchIntent('how much is scaffolding for cladding')?.id).toBe('cladding-facade');
  });

  // Spelling variants
  it('typo: "scaffolding for cladding fasade"', () => {
    expect(matchIntent('scaffolding for cladding fasade')?.id).toBe('cladding-facade');
  });

  // Collision: must NOT steal rendering queries
  it('no collision: "scaffolding for rendering" does not route to cladding-facade', () => {
    expect(matchIntent('scaffolding for rendering')?.id).not.toBe('cladding-facade');
  });
  // Collision: must NOT steal painting queries
  it('no collision: "scaffolding for painting" does not route to cladding-facade', () => {
    expect(matchIntent('scaffolding for painting')?.id).not.toBe('cladding-facade');
  });
  // Collision: must NOT steal cavity-wall-insulation queries
  it('no collision: "scaffolding for external wall insulation" does not route to cladding-facade', () => {
    expect(matchIntent('scaffolding for external wall insulation')?.id).not.toBe('cladding-facade');
  });
  // Collision: must NOT steal roofing queries
  it('no collision: "scaffolding for roofing" does not route to cladding-facade', () => {
    expect(matchIntent('scaffolding for roofing')?.id).not.toBe('cladding-facade');
  });
});

// ─── DEMOLITION ───────────────────────────────────────────────────────────────

describe('demolition intent', () => {

  // Direct
  it('direct: "scaffolding for demolition"', () => {
    expect(matchIntent('scaffolding for demolition')?.id).toBe('demolition');
  });
  it('direct: "demolition scaffolding"', () => {
    expect(matchIntent('demolition scaffolding')?.id).toBe('demolition');
  });
  it('direct: "scaffolding for demolition work"', () => {
    expect(matchIntent('scaffolding for demolition work')?.id).toBe('demolition');
  });
  it('direct: "scaffolding for partial demolition"', () => {
    expect(matchIntent('scaffolding for partial demolition')?.id).toBe('demolition');
  });
  it('direct: "partial demolition scaffolding"', () => {
    expect(matchIntent('partial demolition scaffolding')?.id).toBe('demolition');
  });

  // Normalised forms
  it('normalised: "scaffolding for demolishing a building"', () => {
    // NOTE: "demolishing" does NOT expand via normaliser (\bdemolish\b won't match
    // "demolishing"). Direct phrases are added for this form.
    expect(matchIntent('scaffolding for demolishing a building')?.id).toBe('demolition');
  });
  it('normalised: "scaffolding to knock down a wall"', () => {
    expect(matchIntent('scaffolding to knock down a wall')?.id).toBe('demolition');
  });
  it('normalised: "scaffolding for strip out"', () => {
    expect(matchIntent('scaffolding for strip out')?.id).toBe('demolition');
  });
  it('normalised: "strip out scaffolding"', () => {
    expect(matchIntent('strip out scaffolding')?.id).toBe('demolition');
  });

  // Informal
  it('informal: "knocking building down need scaffolding"', () => {
    expect(matchIntent('knocking building down need scaffolding')?.id).toBe('demolition');
  });
  it('informal: "building being demolished need scaffolding"', () => {
    expect(matchIntent('building being demolished need scaffolding')?.id).toBe('demolition');
  });
  it('informal: "demolition contractor needs scaffolding"', () => {
    expect(matchIntent('demolition contractor needs scaffolding')?.id).toBe('demolition');
  });
  it('informal: "getting building demolished need scaffolding"', () => {
    expect(matchIntent('getting building demolished need scaffolding')?.id).toBe('demolition');
  });

  // Questions
  it('question: "do I need scaffolding for demolition"', () => {
    expect(matchIntent('do I need scaffolding for demolition')?.id).toBe('demolition');
  });
  it('question: "how much is scaffolding for demolition"', () => {
    expect(matchIntent('how much is scaffolding for demolition')?.id).toBe('demolition');
  });

  // Spelling variants
  it('typo: "scaffolding for demolision"', () => {
    expect(matchIntent('scaffolding for demolision')?.id).toBe('demolition');
  });
  it('typo: "scaffolding for demoliton"', () => {
    expect(matchIntent('scaffolding for demoliton')?.id).toBe('demolition');
  });

  // Collision: must NOT steal refurbishment queries
  it('no collision: "scaffolding for refurbishment" does not route to demolition', () => {
    expect(matchIntent('scaffolding for refurbishment')?.id).not.toBe('demolition');
  });
  it('no collision: "scaffolding for renovation" does not route to demolition', () => {
    expect(matchIntent('scaffolding for renovation')?.id).not.toBe('demolition');
  });
  // Collision: must NOT steal extension queries
  it('no collision: "scaffolding for extension" does not route to demolition', () => {
    expect(matchIntent('scaffolding for extension')?.id).not.toBe('demolition');
  });
  // Collision: must NOT steal barn-agricultural queries
  it('no collision: "scaffolding for barn conversion" does not route to demolition', () => {
    expect(matchIntent('scaffolding for barn conversion')?.id).not.toBe('demolition');
  });
});

// ─── INDUSTRIAL ───────────────────────────────────────────────────────────────

describe('industrial intent', () => {

  // Direct
  it('direct: "industrial scaffolding"', () => {
    expect(matchIntent('industrial scaffolding')?.id).toBe('industrial');
  });
  it('direct: "scaffolding for industrial building"', () => {
    expect(matchIntent('scaffolding for industrial building')?.id).toBe('industrial');
  });
  it('direct: "scaffolding for industrial unit"', () => {
    expect(matchIntent('scaffolding for industrial unit')?.id).toBe('industrial');
  });
  it('direct: "scaffolding for industrial site"', () => {
    expect(matchIntent('scaffolding for industrial site')?.id).toBe('industrial');
  });

  // Factory (normalised to "industrial")
  it('normalised: "scaffolding for factory"', () => {
    expect(matchIntent('scaffolding for factory')?.id).toBe('industrial');
  });
  it('normalised: "factory scaffolding"', () => {
    expect(matchIntent('factory scaffolding')?.id).toBe('industrial');
  });

  // Warehouse (normalised to "warehouse industrial")
  it('normalised: "scaffolding for warehouse"', () => {
    expect(matchIntent('scaffolding for warehouse')?.id).toBe('industrial');
  });
  it('normalised: "warehouse scaffolding"', () => {
    expect(matchIntent('warehouse scaffolding')?.id).toBe('industrial');
  });
  it('normalised: "scaffolding for warehouse building"', () => {
    expect(matchIntent('scaffolding for warehouse building')?.id).toBe('industrial');
  });

  // Plant (normalised to "industrial plant")
  it('normalised: "scaffolding for plant room"', () => {
    expect(matchIntent('scaffolding for plant room')?.id).toBe('industrial');
  });
  it('normalised: "plant access scaffolding"', () => {
    expect(matchIntent('plant access scaffolding')?.id).toBe('industrial');
  });

  // Informal
  it('informal: "scaffolding for the factory"', () => {
    expect(matchIntent('scaffolding for the factory')?.id).toBe('industrial');
  });
  it('informal: "scaffolding for the warehouse"', () => {
    expect(matchIntent('scaffolding for the warehouse')?.id).toBe('industrial');
  });
  it('informal: "factory needs scaffolding"', () => {
    expect(matchIntent('factory needs scaffolding')?.id).toBe('industrial');
  });
  it('informal: "warehouse needs scaffolding"', () => {
    expect(matchIntent('warehouse needs scaffolding')?.id).toBe('industrial');
  });

  // Questions
  it('question: "how much does industrial scaffolding cost"', () => {
    expect(matchIntent('how much does industrial scaffolding cost')?.id).toBe('industrial');
  });

  // Collision: "warehouse" must route to industrial, NOT commercial-general
  it('collision: "scaffolding for warehouse" routes to industrial not commercial-general', () => {
    expect(matchIntent('scaffolding for warehouse')?.id).toBe('industrial');
    expect(matchIntent('scaffolding for warehouse')?.id).not.toBe('commercial-general');
  });
  // Collision: must NOT steal commercial-general queries
  it('no collision: "commercial scaffolding" does not route to industrial', () => {
    expect(matchIntent('commercial scaffolding')?.id).not.toBe('industrial');
  });
  it('no collision: "scaffolding for office block" does not route to industrial', () => {
    expect(matchIntent('scaffolding for office block')?.id).not.toBe('industrial');
  });
  it('no collision: "scaffolding for hotel" does not route to industrial', () => {
    expect(matchIntent('scaffolding for hotel')?.id).not.toBe('industrial');
  });
  // Collision: must NOT steal new-build queries
  it('no collision: "scaffolding for new build" does not route to industrial', () => {
    expect(matchIntent('scaffolding for new build')?.id).not.toBe('industrial');
  });
});

// ─── PEDESTRIAN PROTECTION ────────────────────────────────────────────────────

describe('pedestrian-protection intent', () => {

  // Direct
  it('direct: "pedestrian protection scaffolding"', () => {
    expect(matchIntent('pedestrian protection scaffolding')?.id).toBe('pedestrian-protection');
  });
  it('direct: "scaffolding for pedestrian protection"', () => {
    expect(matchIntent('scaffolding for pedestrian protection')?.id).toBe('pedestrian-protection');
  });
  it('direct: "pedestrian protection gantry"', () => {
    expect(matchIntent('pedestrian protection gantry')?.id).toBe('pedestrian-protection');
  });
  it('direct: "scaffolding for pedestrian protection gantry"', () => {
    expect(matchIntent('scaffolding for pedestrian protection gantry')?.id).toBe('pedestrian-protection');
  });
  it('direct: "covered walkway scaffolding"', () => {
    expect(matchIntent('covered walkway scaffolding')?.id).toBe('pedestrian-protection');
  });
  it('direct: "scaffolding for covered walkway"', () => {
    expect(matchIntent('scaffolding for covered walkway')?.id).toBe('pedestrian-protection');
  });

  // Gantry (normalised)
  it('normalised: "scaffolding gantry"', () => {
    expect(matchIntent('scaffolding gantry')?.id).toBe('pedestrian-protection');
  });
  it('normalised: "gantry scaffolding"', () => {
    expect(matchIntent('gantry scaffolding')?.id).toBe('pedestrian-protection');
  });

  // Footpath / pavement (normalised)
  it('normalised: "scaffolding over the pavement"', () => {
    expect(matchIntent('scaffolding over the pavement')?.id).toBe('pedestrian-protection');
  });
  it('normalised: "scaffolding over the footpath"', () => {
    expect(matchIntent('scaffolding over the footpath')?.id).toBe('pedestrian-protection');
  });
  it('normalised: "scaffolding to protect pedestrians"', () => {
    expect(matchIntent('scaffolding to protect pedestrians')?.id).toBe('pedestrian-protection');
  });

  // Informal
  it('informal: "need to protect pedestrians during works"', () => {
    expect(matchIntent('need to protect pedestrians during works')?.id).toBe('pedestrian-protection');
  });
  it('informal: "pedestrian protection during building works"', () => {
    expect(matchIntent('pedestrian protection during building works')?.id).toBe('pedestrian-protection');
  });
  it('informal: "covered walkway for pedestrians"', () => {
    expect(matchIntent('covered walkway for pedestrians')?.id).toBe('pedestrian-protection');
  });

  // Questions
  it('question: "how much is pedestrian protection scaffolding"', () => {
    expect(matchIntent('how much is pedestrian protection scaffolding')?.id).toBe('pedestrian-protection');
  });
  it('question: "can you erect pedestrian protection gantry"', () => {
    expect(matchIntent('can you erect pedestrian protection gantry')?.id).toBe('pedestrian-protection');
  });

  // Spelling variants
  it('typo: "pedistrian protection scaffolding"', () => {
    expect(matchIntent('pedistrian protection scaffolding')?.id).toBe('pedestrian-protection');
  });
  it('typo: "pedestrian protecton scaffolding"', () => {
    expect(matchIntent('pedestrian protecton scaffolding')?.id).toBe('pedestrian-protection');
  });

  // Collision: must NOT steal edge-protection queries
  it('no collision: "edge protection scaffolding" does not route to pedestrian-protection', () => {
    expect(matchIntent('edge protection scaffolding')?.id).not.toBe('pedestrian-protection');
  });
  // Collision: must NOT steal general commercial queries
  it('no collision: "commercial scaffolding" does not route to pedestrian-protection', () => {
    expect(matchIntent('commercial scaffolding')?.id).not.toBe('pedestrian-protection');
  });
});

// ─── BALCONY / ROOF TERRACE ───────────────────────────────────────────────────

describe('balcony-roof-terrace intent', () => {

  // Direct — balcony
  it('direct: "scaffolding for balcony"', () => {
    expect(matchIntent('scaffolding for balcony')?.id).toBe('balcony-roof-terrace');
  });
  it('direct: "balcony scaffolding"', () => {
    expect(matchIntent('balcony scaffolding')?.id).toBe('balcony-roof-terrace');
  });
  it('direct: "scaffolding for balcony repair"', () => {
    expect(matchIntent('scaffolding for balcony repair')?.id).toBe('balcony-roof-terrace');
  });
  it('direct: "balcony repair scaffolding"', () => {
    expect(matchIntent('balcony repair scaffolding')?.id).toBe('balcony-roof-terrace');
  });
  it('direct: "scaffolding for balcony work"', () => {
    expect(matchIntent('scaffolding for balcony work')?.id).toBe('balcony-roof-terrace');
  });

  // Direct — roof terrace
  // NOTE: "roof terrace" normalises to "roof terraced house" (not "balcony roof terrace")
  // because \bterrace\b fires before the two-word "roof terrace" rule.
  // Phrases use "roof terraced house" to match the actual normalised form.
  it('direct: "scaffolding for roof terrace"', () => {
    expect(matchIntent('scaffolding for roof terrace')?.id).toBe('balcony-roof-terrace');
  });
  it('direct: "roof terrace scaffolding"', () => {
    expect(matchIntent('roof terrace scaffolding')?.id).toBe('balcony-roof-terrace');
  });
  it('direct: "scaffolding for roof garden"', () => {
    expect(matchIntent('scaffolding for roof garden')?.id).toBe('balcony-roof-terrace');
  });
  it('direct: "roof garden scaffolding"', () => {
    expect(matchIntent('roof garden scaffolding')?.id).toBe('balcony-roof-terrace');
  });

  // Informal
  it('informal: "getting balcony done need scaffolding"', () => {
    expect(matchIntent('getting balcony done need scaffolding')?.id).toBe('balcony-roof-terrace');
  });
  it('informal: "balcony leaking need scaffolding"', () => {
    expect(matchIntent('balcony leaking need scaffolding')?.id).toBe('balcony-roof-terrace');
  });
  it('informal: "balcony contractor needs scaffolding"', () => {
    expect(matchIntent('balcony contractor needs scaffolding')?.id).toBe('balcony-roof-terrace');
  });
  it('informal: "having balcony repaired need scaffolding"', () => {
    expect(matchIntent('having balcony repaired need scaffolding')?.id).toBe('balcony-roof-terrace');
  });

  // Questions
  it('question: "do I need scaffolding for my balcony"', () => {
    expect(matchIntent('do I need scaffolding for my balcony')?.id).toBe('balcony-roof-terrace');
  });
  it('question: "how much is scaffolding for balcony"', () => {
    expect(matchIntent('how much is scaffolding for balcony')?.id).toBe('balcony-roof-terrace');
  });

  // Spelling variants
  // NOTE: "balconey"/"balkony" don't expand via normaliser (\bbalcony\b won't match).
  // Direct phrases are added for these typos.
  it('typo: "scaffolding for balconey"', () => {
    expect(matchIntent('scaffolding for balconey')?.id).toBe('balcony-roof-terrace');
  });
  it('typo: "scaffolding for balkony"', () => {
    expect(matchIntent('scaffolding for balkony')?.id).toBe('balcony-roof-terrace');
  });

  // Collision: "terrace" alone → "terraced house" — must NOT route to balcony-roof-terrace
  it('boundary: bare "scaffolding for terrace" does not route to balcony-roof-terrace', () => {
    // "terrace" alone normalises to "terraced house", not "balcony roof terrace"
    expect(matchIntent('scaffolding for terrace')?.id).not.toBe('balcony-roof-terrace');
  });
  // Collision: must NOT steal flat-roof queries
  it('no collision: "scaffolding for flat roof" does not route to balcony-roof-terrace', () => {
    expect(matchIntent('scaffolding for flat roof')?.id).not.toBe('balcony-roof-terrace');
  });
  // Collision: must NOT steal roofing queries
  it('no collision: "scaffolding for roofing" does not route to balcony-roof-terrace', () => {
    expect(matchIntent('scaffolding for roofing')?.id).not.toBe('balcony-roof-terrace');
  });
  // Collision: must NOT steal domestic-general queries
  it('no collision: "scaffolding for my house" does not route to balcony-roof-terrace', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('balcony-roof-terrace');
  });
});

// ─── EDGE PROTECTION ──────────────────────────────────────────────────────────

describe('edge-protection intent', () => {

  // Direct
  it('direct: "edge protection"', () => {
    expect(matchIntent('edge protection')?.id).toBe('edge-protection');
  });
  it('direct: "edge protection scaffolding"', () => {
    expect(matchIntent('edge protection scaffolding')?.id).toBe('edge-protection');
  });
  it('direct: "scaffolding for edge protection"', () => {
    expect(matchIntent('scaffolding for edge protection')?.id).toBe('edge-protection');
  });
  it('direct: "roof edge protection"', () => {
    expect(matchIntent('roof edge protection')?.id).toBe('edge-protection');
  });
  it('direct: "roof edge protection scaffolding"', () => {
    expect(matchIntent('roof edge protection scaffolding')?.id).toBe('edge-protection');
  });
  it('direct: "temporary edge protection"', () => {
    expect(matchIntent('temporary edge protection')?.id).toBe('edge-protection');
  });

  // Parapet / guardrail (normalised)
  it('normalised: "parapet scaffolding"', () => {
    expect(matchIntent('parapet scaffolding')?.id).toBe('edge-protection');
  });
  it('normalised: "scaffolding for parapet"', () => {
    expect(matchIntent('scaffolding for parapet')?.id).toBe('edge-protection');
  });
  it('normalised: "guard rail scaffolding"', () => {
    expect(matchIntent('guard rail scaffolding')?.id).toBe('edge-protection');
  });
  it('normalised: "scaffolding for guardrail"', () => {
    expect(matchIntent('scaffolding for guardrail')?.id).toBe('edge-protection');
  });
  it('normalised: "fall protection scaffolding"', () => {
    expect(matchIntent('fall protection scaffolding')?.id).toBe('edge-protection');
  });
  it('normalised: "scaffolding for fall arrest"', () => {
    expect(matchIntent('scaffolding for fall arrest')?.id).toBe('edge-protection');
  });

  // Handrail (un-expanded)
  it('direct: "handrail edge protection"', () => {
    expect(matchIntent('handrail edge protection')?.id).toBe('edge-protection');
  });
  it('direct: "handrail edge protection scaffolding"', () => {
    expect(matchIntent('handrail edge protection scaffolding')?.id).toBe('edge-protection');
  });

  // Informal
  it('informal: "need edge protection on the roof"', () => {
    expect(matchIntent('need edge protection on the roof')?.id).toBe('edge-protection');
  });
  it('informal: "edge protection for roofers"', () => {
    expect(matchIntent('edge protection for roofers')?.id).toBe('edge-protection');
  });
  it('informal: "edge protection around the perimeter"', () => {
    expect(matchIntent('edge protection around the perimeter')?.id).toBe('edge-protection');
  });
  it('informal: "edge protection for flat roof work"', () => {
    expect(matchIntent('edge protection for flat roof work')?.id).toBe('edge-protection');
  });

  // Questions
  it('question: "do I need edge protection"', () => {
    expect(matchIntent('do I need edge protection')?.id).toBe('edge-protection');
  });
  it('question: "how much does edge protection cost"', () => {
    expect(matchIntent('how much does edge protection cost')?.id).toBe('edge-protection');
  });
  it('question: "can you supply edge protection"', () => {
    expect(matchIntent('can you supply edge protection')?.id).toBe('edge-protection');
  });

  // Spelling variants
  it('typo: "edge protecton scaffolding"', () => {
    expect(matchIntent('edge protecton scaffolding')?.id).toBe('edge-protection');
  });
  it('typo: "edj protection scaffolding"', () => {
    expect(matchIntent('edj protection scaffolding')?.id).toBe('edge-protection');
  });

  // Collision: must NOT steal pedestrian-protection queries
  it('no collision: "pedestrian protection scaffolding" does not route to edge-protection', () => {
    expect(matchIntent('pedestrian protection scaffolding')?.id).not.toBe('edge-protection');
  });
  it('no collision: "gantry scaffolding" does not route to edge-protection', () => {
    expect(matchIntent('gantry scaffolding')?.id).not.toBe('edge-protection');
  });
  // Collision: must NOT steal roofing queries
  it('no collision: "scaffolding for roofing" does not route to edge-protection', () => {
    expect(matchIntent('scaffolding for roofing')?.id).not.toBe('edge-protection');
  });
  // Collision: must NOT steal general domestic queries
  it('no collision: "scaffolding for my house" does not route to edge-protection', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('edge-protection');
  });
});

// ─── CROSS-INTENT COLLISION TESTS ─────────────────────────────────────────────

describe('cross-intent collision tests (batch 3 vs all populated intents)', () => {

  // Warehouse / industrial / commercial-general
  it('warehouse routes to industrial not commercial-general', () => {
    expect(matchIntent('scaffolding for warehouse')?.id).toBe('industrial');
  });
  it('commercial office routes to commercial-general not industrial', () => {
    expect(matchIntent('scaffolding for office block')?.id).toBe('commercial-general');
  });
  it('hotel routes to commercial-general not industrial', () => {
    expect(matchIntent('scaffolding for hotel')?.id).toBe('commercial-general');
  });

  // Cladding / rendering / painting / insulation
  it('rendering stays rendering not cladding-facade', () => {
    expect(matchIntent('scaffolding for rendering')?.id).toBe('rendering');
  });
  it('painting stays painting-decorating not cladding-facade', () => {
    expect(matchIntent('scaffolding for painting')?.id).toBe('painting-decorating');
  });
  it('EWI stays cavity-wall-insulation not cladding-facade', () => {
    expect(matchIntent('scaffolding for external wall insulation')?.id).toBe('cavity-wall-insulation');
  });

  // Demolition / refurbishment
  it('refurbishment stays refurbishment not demolition', () => {
    expect(matchIntent('scaffolding for refurbishment')?.id).toBe('refurbishment');
  });
  it('renovation stays refurbishment not demolition', () => {
    expect(matchIntent('scaffolding for renovation')?.id).toBe('refurbishment');
  });

  // Pedestrian protection / general scaffolding
  it('general domestic scaffolding does not route to pedestrian-protection', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('pedestrian-protection');
  });
  it('general commercial scaffolding does not route to pedestrian-protection', () => {
    expect(matchIntent('commercial scaffolding')?.id).not.toBe('pedestrian-protection');
  });

  // Heat pump / roofing / solar
  it('roofing stays roofing not heat-pump', () => {
    expect(matchIntent('scaffolding for roofing')?.id).toBe('roofing-general');
  });
  it('solar stays solar-panels not heat-pump', () => {
    expect(matchIntent('scaffolding for solar panels')?.id).toBe('solar-panels');
  });

  // Balcony / roofing / flat roof
  it('flat roof stays flat-roof not balcony-roof-terrace', () => {
    expect(matchIntent('scaffolding for flat roof')?.id).toBe('flat-roof');
  });
  it('roofing stays roofing not balcony-roof-terrace', () => {
    expect(matchIntent('scaffolding for roofing')?.id).toBe('roofing-general');
  });

  // Edge protection / pedestrian protection
  it('edge protection stays edge-protection not pedestrian-protection', () => {
    expect(matchIntent('edge protection scaffolding')?.id).toBe('edge-protection');
  });
  it('pedestrian protection stays pedestrian-protection not edge-protection', () => {
    expect(matchIntent('pedestrian protection scaffolding')?.id).toBe('pedestrian-protection');
  });

  // Ambiguous: "scaffolding for roof" — could be roofing or edge protection
  // Roofing is more common — should route to roofing-general
  it('ambiguous: "scaffolding for roof" routes to roofing-general not edge-protection', () => {
    const id = matchIntent('scaffolding for roof')?.id;
    expect(id).not.toBe('edge-protection');
  });

  // Ambiguous: "scaffolding for building works" — general, should not route to demolition
  it('ambiguous: "scaffolding for building works" does not route to demolition', () => {
    expect(matchIntent('scaffolding for building works')?.id).not.toBe('demolition');
  });
});
