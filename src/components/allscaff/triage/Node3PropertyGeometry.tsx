import type { PropertyType, Storeys, Elevations } from './types';
import TriageOptionCard from './TriageOptionCard';
import TriageNav from './TriageNav';
import { Home, Building2 } from 'lucide-react';

interface Props {
  propertyType: PropertyType;
  storeys: Storeys;
  elevations: Elevations;
  onChangePropertyType: (v: PropertyType) => void;
  onChangeStoreys: (v: Storeys) => void;
  onChangeElevations: (v: Elevations) => void;
  onBack: () => void;
  onContinue: () => void;
}

const PROPERTY_TYPES: Array<{ id: NonNullable<PropertyType>; label: string; sublabel?: string }> = [
  { id: 'terraced', label: 'Terraced', sublabel: 'Mid or end-of-terrace house' },
  { id: 'semi-detached', label: 'Semi-Detached', sublabel: 'Pair of houses sharing one wall' },
  { id: 'detached', label: 'Detached', sublabel: 'Standalone house' },
  { id: 'bungalow', label: 'Bungalow', sublabel: 'Single-storey dwelling' },
  { id: 'commercial-industrial', label: 'Commercial / Industrial', sublabel: 'Office, retail, warehouse or factory' },
];

const STOREYS: Array<{ id: NonNullable<Storeys>; label: string; sublabel?: string }> = [
  { id: '1', label: '1 Storey', sublabel: 'Bungalow or single-storey extension' },
  { id: '2', label: '2 Storeys', sublabel: 'Standard house height' },
  { id: '3', label: '3 Storeys', sublabel: 'Tall townhouse or three-floor building' },
  { id: '4+', label: '4 Storeys or More', sublabel: 'High-rise or commercial building' },
];

const ELEVATIONS: Array<{ id: NonNullable<Elevations>; label: string; sublabel?: string }> = [
  { id: '1', label: '1 Elevation', sublabel: 'Front or rear only' },
  { id: '2', label: '2 Elevations', sublabel: 'Front and rear, or side and rear' },
  { id: '3', label: '3 Elevations', sublabel: 'Three sides of the building' },
  { id: 'full-4-side', label: 'Full 4-Side Wrap', sublabel: 'All four elevations' },
];

export default function Node3PropertyGeometry({
  propertyType,
  storeys,
  elevations,
  onChangePropertyType,
  onChangeStoreys,
  onChangeElevations,
  onBack,
  onContinue,
}: Props) {
  const canContinue = propertyType !== null && storeys !== null && elevations !== null;

  return (
    <div>
      <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        Tell us about the property
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        These details help us assess the scaffold configuration required.
      </p>

      {/* Property type */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Home className="w-4 h-4 text-primary" aria-hidden="true" />
          Property type
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PROPERTY_TYPES.map((opt) => (
            <TriageOptionCard
              key={opt.id}
              id={opt.id}
              label={opt.label}
              sublabel={opt.sublabel}
              selected={propertyType === opt.id}
              onClick={(id) => onChangePropertyType(id as PropertyType)}
            />
          ))}
        </div>
      </fieldset>

      {/* Storeys */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-primary" aria-hidden="true" />
          Number of storeys
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STOREYS.map((opt) => (
            <TriageOptionCard
              key={opt.id}
              id={opt.id}
              label={opt.label}
              sublabel={opt.sublabel}
              selected={storeys === opt.id}
              onClick={(id) => onChangeStoreys(id as Storeys)}
            />
          ))}
        </div>
      </fieldset>

      {/* Elevations */}
      <fieldset className="mb-2">
        <legend className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-primary" aria-hidden="true" />
          Number of elevations requiring scaffold
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ELEVATIONS.map((opt) => (
            <TriageOptionCard
              key={opt.id}
              id={opt.id}
              label={opt.label}
              sublabel={opt.sublabel}
              selected={elevations === opt.id}
              onClick={(id) => onChangeElevations(id as Elevations)}
            />
          ))}
        </div>
      </fieldset>

      <TriageNav
        onBack={onBack}
        onContinue={canContinue ? onContinue : undefined}
        continueDisabled={!canContinue}
      />
    </div>
  );
}
