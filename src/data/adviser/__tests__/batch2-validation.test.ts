/**
 * Batch 2 intent population — validation tests
 *
 * Covers: cavity-wall-insulation, refurbishment, barn-agricultural
 *
 * Tests:
 *   - Representative natural-language customer questions
 *   - Informal customer wording
 *   - Spelling / voice-transcription variations
 *   - Mixed / ambiguous queries
 *   - Collision testing against adjacent intents
 */

import { describe, it, expect } from 'vitest';
import { matchIntent } from '../resolver';

// ─── CAVITY WALL INSULATION ───────────────────────────────────────────────────

describe('cavity-wall-insulation intent', () => {

  // ── Scaffolding + specific EWI/cavity qualifier ──────────────────────────

  it('direct: "scaffolding for cavity wall insulation"', () => {
    expect(matchIntent('scaffolding for cavity wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('direct: "cavity wall insulation scaffolding"', () => {
    expect(matchIntent('cavity wall insulation scaffolding')?.id).toBe('cavity-wall-insulation');
  });
  it('direct: "scaffolding for external wall insulation"', () => {
    expect(matchIntent('scaffolding for external wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('direct: "external wall insulation scaffolding"', () => {
    expect(matchIntent('external wall insulation scaffolding')?.id).toBe('cavity-wall-insulation');
  });
  it('direct: "scaffolding for wall insulation"', () => {
    expect(matchIntent('scaffolding for wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('abbreviation: "scaffolding for EWI"', () => {
    expect(matchIntent('scaffolding for EWI')?.id).toBe('cavity-wall-insulation');
  });
  it('abbreviation: "EWI scaffolding"', () => {
    expect(matchIntent('EWI scaffolding')?.id).toBe('cavity-wall-insulation');
  });
  it('abbreviation: "need scaffolding for EWI"', () => {
    expect(matchIntent('need scaffolding for EWI')?.id).toBe('cavity-wall-insulation');
  });

  // ── Cavity-specific enquiries without "scaffolding" in the input ──────────

  it('cavity-specific: "I need cavity wall insulation"', () => {
    expect(matchIntent('I need cavity wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "need insulation in the cavity"', () => {
    expect(matchIntent('need insulation in the cavity')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "insulation in the cavity"', () => {
    expect(matchIntent('insulation in the cavity')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "cavity insulation"', () => {
    expect(matchIntent('cavity insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "we\'re having external wall insulation done"', () => {
    expect(matchIntent("we're having external wall insulation done")?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "I need EWI"', () => {
    expect(matchIntent('I need EWI')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "insulating the external walls"', () => {
    expect(matchIntent('insulating the external walls')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "insulating the outside of my house"', () => {
    expect(matchIntent('insulating the outside of my house')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "putting insulation on the outside of my house"', () => {
    expect(matchIntent('putting insulation on the outside of my house')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "having ewi done"', () => {
    expect(matchIntent('having ewi done')?.id).toBe('cavity-wall-insulation');
  });
  it('cavity-specific: "getting ewi done"', () => {
    expect(matchIntent('getting ewi done')?.id).toBe('cavity-wall-insulation');
  });

  // ── Informal wording with scaffolding + specific qualifier ────────────────

  it('informal: "getting cavity wall insulation done need scaffolding"', () => {
    expect(matchIntent('getting cavity wall insulation done need scaffolding')?.id).toBe('cavity-wall-insulation');
  });
  it('informal: "insulation company coming need scaffolding"', () => {
    expect(matchIntent('insulation company coming need scaffolding')?.id).toBe('cavity-wall-insulation');
  });
  it('informal: "getting insulation put on my house need scaffolding"', () => {
    expect(matchIntent('getting insulation put on my house need scaffolding')?.id).toBe('cavity-wall-insulation');
  });
  it('informal: "my house is getting insulated need scaffolding"', () => {
    expect(matchIntent('my house is getting insulated need scaffolding')?.id).toBe('cavity-wall-insulation');
  });
  it('informal: "insulating the outside of my house need scaffolding"', () => {
    expect(matchIntent('insulating the outside of my house need scaffolding')?.id).toBe('cavity-wall-insulation');
  });

  // ── Housing association / retrofit context ────────────────────────────────

  it('context: "scaffolding for housing association insulation"', () => {
    expect(matchIntent('scaffolding for housing association insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('context: "scaffolding for retrofit insulation"', () => {
    expect(matchIntent('scaffolding for retrofit insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('context: "scaffolding for eco scheme insulation"', () => {
    expect(matchIntent('scaffolding for eco scheme insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('context: "scaffolding for whole house insulation"', () => {
    expect(matchIntent('scaffolding for whole house insulation')?.id).toBe('cavity-wall-insulation');
  });

  // ── Questions ─────────────────────────────────────────────────────────────

  it('question: "do I need scaffolding for cavity wall insulation"', () => {
    expect(matchIntent('do I need scaffolding for cavity wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('question: "how much is scaffolding for cavity wall insulation"', () => {
    expect(matchIntent('how much is scaffolding for cavity wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('question: "do I need scaffolding for external wall insulation"', () => {
    expect(matchIntent('do I need scaffolding for external wall insulation')?.id).toBe('cavity-wall-insulation');
  });

  // ── Spelling / voice-transcription variants ───────────────────────────────

  it('typo: "scaffolding for cavety wall insulation"', () => {
    expect(matchIntent('scaffolding for cavety wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('typo: "scaffolding for cavaty wall insulation"', () => {
    expect(matchIntent('scaffolding for cavaty wall insulation')?.id).toBe('cavity-wall-insulation');
  });
  it('typo: "scaffolding for ewi work"', () => {
    expect(matchIntent('scaffolding for ewi work')?.id).toBe('cavity-wall-insulation');
  });

  // ── Vague insulation-only inputs — must NOT route to cavity-wall-insulation ─
  // Bare "insulation" (un-expanded) scores 0 against all phrases in this intent.
  // Every phrase requires at least one specific EWI/cavity qualifier.

  it('vague: bare "insulation" → not cavity-wall-insulation', () => {
    expect(matchIntent('insulation')?.id ?? null).not.toBe('cavity-wall-insulation');
  });
  it('vague: "I need insulation" → not cavity-wall-insulation', () => {
    expect(matchIntent('I need insulation')?.id ?? null).not.toBe('cavity-wall-insulation');
  });
  it('vague: "looking at insulation" → not cavity-wall-insulation', () => {
    expect(matchIntent('looking at insulation')?.id ?? null).not.toBe('cavity-wall-insulation');
  });
  it('vague: "what about insulation?" → not cavity-wall-insulation', () => {
    expect(matchIntent('what about insulation?')?.id ?? null).not.toBe('cavity-wall-insulation');
  });
  it('vague: "we need some insulation" → not cavity-wall-insulation', () => {
    expect(matchIntent('we need some insulation')?.id ?? null).not.toBe('cavity-wall-insulation');
  });
  it('vague: "need insulation" → not cavity-wall-insulation', () => {
    expect(matchIntent('need insulation')?.id ?? null).not.toBe('cavity-wall-insulation');
  });
  it('vague: "i need some insulation" → not cavity-wall-insulation', () => {
    expect(matchIntent('i need some insulation')?.id ?? null).not.toBe('cavity-wall-insulation');
  });

  // ── Collision tests ───────────────────────────────────────────────────────

  it('no collision: "scaffolding for external wall insulation" does not route to rendering', () => {
    expect(matchIntent('scaffolding for external wall insulation')?.id).not.toBe('rendering');
  });

  // "solid wall insulation" — different product from EWI/cavity.
  // The normaliser expands "wall insulation" → "external wall insulation" inside the phrase,
  // producing "solid external wall insulation" which contains "external wall insulation"
  // as a substring. Routing to cavity-wall-insulation is an acceptable fallback
  // (same scaffolding requirement). Documents the known normaliser limitation.
  it('boundary (normaliser limitation): "scaffolding for solid wall insulation" — acceptable to route to cavity-wall-insulation', () => {
    const id = matchIntent('scaffolding for solid wall insulation')?.id;
    expect(id).toBeTruthy();
    expect(['cavity-wall-insulation', 'rendering', 'domestic-general']).toContain(id);
  });

  it('boundary (normaliser limitation): "scaffolding for internal wall insulation" — acceptable to route to cavity-wall-insulation', () => {
    const id = matchIntent('scaffolding for internal wall insulation')?.id;
    expect(id).toBeTruthy();
    expect(['cavity-wall-insulation', 'rendering', 'domestic-general']).toContain(id);
  });

  it('no collision: "scaffolding for rendering" still routes to rendering', () => {
    expect(matchIntent('scaffolding for rendering')?.id).toBe('rendering');
  });
  it('no collision: "getting my house rendered need scaffolding" still routes to rendering', () => {
    expect(matchIntent('getting my house rendered need scaffolding')?.id).toBe('rendering');
  });

  it('no collision: "scaffolding for cladding" does not route to cavity-wall-insulation', () => {
    expect(matchIntent('scaffolding for cladding')?.id).not.toBe('cavity-wall-insulation');
  });
});

// ─── REFURBISHMENT ────────────────────────────────────────────────────────────

describe('refurbishment intent', () => {

  // Representative natural-language
  it('direct: "scaffolding for refurbishment"', () => {
    expect(matchIntent('scaffolding for refurbishment')?.id).toBe('refurbishment');
  });
  it('direct: "refurbishment scaffolding"', () => {
    expect(matchIntent('refurbishment scaffolding')?.id).toBe('refurbishment');
  });
  it('direct: "scaffolding for a refurb"', () => {
    expect(matchIntent('scaffolding for a refurb')?.id).toBe('refurbishment');
  });
  it('direct: "refurb scaffolding"', () => {
    expect(matchIntent('refurb scaffolding')?.id).toBe('refurbishment');
  });
  it('direct: "scaffolding for renovation"', () => {
    expect(matchIntent('scaffolding for renovation')?.id).toBe('refurbishment');
  });
  it('direct: "renovation scaffolding"', () => {
    expect(matchIntent('renovation scaffolding')?.id).toBe('refurbishment');
  });
  it('direct: "scaffolding for property refurbishment"', () => {
    expect(matchIntent('scaffolding for property refurbishment')?.id).toBe('refurbishment');
  });
  it('direct: "scaffolding for house refurbishment"', () => {
    expect(matchIntent('scaffolding for house refurbishment')?.id).toBe('refurbishment');
  });
  it('direct: "scaffolding for full refurbishment"', () => {
    expect(matchIntent('scaffolding for full refurbishment')?.id).toBe('refurbishment');
  });
  it('direct: "scaffolding for building renovation"', () => {
    expect(matchIntent('scaffolding for building renovation')?.id).toBe('refurbishment');
  });

  // Landlord / HMO context
  it('context: "scaffolding for landlord refurbishment"', () => {
    expect(matchIntent('scaffolding for landlord refurbishment')?.id).toBe('refurbishment');
  });
  it('context: "scaffolding for landlord refurb"', () => {
    expect(matchIntent('scaffolding for landlord refurb')?.id).toBe('refurbishment');
  });
  it('context: "scaffolding for HMO refurbishment"', () => {
    expect(matchIntent('scaffolding for HMO refurbishment')?.id).toBe('refurbishment');
  });
  it('context: "scaffolding for buy to let refurbishment"', () => {
    expect(matchIntent('scaffolding for buy to let refurbishment')?.id).toBe('refurbishment');
  });

  // Flat / block context
  it('context: "scaffolding for flat refurbishment"', () => {
    expect(matchIntent('scaffolding for flat refurbishment')?.id).toBe('refurbishment');
  });
  it('context: "scaffolding for flat renovation"', () => {
    expect(matchIntent('scaffolding for flat renovation')?.id).toBe('refurbishment');
  });
  it('context: "scaffolding for block refurbishment"', () => {
    expect(matchIntent('scaffolding for block refurbishment')?.id).toBe('refurbishment');
  });

  // Informal wording
  it('informal: "doing up my house need scaffolding"', () => {
    expect(matchIntent('doing up my house need scaffolding')?.id).toBe('refurbishment');
  });
  it('informal: "doing up a property need scaffolding"', () => {
    expect(matchIntent('doing up a property need scaffolding')?.id).toBe('refurbishment');
  });
  it('informal: "doing up a flat need scaffolding"', () => {
    expect(matchIntent('doing up a flat need scaffolding')?.id).toBe('refurbishment');
  });
  it('informal: "having the house refurbished need scaffolding"', () => {
    expect(matchIntent('having the house refurbished need scaffolding')?.id).toBe('refurbishment');
  });
  it('informal: "house is being renovated need scaffolding"', () => {
    expect(matchIntent('house is being renovated need scaffolding')?.id).toBe('refurbishment');
  });
  it('informal: "getting the house renovated need scaffolding"', () => {
    expect(matchIntent('getting the house renovated need scaffolding')?.id).toBe('refurbishment');
  });

  // Questions
  it('question: "do you do scaffolding for refurbishment"', () => {
    expect(matchIntent('do you do scaffolding for refurbishment')?.id).toBe('refurbishment');
  });
  it('question: "how much is scaffolding for refurbishment"', () => {
    expect(matchIntent('how much is scaffolding for refurbishment')?.id).toBe('refurbishment');
  });
  it('question: "how much does scaffolding for a refurb cost"', () => {
    expect(matchIntent('how much does scaffolding for a refurb cost')?.id).toBe('refurbishment');
  });

  // Spelling / voice-transcription variants
  it('typo: "scaffolding for refurbishement"', () => {
    expect(matchIntent('scaffolding for refurbishement')?.id).toBe('refurbishment');
  });
  it('typo: "scaffolding for refurbushment"', () => {
    expect(matchIntent('scaffolding for refurbushment')?.id).toBe('refurbishment');
  });

  // ── Collision tests ──────────────────────────────────────────────────────

  // Roofing queries must NOT be stolen by refurbishment
  it('no collision: "scaffolding for my roof" still routes to roofing-general', () => {
    expect(matchIntent('scaffolding for my roof')?.id).toBe('roofing-general');
  });
  it('no collision: "roof scaffolding" still routes to roofing-general', () => {
    expect(matchIntent('roof scaffolding')?.id).toBe('roofing-general');
  });

  // Chimney queries must NOT be stolen
  it('no collision: "scaffolding for my chimney" still routes to chimney', () => {
    expect(matchIntent('scaffolding for my chimney')?.id).toBe('chimney');
  });

  // Repointing queries must NOT be stolen
  it('no collision: "scaffolding for repointing" still routes to repointing', () => {
    expect(matchIntent('scaffolding for repointing')?.id).toBe('repointing');
  });

  // Rendering queries must NOT be stolen
  it('no collision: "scaffolding for rendering" still routes to rendering', () => {
    expect(matchIntent('scaffolding for rendering')?.id).toBe('rendering');
  });

  // Extension queries must NOT be stolen
  it('no collision: "scaffolding for an extension" still routes to extension', () => {
    expect(matchIntent('scaffolding for an extension')?.id).toBe('extension');
  });

  // Loft conversion queries must NOT be stolen
  it('no collision: "scaffolding for a loft conversion" still routes to loft-conversion', () => {
    expect(matchIntent('scaffolding for a loft conversion')?.id).toBe('loft-conversion');
  });

  // Painting queries must NOT be stolen
  it('no collision: "scaffolding for painting" still routes to painting-decorating', () => {
    expect(matchIntent('scaffolding for painting')?.id).toBe('painting-decorating');
  });

  // Solar queries must NOT be stolen
  it('no collision: "scaffolding for solar panels" still routes to solar-panels', () => {
    expect(matchIntent('scaffolding for solar panels')?.id).toBe('solar-panels');
  });

  // Heritage queries must NOT be stolen by refurbishment
  // ("restoration" expands to "heritage restoration" — not "renovation")
  it('no collision: "scaffolding for heritage restoration" still routes to heritage-listed', () => {
    expect(matchIntent('scaffolding for heritage restoration')?.id).toBe('heritage-listed');
  });

  // Mixed query: "commercial refurbishment" — commercial-general has this phrase too.
  // Both intents can score; the test just confirms it does NOT route to an unrelated intent.
  it('mixed: "scaffolding for commercial refurbishment" routes to refurbishment or commercial-general', () => {
    const id = matchIntent('scaffolding for commercial refurbishment')?.id;
    expect(['refurbishment', 'commercial-general']).toContain(id);
  });

  // "renovation" must NOT be confused with "heritage restoration"
  // ("restoration" expands; "renovation" does not — they are different tokens)
  it('boundary: "scaffolding for renovation" does not route to heritage-listed', () => {
    expect(matchIntent('scaffolding for renovation')?.id).not.toBe('heritage-listed');
  });
});

// ─── BARN / AGRICULTURAL ──────────────────────────────────────────────────────

describe('barn-agricultural intent', () => {

  // Representative natural-language — normalised form
  it('direct: "scaffolding for a barn"', () => {
    expect(matchIntent('scaffolding for a barn')?.id).toBe('barn-agricultural');
  });
  it('direct: "barn scaffolding"', () => {
    expect(matchIntent('barn scaffolding')?.id).toBe('barn-agricultural');
  });
  it('direct: "scaffolding for barn conversion"', () => {
    expect(matchIntent('scaffolding for barn conversion')?.id).toBe('barn-agricultural');
  });
  it('direct: "barn conversion scaffolding"', () => {
    expect(matchIntent('barn conversion scaffolding')?.id).toBe('barn-agricultural');
  });
  it('direct: "scaffolding for an oast house"', () => {
    expect(matchIntent('scaffolding for an oast house')?.id).toBe('barn-agricultural');
  });
  it('direct: "oast house scaffolding"', () => {
    expect(matchIntent('oast house scaffolding')?.id).toBe('barn-agricultural');
  });

  // Un-expanded forms
  it('un-expanded: "scaffolding for agricultural building"', () => {
    expect(matchIntent('scaffolding for agricultural building')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "agricultural scaffolding"', () => {
    expect(matchIntent('agricultural scaffolding')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "scaffolding for farm building"', () => {
    expect(matchIntent('scaffolding for farm building')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "farm scaffolding"', () => {
    expect(matchIntent('farm scaffolding')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "scaffolding for a farmhouse"', () => {
    expect(matchIntent('scaffolding for a farmhouse')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "scaffolding for stables"', () => {
    expect(matchIntent('scaffolding for stables')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "scaffolding for a stable block"', () => {
    expect(matchIntent('scaffolding for a stable block')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "scaffolding for outbuilding"', () => {
    expect(matchIntent('scaffolding for outbuilding')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "rural scaffolding"', () => {
    expect(matchIntent('rural scaffolding')?.id).toBe('barn-agricultural');
  });
  it('un-expanded: "scaffolding for rural property"', () => {
    expect(matchIntent('scaffolding for rural property')?.id).toBe('barn-agricultural');
  });

  // Informal wording
  it('informal: "converting a barn need scaffolding"', () => {
    expect(matchIntent('converting a barn need scaffolding')?.id).toBe('barn-agricultural');
  });
  it('informal: "converting an oast house need scaffolding"', () => {
    expect(matchIntent('converting an oast house need scaffolding')?.id).toBe('barn-agricultural');
  });
  it('informal: "barn needs a new roof need scaffolding"', () => {
    expect(matchIntent('barn needs a new roof need scaffolding')?.id).toBe('barn-agricultural');
  });
  it('informal: "got a barn need scaffolding"', () => {
    expect(matchIntent('got a barn need scaffolding')?.id).toBe('barn-agricultural');
  });
  it('informal: "have an oast house need scaffolding"', () => {
    expect(matchIntent('have an oast house need scaffolding')?.id).toBe('barn-agricultural');
  });
  it('informal: "scaffolding for my barn"', () => {
    expect(matchIntent('scaffolding for my barn')?.id).toBe('barn-agricultural');
  });
  it('informal: "scaffolding for my stables"', () => {
    expect(matchIntent('scaffolding for my stables')?.id).toBe('barn-agricultural');
  });
  it('informal: "farm building needs scaffolding"', () => {
    expect(matchIntent('farm building needs scaffolding')?.id).toBe('barn-agricultural');
  });
  it('informal: "stables need scaffolding"', () => {
    expect(matchIntent('stables need scaffolding')?.id).toBe('barn-agricultural');
  });

  // Questions
  it('question: "do you do scaffolding for barns"', () => {
    expect(matchIntent('do you do scaffolding for barns')?.id).toBe('barn-agricultural');
  });
  it('question: "how much is scaffolding for a barn"', () => {
    expect(matchIntent('how much is scaffolding for a barn')?.id).toBe('barn-agricultural');
  });
  it('question: "how much does scaffolding for a barn conversion cost"', () => {
    expect(matchIntent('how much does scaffolding for a barn conversion cost')?.id).toBe('barn-agricultural');
  });
  it('question: "do you cover agricultural scaffolding"', () => {
    expect(matchIntent('do you cover agricultural scaffolding')?.id).toBe('barn-agricultural');
  });
  it('question: "do you work on farm buildings"', () => {
    expect(matchIntent('do you work on farm buildings')?.id).toBe('barn-agricultural');
  });

  // Spelling / voice-transcription variants
  it('typo: "scaffolding for a barne"', () => {
    expect(matchIntent('scaffolding for a barne')?.id).toBe('barn-agricultural');
  });
  it('typo: "scaffolding for oasthouse"', () => {
    expect(matchIntent('scaffolding for oasthouse')?.id).toBe('barn-agricultural');
  });
  it('typo: "scaffolding for agrecultural building"', () => {
    expect(matchIntent('scaffolding for agrecultural building')?.id).toBe('barn-agricultural');
  });
  it('typo: "scaffolding for agricultral building"', () => {
    expect(matchIntent('scaffolding for agricultral building')?.id).toBe('barn-agricultural');
  });

  // ── Collision tests ──────────────────────────────────────────────────────

  // Commercial queries must NOT be stolen by barn-agricultural
  it('no collision: "scaffolding for a commercial building" does not route to barn-agricultural', () => {
    expect(matchIntent('scaffolding for a commercial building')?.id).not.toBe('barn-agricultural');
  });
  it('no collision: "commercial scaffolding" does not route to barn-agricultural', () => {
    expect(matchIntent('commercial scaffolding')?.id).not.toBe('barn-agricultural');
  });

  // Industrial queries must NOT be stolen
  it('no collision: "scaffolding for a factory" does not route to barn-agricultural', () => {
    expect(matchIntent('scaffolding for a factory')?.id).not.toBe('barn-agricultural');
  });

  // Domestic queries must NOT be stolen
  it('no collision: "scaffolding for my house" does not route to barn-agricultural', () => {
    expect(matchIntent('scaffolding for my house')?.id).not.toBe('barn-agricultural');
  });

  // Heritage queries — barn conversion is barn-agricultural, not heritage-listed
  // (heritage-listed covers listed buildings, churches, Victorian properties etc.)
  it('boundary: "scaffolding for barn conversion" routes to barn-agricultural not heritage-listed', () => {
    expect(matchIntent('scaffolding for barn conversion')?.id).toBe('barn-agricultural');
  });

  // New build must NOT be stolen
  it('no collision: "scaffolding for a new build" does not route to barn-agricultural', () => {
    expect(matchIntent('scaffolding for a new build')?.id).not.toBe('barn-agricultural');
  });

  // Mixed query: barn + roof — barn-agricultural should win (barn is the dominant signal)
  it('mixed: "scaffolding for barn roof" routes to barn-agricultural', () => {
    expect(matchIntent('scaffolding for barn roof')?.id).toBe('barn-agricultural');
  });

  // Mixed query: barn + heritage — barn-agricultural should win
  it('mixed: "scaffolding for a listed barn" — barn-agricultural or heritage-listed both acceptable', () => {
    // Both intents are valid for a listed barn; just confirm it is not an unrelated intent
    const id = matchIntent('scaffolding for a listed barn')?.id;
    expect(['barn-agricultural', 'heritage-listed']).toContain(id);
  });
});
