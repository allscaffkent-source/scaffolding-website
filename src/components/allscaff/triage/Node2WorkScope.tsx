import {
  Wrench,
  Flame,
  ArrowUpFromLine,
  PaintBucket,
  Sun,
  Tent,
  Building2,
  Zap,
  HelpCircle,
  Home,
} from 'lucide-react';
import type { WorkScope } from './types';
import TriageOptionCard from './TriageOptionCard';
import TriageNav from './TriageNav';

interface Props {
  value: WorkScope;
  onChange: (v: WorkScope) => void;
  onBack: () => void;
  onContinue: () => void;
}

const OPTIONS: Array<{ id: NonNullable<WorkScope>; label: string; sublabel?: string; icon: typeof Wrench }> = [
  { id: 'roof-repairs', label: 'Roof Repairs', sublabel: 'Re-roofing, felt, tiles, slates', icon: Home },
  { id: 'chimney-stack', label: 'Chimney Stack Access', sublabel: 'Repoint, rebuild, cap or flash', icon: Flame },
  { id: 'loft-conversion', label: 'Loft Conversion', sublabel: 'Dormer, hip-to-gable or mansard', icon: ArrowUpFromLine },
  { id: 'rear-extension-rendering', label: 'Rear Extension / Rendering', sublabel: 'Extension, render coat or insulation', icon: Wrench },
  { id: 'exterior-painting', label: 'Exterior Painting', sublabel: 'Masonry, render or timber painting', icon: PaintBucket },
  { id: 'solar-panel', label: 'Solar Panel Installation', sublabel: 'PV panels or solar thermal', icon: Sun },
  { id: 'temporary-roof', label: 'Temporary Roof (Tin Hat)', sublabel: 'Weather protection during works', icon: Tent },
  { id: 'commercial-industrial', label: 'Commercial / Industrial Works', sublabel: 'Offices, retail, industrial units', icon: Building2 },
  { id: 'emergency', label: 'Emergency Make-Safe', sublabel: 'Storm damage or structural risk', icon: Zap },
  { id: 'other', label: 'Other / Not Sure', sublabel: 'Describe your project in the next step', icon: HelpCircle },
];

export default function Node2WorkScope({ value, onChange, onBack, onContinue }: Props) {
  return (
    <div>
      <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        What work is being carried out?
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        Select the primary scope of work. This determines the assessment pathway.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {OPTIONS.map((opt) => (
          <TriageOptionCard
            key={opt.id}
            id={opt.id}
            label={opt.label}
            sublabel={opt.sublabel}
            icon={opt.icon}
            selected={value === opt.id}
            onClick={(id) => onChange(id as WorkScope)}
          />
        ))}
      </div>
      <TriageNav
        onBack={onBack}
        onContinue={value ? onContinue : undefined}
        continueDisabled={!value}
      />
    </div>
  );
}
