import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { ChevronRight, HardHat, Building2, Home, Users, CheckCircle2 } from 'lucide-react';
import { case_studies } from 'virtual:content';
import ContactForm from '@/components/allscaff/ContactForm';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/case-studies`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const categoryIcon: Record<string, React.ComponentType<{ className?: string }>> = {
  Commercial: Building2,
  Domestic: Home,
  'Public sector': Users,
  Industrial: HardHat,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: case_studies.metaTitle,
      description: case_studies.metaDesc,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-11-25',
      dateModified: '2026-11-25',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Case Studies', item: pageUrl },
      ],
    },
  ],
};

export default function CaseStudiesPage() {
  return (
    <>
      <Helmet>
        <title>{case_studies.metaTitle}</title>
        <meta name="description" content={case_studies.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={case_studies.metaTitle} />
        <meta property="og:description" content={case_studies.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={case_studies.metaTitle} />
        <meta name="twitter:description" content={case_studies.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd).replace(/</g, '\\u003c')}
        </script>
      </Helmet>

      <main>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="bg-card border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground font-medium">Case Studies</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {case_studies.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight max-w-3xl">
              {case_studies.h1}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-6">
              {case_studies.intro}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Discuss your project
                <ChevronRight className="w-4 h-4" />
              </a>
              <Link
                to="/commercial-scaffolding"
                className="inline-flex items-center gap-2 bg-card border border-border text-foreground px-5 py-2.5 rounded font-semibold text-sm hover:border-primary transition-colors"
              >
                Commercial scaffolding
              </Link>
            </div>
          </div>
        </section>

        {/* Case studies grid */}
        <section className="py-14 md:py-16 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-10">
              {case_studies.caseStudies.map((cs) => {
                const Icon = categoryIcon[cs.category] ?? HardHat;
                return (
                  <article key={cs.id} className="bg-card border border-border rounded-lg overflow-hidden">
                    {/* Header */}
                    <div className="border-b border-border px-6 py-5 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-primary uppercase tracking-wide">{cs.category}</span>
                          <span className="text-xs text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">{cs.location}</span>
                        </div>
                        <h2 className="text-lg font-bold font-heading text-foreground leading-snug">
                          {cs.title}
                        </h2>
                      </div>
                    </div>

                    {/* Meta strip */}
                    <div className="border-b border-border px-6 py-3 flex flex-wrap gap-x-6 gap-y-1">
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Client: </span>{cs.client}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Scope: </span>{cs.scope}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Duration: </span>{cs.duration}
                      </div>
                    </div>

                    {/* Body */}
                    <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <h3 className="text-xs font-bold text-foreground uppercase tracking-wide mb-2">Project summary</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{cs.summary}</p>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-foreground uppercase tracking-wide mb-2">Challenge</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{cs.challenge}</p>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-foreground uppercase tracking-wide mb-2">Solution and outcome</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{cs.solution}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed mt-3">{cs.outcome}</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Credentials strip */}
        <section className="bg-primary py-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold font-heading text-primary-foreground mb-5">
              Why clients choose All Scaffolding Services Kent Ltd
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                'Constructionline Gold accredited',
                'Achilles SSIP accredited',
                'CISRS-qualified operatives',
                '£10 million public liability insurance',
                'CDM 2015 compliant — full documentation as standard',
                'Over 34 years of scaffolding industry experience',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Related links */}
        <section className="bg-card border-t border-border py-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-base font-bold font-heading text-foreground mb-4">Related pages</h2>
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Commercial scaffolding', path: '/commercial-scaffolding' },
                { label: 'Industrial scaffolding', path: '/industrial-scaffolding' },
                { label: 'Scaffolding for main contractors', path: '/scaffolding-for-main-contractors' },
                { label: 'Scaffolding for housing associations', path: '/scaffolding-for-housing-associations' },
                { label: 'Scaffolding for schools', path: '/scaffolding-for-schools' },
                { label: 'Refurbishment scaffolding', path: '/refurbishment-scaffolding' },
                { label: 'About us', path: '/about-us' },
              ].map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="inline-flex items-center gap-1.5 text-xs font-medium bg-background border border-border text-foreground px-3 py-1.5 rounded hover:border-primary hover:text-primary transition-colors"
                >
                  <ChevronRight className="w-3 h-3 text-primary" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 bg-background border-t border-border" id="contact">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">Discuss your project</p>
                <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
                  Get a quote for your scaffolding project
                </h2>
                <p className="text-muted-foreground mb-6">
                  Contact All Scaffolding Services Kent Ltd to discuss your project. We carry out free site surveys across Kent and South East London and provide detailed quotations.
                </p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p><span className="font-medium text-foreground">Phone:</span> <a href="tel:07956491594" className="hover:text-primary transition-colors">07956 491594</a></p>
                  <p><span className="font-medium text-foreground">Email:</span> <a href="mailto:enquiries@allscaff.uk" className="hover:text-primary transition-colors">enquiries@allscaff.uk</a></p>
                  <p className="text-xs text-muted-foreground">Mon–Sun, 06:30–20:00</p>
                </div>
              </div>
              <div><ContactForm /></div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
