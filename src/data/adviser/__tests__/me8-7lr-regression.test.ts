/**
 * ME8 7LR LIVE-FLOW REGRESSION TEST
 *
 * Spec: "ASK IT — HARD ADDRESS CONFIRMATION GATE"
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 *
 * This test specifically reproduces the live failure reported on 5 October 2026:
 *
 *   Customer: "Hi, I need some scaffolding for a job in Rainham."
 *   Ask It asks for the property address.
 *   Customer: "ME8 7LR"
 *
 *   WRONG (previous behaviour):
 *     Ask It asked "What type of scaffolding do you need in Medway?"
 *     with chips: Domestic / House, Roofing, Commercial, Emergency
 *
 *   CORRECT (required behaviour):
 *     Ask It displays the postcode and asks "Is that address correct?"
 *     with ONLY: YES / NO
 *
 * The test fails if:
 *   - The full address/postcode is not displayed in the confirmation response
 *   - YES/NO confirmation is not requested
 *   - Any next question appears in the same response
 *   - Scaffolding-type buttons appear before confirmation
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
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
  if (t.result.nextQuestion?.options?.length) {
    return t.result.nextQuestion.options as string[];
  }
  if (resolved.clarification?.options?.length) {
    return resolved.clarification.options.map((o: { label: string }) => o.label);
  }
  return [];
}

function qCount(text: string): number {
  return (text.match(/\?/g) ?? []).length;
}

// ─── THE EXACT LIVE FAILURE ───────────────────────────────────────────────────

describe('ME8 7LR — exact live failure reproduction', () => {
  it('captures ME8 7LR as the address candidate', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    expect(session.knownAddress).toBeTruthy();
    expect(session.knownAddress?.toUpperCase()).toContain('ME8');
  });

  it('sets addressNeedsConfirmation = true for ME8 7LR', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    expect(session.addressNeedsConfirmation).toBe(true);
  });

  it('displays the postcode in the confirmation response', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(text.toUpperCase()).toContain('ME8');
  });

  it('asks "is that correct" — not a work-type question', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
  });

  it('does NOT ask what type of scaffolding is needed', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(text).not.toMatch(/what type of scaffolding|type of scaffolding/i);
  });

  it('does NOT ask about work type (domestic, roofing, commercial, emergency)', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(text).not.toMatch(/domestic|commercial|emergency/i);
    expect(text).not.toMatch(/what.*work|type of work/i);
  });

  it('asks ONLY ONE question (the confirmation)', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { text } = turn(session, 'ME8 7LR');
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });

  it('shows ONLY Yes and No chips — no scaffolding-type buttons', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });

  it('does NOT show Domestic / House chip before confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Domestic / House');
    expect(chips).not.toContain('Domestic');
    expect(chips).not.toContain('House');
  });

  it('does NOT show Roofing chip before confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Roofing');
  });

  it('does NOT show Commercial chip before confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Commercial');
  });

  it('does NOT show Emergency chip before confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    const { t, resolved } = turn(session, 'ME8 7LR');
    const chips = buildChips(t, resolved, session);
    expect(chips).not.toContain('Emergency');
  });
});

// ─── AFTER YES — address confirmed, next question ─────────────────────────────

describe('ME8 7LR — YES path', () => {
  it('marks address as confirmed after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'yes');
    expect(session.addressConfirmed).toBe(true);
    expect(session.addressNeedsConfirmation).toBe(false);
  });

  it('does NOT ask for the address again after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'yes');
    expect(text).not.toMatch(/what.*address|property address/i);
    expect(text).not.toMatch(/is that correct|is that address correct/i);
  });

  it('asks exactly ONE next useful question after YES', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'yes');
    expect(qCount(text)).toBeLessThanOrEqual(1);
  });
});

// ─── AFTER NO — correction path ───────────────────────────────────────────────

describe('ME8 7LR — NO path', () => {
  it('does NOT advance to scoping questions after NO', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'no');
    expect(text).not.toMatch(/what type of scaffolding|type of work|building type|how many storey/i);
  });

  it('asks for the correct address after NO', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    const { text } = turn(session, 'no');
    expect(text.toLowerCase()).toMatch(/correct.*address|right.*address|address/);
  });

  it('shows confirmation again after corrected address is given', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'no');
    const { text } = turn(session, '25 High Street, Rainham, ME8 7AA');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
  });

  it('shows ONLY Yes/No chips after corrected address', () => {
    const session = createConversation(false, null);
    turn(session, 'Hi, I need some scaffolding for a job in Rainham.');
    turn(session, 'ME8 7LR');
    turn(session, 'no');
    const { t, resolved } = turn(session, '25 High Street, Rainham, ME8 7AA');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });
});

// ─── POSTCODE VARIATIONS ──────────────────────────────────────────────────────

describe('Bare postcode capture — various formats', () => {
  const postcodes = [
    'DA15 8BX',
    'SE18 4LX',
    'BR1 2AA',
    'TN1 1AA',
    'ME8 7LR',
    'DA1 2AB',
    'SE9 1AA',
  ];

  for (const postcode of postcodes) {
    it(`captures ${postcode} as address candidate`, () => {
      const session = createConversation(false, null);
      turn(session, 'I need scaffolding for a loft conversion.');
      turn(session, postcode);
      expect(session.knownAddress).toBeTruthy();
      expect(session.addressNeedsConfirmation).toBe(true);
    });

    it(`shows confirmation (not work-type question) for ${postcode}`, () => {
      const session = createConversation(false, null);
      turn(session, 'I need scaffolding for a loft conversion.');
      const { text } = turn(session, postcode);
      expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
      expect(text).not.toMatch(/what type of scaffolding|type of work/i);
    });

    it(`shows only Yes/No chips for ${postcode}`, () => {
      const session = createConversation(false, null);
      turn(session, 'I need scaffolding for a loft conversion.');
      const { t, resolved } = turn(session, postcode);
      const chips = buildChips(t, resolved, session);
      expect(chips).toEqual(['Yes', 'No']);
    });
  }
});

// ─── FULL ADDRESS STILL WORKS ─────────────────────────────────────────────────

describe('Full address still triggers confirmation gate', () => {
  it('captures a full street address and asks for confirmation', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works in Kent.');
    const { text } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
  });

  it('shows only Yes/No chips for a full address', () => {
    const session = createConversation(false, null);
    turn(session, 'I need scaffolding for roofing works in Kent.');
    const { t, resolved } = turn(session, '25 Halfway Street, Sidcup, DA15 8BX');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });
});

// ─── ADDRESS IN OPENING MESSAGE ───────────────────────────────────────────────

describe('Address supplied in opening message', () => {
  it('captures address from opening message and asks for confirmation', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.');
    expect(text.toLowerCase()).toMatch(/is that correct|is that address correct|is that right/);
  });

  it('does NOT ask for the address again when it was in the opening', () => {
    const session = createConversation(false, null);
    const { text } = turn(session, 'I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.');
    expect(text).not.toMatch(/what.*address|property address/i);
  });

  it('shows only Yes/No chips when address is in the opening message', () => {
    const session = createConversation(false, null);
    const { t, resolved } = turn(session, 'I need scaffolding for a roof repair at 25 High Street, Sidcup, DA14 6EL.');
    const chips = buildChips(t, resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });
});
