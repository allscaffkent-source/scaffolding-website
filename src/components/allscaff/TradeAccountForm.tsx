import { useState, type FormEvent } from 'react';
import { CheckCircle, AlertCircle, Loader2, ChevronRight } from 'lucide-react';

type Status = 'idle' | 'sending' | 'success' | 'error';
type Step = 1 | 2 | 3;

const TRADE_TYPES = [
  'Builder / general contractor',
  'Roofer',
  'Bricklayer',
  'Plasterer / renderer',
  'Painter & decorator',
  'Solar panel installer',
  'Heat pump installer',
  'Property developer',
  'Housing association / local authority',
  'Facilities management',
  'Other trade',
];

const CREDIT_OPTIONS = [
  'Pay per job (no credit required)',
  '14-day credit terms',
  '30-day credit terms',
  '60-day credit terms',
];

const SPEND_OPTIONS = [
  'Under £500/month',
  '£500–£2,000/month',
  '£2,000–£5,000/month',
  '£5,000–£10,000/month',
  'Over £10,000/month',
];

export default function TradeAccountForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState<Record<string, string>>({});

  function handleStep1(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    fd.forEach((v, k) => { data[k] = String(v).trim(); });
    if (!data.contactName || !data.companyName || !data.tradeType) {
      setStatus('error');
      setErrorMsg('Please complete all required fields before continuing.');
      return;
    }
    setFormData((prev) => ({ ...prev, ...data }));
    setStatus('idle');
    setErrorMsg('');
    setStep(2);
  }

  function handleStep2(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    fd.forEach((v, k) => { data[k] = String(v).trim(); });
    if (!data.email || !data.phone || !data.address) {
      setStatus('error');
      setErrorMsg('Please complete all required fields before continuing.');
      return;
    }
    setFormData((prev) => ({ ...prev, ...data }));
    setStatus('idle');
    setErrorMsg('');
    setStep(3);
  }

  async function handleStep3(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    fd.forEach((v, k) => { data[k] = String(v).trim(); });
    if (!data.creditTerms) {
      setStatus('error');
      setErrorMsg('Please select your preferred credit terms.');
      return;
    }
    const body = { ...formData, ...data };
    setStatus('sending');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json() as { success: boolean; error?: string };
      if (json.success) {
        setStatus('success');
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
          Application received
        </h3>
        <p className="text-muted-foreground max-w-sm">
          Our accounts team will review your application within 2 working days and contact you to confirm your trade account.
        </p>
      </div>
    );
  }

  const stepLabels: Record<Step, string> = {
    1: 'Company details',
    2: 'Contact & address',
    3: 'Account preferences',
  };

  return (
    <div className="space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center gap-2">
        {([1, 2, 3] as Step[]).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={[
              'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors',
              step === s ? 'bg-primary text-primary-foreground' : step > s ? 'bg-primary/30 text-primary' : 'bg-muted text-muted-foreground',
            ].join(' ')}>
              {s}
            </div>
            <span className={['text-xs hidden sm:inline', step === s ? 'text-foreground font-medium' : 'text-muted-foreground'].join(' ')}>
              {stepLabels[s]}
            </span>
            {s < 3 && <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <form onSubmit={handleStep1} className="space-y-5" noValidate>
          <div>
            <label htmlFor="ta-contactName" className={labelCls}>Your name <span className="text-primary">*</span></label>
            <input id="ta-contactName" name="contactName" type="text" required defaultValue={formData.contactName ?? ''} placeholder="First and last name" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ta-companyName" className={labelCls}>Company name <span className="text-primary">*</span></label>
            <input id="ta-companyName" name="companyName" type="text" required defaultValue={formData.companyName ?? ''} placeholder="Your trading name" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ta-tradeType" className={labelCls}>Trade type <span className="text-primary">*</span></label>
            <select id="ta-tradeType" name="tradeType" required defaultValue={formData.tradeType ?? ''} className={inputCls}>
              <option value="">Select your trade…</option>
              {TRADE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="ta-companyNumber" className={labelCls}>Companies House number (optional)</label>
              <input id="ta-companyNumber" name="companyNumber" type="text" defaultValue={formData.companyNumber ?? ''} placeholder="e.g. 12345678" className={inputCls} />
            </div>
            <div>
              <label htmlFor="ta-vatNumber" className={labelCls}>VAT number (optional)</label>
              <input id="ta-vatNumber" name="vatNumber" type="text" defaultValue={formData.vatNumber ?? ''} placeholder="e.g. GB123456789" className={inputCls} />
            </div>
          </div>
          {status === 'error' && (
            <div className="flex items-start gap-2 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{errorMsg}</span>
            </div>
          )}
          <button type="submit" className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-4 rounded-lg hover:bg-accent transition-colors text-base">
            Continue <ChevronRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <form onSubmit={handleStep2} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="ta-email" className={labelCls}>Email address <span className="text-primary">*</span></label>
              <input id="ta-email" name="email" type="email" required defaultValue={formData.email ?? ''} placeholder="your@email.com" className={inputCls} />
            </div>
            <div>
              <label htmlFor="ta-phone" className={labelCls}>Phone number <span className="text-primary">*</span></label>
              <input id="ta-phone" name="phone" type="tel" required defaultValue={formData.phone ?? ''} placeholder="07xxx xxxxxx" className={inputCls} />
            </div>
          </div>
          <div>
            <label htmlFor="ta-address" className={labelCls}>Business address <span className="text-primary">*</span></label>
            <input id="ta-address" name="address" type="text" required defaultValue={formData.address ?? ''} placeholder="Street, town, postcode" className={inputCls} />
          </div>
          {status === 'error' && (
            <div className="flex items-start gap-2 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{errorMsg}</span>
            </div>
          )}
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="flex-1 border border-border text-foreground font-semibold px-6 py-4 rounded-lg hover:border-primary hover:text-primary transition-colors text-base">
              Back
            </button>
            <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-4 rounded-lg hover:bg-accent transition-colors text-base">
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <form onSubmit={handleStep3} className="space-y-5" noValidate>
          <div>
            <label htmlFor="ta-creditTerms" className={labelCls}>Preferred credit terms <span className="text-primary">*</span></label>
            <select id="ta-creditTerms" name="creditTerms" required className={inputCls}>
              <option value="">Select credit terms…</option>
              {CREDIT_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ta-monthlySpend" className={labelCls}>Estimated monthly scaffolding spend (optional)</label>
            <select id="ta-monthlySpend" name="monthlySpend" className={inputCls}>
              <option value="">Select range…</option>
              {SPEND_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ta-hearAboutUs" className={labelCls}>How did you hear about us? (optional)</label>
            <input id="ta-hearAboutUs" name="hearAboutUs" type="text" placeholder="e.g. Google, recommendation, previous job" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ta-notes" className={labelCls}>Anything else we should know? (optional)</label>
            <textarea id="ta-notes" name="notes" rows={3} placeholder="Typical project types, areas you work in, etc." className={inputCls} />
          </div>
          {status === 'error' && (
            <div className="flex items-start gap-2 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{errorMsg}</span>
            </div>
          )}
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(2)} className="flex-1 border border-border text-foreground font-semibold px-6 py-4 rounded-lg hover:border-primary hover:text-primary transition-colors text-base">
              Back
            </button>
            <button type="submit" disabled={status === 'sending'} className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-4 rounded-lg hover:bg-accent transition-colors disabled:opacity-60 text-base">
              {status === 'sending' ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</> : 'Submit application'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
