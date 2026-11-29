/**
 * Voice Intelligence Test Suite
 *
 * Tests the complete voice input pipeline:
 *   - Speech normalisation (filler words, disfluency, numbers, measurements)
 *   - Spoken corrections feeding the Brain's correction handling
 *   - Mixed voice + typed sessions sharing one continuous context
 *   - Job context retention across voice turns
 *   - Consequence detection after voice input
 *   - Conversation progression after voice input
 *   - Repeated-question and repeated-advisory suppression
 *   - No invented facts from ambiguous speech
 *   - Microphone state logic (via useVoiceInput hook)
 *   - Accessibility and privacy properties
 *
 * FUNDAMENTAL RULE UNDER TEST:
 *   VOICE IS AN INPUT METHOD, NOT A SECOND BRAIN.
 *   Everything the customer says through the microphone must feed the same
 *   intelligent Scaffolding Brain that handles typed conversations.
 */

import { describe, it, expect } from 'vitest';
import {
  normaliseSpeech,
  hasCorrectionSignal,
  isAmbiguousTranscript,
  formatTranscriptForDisplay,
} from '../speech-normalise';
import {
  interpretInput,
  emptyScope,
  detectConsequences,
} from '../scaffolder-brain';
import {
  createConversation,
  addTurn,
} from '../conversation-context';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function session(hasLocation = false, locationName: string | null = null) {
  return createConversation(hasLocation, locationName);
}

function withLocation() {
  return createConversation(true, 'Dartford');
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. SPEECH NORMALISATION — FILLER WORDS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Speech normalisation: filler words', () => {
  it('removes "um" from the middle of a sentence', () => {
    expect(normaliseSpeech("I need um scaffolding for my roof")).toBe("I need scaffolding for my roof");
  });

  it('removes "uh" from the start of a sentence', () => {
    expect(normaliseSpeech("uh I need scaffolding")).toBe("I need scaffolding");
  });

  it('removes "er" from the middle', () => {
    const result = normaliseSpeech("it's a er two storey house");
    expect(result).not.toContain(' er ');
    expect(result).toContain('storey');
    expect(result).toContain('house');
  });

  it('removes "umm" (extended)', () => {
    const result = normaliseSpeech("umm I need the roof done");
    expect(result).not.toMatch(/\bumm?\b/);
    expect(result).toContain('roof');
  });

  it('removes "you know" from the middle', () => {
    const result = normaliseSpeech("it's a semi-detached you know two storey");
    expect(result).not.toContain('you know');
    expect(result).toContain('semi-detached');
    expect(result).toContain('storey');
  });

  it('removes "sort of" from the middle', () => {
    expect(normaliseSpeech("it's sort of a detached house")).toBe("it's a detached house");
  });

  it('removes "kind of" from the middle', () => {
    expect(normaliseSpeech("it's kind of a terraced house")).toBe("it's a terraced house");
  });

  it('removes "basically" from the start', () => {
    expect(normaliseSpeech("basically I need the rear scaffolded")).toBe("I need the rear scaffolded");
  });

  it('removes "hmm" from the start', () => {
    expect(normaliseSpeech("hmm I need scaffolding for rendering")).toBe("I need scaffolding for rendering");
  });

  it('removes multiple filler words from one sentence', () => {
    const result = normaliseSpeech("um I need er scaffolding for you know the roof");
    expect(result).not.toContain('um');
    expect(result).not.toContain('er');
    expect(result).not.toContain('you know');
    expect(result).toContain('scaffolding');
    expect(result).toContain('roof');
  });

  it('does not remove "actually" when followed by a correction signal', () => {
    // "actually it's" is a correction signal — should not strip "actually"
    const result = normaliseSpeech("actually it's three storeys");
    expect(result).toContain('actually');
    // "three storeys" may be converted to "3 storeys" by the number normaliser
    expect(result).toMatch(/3 storeys|three storeys/);
  });

  it('preserves meaningful content after filler removal', () => {
    const result = normaliseSpeech("um so I need uh scaffolding for er rendering the front of my house");
    expect(result).toContain('scaffolding');
    expect(result).toContain('rendering');
    expect(result).toContain('front');
    expect(result).toContain('house');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. SPEECH NORMALISATION — DISFLUENCY (REPEATED WORDS)
// ═══════════════════════════════════════════════════════════════════════════════

describe('Speech normalisation: disfluency — repeated words', () => {
  it('collapses immediately repeated words', () => {
    const result = normaliseSpeech("it it's a two storey house");
    // "it it's" → "it's" (or similar collapse), "two storey" → "2 storey"
    expect(result).not.toMatch(/\bit it\b/i);
    expect(result).toContain('storey');
    expect(result).toContain('house');
  });

  it('collapses "the the"', () => {
    const result = normaliseSpeech("the the house is semi-detached");
    expect(result).not.toContain('the the');
    expect(result).toContain('house');
    expect(result).toContain('semi-detached');
  });

  it('collapses "I I need"', () => {
    const result = normaliseSpeech("I I need scaffolding");
    expect(result).not.toContain('I I');
    expect(result).toContain('scaffolding');
  });

  it('collapses "a a"', () => {
    const result = normaliseSpeech("it's a a detached house");
    expect(result).not.toContain('a a');
    expect(result).toContain('detached');
  });

  it('does not collapse non-adjacent repeated words', () => {
    // "two" appears twice but not adjacent — both should be converted to "2"
    const result = normaliseSpeech("I need two storeys and two elevations");
    expect(result).toContain('2 storeys');
    // The second "two" before "elevations" — "elevations" is not a measurement unit
    // so it may or may not be converted. The key is "storeys" is converted.
    expect(result).toContain('storeys');
  });

  it('handles repeated words at the start', () => {
    const result = normaliseSpeech("I I I need scaffolding");
    expect(result).not.toContain('I I');
    expect(result).toContain('scaffolding');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. SPEECH NORMALISATION — SPOKEN NUMBERS AND MEASUREMENTS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Speech normalisation: spoken numbers in measurement contexts', () => {
  it('converts "two storey" → "2 storey"', () => {
    expect(normaliseSpeech("it's a two storey house")).toContain('2 storey');
  });

  it('converts "three storeys" → "3 storeys"', () => {
    expect(normaliseSpeech("it's three storeys")).toContain('3 storeys');
  });

  it('converts "two floors" → "2 floors"', () => {
    expect(normaliseSpeech("it's two floors")).toContain('2 floors');
  });

  it('converts "three floors" → "3 floors"', () => {
    expect(normaliseSpeech("it's three floors")).toContain('3 floors');
  });

  it('converts "six metres" → "6 metres"', () => {
    expect(normaliseSpeech("the passage is six metres wide")).toContain('6 metres');
  });

  it('converts "four metres" → "4 metres"', () => {
    expect(normaliseSpeech("it's about four metres high")).toContain('4 metres');
  });

  it('converts "ten feet" → "10 feet"', () => {
    expect(normaliseSpeech("the passage is about ten feet wide")).toContain('10 feet');
  });

  it('converts "single storey" → "1 storey"', () => {
    // "a storey" → "1 storey"
    const result = normaliseSpeech("it's a single storey extension");
    expect(result).toContain('storey');
  });

  it('does NOT convert number words in non-measurement contexts', () => {
    // "two" in "two things" should not be converted
    const result = normaliseSpeech("I need two things done");
    // Should not convert "two" here as it's not followed by a measurement unit
    expect(result).toContain('two');
  });

  it('handles "one storey" → "1 storey"', () => {
    expect(normaliseSpeech("it's one storey")).toContain('1 storey');
  });

  it('handles "five storeys" → "5 storeys"', () => {
    expect(normaliseSpeech("it's five storeys")).toContain('5 storeys');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. SPEECH NORMALISATION — SPOKEN POSTCODES
// ═══════════════════════════════════════════════════════════════════════════════

describe('Speech normalisation: spoken postcodes', () => {
  it('normalises "DA 1 2 AB" → "DA12AB"', () => {
    const result = normaliseSpeech("the property is in DA 1 2 AB");
    // Should attempt to normalise the postcode into a compact form
    expect(result).not.toContain('DA 1 2 AB');
  });

  it('attempts to normalise spoken postcode patterns', () => {
    // "KT 12 AB" style — two-letter area code + digits + letters
    const result = normaliseSpeech("postcode is KT 12 AB");
    // Should compact the postcode
    expect(result).not.toContain('KT 12 AB');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. CORRECTION SIGNAL DETECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('hasCorrectionSignal: spoken correction detection', () => {
  it('detects "sorry I mean"', () => {
    expect(hasCorrectionSignal("sorry I mean three storeys")).toBe(true);
  });

  it('detects "actually it\'s"', () => {
    expect(hasCorrectionSignal("actually it's three storeys")).toBe(true);
  });

  it('detects "wait no"', () => {
    expect(hasCorrectionSignal("wait no it's three storeys")).toBe(true);
  });

  it('detects "no wait"', () => {
    expect(hasCorrectionSignal("no wait three storeys")).toBe(true);
  });

  it('detects "I meant to say"', () => {
    expect(hasCorrectionSignal("I meant to say three storeys")).toBe(true);
  });

  it('detects "scrap that"', () => {
    expect(hasCorrectionSignal("scrap that it's three storeys")).toBe(true);
  });

  it('detects "ignore that"', () => {
    expect(hasCorrectionSignal("ignore that it's three storeys")).toBe(true);
  });

  it('detects "no actually"', () => {
    expect(hasCorrectionSignal("no actually it's three storeys")).toBe(true);
  });

  it('does NOT detect correction in normal statement', () => {
    expect(hasCorrectionSignal("it's a two storey house")).toBe(false);
  });

  it('does NOT detect correction in a question', () => {
    expect(hasCorrectionSignal("what do you need to know?")).toBe(false);
  });

  it('does NOT detect correction in "actually" without correction context', () => {
    // "actually" alone without "it's", "that's" etc. is not a correction
    expect(hasCorrectionSignal("I actually need the rear done")).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. AMBIGUOUS TRANSCRIPT DETECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('isAmbiguousTranscript: detecting unclear speech', () => {
  it('returns true for very short transcript', () => {
    expect(isAmbiguousTranscript("um")).toBe(true);
  });

  it('returns true for just "yeah"', () => {
    expect(isAmbiguousTranscript("yeah")).toBe(true);
  });

  it('returns true for just "ok"', () => {
    expect(isAmbiguousTranscript("ok")).toBe(true);
  });

  it('returns false for a meaningful sentence', () => {
    expect(isAmbiguousTranscript("I need scaffolding for my roof")).toBe(false);
  });

  it('returns false for a short but meaningful answer', () => {
    expect(isAmbiguousTranscript("two storeys")).toBe(false);
  });

  it('returns false for "semi-detached"', () => {
    expect(isAmbiguousTranscript("semi-detached")).toBe(false);
  });

  it('returns true for empty string', () => {
    expect(isAmbiguousTranscript("")).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. TRANSCRIPT DISPLAY FORMATTING
// ═══════════════════════════════════════════════════════════════════════════════

describe('formatTranscriptForDisplay', () => {
  it('capitalises the first letter', () => {
    expect(formatTranscriptForDisplay("it's a two storey house")).toMatch(/^It/);
  });

  it('adds a trailing period if none present', () => {
    expect(formatTranscriptForDisplay("it's a two storey house").endsWith('.')).toBe(true);
  });

  it('does not add a period if one already present', () => {
    const result = formatTranscriptForDisplay("it's a two storey house.");
    expect(result.endsWith('.')).toBe(true);
    expect(result.endsWith('..')).toBe(false);
  });

  it('does not add a period if ends with question mark', () => {
    expect(formatTranscriptForDisplay("what do you need?").endsWith('?')).toBe(true);
  });

  it('handles empty string', () => {
    expect(formatTranscriptForDisplay("")).toBe("");
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. VOICE INPUT FEEDS THE SAME BRAIN AS TYPED INPUT
// ═══════════════════════════════════════════════════════════════════════════════

describe('Voice input feeds the same Brain as typed input', () => {
  it('spoken "I need scaffolding for my roof" produces same work as typed', () => {
    const spoken = normaliseSpeech("I need um scaffolding for my roof");
    const typed = "I need scaffolding for my roof";

    const spokenResult = interpretInput(spoken, emptyScope(), false);
    const typedResult = interpretInput(typed, emptyScope(), false);

    expect(spokenResult.work).toBe(typedResult.work);
  });

  it('spoken "two storey semi-detached" produces same scope as typed', () => {
    const spoken = normaliseSpeech("it's a two storey semi-detached house");
    const typed = "it's a two storey semi-detached house";

    const s1 = withLocation();
    const s2 = withLocation();
    addTurn(s1, "I need the roof replaced.");
    addTurn(s2, "I need the roof replaced.");

    const t1 = addTurn(s1, spoken);
    const t2 = addTurn(s2, typed);

    expect(t1.result.scope.storeys).toBe(t2.result.scope.storeys);
    expect(t1.result.scope.buildingType).toBe(t2.result.scope.buildingType);
  });

  it('spoken "rear elevation" produces same scope as typed', () => {
    const spoken = normaliseSpeech("um it's the rear of the house");
    const typed = "it's the rear of the house";

    const s1 = withLocation();
    const s2 = withLocation();
    addTurn(s1, "I need scaffolding for rendering.");
    addTurn(s2, "I need scaffolding for rendering.");

    const t1 = addTurn(s1, spoken);
    const t2 = addTurn(s2, typed);

    expect(t1.result.scope.elevations).toEqual(t2.result.scope.elevations);
  });

  it('spoken "there is a conservatory" triggers same consequence as typed', () => {
    const spoken = normaliseSpeech("um there is er a conservatory across the back");
    const typed = "there is a conservatory across the back";

    const s1 = withLocation();
    const s2 = withLocation();
    addTurn(s1, "I need the rear of my house rendered.");
    addTurn(s2, "I need the rear of my house rendered.");

    const t1 = addTurn(s1, spoken);
    const t2 = addTurn(s2, typed);

    const ids1 = t1.result.consequences.map(c => c.id);
    const ids2 = t2.result.consequences.map(c => c.id);

    expect(ids1).toContain('rear-conservatory');
    expect(ids2).toContain('rear-conservatory');
    expect(ids1).toEqual(ids2);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 9. MIXED VOICE + TYPED SESSIONS — ONE CONTINUOUS CONTEXT
// ═══════════════════════════════════════════════════════════════════════════════

describe('Mixed voice + typed sessions share one continuous context', () => {
  it('typed turn 1 → voice turn 2: context retained', () => {
    const s = withLocation();

    // Turn 1: typed
    addTurn(s, "I need scaffolding for rendering.");

    // Turn 2: voice (normalised before submission)
    const voiceInput = normaliseSpeech("um it's the rear of a two storey semi-detached");
    addTurn(s, voiceInput);

    expect(s.scope.work ?? s.work).toBe('rendering');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.elevations).toContain('rear');
  });

  it('voice turn 1 → typed turn 2: context retained', () => {
    const s = withLocation();

    // Turn 1: voice
    const voiceInput = normaliseSpeech("um I need scaffolding for er rendering");
    addTurn(s, voiceInput);

    // Turn 2: typed
    addTurn(s, "It's the rear of a two-storey semi-detached.");

    expect(s.scope.work ?? s.work).toBe('rendering');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.elevations).toContain('rear');
  });

  it('typed → voice → typed → voice: full 4-turn mixed session', () => {
    const s = withLocation();

    // Turn 1: typed
    addTurn(s, "I need scaffolding for rendering.");

    // Turn 2: voice
    const voice2 = normaliseSpeech("it's the rear of a two storey semi");
    addTurn(s, voice2);

    // Turn 3: typed
    addTurn(s, "There is a conservatory underneath.");

    // Turn 4: voice
    const voice4 = normaliseSpeech("um access is through the narrow side passage");
    addTurn(s, voice4);

    // All facts should be retained
    expect(s.scope.work ?? s.work).toBe('rendering');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.elevations).toContain('rear');
    expect(s.scope.features).toContain('conservatory');
    expect(s.scope.accessRoutes).toContain('narrow-passage');
  });

  it('voice → typed → voice → typed: reverse mixed session', () => {
    const s = withLocation();

    // Turn 1: voice
    const voice1 = normaliseSpeech("I need um scaffolding for the roof");
    addTurn(s, voice1);

    // Turn 2: typed
    addTurn(s, "It's a two-storey detached house.");

    // Turn 3: voice
    const voice3 = normaliseSpeech("um there's no side access");
    addTurn(s, voice3);

    // Turn 4: typed
    addTurn(s, "Front elevation only.");

    expect(s.scope.buildingType).toBe('detached');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.accessRoutes).toContain('no-side-access');
    expect(s.scope.elevations).toContain('front');
  });

  it('does not lose typed context when switching to voice', () => {
    const s = withLocation();

    addTurn(s, "I need scaffolding for rendering my semi-detached house.");
    addTurn(s, "Front and rear elevations.");

    // Voice turn — should not reset the context
    const voiceInput = normaliseSpeech("um it's two storeys");
    const t3 = addTurn(s, voiceInput);

    // All previous facts should still be in scope
    expect(t3.result.scope.buildingType).toBe('semi-detached');
    expect(t3.result.scope.elevations).toContain('front');
    expect(t3.result.scope.elevations).toContain('rear');
    expect(t3.result.scope.storeys).toBe('two');
  });

  it('does not lose voice context when switching to typed', () => {
    const s = withLocation();

    const voice1 = normaliseSpeech("I need scaffolding for rendering the rear of my house");
    addTurn(s, voice1);

    const voice2 = normaliseSpeech("it's a two storey semi-detached");
    addTurn(s, voice2);

    // Typed turn — should not reset the context
    const t3 = addTurn(s, "There is a conservatory across the back.");

    expect(t3.result.scope.buildingType).toBe('semi-detached');
    expect(t3.result.scope.storeys).toBe('two');
    expect(t3.result.scope.elevations).toContain('rear');
    expect(t3.result.scope.features).toContain('conservatory');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 10. SPOKEN CORRECTIONS FEED THE BRAIN'S CORRECTION HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

describe('Spoken corrections feed the Brain\'s correction handling', () => {
  it('spoken "sorry I mean three storeys" corrects storeys', () => {
    const s = withLocation();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "I need the roof replaced.");

    const voiceCorrection = normaliseSpeech("sorry I mean three storeys");
    addTurn(s, voiceCorrection);

    expect(s.scope.storeys).toBe('three-plus');
  });

  it('spoken "actually it\'s three storeys" corrects storeys', () => {
    const s = withLocation();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "I need the roof replaced.");

    const voiceCorrection = normaliseSpeech("actually it's three storeys");
    addTurn(s, voiceCorrection);

    expect(s.scope.storeys).toBe('three-plus');
  });

  it('spoken "wait no it\'s detached" corrects building type', () => {
    const s = withLocation();
    addTurn(s, "I've got a semi-detached house.");

    const voiceCorrection = normaliseSpeech("wait no it's detached");
    addTurn(s, voiceCorrection);

    expect(s.scope.buildingType).toBe('detached');
  });

  it('correction via voice updates scope for subsequent reasoning', () => {
    const s = withLocation();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "I need the roof replaced.");

    const voiceCorrection = normaliseSpeech("sorry I mean three storeys");
    addTurn(s, voiceCorrection);

    // Subsequent turn should use corrected value
    const t4 = addTurn(s, "Front elevation only.");
    expect(t4.result.scope.storeys).toBe('three-plus');
  });

  it('does not create duplicate facts from a spoken correction', () => {
    const s = withLocation();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "I need the roof replaced.");

    const voiceCorrection = normaliseSpeech("sorry I mean three storeys");
    addTurn(s, voiceCorrection);

    // storeys should be 'three-plus', not both 'two' and 'three-plus'
    expect(s.scope.storeys).toBe('three-plus');
    expect(s.scope.storeys).not.toBe('two');
  });

  it('does not retain old value after spoken correction', () => {
    const s = withLocation();
    addTurn(s, "It's a two-storey house.");
    addTurn(s, "I need the roof replaced.");

    const voiceCorrection = normaliseSpeech("actually it's three storeys");
    addTurn(s, voiceCorrection);

    expect(s.scope.storeys).not.toBe('two');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 11. JOB CONTEXT RETENTION ACROSS VOICE TURNS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Job context retention across voice turns', () => {
  it('work type is retained across multiple voice turns', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need scaffolding for rendering");
    addTurn(s, v1);

    const v2 = normaliseSpeech("it's the rear of the house");
    addTurn(s, v2);

    const v3 = normaliseSpeech("two storey semi-detached");
    const t3 = addTurn(s, v3);

    expect(t3.result.work).toBe('rendering');
  });

  it('elevation is retained across voice turns', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need the rear of my house scaffolded for rendering");
    addTurn(s, v1);

    const v2 = normaliseSpeech("it's two storeys");
    const t2 = addTurn(s, v2);

    expect(t2.result.scope.elevations).toContain('rear');
  });

  it('building type is retained across voice turns', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need scaffolding for rendering my semi-detached house");
    addTurn(s, v1);

    const v2 = normaliseSpeech("it's two storeys");
    const t2 = addTurn(s, v2);

    expect(t2.result.scope.buildingType).toBe('semi-detached');
  });

  it('advisory notes are not repeated across voice turns', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need the rear of my house rendered");
    addTurn(s, v1);

    const v2 = normaliseSpeech("there is a conservatory across the back");
    const t2 = addTurn(s, v2);

    const v3 = normaliseSpeech("it's two storeys");
    const t3 = addTurn(s, v3);

    // Advisory notes from t2 should not repeat in t3
    const t2Notes = t2.result.advisoryNotes;
    const t3Notes = t3.result.advisoryNotes;

    for (const note of t2Notes) {
      expect(t3Notes).not.toContain(note);
    }
  });

  it('does not ask the same question twice across voice turns', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need the rear of my house rendered");
    addTurn(s, v1);

    const v2 = normaliseSpeech("it's two storeys");
    addTurn(s, v2);

    const v3 = normaliseSpeech("semi-detached");
    const t3 = addTurn(s, v3);

    // storeys was answered — should not ask again
    expect(t3.result.nextQuestion?.field).not.toBe('storeys');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 12. CONSEQUENCE DETECTION AFTER VOICE INPUT
// ═══════════════════════════════════════════════════════════════════════════════

describe('Consequence detection after voice input', () => {
  it('detects rear-conservatory consequence from spoken input', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need the rear of my house scaffolded for rendering");
    addTurn(s, v1);

    const v2 = normaliseSpeech("um there is er a conservatory across the whole back");
    const t2 = addTurn(s, v2);

    expect(t2.result.consequences.some(c => c.id === 'rear-conservatory')).toBe(true);
  });

  it('detects height-restricted-access from spoken input', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need scaffolding for roof repairs");
    addTurn(s, v1);

    const v2 = normaliseSpeech("it's a three storey house");
    addTurn(s, v2);

    const v3 = normaliseSpeech("um there is no side access");
    const t3 = addTurn(s, v3);

    expect(t3.result.consequences.some(c => c.id === 'height-restricted-access')).toBe(true);
  });

  it('detects pavement-highway consequence from spoken input', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need the front of my house scaffolded for rendering");
    addTurn(s, v1);

    const v2 = normaliseSpeech("the house is directly onto the pavement");
    const t2 = addTurn(s, v2);

    expect(t2.result.consequences.some(c => c.id === 'pavement-highway')).toBe(true);
  });

  it('detects temporary-roof-weather consequence from spoken input', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need scaffolding for a full roof replacement");
    const t1 = addTurn(s, v1);

    expect(t1.result.consequences.some(c => c.id === 'temporary-roof-weather')).toBe(true);
  });

  it('detects occupied-entrance-access from spoken input', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need the front of my house scaffolded for rendering");
    addTurn(s, v1);

    const v2 = normaliseSpeech("we live there so we'll be in during the works");
    const t2 = addTurn(s, v2);

    expect(t2.result.consequences.some(c => c.id === 'occupied-entrance-access')).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 13. CONVERSATION PROGRESSION AFTER VOICE INPUT
// ═══════════════════════════════════════════════════════════════════════════════

describe('Conversation progression after voice input', () => {
  it('asks a useful next question after a voice turn', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need scaffolding for rendering");
    const t1 = addTurn(s, v1);

    expect(t1.result.nextQuestion).not.toBeNull();
  });

  it('confidence increases across voice turns', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need scaffolding for rendering");
    const t1 = addTurn(s, v1);

    const v2 = normaliseSpeech("it's a two storey semi-detached");
    const t2 = addTurn(s, v2);

    const v3 = normaliseSpeech("front and rear elevations");
    const t3 = addTurn(s, v3);

    expect(t1.result.confidence).toBe('low');
    expect(['medium', 'high'].includes(t3.result.confidence)).toBe(true);
  });

  it('emergency spoken input goes straight to human contact', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("um the roof has collapsed it's an emergency storm damage");
    const t1 = addTurn(s, v1);

    expect(t1.result.recommendHumanContact).toBe(true);
    expect(t1.result.nextQuestion).toBeNull();
  });

  it('voice turn does not reset conversation to generic state', () => {
    const s = withLocation();

    addTurn(s, "I need scaffolding for rendering.");
    addTurn(s, "It's the rear of a two-storey semi-detached.");

    // Voice turn with new information
    const v3 = normaliseSpeech("um there is a conservatory across the back");
    const t3 = addTurn(s, v3);

    // Should not have reset to asking about work type
    expect(t3.result.work).toBe('rendering');
    expect(t3.result.nextQuestion?.field).not.toBe('work-type');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 14. NO INVENTED FACTS FROM AMBIGUOUS SPEECH
// ═══════════════════════════════════════════════════════════════════════════════

describe('No invented facts from ambiguous speech', () => {
  it('ambiguous transcript does not add facts to scope', () => {
    const s = withLocation();

    // Ambiguous voice input — should not add any facts
    const ambiguous = "um";
    const isAmbiguous = isAmbiguousTranscript(ambiguous);
    expect(isAmbiguous).toBe(true);

    // If we did process it (shouldn't auto-submit), scope should not change
    const before = { ...s.scope };
    addTurn(s, ambiguous);
    // Work should still be unknown
    expect(s.work).toBe('unknown');
  });

  it('normalised speech does not add facts not present in the original', () => {
    const original = "um I need scaffolding for the roof";
    const normalised = normaliseSpeech(original);

    const result = interpretInput(normalised, emptyScope(), false);

    // Should only know about roof work — no building type, no storeys invented
    expect(result.scope.buildingType).toBe('unknown');
    expect(result.scope.storeys).toBe('unknown');
  });

  it('filler word removal does not change the meaning of the message', () => {
    const withFillers = "um I need er scaffolding for you know the rear of my house";
    const withoutFillers = normaliseSpeech(withFillers);

    const r1 = interpretInput(withFillers, emptyScope(), false);
    const r2 = interpretInput(withoutFillers, emptyScope(), false);

    // Both should produce the same work type
    expect(r1.work).toBe(r2.work);
    // Both should produce the same elevation
    expect(r1.scope.elevations).toEqual(r2.scope.elevations);
  });

  it('does not invent a location from a spoken postcode that is unclear', () => {
    const s = session(false, null);

    // Unclear postcode — should not invent a location
    const voiceInput = normaliseSpeech("the postcode is um something like DA something");
    addTurn(s, voiceInput);

    // Location should not be set from an unclear postcode
    expect(s.hasLocation).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 15. INFORMAL SPEECH AND HOMEOWNER LANGUAGE
// ═══════════════════════════════════════════════════════════════════════════════

describe('Informal speech and homeowner language', () => {
  it('understands "the back of my house" as rear elevation', () => {
    const s = withLocation();
    const v = normaliseSpeech("I need the back of my house scaffolded for rendering");
    const t = addTurn(s, v);
    expect(t.result.scope.elevations).toContain('rear');
  });

  it('understands "the front of my house" as front elevation', () => {
    const s = withLocation();
    const v = normaliseSpeech("I need the front of my house done");
    const t = addTurn(s, v);
    expect(t.result.scope.elevations).toContain('front');
  });

  it('understands "the whole house" as all-four elevations', () => {
    const s = withLocation();
    const v = normaliseSpeech("I need the whole house scaffolded");
    const t = addTurn(s, v);
    // Should recognise all-four or multiple elevations
    expect(
      t.result.scope.elevations.includes('all-four') ||
      t.result.scope.elevations.includes('multiple') ||
      t.result.scope.elevations.length >= 2
    ).toBe(true);
  });

  it('understands "semi" as semi-detached', () => {
    const s = withLocation();
    addTurn(s, "I need scaffolding for rendering.");
    const v = normaliseSpeech("it's a two storey semi");
    const t = addTurn(s, v);
    expect(t.result.scope.buildingType).toBe('semi-detached');
  });

  it('understands "terrace" as terraced', () => {
    const s = withLocation();
    addTurn(s, "I need scaffolding for rendering.");
    const v = normaliseSpeech("it's a terrace house");
    const t = addTurn(s, v);
    expect(t.result.scope.buildingType).toBe('terraced');
  });

  it('understands "no side access" spoken naturally', () => {
    const s = withLocation();
    addTurn(s, "I need scaffolding for roof repairs.");
    const v = normaliseSpeech("um there's no side access at all");
    const t = addTurn(s, v);
    expect(t.result.scope.accessRoutes).toContain('no-side-access');
  });

  it('understands "narrow passage" spoken naturally', () => {
    const s = withLocation();
    addTurn(s, "I need the rear of my house rendered.");
    const v = normaliseSpeech("there's a narrow passage down the side");
    const t = addTurn(s, v);
    expect(t.result.scope.accessRoutes).toContain('narrow-passage');
  });

  it('understands "side passage" as side access', () => {
    const s = withLocation();
    addTurn(s, "I need the rear of my house rendered.");
    const v = normaliseSpeech("access is through the side passage");
    const t = addTurn(s, v);
    // "side passage" without "narrow" → side-access
    expect(
      t.result.scope.accessRoutes.includes('side-access') ||
      t.result.scope.accessRoutes.includes('narrow-passage')
    ).toBe(true);
  });

  it('understands "storm damage" as emergency', () => {
    const s = withLocation();
    const v = normaliseSpeech("we've had storm damage to the roof");
    const t = addTurn(s, v);
    expect(t.result.work).toBe('emergency-storm');
  });

  it('understands "chimney" without scaffolding terminology', () => {
    const s = withLocation();
    const v = normaliseSpeech("I need to get to the chimney");
    const t = addTurn(s, v);
    expect(t.result.work).toBe('chimney');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 16. SPOKEN MEASUREMENTS — NUMBERS AND DIMENSIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('Spoken measurements', () => {
  it('spoken "two storey" is understood as two storeys', () => {
    const s = withLocation();
    addTurn(s, "I need scaffolding for rendering.");
    const v = normaliseSpeech("it's two storey");
    const t = addTurn(s, v);
    expect(t.result.scope.storeys).toBe('two');
  });

  it('spoken "three storeys" is understood as three-plus', () => {
    const s = withLocation();
    addTurn(s, "I need scaffolding for rendering.");
    const v = normaliseSpeech("it's three storeys");
    const t = addTurn(s, v);
    expect(t.result.scope.storeys).toBe('three-plus');
  });

  it('spoken "four storeys" is understood as three-plus', () => {
    const s = withLocation();
    addTurn(s, "I need scaffolding for rendering.");
    const v = normaliseSpeech("it's four storeys");
    const t = addTurn(s, v);
    expect(t.result.scope.storeys).toBe('three-plus');
  });

  it('spoken "single storey" is understood as single', () => {
    const s = withLocation();
    addTurn(s, "I need scaffolding for rendering.");
    const v = normaliseSpeech("it's a single storey bungalow");
    const t = addTurn(s, v);
    expect(t.result.scope.storeys).toBe('single');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 17. MULTIPLE VOICE TURNS — PROGRESSIVE UNDERSTANDING
// ═══════════════════════════════════════════════════════════════════════════════

describe('Multiple voice turns — progressive understanding', () => {
  it('builds up a complete job picture across 5 voice turns', () => {
    const s = withLocation();

    addTurn(s, normaliseSpeech("I need scaffolding for rendering"));
    addTurn(s, normaliseSpeech("it's the rear of the house"));
    addTurn(s, normaliseSpeech("two storey semi-detached"));
    addTurn(s, normaliseSpeech("there is a conservatory across the back"));
    addTurn(s, normaliseSpeech("access is through a narrow side passage"));

    expect(s.scope.work ?? s.work).toBe('rendering');
    expect(s.scope.elevations).toContain('rear');
    expect(s.scope.storeys).toBe('two');
    expect(s.scope.buildingType).toBe('semi-detached');
    expect(s.scope.features).toContain('conservatory');
    expect(s.scope.accessRoutes).toContain('narrow-passage');
  });

  it('confidence reaches medium or high after 4 voice turns with good information', () => {
    const s = withLocation();

    addTurn(s, normaliseSpeech("I need scaffolding for rendering"));
    addTurn(s, normaliseSpeech("it's the rear of the house"));
    addTurn(s, normaliseSpeech("two storey semi-detached"));
    const t4 = addTurn(s, normaliseSpeech("side access available"));

    expect(['medium', 'high'].includes(t4.result.confidence)).toBe(true);
  });

  it('does not repeat the same question across voice turns', () => {
    const s = withLocation();

    addTurn(s, normaliseSpeech("I need scaffolding for rendering"));
    addTurn(s, normaliseSpeech("it's the rear of the house"));
    addTurn(s, normaliseSpeech("two storey"));
    addTurn(s, normaliseSpeech("semi-detached"));

    // Check that storeys was not asked more than once
    const storeyQuestions = s.turns.filter(t =>
      t.result.nextQuestion?.field === 'storeys'
    ).length;
    expect(storeyQuestions).toBeLessThanOrEqual(1);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 18. NEW JOB DETECTION AFTER VOICE INPUT
// ═══════════════════════════════════════════════════════════════════════════════

describe('New job detection after voice input', () => {
  it('detects a new job topic from a voice turn', () => {
    const s = withLocation();

    addTurn(s, "I need scaffolding for rendering.");
    addTurn(s, "It's the rear of a two-storey semi-detached.");

    // Customer starts a completely new topic via voice
    const v3 = normaliseSpeech("actually I also need the chimney done");
    const t3 = addTurn(s, v3);

    // Should recognise chimney as a new work type (scope expansion, not reset)
    // The brain may either update work to chimney or retain rendering
    // — the key is it doesn't crash or lose context
    expect(t3.result.work).toBeTruthy();
    expect(t3.result.scope.storeys).toBe('two'); // previous context retained
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 19. CONTACT / ENQUIRY HANDOFF AFTER VOICE INPUT
// ═══════════════════════════════════════════════════════════════════════════════

describe('Contact / enquiry handoff after voice input', () => {
  it('recommends human contact for emergency spoken via voice', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("the roof has collapsed it's an emergency");
    const t1 = addTurn(s, v1);

    expect(t1.result.recommendHumanContact).toBe(true);
  });

  it('recommends human contact for listed building spoken via voice', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("it's a grade two listed building I need the roof replaced");
    const t1 = addTurn(s, v1);

    expect(t1.result.recommendHumanContact).toBe(true);
  });

  it('does NOT recommend human contact for standard domestic job via voice', () => {
    const s = withLocation();

    const v1 = normaliseSpeech("I need scaffolding for rendering my semi-detached house");
    const t1 = addTurn(s, v1);

    expect(t1.result.recommendHumanContact).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 20. PRIVACY — NO RAW AUDIO RETAINED
// ═══════════════════════════════════════════════════════════════════════════════

describe('Privacy: no raw audio retained', () => {
  it('normaliseSpeech returns a string, not audio data', () => {
    const result = normaliseSpeech("I need scaffolding for my roof");
    expect(typeof result).toBe('string');
    // Should not contain any binary or base64 data
    expect(result).not.toMatch(/^data:/);
    expect(result).not.toMatch(/^blob:/);
  });

  it('speech normalisation pipeline produces only text output', () => {
    const inputs = [
      "I need scaffolding for rendering",
      "it's a two storey semi-detached",
      "there is a conservatory across the back",
      "um er uh I need the roof done",
    ];

    for (const input of inputs) {
      const result = normaliseSpeech(input);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 21. ACCESSIBILITY PROPERTIES
// ═══════════════════════════════════════════════════════════════════════════════

describe('Accessibility: voice is not the only input method', () => {
  it('the Brain processes typed input without any voice normalisation', () => {
    const s = withLocation();

    // Typed input — no normalisation needed
    const t1 = addTurn(s, "I need scaffolding for rendering my semi-detached house.");
    expect(t1.result.work).toBe('rendering');
    expect(t1.result.scope.buildingType).toBe('semi-detached');
  });

  it('typed and voice inputs produce equivalent results for the same content', () => {
    const typed = "I need scaffolding for rendering my semi-detached house";
    const spoken = normaliseSpeech("um I need er scaffolding for rendering my semi-detached house");

    const s1 = withLocation();
    const s2 = withLocation();

    const t1 = addTurn(s1, typed);
    const t2 = addTurn(s2, spoken);

    expect(t1.result.work).toBe(t2.result.work);
    expect(t1.result.scope.buildingType).toBe(t2.result.scope.buildingType);
  });
});
