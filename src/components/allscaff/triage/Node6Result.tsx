import { useState } from 'react';
import { MessageSquare, Phone, Send, CheckCircle, AlertTriangle, ClipboardList, Video } from 'lucide-react';
import type { TriageState, EnquiryFormData } from './types';
import {
  generateProjectRef,
  WORK_SCOPE_LABELS,
  PROPERTY_TYPE_LABELS,
  STOREY_LABELS,
  ELEVATION_LABELS,
  HIRE_DURATION_LABELS,
} from './types';
import { evaluatePricing, POA_RULES } from '@/config/pricing-tariffs';

const WA_NUMBER = '4407956491594';

interface Props {
  state: TriageState;
  onBack: () => void;
  onReset: () => void;
}

function buildPoaReasonFromState(state: TriageState): string {
  const checks: Array<{ condition: boolean; ruleId: string }> = [
    { condition: state.workScope === 'temporary-roof', ruleId: 'temporary-roof' },
    { condition: state.workScope === 'commercial-industrial' || state.workScope === 'emergency', ruleId: 'commercial-industrial' },
    {
      condition:
        (state.storeys === '3' || state.storeys === '4+') && state.accessFlags.isChimneyRidgeSaddle,
      ruleId: 'three-plus-storeys-ridge-saddle',
    },
    { condition: state.accessFlags.isConservatoryBridge, ruleId: 'conservatory-lattice-bridge' },
    { condition: state.accessFlags.isHighwayInvolvement, ruleId: 'public-highway' },
    { condition: state.accessFlags.isTfLRedRoute, ruleId: 'tfL-red-route' },
  ];
  for (const check of checks) {
    if (check.condition) {
      const rule = POA_RULES.find((r) => r.id === check.ruleId);
      if (rule) return rule.reason;
    }
  }
  return 'This project requires a more detailed assessment.';
}

function buildEnquiryMessage(state: TriageState, ref: string, form: EnquiryFormData): string {
  const lines: string[] = [
    `Project Reference: ${ref}`,
    `Customer Type: ${state.buyerType ?? '—'}`,
    `Work Scope: ${state.workScope ? WORK_SCOPE_LABELS[state.workScope] : '—'}`,
    `Property Type: ${state.propertyType ? PROPERTY_TYPE_LABELS[state.propertyType] : '—'}`,
    `Storeys: ${state.storeys ? STOREY_LABELS[state.storeys] : '—'}`,
    `Elevations: ${state.elevations ? ELEVATION_LABELS[state.elevations] : '—'}`,
    `Hire Duration: ${state.hireDuration ? HIRE_DURATION_LABELS[state.hireDuration] : '—'}`,
    `Postcode: ${state.postcode || '—'}`,
    `Ridge Saddle: ${state.accessFlags.isChimneyRidgeSaddle ? 'Yes' : 'No'}`,
    `Conservatory Bridge: ${state.accessFlags.isConservatoryBridge ? 'Yes' : 'No'}`,
    `No Side Alley: ${state.accessFlags.isNoSideAlley ? 'Yes' : 'No'}`,
    `Highway Involvement: ${state.accessFlags.isHighwayInvolvement ? 'Yes' : 'No'}`,
    `TfL Red Route: ${state.accessFlags.isTfLRedRoute ? 'Yes' : 'No'}`,
    '',
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `Email: ${form.email}`,
  ];
  if (form.message.trim()) {
    lines.push('', `Additional notes: ${form.message}`);
  }
  return lines.join('\n');
}

export default function Node6Result({ state, onBack, onReset }: Props) {
  const [projectRef] = useState(() => generateProjectRef());
  const [form, setForm] = useState<EnquiryFormData>({ name: '', phone: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const pricing = evaluatePricing({
    workScope: state.workScope ?? '',
    propertyType: state.propertyType ?? '',
    storeys: state.storeys ?? '',
    elevations: state.elevations ?? '',
    hireDuration: state.hireDuration ?? '',
    isChimneyRidgeSaddle: state.accessFlags.isChimneyRidgeSaddle,
    isConservatoryBridge: state.accessFlags.isConservatoryBridge,
    isNoSideAlley: state.accessFlags.isNoSideAlley,
    isHighwayInvolvement: state.accessFlags.isHighwayInvolvement,
    isTfLRedRoute: state.accessFlags.isTfLRedRoute,
    buyerType: state.buyerType ?? '',
  });

  const isPoa = pricing.poa;
  const poaReason = isPoa ? (pricing.poaReason ?? buildPoaReasonFromState(state)) : null;

  const waText = encodeURIComponent(
    `Hi, I have a scaffolding enquiry. Project ref: ${projectRef}. Postcode: ${state.postcode}.`
  );
  const waUrl = `https://wa.me/${WA_NUMBER}?text=${waText}`;

  function updateForm(key: keyof EnquiryFormData, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const formValid = form.name.trim().length > 0 && form.phone.trim().length > 0 && form.email.trim().length > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formValid) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const message = buildEnquiryMessage(state, projectRef, form);
      const payload = {
        conversation: {
          messages_attributes: [{ body: message }],
          data: { project_ref: projectRef, source: 'triage-engine' },
        },
        user: { name: form.name, email: form.email, phone: form.phone },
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
          Enquiry Received
        </h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-sm mx-auto">
          Your project has been submitted. Our team will be in touch to discuss the next steps.
        </p>
        <div className="inline-flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2 mb-6">
          <ClipboardList className="w-4 h-4 text-primary" aria-hidden="true" />
          <span className="text-sm font-mono font-bold text-foreground">{projectRef}</span>
        </div>
        <p className="text-xs text-muted-foreground mb-6">Keep this reference for your records.</p>
        <button
          type="button"
          onClick={onReset}
          className="text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          Start a new assessment
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
        Your assessment
      </h2>

      {/* Project reference */}
      <div className="flex items-center gap-2 mb-5">
        <ClipboardList className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
        <span className="text-xs text-muted-foreground">Project reference:</span>
        <span className="text-sm font-mono font-bold text-foreground">{projectRef}</span>
      </div>

      {/* Project summary */}
      <div className="rounded-lg border border-border bg-card p-4 mb-5 text-xs space-y-1.5">
        <p className="font-semibold text-foreground text-sm mb-2">Project summary</p>
        {state.workScope && (
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Work scope</span>
            <span className="text-foreground font-medium text-right">{WORK_SCOPE_LABELS[state.workScope]}</span>
          </div>
        )}
        {state.propertyType && (
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Property</span>
            <span className="text-foreground font-medium text-right">{PROPERTY_TYPE_LABELS[state.propertyType]}</span>
          </div>
        )}
        {state.storeys && (
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Storeys</span>
            <span className="text-foreground font-medium text-right">{STOREY_LABELS[state.storeys]}</span>
          </div>
        )}
        {state.elevations && (
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Elevations</span>
            <span className="text-foreground font-medium text-right">{ELEVATION_LABELS[state.elevations]}</span>
          </div>
        )}
        {state.postcode && (
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Postcode</span>
            <span className="text-foreground font-medium text-right">{state.postcode.toUpperCase()}</span>
          </div>
        )}
        {state.hireDuration && (
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Hire duration</span>
            <span className="text-foreground font-medium text-right">{HIRE_DURATION_LABELS[state.hireDuration]}</span>
          </div>
        )}
      </div>

      {/* Result: POA or standard */}
      {isPoa ? (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 mb-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">Manual assessment required</p>
              <p className="text-sm text-muted-foreground">
                Your project requires a more detailed assessment. Our team will review the access requirements and discuss the appropriate next steps with you.
              </p>
              {poaReason && (
                <p className="text-xs text-muted-foreground mt-2 italic">{poaReason}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        pricing.range && (
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 mb-5">
            <p className="text-xs text-muted-foreground mb-1">Indicative range (prices currently under review)</p>
            <p className="text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
              Pricing under review
            </p>
            <p className="text-xs text-muted-foreground mt-2">{pricing.disclaimer}</p>
          </div>
        )
      )}

      {/* WhatsApp walkaround CTA */}
      <div className="rounded-lg border border-border bg-card p-4 mb-5">
        <div className="flex items-start gap-3">
          <Video className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-foreground mb-1">
              Send us a short property walkaround video for a scaffolding quotation
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Four useful views to capture:
            </p>
            <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside mb-3">
              <li>Front elevation of the property</li>
              <li>Side access or alley (if present)</li>
              <li>Rear garden and conservatory (if present)</li>
              <li>Overhead cables, trees and other access obstacles</li>
            </ol>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[hsl(var(--whatsapp))] text-[hsl(var(--whatsapp-foreground))] font-semibold text-sm px-4 py-2 rounded-lg hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--whatsapp))] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              Send video via WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Enquiry form */}
      <div className="rounded-lg border border-border bg-card p-4 mb-5">
        <p className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Send className="w-4 h-4 text-primary" aria-hidden="true" />
          Submit your enquiry
        </p>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label htmlFor="triage-name" className="block text-xs font-medium text-muted-foreground mb-1">
                Full name <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <input
                id="triage-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => updateForm('name', e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="triage-phone" className="block text-xs font-medium text-muted-foreground mb-1">
                Phone number <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <input
                id="triage-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => updateForm('phone', e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="07xxx xxxxxx"
              />
            </div>
          </div>
          <div className="mb-3">
            <label htmlFor="triage-email" className="block text-xs font-medium text-muted-foreground mb-1">
              Email address <span className="text-destructive" aria-hidden="true">*</span>
            </label>
            <input
              id="triage-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => updateForm('email', e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="your@email.com"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="triage-message" className="block text-xs font-medium text-muted-foreground mb-1">
              Additional notes (optional)
            </label>
            <textarea
              id="triage-message"
              rows={3}
              value={form.message}
              onChange={(e) => updateForm('message', e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
              placeholder="Any additional details about your project or access requirements"
            />
          </div>
          {submitError && (
            <p className="text-xs text-destructive mb-3 flex items-center gap-1.5" role="alert">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {submitError}
            </p>
          )}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <button
              type="submit"
              disabled={!formValid || submitting}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {submitting ? 'Submitting…' : 'Submit enquiry'}
            </button>
            <a
              href="tel:07956491594"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              07956 491594
            </a>
          </div>
        </form>
      </div>

      {/* Back / reset */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          Start again
        </button>
      </div>
    </div>
  );
}
