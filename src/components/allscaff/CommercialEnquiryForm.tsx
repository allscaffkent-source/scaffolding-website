import { useState, type FormEvent } from 'react';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

type Status = 'idle' | 'sending' | 'success' | 'error';

const PROJECT_TYPES = [
  'New build residential',
  'New build commercial',
  'Refurbishment / renovation',
  'Cladding / external wall insulation',
  'Roofing',
  'Structural repairs',
  'Industrial / warehouse',
  'Retail / hospitality fit-out',
  'Housing association / social housing',
  'Infrastructure / civil engineering',
  'Other commercial',
];

const CONTRACT_VALUES = [
  'Under £10,000',
  '£10,000–£25,000',
  '£25,000–£50,000',
  '£50,000–£100,000',
  '£100,000–£250,000',
  'Over £250,000',
  'Not yet determined',
];

const DURATIONS = [
  'Under 1 week',
  '1–4 weeks',
  '1–3 months',
  '3–6 months',
  '6–12 months',
  'Over 12 months',
];

const ROLES = [
  'Main contractor',
  'Project manager',
  'Quantity surveyor',
  'Architect / designer',
  'Facilities manager',
  'Property developer',
  'Housing association officer',
  'Other',
];

export default function CommercialEnquiryForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [designRequired, setDesignRequired] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body: Record<string, string> = {};
    fd.forEach((v, k) => { body[k] = String(v).trim(); });
    body.designRequired = designRequired;

    const required = ['contactName', 'companyName', 'role', 'email', 'phone', 'projectAddress', 'projectType'];
    const missing = required.filter((k) => !body[k]);
    if (missing.length > 0) {
      setStatus('error');
      setErrorMsg('Please complete all required fields.');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact/commercial-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json() as { success: boolean; error?: string };
      if (json.success) {
        setStatus('success');
        (e.target as HTMLFormElement).reset();
        setDesignRequired('');
      } else {
        throw new Error(json.error ?? 'Something went wrong.');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  const inputCls = 'w-full bg-card border border-border text-foreground placeholder-muted-foreground rounded px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors';
  const labelCls = 'block text-sm font-medium text-muted-foreground mb-1.5';

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
        <CheckCircle className="w-12 h-12 text-primary" />
        <h3 className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
          Enquiry received
        </h3>
        <p className="text-muted-foreground max-w-sm">
          A member of our commercial team will contact you within 4 working hours. For urgent projects, call us directly on 07956 491594.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />

      {/* Pre-qualification: contact */}
      <div className="pb-2 border-b border-border">
        <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-4">Your details</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="ce-contactName" className={labelCls}>Contact name <span className="text-primary">*</span></label>
            <input id="ce-contactName" name="contactName" type="text" required placeholder="First and last name" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ce-companyName" className={labelCls}>Company name <span className="text-primary">*</span></label>
            <input id="ce-companyName" name="companyName" type="text" required placeholder="Your company" className={inputCls} />
          </div>
        </div>
        <div className="mt-5">
          <label htmlFor="ce-role" className={labelCls}>Your role <span className="text-primary">*</span></label>
          <select id="ce-role" name="role" required className={inputCls}>
            <option value="">Select your role…</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
          <div>
            <label htmlFor="ce-email" className={labelCls}>Email address <span className="text-primary">*</span></label>
            <input id="ce-email" name="email" type="email" required placeholder="your@email.com" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ce-phone" className={labelCls}>Phone number <span className="text-primary">*</span></label>
            <input id="ce-phone" name="phone" type="tel" required placeholder="07xxx xxxxxx" className={inputCls} />
          </div>
        </div>
      </div>

      {/* Project scope */}
      <div className="pb-2 border-b border-border">
        <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-4">Project details</p>
        <div>
          <label htmlFor="ce-projectAddress" className={labelCls}>Project address <span className="text-primary">*</span></label>
          <input id="ce-projectAddress" name="projectAddress" type="text" required placeholder="Street, town, postcode" className={inputCls} />
        </div>
        <div className="mt-5">
          <label htmlFor="ce-projectType" className={labelCls}>Project type <span className="text-primary">*</span></label>
          <select id="ce-projectType" name="projectType" required className={inputCls}>
            <option value="">Select project type…</option>
            {PROJECT_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
          <div>
            <label htmlFor="ce-contractValue" className={labelCls}>Approximate contract value</label>
            <select id="ce-contractValue" name="contractValue" className={inputCls}>
              <option value="">Select range…</option>
              {CONTRACT_VALUES.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ce-duration" className={labelCls}>Expected duration</label>
            <select id="ce-duration" name="duration" className={inputCls}>
              <option value="">Select duration…</option>
              {DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
          <div>
            <label htmlFor="ce-startDate" className={labelCls}>Target start date</label>
            <input id="ce-startDate" name="startDate" type="date" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ce-height" className={labelCls}>Number of storeys / max height</label>
            <input id="ce-height" name="height" type="text" placeholder="e.g. 4 storeys / 14m" className={inputCls} />
          </div>
        </div>
      </div>

      {/* Access & design */}
      <div>
        <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-4">Access &amp; design</p>
        <div>
          <label className={labelCls}>Scaffolding design / loading calculations required?</label>
          <div className="flex gap-3 mt-1">
            {['Yes', 'No', 'Not sure'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDesignRequired(opt)}
                className={[
                  'flex-1 py-2.5 rounded border text-sm font-medium transition-colors',
                  designRequired === opt
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary hover:text-primary',
                ].join(' ')}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-5">
          <label htmlFor="ce-accessNotes" className={labelCls}>Access restrictions or special requirements</label>
          <textarea id="ce-accessNotes" name="accessNotes" rows={3} placeholder="Confined site, live traffic management, listed building, BREEAM requirements, etc." className={inputCls} />
        </div>
        <div className="mt-5">
          <label htmlFor="ce-hearAboutUs" className={labelCls}>How did you hear about us?</label>
          <input id="ce-hearAboutUs" name="hearAboutUs" type="text" placeholder="e.g. Google, recommendation, previous project" className={inputCls} />
        </div>
      </div>

      {status === 'error' && (
        <div className="flex items-start gap-2 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{errorMsg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-4 rounded-lg hover:bg-accent transition-colors disabled:opacity-60 text-base"
      >
        {status === 'sending' ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</>
        ) : (
          'Submit commercial enquiry'
        )}
      </button>

      <p className="text-xs text-muted-foreground text-center">
        We respond to commercial enquiries within 4 working hours. For urgent projects call 07956 491594.
      </p>
    </form>
  );
}
