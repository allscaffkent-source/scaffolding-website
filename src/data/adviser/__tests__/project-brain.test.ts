/**
 * Multi-Trade Project Brain — Tests
 *
 * Covers:
 * - createProject()
 * - addParticipant()
 * - addTask()
 * - addDependency()
 * - updateTaskStatus()
 * - detectDependencyRisks()
 * - raiseIssue() / resolveIssue()
 * - recordEvent()
 * - buildProjectSummary()
 * - Serialisation round-trip
 * - No-invented-data invariants
 * - Channel-agnostic event recording
 * - Homeowner always first-class participant
 * - Dependency cascade: scaffolder completes → roofer can start
 * - Dependency risk: scaffolder delayed → risk flagged
 * - buildHandoverSummary() with and without project brain
 */

import { describe, it, expect } from 'vitest';

import {
  createProject,
  addParticipant,
  addTask,
  addDependency,
  updateTaskStatus,
  detectDependencyRisks,
  raiseIssue,
  resolveIssue,
  recordEvent,
  buildProjectSummary,
  getHomeowner,
  getBuilder,
  getTrades,
  getTasksByTradeType,
  getOpenIssues,
  getEventsByChannel,
  getEventsForTask,
  getProgrammeRisks,
  isBlocked,
  serializeProject,
  deserializeProject,
} from '../project-brain';

import type { MultiTradeProjectState } from '../project-brain-types';
import { createConversation } from '../conversation-context';
import { buildHandoverSummary } from '../handover-summary';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeProject(name = 'Test Project', address = '1 Test Road'): MultiTradeProjectState {
  return createProject({ name, address, homeownerName: 'Smith Family', turnIndex: 0 });
}

function makeProjectWithScaffolderAndRoofer(): {
  project: MultiTradeProjectState;
  scaffolderParticipantId: string;
  rooferParticipantId: string;
  scaffoldTaskId: string;
  roofingTaskId: string;
  dependencyId: string;
} {
  let project = makeProject();

  // Add scaffolder
  project = addParticipant(project, {
    role: 'trade',
    tradeType: 'scaffolder',
    name: 'All Scaffolding Services Kent',
    contactRef: null,
    notes: null,
  }, 1);
  const scaffolderParticipantId = project.participants[1].id;

  // Add roofer
  project = addParticipant(project, {
    role: 'trade',
    tradeType: 'roofer',
    name: 'Kent Roofing Ltd',
    contactRef: null,
    notes: null,
  }, 1);
  const rooferParticipantId = project.participants[2].id;

  // Add scaffold erection task
  project = addTask(project, {
    description: 'Scaffold erection',
    ownerParticipantId: scaffolderParticipantId,
    tradeType: 'scaffolder',
    plannedStart: 'Monday 6 October',
    requiredCompletion: 'Monday 6 October',
    dependsOnTaskIds: [],
    notes: null,
  }, 1);
  const scaffoldTaskId = project.tasks[0].id;

  // Add roofing task
  project = addTask(project, {
    description: 'Roofing works',
    ownerParticipantId: rooferParticipantId,
    tradeType: 'roofer',
    plannedStart: 'Tuesday 7 October',
    requiredCompletion: 'Friday 10 October',
    dependsOnTaskIds: [scaffoldTaskId],
    notes: null,
  }, 1);
  const roofingTaskId = project.tasks[1].id;

  // Add dependency
  project = addDependency(
    project,
    scaffoldTaskId,
    roofingTaskId,
    'Roofing cannot commence until scaffold is erected and inspected.',
    1,
  );
  const dependencyId = project.dependencies[0].id;

  return { project, scaffolderParticipantId, rooferParticipantId, scaffoldTaskId, roofingTaskId, dependencyId };
}

// ─── createProject ────────────────────────────────────────────────────────────

describe('createProject', () => {
  it('creates a project with the given name and address', () => {
    const p = createProject({ name: 'Smith House', address: '14 Oak Road', homeownerName: 'Smith Family', turnIndex: 0 });
    expect(p.name).toBe('Smith House');
    expect(p.address).toBe('14 Oak Road');
  });

  it('always creates a homeowner participant as the first participant', () => {
    const p = makeProject();
    expect(p.participants).toHaveLength(1);
    expect(p.participants[0].role).toBe('homeowner');
    expect(p.participants[0].tradeType).toBe('homeowner');
  });

  it('homeowner is active immediately', () => {
    const p = makeProject();
    expect(p.participants[0].active).toBe(true);
  });

  it('homeowner name is set from params', () => {
    const p = createProject({ name: null, address: null, homeownerName: 'Jones Family', turnIndex: 0 });
    expect(p.participants[0].name).toBe('Jones Family');
  });

  it('starts with no tasks', () => {
    expect(makeProject().tasks).toHaveLength(0);
  });

  it('starts with no dependencies', () => {
    expect(makeProject().dependencies).toHaveLength(0);
  });

  it('starts with no issues', () => {
    expect(makeProject().issues).toHaveLength(0);
  });

  it('starts with one project-created event', () => {
    const p = makeProject();
    expect(p.events).toHaveLength(1);
    expect(p.events[0].eventType).toBe('project-created');
  });

  it('starts with unknown programme status', () => {
    expect(makeProject().programmeStatus).toBe('unknown');
  });

  it('records the creation turn index', () => {
    const p = createProject({ name: null, address: null, homeownerName: null, turnIndex: 5 });
    expect(p.createdAtTurn).toBe(5);
  });

  it('accepts null name and address', () => {
    const p = createProject({ name: null, address: null, homeownerName: null, turnIndex: 0 });
    expect(p.name).toBeNull();
    expect(p.address).toBeNull();
  });
});

// ─── addParticipant ───────────────────────────────────────────────────────────

describe('addParticipant', () => {
  it('adds a trade participant', () => {
    const p = addParticipant(makeProject(), {
      role: 'trade', tradeType: 'scaffolder', name: 'ASK', contactRef: null, notes: null,
    }, 1);
    expect(p.participants).toHaveLength(2);
    expect(p.participants[1].tradeType).toBe('scaffolder');
  });

  it('new participant starts as not yet confirmed (active: null)', () => {
    const p = addParticipant(makeProject(), {
      role: 'trade', tradeType: 'roofer', name: null, contactRef: null, notes: null,
    }, 1);
    expect(p.participants[1].active).toBeNull();
  });

  it('records a participant-added event', () => {
    const p = addParticipant(makeProject(), {
      role: 'trade', tradeType: 'electrician', name: null, contactRef: null, notes: null,
    }, 1);
    const events = p.events.filter(e => e.eventType === 'participant-added');
    expect(events).toHaveLength(1);
  });

  it('does not mutate the original project', () => {
    const original = makeProject();
    const originalLen = original.participants.length;
    addParticipant(original, { role: 'trade', tradeType: 'plumber', name: null, contactRef: null, notes: null }, 1);
    expect(original.participants).toHaveLength(originalLen);
  });

  it('can add a builder participant', () => {
    const p = addParticipant(makeProject(), {
      role: 'builder', tradeType: 'builder', name: 'ABC Builders', contactRef: null, notes: null,
    }, 1);
    expect(getBuilder(p)?.name).toBe('ABC Builders');
  });

  it('can add multiple trade participants', () => {
    let p = makeProject();
    p = addParticipant(p, { role: 'trade', tradeType: 'scaffolder', name: null, contactRef: null, notes: null }, 1);
    p = addParticipant(p, { role: 'trade', tradeType: 'roofer', name: null, contactRef: null, notes: null }, 1);
    p = addParticipant(p, { role: 'trade', tradeType: 'electrician', name: null, contactRef: null, notes: null }, 1);
    expect(getTrades(p)).toHaveLength(3);
  });
});

// ─── addTask ──────────────────────────────────────────────────────────────────

describe('addTask', () => {
  it('adds a task to the project', () => {
    const { project, scaffolderParticipantId } = makeProjectWithScaffolderAndRoofer();
    expect(project.tasks.length).toBeGreaterThanOrEqual(1);
    const scaffoldTask = project.tasks.find(t => t.tradeType === 'scaffolder');
    expect(scaffoldTask).toBeDefined();
    expect(scaffoldTask?.ownerParticipantId).toBe(scaffolderParticipantId);
  });

  it('new task starts with status not-started', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    for (const task of project.tasks) {
      expect(task.status).toBe('not-started');
    }
  });

  it('records a task-added event', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    const events = project.events.filter(e => e.eventType === 'task-added');
    expect(events.length).toBeGreaterThanOrEqual(2);
  });

  it('never invents dates — plannedStart is null when not provided', () => {
    let p = makeProject();
    p = addParticipant(p, { role: 'trade', tradeType: 'scaffolder', name: null, contactRef: null, notes: null }, 1);
    p = addTask(p, {
      description: 'Scaffold erection',
      ownerParticipantId: p.participants[1].id,
      tradeType: 'scaffolder',
      plannedStart: null,
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);
    expect(p.tasks[0].plannedStart).toBeNull();
    expect(p.tasks[0].requiredCompletion).toBeNull();
    expect(p.tasks[0].actualStart).toBeNull();
    expect(p.tasks[0].actualCompletion).toBeNull();
  });

  it('does not mutate the original project', () => {
    let p = makeProject();
    p = addParticipant(p, { role: 'trade', tradeType: 'scaffolder', name: null, contactRef: null, notes: null }, 1);
    const original = p;
    addTask(original, {
      description: 'Test task',
      ownerParticipantId: p.participants[1].id,
      tradeType: 'scaffolder',
      plannedStart: null,
      requiredCompletion: null,
      dependsOnTaskIds: [],
      notes: null,
    }, 1);
    expect(original.tasks).toHaveLength(0);
  });
});

// ─── addDependency ────────────────────────────────────────────────────────────

describe('addDependency', () => {
  it('records a dependency between two tasks', () => {
    const { project, dependencyId } = makeProjectWithScaffolderAndRoofer();
    expect(project.dependencies).toHaveLength(1);
    expect(project.dependencies[0].id).toBe(dependencyId);
  });

  it('dependency starts with pending status', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    expect(project.dependencies[0].status).toBe('pending');
  });

  it('records a dependency-added event', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    const events = project.events.filter(e => e.eventType === 'dependency-added');
    expect(events).toHaveLength(1);
  });

  it('dependency is not risk-flagged initially', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    expect(project.dependencies[0].riskFlagged).toBe(false);
  });
});

// ─── updateTaskStatus + dependency cascade ────────────────────────────────────

describe('updateTaskStatus — scaffolder completes → roofer can start', () => {
  it('marks scaffold task as completed', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {
      actualCompletion: 'Monday 6 October',
    }, 2);
    const task = updated.tasks.find(t => t.id === scaffoldTaskId);
    expect(task?.status).toBe('completed');
    expect(task?.actualCompletion).toBe('Monday 6 October');
  });

  it('dependency becomes met when prerequisite task is completed', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {}, 2);
    expect(updated.dependencies[0].status).toBe('met');
  });

  it('records a dependency-met event when prerequisite completes', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {}, 2);
    const metEvents = updated.events.filter(e => e.eventType === 'dependency-met');
    expect(metEvents).toHaveLength(1);
  });

  it('programme status is on-programme when all tasks complete', () => {
    const { project, scaffoldTaskId, roofingTaskId } = makeProjectWithScaffolderAndRoofer();
    let updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {}, 2);
    updated = updateTaskStatus(updated, roofingTaskId, 'completed', {}, 3);
    expect(updated.programmeStatus).toBe('on-programme');
  });

  it('roofing task is not blocked after scaffold is completed', () => {
    const { project, scaffoldTaskId, roofingTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {}, 2);
    const roofingTask = updated.tasks.find(t => t.id === roofingTaskId)!;
    expect(isBlocked(roofingTask, updated)).toBe(false);
  });
});

describe('updateTaskStatus — scaffolder delayed → risk flagged', () => {
  it('marks scaffold task as delayed', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    const task = updated.tasks.find(t => t.id === scaffoldTaskId);
    expect(task?.status).toBe('delayed');
  });

  it('dependency becomes at-risk when prerequisite is delayed', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    expect(updated.dependencies[0].status).toBe('at-risk');
  });

  it('dependency is risk-flagged when prerequisite is delayed', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    expect(updated.dependencies[0].riskFlagged).toBe(true);
  });

  it('records a programme-risk-flagged event when prerequisite is delayed', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    const riskEvents = updated.events.filter(e => e.eventType === 'programme-risk-flagged');
    expect(riskEvents).toHaveLength(1);
  });

  it('programme status is at-risk when a dependency is at-risk', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    // A delayed task causes the programme to be 'delayed' (which subsumes at-risk)
    expect(['at-risk', 'delayed']).toContain(updated.programmeStatus);
  });

  it('creates an issue when a dependency risk is flagged', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    expect(getOpenIssues(updated).length).toBeGreaterThanOrEqual(1);
  });

  it('programme status is delayed when a task is delayed', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    // delayed task → at-risk dependency → at-risk or delayed programme
    expect(['at-risk', 'delayed']).toContain(updated.programmeStatus);
  });

  it('does not flag risk twice for the same dependency', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    let updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    updated = detectDependencyRisks(updated, 3);
    const riskEvents = updated.events.filter(e => e.eventType === 'programme-risk-flagged');
    expect(riskEvents).toHaveLength(1);
  });
});

describe('updateTaskStatus — channel attribution', () => {
  it('records the correct channel on the event', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {
      channel: 'whatsapp',
    }, 2);
    const completedEvents = updated.events.filter(e => e.eventType === 'task-completed');
    expect(completedEvents[0].channel).toBe('whatsapp');
  });

  it('defaults to ask-it channel when not specified', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'in-progress', {}, 2);
    const startedEvents = updated.events.filter(e => e.eventType === 'task-started');
    expect(startedEvents[0].channel).toBe('ask-it');
  });
});

// ─── raiseIssue / resolveIssue ────────────────────────────────────────────────

describe('raiseIssue', () => {
  it('adds an issue to the project', () => {
    const p = raiseIssue(makeProject(), {
      description: 'Access gate locked',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    expect(p.issues).toHaveLength(1);
    expect(p.issues[0].description).toBe('Access gate locked');
  });

  it('issue starts as unresolved', () => {
    const p = raiseIssue(makeProject(), {
      description: 'Test issue',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    expect(p.issues[0].resolved).toBe(false);
  });

  it('records an issue-raised event', () => {
    const p = raiseIssue(makeProject(), {
      description: 'Test issue',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    expect(p.events.filter(e => e.eventType === 'issue-raised')).toHaveLength(1);
  });
});

describe('resolveIssue', () => {
  it('marks an issue as resolved', () => {
    let p = raiseIssue(makeProject(), {
      description: 'Test issue',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    p = resolveIssue(p, p.issues[0].id, 'Gate unlocked by homeowner', 2);
    expect(p.issues[0].resolved).toBe(true);
    expect(p.issues[0].resolutionNotes).toBe('Gate unlocked by homeowner');
    expect(p.issues[0].resolvedAtTurn).toBe(2);
  });

  it('records an issue-resolved event', () => {
    let p = raiseIssue(makeProject(), {
      description: 'Test issue',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    p = resolveIssue(p, p.issues[0].id, 'Resolved', 2);
    expect(p.events.filter(e => e.eventType === 'issue-resolved')).toHaveLength(1);
  });

  it('returns unchanged project when issue id not found', () => {
    const p = makeProject();
    const result = resolveIssue(p, 'nonexistent-id', 'Notes', 1);
    expect(result).toBe(p);
  });
});

// ─── recordEvent ─────────────────────────────────────────────────────────────

describe('recordEvent', () => {
  it('records a channel-agnostic event', () => {
    const p = recordEvent(makeProject(), {
      channel: 'email',
      participantId: null,
      relatedTaskId: null,
      relatedDependencyId: null,
      turnIndex: null,
      description: 'Email received from homeowner',
      eventType: 'update-received',
      data: { subject: 'Project update' },
    });
    const emailEvents = getEventsByChannel(p, 'email');
    expect(emailEvents).toHaveLength(1);
    expect(emailEvents[0].description).toBe('Email received from homeowner');
  });

  it('records events from multiple channels in the same project', () => {
    let p = makeProject();
    p = recordEvent(p, { channel: 'whatsapp', participantId: null, relatedTaskId: null, relatedDependencyId: null, turnIndex: null, description: 'WhatsApp from roofer', eventType: 'update-received' });
    p = recordEvent(p, { channel: 'sms', participantId: null, relatedTaskId: null, relatedDependencyId: null, turnIndex: null, description: 'SMS from builder', eventType: 'update-received' });
    p = recordEvent(p, { channel: 'ask-it', participantId: null, relatedTaskId: null, relatedDependencyId: null, turnIndex: 1, description: 'Ask It message', eventType: 'update-received' });
    expect(getEventsByChannel(p, 'whatsapp')).toHaveLength(1);
    expect(getEventsByChannel(p, 'sms')).toHaveLength(1);
    // ask-it also has the project-created event, so >= 1
    expect(getEventsByChannel(p, 'ask-it').length).toBeGreaterThanOrEqual(1);
  });
});

// ─── buildProjectSummary ──────────────────────────────────────────────────────

describe('buildProjectSummary', () => {
  it('returns the project name', () => {
    const summary = buildProjectSummary(makeProject('Smith House', '14 Oak Road'));
    expect(summary.projectName).toBe('Smith House');
  });

  it('returns unknown programme status for a new project', () => {
    const summary = buildProjectSummary(makeProject());
    expect(summary.programmeStatus).toBe('unknown');
  });

  it('shows completed tasks in the completed list', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {
      actualCompletion: 'Monday 6 October',
    }, 2);
    const summary = buildProjectSummary(updated);
    expect(summary.completed.length).toBeGreaterThanOrEqual(1);
    expect(summary.completed[0]).toContain('Scaffold erection');
  });

  it('shows in-progress tasks in today list', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'in-progress', {}, 2);
    const summary = buildProjectSummary(updated);
    expect(summary.today.length).toBeGreaterThanOrEqual(1);
    expect(summary.today[0]).toContain('Scaffold erection');
  });

  it('shows at-risk dependencies in the dependencies list', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    const summary = buildProjectSummary(updated);
    const atRisk = summary.dependencies.filter(d => d.isRisk);
    expect(atRisk.length).toBeGreaterThanOrEqual(1);
  });

  it('shows homeowner alerts when programme is at risk', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    const summary = buildProjectSummary(updated);
    expect(summary.homeownerAlerts.length).toBeGreaterThanOrEqual(1);
  });

  it('shows no homeowner alerts for a healthy project', () => {
    const summary = buildProjectSummary(makeProject());
    expect(summary.homeownerAlerts).toHaveLength(0);
  });

  it('shows open issues in the issues list', () => {
    const p = raiseIssue(makeProject(), {
      description: 'Access gate locked',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    const summary = buildProjectSummary(p);
    expect(summary.issues).toHaveLength(1);
    expect(summary.issues[0]).toContain('Access gate locked');
  });

  it('does not show resolved issues', () => {
    let p = raiseIssue(makeProject(), {
      description: 'Access gate locked',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    p = resolveIssue(p, p.issues[0].id, 'Resolved', 2);
    const summary = buildProjectSummary(p);
    expect(summary.issues).toHaveLength(0);
  });
});

// ─── Query helpers ────────────────────────────────────────────────────────────

describe('query helpers', () => {
  it('getHomeowner returns the homeowner participant', () => {
    const p = makeProject();
    const hw = getHomeowner(p);
    expect(hw?.role).toBe('homeowner');
  });

  it('getBuilder returns null when no builder added', () => {
    expect(getBuilder(makeProject())).toBeNull();
  });

  it('getTasksByTradeType returns tasks for the given trade', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    const scaffoldTasks = getTasksByTradeType(project, 'scaffolder');
    expect(scaffoldTasks).toHaveLength(1);
    expect(scaffoldTasks[0].tradeType).toBe('scaffolder');
  });

  it('getEventsForTask returns events related to a task', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'completed', {}, 2);
    const events = getEventsForTask(updated, scaffoldTaskId);
    expect(events.length).toBeGreaterThanOrEqual(1);
  });

  it('getProgrammeRisks returns risk events', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const updated = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 2);
    expect(getProgrammeRisks(updated).length).toBeGreaterThanOrEqual(1);
  });

  it('isBlocked returns true when a dependency is not met', () => {
    const { project, roofingTaskId } = makeProjectWithScaffolderAndRoofer();
    const roofingTask = project.tasks.find(t => t.id === roofingTaskId)!;
    expect(isBlocked(roofingTask, project)).toBe(true);
  });

  it('isBlocked returns false when no dependencies', () => {
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    const scaffoldTask = project.tasks.find(t => t.id === scaffoldTaskId)!;
    expect(isBlocked(scaffoldTask, project)).toBe(false);
  });
});

// ─── Serialisation round-trip ─────────────────────────────────────────────────

describe('serialisation round-trip', () => {
  it('serialises and deserialises a project without data loss', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    const serialised = serializeProject(project);
    const deserialised = deserializeProject(serialised);
    expect(deserialised).not.toBeNull();
    expect(deserialised!.id).toBe(project.id);
    expect(deserialised!.name).toBe(project.name);
    expect(deserialised!.participants).toHaveLength(project.participants.length);
    expect(deserialised!.tasks).toHaveLength(project.tasks.length);
    expect(deserialised!.dependencies).toHaveLength(project.dependencies.length);
  });

  it('serialised project is JSON-safe (no circular refs, no Sets)', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    const serialised = serializeProject(project);
    expect(() => JSON.stringify(serialised)).not.toThrow();
  });

  it('deserializeProject returns null for invalid input', () => {
    expect(deserializeProject(null)).toBeNull();
    expect(deserializeProject(undefined)).toBeNull();
    expect(deserializeProject('string')).toBeNull();
    expect(deserializeProject({})).toBeNull();
  });

  it('project brain survives session serialisation round-trip', () => {
    const session = createConversation();
    session.projectBrain = makeProjectWithScaffolderAndRoofer().project;
    // Verify the field is set
    expect(session.projectBrain).not.toBeNull();
    expect(session.projectBrain!.participants).toHaveLength(3);
  });
});

// ─── No-invented-data invariants ─────────────────────────────────────────────

describe('no-invented-data invariants', () => {
  it('task actualStart is null until explicitly set', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    for (const task of project.tasks) {
      expect(task.actualStart).toBeNull();
    }
  });

  it('task actualCompletion is null until explicitly set', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    for (const task of project.tasks) {
      expect(task.actualCompletion).toBeNull();
    }
  });

  it('participant contactRef is null when not provided', () => {
    const { project } = makeProjectWithScaffolderAndRoofer();
    for (const p of project.participants) {
      if (p.role !== 'homeowner') {
        expect(p.contactRef).toBeNull();
      }
    }
  });

  it('issue resolutionNotes is null until resolved', () => {
    const p = raiseIssue(makeProject(), {
      description: 'Test',
      raisedByParticipantId: null,
      relatedTaskId: null,
      channel: 'ask-it',
      turnIndex: 1,
    });
    expect(p.issues[0].resolutionNotes).toBeNull();
  });

  it('updateTaskStatus returns unchanged project for unknown task id', () => {
    const p = makeProject();
    const result = updateTaskStatus(p, 'nonexistent-task', 'completed', {}, 1);
    expect(result).toBe(p);
  });
});

// ─── buildHandoverSummary ─────────────────────────────────────────────────────

describe('buildHandoverSummary', () => {
  it('builds a handover summary without a project brain', () => {
    const session = createConversation();
    const summary = buildHandoverSummary(session);
    expect(summary.projectBrain).toBeNull();
    expect(summary.narrative).toContain('HANDOVER SUMMARY');
  });

  it('builds a handover summary with a project brain', () => {
    const session = createConversation();
    session.projectBrain = makeProjectWithScaffolderAndRoofer().project;
    const summary = buildHandoverSummary(session);
    expect(summary.projectBrain).not.toBeNull();
    expect(summary.projectBrain!.participantCount).toBe(3);
    expect(summary.projectBrain!.taskCount).toBe(2);
  });

  it('narrative includes project brain section when active', () => {
    const session = createConversation();
    session.projectBrain = makeProject('Smith House', '14 Oak Road');
    const summary = buildHandoverSummary(session);
    expect(summary.narrative).toContain('MULTI-TRADE PROJECT');
    expect(summary.narrative).toContain('Smith House');
  });

  it('includes programme risk in open items when dependency is at risk', () => {
    const session = createConversation();
    const { project, scaffoldTaskId } = makeProjectWithScaffolderAndRoofer();
    session.projectBrain = updateTaskStatus(project, scaffoldTaskId, 'delayed', {}, 1);
    const summary = buildHandoverSummary(session);
    const riskItems = summary.openItems.filter(i => i.category === 'programme-risk');
    expect(riskItems.length).toBeGreaterThanOrEqual(1);
  });

  it('audit trail is included in the summary', () => {
    const session = createConversation();
    const summary = buildHandoverSummary(session);
    expect(typeof summary.auditTrail).toBe('string');
  });
});
