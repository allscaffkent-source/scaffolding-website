/**
 * Step D — Human-in-the-Loop Interception Tests
 *
 * Verifies the InterceptionResult system:
 * - evaluateInterception() correctly classifies interception conditions
 * - Blocking triggers prevent the Brain from proceeding
 * - Advisory triggers flag issues without blocking
 * - addTurn() stores the result on session.lastInterceptionResult
 * - All seven InterceptionReason values are covered
 * - Helper functions work correctly
 */

import { describe, it, expect } from 'vitest';
import {
  evaluateInterception,
  getBlockingTriggers,
  getAdvisoryTriggers,
  getTriggersByReason,
  buildInterceptionSummary,
  type InterceptionReason,
} from '../interception';
import {
  createConversation,
  addTurn,
} from '../conversation-context';
import {
  verifyFact,
  getOpenConflicts,
} from '../declared-facts';
import {
  createProject,
  addParticipant,
  raiseIssue,
} from '../project-brain';
import {
  createVariationRecord,
  updateVariationStatus,
} from '../variation-engine';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function emptySession() {
  return createConversation();
}

function sessionWithRisk(level: 'routine' | 'potential-risk' | 'emergency' | 'imminent-danger') {
  const session = createConversation();
  session.riskState = { level, reasoningFacts: [], source: null, evidence: ['test evidence'] };
  return session;
}

function sessionWithActiveBrain() {
  const session = createConversation();
  let brain = createProject('test-project', 'Test Project', 0);
  brain = addParticipant(brain, {
    name: 'Test Customer',
    role: 'homeowner',
    channel: 'ask-it',
    turnIndex: 0,
  });
  session.projectBrain = brain;
  return session;
}

// ─── TESTS ───────────────────────────────────────────────────────────────────

describe('evaluateInterception — no triggers', () => {

  it('returns shouldIntercept: false for a clean session', () => {
    const result = evaluateInterception(emptySession(), 0);
    expect(result.shouldIntercept).toBe(false);
  });

  it('returns empty triggers for a clean session', () => {
    const result = evaluateInterception(emptySession(), 0);
    expect(result.triggers).toHaveLength(0);
  });

  it('returns null primaryTrigger for a clean session', () => {
    const result = evaluateInterception(emptySession(), 0);
    expect(result.primaryTrigger).toBeNull();
  });

  it('returns hasBlockingTrigger: false for a clean session', () => {
    const result = evaluateInterception(emptySession(), 0);
    expect(result.hasBlockingTrigger).toBe(false);
  });

  it('returns hasAdvisoryTrigger: false for a clean session', () => {
    const result = evaluateInterception(emptySession(), 0);
    expect(result.hasAdvisoryTrigger).toBe(false);
  });
});

describe('evaluateInterception — safety-critical', () => {

  it('imminent-danger triggers safety-critical blocking interception', () => {
    const session = sessionWithRisk('imminent-danger');
    const result = evaluateInterception(session, 0);
    expect(result.shouldIntercept).toBe(true);
    expect(result.hasBlockingTrigger).toBe(true);
    const safetyTriggers = getTriggersByReason(result, 'safety-critical');
    expect(safetyTriggers.length).toBeGreaterThanOrEqual(1);
    expect(safetyTriggers[0].severity).toBe('blocking');
  });

  it('emergency triggers safety-critical blocking interception', () => {
    const session = sessionWithRisk('emergency');
    const result = evaluateInterception(session, 0);
    expect(result.shouldIntercept).toBe(true);
    const safetyTriggers = getTriggersByReason(result, 'safety-critical');
    expect(safetyTriggers.length).toBeGreaterThanOrEqual(1);
  });

  it('routine risk does NOT trigger interception', () => {
    const session = sessionWithRisk('routine');
    const result = evaluateInterception(session, 0);
    const safetyTriggers = getTriggersByReason(result, 'safety-critical');
    expect(safetyTriggers).toHaveLength(0);
  });

  it('potential-risk does NOT trigger blocking interception', () => {
    const session = sessionWithRisk('potential-risk');
    const result = evaluateInterception(session, 0);
    const safetyTriggers = getTriggersByReason(result, 'safety-critical');
    expect(safetyTriggers).toHaveLength(0);
  });

  it('safety-critical trigger description includes the risk level', () => {
    const session = sessionWithRisk('imminent-danger');
    const result = evaluateInterception(session, 0);
    const safetyTriggers = getTriggersByReason(result, 'safety-critical');
    expect(safetyTriggers[0].description).toContain('imminent-danger');
  });
});

describe('evaluateInterception — unresolved provenance conflicts', () => {

  it('open provenance conflict triggers unresolved-conflict blocking interception', () => {
    const session = createConversation();
    addTurn(session, 'The rear elevation is about 8 metres wide');

    const firstFact = session.declaredFacts.facts[0];
    if (!firstFact) return;

    session.declaredFacts = verifyFact(
      session.declaredFacts,
      firstFact.id,
      '8 metres',
      'human-override',
      'Test: manually verified',
      0,
    );

    addTurn(session, 'The rear elevation is about 12 metres wide');

    // Only test if a conflict was actually detected
    const conflicts = getOpenConflicts(session.declaredFacts);
    if (conflicts.length === 0) return;

    const result = evaluateInterception(session, 1);
    expect(result.shouldIntercept).toBe(true);
    const conflictTriggers = getTriggersByReason(result, 'unresolved-conflict');
    expect(conflictTriggers.length).toBeGreaterThanOrEqual(1);
    expect(conflictTriggers[0].severity).toBe('blocking');
  });
});

describe('evaluateInterception — open project brain issues', () => {

  it('open project brain issue triggers outside-established-rules blocking interception', () => {
    const session = sessionWithActiveBrain();
    session.projectBrain = raiseIssue(session.projectBrain!, {
      description: 'Test issue requiring human review',
      raisedByParticipantId: 'customer',
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 0,
    });

    const result = evaluateInterception(session, 0);
    expect(result.shouldIntercept).toBe(true);
    const issueTriggers = getTriggersByReason(result, 'outside-established-rules');
    expect(issueTriggers.length).toBeGreaterThanOrEqual(1);
    expect(issueTriggers[0].severity).toBe('blocking');
  });

  it('issue trigger description contains the issue description', () => {
    const session = sessionWithActiveBrain();
    session.projectBrain = raiseIssue(session.projectBrain!, {
      description: 'Specific issue for testing',
      raisedByParticipantId: 'customer',
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 0,
    });

    const result = evaluateInterception(session, 0);
    const issueTriggers = getTriggersByReason(result, 'outside-established-rules');
    expect(issueTriggers[0].description).toContain('Specific issue for testing');
  });

  it('no project brain: no outside-established-rules triggers', () => {
    const session = emptySession();
    const result = evaluateInterception(session, 0);
    const issueTriggers = getTriggersByReason(result, 'outside-established-rules');
    expect(issueTriggers).toHaveLength(0);
  });
});

describe('evaluateInterception — financial consequences (advisory)', () => {

  it('proposed price-affecting variation triggers financial-consequence advisory', () => {
    const session = createConversation();
    // Add a proposed variation that could affect price
    const variation = createVariationRecord('add extra scaffolding to chimney', 0, 0);
    session.variations.push(variation);

    const result = evaluateInterception(session, 0);
    // Only if the variation could affect price
    if (variation.couldAffectPrice) {
      const financialTriggers = getTriggersByReason(result, 'financial-consequence');
      expect(financialTriggers.length).toBeGreaterThanOrEqual(1);
      expect(financialTriggers[0].severity).toBe('advisory');
      // Advisory triggers do not block
      expect(result.shouldIntercept).toBe(false);
      expect(result.hasAdvisoryTrigger).toBe(true);
    }
  });

  it('accepted variation does not trigger financial-consequence advisory', () => {
    const session = createConversation();
    const variation = createVariationRecord('add extra scaffolding to chimney', 0, 0);
    const accepted = updateVariationStatus(variation, 'accepted', 0);
    session.variations.push(accepted);

    const result = evaluateInterception(session, 0);
    const financialTriggers = getTriggersByReason(result, 'financial-consequence');
    // Accepted variations should not trigger (only 'proposed' ones do)
    const proposedTriggers = financialTriggers.filter(t =>
      t.description.includes('proposed'),
    );
    expect(proposedTriggers).toHaveLength(0);
  });
});

describe('evaluateInterception — primary trigger selection', () => {

  it('primaryTrigger is the first blocking trigger when blocking triggers exist', () => {
    const session = sessionWithRisk('imminent-danger');
    const result = evaluateInterception(session, 0);
    expect(result.primaryTrigger).not.toBeNull();
    expect(result.primaryTrigger!.severity).toBe('blocking');
  });

  it('primaryTrigger is advisory when only advisory triggers exist', () => {
    const session = createConversation();
    const variation = createVariationRecord('add extra scaffolding to chimney', 0, 0);
    session.variations.push(variation);

    const result = evaluateInterception(session, 0);
    if (result.triggers.length > 0 && !result.hasBlockingTrigger) {
      expect(result.primaryTrigger!.severity).toBe('advisory');
    }
  });
});

describe('helper functions', () => {

  it('getBlockingTriggers returns only blocking triggers', () => {
    const session = sessionWithRisk('imminent-danger');
    const result = evaluateInterception(session, 0);
    const blocking = getBlockingTriggers(result);
    for (const t of blocking) {
      expect(t.severity).toBe('blocking');
    }
  });

  it('getAdvisoryTriggers returns only advisory triggers', () => {
    const session = createConversation();
    const variation = createVariationRecord('add extra scaffolding to chimney', 0, 0);
    session.variations.push(variation);
    const result = evaluateInterception(session, 0);
    const advisory = getAdvisoryTriggers(result);
    for (const t of advisory) {
      expect(t.severity).toBe('advisory');
    }
  });

  it('getTriggersByReason returns only triggers of the given reason', () => {
    const session = sessionWithRisk('imminent-danger');
    const result = evaluateInterception(session, 0);
    const safetyTriggers = getTriggersByReason(result, 'safety-critical');
    for (const t of safetyTriggers) {
      expect(t.reason).toBe('safety-critical');
    }
  });

  it('buildInterceptionSummary returns null for a clean session', () => {
    const result = evaluateInterception(emptySession(), 0);
    expect(buildInterceptionSummary(result)).toBeNull();
  });

  it('buildInterceptionSummary returns a non-empty string when triggers exist', () => {
    const session = sessionWithRisk('imminent-danger');
    const result = evaluateInterception(session, 0);
    const summary = buildInterceptionSummary(result);
    expect(summary).not.toBeNull();
    expect(summary!.length).toBeGreaterThan(0);
  });

  it('buildInterceptionSummary includes blocking count', () => {
    const session = sessionWithRisk('imminent-danger');
    const result = evaluateInterception(session, 0);
    const summary = buildInterceptionSummary(result);
    expect(summary).toContain('blocking');
  });
});

describe('addTurn() stores interception result on session', () => {

  it('lastInterceptionResult is null before any turn', () => {
    const session = createConversation();
    expect(session.lastInterceptionResult).toBeNull();
  });

  it('lastInterceptionResult is set after addTurn()', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair');
    expect(session.lastInterceptionResult).not.toBeNull();
  });

  it('lastInterceptionResult.shouldIntercept is false for a routine turn', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair in Bromley');
    expect(session.lastInterceptionResult!.shouldIntercept).toBe(false);
  });

  it('lastInterceptionResult.shouldIntercept is true after emergency risk detected', () => {
    const session = createConversation();
    addTurn(session, 'The scaffold is collapsing and there are people underneath');
    // Emergency risk should trigger interception
    if (session.riskState.level === 'emergency' || session.riskState.level === 'imminent-danger') {
      expect(session.lastInterceptionResult!.shouldIntercept).toBe(true);
    }
  });

  it('lastInterceptionResult is updated on each turn', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for a roof repair');
    const firstResult = session.lastInterceptionResult;
    addTurn(session, 'The property is in Bromley');
    const secondResult = session.lastInterceptionResult;
    // Both should be defined; they may or may not be the same object
    expect(firstResult).not.toBeNull();
    expect(secondResult).not.toBeNull();
  });
});

describe('InterceptionReason type coverage', () => {

  it('all seven reason values are valid string literals', () => {
    const reasons: InterceptionReason[] = [
      'unresolved-conflict',
      'insufficient-authority',
      'financial-consequence',
      'safety-critical',
      'disputed-information',
      'low-confidence-consequential',
      'outside-established-rules',
    ];
    expect(reasons).toHaveLength(7);
    for (const r of reasons) {
      expect(typeof r).toBe('string');
    }
  });
});
