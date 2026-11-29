import { scaffolding_for_converted_churches } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { useState } from 'react';
import { Phone, ChevronDown } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import { Link } from 'react-router';

const siteUrl = 'https://allscaff.uk';
const slug = 'scaffolding-for-converted-churches';
const title = 'Scaffolding for Converted Churches | All Scaffold Services Kent';
const description = 'Specialist scaffolding for converted churches and ecclesiastical buildings across Kent and South East London. High-level access, listed building experience. Free quotes — 07956 491594.';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/scaffolding-for-converted-churches#webpage`,
      name: title,
      url: `${siteUrl}/scaffolding-for-converted-churches`,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-09-28',
      dateModified: '2026-10-30',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/scaffolding-for-converted-churches#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
        { '@type': 'ListItem', position: 3, name: 'Scaffolding for Converted Churches', item: `${siteUrl}/scaffolding-for-converted-churches` },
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

export default function ScaffoldingForConvertedChurchesPage() {
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />

        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">Scaffolding for Converted Churches</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-4 block" style={{ fontFamily: 'var(--font-heading)' }}>Specialist Property Scaffolding</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Scaffolding for Converted Churches</h1>
              <p className="text-muted-foreground text-lg mb-8">Converted churches and ecclesiastical buildings require specialist scaffolding due to their height, complex roof profiles and often listed building status. We provide scaffolding for converted churches across Kent and South East London.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded font-bold text-sm transition-colors" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-heading)' }}>
                  <Phone className="w-4 h-4" /><span>07956 491594</span>
                </a>
                <a href="#contact" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded font-bold text-sm border border-border text-foreground hover:border-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Get a Free Quote</a>
              </div>
            </div>
          </div>
        </section>
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Frequently asked questions</h2>
            <div className="border-t border-border">
              {scaffolding_for_converted_churches.faqs.map((faq) => (
                <div key={faq.id} className="border-b border-border">
                  <button className="w-full flex items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors" onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)} aria-expanded={openFaq === faq.id}>
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === faq.id && <p className="pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
                <section className="py-14 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-xl md:text-2xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Related scaffolding services</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <a href="/heritage-restoration-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Heritage Restoration Scaffolding</span>
                <span className="text-xs text-muted-foreground">Specialist scaffolding for listed and historic buildings</span>
              </a>
              <a href="/domestic-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Domestic Scaffolding</span>
                <span className="text-xs text-muted-foreground">Residential scaffolding across Kent and South East London</span>
              </a>
              <a href="/temporary-roof-systems" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Temporary Roof Systems</span>
                <span className="text-xs text-muted-foreground">Full weather protection for sensitive structures</span>
              </a>
              <a href="/scaffolding-hire" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Scaffolding Hire</span>
                <span className="text-xs text-muted-foreground">Short and long-term scaffold hire</span>
              </a>
              <a href="/scaffolding-kent" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Scaffolding Across Kent</span>
                <span className="text-xs text-muted-foreground">Our full Kent coverage area</span>
              </a>
              <a href="/core-services" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>All Services</span>
                <span className="text-xs text-muted-foreground">Browse our complete range of scaffolding services</span>
              </a>
            </div>
          </div>
        </section>
        <WhatsAppCTA message="Hello, I would like to enquire about converted church scaffolding." />
        <section id="contact" className="py-16 bg-card border-b border-border">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Get a free quote</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">Call us on <a href="tel:07956491594" className="text-primary font-semibold">07956 491594</a> or complete the form below.</p>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
