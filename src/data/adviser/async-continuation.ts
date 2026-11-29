/**
 * Async Continuation — Pending Items Awaiting Follow-Up
 *
 * Tracks items that require a follow-up response from the customer, trade,
 * or a third party. These items persist across conversation turns and are
 * used to resume conversations that were interrupted or deferred.
 *
 * ARCHITECTURE NOTE:
 * This module is designed to be channel-agnostic. Pending items can be
 * resolved by a customer reply in the chat widget, a WhatsApp message
 * (future), an SMS (future), or a trade voice update. The 'expectedFrom'
 * field identifies who needs to respond.
 *
 * PRINCIPLES:
 * - Pending items are never automatically resolved.
 * - Resolution requires an explicit signal from the appropriate party.
 * - Items are never deleted — they are marked resolved with a reason.
 * - The customer controls when a conversation continues.
 * - Silence never automatically submits or resolves anything.
 *
 * No external dependencies. No npm packages.
 */

// ─── PENDING ITEM TYPES ───────────────────────────────────────────────────────

/**
 * The type of pending item.
 *
 * - 'awaiting-customer-reply'        — waiting for the customer to respond
 * - 'awaiting-trade-confirmation'    — waiting for the trade to confirm
 * - 'awaiting-price'                 — waiting for a price to be provided
 * - 'awaiting-specialist-assessment' — waiting for specialist to assess
 * - 'awaiting-regulatory-approval'   — waiting for regulatory approval
 * - 'awaiting-variation-decision'    — waiting for customer to accept/decline variation
 * - 'awaiting-contradiction-resolution' — waiting for contradiction to be resolved
 * - 'awaiting-address-confirmation'  — waiting for customer to confirm address
 */
export type PendingItemType =
  | 'awaiting-customer-reply'
  | 'awaiting-trade-confirmation'
  | 'awaiting-price'
  | 'awaiting-specialist-assessment'
  | 'awaiting-regulatory-approval'
  | 'awaiting-variation-decision'
  | 'awaiting-contradiction-resolution'
  | 'awaiting-address-confirmation';

/**
 * Who is expected to respond to resolve this pending item.
 *
 * - 'customer'    — the customer needs to reply
 * - 'trade'       — the scaffolding trade needs to respond
 * - 'specialist'  — a specialist (engineer, designer) needs to assess
 * - 'authority'   — a regulatory authority needs to approve
 * - 'unknown'     — not yet determined
 */
export type PendingItemExpectedFrom =
  | 'customer'
  | 'trade'
  | 'specialist'
  | 'authority'
  | 'unknown';

/**
 * The status of a pending item.
 *
 * - 'open'      — awaiting response
 * - 'resolved'  — response received and item resolved
 * - 'expired'   — item expired without resolution (e.g. conversation ended)
 * - 'cancelled' — item cancelled (e.g. variation was withdrawn)
 */
export type PendingItemStatus = 'open' | 'resolved' | 'expired' | 'cancelled';

/**
 * A single pending item awaiting follow-up.
 *
 * Never invented — only created when a genuine follow-up is needed.
 */
export interface PendingItem {
  /** Stable identifier */
  id: string;
  /** The type of pending item */
  type: PendingItemType;
  /** Plain-English description of what is being awaited */
  description: string;
  /** Who is expected to respond */
  expectedFrom: PendingItemExpectedFrom;
  /** Current status */
  status: PendingItemStatus;
  /**
   * The turn index at which this item was created.
   */
  createdAtTurn: number;
  /**
   * The turn index at which this item was resolved, if applicable.
   * null when not yet resolved.
   */
  resolvedAtTurn: number | null;
  /**
   * The reason this item was resolved, if applicable.
   * Plain English — e.g. "Customer confirmed the variation."
   * null when not yet resolved.
   */
  resolutionReason: string | null;
  /**
   * An optional reference to the related entity.
   * e.g. the variation ID, contradiction ID, or regulatory item ID.
   * null when not applicable.
   */
  relatedEntityId: string | null;
  /**
   * The channel through which a response is expected.
   * null = any channel (chat, WhatsApp, SMS, etc.)
   * This field is for future use — currently all responses come through chat.
   */
  expectedChannel: 'chat' | 'whatsapp' | 'sms' | 'any' | null;
  /**
   * Any notes about this pending item.
   */
  notes: string | null;
}

/**
 * The async continuation state for a conversation.
 */
export interface AsyncContinuationState {
  /** All pending items, including resolved ones */
  items: PendingItem[];
  /**
   * The next sequence number for generating item IDs.
   */
  nextSequence: number;
}

// ─── FACTORY ─────────────────────────────────────────────────────────────────

/**
 * Create an empty async continuation state.
 */
export function createAsyncContinuationState(): AsyncContinuationState {
  return {
    items: [],
    nextSequence: 0,
  };
}

// ─── ITEM MANAGEMENT ─────────────────────────────────────────────────────────

/**
 * Add a new pending item to the continuation state.
 *
 * Returns the new item. Mutates the state.
 */
export function addPendingItem(
  state: AsyncContinuationState,
  params: {
    type: PendingItemType;
    description: string;
    expectedFrom: PendingItemExpectedFrom;
    turnIndex: number;
    relatedEntityId?: string | null;
    expectedChannel?: PendingItem['expectedChannel'];
    notes?: string | null;
  },
): PendingItem {
  const item: PendingItem = {
    id: `pending-${params.type}-${state.nextSequence}`,
    type: params.type,
    description: params.description,
    expectedFrom: params.expectedFrom,
    status: 'open',
    createdAtTurn: params.turnIndex,
    resolvedAtTurn: null,
    resolutionReason: null,
    relatedEntityId: params.relatedEntityId ?? null,
    expectedChannel: params.expectedChannel ?? null,
    notes: params.notes ?? null,
  };

  state.items.push(item);
  state.nextSequence += 1;

  return item;
}

/**
 * Resolve a pending item.
 *
 * Returns a new item — never mutates the original.
 * Updates the item in the state array.
 */
export function resolvePendingItem(
  state: AsyncContinuationState,
  itemId: string,
  atTurn: number,
  reason: string,
): PendingItem | null {
  const index = state.items.findIndex(i => i.id === itemId);
  if (index === -1) return null;

  const resolved: PendingItem = {
    ...state.items[index],
    status: 'resolved',
    resolvedAtTurn: atTurn,
    resolutionReason: reason,
  };

  state.items[index] = resolved;
  return resolved;
}

/**
 * Cancel a pending item.
 *
 * Returns a new item — never mutates the original.
 */
export function cancelPendingItem(
  state: AsyncContinuationState,
  itemId: string,
  atTurn: number,
  reason: string,
): PendingItem | null {
  const index = state.items.findIndex(i => i.id === itemId);
  if (index === -1) return null;

  const cancelled: PendingItem = {
    ...state.items[index],
    status: 'cancelled',
    resolvedAtTurn: atTurn,
    resolutionReason: reason,
  };

  state.items[index] = cancelled;
  return cancelled;
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Return all open pending items.
 */
export function getOpenPendingItems(state: AsyncContinuationState): PendingItem[] {
  return state.items.filter(i => i.status === 'open');
}

/**
 * Return all open pending items expected from a specific party.
 */
export function getOpenItemsExpectedFrom(
  state: AsyncContinuationState,
  expectedFrom: PendingItemExpectedFrom,
): PendingItem[] {
  return state.items.filter(i => i.status === 'open' && i.expectedFrom === expectedFrom);
}

/**
 * Return whether there are any open items awaiting the customer.
 */
export function hasOpenCustomerItems(state: AsyncContinuationState): boolean {
  return getOpenItemsExpectedFrom(state, 'customer').length > 0;
}

/**
 * Return whether there are any open items awaiting the trade.
 */
export function hasOpenTradeItems(state: AsyncContinuationState): boolean {
  return getOpenItemsExpectedFrom(state, 'trade').length > 0;
}

/**
 * Find a pending item by its related entity ID.
 * Used to find the pending item associated with a variation, contradiction, etc.
 */
export function findPendingItemByEntity(
  state: AsyncContinuationState,
  entityId: string,
): PendingItem | null {
  return state.items.find(i => i.relatedEntityId === entityId && i.status === 'open') ?? null;
}

/**
 * Build a plain-English summary of open pending items.
 *
 * Used for handover summaries and transparency responses.
 */
export function describeOpenPendingItems(state: AsyncContinuationState): string {
  const open = getOpenPendingItems(state);
  if (open.length === 0) return 'No items awaiting follow-up.';

  const lines: string[] = ['Items awaiting follow-up:'];
  for (const item of open) {
    lines.push(`  - ${item.description} [awaiting ${item.expectedFrom}]`);
  }

  return lines.join('\n');
}

/**
 * Build a plain-English prompt to resume an async conversation.
 *
 * Returns null when there are no open customer items.
 */
export function buildResumptionPrompt(state: AsyncContinuationState): string | null {
  const customerItems = getOpenItemsExpectedFrom(state, 'customer');
  if (customerItems.length === 0) return null;

  if (customerItems.length === 1) {
    return `Welcome back. ${customerItems[0].description}`;
  }

  const lines = ['Welcome back. There are a few things we were waiting to hear from you:'];
  for (const item of customerItems) {
    lines.push(`  - ${item.description}`);
  }

  return lines.join('\n');
}
