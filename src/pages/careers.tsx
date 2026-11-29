import { Helmet } from '@dr.pogodin/react-helmet';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { useState, useRef } from 'react';
import { careers } from 'virtual:content';

const slug = 'careers';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const POSITIONS = [
  'Advanced Scaffolder',
  'Part 2 Scaffolder',
  'Part 1 Scaffolder',
  'Scaffolding Labourer',
  'HGV Driver',
  'Scaffolding Supervisor',
  'Other',
] as const;

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export default function CareersPage() {
  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormState('submitting');
    setErrorMsg('');

    const fd = new FormData(e.currentTarget);

    const fullName     = (fd.get('fullName')     as string).trim();
    const telephone    = (fd.get('telephone')    as string).trim();
    const email        = (fd.get('email')        as string).trim();
    const position     = (fd.get('position')     as string).trim();
    const experience   = (fd.get('experience')   as string).trim();
    const cisrs        = (fd.get('cisrs')        as string).trim();
    const licence      = (fd.get('licence')      as string).trim();
    const area         = (fd.get('area')         as string).trim();
    const availability = (fd.get('availability') as string).trim();
    const additional   = (fd.get('additional')   as string).trim();

    const lines: string[] = [
      `Position applied for: ${position}`,
      telephone    ? `Telephone: ${telephone}`                    : '',
      experience   ? `Experience: ${experience}`                  : '',
      cisrs        ? `CISRS card type: ${cisrs}`                  : '',
      licence      ? `Driving licence category: ${licence}`       : '',
      area         ? `Preferred working area: ${area}`            : '',
      availability ? `Availability / start date: ${availability}` : '',
      additional   ? `Additional information: ${additional}`      : '',
    ].filter(Boolean);

    const messageBody = [`Careers enquiry from ${fullName}`, '', ...lines].join('\n');

    const payload = {
      conversation: {
        messages_attributes: [{ body: messageBody }],
        data: { position, telephone, preferred_area: area, availability },
      },
      user: { name: fullName, email, mobile: telephone },
      _gotcha: '',
    };

    try {
      const res = await fetch('/api/contact/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? `Server error ${res.status}`);
      }

      setFormState('success');
      formRef.current?.reset();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setErrorMsg(msg);
      setFormState('error');
    }
  }

  const inputClass =
    'w-full rounded-md border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition';
  const labelClass = 'block text-sm font-semibold text-foreground mb-1';
  const requiredMark = <span className="text-primary ml-0.5" aria-hidden="true">*</span>;

  return (
    <>
      <Helmet>
        <title>{careers.metaTitle}</title>
        <meta name="description" content={careers.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={careers.metaTitle} />
        <meta property="og:description" content={careers.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={careers.metaTitle} />
        <meta name="twitter:description" content={careers.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${pageUrl}#webpage`,
              name: careers.metaTitle,
              url: pageUrl,
              description: careers.metaDesc,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-09-09',
              dateModified: '2026-09-09',
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${pageUrl}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: 'Careers', item: pageUrl },
              ],
            },
          ],
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── Hero / intro ── */}
        <section className="bg-secondary text-secondary-foreground py-xxl">
          <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-3">
              {careers.eyebrow}
            </p>
            <h1
              className="text-4xl sm:text-5xl font-extrabold leading-tight mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {careers.h1}
            </h1>
            <div className="max-w-2xl space-y-4 text-base leading-relaxed text-secondary-foreground/90">
              <p>{careers.intro1}</p>
              <p>{careers.intro2}</p>
              <p>{careers.intro3}</p>
              <p>{careers.intro4}</p>
            </div>
          </div>
        </section>

        {/* ── Form ── */}
        <section className="py-xxl bg-background">
          <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2
                className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {careers.formHeading}
              </h2>
              <p className="text-muted-foreground text-sm mb-8">
                {careers.formRequiredNote}
              </p>

              {formState === 'success' ? (
                <div
                  role="alert"
                  className="rounded-lg border border-border bg-card p-6 text-foreground"
                >
                  <p className="font-semibold text-base mb-1">{careers.successHeading}</p>
                  <p className="text-muted-foreground text-sm">{careers.successBody}</p>
                </div>
              ) : (
                <form
                  ref={formRef}
                  onSubmit={handleSubmit}
                  noValidate
                  aria-label="Careers registration form"
                >
                  {/* Honeypot */}
                  <input type="text" name="_gotcha" className="hidden" aria-hidden="true" tabIndex={-1} />

                  <div className="space-y-5">

                    <div>
                      <label htmlFor="careers-fullName" className={labelClass}>
                        Full name{requiredMark}
                      </label>
                      <input
                        id="careers-fullName"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Your full name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-telephone" className={labelClass}>
                        Telephone number{requiredMark}
                      </label>
                      <input
                        id="careers-telephone"
                        name="telephone"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="e.g. 07700 900000"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-email" className={labelClass}>
                        Email address{requiredMark}
                      </label>
                      <input
                        id="careers-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="your@email.com"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-position" className={labelClass}>
                        Position interested in{requiredMark}
                      </label>
                      <select
                        id="careers-position"
                        name="position"
                        required
                        defaultValue=""
                        className={inputClass}
                      >
                        <option value="" disabled>Select a position…</option>
                        {POSITIONS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="careers-experience" className={labelClass}>
                        Relevant scaffolding or driving experience
                      </label>
                      <textarea
                        id="careers-experience"
                        name="experience"
                        rows={4}
                        placeholder="Briefly describe your relevant experience…"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-cisrs" className={labelClass}>
                        CISRS card type, if applicable
                      </label>
                      <input
                        id="careers-cisrs"
                        name="cisrs"
                        type="text"
                        placeholder="e.g. Advanced Scaffolder, Supervisor"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-licence" className={labelClass}>
                        Driving licence category, if applicable
                      </label>
                      <input
                        id="careers-licence"
                        name="licence"
                        type="text"
                        placeholder="e.g. Category C, C+E"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-area" className={labelClass}>
                        Preferred working area
                      </label>
                      <input
                        id="careers-area"
                        name="area"
                        type="text"
                        placeholder="e.g. Dartford, Maidstone, South East London"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-availability" className={labelClass}>
                        Availability / potential start date
                      </label>
                      <input
                        id="careers-availability"
                        name="availability"
                        type="text"
                        placeholder="e.g. Immediately, 1 month's notice, January 2027"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="careers-additional" className={labelClass}>
                        Additional information
                      </label>
                      <textarea
                        id="careers-additional"
                        name="additional"
                        rows={4}
                        placeholder="Anything else you would like us to know…"
                        className={inputClass}
                      />
                    </div>

                    <div className="rounded-md border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
                      <strong className="text-foreground">CV: </strong>
                      <span>{careers.cvNote}</span>
                      {' '}
                      <a href="/contact" className="text-primary underline underline-offset-2 hover:no-underline">
                        Contact page
                      </a>.
                    </div>

                    {formState === 'error' && (
                      <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        {errorMsg || 'Something went wrong. Please try again or call us directly.'}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={formState === 'submitting'}
                      className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-sm px-8 py-3 hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {formState === 'submitting' ? careers.submittingLabel : careers.submitLabel}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ── Privacy notice ── */}
        <section className="py-xl bg-muted border-t border-border">
          <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2
                className="text-lg font-bold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {careers.privacyHeading}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                <span>{careers.privacyBody}</span>
                {' '}
                <a
                  href="/privacy-policy"
                  className="text-primary underline underline-offset-2 hover:no-underline"
                >
                  Privacy Policy
                </a>.
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
