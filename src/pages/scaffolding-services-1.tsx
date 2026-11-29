import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_services_1 } from 'virtual:content';
import { Phone, CheckCircle2, ArrowRight } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { serviceCategories } from '@/lib/service-nav-data';

const siteUrl = 'https://allscaff.uk';

export default function ScaffoldingServices1Page() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_services_1.metaTitle}</title>
        <meta name="description" content={scaffolding_services_1.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/core-services`} />
        <meta property="og:title" content={scaffolding_services_1.metaTitle} />
        <meta property="og:description" content={scaffolding_services_1.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/core-services`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={scaffolding_services_1.metaTitle} />
        <meta name="twitter:description" content={scaffolding_services_1.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${siteUrl}/core-services#webpage`,
              name: scaffolding_services_1.metaTitle,
              url: `${siteUrl}/core-services`,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-09-08',
              dateModified: '2026-09-23',
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${siteUrl}/core-services#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: scaffolding_services_1.breadcrumb, item: `${siteUrl}/core-services` },
              ],
            },
          ],
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>
        {/* Hero */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{scaffolding_services_1.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{scaffolding_services_1.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_services_1.h1}</h1>
              <p className="text-muted-foreground text-lg mb-8">{scaffolding_services_1.intro}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Free Quote</a>
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors">
                  <Phone className="w-4 h-4" />Call 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Service sections */}
        {scaffolding_services_1.services.map((service, index) => (
          <section
            key={service.id}
            className={`py-16 border-b border-border ${index % 2 === 0 ? 'bg-card' : 'bg-background'}`}
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{service.heading}</h2>
              <p className="text-muted-foreground text-base leading-relaxed">{service.body}</p>
            </div>
          </section>
        ))}

        {/* Supporting services */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-3 block">Trade & Specialist Services</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_services_1.supportingServicesHeading}</h2>
              <p className="text-muted-foreground text-sm mt-2">Specialist scaffolding services for contractors, tradespeople and homeowners.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {scaffolding_services_1.supportingServices.map((svc) => (
                <a key={svc.id} href={svc.href} className="group flex flex-col gap-2 p-5 bg-background border border-border rounded hover:border-primary transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-foreground font-semibold text-sm group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>{svc.heading}</span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">{svc.body}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Categorised service grid */}
        {serviceCategories.map((cat, catIndex) => (
          <section
            key={cat.id}
            id={cat.anchor}
            className={`py-16 border-b border-border ${catIndex % 2 === 0 ? 'bg-background' : 'bg-card'}`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-3 block">Services</span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{cat.heading}</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.links.map((svc) => (
                  <Link
                    key={svc.href}
                    to={svc.href}
                    className="group flex flex-col gap-2 p-5 bg-card border border-border rounded hover:border-primary transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-foreground font-semibold text-sm group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>{svc.label}</span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    </div>
                    <p className="text-muted-foreground text-xs leading-relaxed">{svc.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* Areas we cover */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                Areas We Cover
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed">
                We provide scaffolding services across Kent and South East London. Select your area for local information and coverage details.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Dartford', href: '/scaffolding-dartford' },
                { label: 'Gravesend', href: '/scaffolding-in-gravesend' },
                { label: 'Swanley', href: '/scaffolding-in-swanley' },
                { label: 'Sevenoaks', href: '/scaffolding-in-sevenoaks' },
                { label: 'Maidstone', href: '/scaffolding-in-maidstone' },
                { label: 'Medway', href: '/scaffolding-in-medway' },
                { label: 'Bromley', href: '/scaffolding-in-bromley' },
                { label: 'Bexley', href: '/scaffolding-in-bexley' },
                { label: 'Sidcup', href: '/scaffolding-in-sidcup' },
                { label: 'Orpington', href: '/scaffolding-in-orpington' },
                { label: 'Welling', href: '/scaffolding-in-welling' },
                { label: 'Crayford', href: '/scaffolding-in-crayford' },
                { label: 'Erith', href: '/scaffolding-in-erith' },
                { label: 'Chislehurst', href: '/scaffolding-in-chislehurst' },
                { label: 'Kent', href: '/scaffolding-kent' },
                { label: 'South East London', href: '/scaffolding-south-east-london' },
                { label: 'Rochester', href: '/scaffolding-in-rochester' },
                { label: 'Chatham', href: '/scaffolding-in-chatham' },
                { label: 'Gillingham', href: '/scaffolding-in-gillingham' },
                { label: 'Beckenham', href: '/scaffolding-in-beckenham' },
                { label: 'Swanscombe', href: '/scaffolding-in-swanscombe' },
                { label: 'Sittingbourne', href: '/scaffolding-in-sittingbourne' },
              ].map((area) => (
                <Link
                  key={area.href}
                  to={area.href}
                  className="inline-flex items-center gap-1.5 bg-card border border-border text-foreground text-sm font-medium px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                >
                  {area.label}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Why choose us */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Why Choose All Scaffolding Services Kent Ltd?</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {scaffolding_services_1.whyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-primary-foreground/90 text-base">{scaffolding_services_1.closingStatement}</p>
          </div>
        </section>

        {/* Contact */}
        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Get in Touch</span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_services_1.ctaHeading}</h2>
                <p className="text-muted-foreground text-base leading-relaxed">Contact our team today for a free, no-obligation scaffolding quote across Kent and South East London.</p>
                <div className="pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a>
                    </div>
                  </div>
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
