/**
 * useVoiceInput — Regression Tests
 *
 * Covers the two defects found in live browser testing (4 October 2026):
 *
 * DEFECT 1 — PREMATURE ADVANCE
 *   "a roof" was submitted immediately before the user finished speaking.
 *   Root cause: continuous=false means the browser ends the session after
 *   the first speech pause. onend fired, transcript delivered, Brain advanced.
 *   The user had no chance to continue with "repair" or "extension".
 *
 *   Fix: utterance hold window (utteranceHoldMs, default 1200ms). After onend
 *   fires with a transcript, the hook starts a hold timer and silently restarts
 *   recognition. If the user speaks again before the hold expires, the new
 *   speech is accumulated and the hold resets. When the hold expires, the full
 *   accumulated transcript is delivered.
 *
 * DEFECT 2 — UNAUTHORISED LISTENING
 *   After the user pressed Stop, the mic reopened without them pressing anything.
 *   Root cause: handleVoiceButton called cancel() but did NOT call setVoiceMode(false).
 *   voiceMode stayed true. The post-processing restart effect fired after the
 *   next Brain turn and reopened the mic.
 *
 *   Fix: handleVoiceButton now calls setVoiceMode(false) + setVoicePaused(false)
 *   when stopping. This is tested at the CustomerAdviser level (integration).
 *   The hook-level tests here cover the hook's own restart-prevention guarantees.
 *
 * TEST STRUCTURE:
 *   These tests use a mock SpeechRecognition implementation that gives us
 *   full control over when onstart/onend/onerror/onresult fire. This lets us
 *   test the hold-window logic, accumulation, and delivery timing precisely
 *   without relying on real browser speech recognition.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useVoiceInput } from '../useVoiceInput';

// ─── Mock SpeechRecognition ───────────────────────────────────────────────────
//
// We keep a registry of every instance created so tests can fire callbacks
// on the instance the hook actually holds. The hook sets .onstart/.onend etc.
// directly on the instance after construction, so helpers must read those
// properties at call time (not capture them at construction time).

interface MockRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: {
    resultIndex: number;
    results: { [index: number]: { isFinal: boolean; [alt: number]: { transcript: string } }; length: number };
  }) => void) | null;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  abort: ReturnType<typeof vi.fn>;
}

let mockInstances: MockRecognitionInstance[] = [];

// Test helpers — read callbacks at call time so they always see what the hook set
function fireStart(inst: MockRecognitionInstance) { inst.onstart?.(); }
function fireResult(inst: MockRecognitionInstance, transcript: string, isFinal: boolean, index = 0) {
  inst.onresult?.({
    resultIndex: index,
    results: {
      [index]: { isFinal, 0: { transcript }, length: 1 },
      length: index + 1,
    },
  });
}
function fireEnd(inst: MockRecognitionInstance) { inst.onend?.(); }
function fireError(inst: MockRecognitionInstance, error: string) {
  inst.onerror?.({ error });
  // Web Speech API always fires onend after onerror
  inst.onend?.();
}

// ─── Setup / teardown ─────────────────────────────────────────────────────────

beforeEach(() => {
  mockInstances = [];
  vi.useFakeTimers();

  // Must be a real constructor (not arrow fn) so `new SpeechRecognition()` works.
  function MockSpeechRecognition(this: MockRecognitionInstance) {
    this.lang = 'en-GB';
    this.continuous = false;
    this.interimResults = true;
    this.maxAlternatives = 1;
    this.onstart = null;
    this.onend = null;
    this.onerror = null;
    this.onresult = null;
    // start() fires onstart asynchronously (matching real browser behaviour —
    // the browser confirms mic access before firing onstart, which is async).
    // The hook calls setStateSync('processing') synchronously after start(),
    // then onstart fires and sets 'listening'. If we fire onstart synchronously
    // here, 'processing' would overwrite 'listening'.
    this.start = vi.fn(() => { setTimeout(() => this.onstart?.(), 0); });
    // stop() fires onend synchronously in the mock
    this.stop = vi.fn(() => { this.onend?.(); });
    // abort() fires onerror('aborted') then onend — matching real browser behaviour.
    // The hook's onerror handler sets cancelledRef check → idle, then errorFiredRef=true
    // so onend is a no-op. This prevents the stale onstart from a queued setTimeout
    // from firing after cancel().
    this.abort = vi.fn(() => {
      this.onerror?.({ error: 'aborted' });
      this.onend?.();
    });
    mockInstances.push(this as unknown as MockRecognitionInstance);
  }

  Object.defineProperty(window, 'SpeechRecognition', {
    value: MockSpeechRecognition,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(window, 'webkitSpeechRecognition', {
    value: undefined,
    writable: true,
    configurable: true,
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// ─── Helper ───────────────────────────────────────────────────────────────────

function latestInstance(): MockRecognitionInstance {
  return mockInstances[mockInstances.length - 1];
}

// ─────────────────────────────────────────────────────────────────────────────

describe('useVoiceInput — basic lifecycle', () => {
  it('starts in idle state', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript: vi.fn(), utteranceHoldMs: 0 })
    );
    expect(result.current.state).toBe('idle');
  });

  it('transitions to listening after start()', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript: vi.fn(), utteranceHoldMs: 0 })
    );
    act(() => { result.current.start(); });
    // 'processing' is the brief activating state set synchronously.
    // 'listening' is set when onstart fires (async in the mock).
    expect(result.current.state).toBe('processing');
    act(() => { vi.advanceTimersByTime(0); }); // flush the async onstart
    expect(result.current.state).toBe('listening');
  });

  it('returns to idle after cancel()', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript: vi.fn(), utteranceHoldMs: 0 })
    );
    act(() => { result.current.start(); });
    act(() => { result.current.cancel(); });
    expect(result.current.state).toBe('idle');
  });

  it('delivers transcript via onTranscript after stop() with utteranceHoldMs=0', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 0 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'a roof', true, 0); });
    act(() => { result.current.stop(); });
    expect(onTranscript).toHaveBeenCalledWith('a roof');
    expect(onTranscript).toHaveBeenCalledTimes(1);
  });

  it('does NOT deliver transcript after cancel()', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 0 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'ambient noise', true, 0); });
    act(() => { result.current.cancel(); });
    expect(onTranscript).not.toHaveBeenCalled();
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Utterance hold window — anti-premature-advance (Defect 1)', () => {
  it('does NOT deliver transcript immediately when onend fires with utteranceHoldMs > 0', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'a roof', true, 0); });
    // Simulate browser ending session after short phrase
    act(() => { fireEnd(inst); });
    // Transcript must NOT have been delivered yet
    expect(onTranscript).not.toHaveBeenCalled();
  });

  it('delivers transcript after hold timer expires with no further speech', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'a roof', true, 0); });
    act(() => { fireEnd(inst); });
    // Advance past hold timer
    act(() => { vi.advanceTimersByTime(1200); });
    expect(onTranscript).toHaveBeenCalledWith('a roof');
    expect(onTranscript).toHaveBeenCalledTimes(1);
  });

  it('accumulates continued speech during hold window — "a roof" + "repair" → "a roof repair"', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst1 = latestInstance();
    act(() => { fireResult(inst1, 'a roof', true, 0); });
    act(() => { fireEnd(inst1); });
    // Hold window opens, recognition restarts silently
    // User continues speaking in the new session
    const inst2 = latestInstance();
    expect(inst2).not.toBe(inst1); // new session was created
    act(() => { fireResult(inst2, 'repair', true, 0); });
    act(() => { fireEnd(inst2); });
    // Hold timer resets — advance past it
    act(() => { vi.advanceTimersByTime(1200); });
    expect(onTranscript).toHaveBeenCalledWith('a roof repair');
    expect(onTranscript).toHaveBeenCalledTimes(1);
  });

  it('delivers immediately on stop() even during hold window', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'a roof', true, 0); });
    act(() => { fireEnd(inst); });
    // We are now in the hold window — stop() must deliver immediately
    act(() => { result.current.stop(); });
    expect(onTranscript).toHaveBeenCalledWith('a roof');
    expect(onTranscript).toHaveBeenCalledTimes(1);
  });

  it('cancel() during hold window discards everything — no transcript delivered', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'a roof', true, 0); });
    act(() => { fireEnd(inst); });
    // Cancel during hold window
    act(() => { result.current.cancel(); });
    // Advance past hold timer — nothing should fire
    act(() => { vi.advanceTimersByTime(1500); });
    expect(onTranscript).not.toHaveBeenCalled();
    expect(result.current.state).toBe('idle');
  });

  it('interim results during hold window do NOT trigger delivery', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    act(() => { vi.advanceTimersByTime(0); }); // flush onstart
    const inst = latestInstance();
    // Only interim result — not final
    act(() => { fireResult(inst, 'a roo', false, 0); });
    // No onend fired — still listening
    expect(onTranscript).not.toHaveBeenCalled();
    expect(result.current.state).toBe('listening');
  });

  it('onTranscript is called exactly once per voice turn even with multiple utterances', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst1 = latestInstance();
    act(() => { fireResult(inst1, 'a roof', true, 0); });
    act(() => { fireEnd(inst1); });
    const inst2 = latestInstance();
    act(() => { fireResult(inst2, 'repair', true, 0); });
    act(() => { fireEnd(inst2); });
    act(() => { vi.advanceTimersByTime(1200); });
    // Exactly one delivery
    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(onTranscript).toHaveBeenCalledWith('a roof repair');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Mic remains IDLE until deliberately started', () => {
  it('state is idle on mount — no automatic start', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript: vi.fn(), utteranceHoldMs: 1200 })
    );
    expect(result.current.state).toBe('idle');
    expect(mockInstances).toHaveLength(0);
  });

  it('recognition.start() is NOT called until start() is explicitly called', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript: vi.fn(), utteranceHoldMs: 1200 })
    );
    // Advance timers — no automatic start should happen
    act(() => { vi.advanceTimersByTime(5000); });
    expect(mockInstances).toHaveLength(0);
    expect(result.current.state).toBe('idle');
  });

  it('a second start() call while already listening is a no-op', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript: vi.fn(), utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const countBefore = mockInstances.length;
    act(() => { result.current.start(); }); // second call
    expect(mockInstances.length).toBe(countBefore); // no new instance created
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Stop prevents automatic restart (Defect 2 — hook level)', () => {
  it('after cancel(), state is idle and no timer restarts recognition', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    act(() => { result.current.cancel(); });
    expect(result.current.state).toBe('idle');
    const countAfterCancel = mockInstances.length;
    // Advance timers — no restart should happen
    act(() => { vi.advanceTimersByTime(5000); });
    expect(mockInstances.length).toBe(countAfterCancel);
    expect(result.current.state).toBe('idle');
  });

  it('cancel() during hold window stops the hold-restart session', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'some speech', true, 0); });
    act(() => { fireEnd(inst); });
    // Now in hold window — a new session was started
    const countInHold = mockInstances.length;
    expect(countInHold).toBeGreaterThan(1); // hold-restart session exists
    act(() => { result.current.cancel(); });
    // Advance past hold timer — no further sessions, no transcript
    act(() => { vi.advanceTimersByTime(2000); });
    expect(mockInstances.length).toBe(countInHold); // no new sessions after cancel
    expect(onTranscript).not.toHaveBeenCalled();
    expect(result.current.state).toBe('idle');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('TTS completion cannot create unauthorised listening session', () => {
  it('the hook has no TTS awareness — it cannot self-restart after TTS', () => {
    // The hook has no knowledge of TTS state. It cannot restart itself.
    // Restart after TTS is the caller's responsibility (CustomerAdviser).
    // This test verifies the hook stays idle after onend with no external start().
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 0 })
    );
    act(() => { result.current.start(); });
    act(() => { vi.advanceTimersByTime(0); }); // flush onstart → listening
    const inst = latestInstance();
    act(() => { fireResult(inst, 'hello', true, 0); });
    act(() => { fireEnd(inst); });
    // Transcript delivered (utteranceHoldMs=0), state back to idle
    expect(result.current.state).toBe('idle');
    // Advance timers — no self-restart
    act(() => { vi.advanceTimersByTime(5000); });
    expect(result.current.state).toBe('idle');
    expect(mockInstances.length).toBe(1); // only the original session
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Stale onend callbacks cannot restart recognition', () => {
  it('onend from a cancelled session is a no-op', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'some speech', true, 0); });
    // Cancel before onend fires
    act(() => { result.current.cancel(); });
    // Now fire onend from the stale session — must be a no-op
    act(() => { fireEnd(inst); });
    expect(onTranscript).not.toHaveBeenCalled();
    expect(result.current.state).toBe('idle');
  });

  it('onerror followed by onend: onend is a no-op (errorFiredRef guard)', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 0 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    // Fire onerror — this sets errorFiredRef
    act(() => { inst.onerror?.({ error: 'network' }); });
    // Fire onend — must be a no-op
    act(() => { inst.onend?.(); });
    expect(onTranscript).not.toHaveBeenCalled();
    expect(result.current.state).toBe('error');
  });
});

// ─────────────────────────────────────────────────────────────────────────────

describe('Normal completed utterance advances exactly once', () => {
  it('a complete utterance with utteranceHoldMs=0 calls onTranscript exactly once', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 0 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'two storeys', true, 0); });
    act(() => { fireEnd(inst); });
    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(onTranscript).toHaveBeenCalledWith('two storeys');
  });

  it('a complete utterance with hold window calls onTranscript exactly once after hold expires', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst = latestInstance();
    act(() => { fireResult(inst, 'two storeys', true, 0); });
    act(() => { fireEnd(inst); });
    act(() => { vi.advanceTimersByTime(1200); });
    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(onTranscript).toHaveBeenCalledWith('two storeys');
  });

  it('no-speech during hold window delivers accumulated transcript and returns to idle', () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscript, utteranceHoldMs: 1200 })
    );
    act(() => { result.current.start(); });
    const inst1 = latestInstance();
    act(() => { fireResult(inst1, 'a roof', true, 0); });
    act(() => { fireEnd(inst1); });
    // Hold-restart session fires no-speech
    const inst2 = latestInstance();
    act(() => { inst2.onerror?.({ error: 'no-speech' }); });
    // no-speech in hold window should deliver the accumulated transcript
    expect(onTranscript).toHaveBeenCalledWith('a roof');
    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(result.current.state).toBe('idle');
  });
});
