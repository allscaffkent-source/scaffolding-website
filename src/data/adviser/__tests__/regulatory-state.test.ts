/**
 * Regulatory State Tests
 *
 * Covers:
 * - Regulatory requirement detection from natural language
 * - No false positives on normal domestic enquiries
 * - Status management
 * - Query helpers
 * - Advisory note building
 * - Blocking vs non-blocking requirements
 * - Deduplication (same type not added twice)
 */

import { describe, it, expect } from 'vitest';
import {
  detectRegulatoryRequirements,
  createRegulatoryState,
  updateRegulatoryItemStatus,
  getBlockingRegulatoryItems,
  getOpenRegulatoryItems,
  hasBlockingRegulatoryIssues,
  describeRegulatoryState,
  buildRegulatoryAdvisoryNote,
  type RegulatoryItem,
} from '../regulatory-state';

// ─── DETECTION ────────────────────────────────────────────────────────────────

describe('detectRegulatoryRequirements — highway licence', () => {
  it('detects "scaffold on the highway"', () => {
    const items = detectRegulatoryRequirements('The scaffold will be on the highway.', 1, []);
    expect(items.some(i => i.type === 'highway-licence')).toBe(true);
  });

  it('detects "scaffold on the road"', () => {
    const items = detectRegulatoryRequirements('The scaffold will be on the road.', 1, []);
    expect(items.some(i => i.type === 'highway-licence')).toBe(true);
  });

  it('detects "highway licence"', () => {
    const items = detectRegulatoryRequirements('We need a highway licence for this job.', 1, []);
    expect(items.some(i => i.type === 'highway-licence')).toBe(true);
  });

  it('detects "scaffold over the carriageway"', () => {
    const items = detectRegulatoryRequirements('The scaffold will go over the carriageway.', 1, []);
    expect(items.some(i => i.type === 'highway-licence')).toBe(true);
  });
});

describe('detectRegulatoryRequirements — pavement licence', () => {
  it('detects "scaffold over the pavement"', () => {
    const items = detectRegulatoryRequirements('The scaffold will be over the pavement.', 1, []);
    expect(items.some(i => i.type === 'pavement-licence')).toBe(true);
  });

  it('detects "pavement licence"', () => {
    const items = detectRegulatoryRequirements('We need a pavement licence.', 1, []);
    expect(items.some(i => i.type === 'pavement-licence')).toBe(true);
  });

  it('detects "scaffold over the footpath"', () => {
    const items = detectRegulatoryRequirements('The scaffold will go over the footpath.', 1, []);
    expect(items.some(i => i.type === 'pavement-licence')).toBe(true);
  });
});

describe('detectRegulatoryRequirements — neighbour consent', () => {
  it('detects "scaffold on neighbour\'s property"', () => {
    const items = detectRegulatoryRequirements("The scaffold will be on the neighbour's property.", 1, []);
    expect(items.some(i => i.type === 'neighbour-consent')).toBe(true);
  });

  it('detects "need neighbour permission"', () => {
    const items = detectRegulatoryRequirements('We need the neighbour\'s permission to access their garden.', 1, []);
    expect(items.some(i => i.type === 'neighbour-consent')).toBe(true);
  });

  it('detects "scaffold over next door"', () => {
    const items = detectRegulatoryRequirements('The scaffold will go over next door.', 1, []);
    expect(items.some(i => i.type === 'neighbour-consent')).toBe(true);
  });

  it('detects "neighbour\'s land"', () => {
    const items = detectRegulatoryRequirements("We need access to the neighbour's land.", 1, []);
    expect(items.some(i => i.type === 'neighbour-consent')).toBe(true);
  });
});

describe('detectRegulatoryRequirements — listed building', () => {
  it('detects "listed building"', () => {
    const items = detectRegulatoryRequirements('This is a listed building.', 1, []);
    expect(items.some(i => i.type === 'listed-building-consent')).toBe(true);
  });

  it('detects "Grade II"', () => {
    const items = detectRegulatoryRequirements('The property is Grade II listed.', 1, []);
    expect(items.some(i => i.type === 'listed-building-consent')).toBe(true);
  });

  it('detects "conservation area"', () => {
    const items = detectRegulatoryRequirements('The property is in a conservation area.', 1, []);
    expect(items.some(i => i.type === 'listed-building-consent')).toBe(true);
  });
});

describe('detectRegulatoryRequirements — party wall', () => {
  it('detects "party wall notice"', () => {
    const items = detectRegulatoryRequirements('We may need a party wall notice.', 1, []);
    expect(items.some(i => i.type === 'party-wall-notice')).toBe(true);
  });

  it('detects "party wall act"', () => {
    const items = detectRegulatoryRequirements('The Party Wall Act may apply here.', 1, []);
    expect(items.some(i => i.type === 'party-wall-notice')).toBe(true);
  });
});

describe('detectRegulatoryRequirements — traffic management', () => {
  it('detects "traffic management"', () => {
    const items = detectRegulatoryRequirements('Traffic management will be required.', 1, []);
    expect(items.some(i => i.type === 'traffic-management-plan')).toBe(true);
  });

  it('detects "road closure"', () => {
    const items = detectRegulatoryRequirements('A road closure will be needed.', 1, []);
    expect(items.some(i => i.type === 'traffic-management-plan')).toBe(true);
  });

  it('detects "stop-go"', () => {
    const items = detectRegulatoryRequirements('We will need stop-go traffic control.', 1, []);
    expect(items.some(i => i.type === 'traffic-management-plan')).toBe(true);
  });
});

describe('detectRegulatoryRequirements — temporary works design', () => {
  it('detects "temporary works design"', () => {
    const items = detectRegulatoryRequirements('A temporary works design will be required.', 1, []);
    expect(items.some(i => i.type === 'temporary-works-design')).toBe(true);
  });

  it('detects "structural design for scaffold"', () => {
    const items = detectRegulatoryRequirements('Structural design is required for the scaffold.', 1, []);
    expect(items.some(i => i.type === 'temporary-works-design')).toBe(true);
  });
});

describe('detectRegulatoryRequirements — no false positives', () => {
  it('does NOT flag a normal domestic roofing job', () => {
    const items = detectRegulatoryRequirements('I need scaffolding for my roof in Dartford.', 1, []);
    expect(items).toHaveLength(0);
  });

  it('does NOT flag a chimney job', () => {
    const items = detectRegulatoryRequirements('I need scaffolding to repoint my chimney.', 1, []);
    expect(items).toHaveLength(0);
  });

  it('does NOT flag a rear extension job', () => {
    const items = detectRegulatoryRequirements('I am building a rear extension and need scaffolding.', 1, []);
    expect(items).toHaveLength(0);
  });

  it('does NOT flag a two-storey semi-detached', () => {
    const items = detectRegulatoryRequirements('It is a two-storey semi-detached house.', 1, []);
    expect(items).toHaveLength(0);
  });
});

describe('detectRegulatoryRequirements — deduplication', () => {
  it('does not add the same type twice', () => {
    const existing: RegulatoryItem[] = [{
      id: 'reg-highway-licence-1',
      type: 'highway-licence',
      description: 'Highway licence required.',
      status: 'identified',
      couldBlockJob: true,
      identifiedAtTurn: 1,
      statusChangedAtTurn: 1,
      notes: null,
    }];

    const newItems = detectRegulatoryRequirements('The scaffold will be on the highway.', 3, existing);
    expect(newItems.some(i => i.type === 'highway-licence')).toBe(false);
  });
});

// ─── STATE MANAGEMENT ─────────────────────────────────────────────────────────

describe('createRegulatoryState', () => {
  it('creates an empty state', () => {
    const state = createRegulatoryState();
    expect(state.items).toHaveLength(0);
  });
});

describe('updateRegulatoryItemStatus', () => {
  it('updates status without mutating the original', () => {
    const item: RegulatoryItem = {
      id: 'reg-highway-licence-1',
      type: 'highway-licence',
      description: 'Highway licence required.',
      status: 'identified',
      couldBlockJob: true,
      identifiedAtTurn: 1,
      statusChangedAtTurn: 1,
      notes: null,
    };

    const updated = updateRegulatoryItemStatus(item, 'approved', 5);
    expect(item.status).toBe('identified'); // original unchanged
    expect(updated.status).toBe('approved');
    expect(updated.statusChangedAtTurn).toBe(5);
  });

  it('can add notes when updating status', () => {
    const item: RegulatoryItem = {
      id: 'reg-neighbour-consent-2',
      type: 'neighbour-consent',
      description: 'Neighbour consent required.',
      status: 'identified',
      couldBlockJob: true,
      identifiedAtTurn: 2,
      statusChangedAtTurn: 2,
      notes: null,
    };

    const updated = updateRegulatoryItemStatus(item, 'approved', 6, 'Neighbour signed consent form.');
    expect(updated.notes).toBe('Neighbour signed consent form.');
  });
});

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

describe('getBlockingRegulatoryItems', () => {
  it('returns only blocking items that are not approved or not-required', () => {
    const state = createRegulatoryState();
    state.items.push(
      { id: 'r1', type: 'highway-licence', description: 'Highway', status: 'identified', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null },
      { id: 'r2', type: 'neighbour-consent', description: 'Neighbour', status: 'approved', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 2, notes: null },
      { id: 'r3', type: 'party-wall-notice', description: 'Party wall', status: 'identified', couldBlockJob: false, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null },
    );

    const blocking = getBlockingRegulatoryItems(state);
    expect(blocking).toHaveLength(1);
    expect(blocking[0].id).toBe('r1');
  });
});

describe('getOpenRegulatoryItems', () => {
  it('returns items that are not approved or not-required', () => {
    const state = createRegulatoryState();
    state.items.push(
      { id: 'r1', type: 'highway-licence', description: 'Highway', status: 'identified', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null },
      { id: 'r2', type: 'neighbour-consent', description: 'Neighbour', status: 'approved', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 2, notes: null },
      { id: 'r3', type: 'council-permit', description: 'Council', status: 'not-required', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null },
    );

    const open = getOpenRegulatoryItems(state);
    expect(open).toHaveLength(1);
    expect(open[0].id).toBe('r1');
  });
});

describe('hasBlockingRegulatoryIssues', () => {
  it('returns true when blocking items exist', () => {
    const state = createRegulatoryState();
    state.items.push({ id: 'r1', type: 'highway-licence', description: 'Highway', status: 'identified', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null });
    expect(hasBlockingRegulatoryIssues(state)).toBe(true);
  });

  it('returns false when no blocking items', () => {
    const state = createRegulatoryState();
    expect(hasBlockingRegulatoryIssues(state)).toBe(false);
  });

  it('returns false when all blocking items are approved', () => {
    const state = createRegulatoryState();
    state.items.push({ id: 'r1', type: 'highway-licence', description: 'Highway', status: 'approved', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 2, notes: null });
    expect(hasBlockingRegulatoryIssues(state)).toBe(false);
  });
});

// ─── DESCRIPTIONS ─────────────────────────────────────────────────────────────

describe('describeRegulatoryState', () => {
  it('returns a message for empty state', () => {
    const state = createRegulatoryState();
    expect(describeRegulatoryState(state)).toBe('No regulatory requirements identified.');
  });

  it('includes item descriptions', () => {
    const state = createRegulatoryState();
    state.items.push({ id: 'r1', type: 'highway-licence', description: 'Highway licence required.', status: 'identified', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null });
    const desc = describeRegulatoryState(state);
    expect(desc).toContain('Highway licence required.');
    expect(desc).toContain('pending');
    expect(desc).toContain('could block job');
  });
});

describe('buildRegulatoryAdvisoryNote', () => {
  it('returns null when no open items', () => {
    const state = createRegulatoryState();
    expect(buildRegulatoryAdvisoryNote(state)).toBeNull();
  });

  it('includes blocking items in the note', () => {
    const state = createRegulatoryState();
    state.items.push({ id: 'r1', type: 'highway-licence', description: 'Highway licence required.', status: 'identified', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null });
    const note = buildRegulatoryAdvisoryNote(state);
    expect(note).not.toBeNull();
    expect(note).toContain('highway licence');
    expect(note).toContain('before work can proceed');
  });

  it('includes non-blocking items separately', () => {
    const state = createRegulatoryState();
    state.items.push({ id: 'r1', type: 'party-wall-notice', description: 'Party wall notice.', status: 'identified', couldBlockJob: false, identifiedAtTurn: 1, statusChangedAtTurn: 1, notes: null });
    const note = buildRegulatoryAdvisoryNote(state);
    expect(note).not.toBeNull();
    expect(note).toContain('party wall notice');
  });

  it('returns null when all items are approved', () => {
    const state = createRegulatoryState();
    state.items.push({ id: 'r1', type: 'highway-licence', description: 'Highway', status: 'approved', couldBlockJob: true, identifiedAtTurn: 1, statusChangedAtTurn: 2, notes: null });
    expect(buildRegulatoryAdvisoryNote(state)).toBeNull();
  });
});
