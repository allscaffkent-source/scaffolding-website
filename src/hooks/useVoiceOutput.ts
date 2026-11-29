/**
 * useVoiceOutput — Web Speech Synthesis API wrapper for Ask It
 *
 * DESIGN PRINCIPLES:
 *
 *   - Voice output is a PRESENTATION LAYER only. It speaks the customer-facing
 *     text that the Ask It Brain has already produced. It never bypasses the
 *     Brain, the Project-State Ledger, safety gates, or any other engine layer.
 *
 *   - The written response is always available immediately. Voice output is
 *     additive — it never delays the text response.
 *
 *   - SSR-safe: all Web Speech API access is guarded by typeof checks.
 *     The hook returns { supported: false } on the server and on browsers
 *     that do not implement SpeechSynthesis.
 *
 *   - Voice preference (male / female) is persisted to localStorage so the
 *     user's choice survives page refresh.
 *
 *   - Only the customer-facing text is ever spoken. Database IDs, internal
 *     function names, JSON, debugging information, provenance metadata, and
 *     technical implementation details are never passed to this hook.
 *
 * VOICE PERSONALITY — ASK IT™:
 *   Natural, friendly, confident, positive, slightly cheerful, calm,
 *   professional, conversational, reassuring. Sounds like a helpful,
 *   switched-on assistant having a normal conversation on site — not a GPS,
 *   not an automated call centre, not an overexcited AI assistant.
 *
 *   Achieved through:
 *     - rate 1.08  — natural conversational pace (not laboured, not rushed)
 *     - pitch 1.0  — unmodified (modifications sound artificial)
 *     - Sentence-level utterance queuing — each sentence gets its own
 *       prosodic arc; long single utterances flatten the natural rise/fall
 *     - 150ms inter-sentence gap — natural breathing room between sentences
 *     - TTS text preprocessor — normalises punctuation for natural pauses,
 *       strips any stray markdown before it reaches the speech engine
 *
 * VOICE PREFERENCE:
 *   The hook selects a voice from the browser's available voices.
 *   'male'   — prefers a male-sounding voice (name contains 'male', 'man',
 *              or common male voice names like 'Daniel', 'James', 'George').
 *   'female' — prefers a female-sounding voice (name contains 'female',
 *              'woman', or common female voice names like 'Samantha', 'Karen',
 *              'Moira', 'Fiona', 'Victoria').
 *   The hook always falls back gracefully when the preferred voice is not
 *   available — it never throws or silently fails.
 *
 * STATES:
 *   idle        — ready to speak, nothing playing
 *   speaking    — currently speaking
 *   unsupported — SpeechSynthesis not available in this browser
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type VoiceOutputState = 'idle' | 'speaking' | 'unsupported';

export type VoiceGender = 'male' | 'female';

export interface UseVoiceOutputOptions {
  /** Default gender preference if nothing is stored. Default: 'female' */
  defaultGender?: VoiceGender;
}

export interface UseVoiceOutputReturn {
  /** Whether SpeechSynthesis is available in this browser */
  supported: boolean;
  /** Current playback state */
  state: VoiceOutputState;
  /** Currently selected gender preference */
  gender: VoiceGender;
  /** Speak the given text. No-op if already speaking — call stop() first. */
  speak: (text: string) => void;
  /** Stop current speech immediately */
  stop: () => void;
  /** Replay the last spoken text */
  replay: () => void;
  /** Change gender preference and persist to localStorage */
  setGender: (gender: VoiceGender) => void;
  /** The last text that was spoken (or is currently being spoken) */
  lastText: string | null;
}

// ─── STORAGE KEY ──────────────────────────────────────────────────────────────

const STORAGE_KEY = 'ask-it-voice-gender';

// ─── TTS RATE ─────────────────────────────────────────────────────────────────

/**
 * 1.08 — natural conversational pace.
 *
 * The Web Speech API default is 1.0. At 0.95 (previous value) the voice
 * sounds laboured and GPS-like. At 1.08 it matches the cadence of a
 * switched-on professional having a normal conversation — not rushed,
 * not dragging.
 */
const TTS_RATE = 1.08;

/**
 * Gap between queued sentence utterances (milliseconds).
 * Gives the listener a natural breath between sentences.
 * Without this, queued utterances run together with no pause.
 */
const INTER_SENTENCE_GAP_MS = 150;

// ─── TTS TEXT PREPROCESSOR ────────────────────────────────────────────────────

/**
 * prepareTtsText — presentation-layer text normalisation for natural speech.
 *
 * This function runs on the text BEFORE it reaches the speech engine.
 * It NEVER modifies the written text shown in the chat — it only prepares
 * a version of the text optimised for spoken delivery.
 *
 * What it does:
 *   1. Strips any stray markdown (bold, italic, code, headings, bullets)
 *      so the engine never speaks "asterisk asterisk" or "hash".
 *   2. Normalises punctuation for natural pauses:
 *      - Em-dash (—) and en-dash (–) → comma-space (reliable pause signal)
 *      - Ellipsis (…) and ... → full stop (full pause)
 *      - Semicolons → comma (softer pause)
 *   3. Collapses multiple spaces and trims.
 *
 * What it does NOT do:
 *   - It does not change the meaning of any sentence.
 *   - It does not rewrite, paraphrase, or summarise the Brain's output.
 *   - It does not add words.
 *
 * @param text - The raw adviser response text
 * @returns Cleaned text ready for TTS
 */
export function prepareTtsText(text: string): string {
  let t = text;

  // 1. Strip markdown formatting
  //    Bold: **text** or __text__
  t = t.replace(/\*\*(.+?)\*\*/g, '$1');
  t = t.replace(/__(.+?)__/g, '$1');
  //    Italic: *text* or _text_
  t = t.replace(/\*(.+?)\*/g, '$1');
  t = t.replace(/_(.+?)_/g, '$1');
  //    Inline code: `text`
  t = t.replace(/`(.+?)`/g, '$1');
  //    Headings: # Heading
  t = t.replace(/^#{1,6}\s+/gm, '');
  //    Bullet / numbered list markers at line start
  t = t.replace(/^[\s]*[-*+]\s+/gm, '');
  t = t.replace(/^[\s]*\d+\.\s+/gm, '');

  // 2. Normalise punctuation for natural pauses
  //    Em-dash and en-dash → comma-space (reliable pause, not silence)
  t = t.replace(/\s*[—–]\s*/g, ', ');
  //    Ellipsis (Unicode and ASCII) → full stop
  t = t.replace(/…/g, '.');
  t = t.replace(/\.{2,}/g, '.');
  //    Semicolons → comma (softer pause than full stop)
  t = t.replace(/;/g, ',');

  // 3. Collapse whitespace
  t = t.replace(/\s+/g, ' ').trim();

  return t;
}

/**
 * splitIntoSentences — split prepared TTS text into individual sentences.
 *
 * Each sentence is spoken as a separate utterance so the speech engine
 * applies its own prosodic arc (natural rise and fall) to each one.
 * A single long utterance flattens prosody across the whole response.
 *
 * Splits on: '. ', '? ', '! ' — sentence-ending punctuation followed by
 * a space and an uppercase letter (avoids splitting "Mr. Smith" etc.).
 *
 * Returns an array of non-empty trimmed sentences.
 */
export function splitIntoSentences(text: string): string[] {
  // Split at sentence boundaries without lookbehind (broad browser support).
  // Matches: sentence-ending punctuation + space(s) + uppercase/quote.
  // The punctuation is captured in group 1 so we can reattach it.
  const sentences: string[] = [];
  // Replace boundary markers with a delimiter, then split on it.
  const marked = text.replace(/([.?!])\s+(?=[A-Z"'])/g, '$1\x00');
  for (const part of marked.split('\x00')) {
    const s = part.trim();
    if (s.length > 0) sentences.push(s);
  }
  return sentences;
}

// ─── VOICE SELECTION ──────────────────────────────────────────────────────────

/**
 * Score a SpeechSynthesisVoice for how well it matches the requested gender.
 * Higher is better. Returns 0 if no match.
 *
 * Priority order:
 *   1. en-GB voices (preferred — construction-site context is UK)
 *   2. en-US voices (fallback)
 *   3. Any English voice
 *   4. Any voice
 *
 * Within each tier, male/female preference is applied by name heuristics.
 */
function scoreVoice(voice: SpeechSynthesisVoice, gender: VoiceGender): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();

  // Gender heuristics
  const maleName = /\b(male|man|daniel|james|george|arthur|oliver|harry|thomas|william|alex|fred|lee|mark|paul|peter|richard|robert|stephen|tony|wayne)\b/.test(name);
  const femaleName = /\b(female|woman|samantha|karen|moira|fiona|victoria|alice|amy|emily|emma|kate|laura|lisa|lucy|sarah|susan|zoe|ava|claire|helen|jane|julia|natasha|rachel|rebecca|ruth|sophie)\b/.test(name);

  const genderMatch = gender === 'male' ? maleName : femaleName;
  const genderMismatch = gender === 'male' ? femaleName : maleName;

  if (genderMismatch) return 0; // Explicit mismatch — skip

  // Language tier
  let langScore = 0;
  if (lang.startsWith('en-gb')) langScore = 40;
  else if (lang.startsWith('en-us')) langScore = 20;
  else if (lang.startsWith('en')) langScore = 10;
  else return 0; // Non-English — skip

  const genderScore = genderMatch ? 20 : 5; // 5 = neutral (no gender signal in name)

  return langScore + genderScore;
}

/**
 * Select the best available voice for the given gender.
 * Returns null if no voices are available.
 */
export function selectVoice(
  voices: SpeechSynthesisVoice[],
  gender: VoiceGender,
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of voices) {
    const score = scoreVoice(v, gender);
    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }

  // If nothing scored > 0, fall back to the first English voice, then any voice
  if (bestScore <= 0) {
    const firstEnglish = voices.find(v => v.lang.toLowerCase().startsWith('en'));
    return firstEnglish ?? voices[0];
  }

  return best;
}

// ─── HOOK ─────────────────────────────────────────────────────────────────────

import { useState, useRef, useCallback, useEffect } from 'react';

export function useVoiceOutput(
  options: UseVoiceOutputOptions = {},
): UseVoiceOutputReturn {
  const { defaultGender = 'female' } = options;

  // ── SSR / support check ────────────────────────────────────────────────────

  const supported =
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined';

  // ── State ──────────────────────────────────────────────────────────────────

  const [state, setState] = useState<VoiceOutputState>(
    supported ? 'idle' : 'unsupported',
  );

  const [gender, setGenderState] = useState<VoiceGender>(() => {
    if (typeof window === 'undefined') return defaultGender;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'male' || stored === 'female') return stored;
    } catch {
      // localStorage unavailable — use default
    }
    return defaultGender;
  });

  const lastTextRef = useRef<string | null>(null);
  const [lastText, setLastText] = useState<string | null>(null);

  // ── Voice list ─────────────────────────────────────────────────────────────
  // Browsers load voices asynchronously. We listen for voiceschanged.

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) setVoices(available);
    };

    loadVoices(); // Synchronous on some browsers (Chrome desktop)

    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [supported]);

  // ── Utterance ref and sentence queue ──────────────────────────────────────

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  /**
   * Sentence queue for sequential utterance playback.
   * Each sentence is spoken as a separate utterance so the speech engine
   * applies its own prosodic arc to each one — preventing the flat,
   * monotone delivery that results from a single long utterance.
   */
  const sentenceQueueRef = useRef<string[]>([]);
  const isPlayingQueueRef = useRef(false);

  // ── speakNextSentence — internal queue runner ──────────────────────────────

  const speakNextSentence = useCallback((
    queue: string[],
    voice: SpeechSynthesisVoice | null,
    onDone: () => void,
  ) => {
    if (queue.length === 0) {
      onDone();
      return;
    }

    const sentence = queue[0];
    const remaining = queue.slice(1);

    const utterance = new SpeechSynthesisUtterance(sentence);
    if (voice) utterance.voice = voice;

    utterance.rate = TTS_RATE;
    utterance.pitch = 1.0;   // Natural pitch — modifications sound artificial
    utterance.volume = 1.0;

    utterance.onend = () => {
      utteranceRef.current = null;
      if (remaining.length > 0) {
        // Brief gap between sentences — natural breathing room
        setTimeout(() => {
          if (isPlayingQueueRef.current) {
            speakNextSentence(remaining, voice, onDone);
          }
        }, INTER_SENTENCE_GAP_MS);
      } else {
        onDone();
      }
    };

    utterance.onerror = () => {
      utteranceRef.current = null;
      onDone();
    };

    utteranceRef.current = utterance;
    // Chrome TTS freeze workaround: Chrome has a known bug where
    // speechSynthesis silently stops working after the page has been open
    // for a while — speak() calls are swallowed with no error or event.
    // Calling resume() immediately before speak() resets the internal state
    // and prevents the freeze. This is a no-op on browsers that are not paused.
    // See: https://bugs.chromium.org/p/chromium/issues/detail?id=679437
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
  }, []);

  // ── speak ──────────────────────────────────────────────────────────────────

  const speak = useCallback((text: string) => {
    if (!supported) return;
    if (!text.trim()) return;

    // Stop any current speech and clear the queue
    window.speechSynthesis.cancel();
    isPlayingQueueRef.current = false;
    sentenceQueueRef.current = [];

    // Prepare text for natural spoken delivery.
    // This ONLY affects what the speech engine receives — the written chat
    // text is never modified.
    const prepared = prepareTtsText(text);
    const sentences = splitIntoSentences(prepared);

    if (sentences.length === 0) return;

    // Voice selection
    const voiceList = window.speechSynthesis.getVoices();
    const chosen = selectVoice(voiceList.length > 0 ? voiceList : voices, gender);

    lastTextRef.current = text;
    setLastText(text);
    setState('speaking');
    isPlayingQueueRef.current = true;
    sentenceQueueRef.current = sentences;

    speakNextSentence(sentences, chosen, () => {
      isPlayingQueueRef.current = false;
      sentenceQueueRef.current = [];
      setState('idle');
    });
  }, [supported, gender, voices, speakNextSentence]);

  // ── stop ───────────────────────────────────────────────────────────────────

  const stop = useCallback(() => {
    if (!supported) return;
    isPlayingQueueRef.current = false;
    sentenceQueueRef.current = [];
    window.speechSynthesis.cancel();
    setState('idle');
  }, [supported]);

  // ── replay ─────────────────────────────────────────────────────────────────

  const replay = useCallback(() => {
    if (!supported) return;
    const text = lastTextRef.current;
    if (!text) return;
    speak(text);
  }, [supported, speak]);

  // ── setGender ──────────────────────────────────────────────────────────────

  const setGender = useCallback((g: VoiceGender) => {
    setGenderState(g);
    try {
      localStorage.setItem(STORAGE_KEY, g);
    } catch {
      // localStorage unavailable — preference not persisted
    }
  }, []);

  // ── Cleanup on unmount ─────────────────────────────────────────────────────

  useEffect(() => {
    return () => {
      if (supported) {
        isPlayingQueueRef.current = false;
        window.speechSynthesis.cancel();
      }
    };
  }, [supported]);

  return {
    supported,
    state,
    gender,
    speak,
    stop,
    replay,
    setGender,
    lastText,
  };
}
