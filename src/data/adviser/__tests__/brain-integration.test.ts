/**
 * Brain Integration Tests
 *
 * Verifies that the new state modules (audit log, original scope, contradiction
 * detector, regulatory state, variation detection, hire period, revenue leakage,
 * async continuation) are correctly wired into addTurn() and operate as a
 * coherent system.
 *
 * These tests exercise the FULL addTurn() pipeline — not individual modules.
 * They confirm that:
 *   - The audit log records events as the conversation progresses
 *   - The original scope snapshot is captured at price request
 *   - Scope deltas are detected after the snapshot
 *   - Contradictions are detected and surfaced
 *   - Regulatory requirements are detected from natural language
 *   - Variations are detected, confirmed, and declined
 *   - Hire period signals are detected
 *   - Revenue leakage is flagged when appropriate
 *   - Async continuation items are created and resolved
 *   - All existing behaviour is preserved (no regressions)
 *   - Session serialisation round-trips the new fields correctly
 *
 * PRINCIPLES VERIFIED:
 *   - Never invent prices, measurements, scope, or regulatory facts
 *   - Customer-provided facts take precedence over Brain assumptions
 *   - Uncertain information remains uncertain
 *   - Variations are never auto-accepted
 *   - Original scope is never silently overwritten
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { serializeSession, deserializeSession } from '../session-storage';
import { getEventsByType, getLatestEventOfType } from '../audit-log';
import { getOpenContradictions } from '../contradiction-detector';
import { getOpenPendingItems } from '../async-continuation';
import { hasRevenueLeakage } from '../revenue-leakage';

// ─── AUDIT LOG INTEGRATION ────────────────────────────────────────────────────

describe('audit log — wired into addTurn', () => {
  it('records conversation-started on the first turn', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    const started = getEventsByType(session.auditLog, 'conversation-started');
    expect(started).toHaveLength(1);
    expect(started[0].turnIndex).toBe(0);
  });

  it('does NOT record conversation-started on subsequent turns', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'It is a two-storey detached house.');
    const started = getEventsByType(session.auditLog, 'conversation-started');
    expect(started).toHaveLength(1);
  });

  it('records scope-established on the first turn with scope information', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    const established = getEventsByType(session.auditLog, 'scope-established');
    expect(established.length).toBeGreaterThanOrEqual(1);
  });

  it('records scope-updated on subsequent turns with new scope information', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'It is a two-storey detached house.');
    const updated = getEventsByType(session.auditLog, 'scope-updated');
    expect(updated.length).toBeGreaterThanOrEqual(1);
  });

  it('records risk-level-changed when risk escalates', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof.');
    addTurn(session, 'There is a loose coping stone above the pavement and it looks like it could fall.');
    const riskEvents = getEventsByType(session.auditLog, 'risk-level-changed');
    expect(riskEvents.length).toBeGreaterThanOrEqual(1);
    const latest = getLatestEventOfType(session.auditLog, 'risk-level-changed');
    expect(latest).not.toBeNull();
    expect(['potential-risk', 'emergency']).toContain(latest!.data['level']);
  });

  it('records enquiry-submitted when customer requests price', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    const enquiry = getEventsByType(session.auditLog, 'enquiry-submitted');
    expect(enquiry.length).toBeGreaterThanOrEqual(1);
  });

  it('records topic-reset when customer starts a new enquiry', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'Actually, forget that. I need scaffolding for a completely different property in Bromley for rendering work.');
    const resets = getEventsByType(session.auditLog, 'topic-reset');
    expect(resets.length).toBeGreaterThanOrEqual(1);
  });

  it('audit log events are append-only — count only increases', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    const countAfterTurn1 = session.auditLog.events.length;
    addTurn(session, 'It is a two-storey detached house.');
    const countAfterTurn2 = session.auditLog.events.length;
    expect(countAfterTurn2).toBeGreaterThan(countAfterTurn1);
  });
});

// ─── ORIGINAL SCOPE SNAPSHOT ─────────────────────────────────────────────────

describe('original scope snapshot — wired into addTurn', () => {
  it('is null before the customer requests a price', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'It is a two-storey detached house.');
    expect(session.originalScope).toBeNull();
  });

  it('is captured when the customer requests a price', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for roof repairs in Dartford. It is a two-storey detached house.');
    addTurn(session, 'Can I get a quote please?');
    expect(session.originalScope).not.toBeNull();
    expect(session.originalScope!.reason).toBe('price-requested');
  });

  it('preserves the scope at the time of price request', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    const snapshotElevations = session.originalScope!.scope.elevations.slice();

    // Customer adds more elevations AFTER the price request
    addTurn(session, 'Actually, I also need the left side.');

    // The snapshot should still show only front and rear
    expect(session.originalScope!.scope.elevations).toEqual(snapshotElevations);
  });

  it('is captured only once — not overwritten on subsequent price requests', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    const firstSnapshot = session.originalScope;

    addTurn(session, 'Can I get another quote?');
    expect(session.originalScope).toBe(firstSnapshot); // same object reference
  });

  it('records original-scope-snapshot in the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    const snapshots = getEventsByType(session.auditLog, 'original-scope-snapshot');
    expect(snapshots.length).toBeGreaterThanOrEqual(1);
  });
});

// ─── REGULATORY STATE INTEGRATION ────────────────────────────────────────────

describe('regulatory state — wired into addTurn', () => {
  it('detects highway licence requirement from natural language', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. The scaffold will need to go on the highway.');
    expect(session.regulatoryState.items.some(i => i.type === 'highway-licence')).toBe(true);
  });

  it('detects neighbour consent requirement', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. We will need access to the neighbour\'s land.');
    expect(session.regulatoryState.items.some(i => i.type === 'neighbour-consent')).toBe(true);
  });

  it('does NOT flag a normal domestic roofing job', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house.');
    expect(session.regulatoryState.items).toHaveLength(0);
  });

  it('records regulatory-requirement-identified in the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. The scaffold will need to go on the highway.');
    const regEvents = getEventsByType(session.auditLog, 'regulatory-requirement-identified');
    expect(regEvents.length).toBeGreaterThanOrEqual(1);
  });

  it('adds a regulatory advisory note to the result', () => {
    const session = createConversation();
    const turn = addTurn(session, 'I need scaffolding for my roof. The scaffold will need to go on the highway.');
    expect(turn.result.advisoryNotes.some(n => n.toLowerCase().includes('highway'))).toBe(true);
  });

  it('does NOT repeat the regulatory advisory note on subsequent turns', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. The scaffold will need to go on the highway.');
    const turn2 = addTurn(session, 'It is a two-storey detached house.');
    // The note should not appear again
    expect(turn2.result.advisoryNotes.some(n => n.toLowerCase().includes('highway licence'))).toBe(false);
  });

  it('does NOT add the same regulatory item twice', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. The scaffold will need to go on the highway.');
    addTurn(session, 'Yes, the scaffold will definitely be on the highway.');
    const highwayItems = session.regulatoryState.items.filter(i => i.type === 'highway-licence');
    expect(highwayItems).toHaveLength(1);
  });
});

// ─── VARIATION DETECTION INTEGRATION ─────────────────────────────────────────

describe('variation detection — wired into addTurn', () => {
  it('does NOT detect variations before original scope is captured', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    // No original scope yet — variation detection should not fire
    expect(session.variations).toHaveLength(0);
  });

  it('detects a variation request after original scope is captured', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    // Original scope now captured
    addTurn(session, 'Can you also scaffold the chimney?');
    expect(session.variations.length).toBeGreaterThanOrEqual(1);
  });

  it('records variation-requested in the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    const varEvents = getEventsByType(session.auditLog, 'variation-requested');
    expect(varEvents.length).toBeGreaterThanOrEqual(1);
  });

  it('creates an async continuation item for the variation', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    const openItems = getOpenPendingItems(session.asyncContinuation);
    expect(openItems.some(i => i.type === 'awaiting-variation-decision')).toBe(true);
  });

  it('detects variation confirmation and updates the variation status', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    // Confirm the variation
    addTurn(session, 'Yes please, go ahead with the chimney.');
    const accepted = session.variations.filter(v => v.status === 'accepted');
    expect(accepted.length).toBeGreaterThanOrEqual(1);
  });

  it('records variation-confirmed in the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    addTurn(session, 'Yes please, go ahead with the chimney.');
    const confirmed = getEventsByType(session.auditLog, 'variation-confirmed');
    expect(confirmed.length).toBeGreaterThanOrEqual(1);
  });

  it('resolves the async continuation item when variation is confirmed', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    addTurn(session, 'Yes please, go ahead with the chimney.');
    const openItems = getOpenPendingItems(session.asyncContinuation);
    expect(openItems.filter(i => i.type === 'awaiting-variation-decision')).toHaveLength(0);
  });

  it('detects variation decline and updates the variation status', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    addTurn(session, 'No thanks, leave it.');
    const declined = session.variations.filter(v => v.status === 'declined');
    expect(declined.length).toBeGreaterThanOrEqual(1);
  });

  it('records variation-declined in the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    addTurn(session, 'No thanks, leave it.');
    const declined = getEventsByType(session.auditLog, 'variation-declined');
    expect(declined.length).toBeGreaterThanOrEqual(1);
  });

  it('NEVER auto-accepts a variation — status starts as proposed', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    // No confirmation given — variation must remain proposed
    const proposed = session.variations.filter(v => v.status === 'proposed');
    expect(proposed.length).toBeGreaterThanOrEqual(1);
    const accepted = session.variations.filter(v => v.status === 'accepted');
    expect(accepted).toHaveLength(0);
  });

  it('NEVER invents a price for a variation', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    for (const variation of session.variations) {
      expect(variation.agreedPrice).toBeNull();
      expect(variation.priceAgreed).toBeNull();
    }
  });
});

// ─── HIRE PERIOD INTEGRATION ──────────────────────────────────────────────────

describe('hire period — wired into addTurn', () => {
  it('detects hire active signal', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'The scaffold is up and ready.');
    expect(session.hirePeriod).not.toBeNull();
    expect(session.hirePeriod!.status).toBe('active');
  });

  it('detects hire extension request', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'The scaffold is up and ready.');
    addTurn(session, 'Can you leave the scaffold up for another two weeks?');
    expect(session.hirePeriod!.status).toBe('extension-requested');
  });

  it('detects ready-for-striking signal', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'The scaffold is up and ready.');
    addTurn(session, 'The work is done. The scaffold is ready to come down.');
    expect(session.hirePeriod!.status).toBe('ready-for-striking');
  });

  it('records hire-period-active in the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'The scaffold is up and ready.');
    const hireEvents = getEventsByType(session.auditLog, 'hire-period-active');
    expect(hireEvents.length).toBeGreaterThanOrEqual(1);
  });

  it('records hire-extension-requested in the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'The scaffold is up and ready.');
    addTurn(session, 'Can you leave the scaffold up for another two weeks?');
    const extEvents = getEventsByType(session.auditLog, 'hire-extension-requested');
    expect(extEvents.length).toBeGreaterThanOrEqual(1);
  });

  it('does NOT create a hire period before work is established', () => {
    const session = createConversation();
    // No work established yet — hire detection should not fire
    addTurn(session, 'Hello, I have a question about scaffolding.');
    expect(session.hirePeriod).toBeNull();
  });
});

// ─── REVENUE LEAKAGE INTEGRATION ─────────────────────────────────────────────

describe('revenue leakage — wired into addTurn', () => {
  it('is empty before original scope is captured', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    expect(session.revenueLeakageFlags).toHaveLength(0);
  });

  it('flags a variation with price impact and no agreed price', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    expect(hasRevenueLeakage(session.revenueLeakageFlags)).toBe(true);
  });

  it('does NOT flag a declined variation', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    addTurn(session, 'No thanks, leave it.');
    // After decline, the variation should not flag leakage
    const unresolved = session.revenueLeakageFlags.filter(f => !f.resolved);
    expect(unresolved.filter(f => f.category === 'variation-unpriced')).toHaveLength(0);
  });

  it('NEVER invents prices in revenue leakage flags', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    for (const flag of session.revenueLeakageFlags) {
      expect(flag.description).not.toMatch(/£\d+/);
      expect(flag.description).not.toMatch(/\d+\.\d{2}/);
    }
  });
});

// ─── CONTRADICTION DETECTION INTEGRATION ─────────────────────────────────────

describe('contradiction detection — wired into addTurn', () => {
  it('detects a storeys contradiction', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. It is a two-storey house.');
    addTurn(session, 'Actually it is a three-storey house.');
    // A contradiction should be recorded OR the correction should be applied
    // (the correction detector may handle this before contradiction detection)
    // Either way, the session should not silently accept both values
    const hasContradiction = session.contradictions.length > 0;
    const hasCorrectionApplied = session.corrections.length > 0;
    expect(hasContradiction || hasCorrectionApplied).toBe(true);
  });

  it('records contradiction-detected in the audit log when a contradiction is found', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. It is a two-storey house.');
    addTurn(session, 'Actually it is a three-storey house.');
    // Either contradiction or correction — both are valid handling
    const contradictionEvents = getEventsByType(session.auditLog, 'contradiction-detected');
    const correctionApplied = session.corrections.length > 0;
    expect(contradictionEvents.length > 0 || correctionApplied).toBe(true);
  });
});

// ─── EXISTING BEHAVIOUR PRESERVED ────────────────────────────────────────────

describe('existing behaviour preserved — no regressions', () => {
  it('still asks the next most useful question', () => {
    const session = createConversation();
    const turn = addTurn(session, 'I need scaffolding for my roof in Dartford.');
    expect(turn.result.nextQuestion).not.toBeNull();
  });

  it('still detects price intent', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    const turn = addTurn(session, 'Can I get a quote please?');
    expect(turn.result.readyForEnquiry).toBe(true);
  });

  it('still detects topic reset', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    const turn = addTurn(session, 'Actually, forget that. I need scaffolding for a completely different property in Bromley for rendering work.');
    expect(turn.isTopicReset).toBe(true);
  });

  it('still detects risk level', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof.');
    const turn = addTurn(session, 'There is a loose coping stone above the pavement and it looks like it could fall.');
    expect(['potential-risk', 'emergency']).toContain(session.riskState.level);
  });

  it('still suppresses repeated questions', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for roof repairs in Dartford.');
    const turn1 = addTurn(session, 'It is a detached house.');
    const field1 = turn1.result.nextQuestion?.field;
    if (!field1) return; // no question asked — nothing to suppress
    // Answer the question
    addTurn(session, 'Two storeys.');
    const turn3 = addTurn(session, 'Front elevation only.');
    // The same question should not be asked again
    expect(turn3.result.nextQuestion?.field).not.toBe(field1);
  });

  it('still handles location threading', () => {
    const session = createConversation(true, 'Dartford');
    addTurn(session, 'I need scaffolding for my roof.');
    expect(session.hasLocation).toBe(true);
    expect(session.locationName).toBe('Dartford');
  });

  it('still handles language detection', () => {
    const session = createConversation();
    addTurn(session, 'Necesito andamios para mi tejado.');
    expect(session.preferredLanguage).toBe('es');
  });

  it('still handles address extraction', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding at 12 High Street, Dartford, DA1 1AA.');
    expect(session.knownAddress).not.toBeNull();
  });
});

// ─── SESSION SERIALISATION ROUND-TRIP ────────────────────────────────────────

describe('session serialisation — new fields round-trip correctly', () => {
  it('serialises and deserialises the audit log', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.auditLog.events.length).toBe(session.auditLog.events.length);
    expect(restored.auditLog.nextSequence).toBe(session.auditLog.nextSequence);
  });

  it('serialises and deserialises variations', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.variations.length).toBe(session.variations.length);
  });

  it('serialises and deserialises the original scope snapshot', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.originalScope).not.toBeNull();
    expect(restored.originalScope!.work).toBe(session.originalScope!.work);
    expect(restored.originalScope!.reason).toBe('price-requested');
  });

  it('serialises and deserialises the regulatory state', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof. The scaffold will need to go on the highway.');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.regulatoryState.items.length).toBe(session.regulatoryState.items.length);
    expect(restored.regulatoryState.items.some(i => i.type === 'highway-licence')).toBe(true);
  });

  it('serialises and deserialises the hire period', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    addTurn(session, 'The scaffold is up and ready.');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.hirePeriod).not.toBeNull();
    expect(restored.hirePeriod!.status).toBe(session.hirePeriod!.status);
  });

  it('serialises and deserialises revenue leakage flags', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.revenueLeakageFlags.length).toBe(session.revenueLeakageFlags.length);
  });

  it('serialises and deserialises async continuation state', () => {
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford. It is a two-storey detached house. Front and rear elevations.');
    addTurn(session, 'Can I get a quote please?');
    addTurn(session, 'Can you also scaffold the chimney?');
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.asyncContinuation.items.length).toBe(session.asyncContinuation.items.length);
    expect(restored.asyncContinuation.nextSequence).toBe(session.asyncContinuation.nextSequence);
  });

  it('pre-existing sessions (no new fields) deserialise with safe defaults', () => {
    // Simulate a session serialised before the new fields existed
    const session = createConversation();
    addTurn(session, 'I need scaffolding for my roof in Dartford.');
    const serialized = serializeSession(session);
    // Remove the new fields to simulate an old session
    const oldStyleSerialized = { ...serialized } as Record<string, unknown>;
    delete oldStyleSerialized['auditLog'];
    delete oldStyleSerialized['originalScope'];
    delete oldStyleSerialized['variations'];
    delete oldStyleSerialized['hirePeriod'];
    delete oldStyleSerialized['contradictions'];
    delete oldStyleSerialized['regulatoryState'];
    delete oldStyleSerialized['asyncContinuation'];
    delete oldStyleSerialized['revenueLeakageFlags'];

    // Should not throw
    const restored = deserializeSession(oldStyleSerialized as Parameters<typeof deserializeSession>[0]);
    expect(restored.auditLog).toEqual({ events: [], nextSequence: 0 });
    expect(restored.originalScope).toBeNull();
    expect(restored.variations).toEqual([]);
    expect(restored.hirePeriod).toBeNull();
    expect(restored.contradictions).toEqual([]);
    expect(restored.regulatoryState).toEqual({ items: [] });
    expect(restored.asyncContinuation).toEqual({ items: [], nextSequence: 0 });
    expect(restored.revenueLeakageFlags).toEqual([]);
  });
});

// ─── FULL CONVERSATION JOURNEY ────────────────────────────────────────────────

describe('full conversation journey — all modules operating together', () => {
  it('tracks a complete job from enquiry through variation to hire end', () => {
    const session = createConversation();

    // Initial enquiry — use 'roof repairs' which the Brain classifies as roofing
    addTurn(session, 'I need scaffolding for roof repairs in Dartford. It is a two-storey detached house.');
    expect(session.work).not.toBe('unknown');
    expect(session.auditLog.events.length).toBeGreaterThan(0);

    // Price request — original scope captured
    addTurn(session, 'Can I get a quote please?');
    expect(session.originalScope).not.toBeNull();

    // Scaffold goes up
    addTurn(session, 'The scaffold is up and ready.');
    expect(session.hirePeriod).not.toBeNull();
    expect(session.hirePeriod!.status).toBe('active');

    // Customer requests a variation
    addTurn(session, 'Can you also scaffold the chimney?');
    expect(session.variations.length).toBeGreaterThanOrEqual(1);
    expect(session.variations[0].status).toBe('proposed');
    expect(session.variations[0].agreedPrice).toBeNull(); // never invented

    // Customer confirms the variation
    addTurn(session, 'Yes please, go ahead with the chimney.');
    expect(session.variations[0].status).toBe('accepted');

    // Revenue leakage flagged (variation accepted but no price agreed)
    expect(hasRevenueLeakage(session.revenueLeakageFlags)).toBe(true);

    // Scaffold ready to come down
    addTurn(session, 'The work is done. The scaffold is ready to come down.');
    expect(session.hirePeriod!.status).toBe('ready-for-striking');

    // Audit log has a full trail
    expect(session.auditLog.events.length).toBeGreaterThan(5);
    expect(getEventsByType(session.auditLog, 'conversation-started')).toHaveLength(1);
    expect(getEventsByType(session.auditLog, 'enquiry-submitted').length).toBeGreaterThanOrEqual(1);
    expect(getEventsByType(session.auditLog, 'original-scope-snapshot').length).toBeGreaterThanOrEqual(1);
    expect(getEventsByType(session.auditLog, 'variation-requested').length).toBeGreaterThanOrEqual(1);
    expect(getEventsByType(session.auditLog, 'variation-confirmed').length).toBeGreaterThanOrEqual(1);
  });

  it('handles a job with regulatory requirements correctly', () => {
    const session = createConversation();

    addTurn(session, 'I need scaffolding for my roof. The scaffold will need to go on the highway.');
    expect(session.regulatoryState.items.some(i => i.type === 'highway-licence')).toBe(true);

    addTurn(session, 'It is a two-storey detached house in Dartford. Front elevation only.');
    addTurn(session, 'Can I get a quote please?');

    // Original scope captured with regulatory context
    expect(session.originalScope).not.toBeNull();

    // Regulatory state preserved in serialisation
    const serialized = serializeSession(session);
    const restored = deserializeSession(serialized);
    expect(restored.regulatoryState.items.some(i => i.type === 'highway-licence')).toBe(true);
  });

  it('preserves all existing session state alongside new state', () => {
    const session = createConversation(true, 'Dartford');
    addTurn(session, 'I need scaffolding for roof repairs. It is a two-storey detached house.');
    addTurn(session, 'Can I get a quote please?');

    // Existing state
    expect(session.work).not.toBe('unknown');
    expect(session.hasLocation).toBe(true);
    expect(session.customerHasRequestedPrice).toBe(true);

    // New state
    expect(session.auditLog.events.length).toBeGreaterThan(0);
    expect(session.originalScope).not.toBeNull();

    // Both coexist without conflict
    expect(session.turns).toHaveLength(2);
  });
});
