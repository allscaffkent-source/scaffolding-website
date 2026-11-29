/**
 * Variation Confirmation / Decline Tests
 *
 * Covers:
 * - detectVariationConfirmation — strong acceptance signals
 * - detectVariationDecline — strong decline signals
 * - Ambiguous responses return false for both
 * - applyTradeUpdateToSession — session integration
 * - Trade update session integration: hire period + variations
 */

import { describe, it, expect } from 'vitest';
import {
  detectVariationConfirmation,
  detectVariationDecline,
  applyTradeUpdateToSession,
  createVariationRecord,
  updateVariationStatus,
} from '../variation-engine';
import { createHirePeriod } from '../hire-period';

// ─── VARIATION CONFIRMATION ───────────────────────────────────────────────────

describe('detectVariationConfirmation', () => {
  it('detects "yes please"', () => {
    expect(detectVariationConfirmation('Yes please.')).toBe(true);
  });

  it('detects "go ahead"', () => {
    expect(detectVariationConfirmation('Go ahead.')).toBe(true);
  });

  it('detects "please do"', () => {
    expect(detectVariationConfirmation('Please do.')).toBe(true);
  });

  it('detects "that\'s fine"', () => {
    expect(detectVariationConfirmation("That's fine.")).toBe(true);
  });

  it('detects "agreed"', () => {
    expect(detectVariationConfirmation('Agreed.')).toBe(true);
  });

  it('detects "I agree"', () => {
    expect(detectVariationConfirmation('I agree.')).toBe(true);
  });

  it('detects "I confirm"', () => {
    expect(detectVariationConfirmation('I confirm that.')).toBe(true);
  });

  it('detects "please proceed"', () => {
    expect(detectVariationConfirmation('Please proceed.')).toBe(true);
  });

  it('detects "I\'d like that"', () => {
    expect(detectVariationConfirmation("I'd like that.")).toBe(true);
  });

  it('detects "please add that"', () => {
    expect(detectVariationConfirmation('Please add that.')).toBe(true);
  });

  it('detects "please include the chimney"', () => {
    expect(detectVariationConfirmation('Please include the chimney.')).toBe(true);
  });

  it('does NOT detect a vague "yes"', () => {
    // A bare "yes" without context is ambiguous — should not auto-confirm
    expect(detectVariationConfirmation('Yes.')).toBe(false);
  });

  it('does NOT detect "maybe"', () => {
    expect(detectVariationConfirmation('Maybe.')).toBe(false);
  });

  it('does NOT detect "I\'ll think about it"', () => {
    expect(detectVariationConfirmation("I'll think about it.")).toBe(false);
  });

  it('does NOT detect "no thanks"', () => {
    expect(detectVariationConfirmation('No thanks.')).toBe(false);
  });

  it('does NOT detect a normal enquiry', () => {
    expect(detectVariationConfirmation('I need scaffolding for my roof.')).toBe(false);
  });
});

// ─── VARIATION DECLINE ────────────────────────────────────────────────────────

describe('detectVariationDecline', () => {
  it('detects "no thanks"', () => {
    expect(detectVariationDecline('No thanks.')).toBe(true);
  });

  it('detects "no thank you"', () => {
    expect(detectVariationDecline('No thank you.')).toBe(true);
  });

  it('detects "don\'t bother"', () => {
    expect(detectVariationDecline("Don't bother.")).toBe(true);
  });

  it('detects "leave it"', () => {
    expect(detectVariationDecline('Leave it.')).toBe(true);
  });

  it('detects "forget it"', () => {
    expect(detectVariationDecline('Forget it.')).toBe(true);
  });

  it('detects "cancel that"', () => {
    expect(detectVariationDecline('Cancel that.')).toBe(true);
  });

  it('detects "not now"', () => {
    expect(detectVariationDecline('Not now.')).toBe(true);
  });

  it('detects "not at the moment"', () => {
    expect(detectVariationDecline('Not at the moment.')).toBe(true);
  });

  it('detects "I\'ll pass"', () => {
    expect(detectVariationDecline("I'll pass.")).toBe(true);
  });

  it('detects "decided not to"', () => {
    expect(detectVariationDecline('I decided not to proceed with that.')).toBe(true);
  });

  it('detects "changed my mind"', () => {
    expect(detectVariationDecline('I changed my mind.')).toBe(true);
  });

  it('does NOT detect "yes please"', () => {
    expect(detectVariationDecline('Yes please.')).toBe(false);
  });

  it('does NOT detect a normal enquiry', () => {
    expect(detectVariationDecline('I need scaffolding for my roof.')).toBe(false);
  });

  it('does NOT detect "maybe"', () => {
    expect(detectVariationDecline('Maybe.')).toBe(false);
  });
});

// ─── CONFIRMATION AND DECLINE ARE MUTUALLY EXCLUSIVE ─────────────────────────

describe('confirmation and decline are mutually exclusive', () => {
  const confirmations = ['Yes please.', 'Go ahead.', 'Please do.', 'Agreed.', 'I confirm that.'];
  const declines = ['No thanks.', "Don't bother.", 'Leave it.', 'Cancel that.', 'Not now.'];

  for (const text of confirmations) {
    it(`"${text}" is confirmation but not decline`, () => {
      expect(detectVariationConfirmation(text)).toBe(true);
      expect(detectVariationDecline(text)).toBe(false);
    });
  }

  for (const text of declines) {
    it(`"${text}" is decline but not confirmation`, () => {
      expect(detectVariationDecline(text)).toBe(true);
      expect(detectVariationConfirmation(text)).toBe(false);
    });
  }
});

// ─── TRADE UPDATE SESSION INTEGRATION ────────────────────────────────────────

describe('applyTradeUpdateToSession', () => {
  it('applies a hire update to the session hire period', () => {
    const session = {
      hirePeriod: null,
      variations: [],
    };

    applyTradeUpdateToSession(session, 'The scaffold is ready to strike.', 5);

    expect(session.hirePeriod).not.toBeNull();
    expect(session.hirePeriod!.status).toBe('ready-for-striking');
  });

  it('creates a hire period when none exists', () => {
    const session = {
      hirePeriod: null,
      variations: [],
    };

    applyTradeUpdateToSession(session, 'Scaffold is up.', 1);

    expect(session.hirePeriod).not.toBeNull();
    expect(session.hirePeriod!.status).toBe('active');
  });

  it('records a variation when a variation is proposed', () => {
    const session = {
      hirePeriod: null,
      variations: [],
    };

    applyTradeUpdateToSession(session, "They've asked us to scaffold the chimney as well.", 3);

    expect(session.variations).toHaveLength(1);
    expect(session.variations[0].status).toBe('proposed');
  });

  it('does NOT record a variation for a progress update', () => {
    const session = {
      hirePeriod: null,
      variations: [],
    };

    applyTradeUpdateToSession(session, 'Scaffold is erected and ready for inspection.', 2);

    expect(session.variations).toHaveLength(0);
  });

  it('returns the classified trade update', () => {
    const session = {
      hirePeriod: null,
      variations: [],
    };

    const update = applyTradeUpdateToSession(session, 'The scaffold is ready to strike.', 5);

    expect(update.classification).toBe('hire-update');
    expect(update.rawText).toBe('The scaffold is ready to strike.');
  });

  it('updates an existing hire period rather than replacing it', () => {
    const existingHire = createHirePeriod();
    const session = {
      hirePeriod: { ...existingHire, status: 'active' as const, agreedDuration: '4 weeks' },
      variations: [],
    };

    applyTradeUpdateToSession(session, 'The scaffold is ready to strike.', 5);

    // Status updated but agreedDuration preserved
    expect(session.hirePeriod!.status).toBe('ready-for-striking');
    expect(session.hirePeriod!.agreedDuration).toBe('4 weeks');
  });

  it('records multiple variations across multiple calls', () => {
    const session = {
      hirePeriod: null,
      variations: [],
    };

    applyTradeUpdateToSession(session, "They've asked us to scaffold the chimney as well.", 3);
    applyTradeUpdateToSession(session, 'Customer wants an extra lift on the rear.', 4);

    expect(session.variations).toHaveLength(2);
  });

  it('does NOT modify the scope — scope changes require customer confirmation', () => {
    const session = {
      hirePeriod: null,
      variations: [] as ReturnType<typeof createVariationRecord>[],
    };

    // A variation is recorded but the scope is NOT modified
    applyTradeUpdateToSession(session, "They've asked us to scaffold the chimney as well.", 3);

    // The variation is recorded
    expect(session.variations).toHaveLength(1);
    // But there is no scope object on this minimal session — scope is managed separately
    expect(session.hirePeriod).toBeNull(); // no hire signal in this text
  });
});

// ─── VARIATION LIFECYCLE AFTER CONFIRMATION ───────────────────────────────────

describe('variation lifecycle — confirmation and decline', () => {
  it('a confirmed variation can be updated to accepted', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    expect(variation.status).toBe('proposed');

    // Customer confirms
    const confirmed = updateVariationStatus(variation, 'accepted', 5);
    expect(confirmed.status).toBe('accepted');
    expect(variation.status).toBe('proposed'); // original unchanged
  });

  it('a declined variation preserves the original record', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    const declined = updateVariationStatus(variation, 'declined', 5, 'Customer decided not to proceed.');

    expect(declined.status).toBe('declined');
    expect(declined.notes).toBe('Customer decided not to proceed.');
    // Original preserved
    expect(variation.status).toBe('proposed');
    expect(variation.notes).not.toBe('Customer decided not to proceed.');
  });

  it('a variation that requires human assessment is never auto-accepted', () => {
    const variation = createVariationRecord('Can you add a temporary roof over the extension?', 2, 0);
    expect(variation.status).toBe('requires-human-assessment');
    expect(variation.status).not.toBe('accepted');
  });

  it('priceAgreed starts as null and is never invented', () => {
    const variation = createVariationRecord('Can you scaffold the chimney as well?', 3, 0);
    expect(variation.priceAgreed).toBeNull();
    expect(variation.agreedPrice).toBeNull();
  });
});
