/**
 * Persistent Project Store — Item 4 of 8
 *
 * A clean, trade-neutral persistent store for ProjectRecord instances.
 *
 * ARCHITECTURE:
 *
 * The store is split into two layers:
 *
 *   1. ProjectStoreAdapter (interface)
 *      A clean storage interface that any backend can implement.
 *      The current implementation is InMemoryProjectStoreAdapter — an
 *      in-memory Map that can optionally be backed by browser localStorage.
 *      A future server-side database implementation replaces only the adapter;
 *      the ProjectRecord model, mutation pipeline, and all callers are unchanged.
 *
 *   2. PersistentProjectStore (class)
 *      The store itself. Wraps an adapter and provides the public API:
 *      createProject, getProject, updateProject, listProjects, deleteProject.
 *      All operations return typed results — never throw silently.
 *
 * CURRENT PERSISTENCE LIMITATION (honest):
 *   The default adapter (InMemoryProjectStoreAdapter) holds records in a
 *   JavaScript Map. This is process-local and in-memory only.
 *
 *   Optional browser persistence: when constructed with
 *   { browserPersistence: true }, the adapter also reads/writes to
 *   localStorage using the same key scheme as session-storage.ts
 *   (key: 'asc_project_{projectId}'). This survives page reloads within
 *   the same browser but is:
 *     - Browser-local only (not shared across devices or users)
 *     - Lost when localStorage is cleared
 *     - Not suitable for production multi-user or multi-tenant use
 *     - Not server-side — no network, no database, no authentication
 *
 *   A future server-side adapter will implement ProjectStoreAdapter against
 *   a real database (e.g. MySQL via Drizzle ORM) and replace the default
 *   adapter without any changes to this file's public API.
 *
 * PRINCIPLES:
 * - Project ID is the stable identity. Save/retrieve never changes it.
 * - Project A data is never returned when requesting Project B.
 * - Saving a project never silently overwrites a higher-revision record.
 * - createProject returns 'already-exists' when the Project ID is known.
 * - updateProject returns 'not-found' when the Project ID is unknown.
 * - Unknown values are null — never invented.
 * - No external dependencies. No npm packages. Pure functions where possible.
 *
 * COMPATIBILITY:
 * - Does not change addTurn(), microphone, Send, or any UI behaviour.
 * - Does not change the existing ProjectRecord, Participant, or Channel models.
 * - Does not change session-storage.ts — the two coexist.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import type { ProjectRecord } from './project-record';
import type { ParticipantRecord } from './participant';
import type { ChannelRecord, InteractionRecord } from './channel';

// ─── RESULT TYPES ─────────────────────────────────────────────────────────────

/**
 * The result status of a persistent store operation.
 *
 * 'ok'             — operation succeeded
 * 'not-found'      — project does not exist in the store
 * 'already-exists' — project already exists (for createProject)
 * 'stale-write'    — attempted to save a lower-revision record over a higher one
 * 'storage-error'  — underlying storage failed (quota, parse error, etc.)
 */
export type PersistentStoreResultStatus =
  | 'ok'
  | 'not-found'
  | 'already-exists'
  | 'stale-write'
  | 'storage-error';

export interface PersistentStoreResult<T> {
  status: PersistentStoreResultStatus;
  /** The result value when status is 'ok' */
  value: T | null;
  /** Plain-English reason when status is not 'ok' */
  reason: string | null;
}

// ─── STORE ENTRY ──────────────────────────────────────────────────────────────

/**
 * A full project entry in the persistent store.
 *
 * Holds the ProjectRecord plus optional associated collections.
 * Associated collections (participants, channels, interactions) are stored
 * alongside the record for convenience — the ProjectRecord itself remains
 * the authoritative source of project state.
 *
 * Do not duplicate data that already lives in ProjectRecord fields.
 */
export interface ProjectStoreEntry {
  /** The authoritative project record */
  record: ProjectRecord;

  /**
   * Participants associated with this project.
   * Keyed by participantId for O(1) lookup.
   * Empty map when no participants have been registered.
   */
  participants: Map<string, ParticipantRecord>;

  /**
   * Channels associated with this project.
   * Keyed by channelId for O(1) lookup.
   */
  channels: Map<string, ChannelRecord>;

  /**
   * Interactions associated with this project, in insertion order.
   * Cross-channel: interactions from all channels are stored together.
   */
  interactions: InteractionRecord[];

  /**
   * ISO 8601 timestamp when this entry was last persisted.
   * null when the entry has never been saved to the backing store.
   */
  lastPersistedAt: string | null;
}

// ─── STORE ADAPTER INTERFACE ──────────────────────────────────────────────────

/**
 * The storage interface that any backend must implement.
 *
 * Current implementation: InMemoryProjectStoreAdapter (in-memory Map +
 * optional localStorage). Future implementation: database-backed adapter.
 *
 * All methods are synchronous in the current implementation.
 * A future async adapter would return Promise<...> — the interface is
 * intentionally kept synchronous here to match the current pure-function
 * architecture. Async migration is a future concern.
 */
export interface ProjectStoreAdapter {
  /**
   * Save a project entry. Creates or overwrites.
   * Must not change the projectId of the entry.
   */
  save(entry: ProjectStoreEntry): PersistentStoreResult<void>;

  /**
   * Load a project entry by projectId.
   * Returns 'not-found' when the project does not exist.
   */
  load(projectId: string): PersistentStoreResult<ProjectStoreEntry>;

  /**
   * Delete a project entry by projectId.
   * Returns 'not-found' when the project does not exist.
   * Projects are soft-deleted in production — this is a hard delete for
   * testing and cleanup only.
   */
  delete(projectId: string): PersistentStoreResult<void>;

  /**
   * List all project IDs currently in the store.
   * Returns an empty array when the store is empty.
   */
  listIds(): string[];

  /**
   * Return the number of projects in the store.
   */
  count(): number;

  /**
   * Clear all entries. For testing only.
   */
  clear(): void;
}

// ─── SERIALISABLE ENTRY ───────────────────────────────────────────────────────

/**
 * Plain JSON-safe representation of a ProjectStoreEntry.
 * Used for localStorage serialisation.
 * Maps are serialised as arrays of [key, value] pairs.
 */
interface SerialisedStoreEntry {
  record: ProjectRecord;
  participants: Array<[string, ParticipantRecord]>;
  channels: Array<[string, ChannelRecord]>;
  interactions: InteractionRecord[];
  lastPersistedAt: string | null;
}

function serialiseEntry(entry: ProjectStoreEntry): SerialisedStoreEntry {
  return {
    record: entry.record,
    participants: Array.from(entry.participants.entries()),
    channels: Array.from(entry.channels.entries()),
    interactions: entry.interactions,
    lastPersistedAt: entry.lastPersistedAt,
  };
}

function deserialiseEntry(raw: SerialisedStoreEntry): ProjectStoreEntry {
  return {
    record: raw.record,
    participants: new Map(raw.participants ?? []),
    channels: new Map(raw.channels ?? []),
    interactions: raw.interactions ?? [],
    lastPersistedAt: raw.lastPersistedAt ?? null,
  };
}

// ─── IN-MEMORY ADAPTER ────────────────────────────────────────────────────────

const BROWSER_KEY_PREFIX = 'asc_project_';

/**
 * In-memory project store adapter.
 *
 * Holds records in a JavaScript Map (process-local, in-memory).
 *
 * When constructed with { browserPersistence: true }, also reads/writes to
 * localStorage using the key scheme 'asc_project_{projectId}'.
 *
 * CURRENT LIMITATIONS (honest):
 * - In-memory only by default — lost on process restart.
 * - Browser persistence survives page reloads but is browser-local only.
 * - Not suitable for multi-user, multi-tenant, or server-side use.
 * - No authentication, no network, no database.
 *
 * A future database-backed adapter replaces this class without changing
 * the PersistentProjectStore public API.
 */
export class InMemoryProjectStoreAdapter implements ProjectStoreAdapter {
  private readonly _map = new Map<string, ProjectStoreEntry>();
  private readonly _browserPersistence: boolean;

  constructor(options: { browserPersistence?: boolean } = {}) {
    this._browserPersistence = options.browserPersistence ?? false;
  }

  save(entry: ProjectStoreEntry): PersistentStoreResult<void> {
    try {
      this._map.set(entry.record.projectId, entry);
      if (this._browserPersistence) {
        this._browserSave(entry);
      }
      return { status: 'ok', value: null, reason: null };
    } catch (err) {
      return {
        status: 'storage-error',
        value: null,
        reason: `Failed to save project "${entry.record.projectId}": ${String(err)}`,
      };
    }
  }

  load(projectId: string): PersistentStoreResult<ProjectStoreEntry> {
    // Check in-memory first
    const inMemory = this._map.get(projectId);
    if (inMemory) {
      return { status: 'ok', value: inMemory, reason: null };
    }
    // Fall back to browser storage if enabled
    if (this._browserPersistence) {
      const fromBrowser = this._browserLoad(projectId);
      if (fromBrowser) {
        // Warm the in-memory cache
        this._map.set(projectId, fromBrowser);
        return { status: 'ok', value: fromBrowser, reason: null };
      }
    }
    return {
      status: 'not-found',
      value: null,
      reason: `Project "${projectId}" not found in store.`,
    };
  }

  delete(projectId: string): PersistentStoreResult<void> {
    if (!this._map.has(projectId)) {
      // Check browser storage before reporting not-found
      if (this._browserPersistence && this._browserLoad(projectId)) {
        this._browserDelete(projectId);
        return { status: 'ok', value: null, reason: null };
      }
      return {
        status: 'not-found',
        value: null,
        reason: `Project "${projectId}" not found — cannot delete.`,
      };
    }
    this._map.delete(projectId);
    if (this._browserPersistence) {
      this._browserDelete(projectId);
    }
    return { status: 'ok', value: null, reason: null };
  }

  listIds(): string[] {
    const ids = new Set(this._map.keys());
    if (this._browserPersistence) {
      for (const id of this._browserListIds()) ids.add(id);
    }
    return Array.from(ids);
  }

  count(): number {
    return this.listIds().length;
  }

  clear(): void {
    this._map.clear();
    if (this._browserPersistence) {
      this._browserClear();
    }
  }

  // ── Browser storage helpers ──────────────────────────────────────────────

  private _browserSave(entry: ProjectStoreEntry): void {
    if (typeof window === 'undefined') return;
    try {
      const key = `${BROWSER_KEY_PREFIX}${entry.record.projectId}`;
      window.localStorage.setItem(key, JSON.stringify(serialiseEntry(entry)));
    } catch {
      // Quota exceeded or unavailable — fail silently
    }
  }

  private _browserLoad(projectId: string): ProjectStoreEntry | null {
    if (typeof window === 'undefined') return null;
    try {
      const key = `${BROWSER_KEY_PREFIX}${projectId}`;
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      return deserialiseEntry(JSON.parse(raw) as SerialisedStoreEntry);
    } catch {
      return null;
    }
  }

  private _browserDelete(projectId: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(`${BROWSER_KEY_PREFIX}${projectId}`);
    } catch {
      // Fail silently
    }
  }

  private _browserListIds(): string[] {
    if (typeof window === 'undefined') return [];
    try {
      const ids: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(BROWSER_KEY_PREFIX)) {
          ids.push(k.slice(BROWSER_KEY_PREFIX.length));
        }
      }
      return ids;
    } catch {
      return [];
    }
  }

  private _browserClear(): void {
    if (typeof window === 'undefined') return;
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(BROWSER_KEY_PREFIX)) toRemove.push(k);
      }
      for (const k of toRemove) window.localStorage.removeItem(k);
    } catch {
      // Fail silently
    }
  }
}

// ─── PERSISTENT PROJECT STORE ─────────────────────────────────────────────────

/**
 * The persistent project store.
 *
 * Wraps a ProjectStoreAdapter and provides the public API for creating,
 * retrieving, updating, and listing projects.
 *
 * All operations return typed PersistentStoreResult — never throw silently.
 *
 * MUTATION SAFETY:
 * - createProject returns 'already-exists' when the Project ID is known.
 *   This prevents accidental creation of a second project when an existing
 *   Project ID is available.
 * - updateProject returns 'not-found' when the Project ID is unknown.
 *   This prevents silent creation of a new project via an update call.
 * - updateProject returns 'stale-write' when the incoming record has a lower
 *   revision than the stored record. This prevents accidental overwrite of
 *   a more recent state.
 *
 * PROJECT ISOLATION:
 * - getProject returns only the record for the requested projectId.
 * - listProjects returns IDs only — no cross-project data leakage.
 */
export class PersistentProjectStore {
  private readonly _adapter: ProjectStoreAdapter;

  constructor(adapter?: ProjectStoreAdapter) {
    this._adapter = adapter ?? new InMemoryProjectStoreAdapter();
  }

  // ── CREATE ────────────────────────────────────────────────────────────────

  /**
   * Create a new project in the store.
   *
   * Returns 'already-exists' when a project with the same projectId already
   * exists. This prevents accidental duplicate creation when an existing
   * Project ID is available.
   *
   * @param record  The new ProjectRecord to store
   */
  createProject(record: ProjectRecord): PersistentStoreResult<ProjectStoreEntry> {
    // Check for existing project — prevent duplicate creation
    const existing = this._adapter.load(record.projectId);
    if (existing.status === 'ok') {
      return {
        status: 'already-exists',
        value: null,
        reason:
          `Project "${record.projectId}" already exists. ` +
          `Use updateProject() to modify an existing project.`,
      };
    }

    const now = typeof Date !== 'undefined' ? new Date().toISOString() : null;
    const entry: ProjectStoreEntry = {
      record,
      participants: new Map(),
      channels: new Map(),
      interactions: [],
      lastPersistedAt: now,
    };

    const saveResult = this._adapter.save(entry);
    if (saveResult.status !== 'ok') {
      return { status: saveResult.status, value: null, reason: saveResult.reason };
    }

    return { status: 'ok', value: entry, reason: null };
  }

  // ── GET ───────────────────────────────────────────────────────────────────

  /**
   * Retrieve a project entry by projectId.
   *
   * Returns 'not-found' when the project does not exist.
   * Project isolation: only the requested project is returned.
   *
   * @param projectId  The stable project identifier
   */
  getProject(projectId: string): PersistentStoreResult<ProjectStoreEntry> {
    return this._adapter.load(projectId);
  }

  /**
   * Retrieve only the ProjectRecord (without associated collections).
   * Convenience wrapper around getProject().
   */
  getProjectRecord(projectId: string): PersistentStoreResult<ProjectRecord> {
    const result = this._adapter.load(projectId);
    if (result.status !== 'ok' || result.value === null) {
      return { status: result.status, value: null, reason: result.reason };
    }
    return { status: 'ok', value: result.value.record, reason: null };
  }

  // ── UPDATE ────────────────────────────────────────────────────────────────

  /**
   * Update an existing project's record.
   *
   * Returns 'not-found' when the project does not exist.
   * Returns 'stale-write' when the incoming record has a lower revision than
   * the stored record — prevents accidental overwrite of more recent state.
   *
   * Does NOT use the mutation pipeline — the caller is responsible for
   * ensuring the record was produced by the mutation pipeline before calling
   * this. This function persists the result; it does not validate mutations.
   *
   * Pure in intent: returns a new entry, does not mutate the stored entry
   * in place (the adapter replaces the stored entry atomically).
   *
   * @param record  The updated ProjectRecord (must have the same projectId)
   */
  updateProject(record: ProjectRecord): PersistentStoreResult<ProjectStoreEntry> {
    const existing = this._adapter.load(record.projectId);
    if (existing.status !== 'ok' || existing.value === null) {
      return {
        status: 'not-found',
        value: null,
        reason:
          `Project "${record.projectId}" not found. ` +
          `Use createProject() to create a new project.`,
      };
    }

    // Stale-write protection: reject if incoming revision is lower
    if (record.currentRevision < existing.value.record.currentRevision) {
      return {
        status: 'stale-write',
        value: null,
        reason:
          `Stale write rejected: incoming revision ${record.currentRevision} is lower than ` +
          `stored revision ${existing.value.record.currentRevision} for project "${record.projectId}". ` +
          `Reload the current record before updating.`,
      };
    }

    const now = typeof Date !== 'undefined' ? new Date().toISOString() : null;
    const updatedEntry: ProjectStoreEntry = {
      ...existing.value,
      record,
      lastPersistedAt: now,
    };

    const saveResult = this._adapter.save(updatedEntry);
    if (saveResult.status !== 'ok') {
      return { status: saveResult.status, value: null, reason: saveResult.reason };
    }

    return { status: 'ok', value: updatedEntry, reason: null };
  }

  // ── PARTICIPANTS ──────────────────────────────────────────────────────────

  /**
   * Register a participant against a project entry.
   *
   * Returns 'not-found' when the project does not exist.
   * Overwrites an existing participant entry with the same participantId
   * (use this to update participant state).
   *
   * @param projectId    The project to register the participant against
   * @param participant  The participant record to store
   */
  upsertParticipant(
    projectId: string,
    participant: ParticipantRecord,
  ): PersistentStoreResult<void> {
    const result = this._adapter.load(projectId);
    if (result.status !== 'ok' || result.value === null) {
      return {
        status: 'not-found',
        value: null,
        reason: `Project "${projectId}" not found — cannot register participant.`,
      };
    }

    const now = typeof Date !== 'undefined' ? new Date().toISOString() : null;
    const updatedParticipants = new Map(result.value.participants);
    updatedParticipants.set(participant.participantId, participant);

    const updatedEntry: ProjectStoreEntry = {
      ...result.value,
      participants: updatedParticipants,
      lastPersistedAt: now,
    };

    const saveResult = this._adapter.save(updatedEntry);
    return saveResult.status === 'ok'
      ? { status: 'ok', value: null, reason: null }
      : { status: saveResult.status, value: null, reason: saveResult.reason };
  }

  // ── CHANNELS & INTERACTIONS ───────────────────────────────────────────────

  /**
   * Register or update a channel against a project entry.
   *
   * Returns 'not-found' when the project does not exist.
   *
   * @param projectId  The project to register the channel against
   * @param channel    The channel record to store
   */
  upsertChannel(
    projectId: string,
    channel: ChannelRecord,
  ): PersistentStoreResult<void> {
    const result = this._adapter.load(projectId);
    if (result.status !== 'ok' || result.value === null) {
      return {
        status: 'not-found',
        value: null,
        reason: `Project "${projectId}" not found — cannot register channel.`,
      };
    }

    const now = typeof Date !== 'undefined' ? new Date().toISOString() : null;
    const updatedChannels = new Map(result.value.channels);
    updatedChannels.set(channel.channelId, channel);

    const updatedEntry: ProjectStoreEntry = {
      ...result.value,
      channels: updatedChannels,
      lastPersistedAt: now,
    };

    const saveResult = this._adapter.save(updatedEntry);
    return saveResult.status === 'ok'
      ? { status: 'ok', value: null, reason: null }
      : { status: saveResult.status, value: null, reason: saveResult.reason };
  }

  /**
   * Append an interaction to a project entry.
   *
   * Returns 'not-found' when the project does not exist.
   * Interactions are append-only — never deleted.
   *
   * @param projectId    The project to append the interaction to
   * @param interaction  The interaction record to append
   */
  appendInteraction(
    projectId: string,
    interaction: InteractionRecord,
  ): PersistentStoreResult<void> {
    const result = this._adapter.load(projectId);
    if (result.status !== 'ok' || result.value === null) {
      return {
        status: 'not-found',
        value: null,
        reason: `Project "${projectId}" not found — cannot append interaction.`,
      };
    }

    const now = typeof Date !== 'undefined' ? new Date().toISOString() : null;
    const updatedEntry: ProjectStoreEntry = {
      ...result.value,
      interactions: [...result.value.interactions, interaction],
      lastPersistedAt: now,
    };

    const saveResult = this._adapter.save(updatedEntry);
    return saveResult.status === 'ok'
      ? { status: 'ok', value: null, reason: null }
      : { status: saveResult.status, value: null, reason: saveResult.reason };
  }

  // ── LIST / COUNT ──────────────────────────────────────────────────────────

  /**
   * List all project IDs in the store.
   * Returns an empty array when the store is empty.
   * Project isolation: returns IDs only — no cross-project data.
   */
  listProjectIds(): string[] {
    return this._adapter.listIds();
  }

  /**
   * Return the number of projects in the store.
   */
  count(): number {
    return this._adapter.count();
  }

  // ── DELETE ────────────────────────────────────────────────────────────────

  /**
   * Delete a project from the store.
   *
   * Returns 'not-found' when the project does not exist.
   * Hard delete — for testing and cleanup only.
   * In production, projects should be deactivated, not deleted.
   *
   * @param projectId  The project to delete
   */
  deleteProject(projectId: string): PersistentStoreResult<void> {
    return this._adapter.delete(projectId);
  }

  // ── CLEAR ─────────────────────────────────────────────────────────────────

  /**
   * Clear all projects from the store.
   * For testing only.
   */
  clear(): void {
    this._adapter.clear();
  }
}

// ─── FACTORY ─────────────────────────────────────────────────────────────────

/**
 * Create a new in-memory PersistentProjectStore.
 *
 * @param options.browserPersistence  When true, also persists to localStorage.
 *                                    Default: false.
 *                                    See InMemoryProjectStoreAdapter for limitations.
 */
export function createProjectStore(
  options: { browserPersistence?: boolean } = {},
): PersistentProjectStore {
  return new PersistentProjectStore(
    new InMemoryProjectStoreAdapter({ browserPersistence: options.browserPersistence }),
  );
}
