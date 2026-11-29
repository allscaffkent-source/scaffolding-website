import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, Info, ExternalLink, AlertTriangle } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import PavementLicenceNavigator from '@/components/allscaff/PavementLicenceNavigator';
import { council_pavement_licences as page } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/council-pavement-licences`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: page.meta.title,
      description: page.meta.description,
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
        { '@type': 'ListItem', position: 2, name: 'Council Pavement Licences', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faqpage`,
      mainEntity: page.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export default function CouncilPavementLicencesPage() {
  return (
    <>
      <Helmet>
        <title>{page.meta.title}</title>
        <meta name="description" content={page.meta.description} />
        <meta property="og:title" content={page.meta.title} />
        <meta property="og:description" content={page.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.meta.title} />
        <meta name="twitter:description" content={page.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── HERO ── */}
        <section className="bg-card border-b border-border py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground">Council Pavement Licences</span>
            </nav>
            <p className="text-primary text-sm font-semibold uppercase tracking-wide mb-3">{page.hero.eyebrow}</p>
            <h1
              className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.hero.headline}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-6">{page.hero.subheadline}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href="tel:07956491594"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
              <Link
                to="#contact"
                className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors"
              >
                Ask About Your Council
              </Link>
            </div>
          </div>
        </section>

        {/* ── POSTCODE NAVIGATOR ── */}
        <section className="py-12 bg-background border-b border-border" aria-label="Postcode lookup">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
              <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-2">Interactive Lookup</p>
              <h2 className="text-2xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Find Your Highway Authority
              </h2>
            </div>
            <PavementLicenceNavigator />
          </div>
        </section>

        {/* ── INTRO ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.intro.heading}
            </h2>
            <div className="space-y-4">
              <p className="text-muted-foreground text-lg leading-relaxed">{page.intro.body1}</p>
              <p className="text-muted-foreground text-lg leading-relaxed">{page.intro.body2}</p>
            </div>
          </div>
        </section>

        {/* ── COUNCIL DIRECTORY ── */}
        <section className="py-14 bg-card border-y border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.councils.heading}
            </h2>
            <div className="flex items-start gap-2 bg-muted border border-border rounded-lg p-4 mb-8">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">{page.councils.disclaimer}</p>
            </div>
            <div className="space-y-4">
              {page.councils.items.map((council) => (
                <div key={council.id} className="bg-background border border-border rounded-xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-bold text-foreground text-lg">{council.council}</h3>
                      <p className="text-sm text-muted-foreground">{council.area}</p>
                    </div>
                    <a
                      href={council.contactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-primary text-sm font-semibold hover:underline shrink-0"
                    >
                      Council website
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-3">
                    <div className="bg-muted rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">Licence type</p>
                      <p className="text-sm font-semibold text-foreground">{council.licenceName}</p>
                    </div>
                    <div className="bg-muted rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">Typical fee</p>
                      <p className="text-sm font-bold text-primary">{council.typicalFee}</p>
                    </div>
                    <div className="bg-muted rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">Typical timescale</p>
                      <p className="text-sm font-semibold text-foreground">{council.typicalTimescale}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{council.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PROCESS ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.process.heading}
            </h2>
            <div className="space-y-4">
              {page.process.steps.map((step) => (
                <div key={step.id} className="flex items-start gap-4 bg-card border border-border rounded-xl p-6">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center shrink-0">
                    {step.step}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground mb-2">{step.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── WARNING ── */}
        <section className="py-8 bg-card border-y border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-3 bg-destructive/10 border border-destructive/30 rounded-xl p-5">
              <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-foreground leading-relaxed">
                <strong>Important:</strong> Erecting scaffolding on or over a public highway without a valid licence is a criminal offence under the Highways Act 1980. All Scaffolding Services Kent Ltd will not erect scaffold over public highways without the appropriate licence in place. We strongly advise all clients to allow adequate time for the application process.
              </p>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.faq.heading}
            </h2>
            <div className="space-y-4">
              {page.faq.items.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-bold text-foreground mb-2">{item.q}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section id="contact" className="py-16 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <h2
                  className="text-3xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {page.cta.heading}
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">{page.cta.body}</p>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded-lg hover:bg-accent transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  07956 491594
                </a>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
