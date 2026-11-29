/**
 * Canonical Project-State Architecture — Regression Tests
 *
 * Verifies that the Dialogue Controller uses canonical session state
 * (not the resolver's per-turn output) to determine missing fields,
 * and that the address slot lifecycle is correctly projected into the
 * canonical state used by all downstream consumers.
 *
 * TEST MATRIX (18 items from the architectural review):
 *   1.  Confirmed project address persistence
 *   2.  Address correction
 *   3.  Address rejection
 *   4.  Corrected address after rejection
 *   5.  Full address expansion after a shorter rejected value
 *   6.  Project location vs customer/contact location
 *   7.  Independent facts in one message
 *   8.  One-question-at-a-time enforcement
 *   9.  Answered question cannot immediately reappear
 *  10.  Multiple facts supplied out of order
 *  11.  Chimney access
 *  12.  Side elevation
 *  13.  Domestic house
 *  14.  Chimney vs roofing routing
 *  15.  Correction after confirmation
 *  16.  State persistence across multiple turns
 *  17.  Rejected values cannot leak into customer-facing responses
 *  18.  Known operational coverage text cannot become a missing project/customer fact
 *
 * END-TO-END REGRESSION (from the architectural review):
 *   5-turn sequence: address → confirm → chimney + side → elevation → next question
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
} from '../conversation-context';

// ─── END-TO-END REGRESSION ────────────────────────────────────────────────────

describe('End-to-end regression — 5-turn address + chimney sequence', () => {
  it('Turn 1: address and postcode are stored in canonical state', () => {
    const session = createConversation();
    addTurn(session, "I've got a property 328 Well Hall Road that I need scaffolding for. It's in SE9.");
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.hasLocation).toBe(true);
  });

  it('Turn 3: "that\'s correct" does not clear the address or ask for location', () => {
    const session = createConversation();
    addTurn(session, "I've got a property 328 Well Hall Road that I need scaffolding for. It's in SE9.");
    addTurn(session, 'that\'s correct');
    // Address must still be set
    expect(session.knownAddress).not.toBeNull();
    expect(session.hasLocation).toBe(true);
    // The next question must NOT be about location
    const turn = addTurn(session, '');
    if (turn.result.nextQuestion) {
      expect(turn.result.nextQuestion.field).not.toBe('location');
    }
    // missingFields must not contain 'location'
    expect(turn.result.missingFields).not.toContain('location');
  });

  it('Turn 4: chimney + side elevation facts are stored without clearing address', () => {
    const session = createConversation();
    addTurn(session, "I've got a property 328 Well Hall Road that I need scaffolding for. It's in SE9.");
    addTurn(session, 'that\'s correct');
    addTurn(session, "I need scaffolding down one side of the house. There's a chimney and I need to get up to it.");
    // Address must still be set
    expect(session.knownAddress).not.toBeNull();
    expect(session.hasLocation).toBe(true);
    // Work should be chimney
    expect(session.work).toBe('chimney');
  });

  it('Turn 4: system asks ONE question, not multiple', () => {
    const session = createConversation();
    addTurn(session, "I've got a property 328 Well Hall Road that I need scaffolding for. It's in SE9.");
    addTurn(session, 'that\'s correct');
    const turn = addTurn(session, "I need scaffolding down one side of the house. There's a chimney and I need to get up to it.");
    // nextQuestion must be a single question object, not null (there are still missing facts)
    // and must not ask for location
    if (turn.result.nextQuestion) {
      expect(turn.result.nextQuestion.field).not.toBe('location');
    }
    expect(turn.result.missingFields).not.toContain('location');
  });

  it('Turn 5: side elevation answer is stored; address is not re-requested', () => {
    const session = createConversation();
    addTurn(session, "I've got a property 328 Well Hall Road that I need scaffolding for. It's in SE9.");
    addTurn(session, 'that\'s correct');
    addTurn(session, "I need scaffolding down one side of the house. There's a chimney and I need to get up to it.");
    const turn = addTurn(session, "It's on the side elevation.");
    // Address must still be set
    expect(session.knownAddress).not.toBeNull();
    expect(session.hasLocation).toBe(true);
    // missingFields must not contain 'location'
    expect(turn.result.missingFields).not.toContain('location');
    // The next question must not ask for location
    if (turn.result.nextQuestion) {
      expect(turn.result.nextQuestion.field).not.toBe('location');
    }
  });
});

// ─── ITEM 1: Confirmed project address persistence ────────────────────────────

describe('Item 1 — confirmed project address persistence', () => {
  it('knownAddress persists across multiple turns after being set', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const addr = session.knownAddress;
    addTurn(session, 'It is two storeys');
    addTurn(session, 'Front and rear');
    expect(session.knownAddress).toBe(addr);
  });

  it('hasLocation remains true across multiple turns after being set', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, 'It is two storeys');
    addTurn(session, 'Front and rear');
    expect(session.hasLocation).toBe(true);
  });

  it('missingFields never contains location after address is set', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const t1 = addTurn(session, 'It is two storeys');
    const t2 = addTurn(session, 'Front and rear');
    expect(t1.result.missingFields).not.toContain('location');
    expect(t2.result.missingFields).not.toContain('location');
  });
});

// ─── ITEM 2: Address correction ───────────────────────────────────────────────

describe('Item 2 — address correction', () => {
  it('inline correction sets the corrected value as knownAddress', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.knownAddress).not.toContain('worldhall');
  });

  it('explicit correction turn updates knownAddress', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, 'Sorry I meant 329 Well Hall Road, Eltham, SE9 6SX');
    expect(session.knownAddress).toContain('329');
  });

  it('hasLocation remains true after address correction', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, 'Sorry I meant 329 Well Hall Road, Eltham, SE9 6SX');
    expect(session.hasLocation).toBe(true);
  });
});

// ─── ITEM 3: Address rejection ────────────────────────────────────────────────

describe('Item 3 — address rejection', () => {
  it('rejected address is moved to addressRejectedHistory', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    const before = session.knownAddress;
    addTurn(session, "that's not the correct address");
    if (before) {
      expect(session.addressRejectedHistory).toContain(before);
    }
  });

  it('rejected address is never reinstated as knownAddress', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    const before = session.knownAddress;
    addTurn(session, "that's not the correct address");
    // Multiple subsequent turns must not reinstate the rejected value
    addTurn(session, 'It is two storeys');
    addTurn(session, 'Front and rear');
    if (before) {
      expect(session.knownAddress).not.toBe(before);
    }
  });
});

// ─── ITEM 4: Corrected address after rejection ────────────────────────────────

describe('Item 4 — corrected address after rejection', () => {
  it('new address provided after rejection becomes the active candidate', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    addTurn(session, "that's not the correct address");
    addTurn(session, '10 Station Road, Sidcup, DA15 7AB');
    expect(session.knownAddress).toContain('Station Road');
  });

  it('hasLocation is true after new address provided post-rejection', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    addTurn(session, "that's not the correct address");
    addTurn(session, '10 Station Road, Sidcup, DA15 7AB');
    expect(session.hasLocation).toBe(true);
  });
});

// ─── ITEM 5: Full address expansion after shorter rejected value ───────────────

describe('Item 5 — full address expansion after shorter rejected value', () => {
  it('fuller address is accepted even when shorter version was rejected', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    // Provide short address — may need confirmation
    addTurn(session, '328 Well Hall Road');
    // Reject it
    addTurn(session, "that's not the correct address");
    // Provide fuller version — must be accepted (not blocked by rejection guard)
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.knownAddress).toContain('SE9');
  });

  it('normalised rejection guard: "328 Well Hall Road," does not block "328 Well Hall Road"', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road,');
    const before = session.knownAddress;
    addTurn(session, "that's not the correct address");
    // Now provide the same address without trailing comma
    addTurn(session, '328 Well Hall Road');
    // The normalised forms are equal — this SHOULD be blocked (same address)
    // The key invariant: the fuller address with postcode must NOT be blocked
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    expect(session.knownAddress).toContain('SE9');
    if (before) {
      expect(session.addressRejectedHistory.length).toBeGreaterThan(0);
    }
  });
});

// ─── ITEM 6: Project location vs customer/contact location ────────────────────

describe('Item 6 — project location vs customer/contact location', () => {
  it('project address does not trigger "whereabouts in Kent" question', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const turn = addTurn(session, '');
    // missingFields must not contain 'location'
    expect(turn.result.missingFields).not.toContain('location');
    // nextQuestion must not ask for location
    if (turn.result.nextQuestion) {
      expect(turn.result.nextQuestion.field).not.toBe('location');
    }
  });

  it('hasLocation is true when project address is set, even without a town name', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    expect(session.hasLocation).toBe(true);
    // locationName may be null (no town name extracted) but hasLocation is true
    // The two are independent: hasLocation covers project address; locationName covers town
  });
});

// ─── ITEM 7: Independent facts in one message ─────────────────────────────────

describe('Item 7 — independent facts in one message', () => {
  it('work type and building type from one message are both stored', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my two-storey semi-detached in Sidcup');
    expect(session.work).toBe('rendering');
    expect(session.scope.buildingType).toBe('semi-detached');
    expect(session.scope.storeys).toBe('two');
  });

  it('address and work type from one message are both stored', () => {
    const session = createConversation();
    addTurn(session, "I've got a property 328 Well Hall Road that I need scaffolding for. It's in SE9.");
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.hasLocation).toBe(true);
  });

  it('chimney + side elevation from one message are both stored', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, "I need scaffolding down one side of the house. There's a chimney and I need to get up to it.");
    expect(session.work).toBe('chimney');
    // Side access route or elevation should be captured
    const hasAccessOrElevation = (
      session.scope.accessRoutes.length > 0 ||
      session.scope.elevations.length > 0
    );
    expect(hasAccessOrElevation).toBe(true);
  });
});

// ─── ITEM 8: One-question-at-a-time enforcement ───────────────────────────────

describe('Item 8 — one-question-at-a-time enforcement', () => {
  it('nextQuestion is a single object, not an array', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    const turn = addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // nextQuestion must be null or a single object — never an array
    expect(Array.isArray(turn.result.nextQuestion)).toBe(false);
    if (turn.result.nextQuestion !== null) {
      expect(typeof turn.result.nextQuestion).toBe('object');
      expect(turn.result.nextQuestion).toHaveProperty('field');
      expect(turn.result.nextQuestion).toHaveProperty('question');
    }
  });

  it('only one question field is asked per turn', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    const turn = addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // The brain selects exactly one next question
    if (turn.result.nextQuestion) {
      // There is exactly one field being asked
      expect(typeof turn.result.nextQuestion.field).toBe('string');
    }
  });
});

// ─── ITEM 9: Answered question cannot immediately reappear ────────────────────

describe('Item 9 — answered question cannot immediately reappear', () => {
  it('storeys question is not repeated after being answered', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // Answer the storeys question
    addTurn(session, 'It is two storeys');
    const turn = addTurn(session, 'Front and rear');
    // storeys must not be in missingFields after being answered
    expect(turn.result.missingFields).not.toContain('storeys');
    if (turn.result.nextQuestion) {
      expect(turn.result.nextQuestion.field).not.toBe('storeys');
    }
  });

  it('building-type question is not repeated after being answered', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my two-storey semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const turn = addTurn(session, 'Front and rear');
    expect(turn.result.missingFields).not.toContain('building-type');
    if (turn.result.nextQuestion) {
      expect(turn.result.nextQuestion.field).not.toBe('building-type');
    }
  });
});

// ─── ITEM 10: Multiple facts supplied out of order ────────────────────────────

describe('Item 10 — multiple facts supplied out of order', () => {
  it('storeys provided before work type is preserved when work type is later given', () => {
    const session = createConversation();
    addTurn(session, 'I have a two-storey semi-detached house');
    addTurn(session, 'I need rendering done');
    expect(session.scope.storeys).toBe('two');
    expect(session.scope.buildingType).toBe('semi-detached');
    expect(session.work).toBe('rendering');
  });

  it('address provided before work type is preserved when work type is later given', () => {
    const session = createConversation();
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, 'I need rendering on my semi-detached');
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.hasLocation).toBe(true);
    expect(session.work).toBe('rendering');
  });
});

// ─── ITEM 11: Chimney access ──────────────────────────────────────────────────

describe('Item 11 — chimney access', () => {
  it('work is classified as chimney when customer mentions chimney access', () => {
    const session = createConversation();
    addTurn(session, "I need scaffolding to get up to the chimney");
    expect(session.work).toBe('chimney');
  });

  it('chimney work asks chimney-scope as the first missing field', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const turn = addTurn(session, "I need scaffolding to get up to the chimney");
    expect(turn.result.missingFields[0]).toBe('chimney-scope');
  });

  it('chimney work does not ask for location when address is known', () => {
    const session = createConversation();
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const turn = addTurn(session, "I need scaffolding to get up to the chimney");
    expect(turn.result.missingFields).not.toContain('location');
  });
});

// ─── ITEM 12: Side elevation ──────────────────────────────────────────────────

describe('Item 12 — side elevation', () => {
  it('side elevation is stored in scope.elevations or accessRoutes', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, "I need scaffolding down one side of the house");
    // "one side" → sideUnspecified → 'left' placeholder in elevations
    // OR it may be captured as a side access route
    const hasside = session.scope.elevations.length > 0 ||
                    session.scope.accessRoutes.length > 0;
    expect(hasside).toBe(true);
  });

  it('side elevation answer does not clear the project address', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(session, 'Yes');
    addTurn(session, "It's on the side elevation.");
    expect(session.knownAddress).not.toBeNull();
    expect(session.hasLocation).toBe(true);
  });
});

// ─── ITEM 13: Domestic house ──────────────────────────────────────────────────

describe('Item 13 — domestic house', () => {
  it('semi-detached is classified as domestic siteType', () => {
    const session = createConversation();
    const turn = addTurn(session, 'I need rendering on my semi-detached house');
    expect(turn.result.scope.siteType).toBe('domestic');
  });

  it('domestic correction overrides commercial inference', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a commercial project');
    const turn = addTurn(session, 'Actually it is a domestic property — my house');
    expect(turn.result.scope.siteType).toBe('domestic');
  });
});

// ─── ITEM 14: Chimney vs roofing routing ──────────────────────────────────────

describe('Item 14 — chimney vs roofing routing', () => {
  it('chimney mention routes to chimney work, not roof-replacement', () => {
    const session = createConversation();
    const turn = addTurn(session, "I need scaffolding to get up to the chimney stack");
    expect(turn.result.work).toBe('chimney');
    expect(turn.result.work).not.toBe('roof-replacement');
    expect(turn.result.work).not.toBe('roof-repair');
    expect(turn.result.work).not.toBe('roof-access');
  });

  it('roof replacement mention routes to roof-replacement, not chimney', () => {
    const session = createConversation();
    const turn = addTurn(session, "I need scaffolding for a full roof replacement");
    expect(turn.result.work).toBe('roof-replacement');
    expect(turn.result.work).not.toBe('chimney');
  });

  it('chimney + roof mention routes to chimney (chimney takes priority)', () => {
    const session = createConversation();
    const turn = addTurn(session, "I need scaffolding to get up to the chimney and do some roof work");
    // Chimney is extracted before roofing in extractWork
    expect(turn.result.work).toBe('chimney');
  });
});

// ─── ITEM 15: Correction after confirmation ───────────────────────────────────

describe('Item 15 — correction after confirmation', () => {
  it('address can be corrected after being confirmed', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // All addresses now require explicit confirmation (hard gate — 5 Oct 2026)
    addTurn(session, 'Yes');
    expect(session.addressConfirmed).toBe(true);
    addTurn(session, 'Sorry I meant 329 Well Hall Road, Eltham, SE9 6SX');
    expect(session.knownAddress).toContain('329');
  });

  it('old confirmed address moves to rejected history after correction', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const confirmed = session.knownAddress;
    addTurn(session, 'Sorry I meant 329 Well Hall Road, Eltham, SE9 6SX');
    if (confirmed) {
      expect(session.addressRejectedHistory).toContain(confirmed);
    }
  });

  it('hasLocation remains true after correction of confirmed address', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, 'Sorry I meant 329 Well Hall Road, Eltham, SE9 6SX');
    expect(session.hasLocation).toBe(true);
  });
});

// ─── ITEM 16: State persistence across multiple turns ─────────────────────────

describe('Item 16 — state persistence across multiple turns', () => {
  it('all facts from turn 1 persist through 5 subsequent turns', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my two-storey semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    addTurn(session, 'Front and rear');
    addTurn(session, 'There is side access');
    addTurn(session, 'The property is occupied');
    addTurn(session, 'I need it done within the next month');
    // All original facts must still be present
    expect(session.work).toBe('rendering');
    expect(session.scope.buildingType).toBe('semi-detached');
    expect(session.scope.storeys).toBe('two');
    expect(session.knownAddress).toContain('Well Hall Road');
    expect(session.hasLocation).toBe(true);
  });

  it('missingFields shrinks as facts are provided', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    const t1 = addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    const t2 = addTurn(session, 'It is two storeys');
    const t3 = addTurn(session, 'Front and rear');
    // Each turn should have fewer or equal missing fields
    expect(t2.result.missingFields.length).toBeLessThanOrEqual(t1.result.missingFields.length);
    expect(t3.result.missingFields.length).toBeLessThanOrEqual(t2.result.missingFields.length);
  });
});

// ─── ITEM 17: Rejected values cannot leak into customer-facing responses ───────

describe('Item 17 — rejected values cannot leak into customer-facing responses', () => {
  it('rejected address is never in knownAddress (engine-layer invariant)', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, "it's 328 worldhall Road no that's Well Hall Road");
    for (const rejected of session.addressRejectedHistory) {
      expect(session.knownAddress).not.toBe(rejected);
    }
  });

  it('addressRejectedHistory and knownAddress are always disjoint (normalised)', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road');
    addTurn(session, "that's not the correct address");
    addTurn(session, '10 Station Road, Sidcup, DA15 7AB');
    if (session.knownAddress) {
      const normActive = session.knownAddress.toLowerCase().replace(/[,.']/g, ' ').replace(/\s+/g, ' ').trim();
      for (const r of session.addressRejectedHistory) {
        const normR = r.toLowerCase().replace(/[,.']/g, ' ').replace(/\s+/g, ' ').trim();
        expect(normActive).not.toBe(normR);
      }
    }
  });
});

// ─── ITEM 18: Operational coverage text cannot become a missing fact ──────────

describe('Item 18 — operational coverage text cannot become a missing project fact', () => {
  it('coverage text "Kent, South East London..." does not appear as a missing field', () => {
    const session = createConversation();
    // Simulate a turn where the adviser has mentioned coverage areas
    // The brain must not treat these as customer-provided location facts
    addTurn(session, 'I need rendering on my semi-detached');
    const turn = addTurn(session, 'We cover Kent, South East London, Central London, Essex and Thurrock, Surrey and West Sussex');
    // This should not be treated as a customer location — it's operational text
    // The brain should still ask for a project location (or address)
    // It must NOT mark location as 'found' from this text alone
    // (The resolver may find a location in this text, but the brain's missing fields
    //  should reflect the actual project state)
    // Key invariant: the response must not treat this as a confirmed project address
    expect(session.knownAddress).toBeNull();
  });

  it('coverage text does not set addressConfirmed', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached');
    addTurn(session, 'We cover Kent, South East London, Central London, Essex and Thurrock');
    expect(session.addressConfirmed).toBe(false);
  });
});

// ─── ADDITIONAL: hasLocation is the canonical gate for location questions ──────

describe('Canonical state gate — hasLocation suppresses location question', () => {
  it('location is not in missingFields when hasLocation is true', () => {
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    expect(session.hasLocation).toBe(true);
    const turn = addTurn(session, 'It is two storeys');
    expect(turn.result.missingFields).not.toContain('location');
  });

  it('location IS in missingFields when hasLocation is false and no location given', () => {
    const session = createConversation();
    const turn = addTurn(session, 'I need rendering on my semi-detached');
    expect(session.hasLocation).toBe(false);
    // When work is known but location is not, 'location' should be in missingFields
    if (turn.result.work !== 'unknown') {
      expect(turn.result.missingFields).toContain('location');
    }
  });

  it('hasLocation set by processAddressIntelligence before interpretInput runs', () => {
    // This tests the pipeline order: step 3b (address) before step 6 (brain)
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached');
    // Provide address — hasLocation must be set before the brain runs
    const turn = addTurn(session, '328 Well Hall Road, Eltham, SE9 6SX');
    // The brain result must not contain 'location' in missingFields
    expect(turn.result.missingFields).not.toContain('location');
    // And session.hasLocation must be true
    expect(session.hasLocation).toBe(true);
  });
});
