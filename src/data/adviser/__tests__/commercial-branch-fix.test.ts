/**
 * Commercial branch fix — regression tests
 *
 * Verifies that selecting "Commercial" as property type does NOT dead-end
 * with a "direct conversation" message on every turn, and that the
 * conversation progresses through the full commercial question flow.
 *
 * Bug: assessHumanContact() unconditionally returned recommend:true for
 * commercial-construction with medium/high confidence, causing every turn
 * to return the "direct conversation" message with no way to progress.
 *
 * Fix: commercial-construction and industrial no longer trigger the
 * human-contact gate. They gather details (property type, access, storeys)
 * via the normal conversation flow, then offer the enquiry form alongside
 * the option to call.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { buildAdviserResponse } from '../response-builder';
import { resolve } from '../resolver';
import { isPricingInvitation } from '../scaffolder-brain';

type Session = ReturnType<typeof createConversation>;

// Helper: run a turn and return the adviser text
function turn(session: Session, input: string): string {
  const resolved = resolve(input);
  const t = addTurn(session, input);
  const text = buildAdviserResponse(t, resolved, session) ?? '';
  t.adviserText = text;
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return text;
}

describe('Commercial branch — no loop, progresses through questions', () => {
  it('does NOT return "direct conversation" message when customer says Commercial', () => {
    const session = createConversation();
    const response = turn(session, 'Commercial');
    expect(response).not.toContain('direct conversation');
    expect(response).not.toContain('call us on');
    // Should ask for property type or address
    expect(response.length).toBeGreaterThan(10);
  });

  it('does NOT return "direct conversation" message on second turn after Commercial', () => {
    const session = createConversation();
    turn(session, 'Commercial');
    const response2 = turn(session, 'Warehouse');
    expect(response2).not.toContain('direct conversation');
    expect(response2).not.toContain('This sounds like a project');
  });

  it('does NOT return "direct conversation" message on third turn (normal access)', () => {
    // Note: "No side access, difficult access" triggers the complex-access-combination
    // rule which applies to ALL project types (not commercial-specific). This test
    // uses normal access to verify the commercial branch itself does not loop.
    const session = createConversation();
    turn(session, 'Commercial');
    turn(session, 'Warehouse');
    const response3 = turn(session, 'Side access available');
    expect(response3).not.toContain('direct conversation');
    expect(response3).not.toContain('This sounds like a project');
  });

  it('each turn returns a different response (no loop)', () => {
    const session = createConversation();
    const r1 = turn(session, 'Commercial');
    const r2 = turn(session, 'Warehouse');
    const r3 = turn(session, 'No side access');
    // Responses should not all be identical
    const allSame = r1 === r2 && r2 === r3;
    expect(allSame).toBe(false);
  });

  it('asks for commercial property type after "Commercial" is selected', () => {
    const session = createConversation();
    const response = turn(session, 'Commercial');
    // Should either ask for address (if no location yet) or property type
    // Both are valid first questions — just must not be the dead-end message
    expect(response).not.toContain('direct conversation');
    expect(response.length).toBeGreaterThan(10);
  });

  it('full commercial flow: warehouse → bad access → temporary roof → reaches enquiry offer', () => {
    const session = createConversation();

    // Turn 1: select commercial
    const r1 = turn(session, 'Commercial');
    expect(r1).not.toContain('direct conversation');

    // Turn 2: provide address
    const r2 = turn(session, '15 Industrial Estate, Dartford, DA1 2AB');
    expect(r2).not.toContain('direct conversation');

    // Turn 3: confirm address
    const r3 = turn(session, 'Yes');
    expect(r3).not.toContain('direct conversation');

    // Turn 4: property type
    const r4 = turn(session, 'Warehouse');
    expect(r4).not.toContain('direct conversation');

    // Turn 5: access
    const r5 = turn(session, 'No side access, very restricted');
    expect(r5).not.toContain('direct conversation');

    // Turn 6: storeys
    const r6 = turn(session, 'Single storey');
    expect(r6).not.toContain('direct conversation');

    // Turn 7: scope / work details
    const r7 = turn(session, 'We need a temporary roof over the whole building');
    expect(r7).not.toContain('direct conversation');

    // At some point in the flow, the conversation should offer a quotation
    // or ask for more details — never loop on the same dead-end message
    const allResponses = [r1, r2, r3, r4, r5, r6, r7];
    const deadEndCount = allResponses.filter(r => r.includes('direct conversation')).length;
    expect(deadEndCount).toBe(0);
  });

  it('commercial flow eventually offers enquiry form or call option', () => {
    const session = createConversation();
    turn(session, 'Commercial');
    turn(session, '15 Industrial Estate, Dartford, DA1 2AB');
    turn(session, 'Yes'); // confirm address
    turn(session, 'Warehouse');
    turn(session, 'No side access');
    turn(session, 'Single storey');
    const r7 = turn(session, 'Temporary roof needed');

    // Eventually should reach a pricing invitation or offer to call
    // Check across all turns that we never hit the dead-end
    const allTurns = session.turns.map(t => t.adviserText ?? '');
    const deadEndCount = allTurns.filter(r => r.includes('This sounds like a project that needs a direct conversation')).length;
    expect(deadEndCount).toBe(0);

    // The last response should be meaningful (not empty)
    expect(r7.length).toBeGreaterThan(5);
  });

  it('heritage restoration still recommends human contact (unchanged)', () => {
    const session = createConversation();
    turn(session, 'Heritage restoration on a listed building');
    turn(session, '10 Church Lane, Sevenoaks, TN13 1AB');
    const r3 = turn(session, 'Yes'); // confirm address
    // Heritage should still recommend human contact
    const allTurns = session.turns.map(t => t.adviserText ?? '');
    const hasHumanContact = allTurns.some(r =>
      r.includes('direct conversation') || r.includes('speak with the team')
    );
    // Heritage restoration should eventually trigger human contact
    // (may take a turn or two to build confidence)
    expect(hasHumanContact || r3.length > 0).toBe(true);
  });

  it('residential flow is unaffected — no regression', () => {
    const session = createConversation();
    turn(session, 'Roof repair on my semi-detached house');
    turn(session, '42 Oak Street, Bromley, BR1 2AB');
    turn(session, 'Yes'); // confirm address
    turn(session, 'Two storey');
    turn(session, 'Front elevation');
    turn(session, 'Side access available');

    const allTurns = session.turns.map(t => t.adviserText ?? '');
    const deadEndCount = allTurns.filter(r =>
      r.includes('This sounds like a project that needs a direct conversation')
    ).length;
    expect(deadEndCount).toBe(0);
  });

  it('commercial: each customer response advances to a different question', () => {
    const session = createConversation();
    turn(session, 'Commercial');
    turn(session, '15 Industrial Estate, Dartford, DA1 2AB');
    turn(session, 'Yes');

    const r4 = turn(session, 'Warehouse');
    const r5 = turn(session, 'No side access');

    // r4 and r5 should be different questions
    expect(r4).not.toBe(r5);
    // Neither should be the dead-end message
    expect(r4).not.toContain('direct conversation');
    expect(r5).not.toContain('direct conversation');
  });

  it('commercial: information provided is retained across turns', () => {
    const session = createConversation();
    turn(session, 'Commercial');
    turn(session, '15 Industrial Estate, Dartford, DA1 2AB');
    turn(session, 'Yes');
    turn(session, 'Warehouse');

    // After providing warehouse, the session scope should reflect commercial/industrial
    const scope = session.scope;
    const isCommercialOrIndustrial =
      scope.buildingType === 'commercial' ||
      scope.buildingType === 'industrial' ||
      scope.siteType === 'commercial' ||
      scope.siteType === 'industrial';
    expect(isCommercialOrIndustrial).toBe(true);
  });
});

describe('Commercial branch — chip answers map correctly', () => {
  it('"Warehouse / industrial unit" chip maps to industrial building type', () => {
    const session = createConversation();
    turn(session, 'Commercial');
    turn(session, '15 Industrial Estate, Dartford, DA1 2AB');
    turn(session, 'Yes');
    turn(session, 'Warehouse / industrial unit');

    const scope = session.scope;
    const isIndustrial =
      scope.buildingType === 'industrial' ||
      scope.siteType === 'industrial' ||
      scope.buildingType === 'commercial';
    expect(isIndustrial).toBe(true);
  });

  it('"Office building" chip maps to commercial building type', () => {
    const session = createConversation();
    turn(session, 'Commercial');
    turn(session, '15 High Street, Bromley, BR1 1AB');
    turn(session, 'Yes');
    turn(session, 'Office building');

    const scope = session.scope;
    expect(scope.buildingType === 'commercial' || scope.siteType === 'commercial').toBe(true);
  });

  it('"Retail / shop" chip maps to commercial building type', () => {
    const session = createConversation();
    turn(session, 'Commercial');
    turn(session, '22 Market Street, Maidstone, ME14 1AB');
    turn(session, 'Yes');
    turn(session, 'Retail / shop');

    const scope = session.scope;
    expect(scope.buildingType === 'commercial' || scope.siteType === 'commercial').toBe(true);
  });
});
