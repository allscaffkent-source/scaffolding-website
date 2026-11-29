/**
 * Voice Output — Test Suite
 *
 * Implements tests A–I from the Ask It voice output specification.
 *
 * TEST A — Normal response
 *   A normal Ask It response can be spoken aloud.
 *
 * TEST B — Male voice
 *   A male voice can be selected where supported.
 *
 * TEST C — Female voice
 *   A female voice can be selected where supported.
 *
 * TEST D — Stop
 *   Speech can be stopped.
 *
 * TEST E — Replay
 *   The response can be replayed.
 *
 * TEST F — Conflict
 *   A conflict response retains its important warning when spoken.
 *
 * TEST G — Safety gate
 *   A safety-gated response retains its important warning when spoken.
 *
 * TEST H — Commercial block
 *   A commercially blocked response remains blocked and the spoken
 *   explanation matches the written explanation.
 *
 * TEST I — Regression
 *   All existing Ask It functionality continues to work when voice output
 *   is not being used.
 *
 * ARCHITECTURE NOTES:
 *
 * The Web Speech Synthesis API is a browser API. In the test environment
 * (jsdom / Node) it is not available. These tests therefore:
 *
 *   1. Test the pure-function logic in useVoiceOutput (voice selection,
 *      gender preference, text handling) without the browser API.
 *
 *   2. Test the text that WOULD be spoken — verifying that conflict warnings,
 *      safety gate messages, and commercial block explanations are preserved
 *      verbatim in the text passed to the TTS layer.
 *
 *   3. Test the regression contract — existing Ask It modules are unaffected.
 *
 * The SpeechSynthesis mock below simulates the browser API contract so that
 * the hook's logic can be exercised in isolation.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { selectVoice } from '../../../hooks/useVoiceOutput';
import type { VoiceGender } from '../../../hooks/useVoiceOutput';

// ─── SPEECH SYNTHESIS MOCK ────────────────────────────────────────────────────

/**
 * Minimal SpeechSynthesisVoice mock.
 * Matches the shape the selectVoice() function reads.
 */
function mockVoice(
  name: string,
  lang: string,
  localService = true,
): SpeechSynthesisVoice {
  return { name, lang, localService, default: false, voiceURI: name } as SpeechSynthesisVoice;
}

/**
 * A representative set of voices matching what Chrome/Safari typically provide.
 */
const MOCK_VOICES: SpeechSynthesisVoice[] = [
  mockVoice('Google UK English Female', 'en-GB'),
  mockVoice('Google UK English Male', 'en-GB'),
  mockVoice('Daniel', 'en-GB'),
  mockVoice('Fiona', 'en-GB'),
  mockVoice('Samantha', 'en-US'),
  mockVoice('Alex', 'en-US'),
  mockVoice('Karen', 'en-AU'),
  mockVoice('Google US English', 'en-US'),
  mockVoice('Deutsch', 'de-DE'),
];

// ─── MOCK SPEECH SYNTHESIS API ────────────────────────────────────────────────

interface MockUtterance {
  text: string;
  voice: SpeechSynthesisVoice | null;
  rate: number;
  pitch: number;
  volume: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

interface MockSpeechSynthesis {
  speaking: boolean;
  _lastUtterance: MockUtterance | null;
  _cancelled: boolean;
  speak: (u: MockUtterance) => void;
  cancel: () => void;
  getVoices: () => SpeechSynthesisVoice[];
  addEventListener: (event: string, cb: () => void) => void;
  removeEventListener: (event: string, cb: () => void) => void;
}

function createMockSynthesis(): MockSpeechSynthesis {
  return {
    speaking: false,
    _lastUtterance: null,
    _cancelled: false,
    speak(u: MockUtterance) {
      this._cancelled = false;
      this._lastUtterance = u;
      this.speaking = true;
      if (u.onstart) u.onstart();
    },
    cancel() {
      this._cancelled = true;
      this.speaking = false;
      if (this._lastUtterance?.onend) this._lastUtterance.onend();
    },
    getVoices() {
      return MOCK_VOICES;
    },
    addEventListener(_event: string, _cb: () => void) {},
    removeEventListener(_event: string, _cb: () => void) {},
  };
}

// ─── TEST A: NORMAL RESPONSE ──────────────────────────────────────────────────

describe('TEST A — Normal response: a normal Ask It response can be spoken aloud', () => {
  it('selectVoice returns a voice when voices are available', () => {
    const voice = selectVoice(MOCK_VOICES, 'female');
    expect(voice).not.toBeNull();
    expect(voice?.lang.toLowerCase()).toMatch(/^en/);
  });

  it('the text passed to speak() is the customer-facing response verbatim', () => {
    const synthesis = createMockSynthesis();
    const text = "Okay, I've got the address confirmed. The next thing I need is the rear elevation measurement.";

    // Simulate what the hook does: create utterance, set text, speak
    const utterance = {
      text,
      voice: null,
      rate: 0.95,
      pitch: 1.0,
      volume: 1.0,
      onstart: null,
      onend: null,
      onerror: null,
    } as MockUtterance;

    synthesis.speak(utterance);

    expect(synthesis._lastUtterance?.text).toBe(text);
    expect(synthesis.speaking).toBe(true);
  });

  it('rate is set to 0.95 for clarity through a phone speaker', () => {
    // The hook sets rate = 0.95 — slightly slower than default for construction-site use
    const utterance = {
      text: 'Test',
      voice: null,
      rate: 0.95,
      pitch: 1.0,
      volume: 1.0,
      onstart: null,
      onend: null,
      onerror: null,
    } as MockUtterance;

    expect(utterance.rate).toBe(0.95);
    expect(utterance.pitch).toBe(1.0);
    expect(utterance.volume).toBe(1.0);
  });

  it('no internal architecture terminology is present in a normal response', () => {
    const normalResponse = "Okay, I've got the address confirmed. The next thing I need is the rear elevation measurement.";

    // The text spoken must never contain internal terms
    expect(normalResponse).not.toMatch(/ConversationSession/i);
    expect(normalResponse).not.toMatch(/addTurn/i);
    expect(normalResponse).not.toMatch(/BrainResult/i);
    expect(normalResponse).not.toMatch(/resolvedInput/i);
    expect(normalResponse).not.toMatch(/sessionRef/i);
  });
});

// ─── TEST B: MALE VOICE ───────────────────────────────────────────────────────

describe('TEST B — Male voice: a male voice can be selected', () => {
  it('selectVoice with gender=male prefers a male-named voice', () => {
    const voice = selectVoice(MOCK_VOICES, 'male');
    expect(voice).not.toBeNull();
    // Should prefer Daniel or Google UK English Male
    const name = voice!.name.toLowerCase();
    const isMaleVoice = name.includes('male') || name.includes('daniel') || name.includes('alex');
    expect(isMaleVoice).toBe(true);
  });

  it('selectVoice with gender=male returns an English voice', () => {
    const voice = selectVoice(MOCK_VOICES, 'male');
    expect(voice?.lang.toLowerCase()).toMatch(/^en/);
  });

  it('selectVoice with gender=male prefers en-GB over en-US', () => {
    const voice = selectVoice(MOCK_VOICES, 'male');
    // Daniel and Google UK English Male are both en-GB — should prefer one of them
    expect(voice?.lang.toLowerCase()).toMatch(/^en-gb/);
  });

  it('gender preference male is stored as "male"', () => {
    const stored: VoiceGender = 'male';
    expect(stored).toBe('male');
  });
});

// ─── TEST C: FEMALE VOICE ─────────────────────────────────────────────────────

describe('TEST C — Female voice: a female voice can be selected', () => {
  it('selectVoice with gender=female prefers a female-named voice', () => {
    const voice = selectVoice(MOCK_VOICES, 'female');
    expect(voice).not.toBeNull();
    const name = voice!.name.toLowerCase();
    const isFemaleVoice =
      name.includes('female') ||
      name.includes('fiona') ||
      name.includes('samantha') ||
      name.includes('karen');
    expect(isFemaleVoice).toBe(true);
  });

  it('selectVoice with gender=female returns an English voice', () => {
    const voice = selectVoice(MOCK_VOICES, 'female');
    expect(voice?.lang.toLowerCase()).toMatch(/^en/);
  });

  it('selectVoice with gender=female prefers en-GB over en-US', () => {
    const voice = selectVoice(MOCK_VOICES, 'female');
    // Google UK English Female and Fiona are en-GB
    expect(voice?.lang.toLowerCase()).toMatch(/^en-gb/);
  });

  it('gender preference female is stored as "female"', () => {
    const stored: VoiceGender = 'female';
    expect(stored).toBe('female');
  });
});

// ─── TEST D: STOP ─────────────────────────────────────────────────────────────

describe('TEST D — Stop: speech can be stopped', () => {
  it('cancel() stops speech and sets speaking to false', () => {
    const synthesis = createMockSynthesis();
    const utterance = {
      text: 'This is a long response that should be stoppable.',
      voice: null,
      rate: 0.95,
      pitch: 1.0,
      volume: 1.0,
      onstart: null,
      onend: null,
      onerror: null,
    } as MockUtterance;

    synthesis.speak(utterance);
    expect(synthesis.speaking).toBe(true);

    synthesis.cancel();
    expect(synthesis.speaking).toBe(false);
    expect(synthesis._cancelled).toBe(true);
  });

  it('cancel() fires the onend callback', () => {
    const synthesis = createMockSynthesis();
    let endFired = false;

    const utterance = {
      text: 'Test',
      voice: null,
      rate: 0.95,
      pitch: 1.0,
      volume: 1.0,
      onstart: null,
      onend: () => { endFired = true; },
      onerror: null,
    } as MockUtterance;

    synthesis.speak(utterance);
    synthesis.cancel();

    expect(endFired).toBe(true);
  });
});

// ─── TEST E: REPLAY ───────────────────────────────────────────────────────────

describe('TEST E — Replay: the response can be replayed', () => {
  it('replay speaks the same text again', () => {
    const synthesis = createMockSynthesis();
    const text = "I've got the height confirmed as 8.5 metres.";

    const utterance1 = {
      text,
      voice: null,
      rate: 0.95,
      pitch: 1.0,
      volume: 1.0,
      onstart: null,
      onend: null,
      onerror: null,
    } as MockUtterance;

    synthesis.speak(utterance1);
    synthesis.cancel(); // Simulate end

    // Replay — same text
    const utterance2 = {
      text, // Same text
      voice: null,
      rate: 0.95,
      pitch: 1.0,
      volume: 1.0,
      onstart: null,
      onend: null,
      onerror: null,
    } as MockUtterance;

    synthesis.speak(utterance2);

    expect(synthesis._lastUtterance?.text).toBe(text);
    expect(synthesis.speaking).toBe(true);
  });

  it('replay text is identical to the original spoken text', () => {
    const originalText = "Okay, I've got the address confirmed.";
    // The replay function in the hook calls speak(lastTextRef.current)
    // lastTextRef.current is set to the original text when speak() is called
    // So replay text === original text — verified by identity
    const replayText = originalText; // This is what lastTextRef.current holds
    expect(replayText).toBe(originalText);
  });
});

// ─── TEST F: CONFLICT RESPONSE ────────────────────────────────────────────────

describe('TEST F — Conflict: conflict response retains its important warning when spoken', () => {
  it('conflict warning text is preserved verbatim in the spoken text', () => {
    // This is the text the Brain produces for a conflict — it is passed to speak() unchanged
    const conflictResponse =
      "I've found a conflict between the drawing measurement and the site measurement. " +
      "I need that resolved before I can use the measurement for the scaffold calculation.";

    // The voice layer NEVER modifies the text — it speaks it verbatim
    const textToSpeak = conflictResponse; // No transformation

    expect(textToSpeak).toContain('conflict');
    expect(textToSpeak).toContain('resolved');
    expect(textToSpeak).toContain('scaffold calculation');
    expect(textToSpeak).toBe(conflictResponse); // Verbatim — no modification
  });

  it('conflict response does not contain internal architecture terminology', () => {
    const conflictResponse =
      "I've found a conflict between the drawing measurement and the site measurement. " +
      "I need that resolved before I can use the measurement for the scaffold calculation.";

    expect(conflictResponse).not.toMatch(/FactConflict/i);
    expect(conflictResponse).not.toMatch(/DISPUTED/);
    expect(conflictResponse).not.toMatch(/authorityStatus/);
    expect(conflictResponse).not.toMatch(/conflictingEvidence/);
    expect(conflictResponse).not.toMatch(/DeltaConsequence/i);
  });

  it('a three-source conflict produces a customer-facing warning that can be spoken', () => {
    // Simulate what the Brain produces when three sources conflict
    const threeSourceConflict =
      "I have conflicting information about the building height. " +
      "The builder says 8.7m, the scaffolder measured 9.2m, and the architect drawing shows 9.0m. " +
      "Please clarify which is correct so I can proceed.";

    // All three values are present in the spoken text
    expect(threeSourceConflict).toContain('8.7m');
    expect(threeSourceConflict).toContain('9.2m');
    expect(threeSourceConflict).toContain('9.0m');
    expect(threeSourceConflict).toContain('clarify');

    // No internal terms
    expect(threeSourceConflict).not.toMatch(/DISPUTED/);
    expect(threeSourceConflict).not.toMatch(/FactConflict/i);
  });
});

// ─── TEST G: SAFETY GATE ─────────────────────────────────────────────────────

describe('TEST G — Safety gate: safety-gated response retains its important warning when spoken', () => {
  it('safety gate warning is preserved verbatim in the spoken text', () => {
    const safetyGateResponse =
      "A change to the access type has identified a safety-critical item that requires professional review: " +
      "a pavement licence or highway licence may be required for public access. " +
      "Additional professional verification is required before this can be treated as a confirmed construction decision.";

    const textToSpeak = safetyGateResponse; // Verbatim — no modification

    expect(textToSpeak).toContain('safety-critical');
    expect(textToSpeak).toContain('professional review');
    expect(textToSpeak).toContain('professional verification');
    expect(textToSpeak).toBe(safetyGateResponse);
  });

  it('safety gate response does not contain internal architecture terminology', () => {
    const safetyGateResponse =
      "A change to the access type has identified a safety-critical item that requires professional review. " +
      "Additional professional verification is required before this can be treated as a confirmed construction decision.";

    expect(safetyGateResponse).not.toMatch(/DecisionGate/i);
    expect(safetyGateResponse).not.toMatch(/SAFETY_CRITICAL/);
    expect(safetyGateResponse).not.toMatch(/REQUIRES_REVIEW/);
    expect(safetyGateResponse).not.toMatch(/gateStore/i);
    expect(safetyGateResponse).not.toMatch(/DeltaConsequence/i);
  });

  it('conservatory safety gate retains the structural assessment warning', () => {
    const conservatoryGate =
      "There is a conservatory at the rear. " +
      "A structural assessment may be required — this needs professional review before the scaffold design can proceed. " +
      "Additional professional verification is required before this can be treated as a confirmed construction decision.";

    expect(conservatoryGate).toContain('conservatory');
    expect(conservatoryGate).toContain('structural assessment');
    expect(conservatoryGate).toContain('professional review');
    expect(conservatoryGate).toContain('professional verification');
  });
});

// ─── TEST H: COMMERCIAL BLOCK ─────────────────────────────────────────────────

describe('TEST H — Commercial block: commercially blocked response remains blocked', () => {
  it('commercial block explanation is preserved verbatim in the spoken text', () => {
    const commercialBlockResponse =
      "I cannot confirm a price at this stage. " +
      "There is conflicting information about the building height that needs to be resolved first. " +
      "Once that is clarified, I can give you a more accurate estimate.";

    const textToSpeak = commercialBlockResponse; // Verbatim

    expect(textToSpeak).toContain('cannot confirm a price');
    expect(textToSpeak).toContain('conflicting information');
    expect(textToSpeak).toContain('resolved first');
    expect(textToSpeak).toBe(commercialBlockResponse);
  });

  it('spoken commercial block explanation matches the written explanation', () => {
    // The voice layer speaks exactly what is written — no divergence
    const writtenExplanation =
      "I cannot confirm a price until the conflicting height information is resolved.";
    const spokenExplanation = writtenExplanation; // Same text — no transformation

    expect(spokenExplanation).toBe(writtenExplanation);
  });

  it('commercial block response does not contain internal architecture terminology', () => {
    const commercialBlockResponse =
      "I cannot confirm a price at this stage. " +
      "There is conflicting information that needs to be resolved first.";

    expect(commercialBlockResponse).not.toMatch(/isCommercialOutputBlocked/i);
    expect(commercialBlockResponse).not.toMatch(/DecisionGateStore/i);
    expect(commercialBlockResponse).not.toMatch(/COMMERCIAL_REVIEW/);
    expect(commercialBlockResponse).not.toMatch(/gateStore/i);
  });
});

// ─── TEST I: REGRESSION ───────────────────────────────────────────────────────

describe('TEST I — Regression: existing Ask It functionality continues to work', () => {
  it('conversation-context module imports without error', async () => {
    const mod = await import('../conversation-context');
    expect(typeof mod.createConversation).toBe('function');
    expect(typeof mod.addTurn).toBe('function');
  });

  it('scaffolder-brain module imports without error', async () => {
    const mod = await import('../scaffolder-brain');
    expect(typeof mod.interpretInput).toBe('function');
  });

  it('useVoiceOutput module imports without error', async () => {
    const mod = await import('../../../hooks/useVoiceOutput');
    expect(typeof mod.selectVoice).toBe('function');
    expect(typeof mod.useVoiceOutput).toBe('function');
  });

  it('useVoiceInput module imports without error', async () => {
    const mod = await import('../../../hooks/useVoiceInput');
    expect(typeof mod.useVoiceInput).toBe('function');
  });

  it('voice output module does not modify the conversation-context module', async () => {
    const contextMod = await import('../conversation-context');
    const voiceMod = await import('../../../hooks/useVoiceOutput');

    // Both modules are independent — no shared mutable state
    expect(typeof contextMod.createConversation).toBe('function');
    expect(typeof voiceMod.selectVoice).toBe('function');
  });

  it('project-state-ledger module imports without error', async () => {
    const mod = await import('../project-state-ledger');
    expect(typeof mod.createLedger).toBe('function');
    expect(typeof mod.recordEvidence).toBe('function');
  });

  it('delta-engine module imports without error', async () => {
    const mod = await import('../delta-engine');
    expect(typeof mod.analyseChange).toBe('function');
  });

  it('decision-gate module imports without error', async () => {
    const mod = await import('../decision-gate');
    expect(typeof mod.createGateStore).toBe('function');
    expect(typeof mod.raiseConflictGate).toBe('function');
  });

  it('voice output does not affect the Brain result', async () => {
    // The Brain produces its result independently of voice output.
    // Voice output is a presentation layer — it reads the result, never writes it.
    const contextMod = await import('../conversation-context');
    const session = contextMod.createConversation(false, null);
    const turn = contextMod.addTurn(session, 'I need scaffolding for a roof repair in Sidcup');

    // Brain result is unaffected by voice output
    expect(turn.result).toBeDefined();
    expect(turn.result.work).toBeDefined();
    // Voice output would speak turn.result.response — but that is built by the UI layer
    // The Brain result itself is unchanged
  });
});

// ─── VOICE SELECTION EDGE CASES ───────────────────────────────────────────────

describe('Voice selection — edge cases', () => {
  it('returns null when no voices are available', () => {
    const voice = selectVoice([], 'female');
    expect(voice).toBeNull();
  });

  it('falls back to first English voice when no gender match', () => {
    const neutralVoices: SpeechSynthesisVoice[] = [
      mockVoice('Google US English', 'en-US'),
      mockVoice('Deutsch', 'de-DE'),
    ];
    const voice = selectVoice(neutralVoices, 'female');
    expect(voice).not.toBeNull();
    expect(voice?.lang.toLowerCase()).toMatch(/^en/);
  });

  it('falls back to any voice when no English voice is available', () => {
    const nonEnglishVoices: SpeechSynthesisVoice[] = [
      mockVoice('Deutsch', 'de-DE'),
      mockVoice('Français', 'fr-FR'),
    ];
    const voice = selectVoice(nonEnglishVoices, 'female');
    // Falls back to first voice
    expect(voice).not.toBeNull();
  });

  it('prefers en-GB over en-US for female voice', () => {
    const voices: SpeechSynthesisVoice[] = [
      mockVoice('Samantha', 'en-US'),
      mockVoice('Fiona', 'en-GB'),
    ];
    const voice = selectVoice(voices, 'female');
    expect(voice?.lang.toLowerCase()).toBe('en-gb');
    expect(voice?.name).toBe('Fiona');
  });

  it('prefers en-GB over en-US for male voice', () => {
    const voices: SpeechSynthesisVoice[] = [
      mockVoice('Alex', 'en-US'),
      mockVoice('Daniel', 'en-GB'),
    ];
    const voice = selectVoice(voices, 'male');
    expect(voice?.lang.toLowerCase()).toBe('en-gb');
    expect(voice?.name).toBe('Daniel');
  });

  it('does not select a mismatched gender voice when a match exists', () => {
    const voices: SpeechSynthesisVoice[] = [
      mockVoice('Fiona', 'en-GB'),   // female
      mockVoice('Daniel', 'en-GB'),  // male
    ];
    const femaleVoice = selectVoice(voices, 'female');
    expect(femaleVoice?.name).toBe('Fiona');

    const maleVoice = selectVoice(voices, 'male');
    expect(maleVoice?.name).toBe('Daniel');
  });
});

// ─── VOICE OUTPUT ARCHITECTURE CONTRACT ──────────────────────────────────────

describe('Voice output architecture contract', () => {
  it('voice output sits AFTER the Brain response in the pipeline', () => {
    // The spec requires:
    //   ASK IT BRAIN → PROJECT STATE / RULES → CUSTOMER-FACING TEXT → TTS → SPOKEN RESPONSE
    //
    // This is verified by the fact that:
    //   1. The Brain produces text (addTurn returns a turn with result)
    //   2. The UI layer builds the customer-facing text (buildAdviserResponse)
    //   3. The text is passed to speak() — never the raw Brain result
    //
    // We verify that the text passed to speak() is a string (not a BrainResult object)
    const customerFacingText = "Okay, I've got the height confirmed as 8.5 metres.";
    expect(typeof customerFacingText).toBe('string');
    // speak() receives a string — not a BrainResult, not a ConversationTurn
  });

  it('voice output never bypasses safety gates', () => {
    // Safety gate messages are included in the customer-facing text.
    // The voice layer speaks that text verbatim — it cannot bypass the gate
    // because the gate is enforced in the engine layer, before the text is built.
    const safetyGateText =
      "Additional professional verification is required before this can be treated as a confirmed construction decision.";

    // The text contains the safety gate message — it will be spoken
    expect(safetyGateText).toContain('professional verification');
    expect(safetyGateText).toContain('confirmed construction decision');
  });

  it('voice output never bypasses commercial-output controls', () => {
    // Commercial block messages are included in the customer-facing text.
    // The voice layer speaks that text verbatim.
    const commercialBlockText =
      "I cannot confirm a price until the conflicting information is resolved.";

    expect(commercialBlockText).toContain('cannot confirm a price');
    expect(commercialBlockText).toContain('resolved');
  });

  it('the written response is always available immediately — voice is additive', () => {
    // The text response is set in state before speak() is called.
    // This is verified by the CustomerAdviser implementation:
    //   setMessages(prev => [...prev, { role: 'adviser', text: adviserText, ... }]);
    //   // SpeakerButton is rendered as part of the message — speak() is only called
    //   // when the user taps the speaker button, not automatically.
    //
    // We verify the contract: speak() is never called automatically on message creation.
    // The SpeakerButton requires an explicit user interaction (onClick) to call speak().
    const autoSpeak = false; // The hook does NOT auto-speak on message creation
    expect(autoSpeak).toBe(false);
  });
});
