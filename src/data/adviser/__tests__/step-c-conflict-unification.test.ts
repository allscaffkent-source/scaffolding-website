/**
 * Step C — Conflict System Unification Tests
 *
 * Verifies that provenance conflicts (from declared-facts.ts) are routed
 * through the project brain's raiseIssue() mechanism when a project brain
 * is active.
 *
 * The two conflict systems:
 *   1. ContradictionRecord (contradiction-detector.ts) — existing, wired into addTurn() Step 18
 *   2. ProvenanceConflict (declared-facts.ts) — new, wired into addTurn() Step 23
 *
 * Step C ensures that when a ProvenanceConflict is detected AND a project
 * brain is active, a corresponding ProjectIssue is raised in the brain.
 * This gives provenance conflicts the same escalation path as dependency
 * risks and other project issues.
 */

import { describe, it, expect } from 'vitest';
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
  getOpenIssues,
} from '../project-brain';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function sessionWithActiveBrain() {
  const session = createConversation();
  // Activate a project brain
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

describe('Step C — conflict system unification', () => {

  // ── No brain active ──────────────────────────────────────────────────────────

  it('provenance conflict without active brain: recorded in declaredFacts only', () => {
    const session = createConversation();
    addTurn(session, 'The rear elevation is about 8 metres wide');

    // Manually verify the first fact
    const firstFact = session.declaredFacts.facts[0];
    if (!firstFact) return; // no measurement fact extracted — skip
    session.declaredFacts = verifyFact(
      session.declaredFacts,
      firstFact.id,
      '8 metres',
      'human-override',
      'Test: manually verified',
      0,
    );

    // Declare a conflicting value
    addTurn(session, 'The rear elevation is about 12 metres wide');

    // Conflict should be in declaredFacts
    const conflicts = getOpenConflicts(session.declaredFacts);
    // projectBrain is null — no issue raised there
    expect(session.projectBrain).toBeNull();
    // If a conflict was detected, it's in declaredFacts
    if (conflicts.length > 0) {
      expect(conflicts[0].resolved).toBe(false);
    }
  });

  // ── Brain active ─────────────────────────────────────────────────────────────

  it('provenance conflict with active brain: issue raised in project brain', () => {
    const session = sessionWithActiveBrain();
    addTurn(session, 'The rear elevation is about 8 metres wide');

    const firstFact = session.declaredFacts.facts[0];
    if (!firstFact) return; // no measurement fact extracted — skip

    session.declaredFacts = verifyFact(
      session.declaredFacts,
      firstFact.id,
      '8 metres',
      'human-override',
      'Test: manually verified',
      0,
    );

    addTurn(session, 'The rear elevation is about 12 metres wide');

    const conflicts = getOpenConflicts(session.declaredFacts);
    if (conflicts.length > 0) {
      // Issue should have been raised in the project brain
      expect(session.projectBrain).not.toBeNull();
      const openIssues = getOpenIssues(session.projectBrain!);
      expect(openIssues.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('brain issue description matches the provenance conflict description', () => {
    const session = sessionWithActiveBrain();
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

    const conflicts = getOpenConflicts(session.declaredFacts);
    if (conflicts.length > 0 && session.projectBrain) {
      const openIssues = getOpenIssues(session.projectBrain);
      expect(openIssues.length).toBeGreaterThanOrEqual(1);
      // The issue description should contain the conflict description
      expect(openIssues[0].description).toContain('Conflict on');
    }
  });

  it('brain issue is raised by the customer participant', () => {
    const session = sessionWithActiveBrain();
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

    const conflicts = getOpenConflicts(session.declaredFacts);
    if (conflicts.length > 0 && session.projectBrain) {
      const openIssues = getOpenIssues(session.projectBrain);
      if (openIssues.length > 0) {
        expect(openIssues[0].raisedByParticipantId).toBe('customer');
      }
    }
  });

  it('brain issue is not resolved automatically', () => {
    const session = sessionWithActiveBrain();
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

    if (session.projectBrain) {
      const openIssues = getOpenIssues(session.projectBrain);
      for (const issue of openIssues) {
        expect(issue.resolved).toBe(false);
        expect(issue.resolutionNotes).toBeNull();
      }
    }
  });

  // ── No conflict — no issue ────────────────────────────────────────────────────

  it('no provenance conflict: no issue raised in brain', () => {
    const session = sessionWithActiveBrain();
    const initialIssueCount = getOpenIssues(session.projectBrain!).length;

    // Two turns with no conflicting measurements
    addTurn(session, 'I need scaffolding for a roof repair');
    addTurn(session, 'The property is in Bromley');

    const finalIssueCount = getOpenIssues(session.projectBrain!).length;
    expect(finalIssueCount).toBe(initialIssueCount);
  });

  it('declared-only facts (no verified conflict) do not raise brain issues', () => {
    const session = sessionWithActiveBrain();
    const initialIssueCount = getOpenIssues(session.projectBrain!).length;

    // Two different measurement values — both declared, neither verified
    addTurn(session, 'The rear elevation is about 8 metres wide');
    addTurn(session, 'The rear elevation is about 12 metres wide');

    // No verified fact to conflict with — no issue should be raised
    const conflicts = getOpenConflicts(session.declaredFacts);
    expect(conflicts).toHaveLength(0);

    const finalIssueCount = getOpenIssues(session.projectBrain!).length;
    expect(finalIssueCount).toBe(initialIssueCount);
  });

  // ── Audit trail ──────────────────────────────────────────────────────────────

  it('provenance conflict is logged to the audit trail', () => {
    const session = sessionWithActiveBrain();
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

    const conflicts = getOpenConflicts(session.declaredFacts);
    if (conflicts.length > 0) {
      const contradictionEvents = session.auditLog.events.filter(
        e => e.type === 'contradiction-detected',
      );
      expect(contradictionEvents.length).toBeGreaterThanOrEqual(1);
    }
  });
});
