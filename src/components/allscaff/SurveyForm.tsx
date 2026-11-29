import { useState, type FormEvent } from 'react';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

type Status = 'idle' | 'sending' | 'success' | 'error';

const WORK_TYPES = [
  'Roof repair or replacement',
  'Loft conversion',
  'Extension',
  'Chimney repair or repointing',
  'Rendering or external wall insulation',
  'Solar panel installation',
  'Heat pump installation',
  'New build',
  'General maintenance',
  'Other',
];

export default function SurveyForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get('_gotcha')) return;

    const body = {
      name: String(fd.get('name') ?? '').trim(),
      email: String(fd.get('email') ?? '').trim(),
      phone: String(fd.get('phone') ?? '').trim(),
      address: String(fd.get('address') ?? '').trim(),
      workType: String(fd.get('workType') ?? '').trim(),
      preferredDate: String(fd.get('preferredDate') ?? '').trim(),
      notes: String(fd.get('notes') ?? '').trim(),
    };

    if (!body.name || !body.email || !body.phone || !body.address || !body.workType) {
      setStatus('error');
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json() as { success: boolean; error?: string };
      if (json.success) {
        setStatus('success');
        (e.target as HTMLFormElement).reset();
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
          Survey request received
        </h3>
        <p className="text-muted-foreground max-w-sm">
          We'll be in touch within one working day to confirm your survey appointment. Check your inbox for a confirmation email.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="sf-name" className={labelCls}>Full name <span className="text-primary">*</span></label>
          <input id="sf-name" name="name" type="text" required placeholder="Your name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="sf-email" className={labelCls}>Email address <span className="text-primary">*</span></label>
          <input id="sf-email" name="email" type="email" required placeholder="your@email.com" className={inputCls} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="sf-phone" className={labelCls}>Phone number <span className="text-primary">*</span></label>
          <input id="sf-phone" name="phone" type="tel" required placeholder="07xxx xxxxxx" className={inputCls} />
        </div>
        <div>
          <label htmlFor="sf-address" className={labelCls}>Site address <span className="text-primary">*</span></label>
          <input id="sf-address" name="address" type="text" required placeholder="Street, town, postcode" className={inputCls} />
        </div>
      </div>

      <div>
        <label htmlFor="sf-workType" className={labelCls}>Type of work <span className="text-primary">*</span></label>
        <select id="sf-workType" name="workType" required className={inputCls}>
          <option value="">Select work type…</option>
          {WORK_TYPES.map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="sf-preferredDate" className={labelCls}>Preferred survey date (optional)</label>
        <input id="sf-preferredDate" name="preferredDate" type="date" className={inputCls} />
      </div>

      <div>
        <label htmlFor="sf-notes" className={labelCls}>Additional notes (optional)</label>
        <textarea id="sf-notes" name="notes" rows={3} placeholder="Any access restrictions, parking notes, or other details…" className={inputCls} />
      </div>

      {status === 'error' && (
        <div className="flex items-start gap-2 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-4 rounded-lg hover:bg-accent transition-colors disabled:opacity-60 text-base"
      >
        {status === 'sending' ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
        ) : (
          'Book my free site survey'
        )}
      </button>

      <p className="text-xs text-muted-foreground text-center">
        No obligation. We'll confirm your appointment within one working day.
      </p>
    </form>
  );
}
