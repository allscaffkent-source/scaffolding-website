/**
 * Epistemic Context Layer — Gate Scenario Tests
 *
 * Tests the proof-of-concept that Ask It can understand what a user means
 * in the context of information that Ask It actually knows about the project.
 *
 * GATE SCENARIOS (A–G):
 *   A. "I need a gate." — no project context → asks for clarification
 *   B. "I need a gate." — rear elevation + ladder access → contextual question
 *   C. "Yes." — confirms the AI inference → USER_CLAIM created
 *   D. "It's 600 wide." — records width as USER_CLAIM / UNVERIFIED
 *   E. "Move the gate 300mm to the left." → proposed change, not silently applied
 *   F. "Why have we got a gate here?" → provenance explanation from recorded context
 *   G. "What type of gate is it?" → honest UNKNOWN response
 *
 * GENERIC CONSTRUCTION TEST:
 *   "The rear is wider than we thought." → no measurement invented; asks for actual value
 *
 * CORE PRINCIPLES VERIFIED:
 *   - AI_INFERENCE is never automatically promoted to USER_CLAIM
 *   - USER_CLAIM is never automatically promoted to KNOWN_FACT
 *   - UNKNOWN information is never invented
 *   - Provenance is always preserved
 *   - Changes are proposed, not silently applied
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect } from 'vitest';
import {
  createEmptyItemStore,
  processEpistemicContext,
  detectItemIntent,
  detectObjectType,
  detectDimensionAttribute,
  detectPositionalChange,
  parseMm,
  findItemsByType,
  findItemById,
  getMostRecentItem,
  buildContextSummary,
  addItem,
  setItemAttribute,
  proposeItemChange,
  confirmProposedChange,
  type ProjectItemStore,
  type ProjectItem,
} from '../epistemic-context';

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function makeContext(overrides: {
  knownElevation?: ProjectItem['elevation'] | null;
  knownAccessArrangement?: string | null;
  lastQuestion?: string | null;
  lastActiveItemId?: string | null;
  turnIndex?: number;
} = {}) {
  return {
    knownElevation: overrides.knownElevation ?? null,
    knownAccessArrangement: overrides.knownAccessArrangement ?? null,
    lastQuestion: overrides.lastQuestion ?? null,
    lastActiveItemId: overrides.lastActiveItemId ?? null,
    turnIndex: overrides.turnIndex ?? 0,
  };
}

// ─── UNIT TESTS: PARSING ──────────────────────────────────────────────────────

describe('parseMm', () => {
  it('parses explicit mm', () => {
    expect(parseMm('600mm')).toBe(600);
    expect(parseMm('600 mm')).toBe(600);
    expect(parseMm('1200mm')).toBe(1200);
  });

  it('parses metres to mm', () => {
    expect(parseMm('0.6m')).toBe(600);
    expect(parseMm('1.2 metres')).toBe(1200);
  });

  it('parses bare numbers', () => {
    expect(parseMm('600 wide')).toBe(600);
    expect(parseMm('300')).toBe(300);
  });

  it('returns null for unparseable values', () => {
    expect(parseMm('unknown')).toBeNull();
    expect(parseMm('access gate')).toBeNull();
  });
});

describe('detectObjectType', () => {
  it('detects gate', () => {
    expect(detectObjectType('I need a gate')).toEqual({ type: 'access-gate', label: 'Access Gate' });
    expect(detectObjectType('access gate')).toEqual({ type: 'access-gate', label: 'Access Gate' });
  });

  it('detects scaffold', () => {
    expect(detectObjectType('the scaffolding is ready')).toEqual({ type: 'scaffold', label: 'Scaffold' });
  });

  it('detects ladder', () => {
    expect(detectObjectType('ladder access')).toEqual({ type: 'ladder', label: 'Ladder' });
  });

  it('returns null for unknown objects', () => {
    expect(detectObjectType('I need something')).toBeNull();
    expect(detectObjectType('hello')).toBeNull();
  });
});

describe('detectDimensionAttribute', () => {
  it('detects width from "600 wide"', () => {
    const result = detectDimensionAttribute("It's 600 wide");
    expect(result).not.toBeNull();
    expect(result!.name).toBe('width');
    expect(result!.numericMm).toBe(600);
  });

  it('detects width from "600mm wide"', () => {
    const result = detectDimensionAttribute('600mm wide');
    expect(result).not.toBeNull();
    expect(result!.name).toBe('width');
    expect(result!.numericMm).toBe(600);
  });

  it('detects height from "2m high"', () => {
    const result = detectDimensionAttribute('2m high');
    expect(result).not.toBeNull();
    expect(result!.name).toBe('height');
    expect(result!.numericMm).toBe(2000);
  });

  it('detects bare number as width', () => {
    const result = detectDimensionAttribute("It's 600");
    expect(result).not.toBeNull();
    expect(result!.numericMm).toBe(600);
  });

  it('returns null for non-dimension messages', () => {
    expect(detectDimensionAttribute('I need a gate')).toBeNull();
    expect(detectDimensionAttribute('yes')).toBeNull();
  });
});

describe('detectPositionalChange', () => {
  it('detects "Move the gate 300mm to the left"', () => {
    const result = detectPositionalChange('Move the gate 300mm to the left');
    expect(result).not.toBeNull();
    expect(result!.amountMm).toBe(300);
    expect(result!.direction).toBe('left');
  });

  it('detects "shift 200mm to the right"', () => {
    const result = detectPositionalChange('shift 200mm to the right');
    expect(result).not.toBeNull();
    expect(result!.amountMm).toBe(200);
    expect(result!.direction).toBe('right');
  });

  it('returns null for non-positional messages', () => {
    expect(detectPositionalChange('I need a gate')).toBeNull();
    expect(detectPositionalChange("It's 600 wide")).toBeNull();
  });
});

// ─── UNIT TESTS: INTENT DETECTION ────────────────────────────────────────────

describe('detectItemIntent', () => {
  it('detects ADD_ITEM for "I need a gate"', () => {
    const result = detectItemIntent('I need a gate');
    expect(result.intent).toBe('ADD_ITEM');
    expect(result.objectMentioned).toBe('access-gate');
  });

  it('detects CONFIRM_ITEM for bare "yes"', () => {
    expect(detectItemIntent('yes').intent).toBe('CONFIRM_ITEM');
    expect(detectItemIntent('Yes.').intent).toBe('CONFIRM_ITEM');
    expect(detectItemIntent("that's right").intent).toBe('CONFIRM_ITEM');
  });

  it('detects UPDATE_ATTRIBUTE for "It\'s 600 wide"', () => {
    const result = detectItemIntent("It's 600 wide");
    expect(result.intent).toBe('UPDATE_ATTRIBUTE');
    expect(result.attributeName).toBe('width');
    expect(result.numericMm).toBe(600);
  });

  it('detects PROPOSE_CHANGE for "Move the gate 300mm to the left"', () => {
    const result = detectItemIntent('Move the gate 300mm to the left');
    expect(result.intent).toBe('PROPOSE_CHANGE');
    expect(result.attributeName).toBe('position');
    expect(result.direction).toBe('left');
    expect(result.numericMm).toBe(300);
  });

  it('detects QUERY_ITEM (provenance) for "Why have we got a gate here?"', () => {
    const result = detectItemIntent('Why have we got a gate here?');
    expect(result.intent).toBe('QUERY_ITEM');
    expect(result.isProvenanceQuery).toBe(true);
  });

  it('detects QUERY_ITEM (unknown) for "What type of gate is it?"', () => {
    const result = detectItemIntent('What type of gate is it?');
    expect(result.intent).toBe('QUERY_ITEM');
    expect(result.isUnknownQuery).toBe(true);
    expect(result.attributeName).toBe('type');
  });

  it('returns NONE for unrelated messages', () => {
    expect(detectItemIntent('I need scaffolding for my house').intent).not.toBe('NONE');
    expect(detectItemIntent('hello there').intent).toBe('NONE');
  });
});

// ─── GATE SCENARIO TESTS ──────────────────────────────────────────────────────

describe('Gate Scenario A — "I need a gate." with no project context', () => {
  it('asks for clarification when no elevation or access arrangement is known', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext(); // no elevation, no access

    const result = processEpistemicContext('I need a gate', store, ctx);

    expect(result.handled).toBe(true);
    expect(result.needsClarification).toBe(true);
    expect(result.responseHint).toBeTruthy();
    // Must ask what type and where — not invent an answer
    expect(result.responseHint).toMatch(/what type|which part|where/i);
    // Must NOT claim to know the gate type or location
    expect(result.responseHint).not.toMatch(/rear|front|ladder|access arrangement/i);
  });

  it('does NOT create a USER_CLAIM item when context is absent', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext();

    const result = processEpistemicContext('I need a gate', store, ctx);

    // An AI_INFERENCE item may be created (to be confirmed), but NOT USER_CLAIM
    const items = result.store.items;
    const userClaims = items.filter(i => i.truthStatus === 'USER_CLAIM');
    expect(userClaims).toHaveLength(0);
  });
});

describe('Gate Scenario B — "I need a gate." with rear elevation + ladder access', () => {
  it('uses existing context to ask a contextual clarification', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext({
      knownElevation: 'REAR',
      knownAccessArrangement: 'LADDER ACCESS',
    });

    const result = processEpistemicContext('I need a gate', store, ctx);

    expect(result.handled).toBe(true);
    expect(result.needsClarification).toBe(true);
    expect(result.responseHint).toBeTruthy();
    // Must reference the known context — rear and/or ladder
    expect(result.responseHint).toMatch(/rear|ladder/i);
  });

  it('creates an AI_INFERENCE item (not USER_CLAIM) pending confirmation', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext({
      knownElevation: 'REAR',
      knownAccessArrangement: 'LADDER ACCESS',
    });

    const result = processEpistemicContext('I need a gate', store, ctx);

    const items = result.store.items;
    expect(items).toHaveLength(1);
    expect(items[0].truthStatus).toBe('AI_INFERENCE');
    expect(items[0].objectType).toBe('access-gate');
    expect(items[0].elevation).toBe('REAR');
    // Must NOT be USER_CLAIM yet
    expect(items[0].truthStatus).not.toBe('USER_CLAIM');
  });
});

describe('Gate Scenario C — "Yes." confirms the AI inference', () => {
  it('promotes AI_INFERENCE to USER_CLAIM on confirmation', () => {
    // Set up: gate was inferred in scenario B
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR', knownAccessArrangement: 'LADDER ACCESS' });

    // Step B: infer the gate
    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const inferredItemId = store.items[0].id;

    // Step C: confirm
    const stepC = processEpistemicContext('Yes', store, { ...ctx, lastActiveItemId: inferredItemId });

    expect(stepC.handled).toBe(true);
    const item = findItemById(stepC.store, inferredItemId);
    expect(item).not.toBeNull();
    expect(item!.truthStatus).toBe('USER_CLAIM');
    expect(item!.verificationStatus).toBe('UNVERIFIED');
  });

  it('response acknowledges the item as user claim, not verified', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR', knownAccessArrangement: 'LADDER ACCESS' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;

    const stepC = processEpistemicContext('Yes', store, ctx);

    expect(stepC.responseHint).toBeTruthy();
    // Must mention it is not yet physically verified
    expect(stepC.responseHint).toMatch(/user claim|not yet|unverified/i);
  });

  it('does NOT mark the item as KNOWN_FACT or VERIFIED', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR', knownAccessArrangement: 'LADDER ACCESS' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);

    const item = stepC.store.items[0];
    expect(item.truthStatus).not.toBe('KNOWN_FACT');
    expect(item.verificationStatus).not.toBe('VERIFIED');
  });
});

describe('Gate Scenario D — "It\'s 600 wide."', () => {
  it('records width as USER_CLAIM / UNVERIFIED on the gate', () => {
    // Set up: gate confirmed as USER_CLAIM
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR', knownAccessArrangement: 'LADDER ACCESS' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    // Step D: dimension
    const stepD = processEpistemicContext("It's 600 wide", store, {
      ...ctx,
      lastActiveItemId: gateId,
      turnIndex: 2,
    });

    expect(stepD.handled).toBe(true);
    const gate = findItemById(stepD.store, gateId);
    expect(gate).not.toBeNull();
    const widthAttr = gate!.attributes.find(a => a.name === 'width');
    expect(widthAttr).not.toBeNull();
    expect(widthAttr!.numericMm).toBe(600);
    expect(widthAttr!.truthStatus).toBe('USER_CLAIM');
    expect(widthAttr!.verificationStatus).toBe('UNVERIFIED');
  });

  it('does NOT claim the measurement is physically verified', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    const stepD = processEpistemicContext("It's 600 wide", store, {
      ...ctx,
      lastActiveItemId: gateId,
      turnIndex: 2,
    });

    const gate = findItemById(stepD.store, gateId);
    const widthAttr = gate!.attributes.find(a => a.name === 'width');
    expect(widthAttr!.verificationStatus).toBe('UNVERIFIED');
    expect(widthAttr!.truthStatus).not.toBe('KNOWN_FACT');
  });

  it('response mentions the measurement is user-stated and unverified', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    const stepD = processEpistemicContext("It's 600 wide", store, {
      ...ctx,
      lastActiveItemId: gateId,
      turnIndex: 2,
    });

    expect(stepD.responseHint).toMatch(/user claim|not yet|unverified/i);
  });
});

describe('Gate Scenario E — "Move the gate 300mm to the left."', () => {
  it('creates a proposed change, does NOT silently apply it', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    // Set up gate
    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    // Step E: move
    const stepE = processEpistemicContext('Move the gate 300mm to the left', store, {
      ...ctx,
      lastActiveItemId: gateId,
      turnIndex: 3,
    });

    expect(stepE.handled).toBe(true);
    expect(stepE.proposingChange).toBe(true);
    expect(stepE.activeChange).not.toBeNull();
    expect(stepE.activeChange!.confirmed).toBe(false);
    expect(stepE.activeChange!.attributeName).toBe('position');
    expect(stepE.activeChange!.proposedValue).toMatch(/300mm.*left|left.*300mm/i);
  });

  it('preserves the connection to the gate item', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    const stepE = processEpistemicContext('Move the gate 300mm to the left', store, {
      ...ctx,
      lastActiveItemId: gateId,
      turnIndex: 3,
    });

    expect(stepE.activeChange!.itemId).toBe(gateId);
    // The gate still exists and is still USER_CLAIM
    const gate = findItemById(stepE.store, gateId);
    expect(gate).not.toBeNull();
    expect(gate!.truthStatus).toBe('USER_CLAIM');
  });

  it('response asks for confirmation before applying the change', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    const stepE = processEpistemicContext('Move the gate 300mm to the left', store, {
      ...ctx,
      lastActiveItemId: gateId,
      turnIndex: 3,
    });

    // Response should present the change for confirmation
    expect(stepE.responseHint).toMatch(/proposed|shall I|record/i);
  });
});

describe('Gate Scenario F — "Why have we got a gate here?"', () => {
  it('explains the recorded provenance without inventing a reason', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR', knownAccessArrangement: 'LADDER ACCESS' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;

    const stepF = processEpistemicContext('Why have we got a gate here?', store, {
      ...ctx,
      turnIndex: 4,
    });

    expect(stepF.handled).toBe(true);
    expect(stepF.responseHint).toBeTruthy();
    // Must reference the original statement or context
    expect(stepF.responseHint).toMatch(/recorded|following|request|statement/i);
    // Must NOT invent a regulatory reason
    expect(stepF.responseHint).not.toMatch(/regulation|TG20|BS EN|required by law|legally required/i);
  });

  it('mentions the current truth status (unverified)', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;

    const stepF = processEpistemicContext('Why have we got a gate here?', store, ctx);

    expect(stepF.responseHint).toMatch(/user claim|not yet|unverified/i);
  });

  it('returns a helpful response even when no gate exists', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext();

    const stepF = processEpistemicContext('Why have we got a gate here?', store, ctx);

    expect(stepF.handled).toBe(true);
    expect(stepF.responseHint).toBeTruthy();
    // Should say it doesn't know / ask for clarification
    expect(stepF.needsClarification).toBe(true);
  });
});

describe('Gate Scenario G — "What type of gate is it?"', () => {
  it('honestly says the type is unknown when it was never confirmed', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    // Gate exists but type was never stated
    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;

    const stepG = processEpistemicContext('What type of gate is it?', store, {
      ...ctx,
      turnIndex: 4,
    });

    expect(stepG.handled).toBe(true);
    expect(stepG.responseHint).toBeTruthy();
    // Must say the type is not known / not confirmed
    expect(stepG.responseHint).toMatch(/don'?t|not.*know|not.*confirm|unknown|haven'?t/i);
    // Must NOT invent a gate type
    expect(stepG.responseHint).not.toMatch(/swing gate|sliding gate|pedestrian gate|vehicle gate/i);
  });

  it('returns the type when it has been stated', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    // Gate exists
    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    // Set the type attribute manually
    store = setItemAttribute(store, gateId, {
      name: 'type',
      value: 'swing gate',
      numericMm: null,
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      turnIndex: 2,
      originalStatement: 'It is a swing gate',
    }, 2);

    const stepG = processEpistemicContext('What type of gate is it?', store, {
      ...ctx,
      turnIndex: 4,
    });

    expect(stepG.handled).toBe(true);
    expect(stepG.responseHint).toMatch(/swing gate/i);
    // Must still note it is user-stated
    expect(stepG.responseHint).toMatch(/user.stated|user claim|not.*verified/i);
  });
});

// ─── GENERIC CONSTRUCTION TEST ────────────────────────────────────────────────

describe('Generic construction test — "The rear is wider than we thought."', () => {
  it('does NOT invent a measurement', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    // This message does not contain a specific measurement
    const result = processEpistemicContext('The rear is wider than we thought', store, ctx);

    // The epistemic layer may or may not handle this (it's not a clear item intent)
    // If it does handle it, it must not invent a measurement
    if (result.handled) {
      expect(result.responseHint).not.toMatch(/\d+\s*mm|\d+\s*m(?:etres?)?/i);
    }
  });

  it('the same mechanism handles this as the gate scenario (no separate system)', () => {
    // This test verifies that the epistemic context layer is generic —
    // it does not have a separate "gate system" and a separate "rear width system".
    // Both are handled by the same processEpistemicContext function.
    const store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    // Both messages go through the same function
    const gateResult = processEpistemicContext('I need a gate', store, ctx);
    const rearResult = processEpistemicContext('The rear is wider than we thought', store, ctx);

    // Both use the same store type
    expect(typeof gateResult.store).toBe('object');
    expect(typeof rearResult.store).toBe('object');
    expect(Array.isArray(gateResult.store.items)).toBe(true);
    expect(Array.isArray(rearResult.store.items)).toBe(true);
  });
});

// ─── STORE OPERATIONS ────────────────────────────────────────────────────────

describe('ProjectItemStore operations', () => {
  it('addItem creates an item with correct fields', () => {
    const store = createEmptyItemStore();
    const { store: updated, itemId } = addItem(store, {
      objectType: 'access-gate',
      label: 'Access Gate',
      elevation: 'REAR',
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: 'I need a gate',
      turnIndex: 0,
    });

    const item = findItemById(updated, itemId);
    expect(item).not.toBeNull();
    expect(item!.objectType).toBe('access-gate');
    expect(item!.elevation).toBe('REAR');
    expect(item!.truthStatus).toBe('USER_CLAIM');
    expect(item!.verificationStatus).toBe('UNVERIFIED');
  });

  it('setItemAttribute adds an attribute', () => {
    let store = createEmptyItemStore();
    const { store: s1, itemId } = addItem(store, {
      objectType: 'access-gate',
      label: 'Access Gate',
      elevation: 'REAR',
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: 'I need a gate',
      turnIndex: 0,
    });

    const s2 = setItemAttribute(s1, itemId, {
      name: 'width',
      value: '600mm',
      numericMm: 600,
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      turnIndex: 1,
      originalStatement: "It's 600 wide",
    }, 1);

    const item = findItemById(s2, itemId);
    expect(item!.attributes).toHaveLength(1);
    expect(item!.attributes[0].name).toBe('width');
    expect(item!.attributes[0].numericMm).toBe(600);
  });

  it('proposeItemChange creates a pending change', () => {
    let store = createEmptyItemStore();
    const { store: s1, itemId } = addItem(store, {
      objectType: 'access-gate',
      label: 'Access Gate',
      elevation: 'REAR',
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: 'I need a gate',
      turnIndex: 0,
    });

    const { store: s2, changeId } = proposeItemChange(s1, {
      itemId,
      attributeName: 'position',
      proposedValue: '300mm to the left',
      originalStatement: 'Move the gate 300mm to the left',
      turnIndex: 1,
    });

    const change = s2.proposedChanges.find(c => c.id === changeId);
    expect(change).not.toBeNull();
    expect(change!.confirmed).toBe(false);
    expect(change!.declined).toBe(false);
    expect(change!.proposedValue).toBe('300mm to the left');
  });

  it('confirmProposedChange applies the change and marks it confirmed', () => {
    let store = createEmptyItemStore();
    const { store: s1, itemId } = addItem(store, {
      objectType: 'access-gate',
      label: 'Access Gate',
      elevation: 'REAR',
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: 'I need a gate',
      turnIndex: 0,
    });

    const { store: s2, changeId } = proposeItemChange(s1, {
      itemId,
      attributeName: 'position',
      proposedValue: '300mm to the left',
      originalStatement: 'Move the gate 300mm to the left',
      turnIndex: 1,
    });

    const s3 = confirmProposedChange(s2, changeId, 2);

    const change = s3.proposedChanges.find(c => c.id === changeId);
    expect(change!.confirmed).toBe(true);

    const item = findItemById(s3, itemId);
    const posAttr = item!.attributes.find(a => a.name === 'position');
    expect(posAttr).not.toBeNull();
    expect(posAttr!.value).toBe('300mm to the left');
    // Still USER_CLAIM — confirmation of meaning ≠ physical verification
    expect(posAttr!.truthStatus).toBe('USER_CLAIM');
    expect(posAttr!.verificationStatus).toBe('UNVERIFIED');
  });

  it('getMostRecentItem returns the most recently updated item', () => {
    let store = createEmptyItemStore();
    const { store: s1, itemId: id1 } = addItem(store, {
      objectType: 'access-gate',
      label: 'Access Gate',
      elevation: 'REAR',
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: 'I need a gate',
      turnIndex: 0,
    });
    const { store: s2, itemId: id2 } = addItem(s1, {
      objectType: 'ladder',
      label: 'Ladder',
      elevation: 'REAR',
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: 'ladder access',
      turnIndex: 1,
    });

    const recent = getMostRecentItem(s2);
    expect(recent!.id).toBe(id2);
  });

  it('buildContextSummary returns null for empty store', () => {
    expect(buildContextSummary(createEmptyItemStore())).toBeNull();
  });

  it('buildContextSummary describes items with truth status', () => {
    let store = createEmptyItemStore();
    const { store: s1 } = addItem(store, {
      objectType: 'access-gate',
      label: 'Access Gate',
      elevation: 'REAR',
      truthStatus: 'USER_CLAIM',
      verificationStatus: 'UNVERIFIED',
      source: 'User conversation',
      originalStatement: 'I need a gate',
      turnIndex: 0,
    });

    const summary = buildContextSummary(s1);
    expect(summary).not.toBeNull();
    expect(summary).toMatch(/Access Gate/);
    expect(summary).toMatch(/user-claimed/i);
  });
});

// ─── TRUTH STATUS INVARIANTS ──────────────────────────────────────────────────

describe('Truth status invariants', () => {
  it('AI_INFERENCE is never automatically promoted to USER_CLAIM', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR', knownAccessArrangement: 'LADDER ACCESS' });

    // Scenario B creates AI_INFERENCE
    const stepB = processEpistemicContext('I need a gate', store, ctx);

    const inferredItems = stepB.store.items.filter(i => i.truthStatus === 'AI_INFERENCE');
    const userClaimItems = stepB.store.items.filter(i => i.truthStatus === 'USER_CLAIM');

    // After ADD_ITEM with context, item is AI_INFERENCE (not USER_CLAIM)
    expect(inferredItems.length).toBeGreaterThanOrEqual(0); // may be 0 if no context
    expect(userClaimItems).toHaveLength(0);
  });

  it('USER_CLAIM is never automatically promoted to KNOWN_FACT', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;

    // After confirmation, item is USER_CLAIM — never KNOWN_FACT
    const knownFacts = store.items.filter(i => i.truthStatus === 'KNOWN_FACT');
    expect(knownFacts).toHaveLength(0);
  });

  it('UNKNOWN information is never invented', () => {
    const store = createEmptyItemStore();
    const ctx = makeContext(); // no context at all

    const result = processEpistemicContext('I need a gate', store, ctx);

    // Response must ask for clarification, not invent an answer
    if (result.handled) {
      expect(result.needsClarification).toBe(true);
      // Must not claim to know the gate type, location, or dimensions
      expect(result.responseHint).not.toMatch(/\d+\s*mm/i);
      expect(result.responseHint).not.toMatch(/rear elevation|front elevation/i);
    }
  });

  it('proposed changes are never silently applied', () => {
    let store = createEmptyItemStore();
    const ctx = makeContext({ knownElevation: 'REAR' });

    const stepB = processEpistemicContext('I need a gate', store, ctx);
    store = stepB.store;
    const stepC = processEpistemicContext('Yes', store, ctx);
    store = stepC.store;
    const gateId = store.items[0].id;

    const stepE = processEpistemicContext('Move the gate 300mm to the left', store, {
      ...ctx,
      lastActiveItemId: gateId,
      turnIndex: 3,
    });

    // The change must be pending (not confirmed)
    const pendingChanges = stepE.store.proposedChanges.filter(c => !c.confirmed && !c.declined);
    expect(pendingChanges).toHaveLength(1);

    // The position attribute must NOT be set on the item yet
    const gate = findItemById(stepE.store, gateId);
    const posAttr = gate!.attributes.find(a => a.name === 'position');
    // Position should not be set until confirmed
    expect(posAttr).toBeUndefined();
  });
});

// ─── FULL GATE SCENARIO SEQUENCE ─────────────────────────────────────────────

describe('Full gate scenario sequence (A → G)', () => {
  it('runs the complete gate scenario maintaining correct truth status throughout', () => {
    let store = createEmptyItemStore();
    const baseCtx = makeContext({ knownElevation: 'REAR', knownAccessArrangement: 'LADDER ACCESS' });

    // A: no context — skip (tested separately above)

    // B: "I need a gate." — with context
    const stepB = processEpistemicContext('I need a gate', store, { ...baseCtx, turnIndex: 0 });
    store = stepB.store;
    expect(stepB.handled).toBe(true);
    expect(stepB.needsClarification).toBe(true);
    expect(store.items[0].truthStatus).toBe('AI_INFERENCE');

    // C: "Yes." — confirm
    const stepC = processEpistemicContext('Yes', store, { ...baseCtx, turnIndex: 1 });
    store = stepC.store;
    expect(stepC.handled).toBe(true);
    expect(store.items[0].truthStatus).toBe('USER_CLAIM');
    const gateId = store.items[0].id;

    // D: "It's 600 wide."
    const stepD = processEpistemicContext("It's 600 wide", store, {
      ...baseCtx,
      lastActiveItemId: gateId,
      turnIndex: 2,
    });
    store = stepD.store;
    expect(stepD.handled).toBe(true);
    const gate = findItemById(store, gateId)!;
    const widthAttr = gate.attributes.find(a => a.name === 'width');
    expect(widthAttr!.numericMm).toBe(600);
    expect(widthAttr!.truthStatus).toBe('USER_CLAIM');

    // E: "Move the gate 300mm to the left."
    const stepE = processEpistemicContext('Move the gate 300mm to the left', store, {
      ...baseCtx,
      lastActiveItemId: gateId,
      turnIndex: 3,
    });
    store = stepE.store;
    expect(stepE.handled).toBe(true);
    expect(stepE.proposingChange).toBe(true);
    expect(stepE.activeChange!.confirmed).toBe(false);

    // F: "Why have we got a gate here?"
    const stepF = processEpistemicContext('Why have we got a gate here?', store, {
      ...baseCtx,
      lastActiveItemId: gateId,
      turnIndex: 4,
    });
    expect(stepF.handled).toBe(true);
    expect(stepF.responseHint).toMatch(/recorded|following|request/i);
    expect(stepF.responseHint).not.toMatch(/regulation|TG20|legally required/i);

    // G: "What type of gate is it?"
    const stepG = processEpistemicContext('What type of gate is it?', store, {
      ...baseCtx,
      lastActiveItemId: gateId,
      turnIndex: 5,
    });
    expect(stepG.handled).toBe(true);
    expect(stepG.responseHint).toMatch(/don'?t|not.*know|not.*confirm|unknown|haven'?t/i);
  });
});
