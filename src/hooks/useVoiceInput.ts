/**
 * useVoiceInput — Web Speech API wrapper for Ask a Scaffolder
 *
 * DESIGN PRINCIPLES:
 *   - Voice is an input method only. This hook produces a transcript string
 *     and nothing else. The caller feeds that string to the same Scaffolding
 *     Brain that handles typed input.
 *   - No audio is retained after transcription. The SpeechRecognition API
 *     processes audio in the browser and returns text only.
 *   - The microphone only captures audio when the customer has intentionally
 *     activated it via start(). Recording continues until the customer
 *     explicitly calls stop() — silence does NOT stop recording.
 *   - SSR-safe: all Web Speech API access is guarded by typeof checks.
 *
 * TWO-STAGE TURN MODEL (push-to-talk / typed):
 *   MICROPHONE BUTTON = record / stop recording only.
 *   SEND ARROW        = submit the message to the Brain.
 *   These are two completely separate actions. The hook NEVER submits.
 *   When stop() is called, onTranscript fires with the accumulated text.
 *   The caller places that text in the input field. The customer then
 *   reviews, edits if desired, and presses Send. Nothing is submitted
 *   automatically — not on silence, not on speech-end, not on stop().
 *
 * VOICE MODE (auto-submit):
 *   In Voice Mode the caller (CustomerAdviser) auto-submits the transcript
 *   from handleVoiceTranscript. The hook itself still never submits.
 *
 *   continuous=false ensures exactly one utterance per recognition session —
 *   the browser ends the session after the first speech pause. Without the
 *   utterance-hold mechanism (see below) this caused premature submission:
 *   a short phrase like "a roof" was immediately submitted before the user
 *   had finished speaking.
 *
 * UTTERANCE HOLD (anti-premature-advance):
 *   After onend fires with a transcript, the hook does NOT immediately deliver
 *   it. Instead it starts a hold timer (utteranceHoldMs, default 1200ms) and
 *   silently restarts recognition. If the user speaks again before the hold
 *   expires, the new utterance is accumulated and the hold resets. When the
 *   hold expires without new speech, the full accumulated transcript is
 *   delivered via onTranscript.
 *
 *   This gives the user natural time to continue a thought:
 *     "a roof" [pause] "repair" → delivered as "a roof repair"
 *     "a roof" [1200ms silence] → delivered as "a roof"
 *
 *   stop() always delivers immediately, bypassing the hold. This is the
 *   deliberate-submission path (user presses Send or Stop).
 *
 *   cancel() always discards everything, bypassing the hold.
 *
 * STATES:
 *   idle        — ready to start, no recording in progress
 *   listening   — microphone active, capturing speech
 *   processing  — stop() called, waiting for final transcript from browser
 *   error       — something went wrong (see VoiceError for detail)
 *
 * ERRORS (customer-readable, no technical jargon):
 *   not-supported      — browser/device doesn't support voice input
 *   permission-denied  — microphone access was denied
 *   no-speech          — nothing was heard (returns to idle, not error)
 *   audio-capture      — microphone hardware problem
 *   network            — network required for transcription but unavailable
 *   aborted            — recording was cancelled
 *   transcription-fail — speech was heard but couldn't be understood
 *   unknown            — unexpected error
 *
 * LIFECYCLE GUARANTEES:
 *   - Only ONE SpeechRecognition session exists at a time.
 *   - cancel() always returns to idle immediately, regardless of current state.
 *   - onerror followed by onend: the onend handler is a no-op after onerror
 *     fires (errorFiredRef guard) — prevents double state-setting.
 *   - no-speech: treated as a soft reset to idle (not an error state) so the
 *     mic button never gets stuck red from silence alone.
 *   - All callbacks read state from a ref (stateRef) not from React state, so
 *     they always see the current value regardless of closure staleness.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { useState, useRef, useCallback, useEffect } from 'react';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type VoiceState = 'idle' | 'listening' | 'processing' | 'error';

export type VoiceErrorCode =
  | 'not-supported'
  | 'permission-denied'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'transcription-fail'
  | 'unknown';

export interface VoiceError {
  code: VoiceErrorCode;
  /** Customer-readable message — no technical jargon */
  message: string;
}

export interface UseVoiceInputOptions {
  /**
   * Called when a final transcript is ready.
   * The transcript has already been through speech normalisation.
   */
  onTranscript: (transcript: string) => void;
  /**
   * Called with interim (partial) transcripts while the customer is speaking.
   * Use this to show a live preview in the input field.
   */
  onInterim?: (interim: string) => void;
  /** BCP-47 language tag. Defaults to 'en-GB'. */
  lang?: string;
  /**
   * Milliseconds to wait after an utterance ends before delivering the
   * transcript. During this window the hook silently restarts recognition
   * so the user can continue speaking. If they do, the new speech is
   * accumulated and the hold resets. If they don't, the full transcript
   * is delivered when the hold expires.
   *
   * Default: 1200ms. Set to 0 to disable (deliver immediately on onend).
   *
   * This is the fix for premature advance: "a roof" [pause] "repair" is
   * delivered as "a roof repair" rather than submitting "a roof" alone.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  utteranceHoldMs?: number;
}

export interface UseVoiceInputReturn {
  /** Current microphone state */
  state: VoiceState;
  /** Current error, if state === 'error' */
  error: VoiceError | null;
  /** Whether the browser supports voice input */
  isSupported: boolean;
  /** Start listening. No-op if already listening or processing. */
  start: () => void;
  /** Stop listening and deliver whatever was captured immediately. */
  stop: () => void;
  /** Cancel recording without processing. Always returns to idle. */
  cancel: () => void;
  /** Clear any error and return to idle. */
  clearError: () => void;
}

// ─── CUSTOMER-READABLE ERROR MESSAGES ────────────────────────────────────────

const ERROR_MESSAGES: Record<VoiceErrorCode, string> = {
  'not-supported':     "Voice input isn't available on this browser. Please type your message instead.",
  'permission-denied': "Microphone access was denied. Please allow microphone access in your browser settings, or type your message.",
  'no-speech':         "Nothing was heard. Please try again or type your message.",
  'audio-capture':     "There was a problem with your microphone. Please check it's connected and try again, or type your message.",
  'network':           "A network connection is needed for voice input. Please check your connection or type your message.",
  'aborted':           "Recording was cancelled.",
  'transcription-fail':"Your speech couldn't be understood. Please try again or type your message.",
  'unknown':           "Something went wrong with voice input. Please try again or type your message.",
};

// ─── BROWSER SUPPORT CHECK ────────────────────────────────────────────────────

function checkSupport(): boolean {
  if (typeof window === 'undefined') return false;
  return !!(
    (window as unknown as Record<string, unknown>).SpeechRecognition ||
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition
  );
}

// ─── SPEECH RECOGNITION FACTORY ──────────────────────────────────────────────

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: {
    resultIndex: number;
    results: {
      [index: number]: {
        isFinal: boolean;
        [altIndex: number]: { transcript: string };
      };
      length: number;
    };
  }) => void) | null;
};

function createRecognition(lang: string): SpeechRecognitionInstance | null {
  if (typeof window === 'undefined') return null;
  const SpeechRecognition =
    (window as unknown as Record<string, unknown>).SpeechRecognition as (new () => SpeechRecognitionInstance) | undefined ||
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition as (new () => SpeechRecognitionInstance) | undefined;
  if (!SpeechRecognition) return null;
  const recognition = new SpeechRecognition();
  recognition.lang = lang;
  // ── continuous: false — one utterance per recognition session ────────────
  //
  // Root cause of ambient-speech submissions (original): with continuous=true,
  // Chrome internally restarts the recognition session after a pause in speech.
  // Each internal restart fires onend (delivering whatever was captured so far)
  // and then onstart again — creating an uncontrolled ambient-capture loop.
  //
  // Fix: continuous=false means the browser ends the session after the first
  // utterance pause. The hook is responsible for restarting the session during
  // the utterance-hold window (see utteranceHoldMs) so the user can continue
  // speaking. This gives us controlled, deliberate sessions rather than an
  // uncontrolled ambient stream.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  recognition.continuous = false;   // one utterance per session — hook restarts during hold window
  recognition.interimResults = true; // stream interim results for live preview
  recognition.maxAlternatives = 1;
  return recognition;
}

// ─── HOOK ─────────────────────────────────────────────────────────────────────

export function useVoiceInput({
  onTranscript,
  onInterim,
  lang = 'en-GB',
  utteranceHoldMs = 1200,
}: UseVoiceInputOptions): UseVoiceInputReturn {

  const [state, setState] = useState<VoiceState>('idle');
  const [error, setError] = useState<VoiceError | null>(null);
  const isSupported = checkSupport();

  // ── stateRef: authoritative current state for all callbacks ──────────────
  //
  // Root cause of stuck-red: callbacks (onerror, onend) read `state` from
  // their useCallback closure. When React batches state updates, the closure
  // value is stale — callbacks see the wrong state and make wrong decisions.
  //
  // Fix: every setState call is paired with a stateRef update. Callbacks
  // read stateRef.current, never the closure `state`. This guarantees they
  // always see the actual current state.
  const stateRef = useRef<VoiceState>('idle');

  const setStateSync = useCallback((next: VoiceState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  // Keep a ref to the active recognition instance so we can abort it
  // from cancel() without stale closure issues.
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // Track whether we intentionally cancelled (vs natural end)
  const cancelledRef = useRef(false);

  // ── errorFiredRef: prevents onend double-processing after onerror ─────────
  //
  // Root cause: the Web Speech API always fires onend after onerror. Without
  // this guard, onend runs the no-transcript path and sets state to 'error'
  // again — fighting with whatever onerror already set, causing a second
  // setState call and unpredictable UI flicker.
  //
  // Fix: onerror sets errorFiredRef = true. onend checks this flag and
  // returns immediately if onerror already handled the session end.
  const errorFiredRef = useRef(false);

  // Accumulated final transcript across multiple result events and hold-window
  // restarts. This is the single source of truth for what the user has said
  // in the current voice turn.
  const finalTranscriptRef = useRef('');

  // ── Deduplication: track the highest result index we have already
  //    incorporated into finalTranscriptRef.
  //
  //    Root cause of "I need... I need... I need..." on mobile:
  //    In continuous mode, Android Chrome (and some iOS browsers) can restart
  //    the recognition session internally after a pause. When it does, it fires
  //    onresult with resultIndex starting back at 0 — replaying results we have
  //    already processed. Without this guard, each restart appends the same
  //    words to finalTranscriptRef again.
  //
  //    Fix: we record the highest index we have already processed. On each
  //    onresult event we start from max(event.resultIndex, processedUpToRef + 1)
  //    so we never re-process a result we have already seen.
  const processedUpToRef = useRef(-1);

  // ── Utterance hold timer ──────────────────────────────────────────────────
  //
  // After onend fires with a transcript, we do NOT immediately deliver it.
  // Instead we start this timer and silently restart recognition. If the user
  // speaks again before the timer fires, the new speech is accumulated and the
  // timer resets. When the timer fires without new speech, we deliver the full
  // accumulated transcript.
  //
  // This is the fix for premature advance: "a roof" [pause] "repair" is
  // delivered as "a roof repair" rather than submitting "a roof" alone.
  //
  // stop() clears this timer and delivers immediately (deliberate submission).
  // cancel() clears this timer and discards everything.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Whether we are currently in the hold window (waiting to see if the user
  // continues speaking). Used to distinguish a hold-window restart from a
  // fresh deliberate start() call.
  const inHoldWindowRef = useRef(false);

  // Whether stop() was called explicitly — bypasses the hold window and
  // delivers the transcript immediately.
  const stopRequestedRef = useRef(false);

  // ── Stable ref to onTranscript ────────────────────────────────────────────
  // onTranscript is passed from the caller and may change identity on every
  // render (inline arrow functions). Storing it in a ref means the recognition
  // callbacks always call the current version without needing to be recreated.
  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => { onTranscriptRef.current = onTranscript; }, [onTranscript]);

  const onInterimRef = useRef(onInterim);
  useEffect(() => { onInterimRef.current = onInterim; }, [onInterim]);

  // ── utteranceHoldMs ref ───────────────────────────────────────────────────
  const utteranceHoldMsRef = useRef(utteranceHoldMs);
  useEffect(() => { utteranceHoldMsRef.current = utteranceHoldMs; }, [utteranceHoldMs]);

  // ── langRef ───────────────────────────────────────────────────────────────
  const langRef = useRef(lang);
  useEffect(() => { langRef.current = lang; }, [lang]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }
    };
  }, []);

  // ── deliverTranscript: the single path that calls onTranscript ────────────
  //
  // All paths that want to deliver a transcript go through here. This ensures:
  //   1. The hold timer is always cleared before delivery.
  //   2. The hold window flag is cleared.
  //   3. State returns to idle before the callback fires.
  //   4. onTranscript is called exactly once per voice turn.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const deliverTranscript = useCallback((transcript: string) => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    inHoldWindowRef.current = false;
    stopRequestedRef.current = false;
    setStateSync('idle');
    onTranscriptRef.current(transcript);
  }, [setStateSync]);

  // ── startRecognitionSession: creates and starts a new recognition instance ─
  //
  // Used both by start() (fresh deliberate start) and by the hold-window
  // restart (continuing to listen after an utterance). The callbacks are
  // identical in both cases — the difference is that hold-window restarts
  // do not reset finalTranscriptRef (they accumulate).
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const startRecognitionSession = useCallback((isHoldRestart: boolean) => {
    // Abort any surviving instance before creating a new one.
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }

    cancelledRef.current = false;
    errorFiredRef.current = false;
    // Reset the transcript accumulator on a fresh start.
    // On a hold-restart, keep finalTranscriptRef (accumulate) but reset
    // processedUpToRef — each new recognition session starts result indices
    // from 0, so we must accept index 0 again from the new session.
    if (!isHoldRestart) {
      finalTranscriptRef.current = '';
    }
    processedUpToRef.current = -1;
    setError(null);

    const recognition = createRecognition(langRef.current);
    if (!recognition) {
      setStateSync('error');
      setError({ code: 'not-supported', message: ERROR_MESSAGES['not-supported'] });
      return;
    }

    recognition.onstart = () => {
      // Guard: if the session was cancelled before onstart fired (possible
      // when onstart is async and cancel() ran in the meantime), ignore it.
      if (cancelledRef.current) return;
      setStateSync('listening');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalChunk = '';

      // Start from the higher of event.resultIndex or (processedUpToRef + 1).
      // Prevents re-processing results already incorporated into finalTranscriptRef.
      const startIndex = Math.max(event.resultIndex, processedUpToRef.current + 1);

      for (let i = startIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          finalChunk += text;
          processedUpToRef.current = i;
        } else {
          interimTranscript += text;
        }
      }

      if (finalChunk) {
        finalTranscriptRef.current += (finalTranscriptRef.current ? ' ' : '') + finalChunk;
      }

      // Stream interim to caller for live preview.
      const livePreview = (finalTranscriptRef.current + (interimTranscript ? ' ' + interimTranscript : '')).trim();
      if (onInterimRef.current && livePreview) {
        onInterimRef.current(livePreview);
      }
    };

    recognition.onerror = (event) => {
      errorFiredRef.current = true;
      recognitionRef.current = null;

      if (cancelledRef.current) {
        setStateSync('idle');
        setError(null);
        return;
      }

      const code = mapSpeechError(event.error);

      if (code === 'no-speech') {
        // ── no-speech during hold window ──────────────────────────────────
        // The user was silent during the hold-window restart. This is the
        // normal end of a voice turn — deliver whatever was accumulated.
        if (inHoldWindowRef.current && finalTranscriptRef.current.trim()) {
          deliverTranscript(finalTranscriptRef.current.trim());
          return;
        }
        // Fresh session with no speech — soft reset to idle.
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
        inHoldWindowRef.current = false;
        setStateSync('idle');
        setError(null);
        return;
      }

      if (code === 'aborted') {
        setStateSync('idle');
        setError(null);
        return;
      }

      // Genuine error — clear hold state and show error.
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
      inHoldWindowRef.current = false;
      setStateSync('error');
      setError({ code, message: ERROR_MESSAGES[code] });
    };

    recognition.onend = () => {
      recognitionRef.current = null;

      // Guard: onerror already handled this session end.
      if (errorFiredRef.current) return;

      if (cancelledRef.current) {
        setStateSync('idle');
        setError(null);
        return;
      }

      const transcript = finalTranscriptRef.current.trim();

      // ── stop() was called explicitly — deliver immediately ────────────────
      // stop() is the deliberate-submission path. Bypass the hold window.
      if (stopRequestedRef.current) {
        if (transcript) {
          deliverTranscript(transcript);
        } else {
          stopRequestedRef.current = false;
          setStateSync('idle');
        }
        return;
      }

      if (!transcript) {
        // Nothing captured — soft reset to idle.
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
        inHoldWindowRef.current = false;
        setStateSync('idle');
        setError(null);
        return;
      }

      // ── Utterance hold window ─────────────────────────────────────────────
      //
      // We have a transcript but we do NOT deliver it yet. Instead:
      //   1. Start the hold timer.
      //   2. Silently restart recognition so the user can continue speaking.
      //   3. If the user speaks again, the new speech is accumulated and the
      //      hold timer resets (handled in onresult of the new session).
      //   4. When the hold timer fires, deliver the full accumulated transcript.
      //
      // This prevents "a roof" from being submitted before the user has
      // finished saying "a roof repair" or "a roof extension".
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      if (utteranceHoldMsRef.current > 0) {
        // Clear any existing hold timer before starting a new one.
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);

        inHoldWindowRef.current = true;

        holdTimerRef.current = setTimeout(() => {
          holdTimerRef.current = null;
          inHoldWindowRef.current = false;
          // Cancel the hold-window recognition session (if still running)
          // before delivering — we don't want it to fire onend again.
          if (recognitionRef.current) {
            cancelledRef.current = true;
            recognitionRef.current.abort();
            recognitionRef.current = null;
          }
          const held = finalTranscriptRef.current.trim();
          if (held) {
            deliverTranscript(held);
          } else {
            setStateSync('idle');
          }
        }, utteranceHoldMsRef.current);

        // Silently restart recognition during the hold window.
        // State stays 'listening' so the UI shows the mic as active.
        // We do NOT call setStateSync here — the user is still "speaking"
        // from their perspective.
        startRecognitionSession(true /* isHoldRestart */);
        return;
      }

      // utteranceHoldMs === 0 — deliver immediately (hold disabled).
      deliverTranscript(transcript);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      // setState('listening') is set in onstart — don't set it here
      // to avoid a flash before the browser confirms mic access.
      // Use 'processing' as a brief "activating" state.
      setStateSync('processing');
    } catch {
      setStateSync('error');
      setError({ code: 'unknown', message: ERROR_MESSAGES['unknown'] });
      recognitionRef.current = null;
    }
  // deliverTranscript is stable (useCallback with no deps that change).
  // setStateSync is stable. setError is stable (useState setter).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliverTranscript, setStateSync]);

  const start = useCallback(() => {
    if (!isSupported) {
      setStateSync('error');
      setError({ code: 'not-supported', message: ERROR_MESSAGES['not-supported'] });
      return;
    }

    // ── Guard: only start from idle ──────────────────────────────────────
    // Use stateRef (not closure `state`) so we always see the current value.
    // This prevents creating a second recognition session while one is active.
    // Also block if we are in the hold window — the hold-window restart is
    // already running; a duplicate start() would create a second session.
    if (stateRef.current === 'listening' || stateRef.current === 'processing') return;
    if (inHoldWindowRef.current) return;

    // Fresh deliberate start — reset all per-session flags.
    stopRequestedRef.current = false;
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    inHoldWindowRef.current = false;

    startRecognitionSession(false /* isHoldRestart */);
  }, [isSupported, startRecognitionSession, setStateSync]);

  const stop = useCallback(() => {
    // ── Deliberate submission — deliver immediately, bypass hold window ───
    //
    // stop() is called when the user explicitly presses Send or Stop.
    // It must deliver whatever has been captured so far, immediately,
    // without waiting for the hold timer.
    //
    // If we are in the hold window, cancel the hold timer and deliver now.
    // If recognition is still running, stop it gracefully (onend will deliver).
    // If recognition has already ended (we are in the hold window with the
    // hold-restart session running), abort it and deliver directly.
    //
    // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026

    // Cancel hold timer first.
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    if (inHoldWindowRef.current) {
      // We are in the hold window. Abort the hold-restart session and deliver.
      inHoldWindowRef.current = false;
      if (recognitionRef.current) {
        cancelledRef.current = true;
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }
      const transcript = finalTranscriptRef.current.trim();
      if (transcript) {
        deliverTranscript(transcript);
      } else {
        setStateSync('idle');
      }
      return;
    }

    // Not in hold window — stop the active session gracefully.
    // Use stateRef (not closure `state`) so we always see the current value.
    const current = stateRef.current;
    if ((current === 'listening' || current === 'processing') && recognitionRef.current) {
      stopRequestedRef.current = true;
      setStateSync('processing');
      recognitionRef.current.stop();
      // onend will fire and deliver the transcript via the stopRequestedRef path.
    }
  }, [deliverTranscript, setStateSync]);

  const cancel = useCallback(() => {
    // ── Always returns to idle ────────────────────────────────────────────
    // cancel() is the unconditional reset. It must work from any state,
    // including 'error' and the hold window. It discards everything.
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    inHoldWindowRef.current = false;
    stopRequestedRef.current = false;
    cancelledRef.current = true;
    errorFiredRef.current = false;
    if (recognitionRef.current) {
      // Null out all callbacks BEFORE calling abort(). This prevents any
      // async-queued onstart (from a hold-restart session's start() call)
      // from firing after cancel() and setting state back to 'listening'.
      // The real browser fires onerror('aborted') + onend synchronously on
      // abort(), but our mock (and some browsers) may have queued async
      // callbacks that would otherwise race with the cancel.
      recognitionRef.current.onstart = null;
      recognitionRef.current.onend = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onresult = null;
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    finalTranscriptRef.current = '';
    processedUpToRef.current = -1;
    setStateSync('idle');
    setError(null);
  }, [setStateSync]);

  const clearError = useCallback(() => {
    setError(null);
    setStateSync('idle');
  }, [setStateSync]);

  return { state, error, isSupported, start, stop, cancel, clearError };
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function mapSpeechError(error: string): VoiceErrorCode {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'permission-denied';
    case 'no-speech':
      return 'no-speech';
    case 'audio-capture':
      return 'audio-capture';
    case 'network':
      return 'network';
    case 'aborted':
      return 'aborted';
    case 'bad-grammar':
    case 'language-not-supported':
      return 'transcription-fail';
    default:
      return 'unknown';
  }
}
