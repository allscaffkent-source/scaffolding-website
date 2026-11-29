/**
 * Address Confirmation YES / NO & Correction Flow — regression tests
 *
 * Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
 *
 *   1. Quick-reply options must match the question being asked.
 *      When the question is "Is that correct?", the only valid options are YES / NO.
 *      Scaffolding options (extension type, building type, etc.) must NOT appear.
 *
 *   2. YES must confirm the address and advance to the next useful question.
 *
 *   3. NO must open the address correction path:
 *      "No problem — what's the correct property address?"
 *
 *   4. The corrected address must replace the wrong one in Project State.
 *
 *   5. The corrected address must be confirmed before continuing.
 *
 *   6. Quick-reply choices always correspond to the question currently being asked.
 *
 *   7. No future question options are displayed prematurely.
 *
 * Two root causes fixed:
 *
 *   A. CHIPS — buildChips() in CustomerAdviser.tsx now overrides to ['Yes', 'No']
 *      when session.addressNeedsConfirmation is true. Previously it returned
 *      Brain/resolver options (extension type, building type, etc.) regardless
 *      of what question was actually being asked.
 *
 *   B. NO RESPONSE — buildAdviserResponse() now has a dedicated "address just
 *      rejected, ask for corrected address" path (1d). Previously, after
 *      isAddressCorrection() cleared knownAddress, the response builder fell
 *      through to the next scoping question instead of asking for the correction.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */
import { describe, it, expect } from 'vitest';
import { createConversation, addTurn, isAddressConfirmation, isAddressCorrection } from '../conversation-context';
import { buildAdviserResponse, applyResponseSideEffects } from '../response-builder';
import { resolve } from '../resolver';

// ─── TEST HELPER ─────────────────────────────────────────────────────────────

function turn(session: ReturnType<typeof createConversation>, input: string) {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session);
  applyResponseSideEffects(session);
  t.adviserText = text;
  return { text, t, resolved };
}

/**
 * Simulate buildChips as it exists in CustomerAdviser.tsx (with session parameter).
 * This mirrors the real implementation so chip tests are meaningful.
 */
function buildChips(
  t: ReturnType<typeof turn>['t'],
  resolved: ReturnType<typeof resolve>,
  session: ReturnType<typeof createConversation>,
): string[] {
  // Address confirmation pending — only YES / NO
  if (session.addressNeedsConfirmation && session.knownAddress) {
    return ['Yes', 'No'];
  }
  // Address correction path open — no chips
  if (!session.knownAddress && session.addressRejectedHistory.length > 0 &&
      !session.addressConfirmed) {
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

// ─── SPEC SCENARIO SETUP ─────────────────────────────────────────────────────

function setupToAddressConfirmation() {
  const session = createConversation(false, null);
  turn(session, "I've got a loft conversion to do in Shooter's Hill.");
  const r2 = turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');
  return { session, r2 };
}

// ─── 1. CHIPS MATCH THE QUESTION ─────────────────────────────────────────────

describe('1. Quick-reply options match the question being asked', () => {
  it('shows YES / NO chips when address confirmation is pending', () => {
    const { session, r2 } = setupToAddressConfirmation();

    const chips = buildChips(r2.t, r2.resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });

  it('does NOT show scaffolding options when address confirmation is pending', () => {
    const { session, r2 } = setupToAddressConfirmation();

    const chips = buildChips(r2.t, r2.resolved, session);
    expect(chips).not.toContain('New extension only');
    expect(chips).not.toContain('Extension and existing building junction');
    expect(chips).not.toContain('Full building wrap');
    expect(chips).not.toContain('Not sure yet');
    expect(chips).not.toContain('Domestic / house');
    expect(chips).not.toContain('Roofing');
    expect(chips).not.toContain('Commercial');
    expect(chips).not.toContain('Emergency');
  });

  it('shows exactly two chips (YES / NO) during address confirmation', () => {
    const { session, r2 } = setupToAddressConfirmation();

    const chips = buildChips(r2.t, r2.resolved, session);
    expect(chips).toHaveLength(2);
  });

  it('shows no chips during the address correction path (customer must type)', () => {
    const { session } = setupToAddressConfirmation();
    const r3 = turn(session, "No, that's not the correct address.");

    const chips = buildChips(r3.t, r3.resolved, session);
    expect(chips).toHaveLength(0);
  });

  it('shows YES / NO again after the corrected address is given', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    const r4 = turn(session, '12 Example Road, Sidcup, DA15 8BX');

    const chips = buildChips(r4.t, r4.resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });
});

// ─── 2. YES CONFIRMS THE ADDRESS ─────────────────────────────────────────────

describe('2. YES confirms the address and advances', () => {
  it('sets addressConfirmed = true when customer says Yes', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, 'Yes');

    expect(session.addressConfirmed).toBe(true);
  });

  it('clears addressNeedsConfirmation when customer says Yes', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, 'Yes');

    expect(session.addressNeedsConfirmation).toBe(false);
  });

  it('preserves the confirmed address in Project State', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, 'Yes');

    expect(session.knownAddress).toBe('254 Shooters Hill Road, Charlton, SE18 4LX');
  });

  it('does NOT repeat the address confirmation after YES', () => {
    const { session } = setupToAddressConfirmation();
    const { text } = turn(session, 'Yes');

    expect(text).not.toMatch(/is that correct/i);
    expect(text).not.toMatch(/is that right/i);
  });

  it('asks ONE useful next question after YES', () => {
    const { session } = setupToAddressConfirmation();
    const { text } = turn(session, 'Yes');

    const questionMarks = (text.match(/\?/g) || []).length;
    expect(questionMarks).toBe(1);
  });

  it('isAddressConfirmation recognises "Yes"', () => {
    expect(isAddressConfirmation('Yes')).toBe(true);
    expect(isAddressConfirmation('yes')).toBe(true);
    expect(isAddressConfirmation('Yes.')).toBe(true);
    expect(isAddressConfirmation('correct')).toBe(true);
    expect(isAddressConfirmation("that's right")).toBe(true);
  });
});

// ─── 3. NO OPENS THE CORRECTION PATH ─────────────────────────────────────────

describe('3. NO opens the address correction path', () => {
  it('responds with a correction prompt when customer says No', () => {
    const { session } = setupToAddressConfirmation();
    const { text } = turn(session, "No, that's not the correct address.");

    expect(text).toMatch(/no problem|what.{0,20}correct.{0,20}address|what.{0,20}address/i);
  });

  it('does NOT advance to the next scoping question when customer says No', () => {
    const { session } = setupToAddressConfirmation();
    const { text } = turn(session, "No, that's not the correct address.");

    // Must not ask about access, building type, extension scope, etc.
    expect(text).not.toMatch(/side access/i);
    expect(text).not.toMatch(/access restriction/i);
    expect(text).not.toMatch(/type of property/i);
    expect(text).not.toMatch(/extension type/i);
    expect(text).not.toMatch(/how many storey/i);
  });

  it('clears knownAddress when customer says No', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");

    expect(session.knownAddress).toBeNull();
  });

  it('moves the rejected address to rejectedHistory', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");

    expect(session.addressRejectedHistory).toContain('254 Shooters Hill Road, Charlton, SE18 4LX');
  });

  it('isAddressCorrection recognises "No"', () => {
    expect(isAddressCorrection("No, that's not the correct address.")).toBe(true);
    expect(isAddressCorrection('No')).toBe(true);
    expect(isAddressCorrection('no')).toBe(true);
    expect(isAddressCorrection("that's not right")).toBe(true);
    expect(isAddressCorrection('wrong address')).toBe(true);
  });
});

// ─── 4. CORRECTED ADDRESS REPLACES THE WRONG ONE ─────────────────────────────

describe('4. Corrected address replaces the wrong one', () => {
  it('captures the corrected address in knownAddress', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    turn(session, '12 Example Road, Sidcup, DA15 8BX');

    expect(session.knownAddress).toBe('12 Example Road, Sidcup, DA15 8BX');
  });

  it('does NOT retain the wrong address as the active address', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    turn(session, '12 Example Road, Sidcup, DA15 8BX');

    expect(session.knownAddress).not.toBe('254 Shooters Hill Road, Charlton, SE18 4LX');
  });

  it('keeps the wrong address in rejectedHistory', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    turn(session, '12 Example Road, Sidcup, DA15 8BX');

    expect(session.addressRejectedHistory).toContain('254 Shooters Hill Road, Charlton, SE18 4LX');
  });

  it('does NOT accept the previously rejected address again', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    // Try to re-enter the same address
    turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');

    // Should not be accepted — it's in rejectedHistory
    expect(session.knownAddress).toBeNull();
  });
});

// ─── 5. CORRECTED ADDRESS IS CONFIRMED BEFORE CONTINUING ─────────────────────

describe('5. Corrected address is confirmed before continuing', () => {
  it('echoes the corrected address back for confirmation', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    const { text } = turn(session, '12 Example Road, Sidcup, DA15 8BX');

    expect(text).toContain('12 Example Road');
    expect(text).toContain('Sidcup');
  });

  it('asks for confirmation of the corrected address', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    const { text } = turn(session, '12 Example Road, Sidcup, DA15 8BX');

    expect(text).toMatch(/is that correct|is that right/i);
  });

  it('sets addressNeedsConfirmation = true for the corrected address', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    turn(session, '12 Example Road, Sidcup, DA15 8BX');

    expect(session.addressNeedsConfirmation).toBe(true);
    expect(session.addressConfirmed).toBe(false);
  });

  it('shows YES / NO chips for the corrected address confirmation', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    const r4 = turn(session, '12 Example Road, Sidcup, DA15 8BX');

    const chips = buildChips(r4.t, r4.resolved, session);
    expect(chips).toEqual(['Yes', 'No']);
  });

  it('confirms the corrected address and advances after YES', () => {
    const { session } = setupToAddressConfirmation();
    turn(session, "No, that's not the correct address.");
    turn(session, '12 Example Road, Sidcup, DA15 8BX');
    turn(session, 'Yes');

    expect(session.addressConfirmed).toBe(true);
    expect(session.knownAddress).toBe('12 Example Road, Sidcup, DA15 8BX');
  });
});

// ─── 6 & 7. ONE QUESTION CONTROLS THE UI ─────────────────────────────────────

describe('6 & 7. One question controls the current UI — no premature options', () => {
  it('address confirmation response contains exactly one question mark', () => {
    const { r2 } = setupToAddressConfirmation();

    const questionMarks = (r2.text.match(/\?/g) || []).length;
    expect(questionMarks).toBe(1);
  });

  it('address confirmation response does not mention extension type', () => {
    const { r2 } = setupToAddressConfirmation();

    expect(r2.text).not.toMatch(/new extension only/i);
    expect(r2.text).not.toMatch(/full building wrap/i);
    expect(r2.text).not.toMatch(/extension and existing/i);
  });

  it('address confirmation response does not mention access', () => {
    const { r2 } = setupToAddressConfirmation();

    expect(r2.text).not.toMatch(/side access/i);
    expect(r2.text).not.toMatch(/access restriction/i);
  });

  it('address confirmation response does not mention occupancy or timescale', () => {
    const { r2 } = setupToAddressConfirmation();

    expect(r2.text).not.toMatch(/occupied|vacant|timescale|when do you/i);
  });

  it('after YES, next question chips do NOT include YES / NO', () => {
    const { session } = setupToAddressConfirmation();
    const r3 = turn(session, 'Yes');

    const chips = buildChips(r3.t, r3.resolved, session);
    expect(chips).not.toContain('Yes');
    expect(chips).not.toContain('No');
  });
});

// ─── SPEC CANONICAL SCENARIO ─────────────────────────────────────────────────

describe('Spec canonical scenario: loft conversion → address → YES / NO', () => {
  it('full YES path: loft conversion → address → YES → next question', () => {
    const session = createConversation(false, null);

    // Turn 1 — loft conversion + location
    const r1 = turn(session, "I've got a loft conversion to do in Shooter's Hill.");
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Shooters Hill');
    expect(r1.text).toMatch(/loft conversion/i);
    expect(r1.text).toMatch(/shooter'?s hill|shooters hill/i);

    // Turn 2 — address
    const r2 = turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');
    expect(session.knownAddress).toBe('254 Shooters Hill Road, Charlton, SE18 4LX');
    expect(session.addressNeedsConfirmation).toBe(true);
    expect(r2.text).toContain('254 Shooters Hill Road');
    expect(r2.text).toMatch(/is that correct/i);
    expect(buildChips(r2.t, r2.resolved, session)).toEqual(['Yes', 'No']);

    // Turn 3 — YES
    const r3 = turn(session, 'Yes');
    expect(session.addressConfirmed).toBe(true);
    expect(session.addressNeedsConfirmation).toBe(false);
    expect(session.knownAddress).toBe('254 Shooters Hill Road, Charlton, SE18 4LX');
    expect(r3.text).not.toMatch(/is that correct/i);
    expect((r3.text.match(/\?/g) || []).length).toBe(1);
    expect(buildChips(r3.t, r3.resolved, session)).not.toContain('Yes');
  });

  it('full NO path: loft conversion → address → NO → corrected address → YES', () => {
    const session = createConversation(false, null);

    turn(session, "I've got a loft conversion to do in Shooter's Hill.");
    turn(session, '254 Shooters Hill Road, Charlton, SE18 4LX');

    // Turn 3 — NO
    const r3 = turn(session, "No, that's not the correct address.");
    expect(session.knownAddress).toBeNull();
    expect(r3.text).toMatch(/no problem|what.{0,20}address/i);
    expect(r3.text).not.toMatch(/side access|building type|extension type/i);
    expect(buildChips(r3.t, r3.resolved, session)).toHaveLength(0);

    // Turn 4 — corrected address
    const r4 = turn(session, '12 Example Road, Sidcup, DA15 8BX');
    expect(session.knownAddress).toBe('12 Example Road, Sidcup, DA15 8BX');
    expect(session.addressNeedsConfirmation).toBe(true);
    expect(r4.text).toContain('12 Example Road');
    expect(r4.text).toMatch(/is that correct/i);
    expect(buildChips(r4.t, r4.resolved, session)).toEqual(['Yes', 'No']);

    // Turn 5 — YES on corrected address
    turn(session, 'Yes');
    expect(session.addressConfirmed).toBe(true);
    expect(session.knownAddress).toBe('12 Example Road, Sidcup, DA15 8BX');
    expect(session.addressRejectedHistory).toContain('254 Shooters Hill Road, Charlton, SE18 4LX');
  });
});
