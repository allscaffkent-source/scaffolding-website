import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_central_london } from 'virtual:content';
import { Phone, CheckCircle2, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-central-london`;

const CL_CREDENTIAL_BULLETS = [
  'Over 34 years of scaffolding industry experience',
  'Constructionline Gold accredited',
  'Achilles SSIP accredited',
  '\u00a310 million public liability insurance',
  '100% CISRS-certified operatives',
] as const;

const CL_COMMERCIAL_LINKS = [
  { id: 'cc1', href: '/commercial-scaffolding', label: 'Commercial Scaffolding' },
  { id: 'cc2', href: '/industrial-scaffolding', label: 'Industrial Scaffolding' },
  { id: 'cc3', href: '/temporary-roof-systems', label: 'Temporary Roof Systems' },
  { id: 'cc4', href: '/scaffolding-design-compliance', label: 'Scaffolding Design & Compliance' },
  { id: 'cc5', href: '/refurbishment-scaffolding', label: 'Refurbishment Scaffolding' },
  { id: 'cc6', href: '/edge-protection', label: 'Edge Protection' },
] as const;

const CL_HERITAGE_LINKS = [
  { id: 'ch1', href: '/heritage-restoration-scaffolding', label: 'Heritage & Restoration Scaffolding' },
  { id: 'ch2', href: '/church-scaffolding', label: 'Church Scaffolding' },
  { id: 'ch3', href: '/repointing-scaffolding', label: 'Repointing Scaffolding' },
  { id: 'ch4', href: '/cladding-facade-scaffolding', label: 'Cladding & Facade Scaffolding' },
] as const;

const CL_RESIDENTIAL_LINKS = [
  { id: 'cr1', href: '/domestic-scaffolding', label: 'Domestic Scaffolding' },
  { id: 'cr2', href: '/roof-repair-scaffolding', label: 'Roof Repair Scaffolding' },
  { id: 'cr3', href: '/chimney-scaffolding', label: 'Chimney Scaffolding' },
  { id: 'cr4', href: '/rendering-scaffolding', label: 'Rendering Scaffolding' },
  { id: 'cr5', href: '/emergency-scaffolding', label: 'Emergency Scaffolding' },
] as const;

const CL_SECTOR_LINKS = [
  { id: 'cs1', href: '/scaffolding-for-main-contractors', label: 'Main Contractors' },
  { id: 'cs2', href: '/scaffolding-for-developers', label: 'Developers' },
  { id: 'cs3', href: '/scaffolding-for-facilities-managers', label: 'Facilities Managers' },
  { id: 'cs4', href: '/scaffolding-for-property-managers', label: 'Property Managers' },
  { id: 'cs5', href: '/scaffolding-for-housing-associations', label: 'Housing Associations' },
  { id: 'cs6', href: '/scaffolding-for-insurance-work', label: 'Insurance Work' },
] as const;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: scaffolding_central_london.metaTitle,
      url: pageUrl,
      description: scaffolding_central_london.metaDesc,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-09-29',
      dateModified: '2026-09-29',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Scaffolding Areas', item: `${siteUrl}/scaffolding-areas` },
        { '@type': 'ListItem', position: 3, name: 'Scaffolding Central London', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: scaffolding_central_london.faqs.map((faq) => ({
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

export default function ScaffoldingCentralLondonPage() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_central_london.metaTitle}</title>
        <meta name="description" content={scaffolding_central_london.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_central_london.metaTitle} />
        <meta property="og:description" content={scaffolding_central_london.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={scaffolding_central_london.metaTitle} />
        <meta name="twitter:description" content={scaffolding_central_london.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>

        {/* ── HERO ─────────────────────────────────────────────── */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/scaffolding-areas" className="hover:text-primary transition-colors">Scaffolding Areas</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{scaffolding_central_london.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
                {scaffolding_central_london.eyebrow}
              </span>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_central_london.h1}
              </h1>
              <p className="text-muted-foreground text-lg mb-8">
                {scaffolding_central_london.tagline}
              </p>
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

        {/* ── SECTION 1: About ─────────────────────────────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_central_london.s1Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_central_london.s1Body1}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_central_london.s1Body2}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed">
              More about the company, our history and accreditations is on our{' '}
              <Link to="/about-us" className="text-primary hover:underline">About Us page</Link>.
            </p>
          </div>
        </section>

        {/* ── SECTION 2: Services ──────────────────────────────── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_central_london.s2Heading}
            </h2>

            {/* Commercial */}
            <div className="mb-12">
              <h3
                className="text-xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_central_london.s2CommercialHeading}
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                {scaffolding_central_london.s2CommercialBody1}
              </p>
              <p className="text-muted-foreground text-base leading-relaxed mb-6">
                {scaffolding_central_london.s2CommercialBody2}
              </p>
              <div className="flex flex-wrap gap-3">
                {CL_COMMERCIAL_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>

            {/* Heritage */}
            <div className="mb-12">
              <h3
                className="text-xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_central_london.s2HeritageHeading}
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                {scaffolding_central_london.s2HeritageBody1}
              </p>
              <p className="text-muted-foreground text-base leading-relaxed mb-6">
                {scaffolding_central_london.s2HeritageBody2}
              </p>
              <div className="flex flex-wrap gap-3">
                {CL_HERITAGE_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>

            {/* Residential */}
            <div>
              <h3
                className="text-xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_central_london.s2ResidentialHeading}
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                {scaffolding_central_london.s2ResidentialBody1}
              </p>
              <p className="text-muted-foreground text-base leading-relaxed mb-6">
                {scaffolding_central_london.s2ResidentialBody2}
              </p>
              <div className="flex flex-wrap gap-3">
                {CL_RESIDENTIAL_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 3: Highway Licensing ─────────────────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_central_london.s3Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_central_london.s3Body1}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_central_london.s3Body2}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed">
              {scaffolding_central_london.s3Body3}
            </p>
          </div>
        </section>

        {/* ── SECTION 4: Compliance ─────────────────────────────── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_central_london.s4Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_central_london.s4Body1}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_central_london.s4Body2}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed">
              {scaffolding_central_london.s4Body3}{' '}
              <Link to="/about-us" className="text-primary hover:underline">About Us page</Link>.
            </p>
          </div>
        </section>

        {/* ── SECTION 5: Central London Location Pages ─────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_central_london.s5Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-10">
              {scaffolding_central_london.s5Intro}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {scaffolding_central_london.s5Areas.map((area) => (
                <div
                  key={area.id}
                  className="bg-background border border-border rounded-lg p-5 hover:border-primary/60 transition-colors"
                >
                  <div className="flex items-start gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span
                      className="text-foreground font-bold text-base leading-tight"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {area.name}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs ml-6 mb-3">{area.note}</p>
                  <div className="ml-6">
                    <a
                      href={area.href}
                      className="inline-flex items-center gap-1 text-primary text-xs font-semibold hover:gap-2 transition-all"
                    >
                      <span>View page</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── SECTION 6: Sectors ───────────────────────────────── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Sectors We Serve in Central London
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">
              We work with a wide range of clients across Central London — from principal contractors and developers to housing associations, property managers and insurance companies.
            </p>
            <div className="flex flex-wrap gap-3">
              {CL_SECTOR_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── SECTION 7: Wider Coverage ─────────────────────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_central_london.s6Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">
              {scaffolding_central_london.s6Body}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="/scaffolding-south-east-london"
                className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
              >
                <span>Scaffolding South East London</span>
                <ArrowRight className="w-3 h-3" />
              </a>
              <a
                href="/scaffolding-kent"
                className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
              >
                <span>Scaffolding Kent</span>
                <ArrowRight className="w-3 h-3" />
              </a>
              <a
                href="/scaffolding-areas"
                className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
              >
                <span>All Scaffolding Areas</span>
                <ArrowRight className="w-3 h-3" />
              </a>
              <a
                href="/scaffolding-in-lambeth"
                className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
              >
                <span>Scaffolding in Lambeth</span>
                <ArrowRight className="w-3 h-3" />
              </a>
              <a
                href="/scaffolding-in-southwark"
                className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
              >
                <span>Scaffolding in Southwark</span>
                <ArrowRight className="w-3 h-3" />
              </a>
              <a
                href="/scaffolding-in-elephant-and-castle"
                className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
              >
                <span>Scaffolding in Elephant &amp; Castle</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </section>

        {/* ── FAQS ─────────────────────────────────────────────── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_central_london.faqHeading}
            </h2>
            <div className="flex flex-col gap-6">
              {scaffolding_central_london.faqs.map((faq) => (
                <div key={faq.id} className="border-b border-border pb-6 last:border-0 last:pb-0">
                  <h3
                    className="text-base font-bold text-foreground mb-2"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {faq.q}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CONTACT ───────────────────────────────────────────── */}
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
                  {scaffolding_central_london.s7Heading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  {scaffolding_central_london.s7Body}
                </p>
                <div className="pt-4 border-t border-border space-y-4">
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
                  <WhatsAppCTA message="Hello, I would like to enquire about scaffolding in Central London." />
                  <p className="text-xs text-muted-foreground">Mon–Sun, 06:30–20:00. Emergency call-outs available.</p>
                </div>
                <div className="pt-4 border-t border-border">
                  <ul className="space-y-2">
                    {CL_CREDENTIAL_BULLETS.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-muted-foreground text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Constructionline Gold &amp; Achilles SSIP accredited. £10m public liability insurance. All operatives CISRS-certified.</span>
                  </p>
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
