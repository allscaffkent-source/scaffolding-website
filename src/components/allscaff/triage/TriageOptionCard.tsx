import type { LucideIcon } from 'lucide-react';

interface Props {
  id: string;
  label: string;
  sublabel?: string;
  icon?: LucideIcon;
  selected?: boolean;
  onClick: (id: string) => void;
}

export default function TriageOptionCard({ id, label, sublabel, icon: Icon, selected, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={() => onClick(id)}
      className={`w-full text-left rounded-lg border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        selected
          ? 'border-primary bg-primary/10 text-foreground'
          : 'border-border bg-card text-foreground hover:border-primary/60 hover:bg-card/80'
      }`}
      aria-pressed={selected}
    >
      <div className="flex items-center gap-3">
        {Icon && (
          <Icon
            className={`w-5 h-5 shrink-0 ${selected ? 'text-primary' : 'text-primary/70'}`}
            aria-hidden="true"
          />
        )}
        <div className="min-w-0">
          <p className="font-semibold text-sm leading-snug">{label}</p>
          {sublabel && <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{sublabel}</p>}
        </div>
        {selected && (
          <svg className="w-4 h-4 text-primary ml-auto shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </button>
  );
}
