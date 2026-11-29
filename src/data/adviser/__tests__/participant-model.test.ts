/**
 * Participant Model — Tests (Item 2 of Project-State Architecture)
 *
 * Covers:
 *   1.  Participant creation — stable ID, role, defaults
 *   2.  Stable participant ID — uniqueness, format
 *   3.  Role — all extended roles accepted; role change with history
 *   4.  Project relationship — add, query, end, isolation
 *   5.  Authority — grant, revoke, hasAuthority; authority ≠ verified fact
 *   6.  Permissions — grant, revoke, hasPermission
 *   7.  Verification status — set, history; status ≠ factual correctness
 *   8.  Attribution — recordAttributedStatement, formatAttribution
 *   9.  History — append-only; past entries never modified
 *  10.  Participant conflicts/disagreements — detectStatementConflict; both retained
 *  11.  Compatibility with existing Project Record (createParticipant signature)
 *  12.  Deactivation — active=false, history entry, original unchanged
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import { describe, it, expect } from 'vitest';

import {
  createParticipant,
  getParticipant,
  validateParticipant,
  deactivateParticipant,
  changeParticipantRole,
  grantAuthority,
  revokeAuthority,
  hasAuthority,
  grantPermission,
  revokePermission,
  hasPermission,
  setVerificationStatus,
  addProjectRelationship,
  endProjectRelationship,
  hasProjectRelationship,
  canAccessProject,
  recordAttributedStatement,
  detectStatementConflict,
  getStatementsForSubject,
  formatAttribution,
} from '../participant';

import type {
  ParticipantRecord,
  ParticipantAuthority,
  ParticipantPermission,
  ParticipantVerificationStatus,
} from '../participant';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeCustomer(displayName: string | null = null): ParticipantRecord {
  return createParticipant({
    role: 'customer',
    channelId: null,
    sessionRef: null,
    displayName,
  });
}

function makeSurveyor(): ParticipantRecord {
  return createParticipant({
    role: 'surveyor',
    channelId: 'ch-web',
    sessionRef: null,
    displayName: 'J. Smith',
  });
}

// ─── SECTION 1: Participant creation ─────────────────────────────────────────

describe('createParticipant() — creation', () => {

  it('returns a ParticipantRecord with participantId set', () => {
    const p = makeCustomer();
    expect(p.participantId).toBeTruthy();
    expect(typeof p.participantId).toBe('string');
  });

  it('sets role correctly', () => {
    const p = makeCustomer();
    expect(p.role).toBe('customer');
  });

  it('sets displayName when provided', () => {
    const p = createParticipant({ role: 'customer', channelId: null, sessionRef: null, displayName: 'Alice' });
    expect(p.displayName).toBe('Alice');
  });

  it('displayName is null when not provided', () => {
    const p = makeCustomer();
    expect(p.displayName).toBeNull();
  });

  it('active is true on creation', () => {
    const p = makeCustomer();
    expect(p.active).toBe(true);
  });

  it('verificationStatus defaults to "unknown"', () => {
    const p = makeCustomer();
    expect(p.verificationStatus).toBe('unknown');
  });

  it('authority defaults to empty array', () => {
    const p = makeCustomer();
    expect(p.authority).toEqual([]);
  });

  it('permissions defaults to empty array', () => {
    const p = makeCustomer();
    expect(p.permissions).toEqual([]);
  });

  it('projectRelationships defaults to empty array', () => {
    const p = makeCustomer();
    expect(p.projectRelationships).toEqual([]);
  });

  it('attributedStatements starts empty', () => {
    const p = makeCustomer();
    expect(p.attributedStatements).toEqual([]);
  });

  it('history starts empty', () => {
    const p = makeCustomer();
    expect(p.history).toEqual([]);
  });

  it('createdAt is a valid ISO timestamp', () => {
    const p = makeCustomer();
    expect(p.createdAt).not.toBeNull();
    expect(() => new Date(p.createdAt!)).not.toThrow();
    expect(new Date(p.createdAt!).getFullYear()).toBeGreaterThan(2020);
  });

  it('accepts initial authority array', () => {
    const p = createParticipant({
      role: 'surveyor',
      channelId: null,
      sessionRef: null,
      displayName: null,
      authority: ['provide-measurements', 'provide-information'],
    });
    expect(p.authority).toContain('provide-measurements');
    expect(p.authority).toContain('provide-information');
  });

  it('accepts initial permissions array', () => {
    const p = createParticipant({
      role: 'contractor',
      channelId: null,
      sessionRef: null,
      displayName: null,
      permissions: ['read-scope', 'read-measurements'],
    });
    expect(p.permissions).toContain('read-scope');
    expect(p.permissions).toContain('read-measurements');
  });

  it('accepts initial verificationStatus', () => {
    const p = createParticipant({
      role: 'customer',
      channelId: null,
      sessionRef: null,
      displayName: null,
      verificationStatus: 'invited',
    });
    expect(p.verificationStatus).toBe('invited');
  });
});

// ─── SECTION 2: Stable participant ID ────────────────────────────────────────

describe('Stable participant ID', () => {

  it('two participants have different IDs', () => {
    const a = makeCustomer();
    const b = makeCustomer();
    expect(a.participantId).not.toBe(b.participantId);
  });

  it('ID starts with "part-"', () => {
    const p = makeCustomer();
    expect(p.participantId.startsWith('part-')).toBe(true);
  });

  it('ID does not change after role change', () => {
    const p = makeCustomer();
    const original = p.participantId;
    const updated = changeParticipantRole(p, 'authorised_participant');
    expect(updated.participantId).toBe(original);
  });

  it('ID does not change after authority grant', () => {
    const p = makeCustomer();
    const original = p.participantId;
    const updated = grantAuthority(p, 'provide-information');
    expect(updated.participantId).toBe(original);
  });

  it('ID does not change after deactivation', () => {
    const p = makeCustomer();
    const original = p.participantId;
    const deactivated = deactivateParticipant(p);
    expect(deactivated.participantId).toBe(original);
  });
});

// ─── SECTION 3: Role ─────────────────────────────────────────────────────────

describe('Role', () => {

  const allRoles = [
    'homeowner', 'builder', 'trade', 'observer',
    'customer', 'contractor', 'office_admin', 'surveyor',
    'site_manager', 'architect_designer', 'authorised_participant', 'other',
  ] as const;

  for (const role of allRoles) {
    it(`accepts role "${role}"`, () => {
      const p = createParticipant({ role, channelId: null, sessionRef: null, displayName: null });
      expect(p.role).toBe(role);
    });
  }

  it('changeParticipantRole returns new record with updated role', () => {
    const p = makeCustomer();
    const updated = changeParticipantRole(p, 'authorised_participant');
    expect(updated.role).toBe('authorised_participant');
  });

  it('changeParticipantRole does not mutate original', () => {
    const p = makeCustomer();
    changeParticipantRole(p, 'authorised_participant');
    expect(p.role).toBe('customer');
  });

  it('changeParticipantRole appends a history entry', () => {
    const p = makeCustomer();
    const updated = changeParticipantRole(p, 'site_manager');
    expect(updated.history.length).toBe(1);
    expect(updated.history[0].changeType).toBe('role-changed');
    expect(updated.history[0].previousValue).toBe('customer');
    expect(updated.history[0].newValue).toBe('site_manager');
  });

  it('changeParticipantRole is a no-op when role is unchanged', () => {
    const p = makeCustomer();
    const same = changeParticipantRole(p, 'customer');
    expect(same).toBe(p); // same reference
  });
});

// ─── SECTION 4: Project relationship ─────────────────────────────────────────

describe('Project relationship', () => {

  it('addProjectRelationship adds a relationship', () => {
    const p = makeCustomer();
    const updated = addProjectRelationship(p, {
      projectId: 'proj-abc',
      relationshipDescription: 'Customer who requested the quote',
      active: true,
    });
    expect(updated.projectRelationships.length).toBe(1);
    expect(updated.projectRelationships[0].projectId).toBe('proj-abc');
  });

  it('addProjectRelationship sets establishedAt', () => {
    const p = makeCustomer();
    const updated = addProjectRelationship(p, {
      projectId: 'proj-abc',
      relationshipDescription: null,
      active: true,
    });
    expect(updated.projectRelationships[0].establishedAt).not.toBeNull();
  });

  it('addProjectRelationship appends a history entry', () => {
    const p = makeCustomer();
    const updated = addProjectRelationship(p, {
      projectId: 'proj-abc',
      relationshipDescription: null,
      active: true,
    });
    expect(updated.history.length).toBe(1);
    expect(updated.history[0].changeType).toBe('relationship-established');
  });

  it('addProjectRelationship is a no-op if active relationship already exists', () => {
    const p = makeCustomer();
    const once = addProjectRelationship(p, { projectId: 'proj-abc', relationshipDescription: null, active: true });
    const twice = addProjectRelationship(once, { projectId: 'proj-abc', relationshipDescription: null, active: true });
    expect(twice.projectRelationships.length).toBe(1);
  });

  it('hasProjectRelationship returns true for active relationship', () => {
    const p = makeCustomer();
    const updated = addProjectRelationship(p, { projectId: 'proj-abc', relationshipDescription: null, active: true });
    expect(hasProjectRelationship(updated, 'proj-abc')).toBe(true);
  });

  it('hasProjectRelationship returns false for unknown project', () => {
    const p = makeCustomer();
    expect(hasProjectRelationship(p, 'proj-unknown')).toBe(false);
  });

  it('endProjectRelationship marks relationship inactive', () => {
    const p = makeCustomer();
    const withRel = addProjectRelationship(p, { projectId: 'proj-abc', relationshipDescription: null, active: true });
    const ended = endProjectRelationship(withRel, 'proj-abc');
    expect(hasProjectRelationship(ended, 'proj-abc')).toBe(false);
    expect(ended.projectRelationships[0].active).toBe(false);
  });

  it('endProjectRelationship appends a history entry', () => {
    const p = makeCustomer();
    const withRel = addProjectRelationship(p, { projectId: 'proj-abc', relationshipDescription: null, active: true });
    const ended = endProjectRelationship(withRel, 'proj-abc');
    const lastEntry = ended.history[ended.history.length - 1];
    expect(lastEntry.changeType).toBe('relationship-ended');
  });

  it('canAccessProject returns true when active relationship exists', () => {
    const p = makeCustomer();
    const updated = addProjectRelationship(p, { projectId: 'proj-abc', relationshipDescription: null, active: true });
    expect(canAccessProject(updated, 'proj-abc')).toBe(true);
  });

  it('canAccessProject returns false when no relationship exists', () => {
    const p = makeCustomer();
    expect(canAccessProject(p, 'proj-abc')).toBe(false);
  });

  it('canAccessProject returns false after relationship ended (project isolation)', () => {
    const p = makeCustomer();
    const withRel = addProjectRelationship(p, { projectId: 'proj-abc', relationshipDescription: null, active: true });
    const ended = endProjectRelationship(withRel, 'proj-abc');
    expect(canAccessProject(ended, 'proj-abc')).toBe(false);
  });

  it('participant on project A cannot access project B', () => {
    const p = makeCustomer();
    const withRel = addProjectRelationship(p, { projectId: 'proj-A', relationshipDescription: null, active: true });
    expect(canAccessProject(withRel, 'proj-B')).toBe(false);
  });
});

// ─── SECTION 5: Authority ─────────────────────────────────────────────────────

describe('Authority', () => {

  it('grantAuthority adds authority', () => {
    const p = makeCustomer();
    const updated = grantAuthority(p, 'provide-information');
    expect(hasAuthority(updated, 'provide-information')).toBe(true);
  });

  it('grantAuthority appends a history entry', () => {
    const p = makeCustomer();
    const updated = grantAuthority(p, 'provide-information');
    expect(updated.history.length).toBe(1);
    expect(updated.history[0].changeType).toBe('authority-granted');
    expect(updated.history[0].newValue).toBe('provide-information');
  });

  it('grantAuthority is a no-op if already held', () => {
    const p = makeCustomer();
    const once = grantAuthority(p, 'provide-information');
    const twice = grantAuthority(once, 'provide-information');
    expect(twice).toBe(once); // same reference
  });

  it('revokeAuthority removes authority', () => {
    const p = makeCustomer();
    const granted = grantAuthority(p, 'provide-measurements');
    const revoked = revokeAuthority(granted, 'provide-measurements');
    expect(hasAuthority(revoked, 'provide-measurements')).toBe(false);
  });

  it('revokeAuthority appends a history entry', () => {
    const p = makeCustomer();
    const granted = grantAuthority(p, 'provide-measurements');
    const revoked = revokeAuthority(granted, 'provide-measurements');
    const lastEntry = revoked.history[revoked.history.length - 1];
    expect(lastEntry.changeType).toBe('authority-revoked');
    expect(lastEntry.previousValue).toBe('provide-measurements');
  });

  it('revokeAuthority is a no-op if not held', () => {
    const p = makeCustomer();
    const same = revokeAuthority(p, 'approve-pricing');
    expect(same).toBe(p);
  });

  it('hasAuthority returns false for authority not granted', () => {
    const p = makeCustomer();
    expect(hasAuthority(p, 'approve-variations')).toBe(false);
  });

  it('authority does NOT automatically make statements factually correct', () => {
    // A surveyor with provide-measurements authority still produces DECLARED facts.
    // This test verifies the model does not claim otherwise.
    const surveyor = makeSurveyor();
    const withAuth = grantAuthority(surveyor, 'provide-measurements');
    // The participant has authority — but their statements are still DECLARED
    // (this is a model-level assertion, not a runtime check)
    expect(hasAuthority(withAuth, 'provide-measurements')).toBe(true);
    // No field on the record claims statements are verified
    expect(withAuth.verificationStatus).toBe('unknown'); // identity, not statement status
  });

  it('all authority values are accepted', () => {
    const authorities: ParticipantAuthority[] = [
      'provide-information',
      'provide-measurements',
      'request-changes',
      'propose-variations',
      'approve-variations',
      'approve-pricing',
      'access-project-information',
    ];
    let p = makeCustomer();
    for (const auth of authorities) {
      p = grantAuthority(p, auth);
    }
    expect(p.authority.length).toBe(authorities.length);
  });
});

// ─── SECTION 6: Permissions ───────────────────────────────────────────────────

describe('Permissions', () => {

  it('grantPermission adds permission', () => {
    const p = makeCustomer();
    const updated = grantPermission(p, 'read-scope');
    expect(hasPermission(updated, 'read-scope')).toBe(true);
  });

  it('grantPermission appends a history entry', () => {
    const p = makeCustomer();
    const updated = grantPermission(p, 'read-scope');
    expect(updated.history.length).toBe(1);
    expect(updated.history[0].changeType).toBe('permission-granted');
  });

  it('grantPermission is a no-op if already held', () => {
    const p = makeCustomer();
    const once = grantPermission(p, 'read-scope');
    const twice = grantPermission(once, 'read-scope');
    expect(twice).toBe(once);
  });

  it('revokePermission removes permission', () => {
    const p = makeCustomer();
    const granted = grantPermission(p, 'write-scope');
    const revoked = revokePermission(granted, 'write-scope');
    expect(hasPermission(revoked, 'write-scope')).toBe(false);
  });

  it('revokePermission appends a history entry', () => {
    const p = makeCustomer();
    const granted = grantPermission(p, 'write-scope');
    const revoked = revokePermission(granted, 'write-scope');
    const lastEntry = revoked.history[revoked.history.length - 1];
    expect(lastEntry.changeType).toBe('permission-revoked');
  });

  it('revokePermission is a no-op if not held', () => {
    const p = makeCustomer();
    const same = revokePermission(p, 'write-pricing');
    expect(same).toBe(p);
  });

  it('all permission values are accepted', () => {
    const perms: ParticipantPermission[] = [
      'read-scope', 'read-measurements', 'read-variations',
      'read-pricing', 'read-audit-log',
      'write-scope', 'write-measurements', 'write-variations', 'write-pricing',
    ];
    let p = makeCustomer();
    for (const perm of perms) {
      p = grantPermission(p, perm);
    }
    expect(p.permissions.length).toBe(perms.length);
  });
});

// ─── SECTION 7: Verification status ──────────────────────────────────────────

describe('Verification status', () => {

  it('setVerificationStatus updates the status', () => {
    const p = makeCustomer();
    const updated = setVerificationStatus(p, 'invited');
    expect(updated.verificationStatus).toBe('invited');
  });

  it('setVerificationStatus appends a history entry', () => {
    const p = makeCustomer();
    const updated = setVerificationStatus(p, 'verified');
    expect(updated.history.length).toBe(1);
    expect(updated.history[0].changeType).toBe('verification-status-changed');
    expect(updated.history[0].previousValue).toBe('unknown');
    expect(updated.history[0].newValue).toBe('verified');
  });

  it('setVerificationStatus is a no-op when status unchanged', () => {
    const p = makeCustomer(); // starts as 'unknown'
    const same = setVerificationStatus(p, 'unknown');
    expect(same).toBe(p);
  });

  it('all verification status values are accepted', () => {
    const statuses: ParticipantVerificationStatus[] = ['unknown', 'invited', 'unverified', 'verified'];
    for (const status of statuses) {
      const p = createParticipant({
        role: 'customer', channelId: null, sessionRef: null, displayName: null,
        verificationStatus: status,
      });
      expect(p.verificationStatus).toBe(status);
    }
  });

  it('verification status does not affect statement factual correctness', () => {
    // A verified participant's statements are still DECLARED — not auto-verified.
    // This is a model-level assertion.
    const p = makeCustomer();
    const verified = setVerificationStatus(p, 'verified');
    // The record has no field that claims statements are auto-verified
    expect(verified.verificationStatus).toBe('verified');
    expect(verified.attributedStatements).toEqual([]); // no statements yet
  });

  it('does not mutate original participant', () => {
    const p = makeCustomer();
    setVerificationStatus(p, 'verified');
    expect(p.verificationStatus).toBe('unknown');
  });
});

// ─── SECTION 8: Attribution ───────────────────────────────────────────────────

describe('Attribution — recordAttributedStatement()', () => {

  it('returns a statement with participantId set', () => {
    const p = makeCustomer();
    const { statement } = recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: 'ch-web',
    });
    expect(statement.participantId).toBe(p.participantId);
  });

  it('statement has statementId set', () => {
    const p = makeCustomer();
    const { statement } = recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    expect(statement.statementId).toBeTruthy();
    expect(statement.statementId.startsWith('stmt-')).toBe(true);
  });

  it('statement preserves participantRoleAtTime', () => {
    const p = makeCustomer();
    const { statement } = recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    expect(statement.participantRoleAtTime).toBe('customer');
  });

  it('statement is appended to participant.attributedStatements', () => {
    const p = makeCustomer();
    const { participant: updated } = recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    expect(updated.attributedStatements.length).toBe(1);
  });

  it('does not mutate original participant', () => {
    const p = makeCustomer();
    recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    expect(p.attributedStatements.length).toBe(0);
  });

  it('statement isConflicting defaults to false', () => {
    const p = makeCustomer();
    const { statement } = recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    expect(statement.isConflicting).toBe(false);
    expect(statement.conflictDescription).toBeNull();
  });

  it('formatAttribution returns a non-empty string', () => {
    const p = createParticipant({
      role: 'customer', channelId: null, sessionRef: null, displayName: 'Alice',
    });
    const { statement } = recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: 'ch-web',
    });
    const attr = formatAttribution(p, statement);
    expect(typeof attr).toBe('string');
    expect(attr.length).toBeGreaterThan(0);
    expect(attr).toContain('Alice');
    expect(attr).toContain('customer');
  });

  it('formatAttribution uses participantId when displayName is null', () => {
    const p = makeCustomer(); // displayName null
    const { statement } = recordAttributedStatement(p, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    const attr = formatAttribution(p, statement);
    expect(attr).toContain(p.participantId);
  });
});

// ─── SECTION 9: History ───────────────────────────────────────────────────────

describe('History — append-only', () => {

  it('history entries accumulate across multiple changes', () => {
    let p = makeCustomer();
    p = grantAuthority(p, 'provide-information');
    p = grantPermission(p, 'read-scope');
    p = setVerificationStatus(p, 'invited');
    expect(p.history.length).toBe(3);
  });

  it('history entry IDs start with "hist-"', () => {
    const p = makeCustomer();
    const updated = grantAuthority(p, 'provide-information');
    expect(updated.history[0].entryId.startsWith('hist-')).toBe(true);
  });

  it('history entries are never modified — earlier entries preserved after later changes', () => {
    let p = makeCustomer();
    p = grantAuthority(p, 'provide-information');
    const firstEntryId = p.history[0].entryId;
    p = grantPermission(p, 'read-scope');
    // First entry still present and unchanged
    expect(p.history[0].entryId).toBe(firstEntryId);
    expect(p.history[0].changeType).toBe('authority-granted');
  });

  it('history entry has timestamp', () => {
    const p = makeCustomer();
    const updated = grantAuthority(p, 'provide-information');
    expect(updated.history[0].timestamp).not.toBeNull();
  });

  it('deactivation appends a history entry', () => {
    const p = makeCustomer();
    const deactivated = deactivateParticipant(p);
    expect(deactivated.history.length).toBe(1);
    expect(deactivated.history[0].changeType).toBe('deactivated');
  });

  it('role change history preserves previous role', () => {
    const p = makeCustomer();
    const updated = changeParticipantRole(p, 'site_manager');
    expect(updated.history[0].previousValue).toBe('customer');
    expect(updated.history[0].newValue).toBe('site_manager');
  });
});

// ─── SECTION 10: Participant conflicts / disagreements ────────────────────────

describe('Participant conflicts — detectStatementConflict()', () => {

  it('marks both statements as conflicting', () => {
    const customer = makeCustomer();
    const surveyor = makeSurveyor();

    const { statement: custStmt } = recordAttributedStatement(customer, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    const { statement: survStmt } = recordAttributedStatement(surveyor, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '10m',
      channelId: null,
    });

    const result = detectStatementConflict(custStmt, survStmt);
    expect(result.statementA.isConflicting).toBe(true);
    expect(result.statementB.isConflicting).toBe(true);
  });

  it('conflictDescription is non-empty and mentions both values', () => {
    const customer = makeCustomer();
    const surveyor = makeSurveyor();

    const { statement: custStmt } = recordAttributedStatement(customer, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '8m',
      channelId: null,
    });
    const { statement: survStmt } = recordAttributedStatement(surveyor, {
      projectId: 'proj-abc',
      subject: 'scope.scaffoldLength',
      statedValue: '10m',
      channelId: null,
    });

    const { conflictDescription } = detectStatementConflict(custStmt, survStmt);
    expect(conflictDescription).toContain('8m');
    expect(conflictDescription).toContain('10m');
  });

  it('conflictDescription mentions that neither value is automatically accepted', () => {
    const customer = makeCustomer();
    const surveyor = makeSurveyor();

    const { statement: custStmt } = recordAttributedStatement(customer, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '8m', channelId: null,
    });
    const { statement: survStmt } = recordAttributedStatement(surveyor, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '10m', channelId: null,
    });

    const { conflictDescription } = detectStatementConflict(custStmt, survStmt);
    expect(conflictDescription.toLowerCase()).toContain('neither');
  });

  it('does NOT automatically decide which participant is correct', () => {
    // Even though surveyor has higher authority, the system retains both values.
    const customer = makeCustomer();
    let surveyor = makeSurveyor();
    surveyor = grantAuthority(surveyor, 'provide-measurements');

    const { statement: custStmt } = recordAttributedStatement(customer, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '8m', channelId: null,
    });
    const { statement: survStmt } = recordAttributedStatement(surveyor, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '10m', channelId: null,
    });

    const result = detectStatementConflict(custStmt, survStmt);
    // Both statements are retained — neither is discarded
    expect(result.statementA.statedValue).toBe('8m');
    expect(result.statementB.statedValue).toBe('10m');
    // Both are marked conflicting — no automatic resolution
    expect(result.statementA.isConflicting).toBe(true);
    expect(result.statementB.isConflicting).toBe(true);
  });

  it('detectStatementConflict does not mutate original statements', () => {
    const customer = makeCustomer();
    const surveyor = makeSurveyor();

    const { statement: custStmt } = recordAttributedStatement(customer, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '8m', channelId: null,
    });
    const { statement: survStmt } = recordAttributedStatement(surveyor, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '10m', channelId: null,
    });

    detectStatementConflict(custStmt, survStmt);
    // Originals unchanged
    expect(custStmt.isConflicting).toBe(false);
    expect(survStmt.isConflicting).toBe(false);
  });

  it('getStatementsForSubject returns all statements for a subject', () => {
    const customer = makeCustomer();
    const surveyor = makeSurveyor();

    const { participant: updatedCustomer } = recordAttributedStatement(customer, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '8m', channelId: null,
    });
    const { participant: updatedSurveyor } = recordAttributedStatement(surveyor, {
      projectId: 'proj-abc', subject: 'scope.scaffoldLength', statedValue: '10m', channelId: null,
    });

    const statements = getStatementsForSubject(
      [updatedCustomer, updatedSurveyor],
      'proj-abc',
      'scope.scaffoldLength',
    );
    expect(statements.length).toBe(2);
    expect(statements.map(s => s.statedValue)).toContain('8m');
    expect(statements.map(s => s.statedValue)).toContain('10m');
  });

  it('getStatementsForSubject returns empty array when no statements exist', () => {
    const customer = makeCustomer();
    const statements = getStatementsForSubject([customer], 'proj-abc', 'scope.scaffoldLength');
    expect(statements).toEqual([]);
  });

  it('getStatementsForSubject does not return statements for a different project', () => {
    const customer = makeCustomer();
    const { participant: updated } = recordAttributedStatement(customer, {
      projectId: 'proj-A', subject: 'scope.scaffoldLength', statedValue: '8m', channelId: null,
    });
    const statements = getStatementsForSubject([updated], 'proj-B', 'scope.scaffoldLength');
    expect(statements).toEqual([]);
  });
});

// ─── SECTION 11: Compatibility with existing Project Record ───────────────────

describe('Compatibility with existing Project Record', () => {

  it('createParticipant with original four params still works', () => {
    const p = createParticipant({
      role: 'homeowner',
      channelId: null,
      sessionRef: null,
      displayName: null,
    });
    expect(p.participantId).toBeTruthy();
    expect(p.role).toBe('homeowner');
    expect(p.active).toBe(true);
  });

  it('original roles homeowner/builder/trade/observer still accepted', () => {
    for (const role of ['homeowner', 'builder', 'trade', 'observer'] as const) {
      const p = createParticipant({ role, channelId: null, sessionRef: null, displayName: null });
      expect(p.role).toBe(role);
    }
  });

  it('getParticipant retrieves by participantId', () => {
    const a = makeCustomer();
    const b = makeCustomer();
    const found = getParticipant([a, b], b.participantId);
    expect(found?.participantId).toBe(b.participantId);
  });

  it('getParticipant returns null for unknown ID', () => {
    const p = makeCustomer();
    expect(getParticipant([p], 'part-unknown')).toBeNull();
  });

  it('validateParticipant passes for active participant', () => {
    const p = makeCustomer();
    const result = validateParticipant([p], p.participantId);
    expect(result.valid).toBe(true);
    expect(result.reason).toBeNull();
  });

  it('validateParticipant fails for inactive participant', () => {
    const p = makeCustomer();
    const inactive = deactivateParticipant(p);
    const result = validateParticipant([inactive], inactive.participantId);
    expect(result.valid).toBe(false);
    expect(result.reason).toBeTruthy();
  });

  it('validateParticipant fails for wrong role', () => {
    const p = makeCustomer();
    const result = validateParticipant([p], p.participantId, 'contractor');
    expect(result.valid).toBe(false);
  });

  it('validateParticipant fails for unknown participant', () => {
    const result = validateParticipant([], 'part-unknown');
    expect(result.valid).toBe(false);
  });

  it('deactivateParticipant does not mutate the original', () => {
    const p = makeCustomer();
    const inactive = deactivateParticipant(p);
    expect(p.active).toBe(true);
    expect(inactive.active).toBe(false);
  });
});

// ─── SECTION 12: Deactivation ─────────────────────────────────────────────────

describe('Deactivation', () => {

  it('deactivateParticipant sets active to false', () => {
    const p = makeCustomer();
    const deactivated = deactivateParticipant(p);
    expect(deactivated.active).toBe(false);
  });

  it('deactivateParticipant preserves all other fields', () => {
    const p = createParticipant({
      role: 'surveyor',
      channelId: 'ch-web',
      sessionRef: 'sess-1',
      displayName: 'J. Smith',
    });
    const deactivated = deactivateParticipant(p);
    expect(deactivated.role).toBe('surveyor');
    expect(deactivated.channelId).toBe('ch-web');
    expect(deactivated.displayName).toBe('J. Smith');
    expect(deactivated.participantId).toBe(p.participantId);
  });

  it('deactivateParticipant appends a history entry', () => {
    const p = makeCustomer();
    const deactivated = deactivateParticipant(p);
    expect(deactivated.history.length).toBe(1);
    expect(deactivated.history[0].changeType).toBe('deactivated');
    expect(deactivated.history[0].previousValue).toBe('active');
    expect(deactivated.history[0].newValue).toBe('inactive');
  });

  it('deactivateParticipant records changedBy when provided', () => {
    const p = makeCustomer();
    const deactivated = deactivateParticipant(p, 'system');
    expect(deactivated.history[0].changedBy).toBe('system');
  });

  it('deactivated participant fails validateParticipant', () => {
    const p = makeCustomer();
    const deactivated = deactivateParticipant(p);
    const result = validateParticipant([deactivated], deactivated.participantId);
    expect(result.valid).toBe(false);
  });
});
