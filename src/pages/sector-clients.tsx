import { sector_clients as page } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, CheckCircle2, ArrowRight } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';

const siteUrl = 'https://allscaff.uk';
const slug = 'sector-clients';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/${slug}#webpage`,
      name: page.metaTitle,
      url: `${siteUrl}/${slug}`,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-09-29',
      dateModified: '2026-09-29',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/${slug}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
        { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: `${siteUrl}/${slug}` },
      ],
    },
      {
        '@type': 'LocalBusiness',
        '@id': `${siteUrl}/#organization`,
        name: 'All Scaffolding Services Kent Ltd',
        url: siteUrl,
        telephone: '+447956491594',
        email: 'enquiries@allscaff.uk',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'The Coach House, Lower Rd, Hextable',
          addressLocality: 'Swanley',
          postalCode: 'BR8 7RZ',
          addressCountry: 'GB',
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '06:30',
            closes: '20:00',
          },
        ],
        sameAs: [
          'https://www.facebook.com/250845948116658',
          'https://maps.google.com/maps?cid=13243803471925585921',
        ],
      },
  ],
};

export default function SectorClientsPage() {
  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/${slug}`} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/${slug}`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.metaTitle} />
        <meta name="twitter:description" content={page.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── Hero ── */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground">{page.breadcrumb}</li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}>
                Sector Clients
              </p>
              <h1 className="text-4xl md:text-5xl font-black text-foreground mb-5 leading-tight"
                style={{ fontFamily: 'var(--font-heading)' }}>
                {page.heroHeading}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                {page.heroSubheading}
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold text-sm px-6 py-3 rounded hover:bg-primary/90 transition-colors uppercase tracking-wide"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  <Phone className="w-4 h-4" />
                  07956 491594
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 border border-border text-foreground font-semibold text-sm px-6 py-3 rounded hover:border-primary hover:text-primary transition-colors"
                >
                  Get a Free Quote
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── Trust bar ── */}
        <section className="bg-card border-b border-border py-5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
              {page.trustPoints.map((tp) => (
                <li key={tp.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>{tp.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Intro ── */}
        <section className="py-14 md:py-16 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 className="text-2xl md:text-3xl font-black text-foreground mb-5"
                style={{ fontFamily: 'var(--font-heading)' }}>
                {page.introHeading}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed">
                {page.introBody}
              </p>
            </div>
          </div>
        </section>

        {/* ── Sector cards grid ── */}
        <section className="py-12 md:py-16 bg-card border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-black text-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}>
              Browse by Sector
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {page.sectors.map((sector) => (
                <a
                  key={sector.id}
                  href={sector.href}
                  className="group flex flex-col bg-background border border-border rounded-lg p-6 hover:border-primary transition-colors"
                >
                  <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors mb-3"
                    style={{ fontFamily: 'var(--font-heading)' }}>
                    {sector.label}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed flex-1 mb-4">
                    {sector.desc}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-primary text-sm font-semibold">
                    Learn more
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── Also see: full services ── */}
        <section className="py-10 bg-background border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-muted-foreground text-sm">
              Looking for a specific service type rather than a sector?
            </p>
            <Link
              to="/core-services"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline shrink-0"
            >
              View all services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── CTA / Contact ── */}
        <section className="py-16 md:py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}>
                  {page.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  {page.ctaBody}
                </p>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center gap-2 text-primary font-semibold text-base hover:text-primary/80 transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  07956 491594
                </a>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
