'use client';
import { useState } from 'react';
import { ArrowRight, Phone } from 'lucide-react';

const JOB_TYPES = [
  { id: 'chimney',    label: 'Chimney Stack',           kentRange: '£550–£850',    londonRange: '£650–£1,000'  },
  { id: 'single',     label: 'Single Elevation',         kentRange: '£650–£950',    londonRange: '£750–£1,100'  },
  { id: 'semi',       label: '3-Bed Semi Wrap',          kentRange: '£1,150–£1,650', londonRange: '£1,350–£1,900' },
  { id: 'detached',   label: '4-Bed Detached Wrap',      kentRange: '£1,650–£2,500+', londonRange: '£1,900–£2,900+' },
  { id: 'conservatory', label: 'Conservatory Bridge',   kentRange: '£850–£1,350',  londonRange: '£950–£1,500'  },
  { id: 'temproof',   label: 'Temporary Tin Roof',       kentRange: 'From £2,750+', londonRange: 'From £3,200+' },
] as const;

type JobId = typeof JOB_TYPES[number]['id'];
type LocationId = 'kent' | 'london';

type CallbackStatus = 'idle' | 'submitting' | 'sent' | 'error';

export default function ScaffoldingCostEstimator() {
  const [job, setJob] = useState<JobId | null>(null);
  const [location, setLocation] = useState<LocationId | null>(null);
  const [cbName, setCbName] = useState('');
  const [cbTel, setCbTel] = useState('');
  const [cbPostcode, setCbPostcode] = useState('');
  const [cbStatus, setCbStatus] = useState<CallbackStatus>('idle');

  const selected = JOB_TYPES.find((j) => j.id === job);
  const priceRange = selected
    ? location === 'london'
      ? selected.londonRange
      : selected.kentRange
    : null;

  const whatsappText = selected && location
    ? encodeURIComponent(
        `Hello, I'd like a quote for ${selected.label} scaffolding in ${location === 'london' ? 'South East London' : 'Kent'}. Guide price I saw: ${priceRange} (ex. VAT).`
      )
    : encodeURIComponent('Hello, I would like a scaffolding quote.');

  const emailSubject = selected && location
    ? encodeURIComponent(`Scaffolding Quote — ${selected.label} — ${location === 'london' ? 'SE London' : 'Kent'}`)
    : encodeURIComponent('Scaffolding Quote Enquiry');

  const emailBody = selected && location
    ? encodeURIComponent(
        `Hi,\n\nI'd like a quote for ${selected.label} scaffolding in ${location === 'london' ? 'South East London' : 'Kent'}.\n\nGuide price I saw on your website: ${priceRange} (ex. VAT).\n\nPlease could you get back to me with a firm quote?\n\nThanks`
      )
    : encodeURIComponent('Hi,\n\nI would like a scaffolding quote.\n\nThanks');

  async function handleCallback(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cbName.trim() || !cbTel.trim() || !cbPostcode.trim()) return;
    setCbStatus('submitting');
    try {
      const jobLabel = JOB_TYPES.find((j) => j.id === job)?.label ?? job ?? 'Not specified';
      const locationLabel = location === 'london' ? 'Central / Inner London' : 'Kent & SE London Borders';
      const body = {
        name: cbName.trim(),
        phone: cbTel.trim(),
        message: `Callback request from cost estimator.
Job type: ${jobLabel}
Location: ${locationLabel}
Guide price seen: ${priceRange ?? 'N/A'}
Postcode: ${cbPostcode.trim()}`,
      };
      const res = await fetch('/api/contact/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setCbStatus(res.ok ? 'sent' : 'error');
    } catch {
      setCbStatus('error');
    }
  }

  return (
    <section
      className="py-20 bg-card border-y border-border"
      aria-label="Instant scaffolding cost estimator"
      id="cost-estimator"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
          <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Free Instant Estimate</span>
        </div>
        <h2
          className="text-3xl md:text-4xl font-extrabold text-foreground mb-3 leading-tight"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          Instant Scaffolding Cost Estimator
        </h2>
        <p className="text-muted-foreground text-base leading-relaxed mb-10 max-w-2xl">
          Select your job type and location to see our 2026 guide price range. All prices are ex. VAT and based on a standard domestic property — call us for a free, no-obligation firm quote.
        </p>

        {/* Step 1 — Job type */}
        <fieldset className="mb-8">
          <legend className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
            Step 1 — Select job type
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {JOB_TYPES.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => setJob(j.id)}
                aria-pressed={job === j.id}
                className={`text-left px-4 py-4 rounded-lg border text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  job === j.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border text-foreground hover:border-primary hover:text-primary'
                }`}
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {j.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Step 2 — Location */}
        <fieldset className="mb-10">
          <legend className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
            Step 2 — Select location
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
            {([
              { id: 'kent' as LocationId, label: 'Kent & SE London Borders' },
              { id: 'london' as LocationId, label: 'Central / Inner London' },
            ] as const).map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setLocation(loc.id)}
                aria-pressed={location === loc.id}
                className={`text-left px-4 py-4 rounded-lg border text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  location === loc.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background border-border text-foreground hover:border-primary hover:text-primary'
                }`}
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {loc.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Result */}
        {priceRange ? (
          <div
            className="rounded-lg border border-primary/40 bg-primary/10 p-6 mb-8"
            role="status"
            aria-live="polite"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
              2026 Guide Price (Ex. VAT)
            </p>
            <p
              className="text-4xl md:text-5xl font-extrabold text-foreground mb-3 leading-none"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {priceRange}
            </p>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              For <strong className="text-foreground">{selected?.label}</strong> in{' '}
              <strong className="text-foreground">
                {location === 'london' ? 'Central / Inner London' : 'Kent & SE London Borders'}
              </strong>. Guide prices only — actual cost depends on property size, access, and hire period. Call for a free firm quote.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/447956491594?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
              >
                Send via WhatsApp <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={`mailto:enquiries@allscaff.uk?subject=${emailSubject}&body=${emailBody}`}
                className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded text-sm hover:border-primary hover:text-primary transition-colors"
              >
                Send via Email
              </a>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-background p-6 mb-8 text-muted-foreground text-sm">
            Select a job type and location above to see your guide price.
          </div>
        )}

        {/* Callback facility */}
        {priceRange && (
          <div className="rounded-lg border border-border bg-background p-6 mb-8">
            <h3
              className="text-base font-bold text-foreground mb-1"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Request a Callback
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Leave your details and we'll call you back with a firm quote for your {JOB_TYPES.find((j) => j.id === job)?.label ?? 'project'}.
            </p>
            {cbStatus === 'sent' ? (
              <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                Thanks — we'll call you back shortly.
              </p>
            ) : (
              <form onSubmit={handleCallback} className="flex flex-col sm:flex-row gap-3 flex-wrap">
                <input
                  type="text"
                  placeholder="Your name"
                  value={cbName}
                  onChange={(e) => setCbName(e.target.value)}
                  required
                  className="flex-1 min-w-[140px] bg-card border border-border rounded px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  aria-label="Your name"
                />
                <input
                  type="tel"
                  placeholder="Telephone number"
                  value={cbTel}
                  onChange={(e) => setCbTel(e.target.value)}
                  required
                  className="flex-1 min-w-[140px] bg-card border border-border rounded px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  aria-label="Telephone number"
                />
                <input
                  type="text"
                  placeholder="Project postcode"
                  value={cbPostcode}
                  onChange={(e) => setCbPostcode(e.target.value)}
                  required
                  className="w-32 bg-card border border-border rounded px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  aria-label="Project postcode"
                />
                <button
                  type="submit"
                  disabled={cbStatus === 'submitting'}
                  className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-2.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  <Phone className="w-4 h-4" />
                  {cbStatus === 'submitting' ? 'Sending…' : 'Request a Callback'}
                </button>
                {cbStatus === 'error' && (
                  <p className="w-full text-xs text-destructive mt-1">Something went wrong — please call us on 07956 491594.</p>
                )}
              </form>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Prices are guide estimates only and do not constitute a quotation. All prices exclude VAT. For a free, no-obligation firm quote call{' '}
          <a href="tel:07956491594" className="text-primary hover:underline">07956 491594</a>.
        </p>

      </div>
    </section>
  );
}
