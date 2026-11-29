/**
 * ActionCard — Generic inline clarification / option-picker card
 *
 * Rendered inside the conversation when Ask It needs the customer to choose
 * between a small set of options. Tapping an option submits it as a turn.
 *
 * DESIGN RULES:
 *   - Generic: no hard-coded gate UI, no hard-coded construction objects
 *   - Works for: elevation, project type, access, confirmation, variations,
 *     clarification, construction objects, measurements — anything
 *   - Options are plain strings supplied by the caller
 *   - Selected option is highlighted before submission
 *   - Keyboard accessible (Enter/Space to select)
 *   - Touch targets ≥ 44px
 *   - Does NOT rely solely on colour to communicate state
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

import { useState, useCallback } from 'react';

interface ActionCardProps {
  /** The question or prompt to display above the options */
  question?: string;
  /** The options the customer can choose from */
  options: string[];
  /** Called when the customer selects an option */
  onSelect: (option: string) => void;
  /** Whether the card is disabled (e.g. while processing) */
  disabled?: boolean;
  /** Whether the card has already been answered (shows selected state, no further interaction) */
  answered?: boolean;
  /** The option that was selected (for answered state) */
  selectedOption?: string;
}

export default function ActionCard({
  question,
  options,
  onSelect,
  disabled = false,
  answered = false,
  selectedOption,
}: ActionCardProps) {
  const [pendingOption, setPendingOption] = useState<string | null>(null);

  const handleSelect = useCallback((option: string) => {
    if (disabled || answered) return;
    setPendingOption(option);
    // Small delay so the customer sees the selection before submission
    setTimeout(() => {
      onSelect(option);
    }, 120);
  }, [disabled, answered, onSelect]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, option: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelect(option);
    }
  }, [handleSelect]);

  return (
    <div
      className="mt-2 rounded-lg border border-border bg-card overflow-hidden"
      role="group"
      aria-label={question ?? 'Choose an option'}
    >
      {question && (
        <div className="px-3 py-2 border-b border-border">
          <p className="text-xs font-medium text-muted-foreground">{question}</p>
        </div>
      )}
      <div className="flex flex-col divide-y divide-border">
        {options.map((option) => {
          const isSelected = answered
            ? option === selectedOption
            : option === pendingOption;

          return (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(option)}
              onKeyDown={(e) => handleKeyDown(e, option)}
              disabled={disabled || answered}
              aria-pressed={isSelected}
              className={[
                'w-full text-left px-3 py-3 text-sm transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
                'min-h-[44px] flex items-center gap-2',
                answered
                  ? isSelected
                    ? 'bg-primary/10 text-foreground font-medium cursor-default'
                    : 'text-muted-foreground cursor-default opacity-50'
                  : isSelected
                  ? 'bg-primary/10 text-foreground font-medium'
                  : 'text-foreground hover:bg-muted active:bg-primary/10 cursor-pointer',
                disabled && !answered ? 'opacity-50 cursor-not-allowed' : '',
              ].join(' ')}
            >
              {/* Selection indicator — not colour-only */}
              <span
                className={[
                  'shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors',
                  isSelected
                    ? 'border-primary bg-primary'
                    : 'border-border bg-background',
                ].join(' ')}
                aria-hidden="true"
              >
                {isSelected && (
                  <svg
                    viewBox="0 0 8 8"
                    fill="none"
                    className="w-2 h-2"
                    aria-hidden="true"
                  >
                    <path
                      d="M1.5 4L3 5.5L6.5 2"
                      stroke="hsl(var(--primary-foreground))"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
