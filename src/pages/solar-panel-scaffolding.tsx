import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { solar_panel_scaffolding } from 'virtual:content';
import { Phone, CheckCircle2, ChevronDown, MapPin, Shield, Star, HardHat } from 'lucide-react';
import { useState } from 'react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/solar-panel-scaffolding`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

function SolarFAQs() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div className="border-t border-border">
      {solar_panel_scaffolding.faqs.map((faq, idx) => (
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

export default function SolarPanelScaffoldingPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: solar_panel_scaffolding.metaTitle,
        url: pageUrl,
        description: solar_panel_scaffolding.metaDesc,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        datePublished: '2026-09-25',
        dateModified: '2026-09-25',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
          { '@type': 'ListItem', position: 3, name: solar_panel_scaffolding.breadcrumb, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: solar_panel_scaffolding.faqs.map((f) => ({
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
        <title>{solar_panel_scaffolding.metaTitle}</title>
        <meta name="description" content={solar_panel_scaffolding.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={solar_panel_scaffolding.metaTitle} />
        <meta property="og:description" content={solar_panel_scaffolding.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={solar_panel_scaffolding.metaTitle} />
        <meta name="twitter:description" content={solar_panel_scaffolding.metaDesc} />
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
                <li className="text-foreground font-medium">{solar_panel_scaffolding.breadcrumb}</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
                  {solar_panel_scaffolding.eyebrow}
                </span>
                <h1
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {solar_panel_scaffolding.h1}
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                  {solar_panel_scaffolding.tagline}
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                  >
                    Request a Site Survey
                  </a>
                  <a
                    href="tel:07956491594"
                    className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call 07956 491594</span>
                  </a>
                </div>
              </div>

              {/* Trust bar */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: HardHat, label: 'Over 34 years', sub: 'Scaffolding industry experience' },
                  { icon: Shield, label: 'SSIP Accredited', sub: 'Independently accredited' },
                  { icon: Star, label: 'Constructionline Gold', sub: 'Accepted by most contractors' },
                  { icon: MapPin, label: 'Kent & South East London', sub: 'Based in Hextable, Swanley' },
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

        {/* ── Introduction ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.introP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.introP2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{solar_panel_scaffolding.introP3}</p>
          </div>
        </section>

        {/* ── Where Is Scaffolding Positioned ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {solar_panel_scaffolding.positioningHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{solar_panel_scaffolding.positioningP1}</p>
            <div className="flex flex-col gap-5 mb-8">
              {solar_panel_scaffolding.positioningFactors.map((factor) => (
                <div key={factor.id} className="flex items-start gap-4">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />
                  <div>
                    <p className="text-foreground text-sm font-semibold mb-1">{factor.label}</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">{factor.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-base leading-relaxed">{solar_panel_scaffolding.positioningP2}</p>
          </div>
        </section>

        {/* ── Scaffolding for Solar Installers ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {solar_panel_scaffolding.installersHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.installersP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.installersP2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{solar_panel_scaffolding.installersP3}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {solar_panel_scaffolding.installersItems.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground text-sm">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Pitched + Flat roof (two-column) ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {solar_panel_scaffolding.pitchedHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{solar_panel_scaffolding.pitchedP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{solar_panel_scaffolding.pitchedP2}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{solar_panel_scaffolding.pitchedP3}</p>
              </div>
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {solar_panel_scaffolding.flatHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{solar_panel_scaffolding.flatP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{solar_panel_scaffolding.flatP2}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Commercial and Industrial ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {solar_panel_scaffolding.commercialHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.commercialP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.commercialP2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{solar_panel_scaffolding.commercialP3}</p>
          </div>
        </section>

        {/* ── Edge Protection + Access (two-column) ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {solar_panel_scaffolding.edgeProtectionHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{solar_panel_scaffolding.edgeProtectionP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{solar_panel_scaffolding.edgeProtectionP2}</p>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{solar_panel_scaffolding.edgeProtectionP3}</p>
                <Link
                  to="/edge-protection"
                  className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:underline"
                >
                  Edge protection services →
                </Link>
              </div>
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {solar_panel_scaffolding.difficultHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{solar_panel_scaffolding.difficultP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{solar_panel_scaffolding.difficultP2}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Site Surveys ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {solar_panel_scaffolding.surveyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.surveyP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.surveyP2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{solar_panel_scaffolding.surveyP3}</p>
            <a
              href="#contact"
              className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
            >
              Arrange a Free Site Survey
            </a>
          </div>
        </section>

        {/* ── Property Protection ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {solar_panel_scaffolding.propertyProtectionHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.propertyProtectionP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{solar_panel_scaffolding.propertyProtectionP2}</p>
          </div>
        </section>

        {/* ── Debris Containment ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {solar_panel_scaffolding.debrisHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.debrisP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{solar_panel_scaffolding.debrisP2}</p>
          </div>
        </section>

        {/* ── Coordination ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {solar_panel_scaffolding.coordinationHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.coordinationP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{solar_panel_scaffolding.coordinationP2}</p>
          </div>
        </section>

        {/* ── Why Choose AllScaff ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {solar_panel_scaffolding.whyHeading}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {solar_panel_scaffolding.whyItems.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground text-sm">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Coverage ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {solar_panel_scaffolding.coverageHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.coverageP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{solar_panel_scaffolding.coverageP2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">
              We provide solar panel scaffolding across the whole of our service area. In{' '}
              <a href="/scaffolding-dartford" className="text-primary hover:underline">Dartford</a>
              {' '}and the surrounding DA1 and DA2 postcode areas, we work with solar installation companies on both domestic and commercial properties. In{' '}
              <a href="/scaffolding-in-bexley" className="text-primary hover:underline">Bexley</a>
              {' '}and the surrounding DA5, DA6 and DA7 areas, the predominantly residential housing stock — Victorian and Edwardian terraces, inter-war semis, post-war housing — generates regular demand for domestic solar scaffolding. In{' '}
              <a href="/scaffolding-in-sevenoaks" className="text-primary hover:underline">Sevenoaks</a>
              {' '}and the surrounding TN13 and TN14 areas, we work on a range of property types including period properties, detached houses and rural properties where access conditions vary considerably.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {solar_panel_scaffolding.areaLinks.map((area) => (
                <a
                  key={area.id}
                  href={area.href}
                  className="flex items-center gap-2 bg-background border border-border rounded px-3 py-2.5 hover:border-primary hover:text-primary transition-colors group"
                >
                  <MapPin className="w-3 h-3 text-primary shrink-0" />
                  <span className="text-foreground text-xs font-semibold group-hover:text-primary transition-colors">{area.label}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── Related services ── */}
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-lg font-bold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Related Scaffolding Services
            </h2>
            <ul className="flex flex-wrap gap-3">
              {[
                { label: 'Edge Protection', href: '/edge-protection' },
                { label: 'Domestic Scaffolding', href: '/domestic-scaffolding' },
                { label: 'Commercial Scaffolding', href: '/commercial-scaffolding' },
                { label: 'Industrial Scaffolding', href: '/industrial-scaffolding' },
                { label: 'Temporary Roof Systems', href: '/temporary-roof-systems' },
                { label: 'Roofing Scaffolding', href: '/roofing-scaffolding' },
                { label: 'Scaffolding for Roofers', href: '/scaffolding-for-roofers' },
                { label: 'Scaffolding Hire', href: '/scaffolding-hire' },
                { label: 'Emergency Scaffolding', href: '/emergency-scaffolding' },
              ].map((svc) => (
                <li key={svc.href}>
                  <Link
                    to={svc.href}
                    className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    {svc.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── FAQs ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {solar_panel_scaffolding.faqHeading}
            </h2>
            <SolarFAQs />
          </div>
        </section>

        {/* ── WhatsApp CTA ── */}
        <div className="py-8 bg-background border-b border-border flex justify-center px-4">
          <WhatsAppCTA />
        </div>

        {/* ── Contact ── */}
        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-3xl md:text-4xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {solar_panel_scaffolding.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-4">{solar_panel_scaffolding.ctaP1}</p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{solar_panel_scaffolding.ctaP2}</p>
                <div className="flex flex-col gap-3">
                  <a
                    href="tel:07956491594"
                    className="inline-flex items-center gap-3 text-foreground font-semibold hover:text-primary transition-colors"
                  >
                    <Phone className="w-5 h-5 text-primary" />
                    <span>07956 491594</span>
                  </a>
                </div>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        <RelatedServices current="/solar-panel-scaffolding" />

      </main>
    </>
  );
}
