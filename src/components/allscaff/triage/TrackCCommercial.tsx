import { useState } from 'react';
import { Send, CheckCircle, AlertTriangle, ClipboardList, Phone, Upload } from 'lucide-react';
import type { CommercialFormData } from './types';
import { generateProjectRef } from './types';

interface Props {
  onReset: () => void;
}

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary';
const labelClass = 'block text-xs font-medium text-muted-foreground mb-1';

export default function TrackCCommercial({ onReset }: Props) {
  const [projectRef] = useState(() => generateProjectRef());
  const [form, setForm] = useState<CommercialFormData>({
    companyName: '',
    contactName: '',
    jobTitle: '',
    phone: '',
    email: '',
    projectName: '',
    sitePostcode: '',
    principalContractor: '',
    tenderDeadline: '',
    projectRequirements: '',
    hasDrawings: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function update<K extends keyof CommercialFormData>(key: K, value: CommercialFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const formValid =
    form.companyName.trim().length > 0 &&
    form.contactName.trim().length > 0 &&
    form.phone.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.projectName.trim().length > 0 &&
    form.sitePostcode.trim().length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formValid) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const message = [
        `Project Reference: ${projectRef}`,
        `Track: Commercial / Tender`,
        `Company: ${form.companyName}`,
        `Contact: ${form.contactName}`,
        `Job Title: ${form.jobTitle || '—'}`,
        `Phone: ${form.phone}`,
        `Email: ${form.email}`,
        `Project Name: ${form.projectName}`,
        `Site Postcode: ${form.sitePostcode}`,
        `Principal Contractor: ${form.principalContractor || '—'}`,
        `Tender Deadline: ${form.tenderDeadline || '—'}`,
        `Project Requirements: ${form.projectRequirements || '—'}`,
        `Has Drawings / Documents: ${form.hasDrawings ? 'Yes — will send separately' : 'No'}`,
      ].join('\n');

      const payload = {
        conversation: {
          messages_attributes: [{ body: message }],
          data: { project_ref: projectRef, source: 'commercial-track' },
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
          Commercial Enquiry Received
        </h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-sm mx-auto">
          Your commercial enquiry has been submitted. Our team will review the project requirements and be in touch to discuss the tender or assessment process.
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
          Commercial &amp; Tender Enquiry
        </h2>
        <p className="text-sm text-muted-foreground">
          For main contractors, quantity surveyors, facilities managers and other commercial clients. Complete the form below and our commercial team will be in touch.
        </p>
        <div className="flex items-center gap-2 mt-3">
          <ClipboardList className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span className="text-xs text-muted-foreground">Reference:</span>
          <span className="text-sm font-mono font-bold text-foreground">{projectRef}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Company details */}
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Company details</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label htmlFor="comm-company" className={labelClass}>Company name <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="comm-company" type="text" required value={form.companyName} onChange={(e) => update('companyName', e.target.value)} className={inputClass} placeholder="Your company name" />
          </div>
          <div>
            <label htmlFor="comm-contact" className={labelClass}>Contact name <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="comm-contact" type="text" required value={form.contactName} onChange={(e) => update('contactName', e.target.value)} className={inputClass} placeholder="Your name" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label htmlFor="comm-title" className={labelClass}>Job title</label>
            <input id="comm-title" type="text" value={form.jobTitle} onChange={(e) => update('jobTitle', e.target.value)} className={inputClass} placeholder="e.g. Contracts Manager" />
          </div>
          <div>
            <label htmlFor="comm-phone" className={labelClass}>Phone <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="comm-phone" type="tel" required value={form.phone} onChange={(e) => update('phone', e.target.value)} className={inputClass} placeholder="07xxx xxxxxx" />
          </div>
          <div>
            <label htmlFor="comm-email" className={labelClass}>Email <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="comm-email" type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} className={inputClass} placeholder="your@email.com" />
          </div>
        </div>

        {/* Project details */}
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Project details</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label htmlFor="comm-project" className={labelClass}>Project name <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="comm-project" type="text" required value={form.projectName} onChange={(e) => update('projectName', e.target.value)} className={inputClass} placeholder="e.g. Riverside House Refurbishment" />
          </div>
          <div>
            <label htmlFor="comm-postcode" className={labelClass}>Site postcode <span className="text-destructive" aria-hidden="true">*</span></label>
            <input id="comm-postcode" type="text" required value={form.sitePostcode} onChange={(e) => update('sitePostcode', e.target.value.toUpperCase())} className={inputClass} placeholder="e.g. DA1 2AB" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label htmlFor="comm-pc" className={labelClass}>Principal contractor (if applicable)</label>
            <input id="comm-pc" type="text" value={form.principalContractor} onChange={(e) => update('principalContractor', e.target.value)} className={inputClass} placeholder="Principal contractor name" />
          </div>
          <div>
            <label htmlFor="comm-deadline" className={labelClass}>Tender deadline</label>
            <input id="comm-deadline" type="date" value={form.tenderDeadline} onChange={(e) => update('tenderDeadline', e.target.value)} className={inputClass} />
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="comm-requirements" className={labelClass}>Project requirements</label>
          <textarea id="comm-requirements" rows={3} value={form.projectRequirements} onChange={(e) => update('projectRequirements', e.target.value)} className={`${inputClass} resize-none`} placeholder="Describe the scaffold requirements, elevations, access constraints, programme, and any other relevant details." />
        </div>

        {/* Documents */}
        <div className="mb-4 rounded-lg border border-border bg-card p-4">
          <div className="flex items-start gap-3">
            <Upload className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">Drawings and documents</p>
              <p className="text-xs text-muted-foreground mb-3">
                Architectural drawings, elevations, site plans, bills of quantities and other relevant documents can be sent to us by email after submitting this form. Please tick below if you have documents to send.
              </p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.hasDrawings}
                  onChange={(e) => update('hasDrawings', e.target.checked)}
                  className="w-4 h-4 rounded border-border accent-primary"
                />
                <span className="text-sm text-foreground">I have drawings or documents to send</span>
              </label>
              {form.hasDrawings && (
                <p className="text-xs text-muted-foreground mt-2">
                  Please email drawings to <a href="mailto:enquiries@allscaff.uk" className="text-primary hover:underline">enquiries@allscaff.uk</a> quoting your project reference <span className="font-mono font-bold">{projectRef}</span>.
                </p>
              )}
            </div>
          </div>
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
            {submitting ? 'Submitting…' : 'Submit commercial enquiry'}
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
