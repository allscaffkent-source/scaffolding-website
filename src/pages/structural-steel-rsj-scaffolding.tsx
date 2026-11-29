import { structural_steel_rsj_scaffolding as page } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { useState } from 'react';
import { Phone, CheckCircle2, ChevronDown } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';

const siteUrl = 'https://allscaff.uk';
const slug = 'structural-steel-rsj-scaffolding';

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
      datePublished: '2026-09-28',
      dateModified: '2026-09-28',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/${slug}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
        { '@type': 'ListItem', position: 3, name: 'Structural Steel & RSJ Scaffolding', item: `${siteUrl}/${slug}` },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/${slug}#faq`,
      mainEntity: page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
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

export default function StructuralSteelRsjScaffoldingPage() {
  const [openFaq, setOpenFaq] = useState<string | null>(null);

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
        {/* Hero */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">Structural Steel & RSJ Scaffolding</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{page.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                {page.h1}
              </h1>
              <p className="text-muted-foreground text-lg mb-8">{page.tagline}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">
                  Get a Quote
                </a>
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors">
                  <Phone className="w-4 h-4" />Call 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.intro}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.introExamples.map((example) => (
                <li key={example} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{example}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* RSJ & Steel Beam Installation */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.rsjHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{page.rsjBody}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {page.rsjPoints.map((point) => (
                <div key={point.id} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{point.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Extensions & Structural Alterations */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.extensionsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{page.extensionsBody}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {page.extensionTypes.map((type) => (
                <div key={type.id} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{type.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{type.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Loft Conversion Steelwork */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.loftHeading}
            </h2>
            <div className="space-y-4 mb-6">
              <p className="text-muted-foreground text-base leading-relaxed">{page.loftBody1}</p>
              <p className="text-muted-foreground text-base leading-relaxed">{page.loftBody2}</p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {page.loftPoints.map((point) => (
                <li key={point} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground text-sm">
              For more detail on loft conversion scaffolding generally, see our{' '}
              <Link to="/scaffolding-for-loft-conversions" className="text-primary hover:underline font-medium">
                {page.loftLinkText}
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Access Around Structural Openings */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.openingsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{page.openingsBody}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {page.openingsItems.map((item) => (
                <div key={item.id} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Working With Builders & Structural Contractors */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.tradeHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.tradeBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.tradeClients.map((client) => (
                <li key={client} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{client}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Temporary Access During Structural Work */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.temporaryAccessHeading}
            </h2>
            <div className="space-y-4">
              <p className="text-muted-foreground text-base leading-relaxed">{page.temporaryAccessBody1}</p>
              <p className="text-muted-foreground text-base leading-relaxed">{page.temporaryAccessBody2}</p>
            </div>
          </div>
        </section>

        {/* Difficult & Restricted Access */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.difficultAccessHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{page.difficultAccessBody}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
              {page.difficultAccessItems.map((item) => (
                <div key={item.id} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-sm">
              Where a conservatory or glazed extension sits below the structural work area, see our{' '}
              <a href={page.conservatoryLinkUrl} className="text-primary hover:underline font-medium">
                {page.conservatoryLinkText}
              </a>
              .
            </p>
          </div>
        </section>

        {/* Commercial & Industrial Structural Work */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.commercialHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.commercialBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.commercialTypes.map((type) => (
                <li key={type} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{type}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Safety, Compliance & Accreditation */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.safetyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.safetyBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.safetyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How We Approach Structural Steel Scaffolding */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.processHeading}
            </h2>
            <ol className="space-y-5">
              {page.processSteps.map((s) => (
                <li key={s.id} className="flex gap-5">
                  <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary text-primary-foreground text-sm font-extrabold" style={{ fontFamily: 'var(--font-heading)' }}>
                    {s.num}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>{s.step}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What Affects the Cost? */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.pricingHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.pricingBody}</p>
            <ul className="space-y-2 mb-8">
              {page.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">
              Get a Quote
            </a>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              Frequently Asked Questions
            </h2>
            <dl className="space-y-3">
              {page.faqs.map((faq) => (
                <div key={faq.id} className="border border-border rounded overflow-hidden">
                  <dt>
                    <button
                      onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                      className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors"
                      aria-expanded={openFaq === faq.id}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 ml-4 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`} />
                    </button>
                  </dt>
                  {openFaq === faq.id && (
                    <dd className="px-5 pb-5 text-muted-foreground text-sm leading-relaxed border-t border-border pt-4">
                      {faq.a}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Related Services */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              Related Scaffolding Services
            </h2>
            <p className="text-muted-foreground text-sm mb-6">Depending on your project, you may also find these pages useful:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.relatedServices.map((s) => (
                <li key={s.id}>
                  <a href={s.href} className="flex flex-col gap-0.5 border border-border rounded px-4 py-3 hover:border-primary transition-colors group">
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{s.label}</span>
                    <span className="text-xs text-muted-foreground">{s.desc}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Areas We Serve */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.areasHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.areasBody}</p>
            <ul className="flex flex-wrap gap-3">
              {page.areaLinks.map((area) => (
                <li key={area.id}>
                  <a href={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="py-20 bg-background border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Structural Steel & RSJ Scaffolding</span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                  Need Scaffolding for Structural Steelwork or RSJ Installation?
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  Contact All Scaffolding Services Kent Ltd for a quotation. Tell us about the structural work being carried out, the property and the access required.
                </p>
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Call Us</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a>
                    </div>
                  </div>
                  <WhatsAppCTA message="Hello, I would like to enquire about scaffolding for structural steelwork or RSJ installation." />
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
