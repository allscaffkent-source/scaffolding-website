import { commercial_tender_centre } from 'virtual:content';
import { useState, useRef } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  Shield, FileText, Building2, Upload, CheckCircle2,
  ChevronDown, ChevronUp, ExternalLink, Phone, Mail,
  ClipboardList, HardHat, AlertTriangle, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/commercial-tender-centre`;
const title = 'Commercial Tender Centre | All Scaffolding Services Kent Ltd';
const description =
  'Submit commercial scaffold tenders, PQQ packs and BOQ documents to All Scaffolding Services Kent Ltd. Constructionline Gold, Achilles SSIP, £10m PLI, 100% CISRS-certified operatives.';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${pageUrl}#webpage`,
  name: title,
  description,
  url: pageUrl,
  isPartOf: { '@id': `${siteUrl}/#website` },
  about: { '@id': `${siteUrl}/#organization` },
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Commercial Tender Centre', item: pageUrl },
    ],
  },
};

// ─── Verified credentials ────────────────────────────────────────────────────
const CREDENTIALSMeta = [
  {
    icon: Shield
  },
  {
    icon: Shield
  },
  {
    icon: Shield
  },
  {
    icon: HardHat
  },
  {
    icon: ClipboardList
  },
  {
    icon: ClipboardList
  },
];

// ─── Accordion component ──────────────────────────────────────────────────────
function Accordion({ title: t, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left bg-card hover:bg-muted/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        aria-expanded={open}
      >
        <span className="font-semibold text-sm text-foreground">{t}</span>
        {open
          ? <ChevronUp className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />}
      </button>
      {open && <div className="px-5 pb-5 pt-3 bg-card border-t border-border">{children}</div>}
    </div>
  );
}

// ─── Tender form ──────────────────────────────────────────────────────────────
interface TenderFormState {
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  projectName: string;
  sitePostcode: string;
  principalContractor: string;
  tenderDeadline: string;
  projectRequirements: string;
  hasDrawings: boolean;
  hasBOQ: boolean;
  hasSitePlan: boolean;
  otherDocuments: string;
}

const EMPTY_FORM: TenderFormState = {
  companyName: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  projectName: '',
  sitePostcode: '',
  principalContractor: '',
  tenderDeadline: '',
  projectRequirements: '',
  hasDrawings: false,
  hasBOQ: false,
  hasSitePlan: false,
  otherDocuments: '',
};

function TenderForm() {
  const [form, setForm] = useState<TenderFormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ref] = useState(() => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let r = '';
    for (let i = 0; i < 6; i++) r += chars[Math.floor(Math.random() * chars.length)];
    return `TND-${new Date().getFullYear()}-${r}`;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof TenderFormState>(k: K, v: TenderFormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  const docList = [
    form.hasDrawings && 'Architectural drawings',
    form.hasBOQ && 'Bill of Quantities',
    form.hasSitePlan && 'Site plan',
    form.otherDocuments && form.otherDocuments,
  ].filter(Boolean).join('; ') || 'None specified';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.companyName || !form.contactName || !form.contactEmail || !form.projectName || !form.sitePostcode || !form.projectRequirements) {
      setError('Please complete all required fields before submitting.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const body = {
        conversation: {
          messages_attributes: [{
            body: [
              `COMMERCIAL TENDER ENQUIRY`,
              `Reference: ${ref}`,
              ``,
              `Company: ${form.companyName}`,
              `Contact: ${form.contactName}`,
              `Email: ${form.contactEmail}`,
              `Phone: ${form.contactPhone || 'Not provided'}`,
              ``,
              `Project Name: ${form.projectName}`,
              `Site Postcode: ${form.sitePostcode}`,
              `Principal Contractor: ${form.principalContractor || 'Not specified'}`,
              `Tender Deadline: ${form.tenderDeadline || 'Not specified'}`,
              ``,
              `Project Requirements:`,
              form.projectRequirements,
              ``,
              `Documents available: ${docList}`,
              `Other documents: ${form.otherDocuments || 'None'}`,
            ].join('\n'),
          }],
          data: { project_ref: ref, source: 'commercial-tender-centre', track: 'commercial' },
        },
        user: { name: form.contactName, email: form.contactEmail, phone: form.contactPhone },
      };
      const res = await fetch('/api/contact/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Submission failed');
      setSubmitted(true);
    } catch {
      setError('There was a problem submitting your enquiry. Please try again or contact us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-xl font-bold text-foreground mb-2">Tender Enquiry Received</h3>
        <p className="text-muted-foreground text-sm mb-4">
          Your reference is <span className="font-mono font-bold text-primary">{ref}</span>. We will review your requirements and respond promptly.
        </p>
        <p className="text-xs text-muted-foreground">
          If you have drawings, BOQ or site plans to share, please email them to{' '}
          <a href="mailto:enquiries@allscaff.uk" className="text-primary hover:opacity-80">enquiries@allscaff.uk</a>{' '}
          quoting reference <span className="font-mono">{ref}</span>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="tc-company" className="block text-xs font-semibold text-foreground mb-1.5">
            Company Name <span className="text-destructive" aria-hidden="true">*</span>
          </label>
          <input
            id="tc-company"
            type="text"
            required
            value={form.companyName}
            onChange={(e) => set('companyName', e.target.value)}
            placeholder="Main contractor or client company"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div>
          <label htmlFor="tc-contact" className="block text-xs font-semibold text-foreground mb-1.5">
            Contact Name <span className="text-destructive" aria-hidden="true">*</span>
          </label>
          <input
            id="tc-contact"
            type="text"
            required
            value={form.contactName}
            onChange={(e) => set('contactName', e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div>
          <label htmlFor="tc-email" className="block text-xs font-semibold text-foreground mb-1.5">
            Email Address <span className="text-destructive" aria-hidden="true">*</span>
          </label>
          <input
            id="tc-email"
            type="email"
            required
            value={form.contactEmail}
            onChange={(e) => set('contactEmail', e.target.value)}
            placeholder="your@company.com"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div>
          <label htmlFor="tc-phone" className="block text-xs font-semibold text-foreground mb-1.5">
            Telephone
          </label>
          <input
            id="tc-phone"
            type="tel"
            value={form.contactPhone}
            onChange={(e) => set('contactPhone', e.target.value)}
            placeholder="Direct line or mobile"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div>
          <label htmlFor="tc-project" className="block text-xs font-semibold text-foreground mb-1.5">
            Project Name <span className="text-destructive" aria-hidden="true">*</span>
          </label>
          <input
            id="tc-project"
            type="text"
            required
            value={form.projectName}
            onChange={(e) => set('projectName', e.target.value)}
            placeholder="e.g. Bromley High Street refurbishment"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div>
          <label htmlFor="tc-postcode" className="block text-xs font-semibold text-foreground mb-1.5">
            Site Postcode <span className="text-destructive" aria-hidden="true">*</span>
          </label>
          <input
            id="tc-postcode"
            type="text"
            required
            value={form.sitePostcode}
            onChange={(e) => set('sitePostcode', e.target.value.toUpperCase())}
            placeholder="e.g. BR1 1AA"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div>
          <label htmlFor="tc-pc" className="block text-xs font-semibold text-foreground mb-1.5">
            Principal Contractor
          </label>
          <input
            id="tc-pc"
            type="text"
            value={form.principalContractor}
            onChange={(e) => set('principalContractor', e.target.value)}
            placeholder="If applicable"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div>
          <label htmlFor="tc-deadline" className="block text-xs font-semibold text-foreground mb-1.5">
            Tender Deadline
          </label>
          <input
            id="tc-deadline"
            type="date"
            value={form.tenderDeadline}
            onChange={(e) => set('tenderDeadline', e.target.value)}
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div>
        <label htmlFor="tc-requirements" className="block text-xs font-semibold text-foreground mb-1.5">
          Project Requirements <span className="text-destructive" aria-hidden="true">*</span>
        </label>
        <textarea
          id="tc-requirements"
          required
          rows={5}
          value={form.projectRequirements}
          onChange={(e) => set('projectRequirements', e.target.value)}
          placeholder="Describe the scaffold requirements, elevations, access constraints, programme dates and any specific technical requirements."
          className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60 resize-y"
        />
      </div>

      {/* Documents */}
      <div>
        <p className="text-xs font-semibold text-foreground mb-2">Documents available to share</p>
        <div className="space-y-2">
          {([
            ['hasDrawings', 'Architectural drawings'],
            ['hasBOQ', 'Bill of Quantities (BOQ)'],
            ['hasSitePlan', 'Site plan'],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => set(key, e.target.checked)}
                className="w-4 h-4 rounded border-input accent-primary"
              />
              <span className="text-sm text-foreground">{label}</span>
            </label>
          ))}
        </div>
        <div className="mt-3">
          <label htmlFor="tc-other-docs" className="block text-xs font-semibold text-foreground mb-1.5">
            Other documents
          </label>
          <input
            id="tc-other-docs"
            type="text"
            value={form.otherDocuments}
            onChange={(e) => set('otherDocuments', e.target.value)}
            placeholder="e.g. Structural engineer's report, programme"
            className="w-full rounded-lg border border-input bg-background text-foreground text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/60"
          />
        </div>
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3">
          <Upload className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-muted-foreground">
            After submitting, email drawings, BOQ and site plans to{' '}
            <a href="mailto:enquiries@allscaff.uk" className="text-primary hover:opacity-80">enquiries@allscaff.uk</a>{' '}
            quoting your tender reference. Large files can be shared via WeTransfer or similar.
          </p>
        </div>
        {/* Hidden file input — present for accessibility but upload is handled via email instruction */}
        <input ref={fileInputRef} type="file" className="sr-only" aria-hidden="true" tabIndex={-1} />
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3">
          <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-destructive">{error}</p>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <p className="text-xs text-muted-foreground">
          Reference: <span className="font-mono text-primary">{ref}</span>
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold text-sm px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {submitting ? 'Submitting…' : 'Submit Tender Enquiry'}
          {!submitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function CommercialTenderCentrePage() {
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>
        {/* Hero */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Commercial</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              Commercial Tender Centre
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mb-8">
              For main contractors, quantity surveyors and facilities managers. Submit tender enquiries, access our PQQ compliance bundle and download verified company credentials.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#tender-form" className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-primary/90 transition-colors">
                Submit a Tender <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a href="#pqq-bundle" className="inline-flex items-center gap-2 border border-border text-foreground font-semibold text-sm px-5 py-2.5 rounded-lg hover:border-primary/60 transition-colors">
                PQQ Bundle <FileText className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Credentials */}
        <section className="py-12 bg-card border-b border-border" aria-label="Verified credentials">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              Verified Credentials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {commercial_tender_centre.CREDENTIALS.map((c, _airoIdx) => {
                const Icon = CREDENTIALSMeta[_airoIdx].icon;

                return (
                  <div key={c.id} className="rounded-lg border border-border bg-background p-4 flex items-start gap-3">
                    <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{c.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.detail}</p>
                      {c.verifyUrl && (
                        <a
                          href={c.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:opacity-80 mt-1"
                        >
                          Verify <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-3">
              <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">
                All Scaffolding Services Kent Ltd is not a member of NASC. Site-specific RAMS are prepared for each individual project and are not available as generic ready-to-use documents.
              </p>
            </div>
          </div>
        </section>

        {/* PQQ Bundle */}
        <section id="pqq-bundle" className="py-12 bg-background border-b border-border" aria-label="PQQ compliance bundle">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              PQQ Compliance Bundle
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              The following documents are available on request for pre-qualification questionnaires. Email{' '}
              <a href="mailto:enquiries@allscaff.uk" className="text-primary hover:opacity-80">enquiries@allscaff.uk</a>{' '}
              with your PQQ reference and required documents.
            </p>
            <div className="space-y-3">
              {commercial_tender_centre.PQQ_ITEMS.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Vendor Information Sheet */}
        <section className="py-12 bg-card border-b border-border" aria-label="Vendor information sheet">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <Accordion title="Supplier / Vendor Information Sheet">
              <div className="divide-y divide-border">
                {commercial_tender_centre.VENDOR_INFO.map((row) => (
                  <div key={row.label} className="flex flex-col sm:flex-row sm:items-center py-2.5 gap-1 sm:gap-4">
                    <span className="text-xs font-semibold text-muted-foreground w-full sm:w-56 shrink-0">{row.label}</span>
                    <span className="text-sm text-foreground">{row.value}</span>
                  </div>
                ))}
              </div>
            </Accordion>
          </div>
        </section>

        {/* Tender Form */}
        <section id="tender-form" className="py-12 bg-background border-b border-border" aria-label="Tender submission form">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              Submit a Tender Enquiry
            </h2>
            <p className="text-muted-foreground text-sm mb-8">
              Complete the form below. A unique tender reference will be generated for your records. After submitting, send drawings, BOQ and site plans by email quoting your reference.
            </p>
            <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
              <TenderForm />
            </div>
          </div>
        </section>

        {/* Direct contact */}
        <section className="py-10 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="flex items-center gap-3">
                <Building2 className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Prefer to speak directly?</p>
                  <p className="text-xs text-muted-foreground">Our commercial team is available Monday to Saturday.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 sm:ml-auto">
                <a href="tel:07956491594" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary transition-colors">
                  <Phone className="w-4 h-4 text-primary" aria-hidden="true" /> 07956 491594
                </a>
                <a href="mailto:enquiries@allscaff.uk" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary transition-colors">
                  <Mail className="w-4 h-4 text-primary" aria-hidden="true" /> enquiries@allscaff.uk
                </a>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-border">
              <Link to="/project-centre" className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:opacity-80 transition-colors">
                <ArrowRight className="w-4 h-4" aria-hidden="true" /> Use the Project Centre for domestic and trade enquiries
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
