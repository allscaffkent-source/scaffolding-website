import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, ExternalLink, AlertCircle } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { guide_pavement_licence } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/guides/scaffolding-pavement-licence-uk`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: 'Scaffolding Pavement Licences and Highway Permits in England',
      description: guide_pavement_licence.meta.description,
      url: pageUrl,
      datePublished: '2026-11-14',
      dateModified: '2026-11-14',
      author: { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'All Scaffolding Services Kent Ltd' },
      publisher: { '@type': 'Organization', '@id': `${siteUrl}/#organization` },
      isPartOf: { '@id': `${siteUrl}/#website` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${siteUrl}/guides` },
        { '@type': 'ListItem', position: 3, name: 'Pavement Licences and Highway Permits', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: guide_pavement_licence.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export default function ScaffoldingPavementLicenceUkPage() {
  return (
    <>
      <Helmet>
        <title>{guide_pavement_licence.meta.title}</title>
        <meta name="description" content={guide_pavement_licence.meta.description} />
        <meta property="og:title" content={guide_pavement_licence.meta.title} />
        <meta property="og:description" content={guide_pavement_licence.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_pavement_licence.meta.title} />
        <meta name="twitter:description" content={guide_pavement_licence.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd).replace(/</g, '\\u003c')}
        </script>
      </Helmet>

      <main>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li><Link to="/guides" className="hover:text-primary transition-colors">Guides</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground font-medium">Pavement Licences and Highway Permits</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {guide_pavement_licence.hero.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight">
              {guide_pavement_licence.hero.heading}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">
              {guide_pavement_licence.hero.intro}
            </p>
            <div className="mt-6 flex items-start gap-3 bg-muted rounded-lg p-4 border border-border max-w-2xl">
              <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Important:</strong> {guide_pavement_licence.hero.disclaimer}
              </p>
            </div>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">

          {/* Contents */}
          <nav aria-label="Page contents" className="bg-card border border-border rounded-lg p-6 mb-12">
            <h2 className="text-base font-semibold text-foreground mb-4">Contents</h2>
            <ol className="space-y-2 text-sm">
              {[
                ['#what-is', 'What is a scaffolding pavement licence?'],
                ['#legal-basis', 'Legal basis for pavement licences'],
                ['#when-required', 'When is a licence required?'],
                ['#application-process', 'The application process'],
                ['#fees', 'Fees and costs'],
                ['#lead-times', 'Lead times'],
                ['#conditions', 'Licence conditions and requirements'],
                ['#pedestrian-access', 'Pedestrian access and public safety'],
                ['#traffic-management', 'Traffic management'],
                ['#responsibilities', 'Contractor and property-owner responsibilities'],
                ['#kent-se-london', 'Pavement licences in Kent and South East London'],
                ['#faq', 'Common questions'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-primary hover:underline flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 shrink-0" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* What is */}
          <section id="what-is" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.whatIs.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.whatIs.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.whatIs.body2}</p>
            <p className="text-muted-foreground">{guide_pavement_licence.whatIs.body3}</p>
          </section>

          {/* Legal basis */}
          <section id="legal-basis" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.legalBasis.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.legalBasis.body1}</p>
            <blockquote className="border-l-4 border-primary pl-6 py-2 mb-6 bg-muted rounded-r-lg">
              <p className="text-sm text-muted-foreground italic">
                {guide_pavement_licence.legalBasis.quote}
              </p>
              <cite className="text-xs text-muted-foreground mt-2 block not-italic">
                — {guide_pavement_licence.legalBasis.quoteSource}
              </cite>
            </blockquote>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.legalBasis.body2}</p>
            <p className="text-muted-foreground">{guide_pavement_licence.legalBasis.body3}</p>
          </section>

          {/* When required */}
          <section id="when-required" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.whenRequired.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.whenRequired.intro}</p>
            <ul className="space-y-2 mb-6">
              {guide_pavement_licence.whenRequired.scenarios.map((s) => (
                <li key={s.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{s.text}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.whenRequired.privateNote}</p>
            <div className="bg-card border border-border rounded-lg p-5">
              <h3 className="text-base font-semibold text-foreground mb-2">Private land vs public highway</h3>
              <p className="text-sm text-muted-foreground">{guide_pavement_licence.whenRequired.boundaryNote}</p>
            </div>
          </section>

          {/* Application process */}
          <section id="application-process" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.applicationProcess.heading}
            </h2>
            <p className="text-muted-foreground mb-6">{guide_pavement_licence.applicationProcess.intro}</p>
            <div className="space-y-3">
              {guide_pavement_licence.applicationProcess.steps.map((step) => (
                <div key={step.id} className="flex gap-4 bg-card border border-border rounded-lg p-5">
                  <span className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                    {step.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-1">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Fees */}
          <section id="fees" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.fees.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.fees.intro}</p>
            <ul className="space-y-2 mb-6">
              {guide_pavement_licence.fees.feeTypes.map((ft) => (
                <li key={ft.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{ft.text}</span>
                </li>
              ))}
            </ul>
            <div className="bg-muted rounded-lg p-6 mb-6 border border-border">
              <h3 className="text-base font-semibold text-foreground mb-3">Fee variation between authorities</h3>
              <p className="text-sm text-muted-foreground mb-3">{guide_pavement_licence.fees.variationNote}</p>
              <p className="text-sm text-muted-foreground">{guide_pavement_licence.fees.noPublishNote}</p>
            </div>
            <p className="text-muted-foreground">{guide_pavement_licence.fees.additionalCosts}</p>
          </section>

          {/* Lead times */}
          <section id="lead-times" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.leadTimes.heading}
            </h2>
            <p className="text-muted-foreground mb-6">{guide_pavement_licence.leadTimes.intro}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {guide_pavement_licence.leadTimes.tiers.map((tier) => (
                <div key={tier.id} className="bg-card border border-border rounded-lg p-5 text-center">
                  <p className="text-xs text-muted-foreground mb-1">{tier.label}</p>
                  <p className="text-xl font-bold text-primary mb-2">{tier.time}</p>
                  <p className="text-xs text-muted-foreground">{tier.note}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground">{guide_pavement_licence.leadTimes.caveat}</p>
          </section>

          {/* Conditions */}
          <section id="conditions" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.conditions.heading}
            </h2>
            <p className="text-muted-foreground mb-6">{guide_pavement_licence.conditions.intro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guide_pavement_licence.conditions.items.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Pedestrian access */}
          <section id="pedestrian-access" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.pedestrianAccess.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.pedestrianAccess.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.pedestrianAccess.body2}</p>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.pedestrianAccess.intro}</p>
            <ul className="space-y-2">
              {guide_pavement_licence.pedestrianAccess.responsibilities.map((r) => (
                <li key={r.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{r.text}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Traffic management */}
          <section id="traffic-management" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.trafficManagement.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.trafficManagement.body1}</p>
            <ul className="space-y-2 mb-6">
              {guide_pavement_licence.trafficManagement.measures.map((m) => (
                <li key={m.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{m.text}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.trafficManagement.body2}</p>
            <p className="text-muted-foreground">{guide_pavement_licence.trafficManagement.body3}</p>
          </section>

          {/* Responsibilities */}
          <section id="responsibilities" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.responsibilities.heading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">
                  {guide_pavement_licence.responsibilities.contractor.title}
                </h3>
                <ul className="space-y-2">
                  {guide_pavement_licence.responsibilities.contractor.items.map((item) => (
                    <li key={item.id} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <ChevronRight className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">
                  {guide_pavement_licence.responsibilities.owner.title}
                </h3>
                <ul className="space-y-2">
                  {guide_pavement_licence.responsibilities.owner.items.map((item) => (
                    <li key={item.id} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <ChevronRight className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="bg-muted rounded-lg p-5 border border-border">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Note on legal responsibility:</strong> {guide_pavement_licence.responsibilities.legalNote}
              </p>
            </div>
          </section>

          {/* Kent and SE London */}
          <section id="kent-se-london" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_pavement_licence.kentSeLondon.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.kentSeLondon.intro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {guide_pavement_licence.kentSeLondon.areas.map((area) => (
                <div key={area.id} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold text-foreground mb-2">{area.area}</h3>
                  <p className="text-sm text-muted-foreground">{area.authorities}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground mb-4">{guide_pavement_licence.kentSeLondon.body}</p>
            <p className="text-muted-foreground">
              We manage pavement licence applications for projects in{' '}
              <Link to="/scaffolding-in-bromley" className="text-primary hover:underline">Bromley</Link>,{' '}
              <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>,{' '}
              <Link to="/scaffolding-in-gravesend" className="text-primary hover:underline">Gravesend</Link>,{' '}
              <Link to="/scaffolding-in-maidstone" className="text-primary hover:underline">Maidstone</Link>,{' '}
              <Link to="/scaffolding-in-swanley" className="text-primary hover:underline">Swanley</Link>{' '}
              and across the wider Kent and South East London area.
            </p>
          </section>

          {/* FAQ */}
          <section id="faq" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-6">
              {guide_pavement_licence.faq.heading}
            </h2>
            <div className="space-y-4">
              {guide_pavement_licence.faq.items.map((item) => (
                <details key={item.id} className="bg-card border border-border rounded-lg group">
                  <summary className="flex items-center justify-between p-5 cursor-pointer font-semibold text-foreground text-sm list-none">
                    <span>{item.q}</span>
                    <ChevronRight className="w-4 h-4 text-primary shrink-0 transition-transform group-open:rotate-90" />
                  </summary>
                  <div className="px-5 pb-5">
                    <p className="text-sm text-muted-foreground">{item.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* Related guides */}
          <section className="mb-12">
            <h2 className="text-xl font-bold font-heading text-foreground mb-4">Related guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {guide_pavement_licence.relatedGuides.map((link) => {
                const relatedHrefs: Record<string, string> = {
                  rg1: '/guides/scaffolding-hire-cost-uk',
                  rg2: '/guides/temporary-roof-scaffolding-guide',
                  rg3: '/guides/tg20-21-cdm-scaffolding-compliance',
                };
                return (
                  <Link key={link.id} to={relatedHrefs[link.id] ?? '/guides'} className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group">
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                      <ChevronRight className="w-4 h-4 text-primary shrink-0" />
                      <span>{link.label}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* External references */}
          <section className="mb-12 bg-muted rounded-lg p-6 border border-border">
            <h2 className="text-base font-semibold text-foreground mb-3">External references</h2>
            <ul className="space-y-2">
              {guide_pavement_licence.externalRefs.map((ref) => (
                <li key={ref.id} className="flex items-start gap-2 text-sm">
                  <ExternalLink className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <a href={ref.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">{ref.label}</a>
                    <span className="text-muted-foreground"> — {ref.note}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* CTA */}
          <section className="bg-card border border-border rounded-lg p-8">
            <h2 className="text-xl font-bold font-heading text-foreground mb-2">
              {guide_pavement_licence.cta.heading}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              {guide_pavement_licence.cta.body}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <a
                href="tel:07956491594"
                className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <Phone className="w-4 h-4" />
                07956 491594
              </a>
            </div>
            <ContactForm />
          </section>

          {/* ── Related links ── */}
          <section className="py-10 border-t border-border">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Related resources</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  to="/guides/scaffolding-costs-and-permit-rules-kent"
                  className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
                >
                  <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Kent & SE London Costs & Permit Rules</p>
                  <p className="text-xs text-muted-foreground">Local council permit requirements and cost guidance specific to Kent and South East London.</p>
                </Link>
              </div>
            </div>
          </section>

        </article>
      </main>
    </>
  );
}
