import { describe, it, expect } from 'vitest';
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

describe('trace buildingType commercial bug', () => {
  it('traces what resolvedInput looks like for "two storey" after address confirmation', () => {
    const s = createConversation(false, null);
    turn(s, 'I need scaffolding for a loft conversion');
    turn(s, '25 High Street, Sidcup');
    turn(s, 'yes'); // confirm address

    console.log('After address confirmed:');
    console.log('  session.scope.siteType:', s.scope.siteType);
    console.log('  session.scope.buildingType:', s.scope.buildingType);
    console.log('  session.lastQuestion:', s.lastQuestion?.field, s.lastQuestion?.seekingType);

    // Now simulate what addTurn does with "two storey"
    const rawInput = 'two storey';
    const { resolved: refResolved } = resolveReferences(rawInput, s);
    console.log('  refResolved:', refResolved);

    // What does interpretInput produce?
    const result = interpretInput(refResolved, s.scope, s.hasLocation, s.work !== 'unknown' ? s.work : undefined);
    console.log('  result.scope.buildingType:', result.scope.buildingType);
    console.log('  result.scope.siteType:', result.scope.siteType);
    console.log('  result.work:', result.work);
    console.log('  result.recommendHumanContact:', result.recommendHumanContact);

    expect(result.scope.buildingType).toBe('unknown');
  });

  it('traces what extractSiteType does with High Street address', () => {
    // Check if the address itself is being passed to interpretInput
    const result1 = interpretInput('25 High Street, Sidcup', undefined, false, undefined);
    console.log('interpretInput("25 High Street, Sidcup"):');
    console.log('  buildingType:', result1.scope.buildingType);
    console.log('  siteType:', result1.scope.siteType);
    console.log('  work:', result1.work);

    const result2 = interpretInput('two storey', { buildingType: 'unknown', storeys: 'unknown', elevations: [], accessRoutes: [], features: [], workingLevel: 'unknown', roofType: 'unknown', timescale: 'unknown', occupiedStatus: 'unknown', siteType: 'retail' }, false, 'loft-conversion');
    console.log('\ninterpretInput("two storey", scope with siteType=retail):');
    console.log('  buildingType:', result2.scope.buildingType);
    console.log('  siteType:', result2.scope.siteType);
    console.log('  recommendHumanContact:', result2.recommendHumanContact);
  });
});
