/**
 * Controlled Mutation Pipeline
 *
 * Every state change to a ProjectRecord must pass through this pipeline.
 * No direct mutation of ProjectRecord fields is permitted outside this module.
 *
 * PIPELINE STAGES:
 *   1. proposeMutation()   — create a mutation record in 'proposed' state
 *   2. simulateMutation()  — compute downstream consequences (no commit)
 *   3. evaluateInterception() — check whether human review is required
 *   4. commitMutation()    — write to ProjectRecord + audit log + revision
 *      OR
 *      rejectMutation()   — record rejection reason, do not apply
 *
 * CONFLICT DETECTION:
 * If a field already has a verified fact and the new value differs,
 * the mutation is flagged as CONFLICT and returned in 'held' status.
 * It is NOT auto-committed. The caller must surface the conflict to a human.
 *
 * PRINCIPLES (Principles 3–6):
 * - The AI must not directly control verified state.
 * - Declared vs Verified: a declaration does not become verified automatically.
 * - Conflicts are recorded, not resolved by the system.
 * - Deterministic: given the same inputs, the same result is always produced.
 * - No external dependencies. No npm packages. Pure functions only.
 */

import type { ProjectRecord, ProjectMutation, MutationStatus } from './project-record';
import type { ConversationSession } from './conversation-context';
import type { FactProvenance, VerificationStatus } from './provenance';
import { applyMutation } from './project-store';
import { evaluateInterception } from './interception';
import { appendAuditEvent } from './audit-log';
import { simulateTaskStatusChange } from './project-brain';
import type { TaskStatus } from './project-brain-types';

// ─── PIPELINE RESULT ──────────────────────────────────────────────────────────

/**
 * The result of a pipeline operation.
 */
export type PipelineResultStatus =
  | 'ok'
  | 'conflict'
  | 'held-for-interception'
  | 'rejected'
  | 'invalid';

export interface PipelineResult {
  status: PipelineResultStatus;
  /** The mutation after this pipeline stage */
  mutation: ProjectMutation;
  /** Plain-English reason when status is not 'ok' */
  reason: string | null;
  /** Simulated consequences (populated after simulateMutation) */
  consequences: string[];
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _pipelineCounter = 0;

function makeMutationId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _pipelineCounter += 1;
  return `mut-${ts}-${_pipelineCounter}`;
}

// ─── STAGE 1: PROPOSE MUTATION ────────────────────────────────────────────────

/**
 * Stage 1: Propose a mutation.
 *
 * Creates a mutation record in 'proposed' state.
 * Does NOT apply the mutation to the project record.
 * Does NOT check for conflicts yet.
 *
 * Pure function — returns a new mutation, does not mutate anything.
 *
 * @param params.projectId      The project to mutate
 * @param params.participantId  The participant proposing the mutation
 * @param params.channelId      The channel through which the mutation arrived
 * @param params.field          The field being changed (dot notation)
 * @param params.prevValue      The previous value (null if first assignment)
 * @param params.newValue       The proposed new value
 * @param params.reason         Plain-English reason for the mutation
 * @param params.factStatus     Whether the new value is declared or verified
 * @param params.provenance     Full provenance record
 */
export function proposeMutation(params: {
  projectId: string;
  participantId: string | null;
  channelId: string | null;
  field: string;
  prevValue: string | null;
  newValue: string;
  reason: string;
  factStatus: VerificationStatus;
  provenance: FactProvenance;
}): ProjectMutation {
  return {
    id: makeMutationId(),
    projectId: params.projectId,
    participantId: params.participantId,
    channelId: params.channelId,
    timestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
    field: params.field,
    prevValue: params.prevValue,
    newValue: params.newValue,
    reason: params.reason,
    factStatus: params.factStatus,
    provenance: params.provenance,
    status: 'proposed',
    conflictStatus: 'unknown',
    conflictDescription: null,
    committedInRevision: null,
    simulatedConsequences: [],
  };
}

// ─── STAGE 2: SIMULATE MUTATION ───────────────────────────────────────────────

/**
 * Stage 2: Simulate the downstream consequences of a mutation.
 *
 * For task-status mutations on a project with an active project brain,
 * calls simulateTaskStatusChange() to compute dependency consequences.
 * For other mutations, returns the mutation unchanged with an empty
 * consequences list.
 *
 * Does NOT commit the mutation. Does NOT mutate the project record.
 * Pure function.
 *
 * @param record    The current project record
 * @param mutation  The proposed mutation (must be in 'proposed' state)
 */
export function simulateMutation(
  record: ProjectRecord,
  mutation: ProjectMutation,
): PipelineResult {
  if (mutation.status !== 'proposed') {
    return {
      status: 'invalid',
      mutation,
      reason: `Cannot simulate mutation with status "${mutation.status}".`,
      consequences: [],
    };
  }

  const consequences: string[] = [];

  // Simulate task-status changes through the project brain
  if (
    record.projectBrain !== null &&
    mutation.field.startsWith('task.') &&
    mutation.field.endsWith('.status')
  ) {
    const taskId = mutation.field.split('.')[1];
    const proposedStatus = mutation.newValue as TaskStatus;
    const simResult = simulateTaskStatusChange(record.projectBrain, taskId, proposedStatus);

    for (const consequence of simResult.consequences) {
      consequences.push(consequence.description);
    }

    if (simResult.requiresHumanReview) {
      consequences.push(
        'This change requires human review before it can be committed.',
      );
    }
  }

  const simulatedMutation: ProjectMutation = {
    ...mutation,
    status: 'simulated',
    simulatedConsequences: consequences,
  };

  return {
    status: 'ok',
    mutation: simulatedMutation,
    reason: null,
    consequences,
  };
}

// ─── CONFLICT DETECTION ───────────────────────────────────────────────────────

/**
 * Check whether a mutation conflicts with an existing verified fact.
 *
 * A conflict exists when:
 * - The field has a verified fact in the declared facts store, AND
 * - The new value differs from the verified value.
 *
 * Returns the mutation with conflictStatus set.
 * Pure function — does not mutate anything.
 */
export function detectMutationConflict(
  record: ProjectRecord,
  mutation: ProjectMutation,
): ProjectMutation {
  // Find any verified fact for this field
  const verifiedFact = record.declaredFacts.facts.find(
    f =>
      f.factType === mutation.field &&
      f.status === 'verified' &&
      f.verifiedValue !== null,
  );

  if (verifiedFact === undefined || verifiedFact.verifiedValue === null) {
    return { ...mutation, conflictStatus: 'none', conflictDescription: null };
  }

  if (verifiedFact.verifiedValue === mutation.newValue) {
    return { ...mutation, conflictStatus: 'none', conflictDescription: null };
  }

  return {
    ...mutation,
    conflictStatus: 'conflict',
    status: 'held',
    conflictDescription:
      `Field "${mutation.field}" has a verified value of ` +
      `"${verifiedFact.verifiedValue}" but the new declaration is ` +
      `"${mutation.newValue}". Human resolution required.`,
  };
}

// ─── STAGE 3: EVALUATE INTERCEPTION ──────────────────────────────────────────

/**
 * Stage 3: Evaluate whether human-in-the-loop interception is required.
 *
 * Runs conflict detection first. If a conflict is found, returns 'conflict'
 * without calling evaluateInterception.
 *
 * If no conflict, calls evaluateInterception() on the current session state.
 * If interception is required, returns 'held-for-interception'.
 * If no interception, returns the mutation in 'approved' state.
 *
 * Pure function — does not mutate anything.
 *
 * @param record    The current project record
 * @param mutation  The mutation to evaluate (proposed or simulated)
 * @param session   The current conversation session (for interception evaluation)
 * @param turnIndex The current turn index
 */
export function evaluateMutation(
  record: ProjectRecord,
  mutation: ProjectMutation,
  session: ConversationSession,
  turnIndex: number,
): PipelineResult {
  if (mutation.status !== 'proposed' && mutation.status !== 'simulated') {
    return {
      status: 'invalid',
      mutation,
      reason: `Cannot evaluate mutation with status "${mutation.status}".`,
      consequences: mutation.simulatedConsequences,
    };
  }

  // Conflict detection
  const afterConflictCheck = detectMutationConflict(record, mutation);
  if (afterConflictCheck.conflictStatus === 'conflict') {
    return {
      status: 'conflict',
      mutation: afterConflictCheck,
      reason: afterConflictCheck.conflictDescription,
      consequences: afterConflictCheck.simulatedConsequences,
    };
  }

  // Interception evaluation
  const interceptionResult = evaluateInterception(session, turnIndex);
  if (interceptionResult.shouldIntercept) {
    const heldMutation: ProjectMutation = {
      ...afterConflictCheck,
      status: 'held',
    };
    return {
      status: 'held-for-interception',
      mutation: heldMutation,
      reason:
        interceptionResult.primaryTrigger?.description ??
        'Human review required before this mutation can be committed.',
      consequences: heldMutation.simulatedConsequences,
    };
  }

  // Approved
  const approvedMutation: ProjectMutation = {
    ...afterConflictCheck,
    status: 'approved',
  };

  return {
    status: 'ok',
    mutation: approvedMutation,
    reason: null,
    consequences: approvedMutation.simulatedConsequences,
  };
}

// ─── STAGE 4a: COMMIT MUTATION ────────────────────────────────────────────────

/**
 * Stage 4a: Commit an approved mutation to the project record.
 *
 * Applies the mutation via applyMutation(), appends an audit event,
 * and increments the revision counter.
 *
 * Returns the updated ProjectRecord.
 * Pure function — returns a new record, does not mutate the original.
 *
 * @param record    The current project record
 * @param mutation  The approved mutation to commit
 * @param turnIndex The current conversation turn
 */
export function commitMutation(
  record: ProjectRecord,
  mutation: ProjectMutation,
  turnIndex: number,
): { record: ProjectRecord; mutation: ProjectMutation } | { error: string } {
  const result = applyMutation(record, mutation, turnIndex);

  if (result.status !== 'ok' || result.value === null) {
    return { error: result.reason ?? 'Failed to apply mutation.' };
  }

  const updatedRecord = result.value;

  // Append audit event
  appendAuditEvent(updatedRecord.auditLog, {
    type: 'scope-updated',
    turnIndex,
    source: 'system',
    description:
      `Mutation committed: ${mutation.field} → ${mutation.newValue}. ` +
      `Revision ${updatedRecord.currentRevision}.`,
    data: {
      mutationId: mutation.id,
      field: mutation.field,
      prevValue: mutation.prevValue,
      newValue: mutation.newValue,
      revision: updatedRecord.currentRevision,
    },
  });

  const committedMutation: ProjectMutation = {
    ...mutation,
    status: 'committed' as MutationStatus,
    committedInRevision: updatedRecord.currentRevision,
  };

  return { record: updatedRecord, mutation: committedMutation };
}

// ─── STAGE 4b: REJECT MUTATION ────────────────────────────────────────────────

/**
 * Stage 4b: Reject a proposed mutation.
 *
 * Records the rejection reason. Does NOT apply the mutation.
 * Pure function — returns a new mutation record, does not mutate anything.
 *
 * @param mutation  The mutation to reject
 * @param reason    Plain-English reason for the rejection
 */
export function rejectMutation(
  mutation: ProjectMutation,
  reason: string,
): ProjectMutation {
  return {
    ...mutation,
    status: 'rejected',
    conflictDescription: reason,
  };
}
