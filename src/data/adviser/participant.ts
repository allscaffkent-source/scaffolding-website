/**
 * Participant Model — Item 2 of the Project-State Architecture
 *
 * Defines the full ParticipantRecord type and all pure functions for creating,
 * retrieving, validating, and managing participants in the project record layer.
 *
 * PRINCIPLES:
 * - A participant is any person or entity that can propose mutations to the
 *   project record or supply information about a project.
 * - Every mutation and attributed statement carries a participantId so the
 *   source is always traceable.
 * - Participants are never deleted — they are deactivated.
 * - Authority does NOT automatically make a participant's statements correct.
 * - Participant statements are always DECLARED, never silently VERIFIED.
 * - Unknown values are null — never invented.
 * - History is append-only — past events are never rewritten.
 * - No external dependencies. No npm packages. Pure functions only.
 *
 * INTEGRATION:
 * - ParticipantRole is defined in project-brain-types.ts (extended to include
 *   all roles required by this model).
 * - The existing createParticipant() / getParticipant() / validateParticipant() /
 *   deactivateParticipant() signatures are preserved for backward compatibility.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import type { ParticipantRole } from './project-brain-types';

// ─── RE-EXPORT FOR CONSUMERS ──────────────────────────────────────────────────

export type { ParticipantRole };

// ─── PARTICIPANT AUTHORITY ────────────────────────────────────────────────────

/**
 * What a participant is authorised to do within a project.
 *
 * IMPORTANT: Authority records what the participant is permitted to claim or
 * propose — it does NOT automatically make their statements factually correct.
 * A surveyor with 'provide-measurements' authority still produces DECLARED
 * facts that require verification before they become VERIFIED.
 */
export type ParticipantAuthority =
  | 'provide-information'
  | 'provide-measurements'
  | 'request-changes'
  | 'propose-variations'
  | 'approve-variations'
  | 'approve-pricing'
  | 'access-project-information';

// ─── PARTICIPANT PERMISSION ───────────────────────────────────────────────────

/**
 * What project information or actions a participant is permitted to access.
 *
 * Designed for future multi-tenant isolation: a participant on Project A
 * cannot access Project B's information.
 */
export type ParticipantPermission =
  | 'read-scope'
  | 'read-measurements'
  | 'read-variations'
  | 'read-pricing'
  | 'read-audit-log'
  | 'write-scope'
  | 'write-measurements'
  | 'write-variations'
  | 'write-pricing';

// ─── PARTICIPANT VERIFICATION STATUS ─────────────────────────────────────────

/**
 * The verification state of a participant's identity.
 *
 * IMPORTANT: This records identity verification only — it does NOT affect
 * whether the participant's statements are factually correct.
 *
 * 'unknown'    — no information about this participant's identity
 * 'invited'    — participant has been invited but has not yet engaged
 * 'unverified' — participant has engaged but identity is not confirmed
 * 'verified'   — participant's identity has been confirmed
 */
export type ParticipantVerificationStatus =
  | 'unknown'
  | 'invited'
  | 'unverified'
  | 'verified';

// ─── PARTICIPANT PROJECT RELATIONSHIP ─────────────────────────────────────────

/**
 * Why a participant is connected to a specific project.
 *
 * Records the nature of the relationship, not just the role.
 * A participant may have different relationships on different projects.
 */
export interface ParticipantProjectRelationship {
  /**
   * The project this relationship applies to.
   */
  projectId: string;

  /**
   * Plain-English description of why this participant is connected.
   * e.g. "Customer who requested the scaffolding quote"
   * e.g. "Surveyor appointed by the main contractor"
   * null when not yet established.
   */
  relationshipDescription: string | null;

  /**
   * ISO 8601 timestamp when this relationship was established.
   * null when not available.
   */
  establishedAt: string | null;

  /**
   * Whether this relationship is currently active.
   */
  active: boolean;
}

// ─── PARTICIPANT ATTRIBUTED STATEMENT ────────────────────────────────────────

/**
 * A statement attributed to a specific participant.
 *
 * Used to record conflicting information from multiple participants.
 * The system retains all attributed statements — it does NOT automatically
 * decide which participant is correct.
 *
 * Example:
 *   Customer says scaffold length = 8m  → AttributedStatement(customer, '8m')
 *   Surveyor says scaffold length = 10m → AttributedStatement(surveyor, '10m')
 *   Both are retained; the field is marked as requiring clarification.
 */
export interface ParticipantAttributedStatement {
  /**
   * Stable identifier for this statement.
   * Format: 'stmt-{base36-timestamp}-{counter}'
   */
  statementId: string;

  /**
   * The participant who made this statement.
   */
  participantId: string;

  /**
   * The role of the participant at the time of the statement.
   * Preserved here so history is accurate even if the role later changes.
   */
  participantRoleAtTime: ParticipantRole;

  /**
   * The project this statement relates to.
   */
  projectId: string;

  /**
   * The field or subject this statement is about.
   * e.g. 'scope.scaffoldLength', 'hirePeriod.weeks'
   */
  subject: string;

  /**
   * The value the participant stated, as a plain string.
   * Never invented — always derived from the participant's actual statement.
   */
  statedValue: string;

  /**
   * The channel through which this statement was made.
   * null when not established.
   */
  channelId: string | null;

  /**
   * ISO 8601 timestamp when this statement was made.
   * null when not available.
   */
  timestamp: string | null;

  /**
   * Whether this statement is in conflict with another participant's statement
   * on the same subject.
   */
  isConflicting: boolean;

  /**
   * Plain-English description of the conflict, if any.
   * null when isConflicting is false.
   */
  conflictDescription: string | null;
}

// ─── PARTICIPANT HISTORY ENTRY ────────────────────────────────────────────────

/**
 * A single entry in a participant's history.
 *
 * Records changes to role, authority, verification status, and project
 * relationships. History is append-only — past entries are never modified.
 *
 * Historical project records retain the participant identity and role that
 * existed when the event occurred.
 */
export interface ParticipantHistoryEntry {
  /**
   * Stable identifier for this history entry.
   * Format: 'hist-{base36-timestamp}-{counter}'
   */
  entryId: string;

  /**
   * ISO 8601 timestamp when this change occurred.
   * null when not available.
   */
  timestamp: string | null;

  /**
   * The type of change recorded.
   */
  changeType:
    | 'role-changed'
    | 'authority-granted'
    | 'authority-revoked'
    | 'permission-granted'
    | 'permission-revoked'
    | 'verification-status-changed'
    | 'relationship-established'
    | 'relationship-ended'
    | 'deactivated'
    | 'reactivated';

  /**
   * Plain-English description of what changed.
   */
  description: string;

  /**
   * The previous value, if applicable.
   * null for additions (e.g. authority-granted with no previous value).
   */
  previousValue: string | null;

  /**
   * The new value, if applicable.
   * null for removals (e.g. authority-revoked).
   */
  newValue: string | null;

  /**
   * The participant or system that triggered this change.
   * null when triggered by the system.
   */
  changedBy: string | null;
}

// ─── PARTICIPANT RECORD ───────────────────────────────────────────────────────

/**
 * A participant in a project — any person or entity that can propose
 * mutations to the project record or supply information about a project.
 *
 * Extended from the original stub to include authority, permissions,
 * verification status, project relationships, attributed statements,
 * and history.
 *
 * BACKWARD COMPATIBILITY:
 * All fields present in the original stub are preserved with the same types.
 * New fields are additions only.
 */
export interface ParticipantRecord {
  /**
   * Stable identifier for this participant.
   * Format: 'part-{base36-timestamp}-{counter}'
   * Set on creation. Never changes.
   */
  participantId: string;

  /**
   * The role of this participant.
   * Reused from project-brain-types.ts — not duplicated.
   */
  role: ParticipantRole;

  /**
   * The channel through which this participant communicates.
   * null when not yet established.
   */
  channelId: string | null;

  /**
   * A reference to the session that created this participant record.
   * null when not associated with a session (e.g. system participant).
   */
  sessionRef: string | null;

  /**
   * ISO 8601 timestamp when this participant was created.
   * null when not available (e.g. during testing).
   */
  createdAt: string | null;

  /**
   * Display name for this participant.
   * null when not yet known.
   * Never invented.
   */
  displayName: string | null;

  /**
   * Whether this participant is currently active.
   * Participants are never deleted — they are deactivated.
   */
  active: boolean;

  // ── EXTENDED FIELDS (Item 2) ────────────────────────────────────────────────

  /**
   * The verification status of this participant's identity.
   * Defaults to 'unknown' on creation.
   *
   * IMPORTANT: This does NOT affect whether the participant's statements
   * are factually correct.
   */
  verificationStatus: ParticipantVerificationStatus;

  /**
   * What this participant is authorised to do.
   * Empty array = no authority granted.
   *
   * Authority does NOT automatically make statements factually correct.
   */
  authority: ParticipantAuthority[];

  /**
   * What project information or actions this participant may access.
   * Empty array = no permissions granted.
   *
   * Designed for future multi-tenant isolation.
   */
  permissions: ParticipantPermission[];

  /**
   * The projects this participant is connected to, and why.
   * A participant may be connected to multiple projects.
   */
  projectRelationships: ParticipantProjectRelationship[];

  /**
   * Attributed statements made by this participant.
   * Append-only — never deleted.
   */
  attributedStatements: ParticipantAttributedStatement[];

  /**
   * History of changes to this participant's role, authority, and status.
   * Append-only — never deleted or modified.
   */
  history: ParticipantHistoryEntry[];
}

// ─── VALIDATION RESULT ────────────────────────────────────────────────────────

/**
 * The result of validating a participant.
 */
export interface ParticipantValidationResult {
  /** Whether the participant is valid */
  valid: boolean;
  /** Plain-English reason if invalid */
  reason: string | null;
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _participantCounter = 0;
let _statementCounter = 0;
let _historyCounter = 0;

function makeParticipantId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _participantCounter += 1;
  return `part-${ts}-${_participantCounter}`;
}

function makeStatementId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _statementCounter += 1;
  return `stmt-${ts}-${_statementCounter}`;
}

function makeHistoryEntryId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _historyCounter += 1;
  return `hist-${ts}-${_historyCounter}`;
}

function nowIso(): string | null {
  return typeof Date !== 'undefined' ? new Date().toISOString() : null;
}

// ─── FACTORY ─────────────────────────────────────────────────────────────────

/**
 * Create a new ParticipantRecord.
 *
 * Pure function — returns a new record, does not mutate any store.
 * The caller is responsible for persisting the record.
 *
 * Backward-compatible: the original four params are still accepted.
 * New optional params default to safe empty values.
 *
 * @param params.role                  The participant's role
 * @param params.channelId             The channel this participant communicates through
 * @param params.sessionRef            Reference to the originating session
 * @param params.displayName           Display name (null if not yet known)
 * @param params.verificationStatus    Identity verification state (default: 'unknown')
 * @param params.authority             Initial authority grants (default: [])
 * @param params.permissions           Initial permissions (default: [])
 * @param params.projectRelationships  Initial project relationships (default: [])
 */
export function createParticipant(params: {
  role: ParticipantRole;
  channelId: string | null;
  sessionRef: string | null;
  displayName: string | null;
  verificationStatus?: ParticipantVerificationStatus;
  authority?: ParticipantAuthority[];
  permissions?: ParticipantPermission[];
  projectRelationships?: ParticipantProjectRelationship[];
}): ParticipantRecord {
  return {
    participantId: makeParticipantId(),
    role: params.role,
    channelId: params.channelId,
    sessionRef: params.sessionRef,
    createdAt: nowIso(),
    displayName: params.displayName,
    active: true,
    verificationStatus: params.verificationStatus ?? 'unknown',
    authority: params.authority ?? [],
    permissions: params.permissions ?? [],
    projectRelationships: params.projectRelationships ?? [],
    attributedStatements: [],
    history: [],
  };
}

// ─── RETRIEVAL ────────────────────────────────────────────────────────────────

/**
 * Retrieve a participant from a list by participantId.
 *
 * Returns null when not found — never throws.
 * Pure function.
 */
export function getParticipant(
  participants: ParticipantRecord[],
  participantId: string,
): ParticipantRecord | null {
  return participants.find(p => p.participantId === participantId) ?? null;
}

// ─── VALIDATION ───────────────────────────────────────────────────────────────

/**
 * Validate that a participant exists, is active, and has the expected role.
 *
 * Used by the mutation pipeline before applying any state change.
 * Pure function — does not mutate anything.
 *
 * @param participants  The list of known participants
 * @param participantId The participant to validate
 * @param requiredRole  If provided, the participant must have this role
 */
export function validateParticipant(
  participants: ParticipantRecord[],
  participantId: string,
  requiredRole?: ParticipantRole,
): ParticipantValidationResult {
  const participant = getParticipant(participants, participantId);

  if (participant === null) {
    return { valid: false, reason: `Participant "${participantId}" not found.` };
  }

  if (!participant.active) {
    return { valid: false, reason: `Participant "${participantId}" is not active.` };
  }

  if (requiredRole !== undefined && participant.role !== requiredRole) {
    return {
      valid: false,
      reason:
        `Participant "${participantId}" has role "${participant.role}" ` +
        `but role "${requiredRole}" is required.`,
    };
  }

  return { valid: true, reason: null };
}

// ─── DEACTIVATE ───────────────────────────────────────────────────────────────

/**
 * Return a copy of the participant with active set to false and a history
 * entry appended.
 *
 * Participants are never deleted — they are deactivated.
 * Pure function — returns a new record, does not mutate the original.
 *
 * @param participant  The participant to deactivate
 * @param changedBy    The participantId or system label that triggered this
 */
export function deactivateParticipant(
  participant: ParticipantRecord,
  changedBy: string | null = null,
): ParticipantRecord {
  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'deactivated',
    description: `Participant "${participant.participantId}" deactivated.`,
    previousValue: 'active',
    newValue: 'inactive',
    changedBy,
  };
  return {
    ...participant,
    active: false,
    history: [...participant.history, entry],
  };
}

// ─── ROLE CHANGE ──────────────────────────────────────────────────────────────

/**
 * Return a copy of the participant with the role changed and a history entry
 * appended.
 *
 * The previous role is preserved in history — historical events retain the
 * role that existed when they occurred.
 *
 * Pure function — returns a new record, does not mutate the original.
 */
export function changeParticipantRole(
  participant: ParticipantRecord,
  newRole: ParticipantRole,
  changedBy: string | null = null,
): ParticipantRecord {
  if (participant.role === newRole) return participant;

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'role-changed',
    description: `Role changed from "${participant.role}" to "${newRole}".`,
    previousValue: participant.role,
    newValue: newRole,
    changedBy,
  };
  return {
    ...participant,
    role: newRole,
    history: [...participant.history, entry],
  };
}

// ─── AUTHORITY ────────────────────────────────────────────────────────────────

/**
 * Return a copy of the participant with the given authority granted.
 * If already granted, returns the participant unchanged.
 *
 * IMPORTANT: Granting authority does NOT make the participant's statements
 * factually correct. Statements remain DECLARED until independently verified.
 *
 * Pure function.
 */
export function grantAuthority(
  participant: ParticipantRecord,
  authority: ParticipantAuthority,
  changedBy: string | null = null,
): ParticipantRecord {
  if (participant.authority.includes(authority)) return participant;

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'authority-granted',
    description: `Authority "${authority}" granted.`,
    previousValue: null,
    newValue: authority,
    changedBy,
  };
  return {
    ...participant,
    authority: [...participant.authority, authority],
    history: [...participant.history, entry],
  };
}

/**
 * Return a copy of the participant with the given authority revoked.
 * If not currently held, returns the participant unchanged.
 *
 * Pure function.
 */
export function revokeAuthority(
  participant: ParticipantRecord,
  authority: ParticipantAuthority,
  changedBy: string | null = null,
): ParticipantRecord {
  if (!participant.authority.includes(authority)) return participant;

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'authority-revoked',
    description: `Authority "${authority}" revoked.`,
    previousValue: authority,
    newValue: null,
    changedBy,
  };
  return {
    ...participant,
    authority: participant.authority.filter(a => a !== authority),
    history: [...participant.history, entry],
  };
}

/**
 * Return whether a participant currently holds a given authority.
 * Pure function.
 */
export function hasAuthority(
  participant: ParticipantRecord,
  authority: ParticipantAuthority,
): boolean {
  return participant.authority.includes(authority);
}

// ─── PERMISSIONS ──────────────────────────────────────────────────────────────

/**
 * Return a copy of the participant with the given permission granted.
 * If already held, returns the participant unchanged.
 *
 * Pure function.
 */
export function grantPermission(
  participant: ParticipantRecord,
  permission: ParticipantPermission,
  changedBy: string | null = null,
): ParticipantRecord {
  if (participant.permissions.includes(permission)) return participant;

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'permission-granted',
    description: `Permission "${permission}" granted.`,
    previousValue: null,
    newValue: permission,
    changedBy,
  };
  return {
    ...participant,
    permissions: [...participant.permissions, permission],
    history: [...participant.history, entry],
  };
}

/**
 * Return a copy of the participant with the given permission revoked.
 * If not currently held, returns the participant unchanged.
 *
 * Pure function.
 */
export function revokePermission(
  participant: ParticipantRecord,
  permission: ParticipantPermission,
  changedBy: string | null = null,
): ParticipantRecord {
  if (!participant.permissions.includes(permission)) return participant;

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'permission-revoked',
    description: `Permission "${permission}" revoked.`,
    previousValue: permission,
    newValue: null,
    changedBy,
  };
  return {
    ...participant,
    permissions: participant.permissions.filter(p => p !== permission),
    history: [...participant.history, entry],
  };
}

/**
 * Return whether a participant currently holds a given permission.
 * Pure function.
 */
export function hasPermission(
  participant: ParticipantRecord,
  permission: ParticipantPermission,
): boolean {
  return participant.permissions.includes(permission);
}

// ─── VERIFICATION STATUS ──────────────────────────────────────────────────────

/**
 * Return a copy of the participant with the verification status updated and
 * a history entry appended.
 *
 * Pure function.
 */
export function setVerificationStatus(
  participant: ParticipantRecord,
  status: ParticipantVerificationStatus,
  changedBy: string | null = null,
): ParticipantRecord {
  if (participant.verificationStatus === status) return participant;

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'verification-status-changed',
    description: `Verification status changed from "${participant.verificationStatus}" to "${status}".`,
    previousValue: participant.verificationStatus,
    newValue: status,
    changedBy,
  };
  return {
    ...participant,
    verificationStatus: status,
    history: [...participant.history, entry],
  };
}

// ─── PROJECT RELATIONSHIP ─────────────────────────────────────────────────────

/**
 * Return a copy of the participant with a new project relationship appended.
 *
 * A participant may be connected to multiple projects.
 * If a relationship for the given projectId already exists and is active,
 * the participant is returned unchanged.
 *
 * Pure function.
 */
export function addProjectRelationship(
  participant: ParticipantRecord,
  relationship: Omit<ParticipantProjectRelationship, 'establishedAt'>,
  changedBy: string | null = null,
): ParticipantRecord {
  const existing = participant.projectRelationships.find(
    r => r.projectId === relationship.projectId && r.active,
  );
  if (existing) return participant;

  const newRelationship: ParticipantProjectRelationship = {
    ...relationship,
    establishedAt: nowIso(),
  };

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'relationship-established',
    description: `Relationship established with project "${relationship.projectId}".`,
    previousValue: null,
    newValue: relationship.projectId,
    changedBy,
  };

  return {
    ...participant,
    projectRelationships: [...participant.projectRelationships, newRelationship],
    history: [...participant.history, entry],
  };
}

/**
 * Return a copy of the participant with the relationship for the given
 * projectId marked as inactive.
 *
 * Pure function.
 */
export function endProjectRelationship(
  participant: ParticipantRecord,
  projectId: string,
  changedBy: string | null = null,
): ParticipantRecord {
  const updated = participant.projectRelationships.map(r =>
    r.projectId === projectId && r.active ? { ...r, active: false } : r,
  );

  if (updated === participant.projectRelationships) return participant;

  const entry: ParticipantHistoryEntry = {
    entryId: makeHistoryEntryId(),
    timestamp: nowIso(),
    changeType: 'relationship-ended',
    description: `Relationship with project "${projectId}" ended.`,
    previousValue: projectId,
    newValue: null,
    changedBy,
  };

  return {
    ...participant,
    projectRelationships: updated,
    history: [...participant.history, entry],
  };
}

/**
 * Return whether a participant has an active relationship with a given project.
 * Pure function.
 *
 * Used for project isolation: a participant without an active relationship
 * to a project should not be able to access or mutate it.
 */
export function hasProjectRelationship(
  participant: ParticipantRecord,
  projectId: string,
): boolean {
  return participant.projectRelationships.some(
    r => r.projectId === projectId && r.active,
  );
}

// ─── ATTRIBUTED STATEMENTS ────────────────────────────────────────────────────

/**
 * Record an attributed statement from a participant.
 *
 * Returns a new [participant, statement] pair — the participant has the
 * statement appended to attributedStatements; the statement is also returned
 * for use in conflict detection.
 *
 * IMPORTANT: Statements are always DECLARED. Authority does NOT make them
 * automatically VERIFIED.
 *
 * Pure function — does not mutate the original participant.
 */
export function recordAttributedStatement(
  participant: ParticipantRecord,
  params: {
    projectId: string;
    subject: string;
    statedValue: string;
    channelId: string | null;
  },
): { participant: ParticipantRecord; statement: ParticipantAttributedStatement } {
  const statement: ParticipantAttributedStatement = {
    statementId: makeStatementId(),
    participantId: participant.participantId,
    participantRoleAtTime: participant.role,
    projectId: params.projectId,
    subject: params.subject,
    statedValue: params.statedValue,
    channelId: params.channelId,
    timestamp: nowIso(),
    isConflicting: false,
    conflictDescription: null,
  };

  const updated: ParticipantRecord = {
    ...participant,
    attributedStatements: [...participant.attributedStatements, statement],
  };

  return { participant: updated, statement };
}

/**
 * Detect conflicts between two attributed statements on the same subject.
 *
 * Returns copies of both statements with isConflicting set to true and
 * conflictDescription populated.
 *
 * The system retains BOTH statements — it does NOT automatically decide
 * which participant is correct, regardless of their roles.
 *
 * Pure function.
 */
export function detectStatementConflict(
  statementA: ParticipantAttributedStatement,
  statementB: ParticipantAttributedStatement,
): {
  statementA: ParticipantAttributedStatement;
  statementB: ParticipantAttributedStatement;
  conflictDescription: string;
} {
  const desc =
    `Conflicting statements on "${statementA.subject}": ` +
    `participant "${statementA.participantId}" stated "${statementA.statedValue}", ` +
    `participant "${statementB.participantId}" stated "${statementB.statedValue}". ` +
    `Requires clarification — neither value has been automatically accepted.`;

  return {
    statementA: { ...statementA, isConflicting: true, conflictDescription: desc },
    statementB: { ...statementB, isConflicting: true, conflictDescription: desc },
    conflictDescription: desc,
  };
}

/**
 * Return all attributed statements for a given project and subject.
 *
 * Used to find conflicting statements across participants.
 * Pure function.
 */
export function getStatementsForSubject(
  participants: ParticipantRecord[],
  projectId: string,
  subject: string,
): ParticipantAttributedStatement[] {
  const results: ParticipantAttributedStatement[] = [];
  for (const p of participants) {
    for (const s of p.attributedStatements) {
      if (s.projectId === projectId && s.subject === subject) {
        results.push(s);
      }
    }
  }
  return results;
}

// ─── ATTRIBUTION SUMMARY ──────────────────────────────────────────────────────

/**
 * Return a plain-English attribution string for a statement.
 *
 * Format: "Provided by [displayName or participantId], [role], on [timestamp], through [channel]."
 *
 * Pure function.
 */
export function formatAttribution(
  participant: ParticipantRecord,
  statement: ParticipantAttributedStatement,
): string {
  const who = participant.displayName ?? participant.participantId;
  const role = statement.participantRoleAtTime;
  const when = statement.timestamp
    ? new Date(statement.timestamp).toLocaleString('en-GB', { timeZone: 'UTC' })
    : 'unknown time';
  const channel = statement.channelId ? `through channel "${statement.channelId}"` : 'through unknown channel';
  return `Provided by ${who}, ${role}, on ${when}, ${channel}.`;
}

// ─── PROJECT ISOLATION CHECK ──────────────────────────────────────────────────

/**
 * Return whether a participant is permitted to access a given project.
 *
 * A participant may access a project only if they have an active relationship
 * with it. This is the first gate for project isolation.
 *
 * NOTE: This is a data-layer check only. Full server-side multi-tenant
 * security requires additional infrastructure not yet implemented.
 *
 * Pure function.
 */
export function canAccessProject(
  participant: ParticipantRecord,
  projectId: string,
): boolean {
  return hasProjectRelationship(participant, projectId);
}
