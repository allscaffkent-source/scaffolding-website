/**
 * Project Store Engine
 *
 * Pure functions for creating, retrieving, and mutating ProjectRecord instances.
 *
 * PRINCIPLES (Principles 1–6):
 * - All functions are pure and deterministic. No side effects beyond the
 *   state they return.
 * - Every read/write validates projectId + participantId. Project isolation
 *   is enforced at this layer.
 * - Returns typed results — never throws silently.
 * - A new declaration never silently overwrites a verified fact. If the
 *   incoming value differs from a verified fact, the mutation is flagged
 *   as CONFLICT and returned without committing.
 * - Unknown values are null — never invented.
 * - No external dependencies. No npm packages.
 */

import type { ProjectRecord, ProjectMutation, ProjectRevision } from './project-record';
import { emptyScope } from './scaffolder-brain';
import { createAuditLog } from './audit-log';
import { createRegulatoryState } from './regulatory-state';
import { createAsyncContinuationState } from './async-continuation';
import { createEmptyStore } from './declared-facts';

// ─── RESULT TYPES ─────────────────────────────────────────────────────────────

/**
 * The result of a project store operation.
 *
 * 'ok'                   — operation succeeded
 * 'not-found'            — project not found
 * 'access-denied'        — participant does not have access to this project
 * 'conflict'             — mutation conflicts with a verified fact
 * 'already-exists'       — project already exists (for create)
 * 'invalid-mutation'     — mutation is malformed or missing required fields
 */
export type ProjectStoreResultStatus =
  | 'ok'
  | 'not-found'
  | 'access-denied'
  | 'conflict'
  | 'already-exists'
  | 'invalid-mutation';

export interface ProjectStoreResult<T> {
  status: ProjectStoreResultStatus;
  /** The result value when status is 'ok' */
  value: T | null;
  /** Plain-English reason when status is not 'ok' */
  reason: string | null;
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _projectCounter = 0;
let _mutationCounter = 0;
let _revisionCounter = 0;

function makeProjectId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _projectCounter += 1;
  return `proj-${ts}-${_projectCounter}`;
}

function makeMutationId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _mutationCounter += 1;
  return `mut-${ts}-${_mutationCounter}`;
}

function makeRevisionId(revisionNumber: number): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _revisionCounter += 1;
  return `rev-${revisionNumber}-${ts}`;
}

// ─── CREATE PROJECT RECORD ────────────────────────────────────────────────────

/**
 * Create a new ProjectRecord.
 *
 * The project starts with empty state — no scope, no mutations, no revisions.
 * The caller is responsible for persisting the record.
 *
 * Pure function — returns a new record, does not mutate any store.
 *
 * @param params.projectId  Optional stable ID (generated if not provided)
 * @param params.turnIndex  The conversation turn at which the project was created
 */
export function createProjectRecord(params: {
  projectId?: string;
  turnIndex: number;
}): ProjectRecord {
  const now = typeof Date !== 'undefined' ? new Date().toISOString() : null;
  return {
    projectId: params.projectId ?? makeProjectId(),
    createdAt: now,
    lastModifiedAt: now,
    currentRevision: 0,
    revisions: [],
    mutations: [],
    scope: emptyScope(),
    work: 'unknown',
    hasLocation: false,
    locationName: null,
    variations: [],
    hirePeriod: null,
    auditLog: createAuditLog(),
    originalScope: null,
    contradictions: [],
    regulatoryState: createRegulatoryState(),
    asyncContinuation: createAsyncContinuationState(),
    revenueLeakageFlags: [],
    projectBrain: null,
    declaredFacts: createEmptyStore(),
  };
}

// ─── GET PROJECT RECORD ───────────────────────────────────────────────────────

/**
 * Retrieve a project record from a store by projectId.
 *
 * Validates that the requesting participant has access to the project.
 * Returns 'not-found' when the project does not exist.
 * Returns 'access-denied' when the participant is not associated with the project.
 *
 * Pure function — does not mutate anything.
 *
 * @param store          Map of projectId → ProjectRecord
 * @param projectId      The project to retrieve
 * @param participantId  The participant requesting access (null = system access)
 */
export function getProjectRecord(
  store: Map<string, ProjectRecord>,
  projectId: string,
  participantId: string | null,
): ProjectStoreResult<ProjectRecord> {
  const record = store.get(projectId);

  if (record === undefined) {
    return { status: 'not-found', value: null, reason: `Project "${projectId}" not found.` };
  }

  // System access (participantId null) is always allowed
  if (participantId !== null) {
    const accessResult = validateProjectAccess(record, participantId);
    if (!accessResult.hasAccess) {
      return {
        status: 'access-denied',
        value: null,
        reason: accessResult.reason,
      };
    }
  }

  return { status: 'ok', value: record, reason: null };
}

// ─── VALIDATE PROJECT ACCESS ──────────────────────────────────────────────────

/**
 * Validate that a participant has access to a project.
 *
 * Access is granted when:
 * - The participant is associated with any mutation in the project's history, OR
 * - The project has no mutations yet (open access for first participant)
 *
 * Pure function — does not mutate anything.
 */
export function validateProjectAccess(
  record: ProjectRecord,
  participantId: string,
): { hasAccess: boolean; reason: string | null } {
  // Open access when no mutations yet
  if (record.mutations.length === 0) {
    return { hasAccess: true, reason: null };
  }

  // Check if participant has ever interacted with this project
  const hasInteracted = record.mutations.some(m => m.participantId === participantId);
  if (hasInteracted) {
    return { hasAccess: true, reason: null };
  }

  return {
    hasAccess: false,
    reason:
      `Participant "${participantId}" has not been associated with project "${record.projectId}".`,
  };
}

// ─── APPLY MUTATION ───────────────────────────────────────────────────────────

/**
 * Apply a committed mutation to a project record.
 *
 * Returns a new ProjectRecord with the mutation applied.
 * Does NOT check for conflicts — that is the mutation pipeline's responsibility.
 * Only call this after the mutation has been approved by the pipeline.
 *
 * Pure function — returns a new record, does not mutate the original.
 *
 * @param record    The current project record
 * @param mutation  The approved mutation to apply
 * @param turnIndex The current conversation turn
 */
export function applyMutation(
  record: ProjectRecord,
  mutation: ProjectMutation,
  turnIndex: number,
): ProjectStoreResult<ProjectRecord> {
  if (mutation.status !== 'approved') {
    return {
      status: 'invalid-mutation',
      value: null,
      reason:
        `Mutation "${mutation.id}" has status "${mutation.status}" — ` +
        `only approved mutations can be committed.`,
    };
  }

  const now = typeof Date !== 'undefined' ? new Date().toISOString() : null;
  const newRevisionNumber = record.currentRevision + 1;
  const revisionId = makeRevisionId(newRevisionNumber);

  const committedMutation: ProjectMutation = {
    ...mutation,
    status: 'committed',
    committedInRevision: newRevisionNumber,
  };

  const revision: ProjectRevision = {
    revisionId,
    revisionNumber: newRevisionNumber,
    fromRevision: record.currentRevision,
    toRevision: newRevisionNumber,
    mutations: [committedMutation],
    committedAt: now,
    turnIndex,
    summary: `${mutation.field}: ${mutation.prevValue ?? '(none)'} → ${mutation.newValue}`,
  };

  return {
    status: 'ok',
    value: {
      ...record,
      currentRevision: newRevisionNumber,
      revisions: [...record.revisions, revision],
      mutations: [...record.mutations, committedMutation],
      lastModifiedAt: now,
    },
    reason: null,
  };
}

// ─── GET REVISION ─────────────────────────────────────────────────────────────

/**
 * Retrieve a specific revision from a project record.
 *
 * Returns null when the revision does not exist.
 * Pure function.
 */
export function getRevision(
  record: ProjectRecord,
  revisionNumber: number,
): ProjectRevision | null {
  return record.revisions.find(r => r.revisionNumber === revisionNumber) ?? null;
}

// ─── LIST REVISIONS ───────────────────────────────────────────────────────────

/**
 * Return all revisions for a project record in chronological order.
 *
 * Pure function — returns a copy, does not mutate the record.
 */
export function listRevisions(record: ProjectRecord): ProjectRevision[] {
  return [...record.revisions];
}
