/**
 * Multi-Trade Project Brain — Engine
 *
 * Pure functions for creating and managing a multi-trade construction project.
 *
 * ARCHITECTURE:
 * This layer sits above individual trade brains (scaffolding, roofing, etc.)
 * and understands how workstreams interact. It does NOT replace the existing
 * scaffolding brain — it coordinates between all trades.
 *
 * PRINCIPLES:
 * - All functions are pure (no side effects beyond the state they return).
 * - Never invent dates, prices, commitments, or measurements.
 * - Never make accusations or determine fault without evidence.
 * - Preserve provenance. Preserve uncertainty. Preserve disputed information.
 * - The homeowner is always a first-class participant.
 * - One shared project state. All channels read from and write to this state.
 *
 * No external dependencies. No npm packages.
 */

import type {
  MultiTradeProjectState,
  ProjectParticipant,
  ProjectTask,
  ProjectDependency,
  ProjectIssue,
  ProjectEvent,
  ProjectEventType,
  ProjectEventChannel,
  ProjectSummary,
  DependencySummaryLine,
  ActionRequired,
  TaskStatus,
  DependencyStatus,
  ProjectProgrammeStatus,
  TradeType,
  ParticipantRole,
} from './project-brain-types';

// ─── ID GENERATION ────────────────────────────────────────────────────────────

/**
 * Generate a stable short ID from a prefix and a counter.
 * Format: '{prefix}-{base36-timestamp}-{counter}'
 *
 * Deterministic within a turn when counter is provided.
 * No external dependencies.
 */
function makeId(prefix: string, counter: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  return `${prefix}-${ts}-${counter}`;
}

// ─── CREATE PROJECT ───────────────────────────────────────────────────────────

/**
 * Create a new multi-trade project.
 *
 * The homeowner is always the first participant.
 * The project starts with no tasks, no dependencies, and no events.
 *
 * @param params.name        Human-readable project name (null if not yet known)
 * @param params.address     Property address (null if not yet known)
 * @param params.homeownerName  Homeowner display name (null if not yet known)
 * @param params.turnIndex   The conversation turn at which the project was created
 */
export function createProject(params: {
  name: string | null;
  address: string | null;
  homeownerName: string | null;
  turnIndex: number;
}): MultiTradeProjectState {
  const projectId = makeId('proj', params.turnIndex);

  const homeowner: ProjectParticipant = {
    id: makeId('part', 0),
    role: 'homeowner',
    tradeType: 'homeowner',
    name: params.homeownerName,
    contactRef: null,
    active: true,
    addedAtTurn: params.turnIndex,
    notes: null,
  };

  const creationEvent: ProjectEvent = {
    id: `pev-${projectId}-0`,
    projectId,
    channel: 'ask-it',
    participantId: homeowner.id,
    relatedTaskId: null,
    relatedDependencyId: null,
    timestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
    turnIndex: params.turnIndex,
    description: `Project created${params.name ? `: ${params.name}` : ''}${params.address ? ` at ${params.address}` : ''}.`,
    eventType: 'project-created',
    data: {
      name: params.name,
      address: params.address,
    },
  };

  return {
    id: projectId,
    name: params.name,
    address: params.address,
    participants: [homeowner],
    tasks: [],
    dependencies: [],
    issues: [],
    events: [creationEvent],
    programmeStatus: 'unknown',
    createdAtTurn: params.turnIndex,
    lastUpdatedAtTurn: params.turnIndex,
    nextEventSequence: 1,
    notes: null,
  };
}

// ─── ADD PARTICIPANT ──────────────────────────────────────────────────────────

/**
 * Add a participant to the project.
 *
 * Returns a new project state — never mutates the original.
 * The homeowner is always present; this adds builders, trades, and observers.
 *
 * @param project    The current project state
 * @param params     Participant details
 * @param turnIndex  The conversation turn at which this participant was added
 */
export function addParticipant(
  project: MultiTradeProjectState,
  params: {
    role: ParticipantRole;
    tradeType: TradeType;
    name: string | null;
    contactRef: string | null;
    notes: string | null;
  },
  turnIndex: number,
): MultiTradeProjectState {
  const participant: ProjectParticipant = {
    id: makeId('part', project.participants.length),
    role: params.role,
    tradeType: params.tradeType,
    name: params.name,
    contactRef: params.contactRef,
    active: null, // invited but not yet confirmed
    addedAtTurn: turnIndex,
    notes: params.notes,
  };

  const event = appendEvent(project, {
    channel: 'ask-it',
    participantId: null,
    relatedTaskId: null,
    relatedDependencyId: null,
    turnIndex,
    description: `${params.role === 'trade' ? params.tradeType : params.role} added to project${params.name ? `: ${params.name}` : ''}.`,
    eventType: 'participant-added',
    data: { participantId: participant.id, role: params.role, tradeType: params.tradeType },
  });

  return {
    ...project,
    participants: [...project.participants, participant],
    events: [...project.events, event],
    nextEventSequence: project.nextEventSequence + 1,
    lastUpdatedAtTurn: turnIndex,
  };
}

// ─── ADD TASK ─────────────────────────────────────────────────────────────────

/**
 * Add a task to the project programme.
 *
 * Returns a new project state — never mutates the original.
 * Never invents dates or commitments.
 *
 * @param project    The current project state
 * @param params     Task details
 * @param turnIndex  The conversation turn at which this task was added
 */
export function addTask(
  project: MultiTradeProjectState,
  params: {
    description: string;
    ownerParticipantId: string;
    tradeType: TradeType;
    plannedStart: string | null;
    requiredCompletion: string | null;
    dependsOnTaskIds: string[];
    notes: string | null;
  },
  turnIndex: number,
): MultiTradeProjectState {
  const task: ProjectTask = {
    id: makeId('task', project.tasks.length),
    description: params.description,
    ownerParticipantId: params.ownerParticipantId,
    tradeType: params.tradeType,
    status: 'not-started',
    plannedStart: params.plannedStart,
    requiredCompletion: params.requiredCompletion,
    actualStart: null,
    actualCompletion: null,
    dependsOnTaskIds: params.dependsOnTaskIds,
    onCriticalPath: null,
    notes: params.notes,
    addedAtTurn: turnIndex,
    lastUpdatedAtTurn: turnIndex,
  };

  const event = appendEvent(project, {
    channel: 'ask-it',
    participantId: null,
    relatedTaskId: task.id,
    relatedDependencyId: null,
    turnIndex,
    description: `Task added: ${params.description}${params.plannedStart ? ` (planned: ${params.plannedStart})` : ''}.`,
    eventType: 'task-added',
    data: {
      taskId: task.id,
      tradeType: params.tradeType,
      plannedStart: params.plannedStart,
      requiredCompletion: params.requiredCompletion,
    },
  });

  return {
    ...project,
    tasks: [...project.tasks, task],
    events: [...project.events, event],
    nextEventSequence: project.nextEventSequence + 1,
    lastUpdatedAtTurn: turnIndex,
  };
}

// ─── ADD DEPENDENCY ───────────────────────────────────────────────────────────

/**
 * Record a dependency between two tasks.
 *
 * Returns a new project state — never mutates the original.
 *
 * @param project              The current project state
 * @param prerequisiteTaskId   The task that must complete first
 * @param dependentTaskId      The task that depends on the prerequisite
 * @param description          Plain-English description of the dependency
 * @param turnIndex            The conversation turn at which this was recorded
 */
export function addDependency(
  project: MultiTradeProjectState,
  prerequisiteTaskId: string,
  dependentTaskId: string,
  description: string,
  turnIndex: number,
): MultiTradeProjectState {
  const dependency: ProjectDependency = {
    id: makeId('dep', project.dependencies.length),
    prerequisiteTaskId,
    dependentTaskId,
    status: 'pending',
    description,
    riskFlagged: false,
    recordedAtTurn: turnIndex,
  };

  const event = appendEvent(project, {
    channel: 'ask-it',
    participantId: null,
    relatedTaskId: dependentTaskId,
    relatedDependencyId: dependency.id,
    turnIndex,
    description: `Dependency recorded: ${description}`,
    eventType: 'dependency-added',
    data: { dependencyId: dependency.id, prerequisiteTaskId, dependentTaskId },
  });

  return {
    ...project,
    dependencies: [...project.dependencies, dependency],
    events: [...project.events, event],
    nextEventSequence: project.nextEventSequence + 1,
    lastUpdatedAtTurn: turnIndex,
  };
}

// ─── UPDATE TASK STATUS ───────────────────────────────────────────────────────

/**
 * Update the status of a task and propagate dependency effects.
 *
 * Returns a new project state — never mutates the original.
 * Automatically calls detectDependencyRisks after the status change.
 *
 * @param project    The current project state
 * @param taskId     The task to update
 * @param newStatus  The new status
 * @param params     Optional additional details
 * @param turnIndex  The conversation turn at which this update occurred
 * @param channel    The communication channel through which this update arrived
 */
export function updateTaskStatus(
  project: MultiTradeProjectState,
  taskId: string,
  newStatus: TaskStatus,
  params: {
    actualStart?: string | null;
    actualCompletion?: string | null;
    notes?: string | null;
    channel?: ProjectEventChannel;
    participantId?: string | null;
  },
  turnIndex: number,
): MultiTradeProjectState {
  const channel = params.channel ?? 'ask-it';
  const task = project.tasks.find(t => t.id === taskId);
  if (!task) return project;

  const updatedTask: ProjectTask = {
    ...task,
    status: newStatus,
    actualStart: params.actualStart !== undefined ? params.actualStart : task.actualStart,
    actualCompletion: params.actualCompletion !== undefined ? params.actualCompletion : task.actualCompletion,
    notes: params.notes !== undefined ? params.notes : task.notes,
    lastUpdatedAtTurn: turnIndex,
  };

  const eventType = statusToEventType(newStatus);
  const event = appendEvent(project, {
    channel,
    participantId: params.participantId ?? null,
    relatedTaskId: taskId,
    relatedDependencyId: null,
    turnIndex,
    description: `Task "${task.description}" status updated to ${newStatus}${params.actualCompletion ? ` (completed: ${params.actualCompletion})` : ''}.`,
    eventType,
    data: {
      taskId,
      previousStatus: task.status,
      newStatus,
      actualStart: updatedTask.actualStart,
      actualCompletion: updatedTask.actualCompletion,
    },
  });

  const updatedProject: MultiTradeProjectState = {
    ...project,
    tasks: project.tasks.map(t => t.id === taskId ? updatedTask : t),
    events: [...project.events, event],
    nextEventSequence: project.nextEventSequence + 1,
    lastUpdatedAtTurn: turnIndex,
  };

  // Propagate dependency effects
  return detectDependencyRisks(updatedProject, turnIndex);
}

// ─── RECORD EVENT ─────────────────────────────────────────────────────────────

/**
 * Record a channel-agnostic project event.
 *
 * Use this for events that don't fit the structured update functions above —
 * e.g. a WhatsApp message from a trade, an email from the homeowner,
 * or a system-generated notification.
 *
 * Returns a new project state — never mutates the original.
 */
export function recordEvent(
  project: MultiTradeProjectState,
  params: {
    channel: ProjectEventChannel;
    participantId: string | null;
    relatedTaskId: string | null;
    relatedDependencyId: string | null;
    turnIndex: number | null;
    description: string;
    eventType: ProjectEventType;
    data?: Record<string, unknown>;
  },
): MultiTradeProjectState {
  const event = appendEvent(project, params);
  return {
    ...project,
    events: [...project.events, event],
    nextEventSequence: project.nextEventSequence + 1,
    lastUpdatedAtTurn: params.turnIndex ?? project.lastUpdatedAtTurn,
  };
}

// ─── DETECT DEPENDENCY RISKS ──────────────────────────────────────────────────

/**
 * Scan all dependencies and flag programme risks.
 *
 * Called automatically after every task status update.
 * Also callable directly to re-assess the programme.
 *
 * Rules:
 * - If a prerequisite task is 'completed', mark the dependency as 'met'.
 * - If a prerequisite task is 'delayed' or 'blocked', mark the dependency as 'at-risk'
 *   and flag a programme risk if not already flagged.
 * - If a prerequisite task is 'cancelled', mark the dependency as 'blocked'.
 * - If a dependent task is 'blocked' because its prerequisite is not met,
 *   record an issue if one does not already exist.
 *
 * Returns a new project state — never mutates the original.
 * Never invents delays or blames people.
 */
export function detectDependencyRisks(
  project: MultiTradeProjectState,
  turnIndex: number,
): MultiTradeProjectState {
  let updatedDependencies = [...project.dependencies];
  let updatedIssues = [...project.issues];
  const newEvents: ProjectEvent[] = [];
  let seq = project.nextEventSequence;

  for (let i = 0; i < updatedDependencies.length; i++) {
    const dep = updatedDependencies[i];
    const prereqTask = project.tasks.find(t => t.id === dep.prerequisiteTaskId);
    const dependentTask = project.tasks.find(t => t.id === dep.dependentTaskId);

    if (!prereqTask || !dependentTask) continue;

    let newDepStatus: DependencyStatus = dep.status;

    if (prereqTask.status === 'completed') {
      newDepStatus = 'met';
    } else if (prereqTask.status === 'cancelled') {
      newDepStatus = 'blocked';
    } else if (prereqTask.status === 'delayed' || prereqTask.status === 'blocked') {
      newDepStatus = 'at-risk';
    } else if (prereqTask.status === 'not-started' || prereqTask.status === 'in-progress') {
      newDepStatus = 'pending';
    }

    const statusChanged = newDepStatus !== dep.status;
    const shouldFlagRisk = newDepStatus === 'at-risk' && !dep.riskFlagged;

    if (statusChanged || shouldFlagRisk) {
      const updatedDep: ProjectDependency = {
        ...dep,
        status: newDepStatus,
        riskFlagged: dep.riskFlagged || shouldFlagRisk,
      };
      updatedDependencies[i] = updatedDep;

      // Record dependency status change event
      if (statusChanged) {
        const depEventType: ProjectEventType =
          newDepStatus === 'met' ? 'dependency-met' :
          newDepStatus === 'at-risk' ? 'dependency-at-risk' :
          newDepStatus === 'blocked' ? 'dependency-blocked' :
          'dependency-added';

        newEvents.push({
          id: `pev-${project.id}-${seq++}`,
          projectId: project.id,
          channel: 'system',
          participantId: null,
          relatedTaskId: dep.dependentTaskId,
          relatedDependencyId: dep.id,
          timestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
          turnIndex,
          description: `Dependency status changed to ${newDepStatus}: ${dep.description}`,
          eventType: depEventType,
          data: { dependencyId: dep.id, previousStatus: dep.status, newStatus: newDepStatus },
        });
      }

      // Flag programme risk
      if (shouldFlagRisk) {
        newEvents.push({
          id: `pev-${project.id}-${seq++}`,
          projectId: project.id,
          channel: 'system',
          participantId: null,
          relatedTaskId: dep.dependentTaskId,
          relatedDependencyId: dep.id,
          timestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
          turnIndex,
          description: `Programme risk: "${prereqTask.description}" is ${prereqTask.status}. This may affect "${dependentTask.description}". ${dep.description}`,
          eventType: 'programme-risk-flagged',
          data: {
            dependencyId: dep.id,
            prerequisiteTaskId: dep.prerequisiteTaskId,
            dependentTaskId: dep.dependentTaskId,
            prerequisiteStatus: prereqTask.status,
          },
        });

        // Record an issue if one does not already exist for this dependency
        const existingIssue = updatedIssues.find(
          iss => iss.relatedTaskId === dep.dependentTaskId && !iss.resolved
        );
        if (!existingIssue) {
          updatedIssues.push({
            id: makeId('iss', updatedIssues.length),
            description: `Programme risk: "${prereqTask.description}" is ${prereqTask.status}, which may delay "${dependentTask.description}". ${dep.description}`,
            raisedByParticipantId: null,
            relatedTaskId: dep.dependentTaskId,
            resolved: false,
            resolutionNotes: null,
            recordedAtTurn: turnIndex,
            resolvedAtTurn: null,
          });
        }
      }
    }
  }

  // Recalculate overall programme status
  const newProgrammeStatus = calculateProgrammeStatus(project.tasks, updatedDependencies);
  const programmeStatusChanged = newProgrammeStatus !== project.programmeStatus;

  if (programmeStatusChanged) {
    newEvents.push({
      id: `pev-${project.id}-${seq++}`,
      projectId: project.id,
      channel: 'system',
      participantId: null,
      relatedTaskId: null,
      relatedDependencyId: null,
      timestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
      turnIndex,
      description: `Programme status changed from ${project.programmeStatus} to ${newProgrammeStatus}.`,
      eventType: 'programme-status-changed',
      data: { previousStatus: project.programmeStatus, newStatus: newProgrammeStatus },
    });
  }

  return {
    ...project,
    dependencies: updatedDependencies,
    issues: updatedIssues,
    events: [...project.events, ...newEvents],
    programmeStatus: newProgrammeStatus,
    nextEventSequence: seq,
    lastUpdatedAtTurn: turnIndex,
  };
}

// ─── RAISE ISSUE ─────────────────────────────────────────────────────────────

/**
 * Record an issue against the project.
 *
 * Issues are factual records — never accusations.
 * Returns a new project state — never mutates the original.
 */
export function raiseIssue(
  project: MultiTradeProjectState,
  params: {
    description: string;
    raisedByParticipantId: string | null;
    relatedTaskId: string | null;
    channel: ProjectEventChannel;
    turnIndex: number;
  },
): MultiTradeProjectState {
  const issue: ProjectIssue = {
    id: makeId('iss', project.issues.length),
    description: params.description,
    raisedByParticipantId: params.raisedByParticipantId,
    relatedTaskId: params.relatedTaskId,
    resolved: false,
    resolutionNotes: null,
    recordedAtTurn: params.turnIndex,
    resolvedAtTurn: null,
  };

  const event = appendEvent(project, {
    channel: params.channel,
    participantId: params.raisedByParticipantId,
    relatedTaskId: params.relatedTaskId,
    relatedDependencyId: null,
    turnIndex: params.turnIndex,
    description: `Issue raised: ${params.description}`,
    eventType: 'issue-raised',
    data: { issueId: issue.id },
  });

  return {
    ...project,
    issues: [...project.issues, issue],
    events: [...project.events, event],
    nextEventSequence: project.nextEventSequence + 1,
    lastUpdatedAtTurn: params.turnIndex,
  };
}

/**
 * Resolve an existing issue.
 *
 * Returns a new project state — never mutates the original.
 */
export function resolveIssue(
  project: MultiTradeProjectState,
  issueId: string,
  resolutionNotes: string,
  turnIndex: number,
): MultiTradeProjectState {
  const issue = project.issues.find(i => i.id === issueId);
  if (!issue) return project;

  const updatedIssue: ProjectIssue = {
    ...issue,
    resolved: true,
    resolutionNotes,
    resolvedAtTurn: turnIndex,
  };

  const event = appendEvent(project, {
    channel: 'ask-it',
    participantId: null,
    relatedTaskId: issue.relatedTaskId,
    relatedDependencyId: null,
    turnIndex,
    description: `Issue resolved: ${issue.description}. Resolution: ${resolutionNotes}`,
    eventType: 'issue-resolved',
    data: { issueId, resolutionNotes },
  });

  return {
    ...project,
    issues: project.issues.map(i => i.id === issueId ? updatedIssue : i),
    events: [...project.events, event],
    nextEventSequence: project.nextEventSequence + 1,
    lastUpdatedAtTurn: turnIndex,
  };
}

// ─── BUILD PROJECT SUMMARY ────────────────────────────────────────────────────

/**
 * Build a structured, homeowner-readable summary of the current project state.
 *
 * This is what the homeowner sees on their project dashboard.
 * Derived from the project state — never invented.
 *
 * The summary answers:
 * - What has been completed?
 * - What is happening today / currently in progress?
 * - What is scheduled next?
 * - Which trade is waiting for another trade?
 * - Whether the project is on programme.
 * - Whether something has changed.
 * - Whether a delay affects subsequent trades.
 * - What action is required.
 */
export function buildProjectSummary(project: MultiTradeProjectState): ProjectSummary {
  const completed: string[] = project.tasks
    .filter(t => t.status === 'completed')
    .map(t => formatTaskLine(t, project));

  const today: string[] = project.tasks
    .filter(t => t.status === 'in-progress')
    .map(t => formatTaskLine(t, project));

  const next: string[] = project.tasks
    .filter(t => t.status === 'not-started' && !isBlocked(t, project))
    .map(t => formatTaskLine(t, project));

  const dependencies: DependencySummaryLine[] = project.dependencies.map(dep => {
    const prereqTask = project.tasks.find(t => t.id === dep.prerequisiteTaskId);
    const dependentTask = project.tasks.find(t => t.id === dep.dependentTaskId);
    return {
      description: dep.description
        + (prereqTask ? ` (${prereqTask.description}: ${prereqTask.status})` : '')
        + (dependentTask ? ` → ${dependentTask.description}` : ''),
      status: dep.status,
      isRisk: dep.riskFlagged,
    };
  });

  const openIssues: string[] = project.issues
    .filter(i => !i.resolved)
    .map(i => i.description);

  const actionsRequired: ActionRequired[] = buildActionsRequired(project);
  const homeownerAlerts: string[] = buildHomeownerAlerts(project);

  const overallStatusLine = buildOverallStatusLine(project);

  return {
    projectName: project.name ?? project.address ?? 'Unnamed project',
    programmeStatus: project.programmeStatus,
    overallStatusLine,
    completed,
    today,
    next,
    dependencies,
    issues: openIssues,
    actionsRequired,
    homeownerAlerts,
    generatedAt: typeof Date !== 'undefined' ? new Date().toISOString() : null,
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Return the homeowner participant.
 * Always present — returns null only if the project state is corrupt.
 */
export function getHomeowner(project: MultiTradeProjectState): ProjectParticipant | null {
  return project.participants.find(p => p.role === 'homeowner') ?? null;
}

/**
 * Return the builder / main contractor participant, if present.
 */
export function getBuilder(project: MultiTradeProjectState): ProjectParticipant | null {
  return project.participants.find(p => p.role === 'builder') ?? null;
}

/**
 * Return all trade participants.
 */
export function getTrades(project: MultiTradeProjectState): ProjectParticipant[] {
  return project.participants.filter(p => p.role === 'trade');
}

/**
 * Return all tasks owned by a given participant.
 */
export function getTasksByParticipant(
  project: MultiTradeProjectState,
  participantId: string,
): ProjectTask[] {
  return project.tasks.filter(t => t.ownerParticipantId === participantId);
}

/**
 * Return all tasks for a given trade type.
 */
export function getTasksByTradeType(
  project: MultiTradeProjectState,
  tradeType: TradeType,
): ProjectTask[] {
  return project.tasks.filter(t => t.tradeType === tradeType);
}

/**
 * Return all open (unresolved) issues.
 */
export function getOpenIssues(project: MultiTradeProjectState): ProjectIssue[] {
  return project.issues.filter(i => !i.resolved);
}

/**
 * Return all events from a given channel.
 */
export function getEventsByChannel(
  project: MultiTradeProjectState,
  channel: ProjectEventChannel,
): ProjectEvent[] {
  return project.events.filter(e => e.channel === channel);
}

/**
 * Return all events related to a given task.
 */
export function getEventsForTask(
  project: MultiTradeProjectState,
  taskId: string,
): ProjectEvent[] {
  return project.events.filter(e => e.relatedTaskId === taskId);
}

/**
 * Return all programme risk events.
 */
export function getProgrammeRisks(project: MultiTradeProjectState): ProjectEvent[] {
  return project.events.filter(e => e.eventType === 'programme-risk-flagged');
}

/**
 * Return whether a task is currently blocked by an unmet dependency.
 */
export function isBlocked(task: ProjectTask, project: MultiTradeProjectState): boolean {
  if (task.dependsOnTaskIds.length === 0) return false;
  return task.dependsOnTaskIds.some(depId => {
    const dep = project.tasks.find(t => t.id === depId);
    return dep && dep.status !== 'completed';
  });
}

// ─── SERIALISATION ────────────────────────────────────────────────────────────

/**
 * Serialise a project state to a plain JSON-compatible object.
 * Safe to store in session storage or transmit over any channel.
 */
export function serializeProject(project: MultiTradeProjectState): MultiTradeProjectState {
  // The state is already plain data — return a deep copy
  return JSON.parse(JSON.stringify(project)) as MultiTradeProjectState;
}

/**
 * Deserialise a project state from a plain JSON-compatible object.
 * Restores a project state from session storage or a channel message.
 */
export function deserializeProject(raw: unknown): MultiTradeProjectState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string') return null;
  if (!Array.isArray(obj.participants)) return null;
  if (!Array.isArray(obj.tasks)) return null;
  if (!Array.isArray(obj.dependencies)) return null;
  if (!Array.isArray(obj.issues)) return null;
  if (!Array.isArray(obj.events)) return null;
  return obj as unknown as MultiTradeProjectState;
}

// ─── PRIVATE HELPERS ─────────────────────────────────────────────────────────

/**
 * Build a new ProjectEvent and return it (does not mutate project).
 */
function appendEvent(
  project: MultiTradeProjectState,
  params: {
    channel: ProjectEventChannel;
    participantId: string | null;
    relatedTaskId: string | null;
    relatedDependencyId: string | null;
    turnIndex: number | null;
    description: string;
    eventType: ProjectEventType;
    data?: Record<string, unknown>;
  },
): ProjectEvent {
  return {
    id: `pev-${project.id}-${project.nextEventSequence}`,
    projectId: project.id,
    channel: params.channel,
    participantId: params.participantId,
    relatedTaskId: params.relatedTaskId,
    relatedDependencyId: params.relatedDependencyId,
    timestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
    turnIndex: params.turnIndex,
    description: params.description,
    eventType: params.eventType,
    data: params.data ?? {},
  };
}

/**
 * Map a TaskStatus to the appropriate ProjectEventType.
 */
function statusToEventType(status: TaskStatus): ProjectEventType {
  switch (status) {
    case 'in-progress': return 'task-started';
    case 'completed':   return 'task-completed';
    case 'delayed':     return 'task-delayed';
    case 'blocked':     return 'task-blocked';
    case 'cancelled':   return 'task-cancelled';
    default:            return 'task-status-updated';
  }
}

/**
 * Calculate the overall programme status from the current task and dependency state.
 */
function calculateProgrammeStatus(
  tasks: ProjectTask[],
  dependencies: ProjectDependency[],
): ProjectProgrammeStatus {
  if (tasks.length === 0) return 'unknown';

  const hasDelayed = tasks.some(t => t.status === 'delayed');
  const hasAtRisk = dependencies.some(d => d.status === 'at-risk');
  const hasBlocked = dependencies.some(d => d.status === 'blocked');

  if (hasDelayed || hasBlocked) return 'delayed';
  if (hasAtRisk) return 'at-risk';

  const activeTasks = tasks.filter(t => t.status !== 'cancelled');
  if (activeTasks.length === 0) return 'unknown';
  if (activeTasks.every(t => t.status === 'completed')) return 'on-programme';
  if (activeTasks.some(t => t.status === 'not-started' || t.status === 'in-progress')) {
    return 'on-programme';
  }

  return 'unknown';
}

/**
 * Format a task as a plain-English line for the project summary.
 */
function formatTaskLine(task: ProjectTask, project: MultiTradeProjectState): string {
  const owner = project.participants.find(p => p.id === task.ownerParticipantId);
  const ownerLabel = owner?.name ?? owner?.tradeType ?? 'Unknown trade';
  const dateInfo = task.actualCompletion
    ? ` (completed ${task.actualCompletion})`
    : task.plannedStart
    ? ` (planned ${task.plannedStart})`
    : '';
  return `${task.description} — ${ownerLabel}${dateInfo}`;
}

/**
 * Build the actions required list from the current project state.
 */
function buildActionsRequired(project: MultiTradeProjectState): ActionRequired[] {
  const actions: ActionRequired[] = [];

  // Flag any at-risk dependencies that need attention
  for (const dep of project.dependencies) {
    if (dep.status === 'at-risk' || dep.status === 'blocked') {
      const prereqTask = project.tasks.find(t => t.id === dep.prerequisiteTaskId);
      const dependentTask = project.tasks.find(t => t.id === dep.dependentTaskId);
      if (!prereqTask || !dependentTask) continue;

      const prereqOwner = project.participants.find(p => p.id === prereqTask.ownerParticipantId);
      if (prereqOwner) {
        actions.push({
          participantRole: prereqOwner.role,
          tradeType: prereqOwner.tradeType,
          action: `Update status of "${prereqTask.description}"`,
          reason: `"${dependentTask.description}" is waiting on this task.`,
          urgent: dep.status === 'blocked',
        });
      }
    }
  }

  // Flag any unresolved issues
  for (const issue of project.issues) {
    if (!issue.resolved) {
      actions.push({
        participantRole: 'builder',
        tradeType: null,
        action: `Resolve issue: ${issue.description}`,
        reason: 'Open issue on the project.',
        urgent: false,
      });
    }
  }

  return actions;
}

/**
 * Build homeowner-specific alerts from the current project state.
 */
function buildHomeownerAlerts(project: MultiTradeProjectState): string[] {
  const alerts: string[] = [];

  if (project.programmeStatus === 'delayed') {
    alerts.push('One or more tasks are delayed. Check the programme for details.');
  } else if (project.programmeStatus === 'at-risk') {
    alerts.push('One or more tasks are at risk of delay. Check the programme for details.');
  }

  const openIssueCount = project.issues.filter(i => !i.resolved).length;
  if (openIssueCount > 0) {
    alerts.push(`${openIssueCount} open issue${openIssueCount > 1 ? 's' : ''} on the project.`);
  }

  return alerts;
}

/**
 * Build the overall status line for the project summary.
 */
function buildOverallStatusLine(project: MultiTradeProjectState): string {
  switch (project.programmeStatus) {
    case 'on-programme': return 'ON PROGRAMME';
    case 'at-risk':      return 'AT RISK — one or more tasks may be delayed';
    case 'delayed':      return 'DELAYED — one or more tasks are behind programme';
    case 'unknown':      return 'Programme status not yet established';
  }
}

// ─── DOWNSTREAM IMPACT SIMULATION ────────────────────────────────────────────

/**
 * A single downstream consequence of a proposed task status change.
 *
 * Describes what would happen to a dependent task or dependency
 * if the proposed change were committed.
 *
 * Never invented — derived deterministically from project state and
 * dependency rules.
 */
export interface SimulatedConsequence {
  /**
   * The type of consequence.
   *
   * 'dependency-would-become-at-risk'  — a dependency would move to at-risk
   * 'dependency-would-become-met'      — a dependency would be satisfied
   * 'dependency-would-become-blocked'  — a dependency would be blocked
   * 'task-would-be-at-risk'            — a dependent task would be at risk
   * 'programme-status-would-change'    — the overall programme status would change
   */
  type:
    | 'dependency-would-become-at-risk'
    | 'dependency-would-become-met'
    | 'dependency-would-become-blocked'
    | 'task-would-be-at-risk'
    | 'programme-status-would-change';

  /**
   * Plain-English description of the consequence.
   * Factual — never accusatory.
   */
  description: string;

  /**
   * The ID of the affected task, if applicable.
   * null when the consequence is programme-level.
   */
  affectedTaskId: string | null;

  /**
   * The ID of the affected dependency, if applicable.
   * null when the consequence is task-level or programme-level.
   */
  affectedDependencyId: string | null;

  /**
   * The severity of this consequence.
   *
   * 'blocking'  — the change would block downstream work.
   * 'risk'      — the change would put downstream work at risk.
   * 'positive'  — the change would unblock or satisfy downstream work.
   * 'neutral'   — informational only.
   */
  severity: 'blocking' | 'risk' | 'positive' | 'neutral';
}

/**
 * The result of simulating a proposed task status change.
 *
 * Describes what would happen to the project if the proposed change
 * were committed — without committing it.
 *
 * RULES:
 * - This is a read-only simulation. The project state is NOT mutated.
 * - Consequences are derived deterministically from project state and
 *   dependency rules. Nothing is invented.
 * - The caller must decide whether to commit the change using updateTaskStatus().
 * - If requiresHumanReview is true, the change should not be committed
 *   without explicit human sign-off.
 */
export interface SimulationResult {
  /**
   * The task ID that was simulated.
   */
  taskId: string;

  /**
   * The proposed new status.
   */
  proposedStatus: TaskStatus;

  /**
   * Whether the task was found in the project.
   * false when the taskId does not exist — all other fields are empty/null.
   */
  taskFound: boolean;

  /**
   * All downstream consequences of the proposed change.
   * Empty when no downstream effects are detected.
   */
  consequences: SimulatedConsequence[];

  /**
   * Whether any blocking consequences were detected.
   */
  hasBlockingConsequences: boolean;

  /**
   * Whether any risk consequences were detected.
   */
  hasRiskConsequences: boolean;

  /**
   * Whether any positive consequences were detected.
   */
  hasPositiveConsequences: boolean;

  /**
   * Whether the change would affect the overall programme status.
   */
  wouldChangeProgrammeStatus: boolean;

  /**
   * The projected programme status after the change, if it would change.
   * null when the programme status would not change.
   */
  projectedProgrammeStatus: ProjectProgrammeStatus | null;

  /**
   * Whether this change requires human review before committing.
   *
   * true when:
   * - blocking consequences are detected
   * - the programme status would change to 'delayed' or 'at-risk'
   */
  requiresHumanReview: boolean;

  /**
   * Plain-English summary of the simulation result.
   * null when no consequences were detected.
   */
  summary: string | null;
}

/**
 * Simulate the downstream impact of a proposed task status change.
 *
 * Calculates what would happen to dependent tasks, dependencies, and the
 * overall programme status if the proposed change were committed — without
 * committing it.
 *
 * This is a pure function. The project state is NOT mutated.
 * The caller must decide whether to commit using updateTaskStatus().
 *
 * RULES:
 * - Never invents consequences.
 * - Never commits the change.
 * - Never raises issues or records events.
 * - Returns taskFound: false when the taskId does not exist.
 *
 * @param project        The current project state (not mutated)
 * @param taskId         The task whose status change is being simulated
 * @param proposedStatus The proposed new status
 */
export function simulateTaskStatusChange(
  project: MultiTradeProjectState,
  taskId: string,
  proposedStatus: TaskStatus,
): SimulationResult {
  const task = project.tasks.find(t => t.id === taskId);

  if (!task) {
    return {
      taskId,
      proposedStatus,
      taskFound: false,
      consequences: [],
      hasBlockingConsequences: false,
      hasRiskConsequences: false,
      hasPositiveConsequences: false,
      wouldChangeProgrammeStatus: false,
      projectedProgrammeStatus: null,
      requiresHumanReview: false,
      summary: null,
    };
  }

  const consequences: SimulatedConsequence[] = [];

  // Simulate the task with the proposed status (without mutating the project)
  const simulatedTask: ProjectTask = { ...task, status: proposedStatus };
  const simulatedTasks = project.tasks.map(t => t.id === taskId ? simulatedTask : t);

  // Evaluate each dependency that involves this task as a prerequisite
  for (const dep of project.dependencies) {
    if (dep.prerequisiteTaskId !== taskId) continue;

    const dependentTask = project.tasks.find(t => t.id === dep.dependentTaskId);
    if (!dependentTask) continue;

    // What would the dependency status become?
    let projectedDepStatus: DependencyStatus = dep.status;

    if (proposedStatus === 'completed') {
      projectedDepStatus = 'met';
    } else if (proposedStatus === 'cancelled') {
      projectedDepStatus = 'blocked';
    } else if (proposedStatus === 'delayed' || proposedStatus === 'blocked') {
      projectedDepStatus = 'at-risk';
    } else if (proposedStatus === 'not-started' || proposedStatus === 'in-progress') {
      projectedDepStatus = 'pending';
    }

    if (projectedDepStatus === dep.status) continue; // No change

    let consequenceType: SimulatedConsequence['type'];
    let severity: SimulatedConsequence['severity'];

    switch (projectedDepStatus) {
      case 'met':
        consequenceType = 'dependency-would-become-met';
        severity = 'positive';
        break;
      case 'blocked':
        consequenceType = 'dependency-would-become-blocked';
        severity = 'blocking';
        break;
      case 'at-risk':
        consequenceType = 'dependency-would-become-at-risk';
        severity = 'risk';
        break;
      default:
        consequenceType = 'dependency-would-become-at-risk';
        severity = 'neutral';
    }

    consequences.push({
      type: consequenceType,
      description:
        `"${dependentTask.description}" dependency would become ${projectedDepStatus} ` +
        `because "${task.description}" would be ${proposedStatus}. ${dep.description}`,
      affectedTaskId: dep.dependentTaskId,
      affectedDependencyId: dep.id,
      severity,
    });

    // If the dependency would become at-risk or blocked, flag the dependent task
    if (projectedDepStatus === 'at-risk' || projectedDepStatus === 'blocked') {
      consequences.push({
        type: 'task-would-be-at-risk',
        description:
          `"${dependentTask.description}" would be ${projectedDepStatus === 'blocked' ? 'blocked' : 'at risk'} ` +
          `due to the proposed change to "${task.description}".`,
        affectedTaskId: dep.dependentTaskId,
        affectedDependencyId: dep.id,
        severity: projectedDepStatus === 'blocked' ? 'blocking' : 'risk',
      });
    }
  }

  // Simulate the programme status after the change
  const currentProgrammeStatus = project.programmeStatus;
  const projectedProgrammeStatus = calculateProgrammeStatus(simulatedTasks, project.dependencies);
  const wouldChangeProgrammeStatus = projectedProgrammeStatus !== currentProgrammeStatus;

  if (wouldChangeProgrammeStatus) {
    const severity: SimulatedConsequence['severity'] =
      projectedProgrammeStatus === 'on-programme' ? 'positive' :
      projectedProgrammeStatus === 'delayed' ? 'blocking' :
      'risk';

    consequences.push({
      type: 'programme-status-would-change',
      description:
        `Overall programme status would change from "${currentProgrammeStatus}" ` +
        `to "${projectedProgrammeStatus}".`,
      affectedTaskId: null,
      affectedDependencyId: null,
      severity,
    });
  }

  const hasBlockingConsequences = consequences.some(c => c.severity === 'blocking');
  const hasRiskConsequences = consequences.some(c => c.severity === 'risk');
  const hasPositiveConsequences = consequences.some(c => c.severity === 'positive');

  const requiresHumanReview =
    hasBlockingConsequences ||
    projectedProgrammeStatus === 'delayed' ||
    projectedProgrammeStatus === 'at-risk';

  // Build summary
  let summary: string | null = null;
  if (consequences.length > 0) {
    const lines: string[] = [
      `Simulated: "${task.description}" → ${proposedStatus}.`,
    ];
    if (hasBlockingConsequences) {
      lines.push(`${consequences.filter(c => c.severity === 'blocking').length} blocking consequence(s) detected.`);
    }
    if (hasRiskConsequences) {
      lines.push(`${consequences.filter(c => c.severity === 'risk').length} risk consequence(s) detected.`);
    }
    if (hasPositiveConsequences) {
      lines.push(`${consequences.filter(c => c.severity === 'positive').length} positive consequence(s) detected.`);
    }
    if (wouldChangeProgrammeStatus) {
      lines.push(`Programme status would change to: ${projectedProgrammeStatus}.`);
    }
    if (requiresHumanReview) {
      lines.push('Human review required before committing this change.');
    }
    summary = lines.join(' ');
  }

  return {
    taskId,
    proposedStatus,
    taskFound: true,
    consequences,
    hasBlockingConsequences,
    hasRiskConsequences,
    hasPositiveConsequences,
    wouldChangeProgrammeStatus,
    projectedProgrammeStatus: wouldChangeProgrammeStatus ? projectedProgrammeStatus : null,
    requiresHumanReview,
    summary,
  };
}
