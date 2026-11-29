/**
 * Defect diagnosis tests — reproduce the live failures described in the spec.
 * These tests must FAIL before the fix and PASS after.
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
  return { text, t };
}

// ─── DEFECT A: Repeated storeys question ─────────────────────────────────────

describe('DEFECT A — storeys answer must not be re-asked', () => {
  it('does not ask storeys again after customer said "two storey"', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a loft conversion');
    turn(s, '25 High Street, Sidcup');
    turn(s, 'yes'); // confirm address
    const r3 = turn(s, 'two storey');

    // Storeys is now known — should NOT ask about storeys again
    expect(s.scope.storeys).toBe('two');
    expect(r3.text).not.toMatch(/how many storey|number of storey|storey.*property/i);

    // Next question should be about something else (building type, elevations, etc.)
    const r4 = turn(s, 'good access');
    expect(r4.text).not.toMatch(/how many storey|number of storey|storey.*property/i);
  });

  it('does not ask storeys again after customer said "it\'s a two-storey house"', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for roofing works');
    turn(s, '10 Station Road, Dartford');
    turn(s, 'yes');
    const r3 = turn(s, "it's a two-storey semi-detached house");

    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('semi-detached');

    // Neither storeys nor building-type should be asked again
    const r4 = turn(s, 'front elevation');
    expect(r4.text).not.toMatch(/how many storey|storey.*property/i);
    expect(r4.text).not.toMatch(/detached|semi-detached|terraced.*house/i);
  });
});

// ─── DEFECT A: Repeated access question ──────────────────────────────────────

describe('DEFECT A — access answer must not be re-asked', () => {
  it('does not ask access again after customer said "good access"', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a roof repair');
    turn(s, '5 Oak Avenue, Bromley');
    turn(s, 'yes');
    turn(s, 'two storey semi-detached');
    turn(s, 'front elevation');
    const r5 = turn(s, 'good access');

    expect(s.scope.accessRoutes).toContain('side-access');
    expect(r5.text).not.toMatch(/side access|access restriction|access to the property/i);

    // Next turn should not ask access again
    const r6 = turn(s, 'pitched tiled roof');
    expect(r6.text).not.toMatch(/side access|access restriction|access to the property/i);
  });

  it('does not ask access again after customer said "restricted access"', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a chimney repair');
    turn(s, '22 Church Lane, Bexley');
    turn(s, 'yes');
    turn(s, 'three storey terrace');
    turn(s, 'rear elevation');
    const r5 = turn(s, 'restricted access');

    expect(s.scope.accessRoutes).toContain('restricted');

    const r6 = turn(s, 'pitched roof');
    expect(r6.text).not.toMatch(/side access|access restriction|access to the property/i);
  });
});

// ─── DEFECT C: Over-inference ─────────────────────────────────────────────────

describe('DEFECT C — must not over-infer facts', () => {
  it('does not infer end-of-terrace from "two storey"', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a loft conversion');
    turn(s, '25 High Street, Sidcup');
    turn(s, 'yes');
    turn(s, 'two storey');

    // Only storeys should be set — building type must remain unknown
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('unknown');
  });

  it('does not infer conservatory from "rear extension"', () => {
    const s = createConversation(false, null);
    turn(s, "I'm having an extension done across the rear");
    turn(s, '8 Maple Road, Sidcup');
    turn(s, 'yes');

    expect(s.scope.features).not.toContain('conservatory');
  });
});

// ─── DEFECT H: Question stacking ─────────────────────────────────────────────

describe('DEFECT H — must never produce two questions in one response', () => {
  it('produces at most one question mark per response', () => {
    const s = createConversation(false, null);
    const responses: string[] = [];

    responses.push(turn(s, 'I need scaffolding for a loft conversion in Shooter\'s Hill').text);
    responses.push(turn(s, '15 Shooter\'s Hill Road').text);
    responses.push(turn(s, 'yes').text);
    responses.push(turn(s, 'two storey semi-detached').text);
    responses.push(turn(s, 'front and rear').text);
    responses.push(turn(s, 'good side access').text);

    for (const resp of responses) {
      const questionMarks = (resp.match(/\?/g) ?? []).length;
      expect(questionMarks, `Response had ${questionMarks} question marks: "${resp}"`).toBeLessThanOrEqual(1);
    }
  });
});

// ─── DEFECT I: Recognises when enough info is known ──────────────────────────

describe('DEFECT I — must recognise when enough information is known', () => {
  it('moves toward contact/quotation after all key facts are supplied', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a loft conversion with rear dormer');
    turn(s, '25 Halfway Street, Sidcup, DA15 8BX');
    turn(s, 'yes');
    turn(s, 'two storey semi-detached');
    turn(s, 'front and rear');
    turn(s, 'good side access');
    const r6 = turn(s, 'pitched tiled roof');

    // After all key facts: should NOT ask about storeys, building type, elevations, or access again
    expect(r6.text).not.toMatch(/how many storey/i);
    expect(r6.text).not.toMatch(/is it a house.*detached.*semi.*terraced/i);
    expect(r6.text).not.toMatch(/which side.*scaffolding|front.*rear.*both/i);
    expect(r6.text).not.toMatch(/side access.*property|access restriction/i);

    // Should be moving toward dimensions, specific info, or quotation
    const isMovingForward = (
      /dimension|measurement|width|height|anything.*specific|anything.*else|quotation|contact you|someone from our team/i.test(r6.text)
    );
    expect(isMovingForward, `Expected forward-moving response, got: "${r6.text}"`).toBe(true);
  });
});

// ─── DEFECT J: Quotation language ────────────────────────────────────────────

describe('DEFECT J — quotation language must be correct', () => {
  it('uses "contact you about a quotation" not "put this forward for a price"', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a roof repair');
    turn(s, '5 Oak Avenue, Bromley');
    turn(s, 'yes');
    turn(s, 'two storey semi-detached');
    turn(s, 'front elevation');
    turn(s, 'good access');
    turn(s, 'pitched tiled roof');
    const r7 = turn(s, 'no specific requirements');

    // Must NOT use "put this forward for a price" — that's the wrong framing
    expect(r7.text).not.toMatch(/put this forward for a price/i);
  });
});

// ─── DEFECT K: Human-contact must not fire on access change ──────────────────

describe('DEFECT K — human-contact must not fire on access correction', () => {
  it('does not escalate to human contact when access changes from good to restricted', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a roof repair');
    turn(s, '5 Oak Avenue, Bromley');
    turn(s, 'yes');
    turn(s, 'two storey semi-detached');
    turn(s, 'front elevation');
    turn(s, 'good access');
    const r6 = turn(s, 'actually the access is restricted');

    expect(r6.text).not.toMatch(/direct conversation|call us|WhatsApp|phone/i);
    expect(r6.text).not.toMatch(/recommend speaking with the team/i);
  });
});

// ─── DEFECT L: Repeated-question loop ────────────────────────────────────────

describe('DEFECT L — must not trap customer in repeated-question loop', () => {
  it('does not ask the same access question three times in a row', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a roof repair');
    turn(s, '5 Oak Avenue, Bromley');
    turn(s, 'yes');
    turn(s, 'two storey semi-detached');
    turn(s, 'front elevation');

    const r5 = turn(s, 'good access');
    const r6 = turn(s, 'pitched roof');
    const r7 = turn(s, 'tiled');

    const accessPattern = /side access.*property|access restriction|access to the property/i;
    const accessCount = [r5.text, r6.text, r7.text].filter(t => accessPattern.test(t)).length;
    expect(accessCount, 'Access question asked more than once after it was answered').toBeLessThanOrEqual(0);
  });
});
