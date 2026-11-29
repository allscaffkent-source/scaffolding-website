import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { temporary_roof_systems } from 'virtual:content';
import { Phone, CheckCircle2, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/temporary-roof-systems`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

function TempRoofFAQs() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div className="border-t border-border">
      {temporary_roof_systems.faqs.map((faq, idx) => (
        <div key={faq.id} className="border-b border-border">
          <button className="w-full flex items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors" onClick={() => setOpenIdx(openIdx === idx ? null : idx)} aria-expanded={openIdx === idx}>
            <span>{faq.q}</span>
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
          </button>
          {openIdx === idx && <p className="pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>}
        </div>
      ))}
    </div>
  );
}

export default function TemporaryRoofSystemsPage() {


  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: temporary_roof_systems.metaTitle,
        url: pageUrl,
        description: temporary_roof_systems.metaDesc,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        datePublished: '2026-09-13',
        dateModified: '2026-09-23',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
          { '@type': 'ListItem', position: 3, name: temporary_roof_systems.breadcrumb, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: temporary_roof_systems.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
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

  return (
    <>
      <Helmet>
        <title>{temporary_roof_systems.metaTitle}</title>
        <meta name="description" content={temporary_roof_systems.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={temporary_roof_systems.metaTitle} />
        <meta property="og:description" content={temporary_roof_systems.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={temporary_roof_systems.metaTitle} />
        <meta name="twitter:description" content={temporary_roof_systems.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── Hero ── */}
        <section className="bg-background border-b border-border py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{temporary_roof_systems.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{temporary_roof_systems.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                {temporary_roof_systems.h1}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">{temporary_roof_systems.tagline}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Quote</a>
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors">
                  <Phone className="w-4 h-4" /><span>Call 07956 491594</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── Intro ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{temporary_roof_systems.intro}</p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Temporary roof projects often require careful pre-construction planning. Where structural calculations or technical layouts are needed, see our{' '}
              <Link to="/scaffolding-design-compliance" className="text-primary hover:underline font-medium">
                scaffolding design &amp; pre-construction compliance
              </Link>{' '}
              page for details of the technical support we can coordinate.
            </p>
          </div>
        </section>

        {/* ── When needed ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-10" style={{ fontFamily: 'var(--font-heading)' }}>
              {temporary_roof_systems.whenNeededHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {temporary_roof_systems.whenNeededItems.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded p-6">
                  <h3 className="text-base font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── System types ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {temporary_roof_systems.systemTypesHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">{temporary_roof_systems.systemTypesBody}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {temporary_roof_systems.systemTypes.map((st) => (
                <div key={st.id} className="bg-background border border-border rounded p-6">
                  <h3 className="text-base font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{st.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{st.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Why choose us ── */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              Why Choose Us for Temporary Roof Systems in Kent
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {temporary_roof_systems.whyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" /><span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Pricing ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {temporary_roof_systems.pricingHeading}
            </h2>
            <ul className="space-y-2 mb-6">
              {temporary_roof_systems.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Free Quote</a>
          </div>
        </section>

        {/* ── FAQs ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              Temporary Roof Systems — Frequently Asked Questions
            </h2>
            <TempRoofFAQs />
          </div>
        </section>

        {/* ── Area links ── */}
        <section className="py-12 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              Temporary Roof Systems Across Kent and South East London
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              We provide temporary roof systems across the whole of our service area. In{' '}
              <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>,{' '}
              <Link to="/scaffolding-in-gravesend" className="text-primary hover:underline">Gravesend</Link> and{' '}
              <Link to="/scaffolding-in-maidstone" className="text-primary hover:underline">Maidstone</Link>,
              {' '}we work on domestic and commercial properties requiring weather protection during roofing, structural repairs and refurbishment. In{' '}
              <Link to="/scaffolding-in-sevenoaks" className="text-primary hover:underline">Sevenoaks</Link>{' '}
              and the surrounding areas, temporary roof systems are frequently required on older and period properties where the roof structure needs to be protected during repair or restoration work. Select your area for local information:
            </p>
            <h2 className="text-lg font-bold text-foreground mb-5 sr-only" style={{ fontFamily: 'var(--font-heading)' }}>
              {temporary_roof_systems.areaLinksHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {temporary_roof_systems.areaLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Service links ── */}
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {temporary_roof_systems.serviceLinksHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {temporary_roof_systems.serviceLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {link.label}
                  </a>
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
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Temporary roof system enquiry</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                  {temporary_roof_systems.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">{temporary_roof_systems.ctaBody}</p>
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a>
                    </div>
                  </div>
                  <WhatsAppCTA message="Hello, I would like to enquire about temporary roof systems." />
                  <p className="text-xs text-muted-foreground">Mon–Sun, 06:30–20:00. Emergency call-outs available.</p>
                </div>
              </div>
              <div><ContactForm /></div>
            </div>
          </div>
        </section>

        {/* ── Helpful Guides & Resources ── */}
        <section className="py-10 bg-background border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Helpful guides & resources</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/guides/temporary-roof-scaffolding-guide"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Temporary Roof Systems — Full Guide</p>
                <p className="text-xs text-muted-foreground">Types, uses, costs and planning considerations for temporary roof scaffolding.</p>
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

        <RelatedServices current="/temporary-roof-systems" />
      </main>
    </>
  );
}
