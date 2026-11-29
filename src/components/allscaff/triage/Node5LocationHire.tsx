import { useState } from 'react';
import { MapPin, Clock } from 'lucide-react';
import type { HireDuration } from './types';
import { isValidOutwardPostcode, isInServiceArea } from './types';
import TriageOptionCard from './TriageOptionCard';
import TriageNav from './TriageNav';

interface Props {
  postcode: string;
  hireDuration: HireDuration;
  onChangePostcode: (v: string) => void;
  onChangeHireDuration: (v: HireDuration) => void;
  onBack: () => void;
  onContinue: () => void;
}

const HIRE_OPTIONS: Array<{ id: NonNullable<HireDuration>; label: string; sublabel?: string }> = [
  { id: 'standard-6-weeks', label: 'Standard 6 Weeks', sublabel: 'Typical domestic project' },
  { id: '8-12-weeks', label: '8–12 Weeks', sublabel: 'Larger renovation or conversion' },
  { id: 'longer-tbc', label: 'Longer / To Be Confirmed', sublabel: 'Major project or commercial works' },
];

export default function Node5LocationHire({
  postcode,
  hireDuration,
  onChangePostcode,
  onChangeHireDuration,
  onBack,
  onContinue,
}: Props) {
  const [touched, setTouched] = useState(false);

  const cleaned = postcode.trim().toUpperCase();
  const isValid = isValidOutwardPostcode(cleaned);
  const inArea = isValid && isInServiceArea(cleaned);
  const showError = touched && postcode.trim().length > 0 && !isValid;
  const showOutOfArea = touched && isValid && !inArea;

  const canContinue = isValid && hireDuration !== null;

  return (
    <div>
      <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        Location and hire duration
      </h2>
      <p className="text-sm text-muted-foreground mb-6">
        Enter the outward postcode of the site and your expected hire period.
      </p>

      {/* Postcode */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
          Site postcode (outward code)
        </legend>
        <div className="flex flex-col gap-1.5">
          <input
            type="text"
            value={postcode}
            onChange={(e) => onChangePostcode(e.target.value.toUpperCase())}
            onBlur={() => setTouched(true)}
            placeholder="e.g. DA1, BR2, SE9"
            maxLength={4}
            className={`w-full max-w-xs rounded-lg border bg-card px-4 py-2.5 text-sm font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors ${
              showError || showOutOfArea ? 'border-destructive' : 'border-border'
            }`}
            aria-describedby={showError ? 'postcode-error' : showOutOfArea ? 'postcode-area-error' : undefined}
            aria-invalid={showError || showOutOfArea}
          />
          {showError && (
            <p id="postcode-error" className="text-xs text-destructive" role="alert">
              Please enter a valid outward postcode (e.g. DA1, BR2, SE9).
            </p>
          )}
          {showOutOfArea && (
            <p id="postcode-area-error" className="text-xs text-warning" role="alert">
              This postcode area may be outside our standard service area. We cover DA, BR, SE, ME, TN, RM, E, SW and CR. Please continue — our team will confirm coverage.
            </p>
          )}
          {isValid && inArea && (
            <p className="text-xs text-success flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Within our service area
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Enter the outward code only — the first part of the postcode (e.g. DA1, not DA1 2AB). We do not use this to identify the exact highway authority.
          </p>
        </div>
      </fieldset>

      {/* Hire duration */}
      <fieldset className="mb-2">
        <legend className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" aria-hidden="true" />
          Expected hire duration
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {HIRE_OPTIONS.map((opt) => (
            <TriageOptionCard
              key={opt.id}
              id={opt.id}
              label={opt.label}
              sublabel={opt.sublabel}
              selected={hireDuration === opt.id}
              onClick={(id) => onChangeHireDuration(id as HireDuration)}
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
