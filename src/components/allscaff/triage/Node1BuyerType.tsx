import { Home, HardHat, Building2 } from 'lucide-react';
import type { BuyerType } from './types';
import TriageOptionCard from './TriageOptionCard';
import TriageNav from './TriageNav';

interface Props {
  value: BuyerType;
  onChange: (v: BuyerType) => void;
  onContinue: () => void;
}

const OPTIONS: Array<{ id: BuyerType & string; label: string; sublabel: string; icon: typeof Home }> = [
  {
    id: 'homeowner',
    label: 'Domestic Homeowner',
    sublabel: 'House, flat or residential property',
    icon: Home,
  },
  {
    id: 'trade',
    label: 'Trade Subcontractor',
    sublabel: 'Roofer, builder or solar installer',
    icon: HardHat,
  },
  {
    id: 'commercial',
    label: 'Commercial / Main Contractor / FM',
    sublabel: 'Main contractor, facilities management or commercial client',
    icon: Building2,
  },
];

export default function Node1BuyerType({ value, onChange, onContinue }: Props) {
  return (
    <div>
      <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        Who are you?
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        Select the option that best describes you. This helps us tailor the assessment to your project.
      </p>
      <div className="grid grid-cols-1 gap-3">
        {OPTIONS.map((opt) => (
          <TriageOptionCard
            key={opt.id}
            id={opt.id}
            label={opt.label}
            sublabel={opt.sublabel}
            icon={opt.icon}
            selected={value === opt.id}
            onClick={(id) => onChange(id as BuyerType)}
          />
        ))}
      </div>
      <TriageNav
        showBack={false}
        onContinue={value ? onContinue : undefined}
        continueDisabled={!value}
      />
    </div>
  );
}
