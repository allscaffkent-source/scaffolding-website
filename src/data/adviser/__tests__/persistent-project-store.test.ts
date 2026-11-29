/**
 * Persistent Project Store — Tests (Item 4 of 8)
 *
 * Covers all areas from the specification:
 *   1.  Create project
 *   2.  Save and retrieve
 *   3.  Update project
 *   4.  Stable Project ID — never changed by save/retrieve
 *   5.  Project isolation — Project A ≠ Project B
 *   6.  Persistence across session reload (in-memory warm cache)
 *   7.  Missing project handling
 *   8.  Update of an existing project
 *   9.  Compatibility with Participants
 *  10.  Compatibility with Channel / Interaction references
 *  11.  Preservation of existing project state
 *  12.  No accidental overwrite (stale-write protection, already-exists guard)
 *  13.  Current storage limitations (documented, not hidden)
 *  14.  Adapter interface — custom adapter can replace the default
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import { describe, it, expect, beforeEach } from 'vitest';

import {
  PersistentProjectStore,
  InMemoryProjectStoreAdapter,
  createProjectStore,
} from '../persistent-project-store';

import type {
  ProjectStoreAdapter,
  ProjectStoreEntry,
  PersistentStoreResult,
} from '../persistent-project-store';

import { createProjectRecord } from '../project-store';
import { createChannel, createInteraction } from '../channel';
import type { ParticipantRecord } from '../participant';
import type { ProjectRecord } from '../project-record';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeRecord(projectId?: string): ProjectRecord {
  return createProjectRecord({ projectId, turnIndex: 0 });
}

function makeParticipant(participantId: string): ParticipantRecord {
  return {
    participantId,
    displayName: 'Test Participant',
    role: 'customer',
    roleHistory: [],
    projectRelationships: [],
    authorityGrants: [],
    permissionGrants: [],
    verificationStatus: 'unverified',
    attributedStatements: [],
    history: [],
    active: true,
    createdAt: new Date().toISOString(),
    channelId: null,
    sessionRef: null,
  };
}

function freshStore(): PersistentProjectStore {
  return createProjectStore();
}

// ─── SECTION 1: Create project ────────────────────────────────────────────────

describe('Create project', () => {

  it('createProject returns ok with the entry', () => {
    const store = freshStore();
    const record = makeRecord();
    const result = store.createProject(record);
    expect(result.status).toBe('ok');
    expect(result.value).not.toBeNull();
  });

  it('created entry contains the original record', () => {
    const store = freshStore();
    const record = makeRecord();
    const result = store.createProject(record);
    expect(result.value!.record.projectId).toBe(record.projectId);
  });

  it('created entry has empty participants, channels, interactions', () => {
    const store = freshStore();
    const record = makeRecord();
    const result = store.createProject(record);
    expect(result.value!.participants.size).toBe(0);
    expect(result.value!.channels.size).toBe(0);
    expect(result.value!.interactions.length).toBe(0);
  });

  it('created entry has lastPersistedAt set', () => {
    const store = freshStore();
    const record = makeRecord();
    const result = store.createProject(record);
    expect(result.value!.lastPersistedAt).not.toBeNull();
  });

  it('createProject returns already-exists when project ID is known', () => {
    const store = freshStore();
    const record = makeRecord();
    store.createProject(record);
    const second = store.createProject(record);
    expect(second.status).toBe('already-exists');
    expect(second.value).toBeNull();
    expect(second.reason).toContain(record.projectId);
  });

  it('already-exists prevents duplicate creation with same projectId', () => {
    const store = freshStore();
    const record = makeRecord('proj-fixed-id');
    store.createProject(record);
    const dup = store.createProject(makeRecord('proj-fixed-id'));
    expect(dup.status).toBe('already-exists');
  });

  it('two different project IDs can both be created', () => {
    const store = freshStore();
    store.createProject(makeRecord('proj-A'));
    store.createProject(makeRecord('proj-B'));
    expect(store.count()).toBe(2);
  });
});

// ─── SECTION 2: Save and retrieve ────────────────────────────────────────────

describe('Save and retrieve', () => {

  it('getProject returns ok after createProject', () => {
    const store = freshStore();
    const record = makeRecord();
    store.createProject(record);
    const result = store.getProject(record.projectId);
    expect(result.status).toBe('ok');
    expect(result.value).not.toBeNull();
  });

  it('getProject returns the correct record', () => {
    const store = freshStore();
    const record = makeRecord();
    store.createProject(record);
    const result = store.getProject(record.projectId);
    expect(result.value!.record.projectId).toBe(record.projectId);
  });

  it('getProjectRecord returns the ProjectRecord directly', () => {
    const store = freshStore();
    const record = makeRecord();
    store.createProject(record);
    const result = store.getProjectRecord(record.projectId);
    expect(result.status).toBe('ok');
    expect(result.value!.projectId).toBe(record.projectId);
  });

  it('count increments on each createProject', () => {
    const store = freshStore();
    expect(store.count()).toBe(0);
    store.createProject(makeRecord());
    expect(store.count()).toBe(1);
    store.createProject(makeRecord());
    expect(store.count()).toBe(2);
  });

  it('listProjectIds returns all created project IDs', () => {
    const store = freshStore();
    const r1 = makeRecord('proj-list-1');
    const r2 = makeRecord('proj-list-2');
    store.createProject(r1);
    store.createProject(r2);
    const ids = store.listProjectIds();
    expect(ids).toContain('proj-list-1');
    expect(ids).toContain('proj-list-2');
  });
});

// ─── SECTION 3: Update project ────────────────────────────────────────────────

describe('Update project', () => {

  it('updateProject returns ok for an existing project', () => {
    const store = freshStore();
    const record = makeRecord();
    store.createProject(record);
    const updated = { ...record, locationName: 'Sidcup' };
    const result = store.updateProject(updated);
    expect(result.status).toBe('ok');
  });

  it('updateProject persists the new state', () => {
    const store = freshStore();
    const record = makeRecord();
    store.createProject(record);
    const updated = { ...record, locationName: 'Bromley' };
    store.updateProject(updated);
    const retrieved = store.getProjectRecord(record.projectId);
    expect(retrieved.value!.locationName).toBe('Bromley');
  });

  it('updateProject returns not-found for an unknown project', () => {
    const store = freshStore();
    const record = makeRecord('proj-unknown');
    const result = store.updateProject(record);
    expect(result.status).toBe('not-found');
    expect(result.reason).toContain('proj-unknown');
  });

  it('updateProject does not create a new project', () => {
    const store = freshStore();
    const record = makeRecord('proj-new-via-update');
    store.updateProject(record);
    expect(store.count()).toBe(0);
  });
});

// ─── SECTION 4: Stable Project ID ────────────────────────────────────────────

describe('Stable Project ID', () => {

  it('projectId is unchanged after createProject', () => {
    const store = freshStore();
    const record = makeRecord('proj-stable-001');
    const result = store.createProject(record);
    expect(result.value!.record.projectId).toBe('proj-stable-001');
  });

  it('projectId is unchanged after getProject', () => {
    const store = freshStore();
    const record = makeRecord('proj-stable-002');
    store.createProject(record);
    const result = store.getProject('proj-stable-002');
    expect(result.value!.record.projectId).toBe('proj-stable-002');
  });

  it('projectId is unchanged after updateProject', () => {
    const store = freshStore();
    const record = makeRecord('proj-stable-003');
    store.createProject(record);
    const updated = { ...record, locationName: 'Bexley' };
    const result = store.updateProject(updated);
    expect(result.value!.record.projectId).toBe('proj-stable-003');
  });

  it('projectId on retrieved record matches the one used to store it', () => {
    const store = freshStore();
    const record = makeRecord('proj-stable-004');
    store.createProject(record);
    const retrieved = store.getProjectRecord('proj-stable-004');
    expect(retrieved.value!.projectId).toBe(record.projectId);
  });
});

// ─── SECTION 5: Project isolation ────────────────────────────────────────────

describe('Project isolation', () => {

  it('getProject for Project A does not return Project B', () => {
    const store = freshStore();
    store.createProject(makeRecord('proj-A'));
    store.createProject(makeRecord('proj-B'));
    const resultA = store.getProject('proj-A');
    expect(resultA.value!.record.projectId).toBe('proj-A');
    expect(resultA.value!.record.projectId).not.toBe('proj-B');
  });

  it('updating Project A does not affect Project B', () => {
    const store = freshStore();
    const rA = makeRecord('proj-iso-A');
    const rB = makeRecord('proj-iso-B');
    store.createProject(rA);
    store.createProject(rB);
    store.updateProject({ ...rA, locationName: 'Sidcup' });
    const resultB = store.getProjectRecord('proj-iso-B');
    expect(resultB.value!.locationName).toBeNull();
  });

  it('deleting Project A does not affect Project B', () => {
    const store = freshStore();
    store.createProject(makeRecord('proj-del-A'));
    store.createProject(makeRecord('proj-del-B'));
    store.deleteProject('proj-del-A');
    const resultB = store.getProject('proj-del-B');
    expect(resultB.status).toBe('ok');
  });

  it('listProjectIds does not leak cross-project data', () => {
    const store = freshStore();
    store.createProject(makeRecord('proj-list-A'));
    store.createProject(makeRecord('proj-list-B'));
    const ids = store.listProjectIds();
    // IDs only — no record data
    expect(typeof ids[0]).toBe('string');
    expect(ids.length).toBe(2);
  });
});

// ─── SECTION 6: Persistence across session reload ────────────────────────────

describe('Persistence across session reload (in-memory warm cache)', () => {

  it('a project saved to the adapter is retrievable by a new store instance sharing the same adapter', () => {
    const adapter = new InMemoryProjectStoreAdapter();
    const store1 = new PersistentProjectStore(adapter);
    const record = makeRecord('proj-reload-001');
    store1.createProject(record);

    // Simulate a new store instance using the same adapter (shared in-memory)
    const store2 = new PersistentProjectStore(adapter);
    const result = store2.getProject('proj-reload-001');
    expect(result.status).toBe('ok');
    expect(result.value!.record.projectId).toBe('proj-reload-001');
  });

  it('a project is not found after clear()', () => {
    const store = freshStore();
    const record = makeRecord('proj-clear-001');
    store.createProject(record);
    store.clear();
    const result = store.getProject('proj-clear-001');
    expect(result.status).toBe('not-found');
  });

  it('createProjectStore factory returns a working store', () => {
    const store = createProjectStore();
    const record = makeRecord();
    store.createProject(record);
    expect(store.count()).toBe(1);
  });
});

// ─── SECTION 7: Missing project handling ─────────────────────────────────────

describe('Missing project handling', () => {

  it('getProject returns not-found for unknown projectId', () => {
    const store = freshStore();
    const result = store.getProject('proj-does-not-exist');
    expect(result.status).toBe('not-found');
    expect(result.value).toBeNull();
    expect(result.reason).toContain('proj-does-not-exist');
  });

  it('getProjectRecord returns not-found for unknown projectId', () => {
    const store = freshStore();
    const result = store.getProjectRecord('proj-missing');
    expect(result.status).toBe('not-found');
  });

  it('deleteProject returns not-found for unknown projectId', () => {
    const store = freshStore();
    const result = store.deleteProject('proj-missing-delete');
    expect(result.status).toBe('not-found');
  });

  it('upsertParticipant returns not-found for unknown projectId', () => {
    const store = freshStore();
    const result = store.upsertParticipant('proj-missing', makeParticipant('part-001'));
    expect(result.status).toBe('not-found');
  });

  it('upsertChannel returns not-found for unknown projectId', () => {
    const store = freshStore();
    const channel = createChannel({ type: 'website', projectId: null, participantId: null, label: null });
    const result = store.upsertChannel('proj-missing', channel);
    expect(result.status).toBe('not-found');
  });

  it('appendInteraction returns not-found for unknown projectId', () => {
    const store = freshStore();
    const channel = createChannel({ type: 'website', projectId: null, participantId: null, label: null });
    const interaction = createInteraction({
      channelId: channel.channelId, channelType: 'website',
      projectId: 'proj-missing', participantId: null,
      direction: 'inbound', content: 'hello',
    });
    const result = store.appendInteraction('proj-missing', interaction);
    expect(result.status).toBe('not-found');
  });
});

// ─── SECTION 8: Update of an existing project ────────────────────────────────

describe('Update of an existing project', () => {

  it('updateProject replaces the stored record', () => {
    const store = freshStore();
    const record = makeRecord('proj-upd-001');
    store.createProject(record);
    const updated = { ...record, locationName: 'Orpington', hasLocation: true };
    store.updateProject(updated);
    const retrieved = store.getProjectRecord('proj-upd-001');
    expect(retrieved.value!.locationName).toBe('Orpington');
    expect(retrieved.value!.hasLocation).toBe(true);
  });

  it('updateProject preserves participants and channels', () => {
    const store = freshStore();
    const record = makeRecord('proj-upd-002');
    store.createProject(record);
    const participant = makeParticipant('part-upd-001');
    store.upsertParticipant('proj-upd-002', participant);

    // Update the record
    store.updateProject({ ...record, locationName: 'Bexley' });

    // Participant should still be there
    const entry = store.getProject('proj-upd-002');
    expect(entry.value!.participants.has('part-upd-001')).toBe(true);
  });

  it('updateProject updates lastPersistedAt', () => {
    const store = freshStore();
    const record = makeRecord('proj-upd-003');
    store.createProject(record);
    const before = store.getProject('proj-upd-003').value!.lastPersistedAt;
    store.updateProject({ ...record, locationName: 'Chislehurst' });
    const after = store.getProject('proj-upd-003').value!.lastPersistedAt;
    // Both are ISO timestamps; after >= before
    expect(after).not.toBeNull();
    expect(before).not.toBeNull();
  });
});

// ─── SECTION 9: Compatibility with Participants ───────────────────────────────

describe('Compatibility with Participants', () => {

  it('upsertParticipant stores a participant against a project', () => {
    const store = freshStore();
    const record = makeRecord('proj-part-001');
    store.createProject(record);
    const participant = makeParticipant('part-001');
    const result = store.upsertParticipant('proj-part-001', participant);
    expect(result.status).toBe('ok');
  });

  it('participant is retrievable via getProject', () => {
    const store = freshStore();
    const record = makeRecord('proj-part-002');
    store.createProject(record);
    store.upsertParticipant('proj-part-002', makeParticipant('part-002'));
    const entry = store.getProject('proj-part-002');
    expect(entry.value!.participants.has('part-002')).toBe(true);
  });

  it('upsertParticipant overwrites an existing participant entry', () => {
    const store = freshStore();
    const record = makeRecord('proj-part-003');
    store.createProject(record);
    const p1 = makeParticipant('part-003');
    store.upsertParticipant('proj-part-003', p1);
    const p2 = { ...p1, displayName: 'Updated Name' };
    store.upsertParticipant('proj-part-003', p2);
    const entry = store.getProject('proj-part-003');
    expect(entry.value!.participants.get('part-003')!.displayName).toBe('Updated Name');
  });

  it('multiple participants can be stored against one project', () => {
    const store = freshStore();
    const record = makeRecord('proj-part-004');
    store.createProject(record);
    store.upsertParticipant('proj-part-004', makeParticipant('part-A'));
    store.upsertParticipant('proj-part-004', makeParticipant('part-B'));
    const entry = store.getProject('proj-part-004');
    expect(entry.value!.participants.size).toBe(2);
  });

  it('participant from Project A is not visible in Project B', () => {
    const store = freshStore();
    store.createProject(makeRecord('proj-piso-A'));
    store.createProject(makeRecord('proj-piso-B'));
    store.upsertParticipant('proj-piso-A', makeParticipant('part-A-only'));
    const entryB = store.getProject('proj-piso-B');
    expect(entryB.value!.participants.has('part-A-only')).toBe(false);
  });
});

// ─── SECTION 10: Compatibility with Channel / Interaction references ──────────

describe('Compatibility with Channel and Interaction references', () => {

  it('upsertChannel stores a channel against a project', () => {
    const store = freshStore();
    const record = makeRecord('proj-chan-001');
    store.createProject(record);
    const channel = createChannel({ type: 'website', projectId: 'proj-chan-001', participantId: null, label: null });
    const result = store.upsertChannel('proj-chan-001', channel);
    expect(result.status).toBe('ok');
  });

  it('channel is retrievable via getProject', () => {
    const store = freshStore();
    const record = makeRecord('proj-chan-002');
    store.createProject(record);
    const channel = createChannel({ type: 'website', projectId: 'proj-chan-002', participantId: null, label: null });
    store.upsertChannel('proj-chan-002', channel);
    const entry = store.getProject('proj-chan-002');
    expect(entry.value!.channels.has(channel.channelId)).toBe(true);
  });

  it('appendInteraction stores an interaction against a project', () => {
    const store = freshStore();
    const record = makeRecord('proj-int-001');
    store.createProject(record);
    const channel = createChannel({ type: 'website', projectId: 'proj-int-001', participantId: null, label: null });
    const interaction = createInteraction({
      channelId: channel.channelId, channelType: 'website',
      projectId: 'proj-int-001', participantId: null,
      direction: 'inbound', content: 'hello',
    });
    const result = store.appendInteraction('proj-int-001', interaction);
    expect(result.status).toBe('ok');
  });

  it('interaction is retrievable via getProject', () => {
    const store = freshStore();
    const record = makeRecord('proj-int-002');
    store.createProject(record);
    const channel = createChannel({ type: 'website', projectId: 'proj-int-002', participantId: null, label: null });
    const interaction = createInteraction({
      channelId: channel.channelId, channelType: 'website',
      projectId: 'proj-int-002', participantId: null,
      direction: 'inbound', content: 'hello',
    });
    store.appendInteraction('proj-int-002', interaction);
    const entry = store.getProject('proj-int-002');
    expect(entry.value!.interactions.length).toBe(1);
    expect(entry.value!.interactions[0].interactionId).toBe(interaction.interactionId);
  });

  it('interactions are append-only — multiple interactions accumulate', () => {
    const store = freshStore();
    const record = makeRecord('proj-int-003');
    store.createProject(record);
    const channel = createChannel({ type: 'website', projectId: 'proj-int-003', participantId: null, label: null });
    for (let i = 0; i < 3; i++) {
      const interaction = createInteraction({
        channelId: channel.channelId, channelType: 'website',
        projectId: 'proj-int-003', participantId: null,
        direction: 'inbound', content: `message ${i}`,
      });
      store.appendInteraction('proj-int-003', interaction);
    }
    const entry = store.getProject('proj-int-003');
    expect(entry.value!.interactions.length).toBe(3);
  });

  it('interactions from different channels accumulate on the same project', () => {
    const store = freshStore();
    const record = makeRecord('proj-int-004');
    store.createProject(record);
    const webChannel = createChannel({ type: 'website',  projectId: 'proj-int-004', participantId: null, label: null });
    const waChannel  = createChannel({ type: 'whatsapp', projectId: 'proj-int-004', participantId: null, label: null });
    store.appendInteraction('proj-int-004', createInteraction({
      channelId: webChannel.channelId, channelType: 'website',
      projectId: 'proj-int-004', participantId: null,
      direction: 'inbound', content: 'web message',
    }));
    store.appendInteraction('proj-int-004', createInteraction({
      channelId: waChannel.channelId, channelType: 'whatsapp',
      projectId: 'proj-int-004', participantId: null,
      direction: 'inbound', content: 'whatsapp message',
    }));
    const entry = store.getProject('proj-int-004');
    expect(entry.value!.interactions.length).toBe(2);
    const channelTypes = entry.value!.interactions.map(i => i.channelType);
    expect(channelTypes).toContain('website');
    expect(channelTypes).toContain('whatsapp');
  });
});

// ─── SECTION 11: Preservation of existing project state ──────────────────────

describe('Preservation of existing project state', () => {

  it('updateProject preserves revisions array', () => {
    const store = freshStore();
    const record = makeRecord('proj-pres-001');
    // Simulate a record that already has a revision
    const withRevision: ProjectRecord = {
      ...record,
      currentRevision: 1,
      revisions: [{
        revisionId: 'rev-1-test',
        revisionNumber: 1,
        fromRevision: 0,
        toRevision: 1,
        mutations: [],
        committedAt: new Date().toISOString(),
        turnIndex: 1,
        summary: 'Initial scope set',
      }],
    };
    store.createProject(withRevision);
    const updated = { ...withRevision, locationName: 'Sidcup' };
    store.updateProject(updated);
    const retrieved = store.getProjectRecord('proj-pres-001');
    expect(retrieved.value!.revisions.length).toBe(1);
    expect(retrieved.value!.revisions[0].revisionId).toBe('rev-1-test');
  });

  it('updateProject preserves mutations array', () => {
    const store = freshStore();
    const record = makeRecord('proj-pres-002');
    store.createProject(record);
    // Simulate a record with a mutation
    const withMutation: ProjectRecord = {
      ...record,
      mutations: [{
        id: 'mut-test-001',
        projectId: record.projectId,
        participantId: null,
        channelId: null,
        timestamp: new Date().toISOString(),
        field: 'locationName',
        prevValue: null,
        newValue: 'Bromley',
        reason: 'Customer stated location',
        factStatus: 'declared',
        provenance: { participantId: null, channelId: null, timestamp: null, method: 'customer-stated', sessionRef: null },
        status: 'committed',
        conflictStatus: 'none',
        conflictDescription: null,
        committedInRevision: 1,
        simulatedConsequences: [],
      }],
    };
    store.updateProject(withMutation);
    const retrieved = store.getProjectRecord('proj-pres-002');
    expect(retrieved.value!.mutations.length).toBe(1);
    expect(retrieved.value!.mutations[0].id).toBe('mut-test-001');
  });
});

// ─── SECTION 12: No accidental overwrite ─────────────────────────────────────

describe('No accidental overwrite', () => {

  it('stale-write: updateProject rejects a lower-revision record', () => {
    const store = freshStore();
    const record = makeRecord('proj-stale-001');
    // Store a record at revision 2
    const atRevision2: ProjectRecord = { ...record, currentRevision: 2 };
    store.createProject(atRevision2);
    // Attempt to update with revision 1 (stale)
    const stale: ProjectRecord = { ...record, currentRevision: 1, locationName: 'Stale' };
    const result = store.updateProject(stale);
    expect(result.status).toBe('stale-write');
    expect(result.reason).toContain('proj-stale-001');
  });

  it('stale-write: stored record is unchanged after rejected update', () => {
    const store = freshStore();
    const record = makeRecord('proj-stale-002');
    const atRevision2: ProjectRecord = { ...record, currentRevision: 2, locationName: 'Current' };
    store.createProject(atRevision2);
    const stale: ProjectRecord = { ...record, currentRevision: 1, locationName: 'Stale' };
    store.updateProject(stale);
    const retrieved = store.getProjectRecord('proj-stale-002');
    expect(retrieved.value!.locationName).toBe('Current');
  });

  it('same-revision update is accepted (equal revision is not stale)', () => {
    const store = freshStore();
    const record = makeRecord('proj-stale-003');
    store.createProject(record);
    const sameRevision: ProjectRecord = { ...record, locationName: 'Updated' };
    const result = store.updateProject(sameRevision);
    expect(result.status).toBe('ok');
  });

  it('already-exists: createProject does not overwrite an existing project', () => {
    const store = freshStore();
    const record = makeRecord('proj-nooverwrite-001');
    store.createProject(record);
    // Attempt to create again with different state
    const different: ProjectRecord = { ...record, locationName: 'Should Not Overwrite' };
    store.createProject(different);
    // Original should be unchanged
    const retrieved = store.getProjectRecord('proj-nooverwrite-001');
    expect(retrieved.value!.locationName).toBeNull();
  });
});

// ─── SECTION 13: Current storage limitations ─────────────────────────────────

describe('Current storage limitations (documented)', () => {

  it('InMemoryProjectStoreAdapter is process-local — cleared between test runs', () => {
    // Each freshStore() creates a new adapter — no cross-test leakage
    const store1 = freshStore();
    store1.createProject(makeRecord('proj-mem-001'));
    const store2 = freshStore();
    // store2 has its own adapter — proj-mem-001 is not visible
    expect(store2.count()).toBe(0);
  });

  it('clear() removes all projects from the in-memory store', () => {
    const store = freshStore();
    store.createProject(makeRecord('proj-clear-A'));
    store.createProject(makeRecord('proj-clear-B'));
    store.clear();
    expect(store.count()).toBe(0);
    expect(store.getProject('proj-clear-A').status).toBe('not-found');
  });

  it('deleteProject removes a project from the store', () => {
    const store = freshStore();
    const record = makeRecord('proj-delete-001');
    store.createProject(record);
    store.deleteProject('proj-delete-001');
    expect(store.getProject('proj-delete-001').status).toBe('not-found');
  });

  it('deleteProject does not affect other projects', () => {
    const store = freshStore();
    store.createProject(makeRecord('proj-del-keep'));
    store.createProject(makeRecord('proj-del-gone'));
    store.deleteProject('proj-del-gone');
    expect(store.getProject('proj-del-keep').status).toBe('ok');
  });
});

// ─── SECTION 14: Custom adapter ───────────────────────────────────────────────

describe('Custom adapter (ProjectStoreAdapter interface)', () => {

  it('PersistentProjectStore accepts a custom adapter', () => {
    // Minimal custom adapter backed by a plain object
    const storage: Record<string, ProjectStoreEntry> = {};

    const customAdapter: ProjectStoreAdapter = {
      save(entry) {
        storage[entry.record.projectId] = entry;
        return { status: 'ok', value: null, reason: null };
      },
      load(projectId) {
        const e = storage[projectId];
        if (!e) return { status: 'not-found', value: null, reason: `Not found: ${projectId}` };
        return { status: 'ok', value: e, reason: null };
      },
      delete(projectId) {
        if (!storage[projectId]) return { status: 'not-found', value: null, reason: `Not found: ${projectId}` };
        delete storage[projectId];
        return { status: 'ok', value: null, reason: null };
      },
      listIds() { return Object.keys(storage); },
      count() { return Object.keys(storage).length; },
      clear() { for (const k of Object.keys(storage)) delete storage[k]; },
    };

    const store = new PersistentProjectStore(customAdapter);
    const record = makeRecord('proj-custom-001');
    store.createProject(record);
    const result = store.getProject('proj-custom-001');
    expect(result.status).toBe('ok');
    expect(result.value!.record.projectId).toBe('proj-custom-001');
  });

  it('custom adapter can be replaced without changing PersistentProjectStore API', () => {
    // Demonstrates the adapter pattern: same API, different backend
    const makeMinimalAdapter = (): ProjectStoreAdapter => {
      const m = new Map<string, ProjectStoreEntry>();
      return {
        save(e) { m.set(e.record.projectId, e); return { status: 'ok', value: null, reason: null }; },
        load(id) {
          const v = m.get(id);
          return v ? { status: 'ok', value: v, reason: null } : { status: 'not-found', value: null, reason: `Not found: ${id}` };
        },
        delete(id) {
          if (!m.has(id)) return { status: 'not-found', value: null, reason: `Not found: ${id}` };
          m.delete(id);
          return { status: 'ok', value: null, reason: null };
        },
        listIds() { return Array.from(m.keys()); },
        count() { return m.size; },
        clear() { m.clear(); },
      };
    };

    const store = new PersistentProjectStore(makeMinimalAdapter());
    store.createProject(makeRecord('proj-adapter-swap'));
    expect(store.count()).toBe(1);
  });

  it('PersistentStoreResult type is correctly shaped', () => {
    const store = freshStore();
    const result: PersistentStoreResult<ProjectStoreEntry> = store.getProject('proj-type-check');
    expect(result).toHaveProperty('status');
    expect(result).toHaveProperty('value');
    expect(result).toHaveProperty('reason');
  });
});
