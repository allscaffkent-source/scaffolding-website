/**
 * Audit Log — Chronological Immutable Event History
 *
 * Records every meaningful state change in a conversation as an ordered,
 * append-only log. Events are never deleted or modified after recording.
 *
 * PRINCIPLES:
 * - Append-only. Events are never deleted or modified.
 * - Every event carries the turn index at which it occurred.
 * - Every event carries a timestamp (ISO 8601 string) when available.
 * - Events are plain data — no methods, no side effects.
 * - The log is the authoritative record of what happened and when.
 * - Never invent events. Only record what genuinely occurred.
 * - The log is designed to be serialisable to JSON without loss.
 *
 * ARCHITECTURE NOTE:
 * The audit log is intentionally channel-agnostic. Events can originate
 * from customer messages, trade voice updates, WhatsApp/SMS (future),
 * or system state changes. The 'source' field identifies the origin.
 *
 * No external dependencies. No npm packages.
 */

// ─── EVENT SOURCES ────────────────────────────────────────────────────────────

/**
 * The source of an audit event.
 *
 * - 'customer'     — customer message or action
 * - 'trade'        — trade voice update (natural language)
 * - 'system'       — automated system state change
 * - 'adviser'      — Ask It adviser action (e.g. question asked)
 * - 'whatsapp'     — future: WhatsApp Business API message
 * - 'sms'          — future: SMS message
 * - 'unknown'      — source not established
 */
export type AuditEventSource =
  | 'customer'
  | 'trade'
  | 'system'
  | 'adviser'
  | 'whatsapp'
  | 'sms'
  | 'unknown';

// ─── EVENT TYPES ─────────────────────────────────────────────────────────────

/**
 * All possible audit event types.
 *
 * Each type corresponds to a meaningful state change in the conversation.
 * The union is exhaustive — add new types here when new state changes are introduced.
 */
export type AuditEventType =
  // Conversation lifecycle
  | 'conversation-started'
  | 'conversation-resumed'
  | 'topic-reset'

  // Scope events
  | 'scope-established'
  | 'scope-updated'
  | 'original-scope-snapshot'
  | 'scope-delta-detected'

  // Variation events
  | 'variation-requested'
  | 'variation-proposed'
  | 'variation-confirmed'
  | 'variation-declined'
  | 'variation-requires-assessment'
  | 'variation-price-agreed'

  // Hire period events
  | 'hire-period-active'
  | 'hire-extension-requested'
  | 'hire-extension-under-review'
  | 'hire-extension-agreed'
  | 'hire-extension-declined'
  | 'hire-ready-for-striking'
  | 'hire-striking-in-progress'
  | 'hire-striking-completed'

  // Payment events
  | 'payment-term-recorded'
  | 'payment-status-updated'
  | 'payment-disputed'

  // Progress events
  | 'work-item-started'
  | 'work-item-completed'
  | 'work-item-disputed'

  // Fact / provenance events
  | 'fact-recorded'
  | 'fact-verified'
  | 'fact-disputed'
  | 'fact-corrected'
  | 'contradiction-detected'
  | 'contradiction-resolved'

  // Regulatory events
  | 'regulatory-requirement-identified'
  | 'regulatory-item-status-updated'

  // Risk events
  | 'risk-level-changed'
  | 'emergency-detected'

  // Handover events
  | 'human-handover-triggered'
  | 'enquiry-submitted'

  // Async continuation events
  | 'pending-item-added'
  | 'pending-item-resolved'

  // Revenue leakage events
  | 'revenue-leakage-flagged'
  | 'revenue-leakage-resolved'

  // Trade update events
  | 'trade-update-received'
  | 'trade-update-applied'

  // Document / visual intelligence events
  | 'document-received'
  | 'document-fact-extracted'
  | 'document-discrepancy-detected';

// ─── AUDIT EVENT ─────────────────────────────────────────────────────────────

/**
 * A single audit event.
 *
 * Immutable after creation. Never modify an existing event.
 * Append new events to the log instead.
 */
export interface AuditEvent {
  /**
   * Stable sequential identifier within this conversation.
   * Format: 'evt-{turnIndex}-{sequenceWithinTurn}'
   * e.g. 'evt-3-0', 'evt-3-1'
   */
  id: string;
  /** The type of event */
  type: AuditEventType;
  /** The turn index at which this event occurred */
  turnIndex: number;
  /**
   * ISO 8601 timestamp when this event was recorded.
   * null when not available (e.g. during testing or SSR).
   */
  timestamp: string | null;
  /** The source of this event */
  source: AuditEventSource;
  /**
   * A plain-English description of what happened.
   * Never invented — derived from actual state changes.
   */
  description: string;
  /**
   * Structured data associated with this event.
   * The shape depends on the event type.
   * Always JSON-serialisable.
   */
  data: Record<string, unknown>;
}

// ─── AUDIT LOG ────────────────────────────────────────────────────────────────

/**
 * The audit log for a conversation.
 *
 * Append-only. Events are never deleted or modified.
 */
export interface AuditLog {
  /** All events in chronological order */
  events: AuditEvent[];
  /**
   * The next sequence number within the current turn.
   * Reset to 0 at the start of each turn.
   * Incremented each time an event is appended within a turn.
   */
  nextSequence: number;
}

// ─── FACTORY ─────────────────────────────────────────────────────────────────

/**
 * Create a new, empty audit log.
 */
export function createAuditLog(): AuditLog {
  return {
    events: [],
    nextSequence: 0,
  };
}

// ─── APPEND ───────────────────────────────────────────────────────────────────

/**
 * Append a new event to the audit log.
 *
 * Returns the new event (for reference — the log is mutated in place).
 * The event is assigned an id and timestamp automatically.
 *
 * IMPORTANT: This mutates the log. The log is the single source of truth.
 * Never create AuditEvent objects directly — always use appendAuditEvent.
 */
export function appendAuditEvent(
  log: AuditLog,
  params: {
    type: AuditEventType;
    turnIndex: number;
    source: AuditEventSource;
    description: string;
    data?: Record<string, unknown>;
  },
): AuditEvent {
  const event: AuditEvent = {
    id: `evt-${params.turnIndex}-${log.nextSequence}`,
    type: params.type,
    turnIndex: params.turnIndex,
    timestamp: typeof Date !== 'undefined' ? new Date().toISOString() : null,
    source: params.source,
    description: params.description,
    data: params.data ?? {},
  };

  log.events.push(event);
  log.nextSequence += 1;

  return event;
}

/**
 * Reset the sequence counter for a new turn.
 *
 * Call this at the start of each addTurn() call so event IDs are
 * scoped correctly to the turn.
 */
export function resetAuditSequence(log: AuditLog): void {
  log.nextSequence = 0;
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Return all events of a given type.
 */
export function getEventsByType(log: AuditLog, type: AuditEventType): AuditEvent[] {
  return log.events.filter(e => e.type === type);
}

/**
 * Return all events from a given turn.
 */
export function getEventsForTurn(log: AuditLog, turnIndex: number): AuditEvent[] {
  return log.events.filter(e => e.turnIndex === turnIndex);
}

/**
 * Return all events from a given source.
 */
export function getEventsBySource(log: AuditLog, source: AuditEventSource): AuditEvent[] {
  return log.events.filter(e => e.source === source);
}

/**
 * Return the most recent event of a given type, or null if none exists.
 */
export function getLatestEventOfType(log: AuditLog, type: AuditEventType): AuditEvent | null {
  const events = getEventsByType(log, type);
  return events.length > 0 ? events[events.length - 1] : null;
}

/**
 * Return all events since a given turn index (inclusive).
 */
export function getEventsSinceTurn(log: AuditLog, fromTurnIndex: number): AuditEvent[] {
  return log.events.filter(e => e.turnIndex >= fromTurnIndex);
}

/**
 * Build a plain-English chronological summary of the audit log.
 *
 * Useful for handover summaries and debugging.
 * Never invents information.
 */
export function buildAuditSummary(log: AuditLog): string {
  if (log.events.length === 0) return 'No events recorded.';

  const lines: string[] = ['AUDIT LOG SUMMARY'];
  lines.push('');

  for (const event of log.events) {
    const ts = event.timestamp ? ` [${event.timestamp}]` : '';
    lines.push(`  Turn ${event.turnIndex} | ${event.type} | ${event.source}${ts}`);
    lines.push(`    ${event.description}`);
  }

  return lines.join('\n');
}

/**
 * Return the count of events by type.
 * Useful for testing and diagnostics.
 */
export function countEventsByType(log: AuditLog): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const event of log.events) {
    counts[event.type] = (counts[event.type] ?? 0) + 1;
  }
  return counts;
}
