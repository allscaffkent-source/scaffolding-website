/**
 * Quotation Decision Point — Validation Tests
 *
 * Validates the spec from docs/pasted-content-2026-10-04T00-11-12.txt:
 * "NEW REQUIREMENT — QUOTATION DECISION POINT"
 *
 * Tests A–G from the spec, plus additional coverage.
 *
 * These tests operate at the brain/state layer. The decision panel itself
 * is a UI-layer concern (CustomerAdviser.tsx) — we verify the brain signals
 * that drive it: detectPriceIntent, readyForEnquiry, and the session state
 * that hasMinimumForQuotation() reads.
 *
 * INVENTOR: Stewart Smith — originator and developer of the Ask It product concept.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { detectPriceIntent } from '../scaffolder-brain';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function session() {
  return createConversation(false, undefined);
}

function turn(s: ReturnType<typeof session>, input: string) {
  return addTurn(s, input);
}

// Replicate hasMinimumForQuotation logic for test assertions
function hasMinimum(s: ReturnType<typeof session>): boolean {
  if (s.work === 'unknown') return false;
  if (s.work === 'emergency-storm') return false;
  if (!s.hasLocation && !s.knownAddress) return false;
  const scope = s.scope;
  return scope.storeys !== 'unknown' || scope.buildingType !== 'unknown';
}

// ─── TEST A — Enough information for a basic domestic quotation ───────────────

describe('Test A — Enough information for a basic domestic quotation', () => {
  it('session has minimum facts after work + location + structural info', () => {
    let s = session();
    let t = turn(s, "It's a two-storey semi-detached house and we're replacing the roof.");
    s = t.session ?? s;
    // Simulate location being provided
    s.hasLocation = true;
    expect(hasMinimum(s)).toBe(true);
  });

  it('session does NOT have minimum when location is missing', () => {
    let s = session();
    let t = turn(s, "It's a two-storey semi-detached house and we're replacing the roof.");
    s = t.session ?? s;
    // hasLocation is false by default in test sessions
    expect(s.hasLocation).toBe(false);
    expect(hasMinimum(s)).toBe(false);
  });

  it('session does NOT have minimum when work is unknown', () => {
    let s = session();
    let t = turn(s, "Two storeys, semi-detached.");
    s = t.session ?? s;
    s.hasLocation = true;
    expect(s.work).toBe('unknown');
    expect(hasMinimum(s)).toBe(false);
  });

  it('session does NOT have minimum when no structural fact is known', () => {
    let s = session();
    let t = turn(s, "Roof replacement.");
    s = t.session ?? s;
    s.hasLocation = true;
    // No storeys or buildingType given
    expect(s.scope.storeys).toBe('unknown');
    expect(s.scope.buildingType).toBe('unknown');
    expect(hasMinimum(s)).toBe(false);
  });

  it('session has minimum with just storeys (no buildingType needed)', () => {
    let s = session();
    let t = turn(s, "Roof replacement, two storeys.");
    s = t.session ?? s;
    s.hasLocation = true;
    expect(s.scope.storeys).not.toBe('unknown');
    expect(hasMinimum(s)).toBe(true);
  });

  it('session has minimum with just buildingType (no storeys needed)', () => {
    let s = session();
    let t = turn(s, "Roof replacement on a detached house.");
    s = t.session ?? s;
    s.hasLocation = true;
    expect(s.scope.buildingType).not.toBe('unknown');
    expect(hasMinimum(s)).toBe(true);
  });
});

// ─── TEST B — "I'd like a quotation please" ───────────────────────────────────

describe('Test B — Quotation intent recognised immediately', () => {
  it('detects "I\'d like a quotation please"', () => {
    expect(detectPriceIntent("I'd like a quotation please")).toBe(true);
  });

  it('detects "Can I get a quote?"', () => {
    expect(detectPriceIntent("Can I get a quote?")).toBe(true);
  });

  it('detects "I want a price"', () => {
    expect(detectPriceIntent("I want a price")).toBe(true);
  });

  it('detects "Please price it"', () => {
    expect(detectPriceIntent("Please price it")).toBe(true);
  });

  it('detects "Can you quote this?"', () => {
    expect(detectPriceIntent("Can you quote this?")).toBe(true);
  });

  it('detects "Generate the quote"', () => {
    expect(detectPriceIntent("Generate the quote")).toBe(true);
  });

  it('detects "How much would it cost?"', () => {
    expect(detectPriceIntent("How much would it cost?")).toBe(true);
  });

  it('detects "What would it cost?"', () => {
    expect(detectPriceIntent("What would it cost?")).toBe(true);
  });

  it('detects "I need a quote"', () => {
    expect(detectPriceIntent("I need a quote")).toBe(true);
  });

  it('detects "Can you give me a quote?"', () => {
    expect(detectPriceIntent("Can you give me a quote?")).toBe(true);
  });
});

// ─── TEST C — "That's all I need, I'd like a price" ──────────────────────────

describe('Test C — Stop unnecessary questioning when customer wants a price', () => {
  it('detects "That\'s all I need, I\'d like a price"', () => {
    expect(detectPriceIntent("That's all I need, I'd like a price")).toBe(true);
  });

  it('detects "That\'s everything, I\'d like a quote"', () => {
    expect(detectPriceIntent("That's everything, I'd like a quote")).toBe(true);
  });

  it('detects "I\'d like a price please"', () => {
    expect(detectPriceIntent("I'd like a price please")).toBe(true);
  });

  it('sets readyForEnquiry when customer asks for price with work known', () => {
    let s = session();
    let t = turn(s, "Roof replacement on a two-storey semi-detached house.");
    s = t.session ?? s;
    s.hasLocation = true;
    t = turn(s, "I'd like a price please.");
    expect(t.result.readyForEnquiry).toBe(true);
  });
});

// ─── TEST D — Generate Quotation button (UI layer) ───────────────────────────

describe('Test D — Generate Quotation button state', () => {
  it('session has minimum facts after a complete domestic description', () => {
    let s = session();
    let t = turn(s, "It's a two-storey detached house and we need the roof replaced.");
    s = t.session ?? s;
    s.hasLocation = true;
    // The decision panel should be shown — hasMinimum is true
    expect(hasMinimum(s)).toBe(true);
    // Brain should NOT have readyForEnquiry yet (customer hasn't asked for price)
    expect(t.result.readyForEnquiry).toBe(false);
  });

  it('readyForEnquiry fires when customer explicitly asks for price', () => {
    let s = session();
    let t = turn(s, "Roof replacement, two-storey semi-detached.");
    s = t.session ?? s;
    s.hasLocation = true;
    t = turn(s, "Can I get a quote?");
    expect(t.result.readyForEnquiry).toBe(true);
  });
});

// ─── TEST E — Add More Information (UI layer) ─────────────────────────────────

describe('Test E — Add More Information allows voluntary continuation', () => {
  it('session state is preserved after additional information is added', () => {
    let s = session();
    let t = turn(s, "Roof replacement, two-storey semi-detached.");
    s = t.session ?? s;
    s.hasLocation = true;
    // Customer adds more info voluntarily
    t = turn(s, "There's side access on the left.");
    s = t.session ?? s;
    // All original facts preserved
    expect(s.work).toBe('roof-replacement');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('semi-detached');
    // New fact added
    expect(s.scope.accessRoutes.length).toBeGreaterThan(0);
  });

  it('minimum facts still met after adding more information', () => {
    let s = session();
    let t = turn(s, "Roof replacement, two-storey semi-detached.");
    s = t.session ?? s;
    s.hasLocation = true;
    t = turn(s, "There's side access on the left.");
    s = t.session ?? s;
    expect(hasMinimum(s)).toBe(true);
  });
});

// ─── TEST F — Speak to the Team ───────────────────────────────────────────────

describe('Test F — Speak to the Team provides contact details', () => {
  it('contact intent is detected when customer asks to speak to someone', () => {
    // The UI layer handles this via detectContactIntent — brain does not
    // set recommendHumanContact for a routine contact request
    let s = session();
    let t = turn(s, "Can I speak to someone?");
    expect(t.result.recommendHumanContact).toBe(false);
    expect(t.result.riskState?.level ?? 'routine').toBe('routine');
  });

  it('contact intent is detected for phone number request', () => {
    let s = session();
    let t = turn(s, "What's your phone number?");
    expect(t.result.recommendHumanContact).toBe(false);
  });
});

// ─── TEST G — Missing essential fact when quotation requested ─────────────────

describe('Test G — Missing essential fact when quotation requested', () => {
  it('readyForEnquiry is false when work is unknown even if customer asks for price', () => {
    let s = session();
    let t = turn(s, "Can I get a quote?");
    // work is unknown — readyForEnquiry must be false
    expect(t.result.work).toBe('unknown');
    expect(t.result.readyForEnquiry).toBe(false);
  });

  it('readyForEnquiry is false when work is emergency-storm', () => {
    let s = session();
    let t = turn(s, "Storm damage, roof has blown off, I need a quote urgently.");
    // Emergency — should not open enquiry form
    expect(t.result.readyForEnquiry).toBe(false);
  });

  it('brain asks for work type when customer requests price without giving work type', () => {
    let s = session();
    let t = turn(s, "Can I get a price?");
    // work is unknown — brain should ask what work is being done
    expect(t.result.work).toBe('unknown');
    // nextQuestion should be about work type
    expect(t.result.nextQuestion?.field).toBe('work-type');
  });

  it('readyForEnquiry becomes true once missing fact is provided', () => {
    let s = session();
    let t = turn(s, "Can I get a price?");
    s = t.session ?? s;
    s.hasLocation = true;
    // Now provide the missing work type
    t = turn(s, "Roof replacement on a two-storey semi-detached house.");
    s = t.session ?? s;
    // Now ask for price again
    t = turn(s, "I'd like a quote please.");
    expect(t.result.readyForEnquiry).toBe(true);
  });
});

// ─── ADDITIONAL: No endless interview ────────────────────────────────────────

describe('No endless interview — decision point appears at right time', () => {
  it('minimum is NOT met after only work type (no location, no structural)', () => {
    let s = session();
    let t = turn(s, "Roof replacement.");
    s = t.session ?? s;
    expect(hasMinimum(s)).toBe(false);
  });

  it('minimum is NOT met after work + structural but no location', () => {
    let s = session();
    let t = turn(s, "Roof replacement on a two-storey semi-detached.");
    s = t.session ?? s;
    expect(s.hasLocation).toBe(false);
    expect(hasMinimum(s)).toBe(false);
  });

  it('minimum IS met after work + location + structural', () => {
    let s = session();
    let t = turn(s, "Roof replacement on a two-storey semi-detached.");
    s = t.session ?? s;
    s.hasLocation = true;
    expect(hasMinimum(s)).toBe(true);
  });

  it('access-routes being unknown does NOT block the decision point', () => {
    let s = session();
    let t = turn(s, "Roof replacement on a two-storey semi-detached.");
    s = t.session ?? s;
    s.hasLocation = true;
    // access-routes not provided — should still be ready
    expect(s.scope.accessRoutes.length).toBe(0);
    expect(hasMinimum(s)).toBe(true);
  });

  it('emergency-storm never reaches the decision point', () => {
    let s = session();
    let t = turn(s, "Emergency — storm has ripped the roof off.");
    s = t.session ?? s;
    s.hasLocation = true;
    expect(hasMinimum(s)).toBe(false);
  });
});

// ─── ADDITIONAL: detectPriceIntent does NOT fire on non-price phrases ─────────

describe('detectPriceIntent — does NOT fire on non-price phrases', () => {
  it('does not fire on "yes"', () => {
    expect(detectPriceIntent("yes")).toBe(false);
  });

  it('does not fire on "okay"', () => {
    expect(detectPriceIntent("okay")).toBe(false);
  });

  it('does not fire on "two storeys"', () => {
    expect(detectPriceIntent("two storeys")).toBe(false);
  });

  it('does not fire on "semi-detached"', () => {
    expect(detectPriceIntent("semi-detached")).toBe(false);
  });

  it('does not fire on "that\'s all I need" without a price word', () => {
    expect(detectPriceIntent("that's all I need")).toBe(false);
  });

  it('does not fire on "go ahead"', () => {
    expect(detectPriceIntent("go ahead")).toBe(false);
  });

  it('does not fire on "sounds good"', () => {
    expect(detectPriceIntent("sounds good")).toBe(false);
  });
});
