import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { guide_neighbour_conservatory } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/guides/scaffolding-over-neighbour-conservatory-driveway`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: 'Scaffolding Over a Neighbour\'s Conservatory, Roof or Driveway: Rules & Solutions',
      description: guide_neighbour_conservatory.meta.description,
      url: pageUrl,
      datePublished: '2026-11-15',
      dateModified: '2026-11-15',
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
        { '@type': 'ListItem', position: 3, name: 'Scaffolding Over a Neighbour\'s Conservatory', item: pageUrl },
      ],
    },
  ],
};

export default function ScaffoldingOverNeighbourConservatoryDrivewayPage() {
  return (
    <>
      <Helmet>
        <title>{guide_neighbour_conservatory.meta.title}</title>
        <meta name="description" content={guide_neighbour_conservatory.meta.description} />
        <meta property="og:title" content={guide_neighbour_conservatory.meta.title} />
        <meta property="og:description" content={guide_neighbour_conservatory.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_neighbour_conservatory.meta.title} />
        <meta name="twitter:description" content={guide_neighbour_conservatory.meta.description} />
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
              <li className="text-foreground font-medium">Scaffolding Over a Neighbour's Conservatory</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {guide_neighbour_conservatory.hero.eyebrow}
            </p>
            <h1
              className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground leading-tight mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {guide_neighbour_conservatory.hero.heading}
            </h1>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-6">
              {guide_neighbour_conservatory.hero.intro}
            </p>
            <div className="flex items-start gap-3 bg-muted border border-border rounded p-4 text-sm text-muted-foreground">
              <span className="shrink-0 mt-0.5 text-primary font-bold">ℹ</span>
              <p>{guide_neighbour_conservatory.hero.disclaimer}</p>
            </div>
          </div>
        </section>

        {/* Sections */}
        <section className="py-12 md:py-16 bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-12">
              {guide_neighbour_conservatory.sections.map((section) => (
                <div key={section.id}>
                  <h2
                    className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {section.heading}
                  </h2>
                  <div className="space-y-4">
                    {section.items.map((item) => (
                      <div key={item.id} className="bg-card border border-border rounded-lg p-5">
                        <h3
                          className="text-foreground font-bold mb-2"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {item.heading}
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-12 bg-card border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-8">
              <h2
                className="text-2xl font-extrabold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {guide_neighbour_conservatory.cta.heading}
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                {guide_neighbour_conservatory.cta.body}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://wa.me/447956491594"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-2.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                >
                  WhatsApp Us
                </a>
                <a
                  href="mailto:enquiries@allscaff.uk"
                  className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-2.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"
                >
                  Email a Quote Request
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Related guides */}
        <section className="py-10 bg-background border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-lg font-bold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Related guides
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/guides/scaffolding-hire-cost-uk"
                className="text-sm text-primary hover:underline"
              >
                UK Scaffolding Hire Costs 2026/2027
              </Link>
              <span className="text-border" aria-hidden="true">·</span>
              <Link
                to="/guides/scaffolding-pavement-licence-uk"
                className="text-sm text-primary hover:underline"
              >
                Pavement Licences &amp; Highway Permits
              </Link>
              <span className="text-border" aria-hidden="true">·</span>
              <Link
                to="/guides/tg20-21-cdm-scaffolding-compliance"
                className="text-sm text-primary hover:underline"
              >
                TG20:21 &amp; CDM Compliance
              </Link>
            </div>
          </div>
        </section>

        {/* Contact form */}
        <section className="py-16 bg-card border-t border-border" id="contact">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl font-extrabold text-foreground mb-2"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Get a fixed price for your project
            </h2>
            <p className="text-muted-foreground text-sm mb-8">
              All Scaffolding Services Kent Ltd — Constructionline Gold &amp; Achilles SSIP accredited. Serving Kent and South East London.
            </p>
            <ContactForm />
          </div>
        </section>

        {/* ── Related links ── */}
        <section className="py-10 border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Related resources</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/domestic-scaffolding"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Domestic Scaffolding — Service Page</p>
                <p className="text-xs text-muted-foreground">Our domestic scaffolding service for homeowners across Kent and South East London.</p>
              </Link>
              <Link
                to="/scaffolding-over-conservatory"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Scaffolding Over Conservatory — Service Page</p>
                <p className="text-xs text-muted-foreground">Specialist bridging scaffolding over conservatories, extensions and outbuildings.</p>
              </Link>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
