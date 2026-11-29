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

describe('trace buildingType step by step', () => {
  it('traces scope after each turn', () => {
    const s = createConversation(false, null);

    const r1 = turn(s, 'I need scaffolding for a loft conversion');
    console.log('After turn 1 ("loft conversion"):');
    console.log('  scope.buildingType:', s.scope.buildingType, '| siteType:', s.scope.siteType);
    console.log('  turn.result.scope.buildingType:', r1.t.result.scope.buildingType);
    console.log('  response:', r1.text);

    const r2 = turn(s, '25 High Street, Sidcup');
    console.log('\nAfter turn 2 ("25 High Street, Sidcup"):');
    console.log('  scope.buildingType:', s.scope.buildingType, '| siteType:', s.scope.siteType);
    console.log('  turn.result.scope.buildingType:', r2.t.result.scope.buildingType);
    console.log('  turn.result.work:', r2.t.result.work);
    console.log('  response:', r2.text);

    const r3 = turn(s, 'yes');
    console.log('\nAfter turn 3 ("yes"):');
    console.log('  scope.buildingType:', s.scope.buildingType, '| siteType:', s.scope.siteType);
    console.log('  turn.result.scope.buildingType:', r3.t.result.scope.buildingType);
    console.log('  turn.result.work:', r3.t.result.work);
    console.log('  turn.result.recommendHumanContact:', r3.t.result.recommendHumanContact);
    console.log('  response:', r3.text);

    expect(s.scope.buildingType).toBe('unknown');
  });
});
