import { roofing_scaffolding as pageData } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { useState } from 'react';
import { Phone, CheckCircle2, ChevronDown } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';

const siteUrl = 'https://allscaff.uk';
const slug = 'roofing-scaffolding';
const pageUrl = `${siteUrl}/${slug}`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: pageData.metaTitle,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-10-11',
      dateModified: '2026-10-11',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
        { '@type': 'ListItem', position: 3, name: pageData.breadcrumb, item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: pageData.faqs.map((faq: { q: string; a: string }) => ({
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

export default function RoofingScaffoldingPage() {
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  return (
    <>
      <Helmet>
        <title>{pageData.metaTitle}</title>
        <meta name="description" content={pageData.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={pageData.metaTitle} />
        <meta property="og:description" content={pageData.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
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
                <li className="text-foreground font-medium">{pageData.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{pageData.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                {pageData.h1}
              </h1>
              <p className="text-muted-foreground text-lg mb-8">{pageData.tagline}</p>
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

        {/* Intro */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {pageData.introHeading}
            </h2>
            <div className="space-y-4">
              {pageData.introParagraphs.map((para: string, i: number) => (
                <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
              ))}
            </div>
          </div>
        </section>

        {/* Scaffold Systems */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {pageData.systemsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{pageData.systemsBody}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {pageData.systems.map((s: { name: string; body: string }) => (
                <div key={s.name} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{s.name}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Loading Requirements */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {pageData.loadingHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{pageData.loadingBody}</p>
            <ul className="grid grid-cols-1 gap-3">
              {pageData.loadingItems.map((item: string) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Safety & Compliance */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {pageData.safetyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{pageData.safetyBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pageData.safetyItems.map((item: string) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* TG20 */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {pageData.tg20Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{pageData.tg20Body}</p>
            <ul className="grid grid-cols-1 gap-3">
              {pageData.tg20Items.map((item: string) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Inspection & Handover */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {pageData.inspectionHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{pageData.inspectionBody}</p>
            <ul className="grid grid-cols-1 gap-3">
              {pageData.inspectionItems.map((item: string) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              {pageData.faqHeading}
            </h2>
            <dl className="space-y-3">
              {pageData.faqs.map((faq: { q: string; a: string }, idx: number) => {
                const key = `faq-${idx}`;
                return (
                  <div key={key} className="border border-border rounded overflow-hidden">
                    <dt>
                      <button
                        onClick={() => setOpenFaq(openFaq === key ? null : key)}
                        className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors"
                        aria-expanded={openFaq === key}
                      >
                        <span>{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 shrink-0 ml-4 transition-transform ${openFaq === key ? 'rotate-180' : ''}`} />
                      </button>
                    </dt>
                    {openFaq === key && (
                      <dd className="px-5 pb-5 text-muted-foreground text-sm leading-relaxed border-t border-border pt-4">
                        {faq.a}
                      </dd>
                    )}
                  </div>
                );
              })}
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
              {pageData.relatedServices.map((s: { href: string; label: string; desc: string }) => (
                <li key={s.href}>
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
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              Areas We Serve
            </h2>
            <p className="text-muted-foreground text-sm mb-6">We provide roofing scaffolding across Kent and South East London. Select your area for local information:</p>
            <ul className="flex flex-wrap gap-3">
              {pageData.areaLinks.map((area: { href: string; label: string }) => (
                <li key={area.href}>
                  <a href={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {area.label}
                  </a>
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
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Free Quotes</span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                  {pageData.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  {pageData.ctaBody}
                </p>
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Call us</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a>
                    </div>
                  </div>
                  <WhatsAppCTA message="Hello, I would like to enquire about roofing scaffolding." />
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
