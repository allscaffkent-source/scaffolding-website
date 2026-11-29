import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  onBack?: () => void;
  onContinue?: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  showBack?: boolean;
}

export default function TriageNav({
  onBack,
  onContinue,
  continueLabel = 'Continue',
  continueDisabled = false,
  showBack = true,
}: Props) {
  return (
    <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
      {showBack && onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </button>
      ) : (
        <span />
      )}
      {onContinue && (
        <button
          type="button"
          onClick={onContinue}
          disabled={continueDisabled}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {continueLabel}
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
