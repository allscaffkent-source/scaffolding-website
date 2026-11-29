/**
 * SpeakerButton — Voice output control for Ask It responses
 *
 * Renders a minimal speaker control below an Ask It adviser message.
 * Allows the user to play, stop, and replay the spoken response.
 *
 * DESIGN PRINCIPLES:
 *   - Simple on the outside. The customer simply feels that Ask It can talk back.
 *   - Three controls only: Play, Stop, Replay.
 *   - Gender selector (male / female) is shown inline — one tap to switch.
 *   - No complicated audio interface.
 *   - The written response is always visible. Voice is additive.
 *   - Suitable for construction-site use: large enough tap targets, clear icons.
 *
 * SAFETY:
 *   - Only the customer-facing text is ever spoken.
 *   - This component never modifies the text it receives.
 *   - Conflict warnings and safety-gate messages are spoken verbatim.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

import { useRef } from 'react';
import type { UseVoiceOutputReturn, VoiceGender } from '@/hooks/useVoiceOutput';

// ─── PROPS ────────────────────────────────────────────────────────────────────

interface SpeakerButtonProps {
  /** The customer-facing text to speak. Never modified before passing to TTS. */
  text: string;
  /** Voice output hook instance — shared across all messages in the adviser */
  voiceOutput: UseVoiceOutputReturn;
  /** Whether this is the message currently being spoken */
  isActive: boolean;
  /** Called when this message starts speaking */
  onActivate: () => void;
  /** Called when this message stops speaking */
  onDeactivate: () => void;
  /**
   * Called immediately before TTS starts — used by the parent to stop the
   * microphone so Ask It cannot hear its own speech.
   *
   * AUDIO SAFETY RULE: the mic MUST be stopped before any TTS begins.
   * This callback is the single entry point that enforces that rule.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  onBeforeSpeak: () => void;
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
// Inline SVG — no external icon dependency, no import overhead.

function IconSpeaker({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function IconSpeakerOff({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

function IconReplay({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
    </svg>
  );
}

// ─── GENDER LABEL ─────────────────────────────────────────────────────────────

function genderLabel(g: VoiceGender): string {
  return g === 'male' ? 'M' : 'F';
}

function genderAriaLabel(g: VoiceGender): string {
  return g === 'male' ? 'Male voice selected — tap to switch to female' : 'Female voice selected — tap to switch to male';
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function SpeakerButton({
  text,
  voiceOutput,
  isActive,
  onActivate,
  onDeactivate,
  onBeforeSpeak,
}: SpeakerButtonProps) {
  const { supported, state, gender, speak, stop, replay, setGender } = voiceOutput;

  // Track whether this specific message has ever been played
  const hasPlayedRef = useRef(false);

  if (!supported) return null;

  const isSpeaking = isActive && state === 'speaking';

  const handlePlayStop = () => {
    if (isSpeaking) {
      stop();
      onDeactivate();
    } else {
      // Stop the mic BEFORE starting TTS — audio safety rule.
      // Ask It must never be able to hear its own synthesised speech.
      onBeforeSpeak();
      hasPlayedRef.current = true;
      onActivate();
      speak(text);
    }
  };

  const handleReplay = () => {
    // Stop the mic BEFORE replaying — same safety rule applies.
    onBeforeSpeak();
    hasPlayedRef.current = true;
    onActivate();
    replay();
  };

  const handleGenderToggle = () => {
    const next: VoiceGender = gender === 'male' ? 'female' : 'male';
    setGender(next);
    // If currently speaking this message, restart with new voice
    if (isSpeaking) {
      stop();
      onDeactivate();
      // Small delay to let synthesis cancel settle
      setTimeout(() => {
        onBeforeSpeak();
        onActivate();
        speak(text);
      }, 80);
    }
  };

  return (
    <div
      className="flex items-center gap-1 mt-1.5"
      role="group"
      aria-label="Listen to this response"
    >
      {/* Play / Stop */}
      <button
        type="button"
        onClick={handlePlayStop}
        className={[
          'inline-flex items-center justify-center rounded-full transition-colors',
          'w-6 h-6 text-muted-foreground hover:text-foreground',
          isSpeaking
            ? 'bg-primary/10 text-primary hover:bg-primary/20'
            : 'hover:bg-muted',
        ].join(' ')}
        aria-label={isSpeaking ? 'Stop speaking' : 'Listen to this response'}
        title={isSpeaking ? 'Stop' : 'Listen'}
      >
        {isSpeaking ? <IconSpeakerOff size={13} /> : <IconSpeaker size={13} />}
      </button>

      {/* Replay — only shown after first play */}
      {isActive && !isSpeaking && state === 'idle' && hasPlayedRef.current && (
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center justify-center rounded-full w-6 h-6 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Replay this response"
          title="Replay"
        >
          <IconReplay size={12} />
        </button>
      )}

      {/*
        Gender selector — intentionally not rendered as a visible control.
        The underlying gender state and handleGenderToggle remain available
        internally (e.g. for future settings panel use). The voice gender
        defaults to 'female' as set by the useVoiceOutput hook.
      */}
    </div>
  );
}
