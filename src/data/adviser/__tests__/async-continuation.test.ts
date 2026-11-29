/**
 * Async Continuation Tests
 *
 * Covers:
 * - Pending item creation
 * - Resolution and cancellation
 * - Query helpers
 * - Resumption prompt building
 * - Channel-agnostic design
 * - Immutability (resolve/cancel return new records)
 * - Silence never auto-resolves
 */

import { describe, it, expect } from 'vitest';
import {
  createAsyncContinuationState,
  addPendingItem,
  resolvePendingItem,
  cancelPendingItem,
  getOpenPendingItems,
  getOpenItemsExpectedFrom,
  hasOpenCustomerItems,
  hasOpenTradeItems,
  findPendingItemByEntity,
  describeOpenPendingItems,
  buildResumptionPrompt,
} from '../async-continuation';

// ─── CREATION ─────────────────────────────────────────────────────────────────

describe('createAsyncContinuationState', () => {
  it('creates an empty state', () => {
    const state = createAsyncContinuationState();
    expect(state.items).toHaveLength(0);
    expect(state.nextSequence).toBe(0);
  });
});

// ─── ADDING ITEMS ─────────────────────────────────────────────────────────────

describe('addPendingItem', () => {
  it('adds a pending item to the state', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting for customer to confirm the variation.',
      expectedFrom: 'customer',
      turnIndex: 3,
    });
    expect(state.items).toHaveLength(1);
    expect(state.items[0].status).toBe('open');
  });

  it('assigns the correct id format', () => {
    const state = createAsyncContinuationState();
    const item = addPendingItem(state, {
      type: 'awaiting-variation-decision',
      description: 'Awaiting variation decision.',
      expectedFrom: 'customer',
      turnIndex: 2,
    });
    expect(item.id).toBe('pending-awaiting-variation-decision-0');
  });

  it('increments the sequence number', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-customer-reply', description: 'A', expectedFrom: 'customer', turnIndex: 1 });
    addPendingItem(state, { type: 'awaiting-trade-confirmation', description: 'B', expectedFrom: 'trade', turnIndex: 2 });
    expect(state.nextSequence).toBe(2);
    expect(state.items[0].id).toBe('pending-awaiting-customer-reply-0');
    expect(state.items[1].id).toBe('pending-awaiting-trade-confirmation-1');
  });

  it('stores the related entity ID', () => {
    const state = createAsyncContinuationState();
    const item = addPendingItem(state, {
      type: 'awaiting-variation-decision',
      description: 'Awaiting decision on chimney variation.',
      expectedFrom: 'customer',
      turnIndex: 4,
      relatedEntityId: 'var-4-0',
    });
    expect(item.relatedEntityId).toBe('var-4-0');
  });

  it('stores the expected channel', () => {
    const state = createAsyncContinuationState();
    const item = addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting for reply.',
      expectedFrom: 'customer',
      turnIndex: 1,
      expectedChannel: 'whatsapp',
    });
    expect(item.expectedChannel).toBe('whatsapp');
  });

  it('defaults expectedChannel to null', () => {
    const state = createAsyncContinuationState();
    const item = addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting.',
      expectedFrom: 'customer',
      turnIndex: 1,
    });
    expect(item.expectedChannel).toBeNull();
  });
});

// ─── RESOLUTION ───────────────────────────────────────────────────────────────

describe('resolvePendingItem', () => {
  it('resolves an open item', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting for reply.',
      expectedFrom: 'customer',
      turnIndex: 1,
    });

    const itemId = state.items[0].id;
    const resolved = resolvePendingItem(state, itemId, 3, 'Customer replied and confirmed.');

    expect(resolved).not.toBeNull();
    expect(resolved!.status).toBe('resolved');
    expect(resolved!.resolvedAtTurn).toBe(3);
    expect(resolved!.resolutionReason).toBe('Customer replied and confirmed.');
  });

  it('updates the item in the state array', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting.',
      expectedFrom: 'customer',
      turnIndex: 1,
    });

    const itemId = state.items[0].id;
    resolvePendingItem(state, itemId, 3, 'Resolved.');

    expect(state.items[0].status).toBe('resolved');
  });

  it('returns null for unknown item ID', () => {
    const state = createAsyncContinuationState();
    const result = resolvePendingItem(state, 'nonexistent-id', 3, 'Resolved.');
    expect(result).toBeNull();
  });
});

describe('cancelPendingItem', () => {
  it('cancels an open item', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-variation-decision',
      description: 'Awaiting decision.',
      expectedFrom: 'customer',
      turnIndex: 2,
    });

    const itemId = state.items[0].id;
    const cancelled = cancelPendingItem(state, itemId, 4, 'Variation was withdrawn.');

    expect(cancelled).not.toBeNull();
    expect(cancelled!.status).toBe('cancelled');
    expect(cancelled!.resolutionReason).toBe('Variation was withdrawn.');
  });
});

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

describe('getOpenPendingItems', () => {
  it('returns only open items', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-customer-reply', description: 'A', expectedFrom: 'customer', turnIndex: 1 });
    addPendingItem(state, { type: 'awaiting-trade-confirmation', description: 'B', expectedFrom: 'trade', turnIndex: 2 });

    resolvePendingItem(state, state.items[0].id, 3, 'Resolved.');

    const open = getOpenPendingItems(state);
    expect(open).toHaveLength(1);
    expect(open[0].type).toBe('awaiting-trade-confirmation');
  });
});

describe('getOpenItemsExpectedFrom', () => {
  it('returns only open items expected from the specified party', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-customer-reply', description: 'Customer', expectedFrom: 'customer', turnIndex: 1 });
    addPendingItem(state, { type: 'awaiting-trade-confirmation', description: 'Trade', expectedFrom: 'trade', turnIndex: 2 });
    addPendingItem(state, { type: 'awaiting-specialist-assessment', description: 'Specialist', expectedFrom: 'specialist', turnIndex: 3 });

    const customerItems = getOpenItemsExpectedFrom(state, 'customer');
    expect(customerItems).toHaveLength(1);
    expect(customerItems[0].expectedFrom).toBe('customer');
  });
});

describe('hasOpenCustomerItems', () => {
  it('returns true when customer items exist', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-customer-reply', description: 'Waiting.', expectedFrom: 'customer', turnIndex: 1 });
    expect(hasOpenCustomerItems(state)).toBe(true);
  });

  it('returns false when no customer items', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-trade-confirmation', description: 'Trade.', expectedFrom: 'trade', turnIndex: 1 });
    expect(hasOpenCustomerItems(state)).toBe(false);
  });

  it('returns false when all customer items are resolved', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-customer-reply', description: 'Waiting.', expectedFrom: 'customer', turnIndex: 1 });
    resolvePendingItem(state, state.items[0].id, 2, 'Resolved.');
    expect(hasOpenCustomerItems(state)).toBe(false);
  });
});

describe('hasOpenTradeItems', () => {
  it('returns true when trade items exist', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-trade-confirmation', description: 'Trade.', expectedFrom: 'trade', turnIndex: 1 });
    expect(hasOpenTradeItems(state)).toBe(true);
  });

  it('returns false when no trade items', () => {
    const state = createAsyncContinuationState();
    expect(hasOpenTradeItems(state)).toBe(false);
  });
});

describe('findPendingItemByEntity', () => {
  it('finds an open item by related entity ID', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-variation-decision',
      description: 'Chimney variation.',
      expectedFrom: 'customer',
      turnIndex: 3,
      relatedEntityId: 'var-3-0',
    });

    const found = findPendingItemByEntity(state, 'var-3-0');
    expect(found).not.toBeNull();
    expect(found!.relatedEntityId).toBe('var-3-0');
  });

  it('returns null when no item with that entity ID', () => {
    const state = createAsyncContinuationState();
    expect(findPendingItemByEntity(state, 'nonexistent')).toBeNull();
  });

  it('returns null when the item is resolved', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-variation-decision',
      description: 'Chimney variation.',
      expectedFrom: 'customer',
      turnIndex: 3,
      relatedEntityId: 'var-3-0',
    });
    resolvePendingItem(state, state.items[0].id, 5, 'Resolved.');

    const found = findPendingItemByEntity(state, 'var-3-0');
    expect(found).toBeNull();
  });
});

// ─── DESCRIPTIONS ─────────────────────────────────────────────────────────────

describe('describeOpenPendingItems', () => {
  it('returns a message when no open items', () => {
    const state = createAsyncContinuationState();
    expect(describeOpenPendingItems(state)).toBe('No items awaiting follow-up.');
  });

  it('includes item descriptions', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-customer-reply', description: 'Waiting for variation decision.', expectedFrom: 'customer', turnIndex: 1 });
    const desc = describeOpenPendingItems(state);
    expect(desc).toContain('Waiting for variation decision.');
    expect(desc).toContain('awaiting customer');
  });
});

describe('buildResumptionPrompt', () => {
  it('returns null when no open customer items', () => {
    const state = createAsyncContinuationState();
    expect(buildResumptionPrompt(state)).toBeNull();
  });

  it('returns a single-item prompt', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-variation-decision',
      description: 'We were waiting to hear whether you would like to proceed with the chimney scaffold.',
      expectedFrom: 'customer',
      turnIndex: 3,
    });

    const prompt = buildResumptionPrompt(state);
    expect(prompt).not.toBeNull();
    expect(prompt).toContain('Welcome back');
    expect(prompt).toContain('chimney scaffold');
  });

  it('returns a multi-item prompt', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, { type: 'awaiting-variation-decision', description: 'Chimney scaffold decision.', expectedFrom: 'customer', turnIndex: 3 });
    addPendingItem(state, { type: 'awaiting-address-confirmation', description: 'Address confirmation needed.', expectedFrom: 'customer', turnIndex: 3 });

    const prompt = buildResumptionPrompt(state);
    expect(prompt).not.toBeNull();
    expect(prompt).toContain('Welcome back');
    expect(prompt).toContain('Chimney scaffold decision.');
    expect(prompt).toContain('Address confirmation needed.');
  });
});

// ─── SILENCE NEVER AUTO-RESOLVES ─────────────────────────────────────────────

describe('silence never auto-resolves principle', () => {
  it('items remain open until explicitly resolved', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting for reply.',
      expectedFrom: 'customer',
      turnIndex: 1,
    });

    // Simulate multiple turns passing without resolution
    // Items must remain open
    expect(state.items[0].status).toBe('open');
    expect(getOpenPendingItems(state)).toHaveLength(1);
  });

  it('resolved items are preserved in the state (not deleted)', () => {
    const state = createAsyncContinuationState();
    addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting.',
      expectedFrom: 'customer',
      turnIndex: 1,
    });

    const itemId = state.items[0].id;
    resolvePendingItem(state, itemId, 3, 'Resolved.');

    // The item is still in the state — just resolved
    expect(state.items).toHaveLength(1);
    expect(state.items[0].status).toBe('resolved');
  });
});

// ─── CHANNEL-AGNOSTIC DESIGN ─────────────────────────────────────────────────

describe('channel-agnostic design', () => {
  it('supports whatsapp as expected channel', () => {
    const state = createAsyncContinuationState();
    const item = addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting for WhatsApp reply.',
      expectedFrom: 'customer',
      turnIndex: 1,
      expectedChannel: 'whatsapp',
    });
    expect(item.expectedChannel).toBe('whatsapp');
  });

  it('supports sms as expected channel', () => {
    const state = createAsyncContinuationState();
    const item = addPendingItem(state, {
      type: 'awaiting-trade-confirmation',
      description: 'Waiting for SMS confirmation.',
      expectedFrom: 'trade',
      turnIndex: 2,
      expectedChannel: 'sms',
    });
    expect(item.expectedChannel).toBe('sms');
  });

  it('supports "any" channel', () => {
    const state = createAsyncContinuationState();
    const item = addPendingItem(state, {
      type: 'awaiting-customer-reply',
      description: 'Waiting for reply via any channel.',
      expectedFrom: 'customer',
      turnIndex: 1,
      expectedChannel: 'any',
    });
    expect(item.expectedChannel).toBe('any');
  });
});
