/**
 * human-contact-once.test.ts
 *
 * Verifies that the "direct conversation with our team" human-contact message
 * appears in exactly ONE reply across a multi-turn commercial conversation that
 * triggers the recommendHumanContact flag, and that the conversation continues
 * normally afterwards — allowing the visitor to reach readyForEnquiry.
 *
 * Scenario: Commercial → warehouse → no side access + restricted access →
 *           temporary roof → 3 storeys → "can I get a quote?"
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { buildAdviserResponse } from '../response-builder';
import { resolve } from '../resolver';
import { isPricingInvitation } from '../scaffolder-brain';

// ─── helpers ─────────────────────────────────────────────────────────────────

type Session = ReturnType<typeof createConversation>;

function runTurn(session: Session, input: string): string {
  const resolved = resolve(input);
  const turn = addTurn(session, input);
  const text = buildAdviserResponse(turn, resolved, session);
  turn.adviserText = text;
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return text;
}

// ─── tests ───────────────────────────────────────────────────────────────────

describe('human-contact-once', () => {
  it('shows the direct-conversation message exactly once', () => {
    const session = createConversation(false, null);

    const r1 = runTurn(session, 'Commercial');
    const r2 = runTurn(session, 'warehouse');
    const r3 = runTurn(session, 'no side access and restricted access');
    const r4 = runTurn(session, 'temporary roof');
    const r5 = runTurn(session, '3 storeys');
    const r6 = runTurn(session, 'can I get a quote?');

    const replies = [r1, r2, r3, r4, r5, r6];

    // Count how many replies contain the human-contact phrase
    const humanContactPhrase = 'direct conversation with our team';
    const humanContactCount = replies.filter(r => r.includes(humanContactPhrase)).length;

    expect(humanContactCount).toBe(1);
  });

  it('no two consecutive replies are identical', () => {
    const session = createConversation(false, null);

    const replies = [
      runTurn(session, 'Commercial'),
      runTurn(session, 'warehouse'),
      runTurn(session, 'no side access and restricted access'),
      runTurn(session, 'temporary roof'),
      runTurn(session, '3 storeys'),
      runTurn(session, 'can I get a quote?'),
    ];

    for (let i = 1; i < replies.length; i++) {
      expect(replies[i]).not.toBe(replies[i - 1]);
    }
  });

  it('readyForEnquiry is true after the visitor asks for a quote', () => {
    const session = createConversation(false, null);

    runTurn(session, 'Commercial');
    runTurn(session, 'warehouse');
    runTurn(session, 'no side access and restricted access');
    runTurn(session, 'temporary roof');
    runTurn(session, '3 storeys');
    runTurn(session, 'can I get a quote?');

    const lastResult = session.turns[session.turns.length - 1].result;
    expect(lastResult.readyForEnquiry).toBe(true);
  });
});
