import { scaffolding_for_main_contractors as page } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { useState } from 'react';
import { Phone, CheckCircle2, ChevronDown } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import { Link } from 'react-router';

const siteUrl = 'https://allscaff.uk';
const slug = 'scaffolding-for-main-contractors';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebPage', '@id': `${siteUrl}/${slug}#webpage`, name: page.metaTitle, url: `${siteUrl}/${slug}`, isPartOf: { '@id': `${siteUrl}/#website` }, about: { '@id': `${siteUrl}/#organization` }, datePublished: '2026-09-29', dateModified: '2026-09-29' },
    { '@type': 'BreadcrumbList', '@id': `${siteUrl}/${slug}#breadcrumb`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl }, { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` }, { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: `${siteUrl}/${slug}` }] },
    { '@type': 'FAQPage', '@id': `${siteUrl}/${slug}#faq`, mainEntity: page.faqs.map((faq) => ({ '@type': 'Question', name: faq.q, acceptedAnswer: { '@type': 'Answer', text: faq.a } })) },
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

export default function ScaffoldingForMainContractorsPage() {
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/${slug}`} />
        <meta property="og:title" content={page.metaTitle} /><meta property="og:description" content={page.metaDesc} /><meta property="og:type" content="website" /><meta property="og:url" content={`${siteUrl}/${slug}`} /><meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content={page.metaTitle} /><meta name="twitter:description" content={page.metaDesc} /><meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8"><ol className="flex items-center gap-2 text-xs text-muted-foreground"><li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li><li aria-hidden="true">/</li><li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li><li aria-hidden="true">/</li><li className="text-foreground font-medium">{page.breadcrumb}</li></ol></nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-4 block" style={{ fontFamily: 'var(--font-heading)' }}>{page.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.h1}</h1>
              <p className="text-muted-foreground text-lg mb-8">{page.tagline}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded font-bold text-sm transition-colors" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-heading)' }}><Phone className="w-4 h-4" /><span>07956 491594</span></a>
                <a href="#contact" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded font-bold text-sm border border-border text-foreground hover:border-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Get a Free Quote</a>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>{page.introHeading}</h2>
            <div className="space-y-4">{page.introParagraphs.map((para, i) => <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>)}</div>
          </div>
        </section>

        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.cdmHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{page.cdmBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.cdmBody2}</p>
            <ul className="space-y-2">{page.cdmItems.map((item) => <li key={item.id} className="flex items-start gap-3"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /><span className="text-sm text-muted-foreground">{item.text}</span></li>)}</ul>
          </div>
        </section>

        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.accreditationsHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{page.accreditationsBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{page.accreditationsBody2}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {page.accreditationsItems.map((item) => (
                <div key={item.id} className="bg-background border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-sm text-muted-foreground">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.programmeHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{page.programmeBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.programmeBody2}</p>
            <ul className="space-y-2">{page.programmeItems.map((item) => <li key={item.id} className="flex items-start gap-3"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /><span className="text-sm text-muted-foreground">{item.text}</span></li>)}</ul>
          </div>
        </section>

        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-10" style={{ fontFamily: 'var(--font-heading)' }}>{page.projectTypesHeading}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {page.projectTypes.map((item) => (
                <div key={item.id} className="bg-background border border-border rounded p-6">
                  <h3 className="text-base font-bold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.pricingHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{page.pricingBody}</p>
            <ul className="space-y-2 mb-6">{page.pricingFactors.map((item) => <li key={item.id} className="flex items-start gap-3"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /><span className="text-sm text-muted-foreground">{item.text}</span></li>)}</ul>
            <p className="text-sm font-semibold text-foreground">{page.pricingCta}</p>
          </div>
        </section>

        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.areasHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{page.areasBody}</p>
            <div className="flex flex-wrap gap-2">{page.areaLinks.map((area) => <a key={area.id} href={area.href} className="inline-block px-3 py-1.5 text-xs font-semibold border border-border rounded hover:border-primary hover:text-primary transition-colors text-muted-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{area.label}</a>)}</div>
          </div>
        </section>

        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Related scaffolding services</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{page.relatedServices.map((svc) => <a key={svc.id} href={svc.href} className="flex items-center gap-3 border border-border rounded px-4 py-3 hover:border-primary transition-colors group"><span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>{svc.label}</span></a>)}</div>
          </div>
        </section>

        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Frequently asked questions</h2>
            <div className="border-t border-border">
              {page.faqs.map((faq) => (
                <div key={faq.id} className="border-b border-border">
                  <button className="w-full flex items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors" onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)} aria-expanded={openFaq === faq.id}>
                    <span>{faq.q}</span><ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === faq.id && <p className="pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <WhatsAppCTA message="Hello, I would like to discuss scaffolding for our construction project." />

        <section id="contact" className="py-16 bg-card border-b border-border">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Get a free quote for main contractor scaffolding</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">Call us on <a href="tel:07956491594" className="text-primary font-semibold">07956 491594</a> or complete the form below and we will get back to you promptly.</p>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
