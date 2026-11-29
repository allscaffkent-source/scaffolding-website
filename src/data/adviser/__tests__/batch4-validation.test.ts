/**
 * Batch 4 validation — final/low-priority intent stubs
 *
 * Intents under test:
 *   stair-tower, loading-bays, lift-shaft, lightwell,
 *   structural-steel, timber-frame, inspection, design-compliance
 *
 * Tests cover:
 *   - obvious examples
 *   - informal UK wording
 *   - spelling mistakes / voice-transcription variants
 *   - short queries
 *   - longer conversational queries
 *   - ambiguous queries
 *   - collisions against all previously populated intents
 */

import { describe, it, expect } from 'vitest';
import { matchIntent } from '../resolver';

// ─── stair-tower ─────────────────────────────────────────────────────────────

describe('stair-tower intent', () => {
  it('direct: "stair tower"', () => {
    expect(matchIntent('stair tower')?.id).toBe('stair-tower');
  });
  it('direct: "stair tower scaffolding"', () => {
    expect(matchIntent('stair tower scaffolding')?.id).toBe('stair-tower');
  });
  it('direct: "scaffold stair tower"', () => {
    expect(matchIntent('scaffold stair tower')?.id).toBe('stair-tower');
  });
  it('direct: "need a stair tower"', () => {
    expect(matchIntent('need a stair tower')?.id).toBe('stair-tower');
  });
  it('normalised: "temporary stairs"', () => {
    // "temporary stairs" → "stair tower"
    expect(matchIntent('temporary stairs')?.id).toBe('stair-tower');
  });
  it('normalised: "temporary staircase"', () => {
    // "temporary staircase" → "stair tower"
    expect(matchIntent('temporary staircase')?.id).toBe('stair-tower');
  });
  it('normalised: "staircase tower"', () => {
    // "staircase tower" → "stair tower"
    expect(matchIntent('staircase tower')?.id).toBe('stair-tower');
  });
  it('informal: "stair tower for the site"', () => {
    expect(matchIntent('stair tower for the site')?.id).toBe('stair-tower');
  });
  it('informal: "stair tower for access to upper floors"', () => {
    expect(matchIntent('stair tower for access to upper floors')?.id).toBe('stair-tower');
  });
  it('informal: "getting a stair tower erected"', () => {
    expect(matchIntent('getting a stair tower erected')?.id).toBe('stair-tower');
  });
  it('question: "do you do stair tower scaffolding"', () => {
    expect(matchIntent('do you do stair tower scaffolding')?.id).toBe('stair-tower');
  });
  it('question: "how much is a stair tower"', () => {
    expect(matchIntent('how much is a stair tower')?.id).toBe('stair-tower');
  });
  it('typo: "stair towa scaffolding"', () => {
    expect(matchIntent('stair towa scaffolding')?.id).toBe('stair-tower');
  });
  // Boundary: general access must NOT route to stair-tower
  it('no collision: "scaffolding for access" does not route to stair-tower', () => {
    expect(matchIntent('scaffolding for access')?.id).not.toBe('stair-tower');
  });
  it('no collision: "scaffolding for site access" does not route to stair-tower', () => {
    expect(matchIntent('scaffolding for site access')?.id).not.toBe('stair-tower');
  });
  it('no collision: "loading bay scaffolding" does not route to stair-tower', () => {
    expect(matchIntent('loading bay scaffolding')?.id).not.toBe('stair-tower');
  });
});

// ─── loading-bays ─────────────────────────────────────────────────────────────

describe('loading-bays intent', () => {
  it('direct: "loading bay scaffolding"', () => {
    expect(matchIntent('loading bay scaffolding')?.id).toBe('loading-bays');
  });
  it('direct: "scaffold loading bay"', () => {
    expect(matchIntent('scaffold loading bay')?.id).toBe('loading-bays');
  });
  it('direct: "need a loading bay on the scaffold"', () => {
    expect(matchIntent('need a loading bay on the scaffold')?.id).toBe('loading-bays');
  });
  it('normalised: "material hoist scaffolding"', () => {
    // "material hoist" → "loading bays material access"
    expect(matchIntent('material hoist scaffolding')?.id).toBe('loading-bays');
  });
  it('normalised: "scaffold hoist"', () => {
    // "hoist" → "loading bays material access"
    expect(matchIntent('scaffold hoist')?.id).toBe('loading-bays');
  });
  it('normalised: "need a hoist on the scaffold"', () => {
    expect(matchIntent('need a hoist on the scaffold')?.id).toBe('loading-bays');
  });
  it('informal: "loading bay for materials delivery"', () => {
    expect(matchIntent('loading bay for materials delivery')?.id).toBe('loading-bays');
  });
  it('informal: "getting materials up to the scaffold"', () => {
    expect(matchIntent('getting materials up to the scaffold')?.id).toBe('loading-bays');
  });
  it('informal: "need to get materials up to the scaffold"', () => {
    expect(matchIntent('need to get materials up to the scaffold')?.id).toBe('loading-bays');
  });
  it('question: "do you do loading bays material access"', () => {
    expect(matchIntent('do you do loading bays material access')?.id).toBe('loading-bays');
  });
  it('question: "how much does loading bays material access cost"', () => {
    expect(matchIntent('how much does loading bays material access cost')?.id).toBe('loading-bays');
  });
  // Boundary: ordinary scaffold platform must NOT route to loading-bays
  it('no collision: "scaffold platform" does not route to loading-bays', () => {
    expect(matchIntent('scaffold platform')?.id).not.toBe('loading-bays');
  });
  it('no collision: "stair tower scaffolding" does not route to loading-bays', () => {
    expect(matchIntent('stair tower scaffolding')?.id).not.toBe('loading-bays');
  });
});

// ─── lift-shaft ───────────────────────────────────────────────────────────────

describe('lift-shaft intent', () => {
  it('direct: "scaffolding for lift shaft"', () => {
    expect(matchIntent('scaffolding for lift shaft')?.id).toBe('lift-shaft');
  });
  it('direct: "lift shaft scaffolding"', () => {
    expect(matchIntent('lift shaft scaffolding')?.id).toBe('lift-shaft');
  });
  it('direct: "scaffolding in lift shaft"', () => {
    expect(matchIntent('scaffolding in lift shaft')?.id).toBe('lift-shaft');
  });
  it('direct: "scaffolding for lift shaft installation"', () => {
    expect(matchIntent('scaffolding for lift shaft installation')?.id).toBe('lift-shaft');
  });
  it('normalised: "elevator shaft scaffolding"', () => {
    // "elevator shaft" → "lift shaft"
    expect(matchIntent('elevator shaft scaffolding')?.id).toBe('lift-shaft');
  });
  it('informal: "lift shaft needs scaffolding"', () => {
    expect(matchIntent('lift shaft needs scaffolding')?.id).toBe('lift-shaft');
  });
  it('informal: "lift being installed need scaffolding in shaft"', () => {
    expect(matchIntent('lift being installed need scaffolding in shaft')?.id).toBe('lift-shaft');
  });
  it('informal: "working in the lift shaft need scaffolding"', () => {
    expect(matchIntent('working in the lift shaft need scaffolding')?.id).toBe('lift-shaft');
  });
  it('question: "do you do lift shaft scaffolding"', () => {
    expect(matchIntent('do you do lift shaft scaffolding')?.id).toBe('lift-shaft');
  });
  it('question: "how much is scaffolding for lift shaft"', () => {
    expect(matchIntent('how much is scaffolding for lift shaft')?.id).toBe('lift-shaft');
  });
  it('typo: "lift shaf scaffolding"', () => {
    expect(matchIntent('lift shaf scaffolding')?.id).toBe('lift-shaft');
  });
  // Boundary: general internal scaffolding must NOT route to lift-shaft
  it('no collision: "internal scaffolding" does not route to lift-shaft', () => {
    expect(matchIntent('internal scaffolding')?.id).not.toBe('lift-shaft');
  });
  it('no collision: "industrial scaffolding" does not route to lift-shaft', () => {
    expect(matchIntent('industrial scaffolding')?.id).not.toBe('lift-shaft');
  });
});

// ─── lightwell ────────────────────────────────────────────────────────────────

describe('lightwell intent', () => {
  it('direct: "scaffolding for lightwell"', () => {
    expect(matchIntent('scaffolding for lightwell')?.id).toBe('lightwell');
  });
  it('direct: "lightwell scaffolding"', () => {
    expect(matchIntent('lightwell scaffolding')?.id).toBe('lightwell');
  });
  it('direct: "scaffolding for lightwell basement"', () => {
    expect(matchIntent('scaffolding for lightwell basement')?.id).toBe('lightwell');
  });
  it('direct: "scaffolding in lightwell"', () => {
    expect(matchIntent('scaffolding in lightwell')?.id).toBe('lightwell');
  });
  it('direct: "scaffolding around lightwell"', () => {
    expect(matchIntent('scaffolding around lightwell')?.id).toBe('lightwell');
  });
  it('normalised: "light well scaffolding"', () => {
    // "light well" → "lightwell basement"
    expect(matchIntent('light well scaffolding')?.id).toBe('lightwell');
  });
  it('informal: "lightwell needs scaffolding"', () => {
    expect(matchIntent('lightwell needs scaffolding')?.id).toBe('lightwell');
  });
  it('informal: "scaffolding to access the lightwell"', () => {
    expect(matchIntent('scaffolding to access the lightwell')?.id).toBe('lightwell');
  });
  it('informal: "working in the lightwell need scaffolding"', () => {
    expect(matchIntent('working in the lightwell need scaffolding')?.id).toBe('lightwell');
  });
  it('question: "do you do lightwell basement scaffolding"', () => {
    expect(matchIntent('do you do lightwell basement scaffolding')?.id).toBe('lightwell');
  });
  it('question: "how much is scaffolding for lightwell basement"', () => {
    expect(matchIntent('how much is scaffolding for lightwell basement')?.id).toBe('lightwell');
  });
  it('typo: "scaffolding for lighwell"', () => {
    expect(matchIntent('scaffolding for lighwell')?.id).toBe('lightwell');
  });
  // Boundary: general basement/domestic must NOT route to lightwell
  it('no collision: "scaffolding for my house" does not route to lightwell', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('lightwell');
  });
  it('no collision: "domestic scaffolding" does not route to lightwell', () => {
    expect(matchIntent('domestic scaffolding')?.id).not.toBe('lightwell');
  });
});

// ─── structural-steel ─────────────────────────────────────────────────────────

describe('structural-steel intent', () => {
  it('direct: "scaffolding for structural steel"', () => {
    expect(matchIntent('scaffolding for structural steel')?.id).toBe('structural-steel');
  });
  it('direct: "structural steel scaffolding"', () => {
    expect(matchIntent('structural steel scaffolding')?.id).toBe('structural-steel');
  });
  it('direct: "scaffolding for structural steel installation"', () => {
    expect(matchIntent('scaffolding for structural steel installation')?.id).toBe('structural-steel');
  });
  it('direct: "scaffolding for rsj installation"', () => {
    expect(matchIntent('scaffolding for rsj installation')?.id).toBe('structural-steel');
  });
  it('direct: "rsj scaffolding"', () => {
    expect(matchIntent('rsj scaffolding')?.id).toBe('structural-steel');
  });
  it('direct: "scaffolding for steel beam"', () => {
    expect(matchIntent('scaffolding for steel beam')?.id).toBe('structural-steel');
  });
  it('direct: "steel beam scaffolding"', () => {
    expect(matchIntent('steel beam scaffolding')?.id).toBe('structural-steel');
  });
  it('normalised: "scaffolding for rsj"', () => {
    // "rsj" → "structural steel rsj"
    expect(matchIntent('scaffolding for rsj')?.id).toBe('structural-steel');
  });
  it('normalised: "scaffolding for i beam"', () => {
    // "i beam" → "structural steel rsj"
    expect(matchIntent('scaffolding for i beam')?.id).toBe('structural-steel');
  });
  it('informal: "structural steel being installed need scaffolding"', () => {
    expect(matchIntent('structural steel being installed need scaffolding')?.id).toBe('structural-steel');
  });
  it('informal: "structural steel contractor needs scaffolding"', () => {
    expect(matchIntent('structural steel contractor needs scaffolding')?.id).toBe('structural-steel');
  });
  it('informal: "getting structural steel installed need scaffolding"', () => {
    expect(matchIntent('getting structural steel installed need scaffolding')?.id).toBe('structural-steel');
  });
  it('question: "do i need scaffolding for structural steel"', () => {
    expect(matchIntent('do i need scaffolding for structural steel')?.id).toBe('structural-steel');
  });
  it('question: "how much is scaffolding for structural steel"', () => {
    expect(matchIntent('how much is scaffolding for structural steel')?.id).toBe('structural-steel');
  });
  // Boundary: industrial scaffolding must NOT route to structural-steel
  it('no collision: "industrial scaffolding" does not route to structural-steel', () => {
    expect(matchIntent('industrial scaffolding')?.id).not.toBe('structural-steel');
  });
  it('no collision: "commercial scaffolding" does not route to structural-steel', () => {
    expect(matchIntent('commercial scaffolding')?.id).not.toBe('structural-steel');
  });
  it('no collision: "timber frame scaffolding" does not route to structural-steel', () => {
    expect(matchIntent('timber frame scaffolding')?.id).not.toBe('structural-steel');
  });
});

// ─── timber-frame ─────────────────────────────────────────────────────────────

describe('timber-frame intent', () => {
  it('direct: "scaffolding for timber frame"', () => {
    expect(matchIntent('scaffolding for timber frame')?.id).toBe('timber-frame');
  });
  it('direct: "timber frame scaffolding"', () => {
    expect(matchIntent('timber frame scaffolding')?.id).toBe('timber-frame');
  });
  it('direct: "scaffolding for timber frame construction"', () => {
    expect(matchIntent('scaffolding for timber frame construction')?.id).toBe('timber-frame');
  });
  it('direct: "scaffolding for timber frame house"', () => {
    expect(matchIntent('scaffolding for timber frame house')?.id).toBe('timber-frame');
  });
  it('normalised: "scaffolding for oak frame"', () => {
    // "oak frame" → "timber frame"
    expect(matchIntent('scaffolding for oak frame')?.id).toBe('timber-frame');
  });
  it('normalised: "oak frame scaffolding"', () => {
    expect(matchIntent('oak frame scaffolding')?.id).toBe('timber-frame');
  });
  it('informal: "building a timber frame house need scaffolding"', () => {
    expect(matchIntent('building a timber frame house need scaffolding')?.id).toBe('timber-frame');
  });
  it('informal: "timber frame contractor needs scaffolding"', () => {
    expect(matchIntent('timber frame contractor needs scaffolding')?.id).toBe('timber-frame');
  });
  it('informal: "timber frame going up need scaffolding"', () => {
    expect(matchIntent('timber frame going up need scaffolding')?.id).toBe('timber-frame');
  });
  it('question: "do you do timber frame scaffolding"', () => {
    expect(matchIntent('do you do timber frame scaffolding')?.id).toBe('timber-frame');
  });
  it('question: "how much is scaffolding for timber frame"', () => {
    expect(matchIntent('how much is scaffolding for timber frame')?.id).toBe('timber-frame');
  });
  it('typo: "scaffolding for timberframe"', () => {
    expect(matchIntent('scaffolding for timberframe')?.id).toBe('timber-frame');
  });
  // Boundary: domestic/new-build must NOT route to timber-frame
  it('no collision: "scaffolding for new build" does not route to timber-frame', () => {
    expect(matchIntent('scaffolding for new build')?.id).not.toBe('timber-frame');
  });
  it('no collision: "scaffolding for my house" does not route to timber-frame', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('timber-frame');
  });
  it('no collision: "structural steel scaffolding" does not route to timber-frame', () => {
    expect(matchIntent('structural steel scaffolding')?.id).not.toBe('timber-frame');
  });
});

// ─── inspection ───────────────────────────────────────────────────────────────

describe('inspection intent', () => {
  it('direct: "scaffolding inspection"', () => {
    expect(matchIntent('scaffolding inspection')?.id).toBe('inspection');
  });
  it('direct: "scaffold inspection"', () => {
    expect(matchIntent('scaffold inspection')?.id).toBe('inspection');
  });
  it('direct: "need a scaffolding inspection"', () => {
    expect(matchIntent('need a scaffolding inspection')?.id).toBe('inspection');
  });
  it('direct: "scaffolding inspection service"', () => {
    expect(matchIntent('scaffolding inspection service')?.id).toBe('inspection');
  });
  it('normalised: "scaffolding handover"', () => {
    // "handover" → "scaffolding inspection"
    expect(matchIntent('scaffolding handover')?.id).toBe('inspection');
  });
  it('normalised: "scaffold handover certificate"', () => {
    expect(matchIntent('scaffold handover certificate')?.id).toBe('inspection');
  });
  it('informal: "scaffolding needs inspecting"', () => {
    expect(matchIntent('scaffolding needs inspecting')?.id).toBe('inspection');
  });
  it('informal: "need someone to inspect the scaffolding"', () => {
    expect(matchIntent('need someone to inspect the scaffolding')?.id).toBe('inspection');
  });
  it('informal: "getting the scaffolding inspected"', () => {
    expect(matchIntent('getting the scaffolding inspected')?.id).toBe('inspection');
  });
  it('informal: "weekly scaffolding inspection"', () => {
    expect(matchIntent('weekly scaffolding inspection')?.id).toBe('inspection');
  });
  it('question: "do you do scaffolding inspections"', () => {
    expect(matchIntent('do you do scaffolding inspections')?.id).toBe('inspection');
  });
  it('question: "can you inspect my scaffolding"', () => {
    expect(matchIntent('can you inspect my scaffolding')?.id).toBe('inspection');
  });
  it('question: "how much is a scaffolding inspection"', () => {
    expect(matchIntent('how much is a scaffolding inspection')?.id).toBe('inspection');
  });
  it('typo: "scaffolding inspecshun"', () => {
    expect(matchIntent('scaffolding inspecshun')?.id).toBe('inspection');
  });
  // Boundary: general scaffolding must NOT route to inspection
  it('no collision: "scaffolding for my house" does not route to inspection', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('inspection');
  });
  it('no collision: "commercial scaffolding" does not route to inspection', () => {
    expect(matchIntent('commercial scaffolding')?.id).not.toBe('inspection');
  });
  it('no collision: "scaffolding for roofing" does not route to inspection', () => {
    expect(matchIntent('scaffolding for roofing')?.id).not.toBe('inspection');
  });
  // Boundary: design-compliance must NOT route to inspection
  it('no collision: "scaffolding design" does not route to inspection', () => {
    expect(matchIntent('scaffolding design')?.id).not.toBe('inspection');
  });
});

// ─── design-compliance ────────────────────────────────────────────────────────

describe('design-compliance intent', () => {
  it('direct: "scaffolding design"', () => {
    expect(matchIntent('scaffolding design')?.id).toBe('design-compliance');
  });
  it('direct: "scaffold design"', () => {
    expect(matchIntent('scaffold design')?.id).toBe('design-compliance');
  });
  it('direct: "scaffolding design service"', () => {
    expect(matchIntent('scaffolding design service')?.id).toBe('design-compliance');
  });
  it('direct: "scaffolding design compliance"', () => {
    expect(matchIntent('scaffolding design compliance')?.id).toBe('design-compliance');
  });
  it('direct: "need a scaffolding design"', () => {
    expect(matchIntent('need a scaffolding design')?.id).toBe('design-compliance');
  });
  it('normalised: "scaffold compliance"', () => {
    // "compliance" → "scaffolding design compliance"
    expect(matchIntent('scaffold compliance')?.id).toBe('design-compliance');
  });
  it('normalised: "scaffolding compliance documentation"', () => {
    expect(matchIntent('scaffolding compliance documentation')?.id).toBe('design-compliance');
  });
  it('informal: "need scaffolding design drawings"', () => {
    expect(matchIntent('need scaffolding design drawings')?.id).toBe('design-compliance');
  });
  it('informal: "need scaffolding compliance documentation"', () => {
    expect(matchIntent('need scaffolding compliance documentation')?.id).toBe('design-compliance');
  });
  it('informal: "scaffolding design for complex project"', () => {
    expect(matchIntent('scaffolding design for complex project')?.id).toBe('design-compliance');
  });
  it('informal: "scaffolding compliance for the site"', () => {
    expect(matchIntent('scaffolding compliance for the site')?.id).toBe('design-compliance');
  });
  it('question: "do you do scaffolding design"', () => {
    expect(matchIntent('do you do scaffolding design')?.id).toBe('design-compliance');
  });
  it('question: "can you provide scaffolding design"', () => {
    expect(matchIntent('can you provide scaffolding design')?.id).toBe('design-compliance');
  });
  it('question: "how much is a scaffolding design"', () => {
    expect(matchIntent('how much is a scaffolding design')?.id).toBe('design-compliance');
  });
  it('typo: "scaffolding dezign"', () => {
    expect(matchIntent('scaffolding dezign')?.id).toBe('design-compliance');
  });
  it('typo: "scaffolding complianse"', () => {
    expect(matchIntent('scaffolding complianse')?.id).toBe('design-compliance');
  });
  // Boundary: general scaffolding must NOT route to design-compliance
  it('no collision: "scaffolding for my house" does not route to design-compliance', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('design-compliance');
  });
  it('no collision: "commercial scaffolding" does not route to design-compliance', () => {
    expect(matchIntent('commercial scaffolding')?.id).not.toBe('design-compliance');
  });
  // Boundary: inspection must NOT route to design-compliance
  it('no collision: "scaffolding inspection" does not route to design-compliance', () => {
    expect(matchIntent('scaffolding inspection')?.id).not.toBe('design-compliance');
  });
  it('no collision: "need a scaffolding inspection" does not route to design-compliance', () => {
    expect(matchIntent('need a scaffolding inspection')?.id).not.toBe('design-compliance');
  });
});

// ─── cross-intent collision tests (batch 4 vs all populated intents) ──────────

describe('cross-intent collision tests (batch 4 vs all populated intents)', () => {
  // stair-tower vs general access
  it('stair tower routes to stair-tower not domestic-general', () => {
    expect(matchIntent('stair tower scaffolding')?.id).toBe('stair-tower');
  });
  it('stair tower routes to stair-tower not commercial-general', () => {
    expect(matchIntent('stair tower for the building')?.id).toBe('stair-tower');
  });
  // loading-bays vs scaffold platform
  it('loading bay routes to loading-bays not industrial', () => {
    expect(matchIntent('loading bay scaffolding')?.id).toBe('loading-bays');
  });
  it('material hoist routes to loading-bays not industrial', () => {
    expect(matchIntent('material hoist scaffolding')?.id).toBe('loading-bays');
  });
  // lift-shaft vs internal/industrial
  it('lift shaft routes to lift-shaft not industrial', () => {
    expect(matchIntent('scaffolding for lift shaft')?.id).toBe('lift-shaft');
  });
  it('lift shaft routes to lift-shaft not commercial-general', () => {
    expect(matchIntent('lift shaft installation scaffolding')?.id).toBe('lift-shaft');
  });
  // lightwell vs basement/domestic
  it('lightwell routes to lightwell not domestic-general', () => {
    expect(matchIntent('lightwell scaffolding')?.id).toBe('lightwell');
  });
  it('lightwell routes to lightwell not refurbishment', () => {
    expect(matchIntent('scaffolding for lightwell basement conversion')?.id).toBe('lightwell');
  });
  // structural-steel vs industrial/commercial
  it('structural steel routes to structural-steel not industrial', () => {
    expect(matchIntent('structural steel scaffolding')?.id).toBe('structural-steel');
  });
  it('rsj routes to structural-steel not commercial-general', () => {
    expect(matchIntent('rsj scaffolding')?.id).toBe('structural-steel');
  });
  it('steel beam routes to structural-steel not industrial', () => {
    expect(matchIntent('steel beam scaffolding')?.id).toBe('structural-steel');
  });
  // timber-frame vs domestic/new-build
  it('timber frame routes to timber-frame not new-build', () => {
    expect(matchIntent('timber frame scaffolding')?.id).toBe('timber-frame');
  });
  it('timber frame routes to timber-frame not domestic-general', () => {
    expect(matchIntent('scaffolding for timber frame house')?.id).toBe('timber-frame');
  });
  // inspection vs general scaffolding
  it('scaffolding inspection routes to inspection not domestic-general', () => {
    expect(matchIntent('scaffolding inspection')?.id).toBe('inspection');
  });
  it('scaffold handover routes to inspection not design-compliance', () => {
    expect(matchIntent('scaffold handover')?.id).toBe('inspection');
  });
  // design-compliance vs general scaffolding
  it('scaffolding design routes to design-compliance not commercial-general', () => {
    expect(matchIntent('scaffolding design')?.id).toBe('design-compliance');
  });
  it('scaffold compliance routes to design-compliance not inspection', () => {
    expect(matchIntent('scaffold compliance')?.id).toBe('design-compliance');
  });
  // ambiguous: "scaffolding for building works" must not route to any batch-4 intent
  it('ambiguous: "scaffolding for building works" does not route to stair-tower', () => {
    expect(matchIntent('scaffolding for building works')?.id).not.toBe('stair-tower');
  });
  it('ambiguous: "scaffolding for building works" does not route to inspection', () => {
    expect(matchIntent('scaffolding for building works')?.id).not.toBe('inspection');
  });
  it('ambiguous: "scaffolding for building works" does not route to design-compliance', () => {
    expect(matchIntent('scaffolding for building works')?.id).not.toBe('design-compliance');
  });
  // safety mention must NOT route to design-compliance
  it('incidental safety mention does not route to design-compliance', () => {
    expect(matchIntent('scaffolding must be safe')?.id).not.toBe('design-compliance');
  });
  // "safe access" must NOT route to stair-tower
  it('"safe access scaffolding" does not route to stair-tower', () => {
    expect(matchIntent('safe access scaffolding')?.id).not.toBe('stair-tower');
  });
});
