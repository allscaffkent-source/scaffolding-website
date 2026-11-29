import { useState } from 'react';
import { ChevronRight, ChevronLeft, Phone, CheckCircle } from 'lucide-react';
import { Link } from 'react-router';

type Stage = 1 | 2 | 3 | 4;

interface Selection {
  projectType: string;
  storeys: string;
  duration: string;
  location: string;
}

const projectTypes = [
  { id: 'chimney', label: 'Chimney repair / repoint', icon: '🧱', range: '£350 – £650' },
  { id: 'rear-extension', label: 'Rear extension / addition', icon: '🏠', range: '£600 – £1,200' },
  { id: 'full-house', label: 'Full house / all elevations', icon: '🏡', range: '£1,400 – £3,500' },
  { id: 'loft', label: 'Loft conversion', icon: '🔨', range: '£800 – £1,800' },
  { id: 'flat-roof', label: 'Flat roof access', icon: '📐', range: '£500 – £1,000' },
  { id: 'temp-roof', label: 'Temporary roof system', icon: '⛺', range: '£2,500 – £8,000+' },
  { id: 'commercial', label: 'Commercial building', icon: '🏢', range: 'POA' },
  { id: 'other', label: 'Other / not sure', icon: '❓', range: 'Free survey' },
];

const storeyOptions = [
  { id: '1', label: 'Single storey', sub: 'Up to approx 4m' },
  { id: '2', label: 'Two storeys', sub: 'Up to approx 8m' },
  { id: '3', label: 'Three storeys', sub: 'Up to approx 12m' },
  { id: '4+', label: 'Four storeys or more', sub: 'Commercial / high-rise' },
];

const durationOptions = [
  { id: '1-2w', label: '1–2 weeks', sub: 'Short repair or survey' },
  { id: '2-4w', label: '2–4 weeks', sub: 'Typical domestic project' },
  { id: '1-3m', label: '1–3 months', sub: 'Larger renovation' },
  { id: '3m+', label: '3 months or more', sub: 'Major project / commercial' },
];

const locationOptions = [
  { id: 'dartford', label: 'Dartford / Swanley' },
  { id: 'bexley', label: 'Bexley / Sidcup / Crayford' },
  { id: 'bromley', label: 'Bromley / Orpington / Beckenham' },
  { id: 'greenwich', label: 'Greenwich / Eltham / Blackheath' },
  { id: 'lewisham', label: 'Lewisham / Catford' },
  { id: 'medway', label: 'Medway / Chatham / Gillingham' },
  { id: 'gravesend', label: 'Gravesend / Northfleet' },
  { id: 'sevenoaks', label: 'Sevenoaks / Tonbridge' },
  { id: 'maidstone', label: 'Maidstone / surrounding area' },
  { id: 'croydon', label: 'Croydon / South London' },
  { id: 'other-kent', label: 'Other Kent location' },
];

function getIndicativeRange(sel: Partial<Selection>): string {
  if (!sel.projectType) return '';
  const pt = projectTypes.find((p) => p.id === sel.projectType);
  if (!pt) return '';
  if (pt.range === 'POA' || pt.range === 'Free survey') return pt.range;
  // Adjust for storeys
  if (sel.storeys === '3' || sel.storeys === '4+') {
    return pt.range.replace(/£([\d,]+)/g, (_, n) => `£${Math.round(parseInt(n.replace(',', '')) * 1.4).toLocaleString()}`);
  }
  return pt.range;
}

export default function QuotationCalculator() {
  const [stage, setStage] = useState<Stage>(1);
  const [selection, setSelection] = useState<Partial<Selection>>({});
  const [complete, setComplete] = useState(false);

  const progress = ((stage - 1) / 3) * 100;

  function handleProjectType(id: string) {
    setSelection((s) => ({ ...s, projectType: id }));
    setStage(2);
  }

  function handleStoreys(id: string) {
    setSelection((s) => ({ ...s, storeys: id }));
    setStage(3);
  }

  function handleDuration(id: string) {
    setSelection((s) => ({ ...s, duration: id }));
    setStage(4);
  }

  function handleLocation(id: string) {
    setSelection((s) => ({ ...s, location: id }));
    setComplete(true);
  }

  const indicativeRange = getIndicativeRange(selection);
  const selectedProject = projectTypes.find((p) => p.id === selection.projectType);

  if (complete) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center">
        <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
        <h3
          className="text-2xl font-bold text-foreground mb-2"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          Your Indicative Range
        </h3>
        {indicativeRange && indicativeRange !== 'POA' && indicativeRange !== 'Free survey' ? (
          <>
            <p className="text-4xl font-extrabold text-primary mb-2">{indicativeRange}</p>
            <p className="text-sm text-muted-foreground mb-6">
              Indicative range only — excludes VAT and council licence fees. Actual cost depends on site conditions.
            </p>
          </>
        ) : (
          <p className="text-muted-foreground mb-6">
            Your project requires a free site survey for an accurate quotation.
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="tel:07956491594"
            className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded-lg hover:bg-accent transition-colors"
          >
            <Phone className="w-4 h-4" />
            Call 07956 491594
          </a>
          <Link
            to="/#contact"
            className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-6 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors"
          >
            Get a Written Quote
          </Link>
        </div>
        <button
          onClick={() => { setStage(1); setSelection({}); setComplete(false); }}
          className="mt-4 text-sm text-muted-foreground hover:text-primary transition-colors underline"
        >
          Start again
        </button>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* Progress bar */}
      <div className="h-1.5 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="p-6 sm:p-8">
        {/* Stage indicator */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
            Step {stage} of 4
          </p>
          {stage > 1 && (
            <button
              onClick={() => setStage((s) => (s - 1) as Stage)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          )}
        </div>

        {/* Stage 1 — Project type */}
        {stage === 1 && (
          <>
            <h3
              className="text-xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              What type of scaffolding do you need?
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {projectTypes.map((pt) => (
                <button
                  key={pt.id}
                  onClick={() => handleProjectType(pt.id)}
                  className="flex flex-col items-center text-center gap-2 bg-background border border-border rounded-xl p-4 hover:border-primary hover:bg-muted transition-all group"
                >
                  <span className="text-2xl">{pt.icon}</span>
                  <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors leading-tight">{pt.label}</span>
                  <span className="text-xs text-primary font-bold">{pt.range}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Stage 2 — Storeys */}
        {stage === 2 && (
          <>
            <h3
              className="text-xl font-bold text-foreground mb-2"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              How many storeys is the building?
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              {selectedProject?.label} — {selectedProject?.range}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {storeyOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleStoreys(opt.id)}
                  className="flex items-center justify-between bg-background border border-border rounded-xl px-5 py-4 hover:border-primary hover:bg-muted transition-all group text-left"
                >
                  <div>
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">{opt.sub}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </>
        )}

        {/* Stage 3 — Duration */}
        {stage === 3 && (
          <>
            <h3
              className="text-xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              How long will the scaffold be needed?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {durationOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleDuration(opt.id)}
                  className="flex items-center justify-between bg-background border border-border rounded-xl px-5 py-4 hover:border-primary hover:bg-muted transition-all group text-left"
                >
                  <div>
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">{opt.sub}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </>
        )}

        {/* Stage 4 — Location */}
        {stage === 4 && (
          <>
            <h3
              className="text-xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Where is the property?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {locationOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleLocation(opt.id)}
                  className="flex items-center justify-between bg-background border border-border rounded-xl px-5 py-3 hover:border-primary hover:bg-muted transition-all group text-left"
                >
                  <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">{opt.label}</p>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
