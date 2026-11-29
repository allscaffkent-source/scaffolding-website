import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { useState } from 'react';
import { Phone, CheckCircle2, MapPin, ChevronDown, HardHat, Shield, Star, Home, ExternalLink, ArrowRight } from 'lucide-react';
import { scaffolding_in_knightsbridge as c } from 'virtual:content';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';

const slug = 'scaffolding-in-knightsbridge';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;
const datePublished = '2026-09-29';
const dateModified = '2026-09-29';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: c.metaTitle,
      url: pageUrl,
      description: c.metaDesc,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished,
      dateModified,
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Areas We Cover', item: `${siteUrl}/areas-we-cover` },
        { '@type': 'ListItem', position: 3, name: 'Central London', item: `${siteUrl}/scaffolding-central-london` },
        { '@type': 'ListItem', position: 4, name: c.breadcrumb, item: pageUrl },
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
      areaServed: 'Knightsbridge',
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
      mainEntity: c.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

function FAQAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div className="border-t border-border">
      {c.faqs.map((faq, idx) => (
        <div key={faq.id} className="border-b border-border">
          <button
            className="w-full flex items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors"
            onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
            aria-expanded={openIdx === idx}
          >
            <span>{faq.q}</span>
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
          </button>
          {openIdx === idx && (
            <p className="pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export default function ScaffoldingInKnightsbridge() {
  return (
    <>
      <Helmet>
        <title>{c.metaTitle}</title>
        <meta name="description" content={c.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={c.metaTitle} />
        <meta property="og:description" content={c.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={c.metaTitle} />
        <meta name="twitter:description" content={c.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>

        {/* ── HERO ── */}
        <section className="bg-background border-b border-border py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/areas-we-cover" className="hover:text-primary transition-colors">Areas We Cover</Link></li>
                <li aria-hidden="true">/</li>
                <li><a href="/scaffolding-central-london" className="hover:text-primary transition-colors">Central London</a></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{c.breadcrumb}</li>
              </ol>
            </nav>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{c.eyebrow}</span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {c.h1}
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed mb-8">{c.tagline}</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">
                    Get a Free Quote
                  </a>
                  <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors">
                    <Phone className="w-4 h-4" />
                    <span>Call 07956 491594</span>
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

        {/* ── GEO SEARCH ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.geoSearchHeading}
            </h2>
            <div className="space-y-4">
              {c.geoSearchBody.map((para: string, i: number) => (
                <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
              ))}
            </div>
          </div>
        </section>

        {/* ── RENEWABLES ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.renewablesHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{c.renewablesBody1}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <a href="/solar-panel-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Solar Panel Scaffolding</span>
                <span className="text-xs text-muted-foreground">Safe roof-level access for solar PV installations</span>
              </a>
              <a href="/heat-pump-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Heat Pump Scaffolding</span>
                <span className="text-xs text-muted-foreground">Access scaffolding for air source heat pump installations</span>
              </a>
              <a href="/external-cavity-wall-insulation-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>EWI Scaffolding</span>
                <span className="text-xs text-muted-foreground">Wide platforms and loading bays for external wall insulation</span>
              </a>
            </div>
          </div>
        </section>

        {/* ── CORE AREA INTRO ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.coreAreaHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.coreAreaBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.coreAreaBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{c.coreAreaBody3}</p>
          </div>
        </section>

        {/* ── DOMESTIC SCAFFOLDING ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.domesticHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.domesticBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-10">
              {c.domesticBody2}{' '}
              <Link to="/domestic-scaffolding" className="text-primary font-semibold hover:underline">
                Read more about our domestic scaffolding service.
              </Link>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {c.domesticServices.map((svc) => (
                <div key={svc.id} className="bg-card border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{svc.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{svc.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ROOFING SCAFFOLDING ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.roofingHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.roofingBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.roofingBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.roofingBody3}</p>
            <Link to="/scaffolding-for-roofers" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Scaffolding for roofers — how we work with roofing contractors <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── LOFT CONVERSIONS AND EXTENSIONS ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.loftExtensionHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.loftExtensionBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.loftExtensionBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.loftExtensionBody3}</p>
            <div className="flex flex-wrap gap-4">
              <Link to="/scaffolding-for-loft-conversions" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                Scaffolding for loft conversions <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/scaffold-for-bricklayers" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                Scaffold for bricklayers <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── COMMERCIAL SCAFFOLDING ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.commercialHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.commercialBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.commercialBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.commercialBody3}</p>
            <div className="flex flex-wrap gap-4">
              <Link to="/commercial-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                Commercial scaffolding services <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/industrial-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                Industrial scaffolding <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── SCAFFOLDING FOR TRADES ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.tradeHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">{c.tradeBody1}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              {c.tradeItems.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">{c.tradeBody2}</p>
            <div className="flex flex-wrap gap-4">
              <Link to="/scaffolding-for-roofers" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                Scaffolding for roofers <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/scaffold-for-bricklayers" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                Scaffold for bricklayers <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/rendering-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
                Scaffolding for rendering <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── TEMPORARY ROOF SYSTEMS ── */}
        <section className="py-10 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.tempRoofHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.tempRoofBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.tempRoofBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.tempRoofBody3}</p>
            <Link to="/temporary-roof-systems" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Temporary roof systems — full details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── CHIMNEY SCAFFOLDING ── */}
        <section className="py-10 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.chimneyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.chimneyBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.chimneyBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.chimneyBody3}</p>
            <Link to="/chimney-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Chimney scaffolding — full details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── SCAFFOLDING HIRE ── */}
        <section className="py-10 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.hireHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.hireBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.hireBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.hireBody3}</p>
            <Link to="/scaffolding-hire" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Scaffolding hire — full details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── EMERGENCY SCAFFOLDING ── */}
        <section className="py-10 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.emergencyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.emergencyBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.emergencyBody2}</p>
            <Link to="/emergency-scaffolding" className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline">
              Emergency scaffolding — full details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── PROPERTY TYPES ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.propertyTypesHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">{c.propertyTypesBody1}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {c.propertyTypes.map((pt) => (
                <div key={pt.id} className="bg-background border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{pt.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{pt.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── HIGHWAYS & LICENSING ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.highwaysHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.highwaysBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.highwaysBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.highwaysBody3}</p>
            <a
              href={c.highwayLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:underline"
            >
              {c.highwayLinkText}
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.howItWorksHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-10">{c.howItWorksIntro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {c.howItWorksSteps.map((step, idx) => (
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

        {/* ── WHY CHOOSE US ── */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.whyHeading}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {c.whyItems.map((item) => (
                <li key={item.id} className="flex items-start gap-2 text-primary-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── LOCAL AREA COVERAGE ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.localAreasHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">{c.localAreasIntro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {c.localAreaItems.map((area) => (
                <div key={area.id} className="bg-card border border-border rounded p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <h3 className="text-sm font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                      {area.name}
                    </h3>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">{area.body}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-3xl">{c.localAreasBody}</p>
          </div>
        </section>

        {/* ── FAQs ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.faqHeading}
            </h2>
            <FAQAccordion />
          </div>
        </section>

        {/* ── NEARBY AREA LINKS ── */}
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.nearbyHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {c.nearbyLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── SERVICE LINKS ── */}
        <section className="py-12 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.serviceLinksHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {c.serviceLinks.map((link) => (
                <li key={link.id}>
                  <a href={link.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── CTA + CONTACT FORM ── */}
        <section className="py-20 bg-background border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Free, no-obligation quote</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                  {c.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">{c.ctaBody}</p>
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
                  <WhatsAppCTA message="Hello, I would like to enquire about scaffolding in Knightsbridge." />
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
