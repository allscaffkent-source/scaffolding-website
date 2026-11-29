import { describe, it } from 'vitest';
import { createConversation, addTurn, resolveReferences } from '../conversation-context';
import { resolve } from '../resolver';
import { buildAdviserResponse } from '../response-builder';
import { isPricingInvitation, interpretInput } from '../scaffolder-brain';

type Session = ReturnType<typeof createConversation>;

function turn(session: Session, msg: string) {
  const resolved = resolve(msg);
  const t = addTurn(session, msg);
  const text = buildAdviserResponse(t, resolved, session);
  t.adviserText = text;
  session.lastAdviserMessageWasPricingInvitation = isPricingInvitation(text);
  return { text, t };
}

describe('trace yes turn', () => {
  it('traces what interpretInput receives for "yes"', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a loft conversion');
    turn(s, '25 High Street, Sidcup');

    console.log('Before "yes" turn:');
    console.log('  session.lastQuestion:', JSON.stringify(s.lastQuestion));
    console.log('  session.scope:', JSON.stringify(s.scope));
    console.log('  session.work:', s.work);
    console.log('  session.addressNeedsConfirmation:', s.addressNeedsConfirmation);
    console.log('  session.addressConfirmed:', s.addressConfirmed);

    // Simulate what addTurn does
    const rawInput = 'yes';
    const { resolved: refResolved } = resolveReferences(rawInput, s);
    console.log('\n  refResolved:', refResolved);

    // What does interpretInput produce with this input?
    const result = interpretInput(refResolved, s.scope, s.hasLocation, s.work !== 'unknown' ? s.work : undefined);
    console.log('\n  interpretInput result:');
    console.log('    work:', result.work);
    console.log('    scope.buildingType:', result.scope.buildingType);
    console.log('    scope.siteType:', result.scope.siteType);
    console.log('    recommendHumanContact:', result.recommendHumanContact);
  });
});
