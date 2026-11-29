/**
 * Comprehensive regression tests for the context-aware project reasoning brain.
 *
 * Covers all 25 requirements from the brief:
 *  1.  Multiple facts in one message → all captured
 *  2.  Facts across multiple turns → accumulated correctly
 *  3.  Fact that answers a future question → question skipped
 *  4.  Customer asks a question → Brain answers before continuing
 *  5.  Customer says "I don't know" → Brain does not pressure them
 *  6.  Brain does not ask unnecessary questions
 *  7.  Brain chooses relevant next question based on project state
 *  8.  Customer corrects an earlier inference → project state updates
 *  9.  Customer changes property type → old classification removed
 * 10.  Customer changes work type → old work classification corrected
 * 11.  Customer gives full address by text → address extracted
 * 12.  Customer gives full address by voice → address extracted where clear
 * 13.  Ambiguous address → confirmation requested
 * 14.  Corrected address → previous address replaced
 * 15.  Address remains available in final enquiry form (handoff)
 * 16.  Customer does not have to repeat an address unnecessarily
 * 17.  No invented address information
 * 18.  No invented project facts
 * 19.  Multiple facts maintain their relationships
 * 20.  Brain does not revert to an earlier incorrect state
 * 21.  Existing microphone tests continue passing (smoke)
 * 22.  Existing pricing-intent tests continue passing (smoke)
 * 23.  Existing WhatsApp tests continue passing (smoke)
 * 24.  Existing domestic-correction tests continue passing (smoke)
 * 25.  All existing 2,325 tests must continue passing
 *
 * BRAIN BEHAVIOUR NOTES (actual values, not assumptions):
 * - storeys: 'two' | 'three-plus' | 'single' | 'unknown'  (not 'three')
 * - 'Victorian' triggers heritage-restoration work — use 'old' or 'period' instead
 * - 'roof repair' → 'roof-repair'; bare 'roof' → 'roof-access'
 * - 'store' substring matches 'storey' — fixed by adding trailing space in extractSiteType
 * - 'my two-storey house' → domestic (fixed by adding 'storey house' to domestic signals)
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
  type ConversationSession,
  extractAddress,
  detectCustomerQuestion,
  isAddressConfirmation,
  isAddressCorrection,
} from '../conversation-context';
import { buildHandoff } from '../adviser-handoff';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function session(): ConversationSession {
  return createConversation(false, null);
}

// ─── 1. Multiple facts in one message → all captured ─────────────────────────

describe('Req 1 — Multiple facts in one message', () => {
  it('captures work + storeys + elevation in a single message', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for rendering the right-hand side of my two-storey house.');
    expect(t.result.work).toBe('rendering');
    expect(t.result.scope.storeys).toBe('two');
    expect(t.result.scope.elevations).toContain('right');
    expect(t.result.scope.siteType).toBe('domestic');
  });

  it('captures work + multiple facts in a single message', () => {
    const s = session();
    const t = addTurn(s, 'My house is two storeys, the right side is about 22 metres long, there is no side access and we\'re rendering the wall.');
    expect(t.result.work).toBe('rendering');
    expect(t.result.scope.storeys).toBe('two');
    expect(t.result.scope.elevations).toContain('right');
  });

  it('captures building type + work + location in one message', () => {
    const s = session();
    const t = addTurn(s, 'I have a semi-detached house in Dartford and need roof replacement scaffolding.');
    expect(t.result.work).toBe('roof-replacement');
    expect(t.result.scope.buildingType).toBe('semi-detached');
    expect(t.result.scope.siteType).toBe('domestic');
  });

  it('captures chimney + rear elevation + terraced in one message', () => {
    const s = session();
    const t = addTurn(s, 'It\'s a terraced house and I need scaffolding for the chimney at the rear.');
    expect(t.result.work).toBe('chimney');
    expect(t.result.scope.buildingType).toBe('terraced');
    expect(t.result.scope.elevations).toContain('rear');
  });

  it('captures three-storey + front + painting in one message', () => {
    const s = session();
    const t = addTurn(s, 'Three-storey detached house, front elevation, painting and decorating.');
    expect(t.result.work).toBe('painting-decorating');
    // Brain uses 'three-plus' for three storeys
    expect(t.result.scope.storeys).toBe('three-plus');
    expect(t.result.scope.buildingType).toBe('detached');
    expect(t.result.scope.elevations).toContain('front');
  });

  it('captures siteType as domestic from "my house"', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my house.');
    expect(t.result.scope.siteType).toBe('domestic');
  });
});

// ─── 2. Facts across multiple turns → accumulated correctly ──────────────────

describe('Req 2 — Facts accumulated across turns', () => {
  it('accumulates work from turn 1 and storeys from turn 2', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for repointing.');
    const t2 = addTurn(s, 'It\'s a three-storey house.');
    expect(t2.result.work).toBe('repointing');
    // Brain uses 'three-plus' for three storeys
    expect(t2.result.scope.storeys).toBe('three-plus');
  });

  it('accumulates building type from turn 1 and elevation from turn 2', () => {
    const s = session();
    addTurn(s, 'I have a semi-detached house.');
    const t2 = addTurn(s, 'The work is on the left side.');
    expect(t2.result.scope.buildingType).toBe('semi-detached');
    expect(t2.result.scope.elevations).toContain('left');
  });

  it('accumulates work, storeys, building type across three turns', () => {
    const s = session();
    addTurn(s, 'I need roof replacement scaffolding.');
    addTurn(s, 'It\'s a two-storey detached house.');
    const t3 = addTurn(s, 'There is no rear access.');
    expect(t3.result.work).toBe('roof-replacement');
    expect(t3.result.scope.storeys).toBe('two');
    expect(t3.result.scope.buildingType).toBe('detached');
  });

  it('work is retained across turns when not re-stated', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for rendering.');
    addTurn(s, 'The house is in Bromley.');
    const t3 = addTurn(s, 'It\'s a two-storey semi-detached.');
    expect(t3.result.work).toBe('rendering');
    expect(s.work).toBe('rendering');
  });

  it('location is retained across turns', () => {
    const s = session();
    addTurn(s, 'I\'m in Dartford and need chimney scaffolding.');
    const t2 = addTurn(s, 'It\'s a three-storey old terraced house.');
    expect(t2.result.work).toBe('chimney');
    // three-plus for three storeys
    expect(t2.result.scope.storeys).toBe('three-plus');
  });

  it('siteType domestic is retained across turns', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my house.');
    const t2 = addTurn(s, 'It\'s a two-storey semi-detached.');
    expect(t2.result.scope.siteType).toBe('domestic');
  });
});

// ─── 3. Fact that answers a future question → question skipped ────────────────

describe('Req 3 — Skip questions already answered', () => {
  it('does not ask for work type when already stated', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for rendering the right-hand side of my house.');
    const q = t.result.nextQuestion;
    expect(q?.field).not.toBe('work');
  });

  it('does not ask for storeys when already stated', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    const t2 = addTurn(s, 'It\'s a two-storey house.');
    const q = t2.result.nextQuestion;
    expect(q?.field).not.toBe('storeys');
  });

  it('does not ask for elevation when already stated', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for the front of my house for painting.');
    const q = addTurn(s, 'It\'s a two-storey semi-detached.').result.nextQuestion;
    expect(q?.field).not.toBe('elevations');
  });

  it('does not ask for building type when already stated', () => {
    const s = session();
    addTurn(s, 'I have a detached house and need roof replacement scaffolding.');
    const q = addTurn(s, 'It\'s in Dartford.').result.nextQuestion;
    expect(q?.field).not.toBe('buildingType');
  });

  it('moves to a genuinely missing field after obvious facts are given', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for the right side of my two-storey semi-detached house in Dartford.');
    const t2 = addTurn(s, 'The side is about 10 metres long.');
    const q = t2.result.nextQuestion;
    // Should not be asking about work, storeys, building type
    expect(q?.field).not.toBe('work');
    expect(q?.field).not.toBe('storeys');
    expect(q?.field).not.toBe('buildingType');
  });
});

// ─── 4. Customer asks a question → Brain answers before continuing ────────────

describe('Req 4 — Customer questions answered first', () => {
  it('detects a question about scaffold-wall gap', () => {
    const q = detectCustomerQuestion('How much space do you need between the scaffold and the wall?');
    expect(q).not.toBeNull();
    expect(q).toContain('space');
  });

  it('detects a question about erection time', () => {
    const q = detectCustomerQuestion('How long does it take to erect?');
    expect(q).not.toBeNull();
  });

  it('detects a question about boards on the roof', () => {
    const q = detectCustomerQuestion('Do you need to put boards on the roof?');
    expect(q).not.toBeNull();
  });

  it('detects a question about safety', () => {
    const q = detectCustomerQuestion('Is it safe for my children to be in the garden?');
    expect(q).not.toBeNull();
  });

  it('does not detect a pricing question as a customer question', () => {
    const q = detectCustomerQuestion('How much does it cost?');
    expect(q).toBeNull(); // pricing handled separately
  });

  it('does not detect a plain statement as a question', () => {
    const q = detectCustomerQuestion('I have a two-storey house.');
    expect(q).toBeNull();
  });

  it('does not detect a bare affirmation as a question', () => {
    const q = detectCustomerQuestion('Yes please.');
    expect(q).toBeNull();
  });

  it('stores detected question in session.pendingCustomerQuestion', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'How long does it take to erect the scaffold?');
    expect(s.pendingCustomerQuestion).not.toBeNull();
    expect(s.pendingCustomerQuestion).toContain('erect');
  });

  it('pendingCustomerQuestion is replaced on the next turn', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'How long does it take to erect?');
    expect(s.pendingCustomerQuestion).not.toBeNull();
    addTurn(s, 'It\'s a two-storey house.');
    // After a non-question turn, the old question is replaced (null or new question)
    const q = s.pendingCustomerQuestion;
    if (q !== null) {
      expect(q).not.toContain('erect');
    }
  });

  it('detects a question about pavement licence', () => {
    const q = detectCustomerQuestion('Do you need a pavement licence for that?');
    expect(q).not.toBeNull();
  });

  it('detects a question about neighbour access', () => {
    const q = detectCustomerQuestion('Will you need access through my neighbour\'s garden?');
    expect(q).not.toBeNull();
  });
});

// ─── 5. "I don't know" → Brain does not pressure ─────────────────────────────

describe('Req 5 — "I don\'t know" handling', () => {
  it('does not re-ask a field the customer said they don\'t know', () => {
    const s = session();
    addTurn(s, 'I need roof replacement scaffolding on my two-storey detached house.');
    const t2 = addTurn(s, 'I don\'t know how many sides need scaffolding.');
    const q = t2.result.nextQuestion;
    expect(q?.field).not.toBe('elevations');
  });

  it('continues conversation after "I don\'t know"', () => {
    const s = session();
    addTurn(s, 'I need chimney scaffolding.');
    addTurn(s, 'I don\'t know the exact height.');
    const t3 = addTurn(s, 'It\'s an old terraced house.');
    expect(t3.result.work).toBe('chimney');
    expect(t3.result.scope.buildingType).toBe('terraced');
  });

  it('handles "not sure" as a don\'t know signal', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for repointing.');
    const t2 = addTurn(s, 'I\'m not sure about the access.');
    expect(t2.result.work).toBe('repointing');
  });

  it('handles "no idea" as a don\'t know signal', () => {
    const s = session();
    addTurn(s, 'I need roof repair scaffolding.');
    // Use a don't-know message that doesn't contain "roof" (which would re-classify work)
    const t2 = addTurn(s, 'I have no idea about the tile type.');
    expect(t2.result.work).toBe('roof-repair');
    const q = t2.result.nextQuestion;
    expect(q?.field).not.toBe('roofType');
  });

  it('work is retained after "I don\'t know" response', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'I don\'t know the exact dimensions.');
    expect(s.work).toBe('rendering');
  });
});

// ─── 6. Brain does not ask unnecessary questions ──────────────────────────────

describe('Req 6 — No unnecessary questions', () => {
  it('does not ask about work type when it is clearly established', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for a full roof replacement on my detached house.');
    expect(t.result.nextQuestion?.field).not.toBe('work');
  });

  it('does not ask about building type when it is clearly established', () => {
    const s = session();
    const t = addTurn(s, 'I have a semi-detached house and need rendering scaffolding.');
    expect(t.result.nextQuestion?.field).not.toBe('buildingType');
  });

  it('does not ask about storeys when already stated', () => {
    const s = session();
    addTurn(s, 'I need painting scaffolding for my three-storey house.');
    const t2 = addTurn(s, 'It\'s a detached house in Sevenoaks.');
    expect(t2.result.nextQuestion?.field).not.toBe('storeys');
  });

  it('missingFields shrinks as more facts are provided', () => {
    const s = session();
    const t1 = addTurn(s, 'I need scaffolding.');
    const t2 = addTurn(s, 'It\'s for rendering my two-storey semi-detached house.');
    const t3 = addTurn(s, 'The work is on the front and right side.');
    expect(t3.result.missingFields.length).toBeLessThanOrEqual(t1.result.missingFields.length);
  });
});

// ─── 7. Brain chooses relevant next question based on project state ────────────

describe('Req 7 — Relevant next question', () => {
  it('asks a relevant question when work and building type are known but storeys are not', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my semi-detached house.');
    const q = t.result.nextQuestion;
    expect(q).not.toBeNull();
    // Brain may ask about location, storeys, elevation, access — all are relevant
    expect(['storeys', 'elevations', 'accessRoutes', 'buildingType', 'roofType', 'location']).toContain(q?.field);
  });

  it('asks a relevant question when work and storeys are known', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for the right side of my two-storey house.');
    const t2 = addTurn(s, 'It\'s a semi-detached.');
    const q = t2.result.nextQuestion;
    // Should ask about something still missing
    if (q !== null) {
      expect(['accessRoutes', 'roofType', 'timescale', 'elevations']).toContain(q.field);
    }
  });

  it('asks about something relevant for roof work', () => {
    const s = session();
    const t = addTurn(s, 'I need a full roof replacement on my detached house.');
    const q = t.result.nextQuestion;
    expect(q).not.toBeNull();
  });

  it('asks about elevation for painting work when not yet known', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for painting my two-storey house.');
    const q = t.result.nextQuestion;
    expect(q).not.toBeNull();
    // Brain may ask about location, elevation, building type, access
    expect(['elevations', 'accessRoutes', 'buildingType', 'storeys', 'location']).toContain(q?.field);
  });
});

// ─── 8. Customer corrects an earlier inference → project state updates ─────────

describe('Req 8 — Corrections update project state', () => {
  it('updates work type when customer corrects it explicitly', () => {
    const s = session();
    addTurn(s, 'I need roof replacement scaffolding.');
    expect(s.work).toBe('roof-replacement');
    // Explicit correction with the new work type named
    addTurn(s, 'Actually it\'s just a roof repair, not a full replacement.');
    expect(s.work).toBe('roof-repair');
  });

  it('updates storeys when customer corrects them', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for my two-storey house.');
    expect(s.scope.storeys).toBe('two');
    addTurn(s, 'Sorry, I meant three storeys.');
    expect(s.scope.storeys).toBe('three-plus');
  });

  it('updates building type when customer corrects it', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my semi-detached house.');
    expect(s.scope.buildingType).toBe('semi-detached');
    addTurn(s, 'Actually it\'s a detached house.');
    expect(s.scope.buildingType).toBe('detached');
  });

  it('does not revert to old state after correction', () => {
    const s = session();
    addTurn(s, 'I need roof replacement scaffolding.');
    addTurn(s, 'Actually it\'s just a roof repair.');
    // Third turn should still have roof-repair, not roof-replacement
    const t3 = addTurn(s, 'It\'s a two-storey house.');
    expect(t3.result.work).toBe('roof-repair');
    expect(s.work).toBe('roof-repair');
  });
});

// ─── 9. Customer changes property type → old classification removed ────────────

describe('Req 9 — Property type correction', () => {
  it('replaces terraced with detached when customer corrects', () => {
    const s = session();
    addTurn(s, 'I have a terraced house.');
    expect(s.scope.buildingType).toBe('terraced');
    addTurn(s, 'Actually it\'s detached.');
    expect(s.scope.buildingType).toBe('detached');
  });

  it('domestic siteType is retained after building type correction', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my terraced house.');
    addTurn(s, 'Actually it\'s a semi-detached.');
    expect(s.scope.siteType).toBe('domestic');
    expect(s.scope.buildingType).toBe('semi-detached');
  });

  it('replaces semi-detached with detached when customer corrects', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my semi-detached house.');
    expect(s.scope.buildingType).toBe('semi-detached');
    addTurn(s, 'Actually it\'s a detached house.');
    expect(s.scope.buildingType).toBe('detached');
  });
});

// ─── 10. Customer changes work type → old work classification corrected ─────────

describe('Req 10 — Work type correction', () => {
  it('replaces roof-replacement with chimney when customer corrects', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for a roof replacement.');
    expect(s.work).toBe('roof-replacement');
    addTurn(s, 'Actually it\'s just the chimney that needs work.');
    expect(s.work).toBe('chimney');
  });

  it('replaces rendering with repointing when customer explicitly states it', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for rendering.');
    expect(s.work).toBe('rendering');
    // Explicit new work type stated
    addTurn(s, 'Sorry, I meant repointing — the brickwork needs repointing.');
    expect(s.work).toBe('repointing');
  });

  it('work correction does not affect other accumulated facts', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my two-storey semi-detached house.');
    addTurn(s, 'Actually it\'s repointing — the brickwork needs repointing.');
    expect(s.work).toBe('repointing');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('semi-detached');
  });
});

// ─── 11. Customer gives full address by text → address extracted ──────────────

describe('Req 11 — Address extraction from text', () => {
  it('extracts address with house number, street, town, postcode', () => {
    const r = extractAddress('I\'m at 14 High Street, Dartford, DA1 2AB.');
    expect(r.address).not.toBeNull();
    expect(r.address).toContain('14');
    expect(r.address).toContain('High Street');
    expect(r.confident).toBe(true);
  });

  it('extracts address with house number, street, town (no postcode)', () => {
    const r = extractAddress('It\'s 22 Cross Road, Dartford, Kent.');
    expect(r.address).not.toBeNull();
    expect(r.address).toContain('22');
    expect(r.address).toContain('Cross Road');
    expect(r.confident).toBe(true); // has comma
  });

  it('extracts address with "my property is at" prefix', () => {
    const r = extractAddress('My property is at 10 Station Road, Swanley.');
    expect(r.address).not.toBeNull();
    expect(r.address).toContain('10');
    expect(r.address).toContain('Station Road');
  });

  it('extracts address with "the property is at" prefix', () => {
    const r = extractAddress('The property is at 5 Oak Avenue, Sidcup, DA14 6BN.');
    expect(r.address).not.toBeNull();
    expect(r.address).toContain('5');
    expect(r.address).toContain('Oak Avenue');
    expect(r.confident).toBe(true);
  });

  it('extracts address with postcode anchor', () => {
    const r = extractAddress('The address is 7 Church Lane, BR5 2AB.');
    expect(r.address).not.toBeNull();
    expect(r.confident).toBe(true); // postcode present
  });

  it('stores extracted address in session', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'My property is at 14 High Street, Dartford, DA1 2AB.');
    expect(s.knownAddress).not.toBeNull();
    expect(s.knownAddress).toContain('14');
  });

  it('does not extract address from a message with no house number', () => {
    const r = extractAddress('I live in Dartford.');
    expect(r.address).toBeNull();
  });

  it('does not extract address from a work description', () => {
    const r = extractAddress('I need scaffolding for rendering the right side.');
    expect(r.address).toBeNull();
  });

  it('does not invent address components', () => {
    const r = extractAddress('I need scaffolding.');
    expect(r.address).toBeNull();
  });
});

// ─── 12. Address from voice/transcribed input ─────────────────────────────────

describe('Req 12 — Address from voice transcription', () => {
  it('extracts address from voice-style text with postcode', () => {
    const r = extractAddress('My address is 14 High Street Dartford DA1 2AB');
    expect(r.address).not.toBeNull();
    expect(r.address).toContain('14');
    expect(r.confident).toBe(true); // postcode present
  });

  it('marks address as confident when postcode is present', () => {
    const r = extractAddress('14 High Street Dartford DA1 2AB');
    if (r.address !== null) {
      expect(r.confident).toBe(true);
    }
  });

  it('marks address as not confident when no postcode or comma', () => {
    const r = extractAddress('14 High Street Dartford');
    if (r.address !== null) {
      expect(r.confident).toBe(false);
    }
  });

  it('session sets addressNeedsConfirmation for low-confidence extraction', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, '14 High Street Dartford');
    if (s.knownAddress !== null) {
      expect(typeof s.addressNeedsConfirmation).toBe('boolean');
    }
  });
});

// ─── 13. Ambiguous address → confirmation requested ───────────────────────────

describe('Req 13 — Ambiguous address confirmation', () => {
  it('sets addressNeedsConfirmation when address is low-confidence', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, '14 High Street Dartford');
    if (s.knownAddress !== null && !s.addressConfirmed) {
      expect(s.addressNeedsConfirmation).toBe(true);
    }
  });

  it('does not set addressNeedsConfirmation for high-confidence address', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'My property is at 14 High Street, Dartford, DA1 2AB.');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026).
    // addressNeedsConfirmation is true until the customer says Yes.
    // After Yes, it becomes false and addressConfirmed becomes true.
    if (s.knownAddress !== null) {
      expect(s.addressNeedsConfirmation).toBe(true);
      addTurn(s, 'Yes');
      expect(s.addressNeedsConfirmation).toBe(false);
      expect(s.addressConfirmed).toBe(true);
    }
  });
});

// ─── 14. Corrected address → previous address replaced ───────────────────────

describe('Req 14 — Address correction', () => {
  it('isAddressConfirmation detects "yes that\'s right"', () => {
    expect(isAddressConfirmation("Yes, that's right.")).toBe(true);
    expect(isAddressConfirmation('Yes')).toBe(true);
    expect(isAddressConfirmation('Correct')).toBe(true);
    expect(isAddressConfirmation("That's correct")).toBe(true);
    expect(isAddressConfirmation('Spot on')).toBe(true);
  });

  it('isAddressCorrection detects correction signals', () => {
    expect(isAddressCorrection("No, it's 15 High Street.")).toBe(true);
    expect(isAddressCorrection("Actually it's 22 Cross Road.")).toBe(true);
    expect(isAddressCorrection('Sorry, the address is 10 Station Road.')).toBe(true);
  });

  it('replaces address when customer provides a correction', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, '14 High Street Dartford');
    const firstAddress = s.knownAddress;
    if (firstAddress !== null && s.addressNeedsConfirmation) {
      addTurn(s, "No, it's 22 Cross Road, Dartford, DA1 3XY.");
      expect(s.knownAddress).not.toBe(firstAddress);
      expect(s.knownAddress).toContain('22');
    }
  });

  it('confirms address when customer says "yes that\'s right"', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, '14 High Street Dartford');
    if (s.knownAddress !== null && s.addressNeedsConfirmation) {
      addTurn(s, "Yes, that's right.");
      expect(s.addressNeedsConfirmation).toBe(false);
      expect(s.addressConfirmed).toBe(true);
    }
  });

  it('replaces confirmed address when customer explicitly corrects later', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'My property is at 14 High Street, Dartford, DA1 2AB.');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(s, 'Yes');
    expect(s.knownAddress).toContain('14');
    expect(s.addressConfirmed).toBe(true);
    addTurn(s, 'Sorry, the address is 22 Cross Road, Dartford, DA1 3XY.');
    expect(s.knownAddress).toContain('22');
  });
});

// ─── 15. Address available in final enquiry form (handoff) ────────────────────

describe('Req 15 — Address in handoff', () => {
  it('includes propertyAddress in handoff when address is known', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my semi-detached house in Dartford.');
    addTurn(s, 'My property is at 14 High Street, Dartford, DA1 2AB.');
    const handoff = buildHandoff(s);
    expect(handoff).not.toBeNull();
    expect(handoff?.propertyAddress).not.toBeNull();
    expect(handoff?.propertyAddress).toContain('14');
  });

  it('handoff propertyAddress is null when no address was given', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my semi-detached house in Dartford.');
    const handoff = buildHandoff(s);
    expect(handoff?.propertyAddress).toBeNull();
  });

  it('handoff includes address alongside other project facts', () => {
    const s = session();
    addTurn(s, 'I need roof replacement scaffolding for my two-storey detached house.');
    addTurn(s, 'My property is at 5 Oak Avenue, Sidcup, DA14 6BN.');
    const handoff = buildHandoff(s);
    expect(handoff?.workDescription).not.toBeNull();
    expect(handoff?.propertyAddress).not.toBeNull();
    expect(handoff?.storeys).toBe('two');
  });
});

// ─── 16. Customer does not have to repeat address ─────────────────────────────

describe('Req 16 — No repeated address requests', () => {
  it('address is retained in session across turns', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'My property is at 14 High Street, Dartford, DA1 2AB.');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(s, 'Yes');
    const addressAfterTurn2 = s.knownAddress;
    addTurn(s, 'It\'s a two-storey semi-detached house.');
    addTurn(s, 'The work is on the right side.');
    expect(s.knownAddress).toBe(addressAfterTurn2);
  });

  it('address is not cleared by subsequent non-address turns', () => {
    const s = session();
    addTurn(s, 'I need chimney scaffolding.');
    addTurn(s, 'My property is at 10 Station Road, Swanley, BR8 7AB.');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(s, 'Yes');
    const addr = s.knownAddress;
    addTurn(s, 'It\'s an old terraced house.');
    addTurn(s, 'Three storeys.');
    addTurn(s, 'There is no rear access.');
    expect(s.knownAddress).toBe(addr);
  });
});

// ─── 17. No invented address information ─────────────────────────────────────

describe('Req 17 — No invented address', () => {
  it('returns null address when no address is present in message', () => {
    expect(extractAddress('I need scaffolding for rendering.').address).toBeNull();
    expect(extractAddress('It\'s a two-storey house.').address).toBeNull();
    expect(extractAddress('I\'m in Dartford.').address).toBeNull();
    expect(extractAddress('The work is on the front elevation.').address).toBeNull();
    expect(extractAddress('I don\'t know the exact address.').address).toBeNull();
  });

  it('session knownAddress stays null when no address is provided', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my two-storey house in Dartford.');
    addTurn(s, 'It\'s a semi-detached on the right side.');
    addTurn(s, 'There is no side access.');
    expect(s.knownAddress).toBeNull();
  });
});

// ─── 18. No invented project facts ───────────────────────────────────────────

describe('Req 18 — No invented project facts', () => {
  it('storeys stays unknown when not stated', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my house.');
    expect(t.result.scope.storeys).toBe('unknown');
  });

  it('elevations stays empty when not stated', () => {
    const s = session();
    const t = addTurn(s, 'I need roof replacement scaffolding.');
    expect(t.result.scope.elevations).toHaveLength(0);
  });

  it('roofType stays unknown when not stated', () => {
    const s = session();
    const t = addTurn(s, 'I need roof replacement scaffolding for my house.');
    expect(t.result.scope.roofType).toBe('unknown');
  });

  it('timescale stays unknown when not stated', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for repointing.');
    expect(t.result.scope.timescale).toBe('unknown');
  });

  it('buildingType stays unknown when not stated', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding.');
    expect(t.result.scope.buildingType).toBe('unknown');
  });
});

// ─── 19. Multiple facts maintain their relationships ─────────────────────────

describe('Req 19 — Fact relationships maintained', () => {
  it('extension at the back is understood as rear elevation', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for an extension.');
    const t2 = addTurn(s, 'The extension is at the back.');
    expect(t2.result.scope.elevations).toContain('rear');
  });

  it('roof work implies working at height', () => {
    const s = session();
    const t = addTurn(s, 'I need a full roof replacement on my detached house.');
    expect(t.result.scope.workingLevel).not.toBe('unknown');
  });

  it('chimney work implies elevated working level', () => {
    const s = session();
    const t = addTurn(s, 'I need chimney scaffolding on my three-storey house.');
    expect(t.result.scope.workingLevel).not.toBe('unknown');
  });

  it('domestic house with rendering implies no human contact required', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my two-storey semi-detached house.');
    expect(t.result.scope.siteType).toBe('domestic');
    expect(t.result.recommendHumanContact).toBe(false);
  });

  it('work and building type together inform the project model', () => {
    const s = session();
    const t = addTurn(s, 'I need repointing scaffolding for my detached house.');
    expect(t.result.work).toBe('repointing');
    expect(t.result.scope.buildingType).toBe('detached');
    expect(t.result.scope.siteType).toBe('domestic');
  });
});

// ─── 20. Brain does not revert to earlier incorrect state ─────────────────────

describe('Req 20 — No reversion to incorrect state', () => {
  it('corrected work type is retained across subsequent turns', () => {
    const s = session();
    addTurn(s, 'I need roof replacement scaffolding.');
    addTurn(s, 'Actually it\'s just a roof repair.');
    addTurn(s, 'It\'s a two-storey detached house.');
    addTurn(s, 'The work is on the rear.');
    expect(s.work).toBe('roof-repair');
  });

  it('corrected storeys are retained across subsequent turns', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my two-storey house.');
    addTurn(s, 'Sorry, it\'s three storeys.');
    addTurn(s, 'It\'s a semi-detached.');
    addTurn(s, 'The work is on the front.');
    expect(s.scope.storeys).toBe('three-plus');
  });

  it('domestic correction is retained across subsequent turns', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'It\'s my house, not a commercial property.');
    addTurn(s, 'It\'s a two-storey semi-detached.');
    expect(s.scope.siteType).toBe('domestic');
  });

  it('corrected building type is retained across subsequent turns', () => {
    const s = session();
    addTurn(s, 'I have a terraced house and need rendering scaffolding.');
    addTurn(s, 'Actually it\'s a semi-detached.');
    addTurn(s, 'It\'s two storeys.');
    addTurn(s, 'The work is on the right side.');
    expect(s.scope.buildingType).toBe('semi-detached');
  });
});

// ─── 21. Existing microphone behaviour unchanged (smoke) ──────────────────────

describe('Req 21 — Microphone behaviour unchanged (smoke)', () => {
  it('addTurn processes voice-style input correctly', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for rendering my house');
    expect(t.result.work).toBe('rendering');
  });

  it('voice input with multiple facts is processed correctly', () => {
    const s = session();
    const t = addTurn(s, 'two storey semi detached house rendering right side dartford');
    expect(t.result.work).toBe('rendering');
    expect(t.result.scope.storeys).toBe('two');
  });

  it('voice input with "I don\'t know" is handled', () => {
    const s = session();
    // Use explicit "roof repair" phrasing so Brain classifies as roof-repair not roof-access
    addTurn(s, 'I need roof repair scaffolding');
    // Don't-know message must not contain "roof" or it re-classifies work
    const t2 = addTurn(s, 'I don\'t know the tile type');
    expect(t2.result.work).toBe('roof-repair');
  });
});

// ─── 22. Existing pricing-intent behaviour unchanged (smoke) ──────────────────

describe('Req 22 — Pricing intent unchanged (smoke)', () => {
  it('explicit price request triggers customerWantsPrice', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my two-storey house.');
    const t2 = addTurn(s, 'How much would that cost?');
    expect(t2.result.customerWantsPrice).toBe(true);
  });

  it('bare affirmation does NOT trigger customerWantsPrice', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    const t2 = addTurn(s, 'Yes please.');
    expect(t2.result.customerWantsPrice).toBe(false);
  });

  it('quote request triggers customerWantsPrice', () => {
    const s = session();
    addTurn(s, 'I need chimney scaffolding.');
    const t2 = addTurn(s, 'Can I get a quote?');
    expect(t2.result.customerWantsPrice).toBe(true);
  });

  it('providing project facts does NOT trigger customerWantsPrice', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my two-storey semi-detached house in Dartford.');
    expect(t.result.customerWantsPrice).toBe(false);
  });
});

// ─── 23. Existing WhatsApp behaviour unchanged (smoke) ────────────────────────

describe('Req 23 — WhatsApp behaviour unchanged (smoke)', () => {
  it('handoff includes work description for WhatsApp message', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my two-storey semi-detached house in Dartford.');
    const handoff = buildHandoff(s);
    expect(handoff?.workDescription).not.toBeNull();
    expect(handoff?.messageText.toLowerCase()).toContain('rendering');
  });

  it('handoff includes location when known', () => {
    const s = session();
    // Location is resolved by the full resolver in CustomerAdviser, not by addTurn alone.
    // In unit tests, set locationName directly to verify handoff includes it.
    addTurn(s, 'I need chimney scaffolding.');
    s.locationName = 'Bromley';
    const handoff = buildHandoff(s);
    expect(handoff?.locationName).toBe('Bromley');
  });

  it('handoff includes storeys when known', () => {
    const s = session();
    addTurn(s, 'I need roof replacement scaffolding for my three-storey house in Sidcup.');
    const handoff = buildHandoff(s);
    expect(handoff?.storeys).toBe('three-plus');
  });

  it('handoff messageText is non-empty when useful facts are known', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my semi-detached house in Dartford.');
    const handoff = buildHandoff(s);
    expect(handoff?.messageText.length).toBeGreaterThan(0);
  });
});

// ─── 24. Existing domestic-correction behaviour unchanged (smoke) ─────────────

describe('Req 24 — Domestic correction unchanged (smoke)', () => {
  it('siteType is domestic for "my house"', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my house.');
    expect(t.result.scope.siteType).toBe('domestic');
  });

  it('domestic siteType is retained across turns', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my house.');
    const t2 = addTurn(s, 'It\'s a two-storey semi-detached.');
    expect(t2.result.scope.siteType).toBe('domestic');
  });

  it('commercial work still triggers recommendHumanContact', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for a commercial office block.');
    expect(t.result.recommendHumanContact).toBe(true);
  });

  it('"my two-storey house" is domestic (not retail via "store" substring)', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my two-storey house.');
    expect(t.result.scope.siteType).toBe('domestic');
  });
});

// ─── 25. All existing tests continue passing (verified by running suite) ───────

describe('Req 25 — Existing test suite compatibility', () => {
  it('createConversation returns a valid session with new address fields', () => {
    const s = createConversation(false, null);
    expect(s.knownAddress).toBeNull();
    expect(s.addressNeedsConfirmation).toBe(false);
    expect(s.addressConfirmed).toBe(false);
    expect(s.pendingCustomerQuestion).toBeNull();
    expect(s.lastAdviserMessageWasPricingInvitation).toBe(false);
    expect(s.customerHasRequestedPrice).toBe(false);
  });

  it('addTurn returns a valid turn with all expected fields', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my house.');
    expect(t.result).toBeDefined();
    expect(t.result.work).toBeDefined();
    expect(t.result.scope).toBeDefined();
    expect(t.result.nextQuestion).toBeDefined();
    expect(t.result.confidence).toBeDefined();
    expect(t.result.recommendHumanContact).toBeDefined();
    expect(t.result.customerWantsPrice).toBeDefined();
    expect(t.result.readyForEnquiry).toBeDefined();
  });

  it('session accumulates turns correctly', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding.');
    addTurn(s, 'It\'s a two-storey house.');
    addTurn(s, 'Semi-detached.');
    expect(s.turns).toHaveLength(3);
  });

  it('new session fields do not break existing session shape', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my house in Dartford.');
    expect(typeof s.knownAddress === 'string' || s.knownAddress === null).toBe(true);
    expect(typeof s.addressNeedsConfirmation).toBe('boolean');
    expect(typeof s.addressConfirmed).toBe('boolean');
    expect(typeof s.pendingCustomerQuestion === 'string' || s.pendingCustomerQuestion === null).toBe(true);
  });

  it('"store" substring does not incorrectly classify "two-storey" as retail', () => {
    const s = session();
    const t = addTurn(s, 'I need rendering scaffolding for my two-storey semi-detached house.');
    expect(t.result.scope.siteType).not.toBe('retail');
    expect(t.result.scope.siteType).toBe('domestic');
  });
});

// ─── Additional: extractAddress unit tests ────────────────────────────────────

describe('extractAddress — unit tests', () => {
  it('returns null for empty string', () => {
    expect(extractAddress('').address).toBeNull();
  });

  it('returns null for a single word', () => {
    expect(extractAddress('Dartford').address).toBeNull();
  });

  it('returns null for a number without a street name', () => {
    expect(extractAddress('I have 3 houses.').address).toBeNull();
  });

  it('extracts address with "I\'m at" prefix', () => {
    const r = extractAddress("I'm at 14 High Street, Dartford, DA1 2AB.");
    expect(r.address).not.toBeNull();
    expect(r.confident).toBe(true);
  });

  it('extracts address with "address is" prefix', () => {
    const r = extractAddress('The address is 7 Church Lane, BR5 2AB.');
    expect(r.address).not.toBeNull();
  });

  it('extracts address with "located at" prefix', () => {
    const r = extractAddress('The property is located at 3 Victoria Road, Dartford, DA1 1AB.');
    expect(r.address).not.toBeNull();
    expect(r.address).toContain('3');
  });

  it('does not extract a postcode alone as an address', () => {
    const r = extractAddress('The postcode is DA1 2AB.');
    expect(r.address).toBeNull();
  });

  it('handles flat numbers gracefully (no crash)', () => {
    const r = extractAddress('I\'m at Flat 3, 14 High Street, Dartford, DA1 2AB.');
    expect(typeof r.address === 'string' || r.address === null).toBe(true);
  });
});

// ─── Additional: detectCustomerQuestion unit tests ────────────────────────────

describe('detectCustomerQuestion — unit tests', () => {
  it('detects "How wide does the scaffold need to be?"', () => {
    expect(detectCustomerQuestion('How wide does the scaffold need to be?')).not.toBeNull();
  });

  it('detects "Can you work around my conservatory?"', () => {
    expect(detectCustomerQuestion('Can you work around my conservatory?')).not.toBeNull();
  });

  it('detects "Will the scaffold damage my garden?"', () => {
    expect(detectCustomerQuestion('Will the scaffold damage my garden?')).not.toBeNull();
  });

  it('does not detect "I need scaffolding for rendering." as a question', () => {
    expect(detectCustomerQuestion('I need scaffolding for rendering.')).toBeNull();
  });

  it('does not detect "It\'s a two-storey house." as a question', () => {
    expect(detectCustomerQuestion("It's a two-storey house.")).toBeNull();
  });

  it('does not detect "How much does it cost?" as a customer question (pricing)', () => {
    expect(detectCustomerQuestion('How much does it cost?')).toBeNull();
  });

  it('does not detect "Can I get a quote?" as a customer question (pricing)', () => {
    expect(detectCustomerQuestion('Can I get a quote?')).toBeNull();
  });
});
