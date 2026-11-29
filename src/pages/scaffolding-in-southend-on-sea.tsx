// seo-title: Scaffolding in Southend-on-Sea, Essex | All Scaffold Services
// seo-description: Professional scaffolding in Southend-on-Sea, Essex. Domestic, commercial, roofing and emergency scaffolding. Free quotes, fully insured, CISRS-trained operatives.
// seo-h1: Scaffolding in Southend-on-Sea
import { scaffolding_in_southend_on_sea } from 'virtual:content';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Phone, CheckCircle2, MapPin, ChevronDown, HardHat, Shield, Star, Home, ExternalLink, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';

const siteUrl = 'https://allscaff.uk';
const slug = 'scaffolding-in-southend-on-sea';
const pageUrl = `${siteUrl}/${slug}`;

export default function ScaffoldingInSouthendOnSea() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: scaffolding_in_southend_on_sea.metaTitle,
        url: pageUrl,
        description: scaffolding_in_southend_on_sea.metaDesc,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        datePublished: '2026-09-30',
        dateModified: '2026-09-30',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Areas We Cover', item: `${siteUrl}/areas-we-cover` },
          { '@type': 'ListItem', position: 3, name: 'Essex & Thurrock', item: `${siteUrl}/scaffolding-essex` },
          { '@type': 'ListItem', position: 4, name: scaffolding_in_southend_on_sea.breadcrumb, item: pageUrl },
        ],
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${pageUrl}#localbusiness`,
        name: 'All Scaffolding Services Kent Ltd',
        url: siteUrl,
        telephone: '07956491594',
        email: 'enquiries@allscaff.uk',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'The Coach House, Lower Rd, Hextable',
          addressLocality: 'Swanley',
          postalCode: 'BR8 7RZ',
          addressCountry: 'GB',
        },
        areaServed: 'Southend-on-Sea',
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
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: scaffolding_in_southend_on_sea.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{scaffolding_in_southend_on_sea.metaTitle}</title>
        <meta name="description" content={scaffolding_in_southend_on_sea.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_in_southend_on_sea.metaTitle} />
        <meta property="og:description" content={scaffolding_in_southend_on_sea.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={scaffolding_in_southend_on_sea.metaTitle} />
        <meta name="twitter:description" content={scaffolding_in_southend_on_sea.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>

        {/* HERO */}
        <section className="bg-background border-b border-border py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><a href="/" className="hover:text-primary transition-colors">Home</a></li>
                <li aria-hidden="true">/</li>
                <li><a href="/areas-we-cover" className="hover:text-primary transition-colors">Areas We Cover</a>
                <li aria-hidden="true">/</li>
                <li><a href="/scaffolding-essex" className="hover:text-primary transition-colors">Essex & Thurrock</a></li></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{scaffolding_in_southend_on_sea.breadcrumb}</li>
              </ol>
            </nav>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{scaffolding_in_southend_on_sea.eyebrow}</span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_southend_on_sea.h1}
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed mb-8">{scaffolding_in_southend_on_sea.tagline}</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">
                    Get a Free Quote
                  </a>
                  <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors">
                    <Phone className="w-4 h-4" /><span>Call 07956 491594</span>
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Home, label: 'Based in Hextable', sub: 'Serving Kent & SE London' },
                  { icon: Shield, label: 'Achilles Accreditation', sub: 'Constructionline Gold' },
                  { icon: Star, label: 'Over 34 years', sub: 'Scaffolding industry experience' },
                  { icon: HardHat, label: '£10m Public Liability', sub: '100% CISRS operatives' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="bg-card border border-border rounded p-4 flex items-start gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Icon className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-foreground text-sm font-semibold leading-tight">{label}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* GEO SEARCH */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.geoSearchHeading}
            </h2>
            <div className="space-y-4">
              {scaffolding_in_southend_on_sea.geoSearchBody.map((para, i) => (
                <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
              ))}
            </div>
          </div>
        </section>

        {/* RENEWABLES */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.renewablesHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_southend_on_sea.renewablesBody1}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <a href="/solar-panel-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Solar Panel Scaffolding</span>
                <span className="text-xs text-muted-foreground">Safe roof-level access for solar PV installations</span>
              </a>
              <a href="/heat-pump-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Heat Pump Scaffolding</span>
                <span className="text-xs text-muted-foreground">Access scaffolding for air and ground source heat pumps</span>
              </a>
              <a href="/scaffolding-essex" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Essex Scaffolding Hub</span>
                <span className="text-xs text-muted-foreground">All our Essex coverage areas and services</span>
              </a>
            </div>
          </div>
        </section>

        {/* CORE AREA INTRO */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.coreAreaHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.coreAreaBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.coreAreaBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_in_southend_on_sea.coreAreaBody3}</p>
          </div>
        </section>

        {/* DOMESTIC */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.domesticHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.domesticBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-10">
              {scaffolding_in_southend_on_sea.domesticBody2}{' '}
              <a href="/domestic-scaffolding" className="text-primary font-semibold hover:underline">Read more about our domestic scaffolding service.</a>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {scaffolding_in_southend_on_sea.domesticServices.map((svc) => (
                <div key={svc.id} className="bg-card border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{svc.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{svc.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ROOFING */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.roofingHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.roofingBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.roofingBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.roofingBody3}</p>
            <a href="/scaffolding-for-roofers" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Scaffolding for roofers — how we work with roofing contractors <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* LOFT & EXTENSIONS */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.loftExtensionHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.loftExtensionBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.loftExtensionBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.loftExtensionBody3}</p>
            <div className="flex flex-wrap gap-4">
              <a href="/scaffolding-for-loft-conversions" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">Scaffolding for loft conversions <ArrowRight className="w-4 h-4" /></a>
              <a href="/scaffold-for-bricklayers" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">Scaffold for bricklayers <ArrowRight className="w-4 h-4" /></a>
            </div>
          </div>
        </section>

        {/* COMMERCIAL */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.commercialHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.commercialBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.commercialBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.commercialBody3}</p>
            <div className="flex flex-wrap gap-4">
              <a href="/commercial-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">Commercial scaffolding services <ArrowRight className="w-4 h-4" /></a>
              <a href="/industrial-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">Industrial scaffolding <ArrowRight className="w-4 h-4" /></a>
            </div>
          </div>
        </section>

        {/* TRADES */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.tradeHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">{scaffolding_in_southend_on_sea.tradeBody1}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              {scaffolding_in_southend_on_sea.tradeItems.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">{scaffolding_in_southend_on_sea.tradeBody2}</p>
          </div>
        </section>

        {/* TEMP ROOF */}
        <section className="py-10 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.tempRoofHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.tempRoofBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.tempRoofBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.tempRoofBody3}</p>
            <a href="/temporary-roof-systems" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Temporary roof systems — full details <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* CHIMNEY */}
        <section className="py-10 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.chimneyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.chimneyBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.chimneyBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.chimneyBody3}</p>
            <a href="/chimney-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Chimney scaffolding — full details <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* HIRE */}
        <section className="py-10 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.hireHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.hireBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.hireBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.hireBody3}</p>
            <a href="/scaffolding-hire" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Scaffolding hire — full details <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* EMERGENCY */}
        <section className="py-10 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.emergencyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.emergencyBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.emergencyBody2}</p>
            <a href="/emergency-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Emergency scaffolding — full details <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* PROPERTY TYPES */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.propertyTypesHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">{scaffolding_in_southend_on_sea.propertyTypesBody1}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {scaffolding_in_southend_on_sea.propertyTypes.map((pt) => (
                <div key={pt.id} className="bg-background border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{pt.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{pt.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HIGHWAYS */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.highwaysHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.highwaysBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_southend_on_sea.highwaysBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{scaffolding_in_southend_on_sea.highwaysBody3}</p>
            <a href={scaffolding_in_southend_on_sea.highwayLinkUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:underline">
              {scaffolding_in_southend_on_sea.highwayLinkText}<ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.howItWorksHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-10">{scaffolding_in_southend_on_sea.howItWorksIntro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {scaffolding_in_southend_on_sea.howItWorksSteps.map((step, idx) => (
                <div key={step.id} className="bg-background border border-border rounded p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0" style={{ background: 'hsl(var(--primary))' }}>
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{step.step}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.whyHeading}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffolding_in_southend_on_sea.whyItems.map((item) => (
                <li key={item.id} className="flex items-start gap-2 text-primary-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* LOCAL AREAS */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.localAreasHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">{scaffolding_in_southend_on_sea.localAreasIntro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {scaffolding_in_southend_on_sea.localAreaItems.map((area) => (
                <div key={area.id} className="bg-card border border-border rounded p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <h3 className="text-sm font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                      {area.href ? <a href={area.href} className="hover:text-primary transition-colors">{area.name}</a> : area.name}
                    </h3>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">{area.body}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl">{scaffolding_in_southend_on_sea.localAreasBody}</p>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.faqHeading}
            </h2>
            <div className="border-t border-border">
              {scaffolding_in_southend_on_sea.faqs.map((faq, idx) => (
                <div key={faq.id} className="border-b border-border">
                  <button
                    className="w-full flex items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    aria-expanded={openFaq === idx}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === idx && <p className="pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* NEARBY LINKS */}
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.nearbyHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {scaffolding_in_southend_on_sea.nearbyLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SERVICE LINKS */}
        <section className="py-12 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_in_southend_on_sea.serviceLinksHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {scaffolding_in_southend_on_sea.serviceLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA + CONTACT */}
        <section className="py-20 bg-background border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Free, no-obligation quote</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_southend_on_sea.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_in_southend_on_sea.ctaBody}</p>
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
                  <WhatsAppCTA message="Hello, I would like to enquire about scaffolding in Southend-on-Sea." />
                  <p className="text-xs text-muted-foreground">Mon–Sun, 06:30–20:00. Emergency call-outs available.</p>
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
