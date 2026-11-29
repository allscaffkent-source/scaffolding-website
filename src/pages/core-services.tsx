import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { core_services } from 'virtual:content';
import ContactForm from '@/components/allscaff/ContactForm';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { serviceCategories } from '@/lib/service-nav-data';

const siteUrl = 'https://allscaff.uk';

export default function CoreServicesPage() {
  return (
    <>
      <Helmet>
        <title>{core_services.metaTitle}</title>
        <meta name="description" content={core_services.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/core-services`} />
        <meta property="og:title" content={core_services.metaTitle} />
        <meta property="og:description" content={core_services.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/core-services`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={core_services.metaTitle} />
        <meta name="twitter:description" content={core_services.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${siteUrl}/core-services#webpage`,
              name: core_services.metaTitle,
              url: `${siteUrl}/core-services`,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-10-10',
              dateModified: '2026-10-10',
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${siteUrl}/core-services#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: core_services.breadcrumb, item: `${siteUrl}/core-services` },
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
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── Hero ── */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{core_services.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
                {core_services.eyebrow}
              </span>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {core_services.h1}
              </h1>
              <p className="text-muted-foreground text-lg mb-8">{core_services.intro}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                >
                  Get a Free Quote
                </a>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── Service cards ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {core_services.services.map((service) => (
                <a
                  key={service.id}
                  href={service.href}
                  className="group flex flex-col bg-background border border-border rounded hover:border-primary transition-colors overflow-hidden no-underline"
                >
                  {/* Accent bar */}
                  <div className="h-1 w-full shrink-0" style={{ background: 'hsl(var(--primary))' }} />
                  <div className="flex flex-col flex-1 p-6 gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <h2
                        className="text-lg font-extrabold text-foreground group-hover:text-primary transition-colors leading-snug"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {service.heading}
                      </h2>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                      {service.body}
                    </p>
                    <span className="text-primary text-xs font-semibold mt-auto pt-2 group-hover:underline">
                      {service.label} →
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── Categorised service sections ── */}
        {serviceCategories.map((cat) => (
          <section
            key={cat.id}
            id={cat.anchor}
            className="py-14 bg-background border-b border-border scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="w-10 h-1 mb-5" style={{ background: 'hsl(var(--primary))' }} />
              <h2
                className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {cat.heading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.links.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    className="group flex flex-col gap-2 bg-card border border-border rounded p-5 hover:border-primary transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {link.label}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                    </div>
                    <p className="text-muted-foreground text-xs leading-relaxed">{link.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* ── Trust strip ── */}
        <section className="py-12 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-xl md:text-2xl font-extrabold text-primary-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Why Choose All Scaffolding Services Kent Ltd?
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                'Constructionline Gold accredited',
                'Achilles SSIP accreditation',
                'CISRS card-holding scaffolders on every job',
                '£10 million public liability insurance',
                'Over 34 years of scaffolding industry experience',
                'Family-run — same management, same standards',
                'Free site visit and written quote',
                'Available 24 hours for emergencies',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Contact ── */}
        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">
                  Get in Touch
                </span>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {core_services.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  Contact our team today for a free, no-obligation scaffolding quote across Kent and South East London.
                </p>
                <div className="pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                      <a
                        href="tel:07956491594"
                        className="text-foreground font-semibold hover:text-primary transition-colors"
                      >
                        07956 491594
                      </a>
                    </div>
                  </div>
                </div>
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
