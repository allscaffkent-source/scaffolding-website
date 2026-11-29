/**
 * Semantic Transaction — Specification & Invariance Tests
 *
 * Tests for proposeTransaction() — the deterministic validation layer that
 * checks proposed state mutations against invariants before any mutation
 * is applied to the session.
 *
 * TRANSACTION INVARIANTS TESTED:
 *   1.  Valid transaction: no violations when all proposed mutations are safe
 *   2.  No overwriting a verified fact (blocking)
 *   3.  No cross-contaminating measurements (advisory)
 *   4.  No silent scope regression on elevations (advisory)
 *   5.  No uncorrected work type change (advisory)
 *   6.  No uncorrected building type change (advisory)
 *   7.  No uncorrected storey change (advisory)
 *   8.  No address overwrite without confirmation (advisory)
 *   9.  Correction signal downgrades blocking violations to advisory
 *  10.  Expansion language suppresses work-change violation
 *
 * SEMANTIC INVARIANCE TESTS:
 *  11.  Discourse role is preserved on the transaction
 *  12.  hasCorrectionSignal is preserved on the transaction
 *  13.  Proposed mutations are correctly extracted from interpretation
 *  14.  Empty proposed mutations produce a valid transaction with no violations
 *  15.  Advisory violations do not make valid: false
 *
 * INVENTOR: Stewart Smith
 * PRODUCT: Ask It — Ask a Scaffolder (first trade implementation)
 * DOCUMENTED ORIGIN DATE: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import { interpretMessage, type SemanticSessionContext } from '../semantic-interpretation';
import { proposeTransaction } from '../semantic-transaction';
import type { ConversationSession } from '../conversation-context';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/** Minimal session context for interpretMessage */
function freshCtx(overrides: Partial<SemanticSessionContext> = {}): SemanticSessionContext {
  return {
    work: 'unknown',
    lastQuestion: null,
    turnCount: 0,
    hasLocation: false,
    ...overrides,
  };
}

/**
 * Build a minimal ConversationSession stub for proposeTransaction.
 * Only the fields read by proposeTransaction are populated.
 */
function sessionStub(overrides: Partial<ConversationSession> = {}): ConversationSession {
  return {
    work: 'unknown',
    scope: {
      buildingType: 'unknown',
      storeys: 'unknown',
      elevations: [],
      accessRoutes: [],
      features: [],
      roofType: 'unknown',
      timescale: 'unknown',
      occupiedStatus: 'unknown',
      chimneyCount: null,
      windowCount: null,
      workingLevel: null,
      siteType: null,
    },
    knownAddress: null,
    addressConfirmed: false,
    semanticFacts: [],
    declaredFacts: { facts: [], conflicts: [] },
    ...overrides,
  } as unknown as ConversationSession;
}

// ─── INVARIANT 1: Valid transaction ───────────────────────────────────────────

describe('Invariant 1 — valid transaction: no violations when mutations are safe', () => {
  it('produces valid: true for a fresh session with new work type', () => {
    const interp = interpretMessage(
      'I need rendering scaffolding on my semi-detached',
      freshCtx(),
    );
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.valid).toBe(true);
  });

  it('produces zero violations for a fresh session', () => {
    const interp = interpretMessage(
      'I need rendering scaffolding on my semi-detached',
      freshCtx(),
    );
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.violations).toHaveLength(0);
  });

  it('produces valid: true for an acknowledgement', () => {
    const interp = interpretMessage('ok thanks', freshCtx({ turnCount: 2 }));
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.valid).toBe(true);
  });

  it('produces valid: true for a price request with no mutations', () => {
    const interp = interpretMessage('Can I get a quote?', freshCtx({ turnCount: 3 }));
    const tx = proposeTransaction(interp, sessionStub({ work: 'rendering' }));
    expect(tx.valid).toBe(true);
  });
});

// ─── INVARIANT 2: No overwriting a verified fact ──────────────────────────────

describe('Invariant 2 — no overwriting a verified fact (blocking)', () => {
  it('produces a blocking violation when a verified measurement would be overwritten', () => {
    const session = sessionStub({
      semanticFacts: [
        {
          subject: 'rear-elevation',
          dimension: 'width',
          rawValue: '8m',
          turnIndex: 0,
        } as never,
      ],
      declaredFacts: {
        facts: [
          {
            id: 'fact-1',
            factType: 'rear-elevation:width',
            declaredValue: '8m',
            status: 'verified',
            verifiedValue: '8m',
            turnIndex: 0,
          } as never,
        ],
        conflicts: [],
      },
    });

    const interp = interpretMessage(
      'The rear elevation is 10 metres wide',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, session);

    const blocking = tx.violations.filter(v => v.severity === 'blocking');
    expect(blocking.length).toBeGreaterThan(0);
  });

  it('marks the transaction as invalid when a blocking violation exists', () => {
    const session = sessionStub({
      semanticFacts: [],
      declaredFacts: {
        facts: [
          {
            id: 'fact-1',
            factType: 'rear-elevation:width',
            declaredValue: '8m',
            status: 'verified',
            verifiedValue: '8m',
            turnIndex: 0,
          } as never,
        ],
        conflicts: [],
      },
    });

    const interp = interpretMessage(
      'The rear elevation is 10 metres wide',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, session);
    expect(tx.valid).toBe(false);
  });

  it('names the invariant correctly', () => {
    const session = sessionStub({
      semanticFacts: [],
      declaredFacts: {
        facts: [
          {
            id: 'fact-1',
            factType: 'rear-elevation:width',
            declaredValue: '8m',
            status: 'verified',
            verifiedValue: '8m',
            turnIndex: 0,
          } as never,
        ],
        conflicts: [],
      },
    });

    const interp = interpretMessage(
      'The rear elevation is 10 metres wide',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, session);
    const v = tx.violations.find(v => v.invariant === 'no-overwrite-verified-fact');
    expect(v).toBeDefined();
  });
});

// ─── INVARIANT 3: No cross-contaminating measurements ─────────────────────────

describe('Invariant 3 — no cross-contaminating measurements (advisory)', () => {
  it('produces an advisory violation when the same measurement value was previously attached to a different subject', () => {
    // The extractor produces "8 metres" as rawValue from "8 metres wide"
    // We seed the session with the same rawValue on a DIFFERENT subject
    const session = sessionStub({
      semanticFacts: [
        {
          subject: 'front-elevation',
          dimension: 'width',
          rawValue: '8 metres',
          turnIndex: 0,
        } as never,
      ],
      declaredFacts: { facts: [], conflicts: [] },
    });

    // Same "8 metres" measurement but now attached to rear-elevation
    const interp = interpretMessage(
      'The rear elevation is 8 metres wide',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, session);

    const advisory = tx.violations.filter(
      v => v.severity === 'advisory' && v.invariant === 'no-cross-contaminate-measurement',
    );
    expect(advisory.length).toBeGreaterThan(0);
  });

  it('does NOT produce a cross-contamination violation when the subject is the same', () => {
    const session = sessionStub({
      semanticFacts: [
        {
          subject: 'rear-elevation',
          dimension: 'width',
          rawValue: '8 metres',
          turnIndex: 0,
        } as never,
      ],
      declaredFacts: { facts: [], conflicts: [] },
    });

    const interp = interpretMessage(
      'The rear elevation is 8 metres wide',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, session);

    const crossContam = tx.violations.filter(
      v => v.invariant === 'no-cross-contaminate-measurement',
    );
    expect(crossContam).toHaveLength(0);
  });

  it('transaction remains valid (advisory only) for cross-contamination', () => {
    const session = sessionStub({
      semanticFacts: [
        {
          subject: 'front-elevation',
          dimension: 'width',
          rawValue: '8 metres',
          turnIndex: 0,
        } as never,
      ],
      declaredFacts: { facts: [], conflicts: [] },
    });

    const interp = interpretMessage(
      'The rear elevation is 8 metres wide',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, session);
    expect(tx.valid).toBe(true);
    expect(tx.hasAdvisoryViolations).toBe(true);
  });
});

// ─── INVARIANT 4: No silent scope regression ──────────────────────────────────

describe('Invariant 4 — no silent scope regression on elevations (advisory)', () => {
  it('produces an advisory violation when proposed elevations are a strict subset of established', () => {
    const session = sessionStub({
      scope: {
        buildingType: 'semi-detached',
        storeys: 'two',
        elevations: ['front', 'rear', 'left'] as never[],
        accessRoutes: [],
        features: [],
        roofType: 'unknown',
        timescale: 'unknown',
        occupiedStatus: 'unknown',
        chimneyCount: null,
        windowCount: null,
        workingLevel: null,
        siteType: null,
      },
    });

    // Proposes only "front" — a strict subset of [front, rear, left]
    const interp = interpretMessage(
      'Just the front elevation please',
      freshCtx({ turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const regression = tx.violations.filter(v => v.invariant === 'no-silent-scope-regression');
    expect(regression.length).toBeGreaterThan(0);
    expect(regression[0].severity).toBe('advisory');
  });

  it('does NOT produce a regression violation when correction signal is present', () => {
    const session = sessionStub({
      scope: {
        buildingType: 'semi-detached',
        storeys: 'two',
        elevations: ['front', 'rear', 'left'] as never[],
        accessRoutes: [],
        features: [],
        roofType: 'unknown',
        timescale: 'unknown',
        occupiedStatus: 'unknown',
        chimneyCount: null,
        windowCount: null,
        workingLevel: null,
        siteType: null,
      },
    });

    const interp = interpretMessage(
      'Actually just the front elevation',
      freshCtx({ turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const regression = tx.violations.filter(v => v.invariant === 'no-silent-scope-regression');
    expect(regression).toHaveLength(0);
  });
});

// ─── INVARIANT 5: No uncorrected work type change ─────────────────────────────

describe('Invariant 5 — no uncorrected work type change (advisory)', () => {
  it('produces an advisory violation when work changes without correction signal', () => {
    const session = sessionStub({ work: 'rendering' });

    const interp = interpretMessage(
      'I need roof replacement scaffolding',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const workViolation = tx.violations.find(v => v.invariant === 'no-uncorrected-work-change');
    expect(workViolation).toBeDefined();
    expect(workViolation?.severity).toBe('advisory');
  });

  it('does NOT produce a work violation when correction signal is present', () => {
    const session = sessionStub({ work: 'rendering' });

    const interp = interpretMessage(
      'Actually I need roof replacement not rendering',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const workViolation = tx.violations.find(v => v.invariant === 'no-uncorrected-work-change');
    expect(workViolation).toBeUndefined();
  });

  it('does NOT produce a work violation when expansion language is present', () => {
    const session = sessionStub({ work: 'rendering' });

    const interp = interpretMessage(
      'Also I need roof replacement scaffolding as well',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const workViolation = tx.violations.find(v => v.invariant === 'no-uncorrected-work-change');
    expect(workViolation).toBeUndefined();
  });
});

// ─── INVARIANT 6: No uncorrected building type change ─────────────────────────

describe('Invariant 6 — no uncorrected building type change (advisory)', () => {
  it('produces an advisory violation when building type changes without correction signal', () => {
    const session = sessionStub({
      scope: {
        buildingType: 'semi-detached',
        storeys: 'two',
        elevations: [],
        accessRoutes: [],
        features: [],
        roofType: 'unknown',
        timescale: 'unknown',
        occupiedStatus: 'unknown',
        chimneyCount: null,
        windowCount: null,
        workingLevel: null,
        siteType: null,
      },
    });

    const interp = interpretMessage(
      'It is a detached house',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const v = tx.violations.find(v => v.invariant === 'no-uncorrected-building-type-change');
    expect(v).toBeDefined();
    expect(v?.severity).toBe('advisory');
  });

  it('does NOT produce a building type violation when correction signal is present', () => {
    const session = sessionStub({
      scope: {
        buildingType: 'semi-detached',
        storeys: 'two',
        elevations: [],
        accessRoutes: [],
        features: [],
        roofType: 'unknown',
        timescale: 'unknown',
        occupiedStatus: 'unknown',
        chimneyCount: null,
        windowCount: null,
        workingLevel: null,
        siteType: null,
      },
    });

    const interp = interpretMessage(
      'Sorry I meant detached not semi-detached',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const v = tx.violations.find(v => v.invariant === 'no-uncorrected-building-type-change');
    expect(v).toBeUndefined();
  });
});

// ─── INVARIANT 7: No uncorrected storey change ────────────────────────────────

describe('Invariant 7 — no uncorrected storey change (advisory)', () => {
  it('produces an advisory violation when storeys change without correction signal', () => {
    const session = sessionStub({
      scope: {
        buildingType: 'semi-detached',
        storeys: 'two',
        elevations: [],
        accessRoutes: [],
        features: [],
        roofType: 'unknown',
        timescale: 'unknown',
        occupiedStatus: 'unknown',
        chimneyCount: null,
        windowCount: null,
        workingLevel: null,
        siteType: null,
      },
    });

    const interp = interpretMessage(
      'It is three storeys',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const v = tx.violations.find(v => v.invariant === 'no-uncorrected-storey-change');
    expect(v).toBeDefined();
    expect(v?.severity).toBe('advisory');
  });

  it('does NOT produce a storey violation when correction signal is present', () => {
    const session = sessionStub({
      scope: {
        buildingType: 'semi-detached',
        storeys: 'two',
        elevations: [],
        accessRoutes: [],
        features: [],
        roofType: 'unknown',
        timescale: 'unknown',
        occupiedStatus: 'unknown',
        chimneyCount: null,
        windowCount: null,
        workingLevel: null,
        siteType: null,
      },
    });

    const interp = interpretMessage(
      'Actually it is three storeys not two',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const v = tx.violations.find(v => v.invariant === 'no-uncorrected-storey-change');
    expect(v).toBeUndefined();
  });
});

// ─── INVARIANT 8: No address overwrite without confirmation ───────────────────

describe('Invariant 8 — no address overwrite without confirmation (advisory)', () => {
  it('produces an advisory violation when address changes without confirmation', () => {
    const session = sessionStub({
      knownAddress: '10 High Street, Sidcup, DA14 6EL',
      addressConfirmed: false,
    });

    const interp = interpretMessage(
      'The address is 42 Station Road, Bromley, BR1 1AA',
      freshCtx({ turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const v = tx.violations.find(v => v.invariant === 'no-address-overwrite-without-confirmation');
    expect(v).toBeDefined();
    expect(v?.severity).toBe('advisory');
  });

  it('does NOT produce an address violation when no existing address', () => {
    const session = sessionStub({ knownAddress: null });

    const interp = interpretMessage(
      'The address is 42 Station Road, Bromley, BR1 1AA',
      freshCtx({ turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const v = tx.violations.find(v => v.invariant === 'no-address-overwrite-without-confirmation');
    expect(v).toBeUndefined();
  });

  it('does NOT produce an address violation when correction signal is present', () => {
    const session = sessionStub({
      knownAddress: '10 High Street, Sidcup, DA14 6EL',
      addressConfirmed: false,
    });

    const interp = interpretMessage(
      'Actually the address is 42 Station Road, Bromley, BR1 1AA',
      freshCtx({ turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    const v = tx.violations.find(v => v.invariant === 'no-address-overwrite-without-confirmation');
    expect(v).toBeUndefined();
  });
});

// ─── INVARIANT 9: Correction signal downgrades blocking to advisory ────────────

describe('Invariant 9 — correction signal downgrades blocking violations to advisory', () => {
  it('downgrades a verified-fact overwrite to advisory when correction signal is present', () => {
    const session = sessionStub({
      semanticFacts: [],
      declaredFacts: {
        facts: [
          {
            id: 'fact-1',
            factType: 'rear-elevation:width',
            declaredValue: '8m',
            status: 'verified',
            verifiedValue: '8m',
            turnIndex: 0,
          } as never,
        ],
        conflicts: [],
      },
    });

    // With correction signal — "actually" before the new measurement
    const interp = interpretMessage(
      'Actually the rear elevation is 10 metres wide not 8',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, session);

    // Should be valid (no blocking violations)
    expect(tx.valid).toBe(true);

    // The violation should be advisory, not blocking
    const v = tx.violations.find(v => v.invariant === 'no-overwrite-verified-fact');
    if (v) {
      expect(v.severity).toBe('advisory');
    }
  });
});

// ─── INVARIANT 10: Expansion language suppresses work-change violation ─────────

describe('Invariant 10 — expansion language suppresses work-change violation', () => {
  it('does not flag work change when "also" is present', () => {
    const session = sessionStub({ work: 'rendering' });
    const interp = interpretMessage(
      'Also I need chimney scaffolding',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);
    const v = tx.violations.find(v => v.invariant === 'no-uncorrected-work-change');
    expect(v).toBeUndefined();
  });

  it('does not flag work change when "and" is present', () => {
    const session = sessionStub({ work: 'rendering' });
    const interp = interpretMessage(
      'Rendering and chimney repointing',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);
    const v = tx.violations.find(v => v.invariant === 'no-uncorrected-work-change');
    expect(v).toBeUndefined();
  });
});

// ─── SEMANTIC INVARIANCE 11: Discourse role preserved ─────────────────────────

describe('Semantic invariance 11 — discourse role preserved on transaction', () => {
  it('preserves price-request discourse role', () => {
    const interp = interpretMessage('Can I get a quote?', freshCtx({ turnCount: 2 }));
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.discourseRole).toBe('price-request');
  });

  it('preserves contact-request discourse role', () => {
    const interp = interpretMessage('Can I call you?', freshCtx({ turnCount: 2 }));
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.discourseRole).toBe('contact-request');
  });

  it('preserves new-info discourse role', () => {
    const interp = interpretMessage('I need rendering on my semi-detached', freshCtx());
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.discourseRole).toBe('new-info');
  });
});

// ─── SEMANTIC INVARIANCE 12: hasCorrectionSignal preserved ────────────────────

describe('Semantic invariance 12 — hasCorrectionSignal preserved on transaction', () => {
  it('sets hasCorrectionSignal: true when correction signal present', () => {
    const interp = interpretMessage(
      'Actually it is three storeys',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.hasCorrectionSignal).toBe(true);
  });

  it('sets hasCorrectionSignal: false when no correction signal', () => {
    const interp = interpretMessage(
      'It is three storeys',
      freshCtx({ turnCount: 2 }),
    );
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.hasCorrectionSignal).toBe(false);
  });
});

// ─── SEMANTIC INVARIANCE 13: Proposed mutations correctly extracted ────────────

describe('Semantic invariance 13 — proposed mutations correctly extracted', () => {
  it('extracts work mutation from interpretation', () => {
    const interp = interpretMessage('I need rendering scaffolding', freshCtx());
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.proposed.work).toBe('rendering');
  });

  it('extracts buildingType mutation from interpretation', () => {
    const interp = interpretMessage('It is a semi-detached house', freshCtx());
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.proposed.buildingType).toBe('semi-detached');
  });

  it('extracts storeys mutation from interpretation', () => {
    const interp = interpretMessage('It is two storeys', freshCtx());
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.proposed.storeys).toBe('two');
  });

  it('extracts elevations mutation from interpretation', () => {
    const interp = interpretMessage('Front and rear elevations', freshCtx());
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.proposed.elevations).not.toBeNull();
    expect(tx.proposed.elevations?.length).toBeGreaterThan(0);
  });

  it('sets null for fields not present in interpretation', () => {
    const interp = interpretMessage('ok thanks', freshCtx({ turnCount: 2 }));
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.proposed.work).toBeNull();
    expect(tx.proposed.buildingType).toBeNull();
    expect(tx.proposed.storeys).toBeNull();
  });
});

// ─── SEMANTIC INVARIANCE 14: Empty proposed mutations ─────────────────────────

describe('Semantic invariance 14 — empty proposed mutations produce valid transaction', () => {
  it('produces valid: true with no violations for an acknowledgement', () => {
    const interp = interpretMessage('ok', freshCtx({ turnCount: 2 }));
    const tx = proposeTransaction(interp, sessionStub({ work: 'rendering' }));
    expect(tx.valid).toBe(true);
    expect(tx.violations).toHaveLength(0);
  });

  it('produces valid: true with no violations for off-topic message', () => {
    const interp = interpretMessage('what is the weather like', freshCtx({ turnCount: 0 }));
    const tx = proposeTransaction(interp, sessionStub());
    expect(tx.valid).toBe(true);
    expect(tx.violations).toHaveLength(0);
  });
});

// ─── SEMANTIC INVARIANCE 15: Advisory violations do not make valid: false ──────

describe('Semantic invariance 15 — advisory violations do not make valid: false', () => {
  it('valid remains true when only advisory violations exist', () => {
    const session = sessionStub({ work: 'rendering' });
    // Work change without correction — advisory only
    const interp = interpretMessage(
      'I need roof replacement scaffolding',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);
    expect(tx.valid).toBe(true);
    expect(tx.hasAdvisoryViolations).toBe(true);
  });

  it('violations array is sorted blocking-first', () => {
    const session = sessionStub({
      work: 'rendering',
      semanticFacts: [],
      declaredFacts: {
        facts: [
          {
            id: 'fact-1',
            factType: 'rear-elevation:width',
            declaredValue: '8m',
            status: 'verified',
            verifiedValue: '8m',
            turnIndex: 0,
          } as never,
        ],
        conflicts: [],
      },
    });

    // This message triggers both a blocking violation (verified fact overwrite)
    // and potentially advisory violations — blocking should come first
    const interp = interpretMessage(
      'The rear elevation is 10 metres wide and I need roof replacement',
      freshCtx({ work: 'rendering', turnCount: 3 }),
    );
    const tx = proposeTransaction(interp, session);

    if (tx.violations.length >= 2) {
      const firstSeverity = tx.violations[0].severity;
      const lastSeverity = tx.violations[tx.violations.length - 1].severity;
      // If first is advisory, last must not be blocking
      if (firstSeverity === 'advisory') {
        expect(lastSeverity).toBe('advisory');
      }
      // If first is blocking, that's correct order
    }
  });
});

// ─── INTEGRATION: addTurn() wires semantic interpretation ─────────────────────

describe('Integration — addTurn() wires semanticInterpretation and semanticTransaction', () => {
  it('turn has semanticInterpretation after addTurn()', async () => {
    const { createConversation, addTurn } = await import('../conversation-context');
    const session = createConversation();
    const turn = addTurn(session, 'I need rendering on my semi-detached house in Sidcup');
    expect(turn.semanticInterpretation).toBeDefined();
    expect(turn.semanticInterpretation.discourseRole).toBe('new-info');
  });

  it('turn has semanticTransaction after addTurn()', async () => {
    const { createConversation, addTurn } = await import('../conversation-context');
    const session = createConversation();
    const turn = addTurn(session, 'I need rendering on my semi-detached house in Sidcup');
    expect(turn.semanticTransaction).toBeDefined();
    expect(typeof turn.semanticTransaction.valid).toBe('boolean');
  });

  it('semanticInterpretation.entities.work matches brain result work', async () => {
    const { createConversation, addTurn } = await import('../conversation-context');
    const session = createConversation();
    const turn = addTurn(session, 'I need rendering scaffolding');
    expect(turn.semanticInterpretation.entities.work?.value).toBe('rendering');
  });

  it('semanticInterpretation.entities.storeys extracted correctly', async () => {
    const { createConversation, addTurn } = await import('../conversation-context');
    const session = createConversation();
    const turn = addTurn(session, 'It is a two-storey semi-detached house');
    expect(turn.semanticInterpretation.entities.storeys?.value).toBe('two');
  });

  it('price-request discourse role is set on turn', async () => {
    const { createConversation, addTurn } = await import('../conversation-context');
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    const turn2 = addTurn(session, 'Can I get a quote please?');
    expect(turn2.semanticInterpretation.discourseRole).toBe('price-request');
  });

  it('correction discourse role is set on turn', async () => {
    const { createConversation, addTurn } = await import('../conversation-context');
    const session = createConversation();
    addTurn(session, 'I need rendering on my semi-detached in Sidcup');
    const turn2 = addTurn(session, 'Actually it is a detached house not semi-detached');
    expect(turn2.semanticInterpretation.discourseRole).toBe('correction');
  });
});
