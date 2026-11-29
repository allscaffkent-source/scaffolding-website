import type { AccessFlags } from './types';
import TriageNav from './TriageNav';
import { AlertTriangle, CheckSquare, Square } from 'lucide-react';

interface Props {
  flags: AccessFlags;
  onChange: (flags: AccessFlags) => void;
  onBack: () => void;
  onContinue: () => void;
}

interface FlagOption {
  key: keyof AccessFlags;
  label: string;
  sublabel: string;
  warningIfTrue?: boolean;
}

const FLAG_OPTIONS: FlagOption[] = [
  {
    key: 'isChimneyRidgeSaddle',
    label: 'Shared mid-terrace ridge chimney',
    sublabel: 'The chimney sits on the shared ridge of a terrace — a saddle scaffold may be required.',
    warningIfTrue: true,
  },
  {
    key: 'isConservatoryBridge',
    label: 'Conservatory or fragile-roof lattice bridge required',
    sublabel: 'The scaffold must bridge over a conservatory or other fragile roof structure.',
    warningIfTrue: true,
  },
  {
    key: 'isNoSideAlley',
    label: 'Rear access restricted — no side alley',
    sublabel: 'There is no side passage to the rear of the property.',
  },
  {
    key: 'isHighwayInvolvement',
    label: 'Scaffold touches or overhangs a public footpath or highway',
    sublabel: 'The scaffold will encroach on a public pavement, road or verge.',
    warningIfTrue: true,
  },
  {
    key: 'isTfLRedRoute',
    label: 'Location on a TfL Red Route',
    sublabel: 'The property is on or adjacent to a Transport for London Red Route.',
    warningIfTrue: true,
  },
];

export default function Node4AccessTriage({ flags, onChange, onBack, onContinue }: Props) {
  function toggle(key: keyof AccessFlags) {
    onChange({ ...flags, [key]: !flags[key] });
  }

  const hasPoaFlag =
    flags.isChimneyRidgeSaddle ||
    flags.isConservatoryBridge ||
    flags.isHighwayInvolvement ||
    flags.isTfLRedRoute;

  return (
    <div>
      <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        Access and obstacle check
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        Tick any conditions that apply to this project. These factors affect the assessment pathway.
      </p>

      <div className="space-y-3">
        {FLAG_OPTIONS.map((opt) => {
          const checked = flags[opt.key];
          const showWarning = checked && opt.warningIfTrue;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => toggle(opt.key)}
              className={`w-full text-left rounded-lg border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                checked
                  ? showWarning
                    ? 'border-warning/60 bg-warning/5'
                    : 'border-primary/60 bg-primary/5'
                  : 'border-border bg-card hover:border-border/80'
              }`}
              aria-pressed={checked}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0">
                  {checked ? (
                    <CheckSquare className={`w-5 h-5 ${showWarning ? 'text-warning' : 'text-primary'}`} aria-hidden="true" />
                  ) : (
                    <Square className="w-5 h-5 text-muted-foreground/50" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground leading-snug">{opt.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{opt.sublabel}</p>
                  {showWarning && (
                    <p className="text-xs text-warning mt-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                      This may require a manual assessment
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {hasPoaFlag && (
        <div className="mt-4 rounded-lg border border-warning/40 bg-warning/5 p-4">
          <p className="text-sm text-warning font-medium flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            One or more access conditions you have selected will route this project to a manual assessment. Continue to receive your project reference and submit your enquiry.
          </p>
        </div>
      )}

      <TriageNav onBack={onBack} onContinue={onContinue} />
    </div>
  );
}
