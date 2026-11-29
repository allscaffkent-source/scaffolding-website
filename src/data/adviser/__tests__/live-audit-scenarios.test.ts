/**
 * Live audit — Stewart Smith's required test scenarios (brief: 5 Oct 2026)
 * Tests A–I and core invariants from the specification.
 *
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */
import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { resolve } from '../resolver';
import { buildAdviserResponse } from '../response-builder';
import { isPricingInvitation } from '../scaffolder-brain';

type Session = ReturnType<typeof createConversation>;

function turn(session: Session, msg: string) {
  const resolved = resolve(msg);
  const t = addTurn(session, msg);
  const text = buildAdviserResponse(t, resolved, session);
  t.adviserText = text;
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return { text, t, resolved };
}

/** Confirm an address directly — mirrors the setAddress() test helper convention */
function addr(session: Session, address: string) {
  session.knownAddress = address;
  session.addressConfirmed = true;
  session.addressNeedsConfirmation = false;
  session.hasLocation = true;
}

function qCount(text: string) {
  return (text.match(/\?/g) ?? []).length;
}

// ─── TEST A ───────────────────────────────────────────────────────────────────

describe("TEST A — Shooter's Hill, no address", () => {
  it("acknowledges scaffolding + location, asks for address, stops", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need some scaffolding for a project on Shooter's Hill.");
    expect(r.text.toLowerCase()).toMatch(/address|postcode/);
    expect(qCount(r.text)).toBeLessThanOrEqual(1);
    expect(s.hasLocation).toBe(true);
    expect(s.knownAddress).toBeFalsy();
  });

  it("does NOT ask what type of work after location-only opening", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need some scaffolding for a project on Shooter's Hill.");
    expect(r.text).not.toMatch(/what type of work|type of scaffolding|what.*work/i);
  });
});

// ─── TEST B ───────────────────────────────────────────────────────────────────

describe("TEST B — Roofing works, no location", () => {
  it("recognises roofing works, does NOT ask what type of work again", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need scaffolding for roofing works.");
    expect(r.text).not.toMatch(/what type of work|what.*work.*doing|what.*scaffolding.*for/i);
  });

  it("asks one question only", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need scaffolding for roofing works.");
    expect(qCount(r.text)).toBeLessThanOrEqual(1);
  });
});

// ─── TEST C ───────────────────────────────────────────────────────────────────

describe("TEST C — Loft conversion + Shooter's Hill", () => {
  it("recognises loft conversion + location, asks for address, stops", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(r.text.toLowerCase()).toMatch(/address|postcode/);
    expect(qCount(r.text)).toBeLessThanOrEqual(1);
    expect(s.hasLocation).toBe(true);
  });

  it("does NOT ask what type of work after loft conversion is stated", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(r.text).not.toMatch(/what type of work|what.*work/i);
  });
});

// ─── TEST D ───────────────────────────────────────────────────────────────────

describe("TEST D — Full address in opening message", () => {
  it("recognises address, asks confirmation only", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need scaffolding for a roof repair at 25 High Street, Shooter's Hill.");
    expect(r.text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(s.addressNeedsConfirmation).toBe(true);
  });

  it("does NOT ask for address again when it was in the opening message", () => {
    const s = createConversation(false, null);
    const r = turn(s, "I need scaffolding for a roof repair at 25 High Street, Shooter's Hill.");
    expect(r.text).not.toMatch(/what.*address|property address|enter.*address/i);
  });

  it("addressNeedsConfirmation=true, addressConfirmed=false — gates chips to Yes/No", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a roof repair at 25 High Street, Shooter's Hill.");
    expect(s.addressNeedsConfirmation).toBe(true);
    expect(s.addressConfirmed).toBe(false);
  });
});

// ─── TEST E ───────────────────────────────────────────────────────────────────

describe("TEST E — Customer says NO to address confirmation", () => {
  it("asks for corrected address after NO", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a roof repair at 25 High Street, Shooter's Hill.");
    const r2 = turn(s, "no");
    expect(r2.text.toLowerCase()).toMatch(/correct.*address|what.*address|address.*correct/i);
  });

  it("does NOT confirm address after NO", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a roof repair at 25 High Street, Shooter's Hill.");
    turn(s, "no");
    expect(s.addressConfirmed).toBe(false);
  });

  it("confirms corrected address after NO → new address → YES", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a roof repair at 25 High Street, Shooter's Hill.");
    turn(s, "no");
    const r3 = turn(s, "Actually it's 42 Plum Lane, Woolwich, SE18 1AB");
    expect(r3.text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(s.addressNeedsConfirmation).toBe(true);
    const r4 = turn(s, "yes");
    expect(s.addressConfirmed).toBe(true);
    expect(s.knownAddress).toMatch(/Plum Lane|Woolwich|SE18/i);
  });

  it("rejected address is stored in history but not authoritative", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a roof repair at 25 High Street, Shooter's Hill.");
    turn(s, "no");
    turn(s, "42 Plum Lane, Woolwich, SE18 1AB");
    turn(s, "yes");
    expect(s.knownAddress).not.toMatch(/25 High Street/i);
    expect(s.addressRejectedHistory?.length).toBeGreaterThan(0);
  });
});

// ─── TEST F ───────────────────────────────────────────────────────────────────

describe("TEST F — Measurement intent does not destroy active state", () => {
  it("measurement intent before address — address gate remains active", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a project on Shooter's Hill.");
    turn(s, "I can give you some measurements.");
    expect(s.hasLocation).toBe(true);
    expect(s.addressConfirmed).toBe(false);
  });

  it("measurement intent after address confirmed — guides to type measurements", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a project on Shooter's Hill.");
    addr(s, "25 High Street, Shooter's Hill, SE18 3RT");
    const r = turn(s, "I can give you some measurements.");
    expect(r.text.toLowerCase()).toMatch(/type.*measurement|just type|measurements.*message|note.*down/i);
  });

  it("measurement intent does not invent dimensions", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a project on Shooter's Hill.");
    addr(s, "25 High Street, Shooter's Hill, SE18 3RT");
    turn(s, "I can give you some measurements.");
    expect(s.scope.workingLevel).toBe('unknown');
  });
});

// ─── TEST I ───────────────────────────────────────────────────────────────────

describe("TEST I — Multi-fact opening captures all facts", () => {
  it("captures storeys from multi-fact opening", () => {
    const s = createConversation(false, null);
    turn(s, "It's a two-storey semi-detached house with side access.");
    expect(s.scope.storeys).not.toBe('unknown');
  });

  it("captures building type from multi-fact opening", () => {
    const s = createConversation(false, null);
    turn(s, "It's a two-storey semi-detached house with side access.");
    expect(s.scope.buildingType).not.toBe('unknown');
  });

  it("captures access from multi-fact opening", () => {
    const s = createConversation(false, null);
    turn(s, "It's a two-storey semi-detached house with side access.");
    expect(s.scope.accessRoutes.length).toBeGreaterThan(0);
  });

  it("does NOT ask for building type after it was stated", () => {
    const s = createConversation(false, null);
    turn(s, "It's a two-storey semi-detached house with side access.");
    turn(s, "12 Oak Road, Sidcup, DA15 7BX");
    const r3 = turn(s, "yes");
    expect(r3.text).not.toMatch(/what type of.*building|detached.*semi|building type/i);
  });

  it("does NOT ask for storeys after they were stated", () => {
    const s = createConversation(false, null);
    turn(s, "It's a two-storey semi-detached house with side access.");
    turn(s, "12 Oak Road, Sidcup, DA15 7BX");
    const r3 = turn(s, "yes");
    expect(r3.text).not.toMatch(/how many storey|number of storey/i);
  });

  it("asks only one question per turn throughout", () => {
    const s = createConversation(false, null);
    const r1 = turn(s, "It's a two-storey semi-detached house with side access.");
    const r2 = turn(s, "12 Oak Road, Sidcup, DA15 7BX");
    const r3 = turn(s, "yes");
    const r4 = turn(s, "front and rear");
    for (const r of [r1, r2, r3, r4]) {
      expect(qCount(r.text)).toBeLessThanOrEqual(1);
    }
  });
});

// ─── CORE INVARIANT ───────────────────────────────────────────────────────────

describe("Core invariant — one question per turn, no stacking", () => {
  it("never produces two questions in one response across a full journey", () => {
    const s = createConversation(false, null);
    const messages = [
      "I need scaffolding for a loft conversion in Dartford.",
      "14 Church Road, Dartford, DA1 2AB",
      "yes",
      "three storeys",
      "detached house",
      "front and rear",
      "good access",
    ];
    for (const msg of messages) {
      const r = turn(s, msg);
      expect(qCount(r.text)).toBeLessThanOrEqual(1);
    }
  });

  it("address gate blocks all other questions while address is unresolved", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a loft conversion in Dartford.");
    const r2 = turn(s, "ME8 7LR");
    expect(r2.text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(r2.text).not.toMatch(/how many storey|building type|which side|access|roof/i);
  });

  it("does NOT ask for information already supplied in opening", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a single-storey rear extension in Dartford.");
    addr(s, "14 Church Road, Dartford, DA1 2AB");
    const r = turn(s, "single storey");
    expect(r.text).not.toMatch(/how many storey|number of storey/i);
  });

  it("does NOT ask for location when it is already known", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a loft conversion in Dartford.");
    addr(s, "14 Church Road, Dartford, DA1 2AB");
    const r = turn(s, "three storeys");
    expect(r.text).not.toMatch(/whereabouts|which area|where.*kent/i);
  });

  it("never produces an empty response", () => {
    const s = createConversation(false, null);
    const messages = [
      "Hello",
      "I need scaffolding",
      "Dartford",
      "14 Church Road, Dartford, DA1 2AB",
      "yes",
    ];
    for (const msg of messages) {
      const r = turn(s, msg);
      expect(r.text.trim().length).toBeGreaterThan(0);
    }
  });
});

// ─── INFORMATION RETENTION ────────────────────────────────────────────────────

describe("Information retention — spec §12", () => {
  it("retains scaffolding + extension + single-storey + rear + Dartford from one message", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a single-storey rear extension in Dartford.");
    expect(s.hasLocation).toBe(true);
    expect(s.scope.storeys).not.toBe('unknown');
    expect(s.scope.elevations).toContain('rear');
  });

  it("does NOT ask customer to repeat information already in Project State", () => {
    const s = createConversation(false, null);
    turn(s, "I need scaffolding for a single-storey rear extension in Dartford.");
    addr(s, "14 Church Road, Dartford, DA1 2AB");
    const r = turn(s, "yes");
    // Should not ask for storeys or elevation — already known
    expect(r.text).not.toMatch(/how many storey|which elevation|front.*rear.*left.*right/i);
  });
});

// ─── NEVER INVENT FACTS ───────────────────────────────────────────────────────

describe("Never invent project information — spec §4", () => {
  it("does NOT invent conservatory from 'rear extension'", () => {
    const s = createConversation(false, null);
    turn(s, "I'm having an extension done across the rear.");
    expect(s.scope.features).not.toContain('conservatory');
  });

  it("does NOT invent access arrangement from 'rear extension'", () => {
    const s = createConversation(false, null);
    turn(s, "I'm having an extension done across the rear.");
    // access should not be assumed
    expect(s.scope.accessRoutes.length).toBe(0);
  });

  it("does NOT invent storeys from 'rear extension'", () => {
    const s = createConversation(false, null);
    turn(s, "I'm having an extension done across the rear.");
    expect(s.scope.storeys).toBe('unknown');
  });
});
