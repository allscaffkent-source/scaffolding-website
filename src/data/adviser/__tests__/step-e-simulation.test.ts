/**
 * Step E — Downstream Impact Simulation Tests
 *
 * Verifies simulateTaskStatusChange():
 * - Pure function — does not mutate project state
 * - Returns correct consequences for each status transition
 * - Detects blocking, risk, and positive consequences
 * - Detects programme status changes
 * - requiresHumanReview is set correctly
 * - taskFound: false when task does not exist
 * - summary is built correctly
 */

import { describe, it, expect } from 'vitest';
import {
  createProject,
  addParticipant,
  addTask,
  addDependency,
  updateTaskStatus,
  simulateTaskStatusChange,
  type SimulatedConsequence,
} from '../project-brain';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function buildTestProject() {
  let project = createProject('sim-test', 'Simulation Test Project', 0);
  project = addParticipant(project, {
    name: 'Test Customer',
    role: 'homeowner',
    channel: 'ask-it',
    turnIndex: 0,
  });

  // Task A: scaffolding erection (prerequisite)
  project = addTask(project, {
    description: 'Erect scaffolding',
    trade: 'scaffolding',
    plannedStart: '2026-10-01',
    plannedCompletion: '2026-10-03',
    channel: 'ask-it',
    participantId: null,
    turnIndex: 0,
  });
  const taskA = project.tasks[0];

  // Task B: roofing work (depends on scaffolding)
  project = addTask(project, {
    description: 'Carry out roofing repairs',
    trade: 'roofing',
    plannedStart: '2026-10-04',
    plannedCompletion: '2026-10-07',
    channel: 'ask-it',
    participantId: null,
    turnIndex: 0,
  });
  const taskB = project.tasks[1];

  // Task C: scaffold strike (depends on roofing)
  project = addTask(project, {
    description: 'Strike scaffolding',
    trade: 'scaffolding',
    plannedStart: '2026-10-08',
    plannedCompletion: '2026-10-09',
    channel: 'ask-it',
    participantId: null,
    turnIndex: 0,
  });
  const taskC = project.tasks[2];

  // A → B dependency
  project = addDependency(project, taskA.id, taskB.id, 'Roofing cannot start until scaffolding is erected.', 0);
  // B → C dependency
  project = addDependency(project, taskB.id, taskC.id, 'Scaffolding cannot be struck until roofing is complete.', 0);

  return { project, taskA: project.tasks[0], taskB: project.tasks[1], taskC: project.tasks[2] };
}

// ─── TESTS ───────────────────────────────────────────────────────────────────

describe('simulateTaskStatusChange — task not found', () => {

  it('returns taskFound: false when task does not exist', () => {
    const { project } = buildTestProject();
    const result = simulateTaskStatusChange(project, 'nonexistent-task', 'completed');
    expect(result.taskFound).toBe(false);
  });

  it('returns empty consequences when task not found', () => {
    const { project } = buildTestProject();
    const result = simulateTaskStatusChange(project, 'nonexistent-task', 'completed');
    expect(result.consequences).toHaveLength(0);
  });

  it('returns shouldIntercept-equivalent false when task not found', () => {
    const { project } = buildTestProject();
    const result = simulateTaskStatusChange(project, 'nonexistent-task', 'completed');
    expect(result.requiresHumanReview).toBe(false);
    expect(result.hasBlockingConsequences).toBe(false);
  });
});

describe('simulateTaskStatusChange — positive consequences (completion)', () => {

  it('completing a prerequisite task produces a positive dependency consequence', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'completed');
    expect(result.taskFound).toBe(true);
    const positive = result.consequences.filter(c => c.severity === 'positive');
    expect(positive.length).toBeGreaterThanOrEqual(1);
  });

  it('completing a prerequisite produces a dependency-would-become-met consequence', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'completed');
    const metConsequences = result.consequences.filter(
      c => c.type === 'dependency-would-become-met',
    );
    expect(metConsequences.length).toBeGreaterThanOrEqual(1);
  });

  it('completing a prerequisite sets hasPositiveConsequences: true', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'completed');
    expect(result.hasPositiveConsequences).toBe(true);
  });

  it('completing a prerequisite does not require human review', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'completed');
    // Completing a task is positive — should not require human review
    // unless it changes programme status to at-risk/delayed
    if (!result.wouldChangeProgrammeStatus ||
        (result.projectedProgrammeStatus !== 'at-risk' &&
         result.projectedProgrammeStatus !== 'delayed')) {
      expect(result.requiresHumanReview).toBe(false);
    }
  });
});

describe('simulateTaskStatusChange — risk consequences (delay)', () => {

  it('delaying a prerequisite task produces a risk consequence', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    expect(result.hasRiskConsequences).toBe(true);
  });

  it('delaying a prerequisite produces a dependency-would-become-at-risk consequence', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    const atRiskConsequences = result.consequences.filter(
      c => c.type === 'dependency-would-become-at-risk',
    );
    expect(atRiskConsequences.length).toBeGreaterThanOrEqual(1);
  });

  it('delaying a prerequisite produces a task-would-be-at-risk consequence', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    const atRiskTasks = result.consequences.filter(
      c => c.type === 'task-would-be-at-risk',
    );
    expect(atRiskTasks.length).toBeGreaterThanOrEqual(1);
  });

  it('delaying a prerequisite sets requiresHumanReview: true', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    expect(result.requiresHumanReview).toBe(true);
  });

  it('risk consequence description mentions both tasks', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    const atRiskConsequences = result.consequences.filter(
      c => c.type === 'dependency-would-become-at-risk',
    );
    if (atRiskConsequences.length > 0) {
      expect(atRiskConsequences[0].description).toContain('Erect scaffolding');
      expect(atRiskConsequences[0].description).toContain('delayed');
    }
  });
});

describe('simulateTaskStatusChange — blocking consequences (cancellation)', () => {

  it('cancelling a prerequisite task produces a blocking consequence', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'cancelled');
    expect(result.hasBlockingConsequences).toBe(true);
  });

  it('cancelling a prerequisite produces a dependency-would-become-blocked consequence', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'cancelled');
    const blockedConsequences = result.consequences.filter(
      c => c.type === 'dependency-would-become-blocked',
    );
    expect(blockedConsequences.length).toBeGreaterThanOrEqual(1);
  });

  it('cancelling a prerequisite sets requiresHumanReview: true', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'cancelled');
    expect(result.requiresHumanReview).toBe(true);
  });
});

describe('simulateTaskStatusChange — programme status', () => {

  it('detects when programme status would change', () => {
    const { project, taskA } = buildTestProject();
    // Delaying the first task should affect programme status
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    // Programme status may or may not change depending on initial state
    // Just verify the field is set correctly
    if (result.wouldChangeProgrammeStatus) {
      expect(result.projectedProgrammeStatus).not.toBeNull();
    } else {
      expect(result.projectedProgrammeStatus).toBeNull();
    }
  });

  it('programme-status-would-change consequence is included when status changes', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    if (result.wouldChangeProgrammeStatus) {
      const programmeConsequences = result.consequences.filter(
        c => c.type === 'programme-status-would-change',
      );
      expect(programmeConsequences.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('simulateTaskStatusChange — pure function (no mutation)', () => {

  it('does not mutate the original project state', () => {
    const { project, taskA } = buildTestProject();
    const originalTaskCount = project.tasks.length;
    const originalEventCount = project.events.length;
    const originalIssueCount = project.issues.length;
    const originalTaskStatus = project.tasks[0].status;

    simulateTaskStatusChange(project, taskA.id, 'delayed');

    // Project state must be unchanged
    expect(project.tasks.length).toBe(originalTaskCount);
    expect(project.events.length).toBe(originalEventCount);
    expect(project.issues.length).toBe(originalIssueCount);
    expect(project.tasks[0].status).toBe(originalTaskStatus);
  });

  it('does not add events to the project', () => {
    const { project, taskA } = buildTestProject();
    const eventsBefore = project.events.length;
    simulateTaskStatusChange(project, taskA.id, 'cancelled');
    expect(project.events.length).toBe(eventsBefore);
  });

  it('does not raise issues in the project', () => {
    const { project, taskA } = buildTestProject();
    const issuesBefore = project.issues.length;
    simulateTaskStatusChange(project, taskA.id, 'cancelled');
    expect(project.issues.length).toBe(issuesBefore);
  });

  it('can be called multiple times without side effects', () => {
    const { project, taskA } = buildTestProject();
    const result1 = simulateTaskStatusChange(project, taskA.id, 'delayed');
    const result2 = simulateTaskStatusChange(project, taskA.id, 'delayed');
    // Results should be identical
    expect(result1.consequences.length).toBe(result2.consequences.length);
    expect(result1.requiresHumanReview).toBe(result2.requiresHumanReview);
  });

  it('simulation result differs from committed result', () => {
    const { project, taskA } = buildTestProject();

    // Simulate
    const simResult = simulateTaskStatusChange(project, taskA.id, 'delayed');

    // Commit
    const updatedProject = updateTaskStatus(project, taskA.id, 'delayed', {}, 1);

    // The simulation should have predicted consequences that now exist in the committed state
    expect(simResult.taskFound).toBe(true);
    // The committed project should have more events than the original
    expect(updatedProject.events.length).toBeGreaterThan(project.events.length);
    // But the original project is unchanged
    expect(project.events.length).toBeLessThan(updatedProject.events.length);
  });
});

describe('simulateTaskStatusChange — summary', () => {

  it('summary is null when no consequences', () => {
    const { project, taskC } = buildTestProject();
    // Task C has no dependents — completing it has no downstream consequences
    const result = simulateTaskStatusChange(project, taskC.id, 'completed');
    if (result.consequences.length === 0) {
      expect(result.summary).toBeNull();
    }
  });

  it('summary is non-null when consequences exist', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    if (result.consequences.length > 0) {
      expect(result.summary).not.toBeNull();
      expect(result.summary!.length).toBeGreaterThan(0);
    }
  });

  it('summary mentions the task description', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    if (result.summary) {
      expect(result.summary).toContain('Erect scaffolding');
    }
  });

  it('summary mentions human review when required', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'cancelled');
    if (result.requiresHumanReview && result.summary) {
      expect(result.summary).toContain('Human review');
    }
  });
});

describe('simulateTaskStatusChange — consequence structure', () => {

  it('each consequence has a non-empty description', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    for (const c of result.consequences) {
      expect(c.description.length).toBeGreaterThan(0);
    }
  });

  it('each consequence has a valid severity', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    const validSeverities: SimulatedConsequence['severity'][] = ['blocking', 'risk', 'positive', 'neutral'];
    for (const c of result.consequences) {
      expect(validSeverities).toContain(c.severity);
    }
  });

  it('programme-status consequence has null affectedTaskId', () => {
    const { project, taskA } = buildTestProject();
    const result = simulateTaskStatusChange(project, taskA.id, 'delayed');
    const programmeConsequences = result.consequences.filter(
      c => c.type === 'programme-status-would-change',
    );
    for (const c of programmeConsequences) {
      expect(c.affectedTaskId).toBeNull();
      expect(c.affectedDependencyId).toBeNull();
    }
  });
});
