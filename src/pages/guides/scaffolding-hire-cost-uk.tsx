import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, AlertCircle } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { guide_hire_cost } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/guides/scaffolding-hire-cost-uk`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: 'UK Scaffolding Hire Costs and Pricing Guide 2026/2027',
      description: guide_hire_cost.meta.description,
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
        { '@type': 'ListItem', position: 3, name: 'UK Scaffolding Hire Costs', item: pageUrl },
      ],
    },
  ],
};

export default function ScaffoldingHireCostUkPage() {
  return (
    <>
      <Helmet>
        <title>{guide_hire_cost.meta.title}</title>
        <meta name="description" content={guide_hire_cost.meta.description} />
        <meta property="og:title" content={guide_hire_cost.meta.title} />
        <meta property="og:description" content={guide_hire_cost.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_hire_cost.meta.title} />
        <meta name="twitter:description" content={guide_hire_cost.meta.description} />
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
              <li className="text-foreground font-medium">UK Scaffolding Hire Costs</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {guide_hire_cost.hero.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight">
              {guide_hire_cost.hero.heading}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">
              {guide_hire_cost.hero.intro}
            </p>
            <div className="mt-6 flex items-start gap-3 bg-muted rounded-lg p-4 border border-border max-w-2xl">
              <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Important:</strong> {guide_hire_cost.hero.disclaimer}
              </p>
            </div>
          </div>
        </section>

        {/* ── Quote CTA Banner ── */}
        <section className="bg-primary py-8 md:py-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h2 className="text-xl md:text-2xl font-bold font-heading text-primary-foreground mb-2 leading-tight">
                  Need an Exact Scaffolding Price for Your Property?
                </h2>
                <p className="text-sm text-primary-foreground/80 max-w-xl">
                  Free site surveys, fixed written quotes, and £10m insured CISRS teams across Dartford, Kent &amp; SE London.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <a
                  href="#contact-form"
                  className="inline-flex items-center justify-center gap-2 bg-primary-foreground text-primary px-5 py-3 rounded font-bold text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Get a Free Dartford &amp; Kent Scaffolding Quote
                </a>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center justify-center gap-2 border-2 border-primary-foreground text-primary-foreground px-5 py-3 rounded font-bold text-sm hover:bg-primary-foreground/10 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" />
                  Call 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">

          {/* Contents */}
          <nav aria-label="Page contents" className="bg-card border border-border rounded-lg p-6 mb-12">
            <h2 className="text-base font-semibold text-foreground mb-4">Contents</h2>
            <ol className="space-y-2 text-sm">
              {[
                ['#why-costs-vary', 'Why scaffolding costs vary'],
                ['#our-rates', 'Our historical working rates'],
                ['#domestic-factors', 'Domestic scaffolding pricing factors'],
                ['#commercial-factors', 'Commercial scaffolding pricing factors'],
                ['#hire-periods', 'Hire periods and weekly charges'],
                ['#temporary-roof', 'Temporary roof systems'],
                ['#pavement-licence', 'Pavement licence costs'],
                ['#comparing-quotes', 'Comparing scaffolding quotes'],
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

          {/* Why costs vary */}
          <section id="why-costs-vary" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.intro.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.intro.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.intro.body2}</p>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.intro.body3}</p>
            <p className="text-muted-foreground">
              If you are looking for established{' '}
              <Link to="/scaffolding-kent" className="text-primary hover:underline">scaffolding firms in Kent</Link>
              {' '}with a proven track record, or need{' '}
              <Link to="/scaffolding-dartford" className="text-primary hover:underline">scaffolding in Dartford</Link>
              {' '}specifically, visit those pages for local pricing context and to request a free quote.
            </p>
          </section>

          {/* Our rates */}
          <section id="our-rates" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.ourRates.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.ourRates.body1}</p>
            <p className="text-muted-foreground mb-6">{guide_hire_cost.ourRates.body2}</p>
            <div className="space-y-4 mb-6">
              {guide_hire_cost.ourRates.factors.map((factor) => (
                <div key={factor.id} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold text-foreground mb-2">{factor.title}</h3>
                  <p className="text-sm text-muted-foreground">{factor.body}</p>
                </div>
              ))}
            </div>
            <div className="bg-muted border border-border rounded-lg p-5">
              <p className="text-sm text-muted-foreground">{guide_hire_cost.ourRates.assessmentNote}</p>
            </div>
          </section>

          {/* Domestic factors */}
          <section id="domestic-factors" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.domesticFactors.heading}
            </h2>
            <p className="text-muted-foreground mb-6">{guide_hire_cost.domesticFactors.intro}</p>
            <div className="space-y-4">
              {guide_hire_cost.domesticFactors.factors.map((factor) => (
                <div key={factor.id} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold text-foreground mb-2">{factor.title}</h3>
                  <p className="text-sm text-muted-foreground">{factor.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Commercial factors */}
          <section id="commercial-factors" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.commercialFactors.heading}
            </h2>
            <p className="text-muted-foreground mb-2">{guide_hire_cost.commercialFactors.intro}</p>
            <p className="text-muted-foreground mb-6 text-sm">
              See our{' '}
              <Link to="/commercial-scaffolding" className="text-primary hover:underline">commercial scaffolding</Link>{' '}
              page for the range of commercial projects we undertake.
            </p>
            <div className="space-y-4">
              {guide_hire_cost.commercialFactors.factors.map((factor) => (
                <div key={factor.id} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold text-foreground mb-2">{factor.title}</h3>
                  <p className="text-sm text-muted-foreground">{factor.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Hire periods */}
          <section id="hire-periods" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.hirePeriods.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.hirePeriods.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.hirePeriods.body2}</p>
            <p className="text-muted-foreground">{guide_hire_cost.hirePeriods.body3}</p>
          </section>

          {/* Temporary roof */}
          <section id="temporary-roof" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.tempRoof.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.tempRoof.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.tempRoof.body2}</p>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.tempRoof.body3}</p>
            <p className="text-muted-foreground">
              See our{' '}
              <Link to="/temporary-roof-systems" className="text-primary hover:underline">temporary roof systems page</Link>{' '}
              for more detail on the types of system we provide.
            </p>
          </section>

          {/* Pavement licence */}
          <section id="pavement-licence" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.pavementLicence.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.pavementLicence.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_hire_cost.pavementLicence.body2}</p>
            <p className="text-muted-foreground">{guide_hire_cost.pavementLicence.body3}</p>
          </section>

          {/* Comparing quotes */}
          <section id="comparing-quotes" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_hire_cost.comparingQuotes.heading}
            </h2>
            <p className="text-muted-foreground mb-6">{guide_hire_cost.comparingQuotes.intro}</p>
            <ul className="space-y-2">
              {guide_hire_cost.comparingQuotes.questions.map((q) => (
                <li key={q.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{q.text}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Related guides */}
          <section className="mb-12">
            <h2 className="text-xl font-bold font-heading text-foreground mb-4">Related guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {guide_hire_cost.relatedGuides.map((link) => {
                const relatedHrefs: Record<string, string> = {
                  rg1: '/guides/temporary-roof-scaffolding-guide',
                  rg2: '/guides/tg20-21-cdm-scaffolding-compliance',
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
          <section id="contact-form" className="bg-card border border-border rounded-lg p-8">
            <h2 className="text-xl font-bold font-heading text-foreground mb-2">
              {guide_hire_cost.cta.heading}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              {guide_hire_cost.cta.body}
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
                  to="/#cost-estimator"
                  className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
                >
                  <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Instant Scaffolding Cost Estimator</p>
                  <p className="text-xs text-muted-foreground">Get an instant ballpark figure for your project on our homepage.</p>
                </Link>
                <Link
                  to="/guides/scaffolding-costs-and-permit-rules-kent"
                  className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
                >
                  <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Kent & SE London Costs & Permit Rules</p>
                  <p className="text-xs text-muted-foreground">Local council permit requirements and cost guidance for Kent and South East London.</p>
                </Link>
              </div>
            </div>
          </section>

        </article>
      </main>
    </>
  );
}
