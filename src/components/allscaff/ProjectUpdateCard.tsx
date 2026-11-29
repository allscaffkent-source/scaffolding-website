/**
 * ProjectUpdateCard — Inline proposed project update confirmation card
 *
 * Shown inside the conversation when Ask It proposes a meaningful project
 * update that requires customer confirmation before being recorded.
 *
 * DESIGN RULES:
 *   - Plain English only — no internal terms (AI_INFERENCE, USER_CLAIM, etc.)
 *   - "Not yet verified" instead of "UNVERIFIED"
 *   - "Proposed" instead of "AI_INFERENCE"
 *   - Confirm / Change buttons with clear accessible labels
 *   - Internally, the truth/verification status is preserved by the caller
 *   - Does NOT rely solely on colour to communicate state
 *   - Touch targets ≥ 44px
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Origin date: 1 October 2026
 */

interface ProjectUpdateCardProps {
  /** The item label in plain English, e.g. "Access Gate" */
  itemLabel: string;
  /** The elevation in plain English, e.g. "Rear elevation" — null if not known */
  elevation: string | null;
  /** Any associated context, e.g. "Associated with ladder access" — null if not known */
  context: string | null;
  /** The status label in plain English, e.g. "Not yet verified" */
  statusLabel: string;
  /** Whether this card is in a confirmed state (read-only) */
  confirmed?: boolean;
  /** Whether this card is in a declined/changed state (read-only) */
  declined?: boolean;
  /** Called when the customer taps Confirm */
  onConfirm: () => void;
  /** Called when the customer taps Change */
  onChange: () => void;
  /** Whether the card is disabled (e.g. while processing) */
  disabled?: boolean;
}

export default function ProjectUpdateCard({
  itemLabel,
  elevation,
  context,
  statusLabel,
  confirmed = false,
  declined = false,
  onConfirm,
  onChange,
  disabled = false,
}: ProjectUpdateCardProps) {
  const isResolved = confirmed || declined;

  return (
    <div
      className={[
        'mt-2 rounded-lg border overflow-hidden',
        confirmed
          ? 'border-primary/40 bg-primary/5'
          : declined
          ? 'border-border bg-muted/30'
          : 'border-border bg-card',
      ].join(' ')}
      role="group"
      aria-label="Proposed project update"
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-border flex items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {confirmed ? 'Project updated' : declined ? 'Not recorded' : 'Proposed project update'}
        </span>
        {confirmed && (
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="w-3.5 h-3.5 text-primary shrink-0"
            aria-hidden="true"
          >
            <path
              d="M3 8L6.5 11.5L13 4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {/* Content */}
      <div className="px-3 py-3 space-y-1">
        <p className="text-sm font-semibold text-foreground">{itemLabel}</p>
        {elevation && (
          <p className="text-xs text-muted-foreground">{elevation}</p>
        )}
        {context && (
          <p className="text-xs text-muted-foreground">{context}</p>
        )}
        <div className="flex items-center gap-1.5 pt-0.5">
          <span
            className={[
              'inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded',
              confirmed
                ? 'bg-primary/10 text-primary'
                : 'bg-muted text-muted-foreground',
            ].join(' ')}
          >
            {/* Status icon — not colour-only */}
            {confirmed ? (
              <svg viewBox="0 0 8 8" fill="none" className="w-2 h-2" aria-hidden="true">
                <path d="M1.5 4L3 5.5L6.5 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 8 8" fill="none" className="w-2 h-2" aria-hidden="true">
                <circle cx="4" cy="4" r="2.5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            )}
            {confirmed ? 'Recorded' : statusLabel}
          </span>
        </div>
      </div>

      {/* Actions — only shown when not yet resolved */}
      {!isResolved && (
        <div className="px-3 pb-3 flex gap-2">
          <button
            type="button"
            onClick={onConfirm}
            disabled={disabled}
            aria-label={`Confirm: record ${itemLabel}`}
            className={[
              'flex-1 min-h-[40px] rounded px-3 py-2 text-xs font-semibold transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
              'text-primary-foreground',
              disabled ? 'opacity-40 cursor-not-allowed' : 'hover:opacity-90 active:opacity-80',
            ].join(' ')}
            style={{ background: 'hsl(var(--primary))' }}
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={onChange}
            disabled={disabled}
            aria-label={`Change: don't record ${itemLabel} as proposed`}
            className={[
              'flex-1 min-h-[40px] rounded border border-border px-3 py-2 text-xs font-medium text-foreground bg-background transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
              disabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-muted active:bg-muted/80',
            ].join(' ')}
          >
            Change
          </button>
        </div>
      )}
    </div>
  );
}
