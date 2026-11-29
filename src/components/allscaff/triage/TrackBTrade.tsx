import { useState } from 'react';
import { Send, CheckCircle, AlertTriangle, ClipboardList, Phone } from 'lucide-react';
import type { TradeFormData } from './types';
import { generateProjectRef } from './types';

interface Props {
  onReset: () => void;
}

const SCAFFOLD_SERVICES = [
  'Roof repairs / re-roofing',
  'Chimney stack access',
  'Loft conversion',
  'Rear extension / rendering',
  'Exterior painting',
  'Solar panel installation',
  'Temporary roof system',
  'Other',
];

const ELEVATION_OPTIONS = ['1', '2', '3', 'Full 4-side wrap'];
const HIRE_OPTIONS = ['Standard 6 weeks', '8–12 weeks', 'Longer / TBC'];

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary';
const labelClass = 'block text-xs font-medium text-muted-foreground mb-1';
const selectClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary';

export default function TrackBTrade({ onReset }: Props) {
  const [projectRef] = useState(() => generateProjectRef());
  const [form, setForm] = useState<TradeFormData>({
    companyName: '',
    contactName: '',
    phone: '',
    email: '',
    sitePostcode: '',
    scaffoldService: '',
    targetDate: '',
    elevations: '',
    hireDuration: '',
    accessDetails: '',
    adaptationRequired: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function update(key: keyof TradeFormData, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const formValid =
    form.companyName.trim().length > 0 &&
    form.contactName.trim().length > 0 &&
    form.phone.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.sitePostcode.trim().length > 0 &&
    form.scaffoldService.length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formValid) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const message = [
        `Project Reference: ${projectRef}`,
        `Track: Trade Subcontractor`,
        `Company: ${form.companyName}`,
        `Contact: ${form.contactName}`,
        `Phone: ${form.phone}`,
        `Email: ${form.email}`,
        `Site Postcode: ${form.sitePostcode}`,
        `Scaffold Service: ${form.scaffoldService}`,
        `Target Erection Date: ${form.targetDate || '—'}`,
        `Elevations: ${form.elevations || '—'}`,
        `Hire Duration: ${form.hireDuration || '—'}`,
        `Access Details: ${form.accessDetails || '—'}`,
        `Adaptation / Off-hire: ${form.adaptationRequired || '—'}`,
      ].join('\n');

      const payload = {
        conversation: {
          messages_attributes: [{ body: message }],
          data: { project_ref: projectRef, source: 'trade-track' },
        },
        user: { name: form.contactName, email: form.email, phone: form.phone },
      };
      const res = await fetch('/api/contact/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Submission failed');
      setSubmitted(true);
    } catch {
      setSubmitError('There was a problem submitting your enquiry. Please try again or call us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="w-14 h-14 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-7 h-7 text-success" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
          Trade Enquiry Received
        </h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-sm mx-auto">
          Your trade enquiry has been submitted. Our team will be in touch to discuss scaffold requirements and availability.
        </p>
        <div className="inline-flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2 mb-6">
          <ClipboardList className="w-4 h-4 text-primary" aria-hidden="true" />
          <span className="text-sm font-mono font-bold text-foreground">{projectRef}</span>
        </div>
        <p className="text-xs text-muted-foreground mb-6">Keep this reference for your records.</p>
        <button type="button" onClick={onReset} className="text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
          Start a new enquiry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
          Trade Subcontractor Enquiry
        </h2>
        <p className="text-sm text-muted-foreground">
          For roofers, builders and solar installers. Complete the form below and our team will confirm availability and pricing.
        </p>
        <div className="flex items-center gap-2 mt-3">
          <ClipboardList className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span className="text-xs text-muted-foreground">Reference:</span>
          <span className="text-sm font-mono font-bold text-foreground">{projectRef}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label htmlFor="trade-company" className={labelClass}>Company name <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="trade-company" type="text" required value={form.companyName} onChange={(e) => update('companyName', e.target.value)} className={inputClass} placeholder="Your company name" />
          </div>
          <div>
            <label htmlFor="trade-contact" className={labelClass}>Contact name <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="trade-contact" type="text" required value={form.contactName} onChange={(e) => update('contactName', e.target.value)} className={inputClass} placeholder="Your name" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label htmlFor="trade-phone" className={labelClass}>Phone number <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="trade-phone" type="tel" required value={form.phone} onChange={(e) => update('phone', e.target.value)} className={inputClass} placeholder="07xxx xxxxxx" />
          </div>
          <div>
            <label htmlFor="trade-email" className={labelClass}>Email address <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="trade-email" type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} className={inputClass} placeholder="your@email.com" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label htmlFor="trade-postcode" className={labelClass}>Site postcode <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="trade-postcode" type="text" required value={form.sitePostcode} onChange={(e) => update('sitePostcode', e.target.value.toUpperCase())} className={inputClass} placeholder="e.g. DA1 2AB" />
          </div>
          <div>
            <label htmlFor="trade-service" className={labelClass}>Required scaffold service <span className="text-destructive" aria-hidden="true">*</span></label>
            <select id="trade-service" required value={form.scaffoldService} onChange={(e) => update('scaffoldService', e.target.value)} className={selectClass}>
              <option value="">Select service…</option>
              {SCAFFOLD_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <div>
            <label htmlFor="trade-date" className={labelClass}>Target erection date</label>
            <input id="trade-date" type="date" value={form.targetDate} onChange={(e) => update('targetDate', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="trade-elevations" className={labelClass}>Number of elevations</label>
            <select id="trade-elevations" value={form.elevations} onChange={(e) => update('elevations', e.target.value)} className={selectClass}>
              <option value="">Select…</option>
              {ELEVATION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="trade-hire" className={labelClass}>Expected hire duration</label>
            <select id="trade-hire" value={form.hireDuration} onChange={(e) => update('hireDuration', e.target.value)} className={selectClass}>
              <option value="">Select…</option>
              {HIRE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="trade-access" className={labelClass}>Access details</label>
          <textarea id="trade-access" rows={2} value={form.accessDetails} onChange={(e) => update('accessDetails', e.target.value)} className={`${inputClass} resize-none`} placeholder="Any access restrictions, highway involvement, conservatory, etc." />
        </div>
        <div className="mb-4">
          <label htmlFor="trade-adaptation" className={labelClass}>Adaptation or off-hire requirements</label>
          <textarea id="trade-adaptation" rows={2} value={form.adaptationRequired} onChange={(e) => update('adaptationRequired', e.target.value)} className={`${inputClass} resize-none`} placeholder="Any phased adaptations, early off-hire or extension requirements" />
        </div>

        {submitError && (
          <p className="text-xs text-destructive mb-3 flex items-center gap-1.5" role="alert">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {submitError}
          </p>
        )}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <button type="submit" disabled={!formValid || submitting} className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            <Send className="w-4 h-4" aria-hidden="true" />
            {submitting ? 'Submitting…' : 'Submit trade enquiry'}
          </button>
          <a href="tel:07956491594" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Phone className="w-4 h-4" aria-hidden="true" />
            07956 491594
          </a>
        </div>
      </form>
    </div>
  );
}
