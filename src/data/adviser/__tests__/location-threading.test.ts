/**
 * Location threading — across turns and across corrections.
 *
 * This test mirrors the exact logic in CustomerAdviser.tsx handleSubmit:
 *
 *   1. addTurn(session, text)
 *   2. resolve the raw turn input first (no prepend)
 *   3. if the raw resolve found a location → update session (correction path)
 *   4. if not → prepend stored location and re-resolve (threading path)
 *
 * REGRESSION COVERAGE:
 *   The live bug: customer corrects "Maidstone" → "Wilmington, Kent".
 *   Subsequent turns ("an extension", "Extension and existing building junction")
 *   must NOT resurrect Maidstone.
 */

import { describe, it, expect } from 'vitest';
import { createConversation, addTurn } from '../conversation-context';
import { resolve } from '../resolver';
import { buildJobSummary } from '../scaffolder-brain';
import { normaliseSpeech } from '../speech-normalise';
import { saveSession, loadSession } from '../session-storage';

// ── Helper: mirrors the FIXED CustomerAdviser handleSubmit resolver logic ─────
//
// This must stay in sync with CustomerAdviser.tsx handleSubmit whenever that
// function's location-resolution block changes.

function processTurn(
  session: ReturnType<typeof createConversation>,
  rawInput: string,
) {
  const turn = addTurn(session, rawInput);

  // Step 1: resolve the raw turn input — no prepend.
  const rawResolved = resolve(turn.resolvedInput);

  let resolved = rawResolved;

  if (rawResolved.location) {
    // Guard: only treat as canonical if the location name appears in the text.
    const locName = rawResolved.location.name.toLowerCase();
    const firstWord = locName.split(/\s+/)[0];
    const textLower = rawInput.toLowerCase();
    const locationMentioned = textLower.includes(locName) || textLower.includes(firstWord);

    if (locationMentioned) {
      // Explicit location mention — update session if it changed.
      if (rawResolved.location.name !== session.locationName) {
        session.locationName = rawResolved.location.name;
        session.hasLocation = true;
        turn.result.jobSummary = buildJobSummary(
          turn.result.work,
          turn.result.scope,
          true,
          rawResolved.location.name,
        );
      }
      // rawResolved is the correct result — use it as-is.
    } else {
      // False positive — fall through to the threading path.
      const storedLocation = session.locationName;
      if (storedLocation) {
        const negated = new RegExp(
          `\\bnot\\s+(in\\s+)?${storedLocation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
          'i',
        ).test(rawInput);
        if (!negated) {
          resolved = resolve(`${storedLocation} ${turn.resolvedInput}`);
        }
      }
    }
  } else {
    // No location in this turn — thread the stored location if we have one.
    const storedLocation = session.locationName;
    if (storedLocation) {
      const negated = new RegExp(
        `\\bnot\\s+(in\\s+)?${storedLocation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
        'i',
      ).test(rawInput);
      if (!negated) {
        const withLocation = `${storedLocation} ${turn.resolvedInput}`;
        resolved = resolve(withLocation);
      }
    }
  }

  return { turn, resolved, rawResolved };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXISTING THREADING TESTS (must continue to pass)
// ═══════════════════════════════════════════════════════════════════════════════

describe('location threading across turns', () => {
  it('retains Dartford on turn 3 when it was only mentioned on turn 1', () => {
    const session = createConversation();

    // Turn 1 — location only
    const t1 = processTurn(session, "I'm in Dartford.");
    expect(t1.resolved.location?.name).toBe('Dartford');
    expect(session.locationName).toBe('Dartford');

    // Turn 2 — property type, no location mentioned
    const t2 = processTurn(session, "I've got a three-bed semi.");
    // resolver still sees the location (threaded via prepend)
    expect(t2.resolved.location?.name).toBe('Dartford');

    // Turn 3 — work type, no location mentioned
    const t3 = processTurn(session, 'The roof needs replacing.');
    expect(t3.resolved.location?.name).toBe('Dartford');
    // Intent should resolve to roofing
    expect(t3.resolved.intent?.id).toBeTruthy();
    expect(t3.resolved.status).not.toBe('no-match');
  });

  it('does not double-prefix when the current turn already mentions the location', () => {
    const session = createConversation();

    processTurn(session, "I'm in Dartford.");

    // Customer mentions Dartford again explicitly
    const t2 = processTurn(session, 'Dartford house, roof needs replacing.');
    // Raw resolve finds Dartford — no prepend needed
    expect(t2.rawResolved.location?.name).toBe('Dartford');
    // Final resolved should still be Dartford, not doubled
    expect(t2.resolved.location?.name).toBe('Dartford');
  });

  it('session.locationName remains null when no location is ever mentioned', () => {
    const session = createConversation();
    processTurn(session, "I've got a three-bed semi.");
    processTurn(session, 'The roof needs replacing.');
    expect(session.locationName).toBeNull();
    expect(session.hasLocation).toBe(false);
  });

  it('location established on turn 2 is available on turn 3', () => {
    const session = createConversation();

    processTurn(session, "I've got a three-bed semi.");
    const t2 = processTurn(session, 'The roof needs replacing in Maidstone.');
    expect(t2.resolved.location?.name).toBe('Maidstone');
    expect(session.locationName).toBe('Maidstone');

    const t3 = processTurn(session, "There's a conservatory at the back.");
    expect(t3.resolved.location?.name).toBe('Maidstone');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// REGRESSION: LIVE BUG — Maidstone → Wilmington correction
// ═══════════════════════════════════════════════════════════════════════════════

describe('REGRESSION: location correction — Maidstone → Wilmington', () => {
  /**
   * Exact reproduction of the live failure:
   *
   * Turn 1: assistant asks about Maidstone (session starts with Maidstone)
   * Turn 2: customer says "I'm in Wilmington, Kent not Maidstone."
   * Turn 3: customer says "an extension"
   * Turn 4: customer says "Extension and existing building junction"
   *
   * After turn 2, Wilmington must be canonical for all subsequent turns.
   */

  it('turn 2: correcting Maidstone → Wilmington updates session.locationName', () => {
    const session = createConversation(true, 'Maidstone');

    const t2 = processTurn(session, "I'm in Wilmington, Kent not Maidstone.");

    expect(session.locationName).toBe('Wilmington');
    expect(session.hasLocation).toBe(true);
    expect(t2.resolved.location?.name).toBe('Wilmington');
  });

  it('turn 3: adding "an extension" does not restore Maidstone', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    expect(session.locationName).toBe('Wilmington');

    const t3 = processTurn(session, 'an extension');

    // Location must remain Wilmington
    expect(session.locationName).toBe('Wilmington');
    expect(t3.resolved.location?.name).toBe('Wilmington');
  });

  it('turn 4: adding "Extension and existing building junction" does not restore Maidstone', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    processTurn(session, 'an extension');
    const t4 = processTurn(session, 'Extension and existing building junction');

    // Location must remain Wilmington
    expect(session.locationName).toBe('Wilmington');
    expect(t4.resolved.location?.name).toBe('Wilmington');
  });

  it('turn 4: generated response does NOT reference Maidstone as current location', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    processTurn(session, 'an extension');
    const t4 = processTurn(session, 'Extension and existing building junction');

    // The job summary must use Wilmington, not Maidstone
    const summary = t4.turn.result.jobSummary ?? '';
    if (summary.includes('Maidstone')) {
      // If summary mentions Maidstone at all, it must not be as the current location
      // (it could appear in a "corrected from" note, but not as the active location)
      expect(summary).toContain('Wilmington');
    }
    // The resolver's location must be Wilmington
    expect(t4.resolved.location?.name).not.toBe('Maidstone');
  });

  it('job summary after correction uses Wilmington, not Maidstone', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    processTurn(session, 'an extension');
    const t4 = processTurn(session, 'Extension and existing building junction');

    // Rebuild the job summary with the canonical location
    const summary = buildJobSummary(
      t4.turn.result.work,
      t4.turn.result.scope,
      session.hasLocation,
      session.locationName,
    );

    expect(summary).toContain('Wilmington');
    expect(summary).not.toContain('Maidstone');
  });

  it('session.locationName is Wilmington throughout all 4 turns', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    expect(session.locationName).toBe('Wilmington');

    processTurn(session, 'an extension');
    expect(session.locationName).toBe('Wilmington');

    processTurn(session, 'Extension and existing building junction');
    expect(session.locationName).toBe('Wilmington');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// EQUIVALENT CORRECTION SCENARIOS
// ═══════════════════════════════════════════════════════════════════════════════

describe('location correction followed by scope update', () => {
  it('Dartford → Bexley: subsequent scope turn uses Bexley', () => {
    const session = createConversation(true, 'Dartford');

    processTurn(session, "Actually I'm in Bexley not Dartford.");
    expect(session.locationName).toBe('Bexley');

    const t2 = processTurn(session, 'I need the roof replaced.');
    expect(session.locationName).toBe('Bexley');
    expect(t2.resolved.location?.name).toBe('Bexley');
  });

  it('Maidstone → Gravesend: subsequent scope turn uses Gravesend', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "Sorry, I meant Gravesend not Maidstone.");
    expect(session.locationName).toBe('Gravesend');

    const t2 = processTurn(session, 'Two-storey semi-detached.');
    expect(session.locationName).toBe('Gravesend');
    expect(t2.resolved.location?.name).toBe('Gravesend');
  });
});

describe('location correction followed by dimensions', () => {
  it('corrected location is retained when customer gives dimensions', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    processTurn(session, 'an extension');

    const t3 = processTurn(session, 'The extension is about 4 metres wide.');
    expect(session.locationName).toBe('Wilmington');
    expect(t3.resolved.location?.name).toBe('Wilmington');
  });
});

describe('location correction followed by access information', () => {
  it('corrected location is retained when customer describes access', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    processTurn(session, 'an extension');

    const t3 = processTurn(session, 'There is no side access.');
    expect(session.locationName).toBe('Wilmington');
    expect(t3.resolved.location?.name).toBe('Wilmington');
  });
});

describe('property-type correction followed by new job information', () => {
  it('corrected building type is retained after new job info', () => {
    const session = createConversation(true, 'Dartford');

    processTurn(session, "I've got a semi-detached house.");
    processTurn(session, 'I need the roof replaced.');

    // Correction
    processTurn(session, "Wait no, it's detached actually.");
    expect(session.scope.buildingType).toBe('detached');

    // New info — must not restore semi-detached
    const t4 = processTurn(session, 'Front elevation only.');
    expect(t4.turn.result.scope.buildingType).toBe('detached');
  });
});

describe('storey-count correction followed by new job information', () => {
  it('corrected storey count is retained after new job info', () => {
    const session = createConversation(true, 'Dartford');

    processTurn(session, "I've got a two-storey semi-detached house.");
    processTurn(session, 'I need the roof replaced.');

    // Correction
    processTurn(session, "Sorry I mean three storeys.");
    expect(session.scope.storeys).toBe('three-plus');

    // New info — must not restore 'two'
    const t4 = processTurn(session, 'Front elevation only.');
    expect(t4.turn.result.scope.storeys).toBe('three-plus');
  });
});

describe('correction followed by voice input', () => {
  it('location correction is retained after a voice turn', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    expect(session.locationName).toBe('Wilmington');

    // Voice turn — normalised before submission
    const voiceInput = normaliseSpeech("um it's a two storey semi-detached");
    const t3 = processTurn(session, voiceInput);

    expect(session.locationName).toBe('Wilmington');
    expect(t3.resolved.location?.name).toBe('Wilmington');
  });
});

describe('correction followed by typed input', () => {
  it('location correction is retained after a typed turn', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    expect(session.locationName).toBe('Wilmington');

    const t3 = processTurn(session, "It's a two-storey semi-detached house.");
    expect(session.locationName).toBe('Wilmington');
    expect(t3.resolved.location?.name).toBe('Wilmington');
  });
});

describe('multiple corrections in the same conversation', () => {
  it('second location correction overrides the first correction', () => {
    const session = createConversation(true, 'Maidstone');

    // First correction
    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    expect(session.locationName).toBe('Wilmington');

    // Second correction
    processTurn(session, "Actually I'm in Dartford, not Wilmington.");
    expect(session.locationName).toBe('Dartford');

    // Subsequent turn must use Dartford
    const t4 = processTurn(session, 'I need the roof replaced.');
    expect(session.locationName).toBe('Dartford');
    expect(t4.resolved.location?.name).toBe('Dartford');
  });

  it('storey correction followed by building type correction — both retained', () => {
    const session = createConversation(true, 'Dartford');

    processTurn(session, "I've got a two-storey semi-detached house.");
    processTurn(session, 'I need the roof replaced.');

    // Storey correction
    processTurn(session, "Sorry I mean three storeys.");
    expect(session.scope.storeys).toBe('three-plus');

    // Building type correction
    processTurn(session, "Wait no, it's detached actually.");
    expect(session.scope.buildingType).toBe('detached');

    // Both corrections must be retained
    const t5 = processTurn(session, 'Front elevation only.');
    expect(t5.turn.result.scope.storeys).toBe('three-plus');
    expect(t5.turn.result.scope.buildingType).toBe('detached');
  });
});

describe('correction followed by a page/session persistence cycle', () => {
  it('corrected location survives a session serialise/restore cycle', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");
    expect(session.locationName).toBe('Wilmington');

    // Persist
    saveSession(session);

    // Restore
    const restored = loadSession();
    expect(restored).not.toBeNull();
    expect(restored!.locationName).toBe('Wilmington');
    expect(restored!.hasLocation).toBe(true);

    // Continue — must still use Wilmington
    const t3 = processTurn(restored!, 'an extension');
    expect(restored!.locationName).toBe('Wilmington');
    expect(t3.resolved.location?.name).toBe('Wilmington');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// GUARD: old location must never re-enter after correction
// ═══════════════════════════════════════════════════════════════════════════════

describe('old location never re-enters after correction', () => {
  it('Maidstone does not appear in resolver input after Wilmington correction', () => {
    const session = createConversation(true, 'Maidstone');

    processTurn(session, "I'm in Wilmington, Kent not Maidstone.");

    // The next turn should NOT have Maidstone prepended to the resolver input
    const turn = addTurn(session, 'an extension');
    const rawResolved = resolve(turn.resolvedInput);

    // If raw resolve finds no location, we prepend the stored location (Wilmington)
    // — NOT Maidstone
    if (!rawResolved.location) {
      const withStored = `${session.locationName} ${turn.resolvedInput}`;
      expect(withStored.toLowerCase()).not.toContain('maidstone');
      expect(withStored.toLowerCase()).toContain('wilmington');
    }
  });

  it('Dartford does not appear in resolver input after Bexley correction', () => {
    const session = createConversation(true, 'Dartford');

    processTurn(session, "Actually I'm in Bexley not Dartford.");

    const turn = addTurn(session, 'I need the roof replaced.');
    const rawResolved = resolve(turn.resolvedInput);

    if (!rawResolved.location) {
      const withStored = `${session.locationName} ${turn.resolvedInput}`;
      expect(withStored.toLowerCase()).not.toContain('dartford');
      expect(withStored.toLowerCase()).toContain('bexley');
    }
  });
});
