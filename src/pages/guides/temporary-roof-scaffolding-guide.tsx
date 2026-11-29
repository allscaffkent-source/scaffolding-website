import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { guide_temp_roof } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/guides/temporary-roof-scaffolding-guide`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: 'Temporary Roof Scaffolding Systems: Design, Spans and Costs',
      description: guide_temp_roof.meta.description,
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
        { '@type': 'ListItem', position: 3, name: 'Temporary Roof Systems', item: pageUrl },
      ],
    },
  ],
};

export default function TemporaryRoofScaffoldingGuidePage() {
  return (
    <>
      <Helmet>
        <title>{guide_temp_roof.meta.title}</title>
        <meta name="description" content={guide_temp_roof.meta.description} />
        <meta property="og:title" content={guide_temp_roof.meta.title} />
        <meta property="og:description" content={guide_temp_roof.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_temp_roof.meta.title} />
        <meta name="twitter:description" content={guide_temp_roof.meta.description} />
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
              <li className="text-foreground font-medium">Temporary Roof Systems</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {guide_temp_roof.hero.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight">
              {guide_temp_roof.hero.heading}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">
              {guide_temp_roof.hero.intro}
            </p>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">

          {/* Contents */}
          <nav aria-label="Page contents" className="bg-card border border-border rounded-lg p-6 mb-12">
            <h2 className="text-base font-semibold text-foreground mb-4">Contents</h2>
            <ol className="space-y-2 text-sm">
              {[
                ['#what-is', 'What is a temporary roof system?'],
                ['#when-required', 'When is a temporary roof system required?'],
                ['#system-types', 'Types of temporary roof system'],
                ['#design', 'Design and engineering requirements'],
                ['#spans', 'Span capabilities'],
                ['#weather-protection', 'Weather protection'],
                ['#costs', 'Cost factors'],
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
              {guide_temp_roof.whatIs.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.whatIs.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.whatIs.body2}</p>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.whatIs.body3}</p>
            <p className="text-muted-foreground">
              We provide temporary roof systems for{' '}
              <Link to="/domestic-scaffolding" className="text-primary hover:underline">domestic</Link>{' '}
              and{' '}
              <Link to="/commercial-scaffolding" className="text-primary hover:underline">commercial</Link>{' '}
              projects across Kent and South East London.
            </p>
          </section>

          {/* When required */}
          <section id="when-required" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_temp_roof.whenRequired.heading}
            </h2>
            <p className="text-muted-foreground mb-6">{guide_temp_roof.whenRequired.intro}</p>
            <div className="space-y-4">
              {guide_temp_roof.whenRequired.scenarios.map((s) => (
                <div key={s.id} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold text-foreground mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* System types */}
          <section id="system-types" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_temp_roof.systemTypes.heading}
            </h2>
            <p className="text-muted-foreground mb-6">{guide_temp_roof.systemTypes.intro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guide_temp_roof.systemTypes.types.map((t) => (
                <div key={t.id} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold text-foreground mb-2">{t.title}</h3>
                  <p className="text-sm text-muted-foreground">{t.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Design */}
          <section id="design" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_temp_roof.design.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.design.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.design.body2}</p>
            <p className="text-muted-foreground">{guide_temp_roof.design.body3}</p>
          </section>

          {/* Spans */}
          <section id="spans" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_temp_roof.spans.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.spans.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.spans.body2}</p>
            <p className="text-muted-foreground">{guide_temp_roof.spans.body3}</p>
          </section>

          {/* Weather protection */}
          <section id="weather-protection" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_temp_roof.weatherProtection.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.weatherProtection.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.weatherProtection.body2}</p>
            <p className="text-muted-foreground">{guide_temp_roof.weatherProtection.body3}</p>
          </section>

          {/* Costs */}
          <section id="costs" className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_temp_roof.costs.heading}
            </h2>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.costs.body1}</p>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.costs.body2}</p>
            <p className="text-muted-foreground mb-4">{guide_temp_roof.costs.body3}</p>
            <p className="text-muted-foreground">
              For a broader overview of scaffolding pricing factors, see our{' '}
              <Link to="/guides/scaffolding-hire-cost-uk" className="text-primary hover:underline">UK scaffolding hire costs guide</Link>.
              We operate across{' '}
              <Link to="/scaffolding-in-maidstone" className="text-primary hover:underline">Maidstone</Link>,{' '}
              <Link to="/scaffolding-in-gravesend" className="text-primary hover:underline">Gravesend</Link>,{' '}
              <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>{' '}
              and the wider Kent area.
            </p>
          </section>

          {/* Related guides */}
          <section className="mb-12">
            <h2 className="text-xl font-bold font-heading text-foreground mb-4">Related guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {guide_temp_roof.relatedGuides.map((link) => {
                const relatedHrefs: Record<string, string> = {
                  rg1: '/guides/scaffolding-hire-cost-uk',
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
          <section className="bg-card border border-border rounded-lg p-8">
            <h2 className="text-xl font-bold font-heading text-foreground mb-2">
              {guide_temp_roof.cta.heading}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              {guide_temp_roof.cta.body}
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
                  to="/temporary-roof-systems"
                  className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
                >
                  <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Temporary Roof Systems — Service Page</p>
                  <p className="text-xs text-muted-foreground">Our temporary roof system service: shrink-wrap, aluminium and bespoke solutions.</p>
                </Link>
              </div>
            </div>
          </section>

        </article>
      </main>
    </>
  );
}
