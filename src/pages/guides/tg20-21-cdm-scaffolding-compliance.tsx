import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { guide_tg20 } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/guides/tg20-21-cdm-scaffolding-compliance`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: 'TG20:21 and CDM 2015 Scaffolding Compliance Guide',
      description: guide_tg20.meta.description,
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
        { '@type': 'ListItem', position: 3, name: 'TG20:21 and CDM Compliance', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is TG20:21?',
          acceptedAnswer: { '@type': 'Answer', text: guide_tg20.tg20.body1 },
        },
        {
          '@type': 'Question',
          name: 'When is a bespoke scaffold design required?',
          acceptedAnswer: { '@type': 'Answer', text: guide_tg20.bespokeDesign.body1 },
        },
        {
          '@type': 'Question',
          name: 'How often must scaffolding be inspected?',
          acceptedAnswer: { '@type': 'Answer', text: guide_tg20.inspection.body1 },
        },
      ],
    },
  ],
};

export default function Tg2021CdmScaffoldingCompliancePage() {
  return (
    <>
      <Helmet>
        <title>{guide_tg20.meta.title}</title>
        <meta name="description" content={guide_tg20.meta.description} />
        <meta property="og:title" content={guide_tg20.meta.title} />
        <meta property="og:description" content={guide_tg20.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_tg20.meta.title} />
        <meta name="twitter:description" content={guide_tg20.meta.description} />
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
              <li className="text-foreground font-medium">TG20:21 and CDM Compliance</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {guide_tg20.hero.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight">
              {guide_tg20.hero.heading}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">
              {guide_tg20.hero.intro}
            </p>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">

          {/* Contents */}
          <nav aria-label="Page contents" className="bg-card border border-border rounded-lg p-6 mb-12">
            <h2 className="text-base font-semibold text-foreground mb-4">Contents</h2>
            <ol className="space-y-2 text-sm">
              {[
                ['#tg20', 'What is TG20:21?'],
                ['#compliance-sheets', 'TG20:21 compliance sheets'],
                ['#bespoke-design', 'Bespoke scaffold design'],
                ['#cdm', 'CDM 2015 and scaffolding'],
                ['#rams', 'RAMS — Risk Assessments and Method Statements'],
                ['#inspection', 'Scaffold inspection requirements'],
                ['#handover', 'Scaffold handover'],
                ['#cisrs', 'CISRS — scaffolder competence'],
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

          <section id="tg20" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.tg20.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.tg20.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.tg20.body2}</p>
            <p className="text-muted-foreground">{guide_tg20.tg20.body3}</p>
          </section>

          <section id="compliance-sheets" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.complianceSheets.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.complianceSheets.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.complianceSheets.body2}</p>
            <p className="text-muted-foreground">{guide_tg20.complianceSheets.body3}</p>
          </section>

          <section id="bespoke-design" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.bespokeDesign.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.bespokeDesign.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.bespokeDesign.body2}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.bespokeDesign.body3}</p>
            <p className="text-muted-foreground">
              We provide fully compliant scaffolding for{' '}
              <Link to="/commercial-scaffolding" className="text-primary hover:underline">commercial projects</Link>{' '}
              across Kent and South East London, including projects requiring bespoke structural design.
            </p>
          </section>

          <section id="cdm" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.cdm.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.cdm.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.cdm.body2}</p>
            <p className="text-muted-foreground">{guide_tg20.cdm.body3}</p>
          </section>

          <section id="rams" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.rams.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.rams.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.rams.body2}</p>
            <p className="text-muted-foreground">{guide_tg20.rams.body3}</p>
          </section>

          <section id="inspection" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.inspection.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.inspection.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.inspection.body2}</p>
            <p className="text-muted-foreground">{guide_tg20.inspection.body3}</p>
          </section>

          <section id="handover" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.handover.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.handover.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.handover.body2}</p>
            <p className="text-muted-foreground">{guide_tg20.handover.body3}</p>
          </section>

          <section id="cisrs" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_tg20.cisrs.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_tg20.cisrs.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.cisrs.body2}</p>
            <p className="text-muted-foreground mb-4">{guide_tg20.cisrs.body3}</p>
            <p className="text-muted-foreground">
              All Scaffolding Services Kent Ltd employs CISRS-carded operatives across all projects in{' '}
              <Link to="/scaffolding-in-bromley" className="text-primary hover:underline">Bromley</Link>,{' '}
              <Link to="/scaffolding-in-swanley" className="text-primary hover:underline">Swanley</Link>,{' '}
              <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>{' '}
              and the wider area.
            </p>
          </section>

          {/* Related guides */}
          <section className="mb-12">
            <h2 className="text-xl font-bold font-heading text-foreground mb-4">Related guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {guide_tg20.relatedGuides.map((link) => {
                const relatedHrefs: Record<string, string> = {
                  rg1: '/guides/scaffolding-hire-cost-uk',
                  rg2: '/guides/temporary-roof-scaffolding-guide',
                  rg3: '/guides/scaffolding-pavement-licence-uk',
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

          {/* CTA */}
          <section className="bg-card border border-border rounded-lg p-8">
            <h2 className="text-xl font-bold font-heading text-foreground mb-2">
              {guide_tg20.cta.heading}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              {guide_tg20.cta.body}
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
                  to="/commercial-scaffolding"
                  className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
                >
                  <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Commercial Scaffolding — Service Page</p>
                  <p className="text-xs text-muted-foreground">Our commercial scaffolding service: TG20:21 compliant, CDM 2015 ready, fully accredited.</p>
                </Link>
              </div>
            </div>
          </section>

        </article>
      </main>
    </>
  );
}
