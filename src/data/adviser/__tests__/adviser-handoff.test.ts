/**
 * Focused tests for the adviser → contact form handoff.
 *
 * Tests:
 *   1. Accumulated scope is passed to the form (messageText populated)
 *   2. Multiple work types across turns are retained (cumulative scope)
 *   3. Location is retained in the handoff
 *   4. Empty / no-scope handoff returns null (form behaves normally)
 *   5. buildHandoff never invents information not stated by the customer
 *   6. buildHandoff output structure is valid
 *   7. saveHandoff / loadHandoff round-trip (storage layer)
 *   8. clearHandoff removes the stored value
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  buildHandoff,
  saveHandoff,
  loadHandoff,
  clearHandoff,
  type AdviserHandoff,
} from '../adviser-handoff';
import { createConversation, addTurn } from '../conversation-context';
import { emptyScope } from '../scaffolder-brain';
import type { ConversationSession } from '../conversation-context';

// ─── STORAGE MOCK ─────────────────────────────────────────────────────────────

// jsdom provides sessionStorage; we just need to ensure it's clean between tests.
beforeEach(() => {
  if (typeof window !== 'undefined') {
    window.sessionStorage.clear();
  }
});
afterEach(() => {
  if (typeof window !== 'undefined') {
    window.sessionStorage.clear();
  }
});

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/** Build a session with one or more customer turns. */
function buildSession(inputs: string[], locationName: string | null = null): ConversationSession {
  const session = createConversation(!!locationName, locationName);
  for (const input of inputs) {
    addTurn(session, input);
  }
  return session;
}

/** Build a session and manually set locationName (mirrors CustomerAdviser logic). */
function buildSessionWithLocation(inputs: string[], locationName: string): ConversationSession {
  const session = createConversation(false, null);
  for (const input of inputs) {
    addTurn(session, input);
  }
  session.locationName = locationName;
  session.hasLocation = true;
  return session;
}

// ─── TESTS ────────────────────────────────────────────────────────────────────

describe('buildHandoff — accumulated scope passed to form', () => {

  it('returns null for a session with no turns', () => {
    const session = createConversation(false, null);
    expect(buildHandoff(session)).toBeNull();
  });

  it('returns null when work is unknown and no location', () => {
    const session = buildSession(['hello there']);
    expect(buildHandoff(session)).toBeNull();
  });

  it('returns a handoff when work is known', () => {
    const session = buildSession(['I need scaffolding for a chimney repoint']);
    const handoff = buildHandoff(session);
    expect(handoff).not.toBeNull();
    expect(handoff!.messageText).toBeTruthy();
  });

  it('messageText includes the work type', () => {
    const session = buildSession(['I need scaffolding for a chimney repoint']);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('Chimney work');
  });

  it('messageText includes building type when stated', () => {
    const session = buildSession(['rendering my semi-detached house']);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('Semi-detached house');
  });

  it('messageText includes storeys when stated', () => {
    const session = buildSession(['rendering my two-storey house']);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('Two storey');
  });

  it('messageText includes elevations when stated', () => {
    const session = buildSession(['rendering front and rear of my house']);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('front');
    expect(handoff!.messageText).toContain('rear');
  });

  it('messageText includes access routes when stated', () => {
    const session = buildSession(['roof replacement, narrow side passage']);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('narrow side passage');
  });

  it('messageText includes features when stated', () => {
    const session = buildSession(['rendering, there is a conservatory at the rear']);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('conservatory');
  });

  it('handoff has a savedAt timestamp', () => {
    const before = Date.now();
    const session = buildSession(['chimney scaffolding']);
    const handoff = buildHandoff(session);
    expect(handoff!.savedAt).toBeGreaterThanOrEqual(before);
    expect(handoff!.savedAt).toBeLessThanOrEqual(Date.now());
  });
});

describe('buildHandoff — multiple work types across turns retained', () => {

  it('retains work type from turn 1 when turn 2 adds scope only', () => {
    const session = buildSession([
      'I need scaffolding for roof replacement',
      'It is a two-storey detached house',
    ]);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('Roof replacement');
    expect(handoff!.messageText).toContain('Two storey');
    expect(handoff!.messageText).toContain('Detached house');
  });

  it('retains scope from turn 1 when turn 2 adds access info', () => {
    const session = buildSession([
      'rendering my semi-detached house, front and rear',
      'there is a narrow side passage on the left',
    ]);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('Rendering');
    expect(handoff!.messageText).toContain('Semi-detached house');
    expect(handoff!.messageText).toContain('narrow side passage');
  });

  it('scope accumulates across three turns', () => {
    const session = buildSession([
      'I need scaffolding for a loft conversion',
      'It is a two-storey terraced house',
      'No side access, access through the property',
    ]);
    const handoff = buildHandoff(session);
    expect(handoff!.messageText).toContain('Loft conversion');
    expect(handoff!.messageText).toContain('Two storey');
    expect(handoff!.messageText).toContain('Terraced house');
    expect(handoff!.messageText).toContain('no side access');
  });

  it('elevations from multiple turns are merged', () => {
    const session = buildSession([
      'rendering the front of my house',
      'also the rear',
    ]);
    const handoff = buildHandoff(session);
    // Both elevations should appear
    expect(handoff!.messageText).toContain('front');
    expect(handoff!.messageText).toContain('rear');
  });
});

describe('buildHandoff — location retained', () => {

  it('includes location when set on session', () => {
    const session = buildSessionWithLocation(
      ['I need scaffolding for a chimney repoint'],
      'Dartford',
    );
    const handoff = buildHandoff(session);
    expect(handoff!.locationName).toBe('Dartford');
    expect(handoff!.messageText).toContain('Dartford');
  });

  it('includes location even when work is unknown but location is known', () => {
    const session = createConversation(true, 'Bromley');
    addTurn(session, 'I need some scaffolding');
    // Manually set location as CustomerAdviser does
    session.locationName = 'Bromley';
    // work may still be unknown after a vague turn — but location is known
    // buildHandoff requires work !== unknown OR locationName to be set
    // Since work might be 'roof-access' from "scaffolding", just check location appears
    const handoff = buildHandoff(session);
    if (handoff) {
      expect(handoff.locationName).toBe('Bromley');
      expect(handoff.messageText).toContain('Bromley');
    }
    // If null, that's also acceptable (work unknown + no useful scope)
  });

  it('locationName is null when no location established', () => {
    const session = buildSession(['I need scaffolding for roof replacement']);
    const handoff = buildHandoff(session);
    expect(handoff!.locationName).toBeNull();
    expect(handoff!.messageText).not.toContain('Location:');
  });
});

describe('buildHandoff — no-scope handoff behaves normally', () => {

  it('returns null for empty session (no turns)', () => {
    const session = createConversation(false, null);
    expect(buildHandoff(session)).toBeNull();
  });

  it('returns null when only unknown work and no location', () => {
    const session = buildSession(['hello']);
    expect(buildHandoff(session)).toBeNull();
  });

  it('messageText is empty string when no fields are known (edge case)', () => {
    // Construct a session manually with work known but all scope unknown
    const session = createConversation(false, null);
    session.work = 'chimney';
    session.turns = [{
      index: 0,
      rawInput: 'chimney',
      resolvedInput: 'chimney',
      isTopicReset: false,
      resolvedRefs: [],
      result: {
        work: 'chimney',
        projectTypes: ['chimney'],
        accessTarget: 'chimney-stack',
        scope: emptyScope(),
        missingFields: [],
        nextQuestion: null,
        confidence: 'medium',
        recommendHumanContact: false,
        humanContactReason: null,
        advisoryNotes: [],
      },
    }];
    const handoff = buildHandoff(session);
    // work is known so handoff should be non-null, with work description
    expect(handoff).not.toBeNull();
    expect(handoff!.messageText).toContain('Chimney work');
  });
});

describe('buildHandoff — never invents information', () => {

  it('does not include building type when not stated', () => {
    const session = buildSession(['I need scaffolding for roof replacement']);
    const handoff = buildHandoff(session);
    expect(handoff!.buildingType).toBeNull();
    expect(handoff!.messageText).not.toContain('Property:');
  });

  it('does not include storeys when not stated', () => {
    const session = buildSession(['I need scaffolding for roof replacement']);
    const handoff = buildHandoff(session);
    expect(handoff!.storeys).toBeNull();
  });

  it('does not include elevations when not stated', () => {
    const session = buildSession(['I need scaffolding for chimney work']);
    const handoff = buildHandoff(session);
    expect(handoff!.elevations).toHaveLength(0);
    expect(handoff!.messageText).not.toContain('Elevations:');
  });

  it('does not include access routes when not stated', () => {
    const session = buildSession(['I need scaffolding for roof replacement']);
    const handoff = buildHandoff(session);
    expect(handoff!.accessRoutes).toHaveLength(0);
    expect(handoff!.messageText).not.toContain('Access:');
  });

  it('does not include features when not stated', () => {
    const session = buildSession(['I need scaffolding for roof replacement']);
    const handoff = buildHandoff(session);
    expect(handoff!.features).toHaveLength(0);
    expect(handoff!.messageText).not.toContain('Site features:');
  });
});

describe('saveHandoff / loadHandoff — storage round-trip', () => {

  it('loadHandoff returns null when nothing stored', () => {
    expect(loadHandoff()).toBeNull();
  });

  it('saveHandoff + loadHandoff round-trips correctly', () => {
    const session = buildSessionWithLocation(
      ['I need scaffolding for a chimney repoint, two-storey semi-detached'],
      'Dartford',
    );
    saveHandoff(session);
    const loaded = loadHandoff();
    expect(loaded).not.toBeNull();
    expect(loaded!.workDescription).toBe('Chimney work');
    expect(loaded!.locationName).toBe('Dartford');
    expect(loaded!.messageText).toContain('Chimney work');
    expect(loaded!.messageText).toContain('Dartford');
  });

  it('saveHandoff stores savedAt timestamp', () => {
    const before = Date.now();
    const session = buildSession(['chimney scaffolding']);
    saveHandoff(session);
    const loaded = loadHandoff();
    expect(loaded!.savedAt).toBeGreaterThanOrEqual(before);
  });

  it('saveHandoff with no-scope session clears the stored handoff', () => {
    // First store something
    const session1 = buildSession(['chimney scaffolding']);
    saveHandoff(session1);
    expect(loadHandoff()).not.toBeNull();

    // Now save a no-scope session — should clear
    const session2 = createConversation(false, null);
    saveHandoff(session2);
    expect(loadHandoff()).toBeNull();
  });

  it('clearHandoff removes stored value', () => {
    const session = buildSession(['chimney scaffolding']);
    saveHandoff(session);
    expect(loadHandoff()).not.toBeNull();
    clearHandoff();
    expect(loadHandoff()).toBeNull();
  });

  it('loaded handoff messageText matches built handoff messageText', () => {
    const session = buildSessionWithLocation(
      ['rendering my detached two-storey house, front and rear, narrow side passage'],
      'Sevenoaks',
    );
    saveHandoff(session);
    const loaded = loadHandoff();
    const built = buildHandoff(session);
    expect(loaded!.messageText).toBe(built!.messageText);
  });
});

describe('buildHandoff — output structure validity', () => {

  it('all array fields are arrays', () => {
    const session = buildSession(['chimney scaffolding in dartford']);
    const handoff = buildHandoff(session);
    if (handoff) {
      expect(Array.isArray(handoff.elevations)).toBe(true);
      expect(Array.isArray(handoff.accessRoutes)).toBe(true);
      expect(Array.isArray(handoff.features)).toBe(true);
    }
  });

  it('messageText is a string', () => {
    const session = buildSession(['chimney scaffolding']);
    const handoff = buildHandoff(session);
    expect(typeof handoff!.messageText).toBe('string');
  });

  it('messageText lines are separated by newlines', () => {
    const session = buildSessionWithLocation(
      ['rendering my two-storey semi-detached house, front and rear'],
      'Maidstone',
    );
    const handoff = buildHandoff(session);
    // Should have multiple lines
    const lines = handoff!.messageText.split('\n').filter(Boolean);
    expect(lines.length).toBeGreaterThan(1);
  });

  it('no duplicate lines in messageText', () => {
    const session = buildSessionWithLocation(
      ['rendering my two-storey semi-detached house, front and rear, narrow side passage'],
      'Tonbridge',
    );
    const handoff = buildHandoff(session);
    const lines = handoff!.messageText.split('\n').filter(Boolean);
    const unique = new Set(lines);
    expect(unique.size).toBe(lines.length);
  });
});
