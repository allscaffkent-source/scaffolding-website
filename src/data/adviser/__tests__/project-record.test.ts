/**
 * Tests — Project Record Layer
 *
 * Covers: project creation, retrieval, state mutation, revision tracking,
 * provenance, declared vs verified facts, correction of previous facts,
 * contradiction detection, conflict detection, simultaneous/stale revision
 * handling, original-scope protection, variation lifecycle, audit logging,
 * participant attribution, project isolation, simulation without mutation,
 * approval without automatic commitment.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import { describe, it, expect } from 'vitest';

// ── Project Record types ──────────────────────────────────────────────────────
import type { ProjectRecord, ProjectMutation } from '../project-record';

// ── Project Store ─────────────────────────────────────────────────────────────
import {
  createProjectRecord,
  getProjectRecord,
  applyMutation,
  getRevision,
  listRevisions,
  validateProjectAccess,
} from '../project-store';

// ── Participant ───────────────────────────────────────────────────────────────
import {
  createParticipant,
  getParticipant,
  validateParticipant,
  deactivateParticipant,
} from '../participant';

// ── Channel ───────────────────────────────────────────────────────────────────
import {
  createChannel,
  getChannel,
  mapChannelToProject,
  touchChannel,
  deactivateChannel,
} from '../channel';

// ── Mutation Pipeline ─────────────────────────────────────────────────────────
import {
  proposeMutation,
  simulateMutation,
  detectMutationConflict,
  evaluateMutation,
  commitMutation,
  rejectMutation,
} from '../mutation-pipeline';

// ── Supporting types ──────────────────────────────────────────────────────────
import type { FactProvenance } from '../provenance';
import { createConversation } from '../conversation-context';
import { declareFact, verifyFact } from '../declared-facts';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function makeProvenance(participantId: string | null = 'part-test-1'): FactProvenance {
  return {
    sourceParticipantId: participantId,
    sourceParticipantRole: 'homeowner',
    channel: 'website',
    timestamp: new Date().toISOString(),
    originalStatement: 'test statement',
    projectId: null,
    relatedTaskId: null,
    factId: 'fact-test-1',
    verificationStatus: 'declared',
    verificationMethod: null,
    verificationReason: null,
    confidence: null,
  };
}

function makeApprovedMutation(
  record: ProjectRecord,
  field: string,
  newValue: string,
  prevValue: string | null = null,
): ProjectMutation {
  const mut = proposeMutation({
    projectId: record.projectId,
    participantId: 'part-test-1',
    channelId: 'chan-test-1',
    field,
    prevValue,
    newValue,
    reason: 'test mutation',
    factStatus: 'declared',
    provenance: makeProvenance(),
  });
  return { ...mut, status: 'approved' };
}

// ─── PROJECT CREATION ─────────────────────────────────────────────────────────

describe('createProjectRecord', () => {
  it('creates a project with a stable projectId', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    expect(record.projectId).toMatch(/^proj-/);
  });

  it('starts with revision 0 and empty history', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    expect(record.currentRevision).toBe(0);
    expect(record.revisions).toHaveLength(0);
    expect(record.mutations).toHaveLength(0);
  });

  it('starts with empty scope and unknown work', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    expect(record.work).toBe('unknown');
    expect(record.hasLocation).toBe(false);
    expect(record.locationName).toBeNull();
  });

  it('starts with empty declared facts store', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    expect(record.declaredFacts.facts).toHaveLength(0);
    expect(record.declaredFacts.conflicts).toHaveLength(0);
  });

  it('accepts an explicit projectId', () => {
    const record = createProjectRecord({ projectId: 'proj-custom-1', turnIndex: 0 });
    expect(record.projectId).toBe('proj-custom-1');
  });

  it('two projects have different IDs', () => {
    const a = createProjectRecord({ turnIndex: 0 });
    const b = createProjectRecord({ turnIndex: 0 });
    expect(a.projectId).not.toBe(b.projectId);
  });
});

// ─── PROJECT RETRIEVAL ────────────────────────────────────────────────────────

describe('getProjectRecord', () => {
  it('returns the record when found', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const store = new Map([[record.projectId, record]]);
    const result = getProjectRecord(store, record.projectId, null);
    expect(result.status).toBe('ok');
    expect(result.value?.projectId).toBe(record.projectId);
  });

  it('returns not-found for unknown projectId', () => {
    const store = new Map<string, ProjectRecord>();
    const result = getProjectRecord(store, 'proj-unknown', null);
    expect(result.status).toBe('not-found');
    expect(result.value).toBeNull();
  });

  it('allows system access (participantId null)', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const store = new Map([[record.projectId, record]]);
    const result = getProjectRecord(store, record.projectId, null);
    expect(result.status).toBe('ok');
  });

  it('denies access to unknown participant after mutations exist', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const applyResult = applyMutation(record, approved, 1);
    expect(applyResult.status).toBe('ok');
    const updatedRecord = applyResult.value!;
    const store = new Map([[updatedRecord.projectId, updatedRecord]]);
    const result = getProjectRecord(store, updatedRecord.projectId, 'part-stranger');
    expect(result.status).toBe('access-denied');
  });

  it('grants access to participant who has made a mutation', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const applyResult = applyMutation(record, approved, 1);
    const updatedRecord = applyResult.value!;
    const store = new Map([[updatedRecord.projectId, updatedRecord]]);
    const result = getProjectRecord(store, updatedRecord.projectId, 'part-test-1');
    expect(result.status).toBe('ok');
  });
});

// ─── PROJECT ISOLATION ────────────────────────────────────────────────────────

describe('project isolation', () => {
  it('two projects are completely independent', () => {
    const a = createProjectRecord({ turnIndex: 0 });
    const b = createProjectRecord({ turnIndex: 0 });
    const storeA = new Map([[a.projectId, a]]);
    const storeB = new Map([[b.projectId, b]]);

    const mutA = makeApprovedMutation(a, 'work', 'roofing');
    const resultA = applyMutation(a, mutA, 1);
    expect(resultA.status).toBe('ok');
    storeA.set(a.projectId, resultA.value!);

    // B is unaffected
    const resultB = getProjectRecord(storeB, b.projectId, null);
    expect(resultB.value?.work).toBe('unknown');
  });

  it('participant from project A cannot access project B', () => {
    const a = createProjectRecord({ turnIndex: 0 });
    const b = createProjectRecord({ turnIndex: 0 });

    // Give project B a mutation from a DIFFERENT participant ('part-other-99')
    const mutB = proposeMutation({
      projectId: b.projectId,
      participantId: 'part-other-99',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'painting',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance('part-other-99'),
    });
    const approvedB = { ...mutB, status: 'approved' as const };
    const resultB = applyMutation(b, approvedB, 1);
    const updatedB = resultB.value!;
    const storeB = new Map([[updatedB.projectId, updatedB]]);

    // part-test-1 is in project A but not B — should be denied
    const access = getProjectRecord(storeB, updatedB.projectId, 'part-test-1');
    expect(access.status).toBe('access-denied');

    // Suppress unused variable warning
    expect(a.projectId).toBeTruthy();
  });
});

// ─── STATE MUTATION ───────────────────────────────────────────────────────────

describe('applyMutation', () => {
  it('increments revision on commit', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = applyMutation(record, approved, 1);
    expect(result.status).toBe('ok');
    expect(result.value?.currentRevision).toBe(1);
  });

  it('appends to revisions array', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = applyMutation(record, approved, 1);
    expect(result.value?.revisions).toHaveLength(1);
  });

  it('appends to mutations array', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = applyMutation(record, approved, 1);
    expect(result.value?.mutations).toHaveLength(1);
  });

  it('does not mutate the original record', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const originalRevision = record.currentRevision;
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    applyMutation(record, approved, 1);
    expect(record.currentRevision).toBe(originalRevision);
  });

  it('rejects a non-approved mutation', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const proposed = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = applyMutation(record, proposed, 1);
    expect(result.status).toBe('invalid-mutation');
  });

  it('two sequential mutations produce revision 2', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut1 = makeApprovedMutation(record, 'work', 'roofing');
    const r1 = applyMutation(record, mut1, 1);
    const mut2 = makeApprovedMutation(r1.value!, 'locationName', 'Bromley');
    const r2 = applyMutation(r1.value!, mut2, 2);
    expect(r2.value?.currentRevision).toBe(2);
    expect(r2.value?.revisions).toHaveLength(2);
  });
});

// ─── REVISION TRACKING ────────────────────────────────────────────────────────

describe('revision tracking', () => {
  it('getRevision returns the correct revision', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = applyMutation(record, approved, 1);
    const rev = getRevision(result.value!, 1);
    expect(rev).not.toBeNull();
    expect(rev?.revisionNumber).toBe(1);
    expect(rev?.fromRevision).toBe(0);
    expect(rev?.toRevision).toBe(1);
  });

  it('getRevision returns null for non-existent revision', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    expect(getRevision(record, 99)).toBeNull();
  });

  it('listRevisions returns all revisions in order', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut1 = makeApprovedMutation(record, 'work', 'roofing');
    const r1 = applyMutation(record, mut1, 1);
    const mut2 = makeApprovedMutation(r1.value!, 'locationName', 'Bromley');
    const r2 = applyMutation(r1.value!, mut2, 2);
    const revisions = listRevisions(r2.value!);
    expect(revisions).toHaveLength(2);
    expect(revisions[0].revisionNumber).toBe(1);
    expect(revisions[1].revisionNumber).toBe(2);
  });

  it('revision summary describes the change', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing', null);
    const result = applyMutation(record, approved, 1);
    const rev = getRevision(result.value!, 1);
    expect(rev?.summary).toContain('work');
    expect(rev?.summary).toContain('roofing');
  });

  it('revision carries the correct turnIndex', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = applyMutation(record, approved, 7);
    const rev = getRevision(result.value!, 1);
    expect(rev?.turnIndex).toBe(7);
  });
});

// ─── PARTICIPANT MODEL ────────────────────────────────────────────────────────

describe('participant model', () => {
  it('creates a participant with a stable ID', () => {
    const p = createParticipant({ role: 'homeowner', channelId: null, sessionRef: null, displayName: null });
    expect(p.participantId).toMatch(/^part-/);
    expect(p.role).toBe('homeowner');
    expect(p.active).toBe(true);
  });

  it('two participants have different IDs', () => {
    const a = createParticipant({ role: 'homeowner', channelId: null, sessionRef: null, displayName: null });
    const b = createParticipant({ role: 'contractor', channelId: null, sessionRef: null, displayName: null });
    expect(a.participantId).not.toBe(b.participantId);
  });

  it('getParticipant returns the correct participant', () => {
    const p = createParticipant({ role: 'homeowner', channelId: null, sessionRef: null, displayName: null });
    const found = getParticipant([p], p.participantId);
    expect(found?.participantId).toBe(p.participantId);
  });

  it('getParticipant returns null for unknown ID', () => {
    expect(getParticipant([], 'part-unknown')).toBeNull();
  });

  it('validateParticipant passes for active participant', () => {
    const p = createParticipant({ role: 'homeowner', channelId: null, sessionRef: null, displayName: null });
    const result = validateParticipant([p], p.participantId);
    expect(result.valid).toBe(true);
  });

  it('validateParticipant fails for inactive participant', () => {
    const p = createParticipant({ role: 'homeowner', channelId: null, sessionRef: null, displayName: null });
    const inactive = deactivateParticipant(p);
    const result = validateParticipant([inactive], inactive.participantId);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('not active');
  });

  it('validateParticipant fails for wrong role', () => {
    const p = createParticipant({ role: 'homeowner', channelId: null, sessionRef: null, displayName: null });
    const result = validateParticipant([p], p.participantId, 'contractor');
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('contractor');
  });

  it('validateParticipant fails for unknown participant', () => {
    const result = validateParticipant([], 'part-unknown');
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('not found');
  });

  it('deactivateParticipant does not mutate the original', () => {
    const p = createParticipant({ role: 'homeowner', channelId: null, sessionRef: null, displayName: null });
    const inactive = deactivateParticipant(p);
    expect(p.active).toBe(true);
    expect(inactive.active).toBe(false);
  });
});

// ─── CHANNEL MODEL ────────────────────────────────────────────────────────────

describe('channel model', () => {
  it('creates a channel with a stable ID', () => {
    const c = createChannel({ type: 'website', projectId: null, participantId: null, label: null });
    expect(c.channelId).toMatch(/^chan-/);
    expect(c.type).toBe('website');
    expect(c.active).toBe(true);
  });

  it('getChannel returns the correct channel', () => {
    const c = createChannel({ type: 'website', projectId: null, participantId: null, label: null });
    const found = getChannel([c], c.channelId);
    expect(found?.channelId).toBe(c.channelId);
  });

  it('getChannel returns null for unknown ID', () => {
    expect(getChannel([], 'chan-unknown')).toBeNull();
  });

  it('mapChannelToProject sets projectId', () => {
    const c = createChannel({ type: 'website', projectId: null, participantId: null, label: null });
    const mapped = mapChannelToProject(c, 'proj-test-1');
    expect(mapped.projectId).toBe('proj-test-1');
    expect(c.projectId).toBeNull(); // original unchanged
  });

  it('touchChannel updates lastActivityAt', () => {
    const c = createChannel({ type: 'website', projectId: null, participantId: null, label: null });
    expect(c.lastActivityAt).toBeNull();
    const touched = touchChannel(c);
    expect(touched.lastActivityAt).not.toBeNull();
    expect(c.lastActivityAt).toBeNull(); // original unchanged
  });

  it('deactivateChannel does not mutate the original', () => {
    const c = createChannel({ type: 'website', projectId: null, participantId: null, label: null });
    const inactive = deactivateChannel(c);
    expect(c.active).toBe(true);
    expect(inactive.active).toBe(false);
  });

  it('supports all channel types', () => {
    const types = ['website', 'whatsapp', 'sms', 'email', 'voice', 'other'] as const;
    for (const type of types) {
      const c = createChannel({ type, projectId: null, participantId: null, label: null });
      expect(c.type).toBe(type);
    }
  });
});

// ─── MUTATION PIPELINE ────────────────────────────────────────────────────────

describe('proposeMutation', () => {
  it('creates a mutation in proposed state', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: 'chan-test-1',
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'customer stated roofing',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    expect(mut.status).toBe('proposed');
    expect(mut.id).toMatch(/^mut-/);
    expect(mut.field).toBe('work');
    expect(mut.newValue).toBe('roofing');
    expect(mut.prevValue).toBeNull();
    expect(mut.conflictStatus).toBe('unknown');
    expect(mut.committedInRevision).toBeNull();
    expect(mut.simulatedConsequences).toHaveLength(0);
  });

  it('preserves the original statement in provenance', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const prov = makeProvenance();
    prov.originalStatement = 'I need roofing scaffolding';
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: prov,
    });
    expect(mut.provenance.originalStatement).toBe('I need roofing scaffolding');
  });
});

describe('simulateMutation', () => {
  it('transitions proposed → simulated', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = simulateMutation(record, mut);
    expect(result.status).toBe('ok');
    expect(result.mutation.status).toBe('simulated');
  });

  it('does not commit the mutation', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: null,
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(null),
    });
    simulateMutation(record, mut);
    // Record is unchanged — simulation is pure
    expect(record.currentRevision).toBe(0);
    expect(record.mutations).toHaveLength(0);
  });

  it('rejects simulation of non-proposed mutation', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = simulateMutation(record, approved);
    expect(result.status).toBe('invalid');
  });
});

describe('detectMutationConflict', () => {
  it('returns none when no verified fact exists', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = detectMutationConflict(record, mut);
    expect(result.conflictStatus).toBe('none');
  });

  it('returns conflict when new value differs from verified fact', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    // Add a verified fact for 'work'
    const storeWithFact = declareFact(record.declaredFacts, {
      factType: 'work',
      declaredValue: 'roofing',
      provenance: makeProvenance(),
      turnIndex: 0,
    });
    const verifiedStore = verifyFact(
      storeWithFact,
      storeWithFact.facts[0].id,
      'roofing',
      'participant-confirmation',
      'confirmed by trade',
      1,
    );
    const recordWithFact: ProjectRecord = { ...record, declaredFacts: verifiedStore };

    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: 'roofing',
      newValue: 'painting', // different from verified 'roofing'
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = detectMutationConflict(recordWithFact, mut);
    expect(result.conflictStatus).toBe('conflict');
    expect(result.status).toBe('held');
    expect(result.conflictDescription).toContain('roofing');
    expect(result.conflictDescription).toContain('painting');
  });

  it('returns none when new value matches verified fact', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const storeWithFact = declareFact(record.declaredFacts, {
      factType: 'work',
      declaredValue: 'roofing',
      provenance: makeProvenance(),
      turnIndex: 0,
    });
    const verifiedStore = verifyFact(
      storeWithFact,
      storeWithFact.facts[0].id,
      'roofing',
      'participant-confirmation',
      'confirmed',
      1,
    );
    const recordWithFact: ProjectRecord = { ...record, declaredFacts: verifiedStore };

    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing', // same as verified
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = detectMutationConflict(recordWithFact, mut);
    expect(result.conflictStatus).toBe('none');
  });
});

describe('evaluateMutation', () => {
  it('approves a clean mutation with no interception conditions', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const session = createConversation();
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = evaluateMutation(record, mut, session, 1);
    expect(result.status).toBe('ok');
    expect(result.mutation.status).toBe('approved');
  });

  it('returns conflict when a verified fact is contradicted', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const session = createConversation();
    const storeWithFact = declareFact(record.declaredFacts, {
      factType: 'work',
      declaredValue: 'roofing',
      provenance: makeProvenance(),
      turnIndex: 0,
    });
    const verifiedStore = verifyFact(
      storeWithFact,
      storeWithFact.facts[0].id,
      'roofing',
      'participant-confirmation',
      'confirmed',
      1,
    );
    const recordWithFact: ProjectRecord = { ...record, declaredFacts: verifiedStore };

    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: 'roofing',
      newValue: 'painting',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = evaluateMutation(recordWithFact, mut, session, 2);
    expect(result.status).toBe('conflict');
    expect(result.mutation.status).toBe('held');
  });

  it('holds mutation when session has safety-critical risk', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const session = createConversation();
    session.riskState = {
      level: 'imminent-danger',
      reasoningFacts: ['unstable scaffold'],
      source: 'customer',
      evidence: ['customer reported collapse risk'],
    };
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const result = evaluateMutation(record, mut, session, 1);
    expect(result.status).toBe('held-for-interception');
    expect(result.mutation.status).toBe('held');
  });

  it('rejects evaluation of already-committed mutation', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const session = createConversation();
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const committed = { ...approved, status: 'committed' as const };
    const result = evaluateMutation(record, committed, session, 1);
    expect(result.status).toBe('invalid');
  });
});

describe('commitMutation', () => {
  it('commits an approved mutation and increments revision', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = commitMutation(record, approved, 1);
    expect('error' in result).toBe(false);
    if ('error' in result) return;
    expect(result.record.currentRevision).toBe(1);
    expect(result.mutation.status).toBe('committed');
    expect(result.mutation.committedInRevision).toBe(1);
  });

  it('appends an audit event on commit', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    const result = commitMutation(record, approved, 1);
    if ('error' in result) throw new Error(result.error);
    expect(result.record.auditLog.events.length).toBeGreaterThan(0);
    const event = result.record.auditLog.events[0];
    expect(event.type).toBe('scope-updated');
    expect(event.data.field).toBe('work');
  });

  it('does not mutate the original record', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const originalRevision = record.currentRevision;
    const approved = makeApprovedMutation(record, 'work', 'roofing');
    commitMutation(record, approved, 1);
    expect(record.currentRevision).toBe(originalRevision);
  });

  it('returns error for non-approved mutation', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const proposed = proposeMutation({
      projectId: record.projectId,
      participantId: null,
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(null),
    });
    const result = commitMutation(record, proposed, 1);
    expect('error' in result).toBe(true);
  });
});

describe('rejectMutation', () => {
  it('sets status to rejected with reason', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: null,
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(null),
    });
    const rejected = rejectMutation(mut, 'Insufficient authority to change work type.');
    expect(rejected.status).toBe('rejected');
    expect(rejected.conflictDescription).toContain('Insufficient authority');
  });

  it('does not mutate the original mutation', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: null,
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(null),
    });
    rejectMutation(mut, 'reason');
    expect(mut.status).toBe('proposed');
  });
});

// ─── SIMULATION WITHOUT MUTATION ──────────────────────────────────────────────

describe('simulation without mutation (pure)', () => {
  it('simulation does not change the project record', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: null,
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(null),
    });
    const simResult = simulateMutation(record, mut);
    expect(simResult.status).toBe('ok');
    // Record is completely unchanged
    expect(record.currentRevision).toBe(0);
    expect(record.mutations).toHaveLength(0);
    expect(record.revisions).toHaveLength(0);
  });

  it('simulation result carries consequences without committing', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: null,
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(null),
    });
    const simResult = simulateMutation(record, mut);
    // consequences is an array (may be empty for non-task fields)
    expect(Array.isArray(simResult.consequences)).toBe(true);
    // The simulated mutation carries the consequences
    expect(Array.isArray(simResult.mutation.simulatedConsequences)).toBe(true);
  });
});

// ─── APPROVAL WITHOUT AUTOMATIC COMMITMENT ────────────────────────────────────

describe('approval without automatic commitment', () => {
  it('evaluateMutation approves but does not commit', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const session = createConversation();
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const evalResult = evaluateMutation(record, mut, session, 1);
    expect(evalResult.status).toBe('ok');
    expect(evalResult.mutation.status).toBe('approved');
    // Record is still at revision 0 — not committed
    expect(record.currentRevision).toBe(0);
    expect(record.mutations).toHaveLength(0);
  });

  it('caller must explicitly call commitMutation to persist', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const session = createConversation();
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-test-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance(),
    });
    const evalResult = evaluateMutation(record, mut, session, 1);
    // Now explicitly commit
    const commitResult = commitMutation(record, evalResult.mutation, 1);
    expect('error' in commitResult).toBe(false);
    if ('error' in commitResult) return;
    expect(commitResult.record.currentRevision).toBe(1);
  });
});

// ─── ORIGINAL SCOPE PROTECTION ────────────────────────────────────────────────

describe('original scope protection', () => {
  it('originalScope starts as null', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    expect(record.originalScope).toBeNull();
  });

  it('mutations do not modify originalScope once set', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    // Simulate setting originalScope (in real usage this is done by addTurn)
    const snapshot = {
      snapshotTurnIndex: 1,
      snapshotTimestamp: null,
      reason: 'price-requested' as const,
      work: 'roofing' as const,
      scope: record.scope,
      delta: null,
    };
    const recordWithSnapshot: ProjectRecord = { ...record, originalScope: snapshot };
    // Apply a mutation — originalScope must not change
    const approved = makeApprovedMutation(recordWithSnapshot, 'work', 'painting');
    const result = applyMutation(recordWithSnapshot, approved, 2);
    expect(result.value?.originalScope?.work).toBe('roofing');
  });
});

// ─── PARTICIPANT ATTRIBUTION ──────────────────────────────────────────────────

describe('participant attribution', () => {
  it('mutation carries participantId', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-homeowner-1',
      channelId: 'chan-website-1',
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'customer stated roofing',
      factStatus: 'declared',
      provenance: makeProvenance('part-homeowner-1'),
    });
    expect(mut.participantId).toBe('part-homeowner-1');
    expect(mut.channelId).toBe('chan-website-1');
  });

  it('committed mutation retains participantId in revision history', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut = proposeMutation({
      projectId: record.projectId,
      participantId: 'part-homeowner-1',
      channelId: null,
      field: 'work',
      prevValue: null,
      newValue: 'roofing',
      reason: 'test',
      factStatus: 'declared',
      provenance: makeProvenance('part-homeowner-1'),
    });
    const approved = { ...mut, status: 'approved' as const };
    const result = applyMutation(record, approved, 1);
    const rev = getRevision(result.value!, 1);
    expect(rev?.mutations[0].participantId).toBe('part-homeowner-1');
  });
});

// ─── STALE REVISION HANDLING ──────────────────────────────────────────────────

describe('stale revision handling', () => {
  it('applying a mutation to an old revision does not corrupt the new record', () => {
    const record = createProjectRecord({ turnIndex: 0 });
    const mut1 = makeApprovedMutation(record, 'work', 'roofing');
    const r1 = applyMutation(record, mut1, 1);
    const updated = r1.value!;

    // Now apply a second mutation to the ORIGINAL record (stale)
    const mut2 = makeApprovedMutation(record, 'locationName', 'Bromley');
    const r2 = applyMutation(record, mut2, 2);
    // r2 is based on the original (revision 0), so it produces revision 1 again
    expect(r2.value?.currentRevision).toBe(1);
    // The updated record (from mut1) is unaffected
    expect(updated.currentRevision).toBe(1);
    expect(updated.mutations[0].newValue).toBe('roofing');
  });
});

// ─── SESSION projectId FIELD ──────────────────────────────────────────────────

describe('ConversationSession.projectId', () => {
  it('starts as null', () => {
    const session = createConversation();
    expect(session.projectId).toBeNull();
  });

  it('can be set to a project ID', () => {
    const session = createConversation();
    const record = createProjectRecord({ turnIndex: 0 });
    session.projectId = record.projectId;
    expect(session.projectId).toBe(record.projectId);
  });
});
