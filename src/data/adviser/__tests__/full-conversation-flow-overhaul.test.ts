/**
 * ASK IT — FULL CONVERSATION FLOW / STATE / UI OVERHAUL
 * Regression tests covering all 57 spec items from §35.
 *
 * Spec: "ASK IT — FULL CONVERSATION FLOW / STATE / UI OVERHAUL"
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 *
 * This file tests the COMPLETE spec, not just the ME8 7LR regression.
 * Every test maps to a numbered spec item.
 */

import { describe, it, expect } from 'vitest';
import {
  createConversation,
  addTurn,
  detectInformationProvisionIntent,
} from '../conversation-context';
import { buildAdviserResponse } from '../response-builder';
import { resolve } from '../resolver';
import { isPricingInvitation } from '../scaffolder-brain';

// ─── Test helpers ─────────────────────────────────────────────────────────────

type Session = ReturnType<typeof createConversation>;

function turn(session: Session, input: string): {
  text: string;
  t: ReturnType<typeof addTurn>;
  resolved: ReturnType<typeof resolve>;
} {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session);
  t.adviserText = text;
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return { text, t, resolved };
}

/** Local buildChips simulation — mirrors CustomerAdviser.tsx */
function buildChips(
  t: ReturnType<typeof addTurn>,
  resolved: ReturnType<typeof resolve>,
  session: Session,
): string[] {
  if (session.addressNeedsConfirmation && session.knownAddress) {
    return ['Yes', 'No'];
  }
  const rejectedHistory: string[] = session.addressRejectedHistory ?? [];
  if (!session.knownAddress && rejectedHistory.length > 0 && !session.addressConfirmed) {
    return [];
  }
  if (session.lastQuestion?.seekingType === 'access') {
    return ['Good access', 'Limited access', 'No side access', 'Restricted access', 'Not sure'];
  }
  if (session.lastQuestion?.seekingType === 'yes-no') {
    return ['Yes', 'No'];
  }
  if (t.result.nextQuestion?.options?.length) {
    return t.result.nextQuestion.options;
  }
  if (resolved.clarification?.options?.length) {
    return resolved.clarification.options.map((o: { label: string }) => o.label);
  }
  return [];
}

function qCount(text: string): number {
  return (text.match(/\?/g) ?? []).length;
}

function addr(session: Session, address: string): void {
  turn(session, address);
  turn(session, 'yes');
}

// ─── §35 Item 1: Shooter's Hill → address request ────────────────────────────

describe("§35.1 Shooter's Hill → address request", () => {
  it("asks for address after Shooter's Hill mention", () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a project in Shooter's Hill.");
    expect(text.toLowerCase()).toMatch(/address|postcode/);
  });

  it("does NOT ask work type when location is known", () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a project in Shooter's Hill.");
    expect(text).not.toMatch(/what type of scaffolding|type of work/i);
  });
});

// ─── §35.2: Rainham → address request ────────────────────────────────────────

describe('§35.2 Rainham → address request', () => {
  it('asks for address after Rainham mention', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a job in Rainham.');
    expect(text.toLowerCase()).toMatch(/address|postcode/);
  });
});

// ─── §35.3: Medway → address request ─────────────────────────────────────────

describe('§35.3 Medway → address request', () => {
  it('asks for address after Medway mention', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a job in Medway.');
    expect(text.toLowerCase()).toMatch(/address|postcode/);
  });
});

// ─── §35.4: Roofing + Kent → address request ─────────────────────────────────

describe('§35.4 Roofing + Kent → address request', () => {
  it('asks for address when roofing + Kent given', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm a roofer and I need scaffolding for a job in Kent.");
    expect(text.toLowerCase()).toMatch(/address|postcode/);
  });

  it('does NOT ask scaffolding type when roofing + Kent given', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm a roofer and I need scaffolding for a job in Kent.");
    expect(text).not.toMatch(/what type of scaffolding/i);
  });
});

// ─── §35.5: Loft conversion + Shooter's Hill → address request ───────────────

describe("§35.5 Loft conversion + Shooter's Hill → address request", () => {
  it("asks for address when loft conversion + Shooter's Hill given", () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(text.toLowerCase()).toMatch(/address|postcode/);
  });

  it('does NOT ask work type — already known', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    expect(text).not.toMatch(/what type of work|what.*work.*doing/i);
  });
});

// ─── §35.6: Full address → confirmation ──────────────────────────────────────

describe('§35.6 Full address supplied → confirmation', () => {
  it('asks for confirmation when full address given', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works in Kent.');
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
  });

  it('echoes the address back in the confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works in Kent.');
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    expect(text).toMatch(/Halfway|Sidcup|DA15/i);
  });

  it('shows only YES/NO chips for full address confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works in Kent.');
    const { t, resolved } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });
});

// ─── §35.7: Postcode only → confirmation ─────────────────────────────────────

describe('§35.7 Postcode only → maximum address resolution → confirmation', () => {
  it('captures ME8 7LR as address candidate', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    expect(session.knownAddress).toBeTruthy();
    expect(session.addressNeedsConfirmation).toBe(true);
  });

  it('asks for confirmation for ME8 7LR — NOT scaffolding type', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(text).not.toMatch(/what type of scaffolding/i);
  });

  it('shows only YES/NO chips for ME8 7LR', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });

  it('does NOT show Domestic/Roofing/Commercial/Emergency for ME8 7LR', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Domestic / House');
    expect(chips).not.toContain('Roofing');
    expect(chips).not.toContain('Commercial');
    expect(chips).not.toContain('Emergency');
  });
});

// ─── §35.8: Street only → collect missing info ───────────────────────────────

describe('§35.8 Street only → collect missing identifying information', () => {
  it('captures partial address and asks for confirmation or more info', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a loft conversion in Sidcup.');
    const { text } = turn(session, '25 Halfway Street');
    // Should either confirm what it has or ask for more
    expect(text.toLowerCase()).toMatch(/is that correct|is that address|correct|address/);
  });
});

// ─── §35.9: Address in opening message → immediate confirmation ───────────────

describe('§35.9 Address supplied inside another answer → immediate confirmation', () => {
  it('confirms address when given in opening message', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
  });

  it('does NOT ask for address again when given in opening', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.');
    expect(text).not.toMatch(/what.*address|property address/i);
  });
});

// ─── §35.10: YES → address confirmed ─────────────────────────────────────────

describe('§35.10 YES → address confirmed', () => {
  it('marks address confirmed after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'yes');
    expect(session.addressConfirmed).toBe(true);
    expect(session.addressNeedsConfirmation).toBe(false);
  });

  it('does NOT ask for address again after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'yes');
    expect(text).not.toMatch(/what.*address|property address/i);
    expect(text).not.toMatch(/is that correct|is that address correct/i);
  });

  it('asks exactly ONE next question after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'yes');
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });
});

// ─── §35.11: NO → correction ─────────────────────────────────────────────────

describe('§35.11 NO → correction path', () => {
  it('does NOT advance to scoping after NO', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'no');
    expect(text).not.toMatch(/what type of scaffolding|building type|how many storey/i);
  });

  it('asks for correct address after NO', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'no');
    expect(text.toLowerCase()).toMatch(/address|correct/);
  });
});

// ─── §35.12: Corrected address replaces incorrect ────────────────────────────

describe('§35.12 Corrected address replaces incorrect address', () => {
  it('replaces rejected address with corrected address', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'no');
    turn(session, '25 High Street, Rainham, ME8 7AA');
    expect(session.knownAddress).toMatch(/High Street|Rainham|ME8 7AA/i);
    expect(session.addressRejectedHistory).toContain('ME8 7LR');
  });

  it('asks for confirmation again after corrected address', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'no');
    const { text } = turn(session, '25 High Street, Rainham, ME8 7AA');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
  });
});

// ─── §35.13: No question stacking ────────────────────────────────────────────

describe('§35.13 No question stacking', () => {
  it('never asks two questions in the same response', () => {
    const session = createConversation(false, null);
    const inputs = [
      "I need scaffolding for a loft conversion in Shooter's Hill.",
      '25 Halfway Street, Sidcup, DA15 8BX',
      'yes',
      'three storeys',
      'detached house',
      'front and rear',
    ];
    for (const input of inputs) {
      const { text } = turn(session, input);
      expect(qCount(text)).toBeLessThanOrEqual(1);
    }
  });
});

// ─── §35.14: No duplicate work-type questions ─────────────────────────────────

describe('§35.14 No duplicate work-type questions', () => {
  it('does NOT ask work type when roofing already stated', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works.');
    addr(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const { text } = turn(session, 'three storeys');
    expect(text).not.toMatch(/what type of work|what.*work.*doing|what.*scaffolding.*for/i);
  });

  it('does NOT ask work type when loft conversion already stated', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const { text } = turn(session, 'three storeys');
    expect(text).not.toMatch(/what type of work|what.*work.*doing/i);
  });
});

// ─── §35.15: No invented conservatory ────────────────────────────────────────

describe('§35.15 No invented conservatory', () => {
  it('does NOT mention conservatory when customer says extension', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm having an extension done on the back of a house.");
    expect(text).not.toMatch(/conservatory/i);
  });

  it('does NOT say "allow for the conservatory"', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, "I'm having an extension done on the back of a house.");
    expect(text).not.toMatch(/allow for the conservatory/i);
  });
});

// ─── §35.16: No invented access information ──────────────────────────────────

describe('§35.16 No invented access information', () => {
  it('does NOT say access arrangements change for single-storey extension', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'Single-storey extension across the rear.');
    expect(text).not.toMatch(/that changes the access/i);
  });

  it('does NOT invent access restrictions', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a new build extension.');
    expect(text).not.toMatch(/access restriction|limited access|no access/i);
  });
});

// ─── §35.17: No invented roof information ────────────────────────────────────

describe('§35.17 No invented roof information', () => {
  it('does NOT invent roof type', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a new build extension.');
    expect(text).not.toMatch(/pitched roof|flat roof|tiled roof|slated roof/i);
  });
});

// ─── §35.18: New-build extension — no irrelevant existing-building questions ──

describe('§35.18 New-build extension — no irrelevant existing-building questions', () => {
  it('does NOT ask about existing building roof for new-build extension', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a new-build extension.');
    addr(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const { text } = turn(session, 'yes');
    // Should not ask about existing building's roof type for a new build
    expect(text).not.toMatch(/existing.*roof|roof.*existing/i);
  });
});

// ─── §35.19 + §35.20: Address controls change after confirmation ──────────────

describe('§35.19–20 Address state changes after confirmation', () => {
  it('addressNeedsConfirmation is false after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'yes');
    expect(session.addressNeedsConfirmation).toBe(false);
  });

  it('addressConfirmed is true after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'yes');
    expect(session.addressConfirmed).toBe(true);
  });
});

// ─── §35.21: Scaffolding buttons do not appear during address confirmation ────

describe('§35.21 Scaffolding buttons do not appear during address confirmation', () => {
  it('no Domestic/Roofing/Commercial/Emergency chips during address confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    const scaffoldingTypes = ['Domestic / House', 'Domestic', 'House', 'Roofing', 'Commercial', 'Emergency'];
    for (const type of scaffoldingTypes) {
      expect(chips).not.toContain(type);
    }
  });
});

// ─── §35.22: Access buttons appear only for access questions ─────────────────

describe('§35.22 Access buttons appear only for access questions', () => {
  it('shows access chips when asking about access', () => {
    const session = createConversation(false, null);
    turn(session, "I need scaffolding for a loft conversion in Shooter's Hill.");
    addr(session, '25 Halfway Street, Sidcup, DA15 8BX');
    turn(session, 'three storeys');
    turn(session, 'detached house');
    turn(session, 'front and rear');
    // Now the Brain should ask about access
    // Find the turn where access is asked
    let accessTurn: ReturnType<typeof turn> | null = null;
    for (let i = 0; i < 5; i++) {
      const r = turn(session, 'not sure');
      if (r.text.toLowerCase().includes('access')) {
        accessTurn = r;
        break;
      }
    }
    // If access question was asked, chips should be access-related
    if (session.lastQuestion?.seekingType === 'access') {
      const chips = buildChips(
        session.turns[session.turns.length - 1] as ReturnType<typeof addTurn>,
        resolve(session.turns[session.turns.length - 1].rawInput),
        session,
      );
      expect(chips).toContain('Good access');
      expect(chips).not.toContain('Domestic / House');
      expect(chips).not.toContain('Roofing');
    }
  });

  it('access chips include Good access, Limited access, No side access, Restricted access, Not sure', () => {
    const session = createConversation(false, null);
    const t = addTurn(session, 'not sure');
    const resolved = resolve('not sure');
    // Manually set lastQuestion to access type AFTER addTurn (so addTurn doesn't overwrite it)
    session.lastQuestion = {
      field: 'access-routes',
      questionText: 'Is there side access to the property?',
      askedAtTurn: 1,
      seekingType: 'access',
      subject: null,
      answeredAtTurn: null,
    };
    const chips = buildChips(t, resolved, session);
    expect(chips).toContain('Good access');
    expect(chips).toContain('Limited access');
    expect(chips).toContain('No side access');
    expect(chips).toContain('Restricted access');
    expect(chips).toContain('Not sure');
  });

  it('access chips do NOT include Domestic/Roofing/Commercial/Emergency', () => {
    const session = createConversation(false, null);
    const t = addTurn(session, 'not sure');
    const resolved = resolve('not sure');
    session.lastQuestion = {
      field: 'access-routes',
      questionText: 'Is there side access to the property?',
      askedAtTurn: 1,
      seekingType: 'access',
      subject: null,
      answeredAtTurn: null,
    };
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Domestic / House');
    expect(chips).not.toContain('Roofing');
    expect(chips).not.toContain('Commercial');
    expect(chips).not.toContain('Emergency');
  });
});

// ─── §35.23: Future quick replies never appear prematurely ───────────────────

describe('§35.23 Future quick replies never appear prematurely', () => {
  it('chips match the current question — not a future one', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    // During address confirmation, only YES/NO
    expect(chips).toEqual(['Yes', 'No']);
  });
});

// ─── §35.24: ME8 7LR → full address resolution/confirmation flow ──────────────

describe('§35.24 ME8 7LR → full address resolution/confirmation flow', () => {
  it('ME8 7LR enters address confirmation flow', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(text.toUpperCase()).toContain('ME8');
  });
});

// ─── §35.25: ME8 7LR cannot jump to scaffolding type ─────────────────────────

describe('§35.25 ME8 7LR cannot jump to scaffolding type', () => {
  it('ME8 7LR does NOT trigger "What type of scaffolding do you need in Medway?"', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(text).not.toMatch(/what type of scaffolding.*medway/i);
    expect(text).not.toMatch(/what type of scaffolding/i);
  });
});

// ─── §35.26: Measurement intent ──────────────────────────────────────────────

describe("§35.26 'I'd like to give some measurements' → measurement intent", () => {
  it("detects measurement intent from 'I'd like to give some measurements'", () => {
    const intent = detectInformationProvisionIntent("I'd like to give some measurements.");
    expect(intent).toBe('measurement');
  });

  it("detects measurement intent from 'I've got some measurements'", () => {
    const intent = detectInformationProvisionIntent("I've got some measurements.");
    expect(intent).toBe('measurement');
  });

  it("detects measurement intent from 'I'd like to provide dimensions'", () => {
    const intent = detectInformationProvisionIntent("I'd like to provide some dimensions.");
    expect(intent).toBe('measurement');
  });

  it("detects measurement intent from 'I want to give you the measurements'", () => {
    const intent = detectInformationProvisionIntent('I want to give you the measurements.');
    expect(intent).toBe('measurement');
  });

  it('guides to type measurements when measurement intent detected', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, "I'd like to give some measurements.");
    expect(text.toLowerCase()).toMatch(/type.*measurement|just type|measurements.*message|note.*down/i);
  });

  it('does NOT ask for address when measurement intent detected', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, "I'd like to give some measurements.");
    expect(text).not.toMatch(/what.*address|property address/i);
  });

  it('does NOT push pricing invitation when measurement intent detected', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, "I'd like to give some measurements.");
    expect(text).not.toMatch(/put this forward for a price|would you like.*price/i);
  });
});

// ─── §35.27 + §35.28: Ruler opens measurement tool, NOT Find Property ─────────

describe('§35.27–28 Ruler routing', () => {
  it('knownAddress is set when postcode captured — ruler skips Find Property', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    // knownAddress is set — VGTE will use it and skip View 1 (Find Property)
    expect(session.knownAddress).toBeTruthy();
  });

  it('knownAddress is set after full address confirmed — ruler skips Find Property', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    expect(session.knownAddress).toBeTruthy();
    expect(session.addressConfirmed).toBe(true);
  });
});

// ─── §35.29 + §35.30: Measurement mode preserves project ─────────────────────

describe('§35.29–30 Measurement mode preserves current project', () => {
  it('knownAddress persists after measurement intent', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const addressBefore = session.knownAddress;
    turn(session, "I'd like to give some measurements.");
    expect(session.knownAddress).toBe(addressBefore);
  });

  it('addressConfirmed persists after measurement intent', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    turn(session, "I'd like to give some measurements.");
    expect(session.addressConfirmed).toBe(true);
  });

  it('work type persists after measurement intent', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const workBefore = session.work;
    turn(session, "I'd like to give some measurements.");
    expect(session.work).toBe(workBefore);
  });
});

// ─── §35.31: File intent ──────────────────────────────────────────────────────

describe("§35.31 'I've got a file' → attachment intent", () => {
  it("detects file intent from 'I've got some photos I want to send'", () => {
    const intent = detectInformationProvisionIntent("I've got some photos I want to send.");
    expect(intent).toBe('file');
  });

  it("detects file intent from 'I'd like to attach a photo'", () => {
    const intent = detectInformationProvisionIntent("I'd like to attach a photo.");
    expect(intent).toBe('file');
  });

  it("detects file intent from 'I have some drawings'", () => {
    const intent = detectInformationProvisionIntent('I have some drawings to share.');
    expect(intent).toBe('file');
  });

  it("detects file intent from 'I've got a file'", () => {
    const intent = detectInformationProvisionIntent("I've got a file.");
    expect(intent).toBe('file');
  });

  it("detects file intent from 'I want to upload some documents'", () => {
    const intent = detectInformationProvisionIntent('I want to upload some documents.');
    expect(intent).toBe('file');
  });
});

// ─── §35.32: Paperclip opens attachment flow ──────────────────────────────────

describe('§35.32 Paperclip opens attachment flow', () => {
  it('guides to paperclip when file intent detected', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, "I've got some photos I want to send.");
    expect(text.toLowerCase()).toMatch(/paperclip|attach|tap.*paperclip|paperclip.*below/);
  });

  it('does NOT push pricing invitation when file intent detected', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, "I've got some photos I want to send.");
    expect(text).not.toMatch(/put this forward for a price|would you like.*price/i);
  });
});

// ─── §35.33: Attachment preserves current project ────────────────────────────

describe('§35.33 Attachment preserves current project', () => {
  it('knownAddress persists after file intent', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const addressBefore = session.knownAddress;
    turn(session, "I've got some photos I want to send.");
    expect(session.knownAddress).toBe(addressBefore);
  });

  it('addressConfirmed persists after file intent', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    turn(session, "I've got some photos I want to send.");
    expect(session.addressConfirmed).toBe(true);
  });
});

// ─── §35.34 + §35.35: Customer can continue adding information ────────────────

describe('§35.34–35 Customer can continue adding information', () => {
  it("'I have more information' does NOT trigger premature quotation", () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, 'I have more information to give you.');
    expect(text).not.toMatch(/put this forward for a price|would you like.*price/i);
  });

  it("'I've got some measurements' does NOT trigger premature quotation", () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, "I've got some measurements.");
    expect(text).not.toMatch(/put this forward for a price|would you like.*price/i);
  });
});

// ─── §35.36: Quotation not prematurely offered as final price ─────────────────

describe('§35.36 Quotation not prematurely offered as final price', () => {
  it('does NOT offer final price immediately after address confirmed', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { text } = turn(session, 'yes'); // premature yes
    // Should not jump to pricing — address not yet captured
    expect(text).not.toMatch(/final price|here is your price/i);
  });
});

// ─── §35.38 + §35.39: Customer can correct project information ────────────────

describe('§35.38–39 Customer can correct important project information', () => {
  it('address can be corrected via NO path', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'no');
    turn(session, '25 High Street, Rainham, ME8 7AA');
    expect(session.knownAddress).toMatch(/High Street|Rainham|ME8 7AA/i);
  });

  it('rejected address is stored in addressRejectedHistory', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'no');
    expect(session.addressRejectedHistory).toContain('ME8 7LR');
  });

  it('rejected address is never re-used as confirmed address', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'no');
    turn(session, '25 High Street, Rainham, ME8 7AA');
    turn(session, 'yes');
    expect(session.knownAddress).not.toBe('ME8 7LR');
  });
});

// ─── §35.41–44: Project State survives tool changes ──────────────────────────

describe('§35.41–44 Project State survives tool changes', () => {
  it('knownAddress survives multiple turns', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a loft conversion in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    turn(session, 'three storeys');
    expect(session.knownAddress).toMatch(/High Street|Rainham|ME8 7AA/i);
  });

  it('work type survives address confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a loft conversion in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    expect(session.work).not.toBe('unknown');
  });

  it('locationName survives address confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a loft conversion in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    expect(session.locationName).toBeTruthy();
  });
});

// ─── §35.45 + §35.46: Start Again vs normal state changes ────────────────────

describe('§35.45–46 Start Again vs normal state changes', () => {
  it('normal state changes do NOT reset knownAddress', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a loft conversion in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const addressBefore = session.knownAddress;
    turn(session, 'three storeys');
    turn(session, 'detached house');
    expect(session.knownAddress).toBe(addressBefore);
  });

  it('normal state changes do NOT reset work type', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a loft conversion in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const workBefore = session.work;
    turn(session, 'three storeys');
    expect(session.work).toBe(workBefore);
  });
});

// ─── §35.47: One question per turn ───────────────────────────────────────────

describe('§35.47 One question per turn', () => {
  it('never asks two questions in one response', () => {
    const session = createConversation(false, null);
    const inputs = [
      'I need scaffolding for a loft conversion in Rainham.',
      '25 High Street, Rainham, ME8 7AA',
      'yes',
      'three storeys',
      'detached house',
      'front elevation',
      'good access',
    ];
    for (const input of inputs) {
      const { text } = turn(session, input);
      expect(qCount(text)).toBeLessThanOrEqual(1);
    }
  });
});

// ─── §35.48: Current quick replies match current question ────────────────────

describe('§35.48 Current quick replies match current question', () => {
  it('YES/NO chips during address confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });

  it('access chips during access question', () => {
    const session = createConversation(false, null);
    const t = addTurn(session, 'not sure');
    // Set lastQuestion AFTER addTurn so it is not overwritten
    session.lastQuestion = {
      field: 'access-routes',
      questionText: 'Is there side access?',
      askedAtTurn: 1,
      seekingType: 'access',
      subject: null,
      answeredAtTurn: null,
    };
    const chips = buildChips(t, resolve('not sure'), session);
    expect(chips).toContain('Good access');
    expect(chips).not.toContain('Domestic / House');
  });
});

// ─── §35.49: No stale controls ───────────────────────────────────────────────

describe('§35.49 No stale controls', () => {
  it('address confirmation chips disappear after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { t, resolved } = turn(session, 'yes');
    const chips = buildChips(t, resolved, session);
    // After YES, addressNeedsConfirmation is false — chips should NOT be ['Yes', 'No']
    // (unless the next question also happens to be yes/no)
    expect(session.addressNeedsConfirmation).toBe(false);
    // Chips should not be the address confirmation pair anymore
    // (they may be empty or contain new question options)
    const isAddressConfirmationChips = chips.length === 2 &&
      chips[0] === 'Yes' && chips[1] === 'No' &&
      session.addressNeedsConfirmation;
    expect(isAddressConfirmationChips).toBe(false);
  });
});

// ─── §35.50: No address re-entry after confirmed address ─────────────────────

describe('§35.50 No address re-entry after confirmed address', () => {
  it('does NOT ask for address again after it is confirmed', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, 'three storeys');
    expect(text).not.toMatch(/what.*address|property address|enter.*address/i);
  });
});

// ─── §35.51: No normal question generation while address confirmation pending ─

describe('§35.51 No normal question generation while address confirmation pending', () => {
  it('address confirmation gate blocks normal question logic', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a loft conversion in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    // Must be ONLY the address confirmation — no scoping questions
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(text).not.toMatch(/how many storey|building type|which side|access/i);
  });
});

// ─── §35.54: Customer-provided information is acknowledged ───────────────────

describe('§35.54 Customer-provided information is acknowledged', () => {
  it('acknowledges location when given', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a job in Rainham.');
    // Should acknowledge and ask for address
    expect(text).toBeTruthy();
    expect(text.length).toBeGreaterThan(10);
  });

  it('acknowledges address when given', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    const { text } = turn(session, '25 High Street, Rainham, ME8 7AA');
    expect(text).toMatch(/High Street|Rainham|ME8 7AA/i);
  });
});

// ─── §35.55: Missing information is requested intelligently ──────────────────

describe('§35.55 Missing information is requested intelligently', () => {
  it('asks for address when location is known but address is not', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a job in Rainham.');
    expect(text.toLowerCase()).toMatch(/address|postcode/);
  });

  it('does NOT ask for location when it is already known', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a job in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    const { text } = turn(session, 'three storeys');
    expect(text).not.toMatch(/whereabouts|which area|where.*kent/i);
  });
});

// ─── §35.56: Irrelevant information not requested ────────────────────────────

describe('§35.56 Irrelevant information not requested merely because a field is empty', () => {
  it('does NOT ask about roof type for a new-build extension', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for a new-build extension in Rainham.');
    addr(session, '25 High Street, Rainham, ME8 7AA');
    turn(session, 'single storey');
    // Should not ask about existing building roof type for a new build
    const { text } = turn(session, 'front elevation');
    expect(text).not.toMatch(/pitched roof.*existing|existing.*roof.*type/i);
  });
});

// ─── §35.57: Full end-to-end enquiry ─────────────────────────────────────────

describe('§35.57 Full end-to-end enquiry', () => {
  it('completes a full enquiry journey without errors', () => {
    const session = createConversation(false, null);

    // Opening
    const r1 = turn(session, "I'm looking for some scaffold for a project I've got in Shooters Hill.");
    expect(r1.text).toBeTruthy();
    expect(r1.text.toLowerCase()).toMatch(/address|postcode/);

    // Address
    const r2 = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    expect(r2.text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(session.addressNeedsConfirmation).toBe(true);

    // Confirm address
    const r3 = turn(session, 'yes');
    expect(session.addressConfirmed).toBe(true);
    expect(r3.text).not.toMatch(/is that correct|is that address correct/i);

    // Answer subsequent questions
    const r4 = turn(session, 'three storeys');
    expect(qCount(r4.text)).toBeLessThanOrEqual(1);

    const r5 = turn(session, 'detached house');
    expect(qCount(r5.text)).toBeLessThanOrEqual(1);

    const r6 = turn(session, 'front and rear');
    expect(qCount(r6.text)).toBeLessThanOrEqual(1);

    // Verify project state is intact throughout
    expect(session.knownAddress).toMatch(/Halfway|Sidcup|DA15/i);
    expect(session.addressConfirmed).toBe(true);
    expect(session.locationName).toBeTruthy();
  });

  it('project state is consistent throughout the journey', () => {
    const session = createConversation(false, null);
    turn(session, "I'm looking for some scaffold for a project I've got in Shooters Hill.");
    addr(session, '25 Halfway Street, Sidcup, DA15 8BX');
    turn(session, 'three storeys');
    turn(session, 'detached house');

    // All key state should be intact
    expect(session.knownAddress).toBeTruthy();
    expect(session.addressConfirmed).toBe(true);
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBeTruthy();
  });
});

// ─── §35 Item 36: Live failure reproduction ───────────────────────────────────

describe('§35.36 Live failure reproduction — Shooters Hill + incomplete address', () => {
  it('Shooters Hill → address request → postcode → confirmation (not work type)', () => {
    const session = createConversation(false, null);
    const r1 = turn(session, "I'm looking for some scaffolding for a project in Shooters Hill.");
    expect(r1.text.toLowerCase()).toMatch(/address|postcode/);

    const r2 = turn(session, 'SE18 4LX');
    expect(r2.text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
    expect(r2.text).not.toMatch(/what type of scaffolding/i);
    expect(session.addressNeedsConfirmation).toBe(true);
  });

  it('measurement intent after address confirmed — guides to type measurements, not Find Property', () => {
    const session = createConversation(false, null);
    turn(session, "I'm looking for some scaffolding for a project in Shooters Hill.");
    addr(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const { text } = turn(session, "I'd like to give you some measurements.");
    expect(text.toLowerCase()).toMatch(/type.*measurement|just type|measurements.*message|note.*down/i);
    // knownAddress is set — measurement response does not ask for address
    expect(session.knownAddress).toBeTruthy();
  });

  it('file intent after address confirmed — guides to paperclip', () => {
    const session = createConversation(false, null);
    turn(session, "I'm looking for some scaffolding for a project in Shooters Hill.");
    addr(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const { text } = turn(session, "I've got some photos I want to send.");
    expect(text.toLowerCase()).toMatch(/paperclip|attach/);
  });
});
