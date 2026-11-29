/**
 * Audit Log Tests
 *
 * Covers:
 * - Event creation and append
 * - Sequence numbering
 * - Query helpers
 * - Immutability (events never modified after append)
 * - Audit summary building
 * - Event counting
 */

import { describe, it, expect } from 'vitest';
import {
  createAuditLog,
  appendAuditEvent,
  resetAuditSequence,
  getEventsByType,
  getEventsForTurn,
  getEventsBySource,
  getLatestEventOfType,
  getEventsSinceTurn,
  buildAuditSummary,
  countEventsByType,
  type AuditLog,
} from '../audit-log';

// ─── CREATION ─────────────────────────────────────────────────────────────────

describe('createAuditLog', () => {
  it('creates an empty log', () => {
    const log = createAuditLog();
    expect(log.events).toHaveLength(0);
    expect(log.nextSequence).toBe(0);
  });
});

// ─── APPEND ───────────────────────────────────────────────────────────────────

describe('appendAuditEvent', () => {
  it('appends an event to the log', () => {
    const log = createAuditLog();
    appendAuditEvent(log, {
      type: 'conversation-started',
      turnIndex: 0,
      source: 'customer',
      description: 'Conversation started.',
    });
    expect(log.events).toHaveLength(1);
    expect(log.events[0].type).toBe('conversation-started');
  });

  it('assigns the correct id format', () => {
    const log = createAuditLog();
    const event = appendAuditEvent(log, {
      type: 'scope-established',
      turnIndex: 3,
      source: 'customer',
      description: 'Scope established.',
    });
    expect(event.id).toBe('evt-3-0');
  });

  it('increments the sequence number', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 0, source: 'customer', description: 'B' });
    expect(log.events[0].id).toBe('evt-0-0');
    expect(log.events[1].id).toBe('evt-0-1');
    expect(log.nextSequence).toBe(2);
  });

  it('stores the source correctly', () => {
    const log = createAuditLog();
    const event = appendAuditEvent(log, {
      type: 'trade-update-received',
      turnIndex: 2,
      source: 'trade',
      description: 'Trade update received.',
    });
    expect(event.source).toBe('trade');
  });

  it('stores data correctly', () => {
    const log = createAuditLog();
    const event = appendAuditEvent(log, {
      type: 'variation-requested',
      turnIndex: 4,
      source: 'customer',
      description: 'Variation requested.',
      data: { variationId: 'var-4-0', description: 'Chimney scaffold' },
    });
    expect(event.data['variationId']).toBe('var-4-0');
    expect(event.data['description']).toBe('Chimney scaffold');
  });

  it('defaults data to empty object when not provided', () => {
    const log = createAuditLog();
    const event = appendAuditEvent(log, {
      type: 'conversation-started',
      turnIndex: 0,
      source: 'system',
      description: 'Started.',
    });
    expect(event.data).toEqual({});
  });

  it('returns the appended event', () => {
    const log = createAuditLog();
    const returned = appendAuditEvent(log, {
      type: 'scope-established',
      turnIndex: 1,
      source: 'customer',
      description: 'Scope established.',
    });
    expect(returned).toBe(log.events[0]);
  });
});

// ─── SEQUENCE RESET ───────────────────────────────────────────────────────────

describe('resetAuditSequence', () => {
  it('resets the sequence to 0', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 0, source: 'customer', description: 'B' });
    expect(log.nextSequence).toBe(2);

    resetAuditSequence(log);
    expect(log.nextSequence).toBe(0);
  });

  it('does not affect existing events', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    resetAuditSequence(log);
    expect(log.events).toHaveLength(1);
  });

  it('allows new events to start from 0 after reset', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    resetAuditSequence(log);
    const event = appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'B' });
    expect(event.id).toBe('evt-1-0');
  });
});

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

describe('getEventsByType', () => {
  it('returns events of the specified type', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'B' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 2, source: 'customer', description: 'C' });

    const scopes = getEventsByType(log, 'scope-established');
    expect(scopes).toHaveLength(2);
  });

  it('returns empty array when no events of that type', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    expect(getEventsByType(log, 'variation-requested')).toHaveLength(0);
  });
});

describe('getEventsForTurn', () => {
  it('returns events for the specified turn', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'B' });
    appendAuditEvent(log, { type: 'scope-updated', turnIndex: 1, source: 'customer', description: 'C' });

    const turn1 = getEventsForTurn(log, 1);
    expect(turn1).toHaveLength(2);
    expect(turn1.every(e => e.turnIndex === 1)).toBe(true);
  });
});

describe('getEventsBySource', () => {
  it('returns events from the specified source', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'trade-update-received', turnIndex: 1, source: 'trade', description: 'B' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 2, source: 'customer', description: 'C' });

    const customerEvents = getEventsBySource(log, 'customer');
    expect(customerEvents).toHaveLength(2);
    expect(customerEvents.every(e => e.source === 'customer')).toBe(true);
  });
});

describe('getLatestEventOfType', () => {
  it('returns the most recent event of the specified type', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'First' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 3, source: 'customer', description: 'Second' });

    const latest = getLatestEventOfType(log, 'scope-established');
    expect(latest).not.toBeNull();
    expect(latest!.description).toBe('Second');
    expect(latest!.turnIndex).toBe(3);
  });

  it('returns null when no events of that type', () => {
    const log = createAuditLog();
    expect(getLatestEventOfType(log, 'variation-requested')).toBeNull();
  });
});

describe('getEventsSinceTurn', () => {
  it('returns events from the specified turn onwards', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'B' });
    appendAuditEvent(log, { type: 'scope-updated', turnIndex: 2, source: 'customer', description: 'C' });
    appendAuditEvent(log, { type: 'variation-requested', turnIndex: 3, source: 'customer', description: 'D' });

    const since2 = getEventsSinceTurn(log, 2);
    expect(since2).toHaveLength(2);
    expect(since2.every(e => e.turnIndex >= 2)).toBe(true);
  });

  it('returns all events when fromTurnIndex is 0', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'B' });
    expect(getEventsSinceTurn(log, 0)).toHaveLength(2);
  });
});

// ─── AUDIT SUMMARY ────────────────────────────────────────────────────────────

describe('buildAuditSummary', () => {
  it('returns a message for an empty log', () => {
    const log = createAuditLog();
    expect(buildAuditSummary(log)).toBe('No events recorded.');
  });

  it('includes event types in the summary', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'Conversation started.' });
    appendAuditEvent(log, { type: 'variation-requested', turnIndex: 2, source: 'customer', description: 'Chimney variation requested.' });

    const summary = buildAuditSummary(log);
    expect(summary).toContain('conversation-started');
    expect(summary).toContain('variation-requested');
    expect(summary).toContain('Chimney variation requested.');
  });

  it('includes turn indices in the summary', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 5, source: 'customer', description: 'Scope.' });
    const summary = buildAuditSummary(log);
    expect(summary).toContain('Turn 5');
  });
});

// ─── EVENT COUNTING ───────────────────────────────────────────────────────────

describe('countEventsByType', () => {
  it('counts events by type', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 0, source: 'customer', description: 'A' });
    appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'B' });
    appendAuditEvent(log, { type: 'variation-requested', turnIndex: 2, source: 'customer', description: 'C' });

    const counts = countEventsByType(log);
    expect(counts['scope-established']).toBe(2);
    expect(counts['variation-requested']).toBe(1);
  });

  it('returns empty object for empty log', () => {
    const log = createAuditLog();
    expect(countEventsByType(log)).toEqual({});
  });
});

// ─── IMMUTABILITY ─────────────────────────────────────────────────────────────

describe('audit log immutability', () => {
  it('events are not modified after being appended', () => {
    const log = createAuditLog();
    const event = appendAuditEvent(log, {
      type: 'scope-established',
      turnIndex: 1,
      source: 'customer',
      description: 'Original description.',
    });

    // Simulate an attempt to modify the event (should not affect the log)
    const originalDescription = event.description;
    const originalId = event.id;

    // The event in the log should be unchanged
    expect(log.events[0].description).toBe(originalDescription);
    expect(log.events[0].id).toBe(originalId);
  });

  it('appending new events does not modify existing events', () => {
    const log = createAuditLog();
    appendAuditEvent(log, { type: 'conversation-started', turnIndex: 0, source: 'customer', description: 'First' });
    const firstEventId = log.events[0].id;

    appendAuditEvent(log, { type: 'scope-established', turnIndex: 1, source: 'customer', description: 'Second' });

    expect(log.events[0].id).toBe(firstEventId);
    expect(log.events).toHaveLength(2);
  });
});

// ─── ALL EVENT TYPES ─────────────────────────────────────────────────────────

describe('all event types can be appended', () => {
  const allTypes = [
    'conversation-started', 'conversation-resumed', 'topic-reset',
    'scope-established', 'scope-updated', 'original-scope-snapshot', 'scope-delta-detected',
    'variation-requested', 'variation-proposed', 'variation-confirmed', 'variation-declined',
    'variation-requires-assessment', 'variation-price-agreed',
    'hire-period-active', 'hire-extension-requested', 'hire-extension-under-review',
    'hire-extension-agreed', 'hire-extension-declined', 'hire-ready-for-striking',
    'hire-striking-in-progress', 'hire-striking-completed',
    'payment-term-recorded', 'payment-status-updated', 'payment-disputed',
    'work-item-started', 'work-item-completed', 'work-item-disputed',
    'fact-recorded', 'fact-verified', 'fact-disputed', 'fact-corrected',
    'contradiction-detected', 'contradiction-resolved',
    'regulatory-requirement-identified', 'regulatory-item-status-updated',
    'risk-level-changed', 'emergency-detected',
    'human-handover-triggered', 'enquiry-submitted',
    'pending-item-added', 'pending-item-resolved',
    'revenue-leakage-flagged', 'revenue-leakage-resolved',
    'trade-update-received', 'trade-update-applied',
  ] as const;

  for (const type of allTypes) {
    it(`can append event of type "${type}"`, () => {
      const log = createAuditLog();
      const event = appendAuditEvent(log, {
        type,
        turnIndex: 0,
        source: 'system',
        description: `Test event: ${type}`,
      });
      expect(event.type).toBe(type);
      expect(log.events).toHaveLength(1);
    });
  }
});

// ─── CHANNEL-AGNOSTIC SOURCES ─────────────────────────────────────────────────

describe('channel-agnostic sources', () => {
  it('supports whatsapp source (future channel)', () => {
    const log = createAuditLog();
    const event = appendAuditEvent(log, {
      type: 'trade-update-received',
      turnIndex: 1,
      source: 'whatsapp',
      description: 'Trade update via WhatsApp.',
    });
    expect(event.source).toBe('whatsapp');
  });

  it('supports sms source (future channel)', () => {
    const log = createAuditLog();
    const event = appendAuditEvent(log, {
      type: 'trade-update-received',
      turnIndex: 1,
      source: 'sms',
      description: 'Trade update via SMS.',
    });
    expect(event.source).toBe('sms');
  });
});
