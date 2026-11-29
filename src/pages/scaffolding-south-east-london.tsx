import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_south_east_london } from 'virtual:content';
import { Phone, CheckCircle2, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import {
  SEL_RESIDENTIAL_LINKS,
  SEL_COMMERCIAL_LINKS,
  SEL_TRADE_LINKS,
  SEL_BROMLEY_AREAS,
  SEL_BEXLEY_AREAS,
  SEL_KENT_BORDER_AREAS,
  SEL_SOUTH_LONDON_AREAS,
  SEL_CREDENTIAL_BULLETS,
} from '@/lib/sel-page-nav';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-south-east-london`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: scaffolding_south_east_london.metaTitle,
      url: pageUrl,
      description: scaffolding_south_east_london.metaDesc,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-09-08',
      dateModified: '2026-09-26',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Scaffolding Areas', item: `${siteUrl}/scaffolding-areas` },
        { '@type': 'ListItem', position: 3, name: 'Scaffolding South East London', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: scaffolding_south_east_london.faqs.map((faq) => ({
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

export default function ScaffoldingSouthEastLondonPage() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_south_east_london.metaTitle}</title>
        <meta name="description" content={scaffolding_south_east_london.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_south_east_london.metaTitle} />
        <meta property="og:description" content={scaffolding_south_east_london.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={scaffolding_south_east_london.metaTitle} />
        <meta name="twitter:description" content={scaffolding_south_east_london.metaDesc} />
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
                <li className="text-foreground font-medium">{scaffolding_south_east_london.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
                {scaffolding_south_east_london.eyebrow}
              </span>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_south_east_london.h1}
              </h1>
              <p className="text-muted-foreground text-lg mb-8">
                {scaffolding_south_east_london.tagline}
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

        {/* ── SECTION 1: Professional Scaffolding Solutions ─────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_south_east_london.s1Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_south_east_london.s1Body1}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_south_east_london.s1Body2}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed">
              More about the company, our history and our accreditations is on our{' '}
              <Link to="/about-us" className="text-primary hover:underline">About Us page</Link>.
            </p>
          </div>
        </section>

        {/* ── SECTION 2: Domestic, Commercial & Trade ──────────── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_south_east_london.s2Heading}
            </h2>

            {/* Residential */}
            <div className="mb-12">
              <h3
                className="text-xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_south_east_london.s2ResidentialHeading}
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                {scaffolding_south_east_london.s2ResidentialBody1}
              </p>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                {scaffolding_south_east_london.s2ResidentialBody2}
              </p>
              <div className="flex flex-wrap gap-3">
                {SEL_RESIDENTIAL_LINKS.map((link) => (
                  <Link
                    key={link.id}
                    to={link.href}
                    className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Commercial */}
            <div className="mb-12">
              <h3
                className="text-xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_south_east_london.s2CommercialHeading}
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                {scaffolding_south_east_london.s2CommercialBody1}
              </p>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                {scaffolding_south_east_london.s2CommercialBody2}
              </p>
              <div className="flex flex-wrap gap-3">
                {SEL_COMMERCIAL_LINKS.map((link) => (
                  <Link
                    key={link.id}
                    to={link.href}
                    className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Trade — with project photograph */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <div>
                <h3
                  className="text-xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_south_east_london.s2TradeHeading}
                </h3>
                <p className="text-muted-foreground text-base leading-relaxed mb-4">
                  {scaffolding_south_east_london.s2TradeBody1}
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-4">
                  {scaffolding_south_east_london.s2TradeBody2}
                </p>
                <div className="flex flex-wrap gap-3">
                  {SEL_TRADE_LINKS.map((link) => (
                    <Link
                      key={link.id}
                      to={link.href}
                      className="inline-flex items-center gap-1.5 border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  ))}
                </div>
              </div>
              <figure className="rounded-lg overflow-hidden border border-border">
                <img
                  src="/airo-assets/images/pages/sidcup/roofing-tiling-bexley-lane"
                  alt={scaffolding_south_east_london.s2PhotoAlt}
                  className="w-full h-64 object-cover"
                  loading="lazy"
                  width={640}
                  height={400}
                />
                <figcaption className="bg-card px-4 py-3 text-xs text-muted-foreground border-t border-border">
                  {scaffolding_south_east_london.s2PhotoCaption}
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* ── SECTION 3: Compliance & Safety ───────────────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_south_east_london.s3Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_south_east_london.s3Body1}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_south_east_london.s3Body2}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed">
              {scaffolding_south_east_london.s3Body3}
            </p>
          </div>
        </section>

        {/* ── SECTION 4: Highway Licence Applications ──────────── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_south_east_london.s4Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_south_east_london.s4Body1}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">
              {scaffolding_south_east_london.s4Body2}
            </p>
            <p className="text-muted-foreground text-base leading-relaxed">
              {scaffolding_south_east_london.s4Body3}
            </p>
          </div>
        </section>

        {/* ── SECTION 5: Credentials ────────────────────────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_south_east_london.s5Heading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {scaffolding_south_east_london.s5Items.map((item) => (
                <div key={item.id} className="bg-background border border-border rounded-lg p-6">
                  <div className="flex items-start gap-3 mb-3">
                    <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <h3
                      className="text-sm font-bold text-foreground leading-snug"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {item.heading}
                    </h3>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed pl-8">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-sm mt-8">
              Full details of our accreditations and company background are on our{' '}
              <Link to="/about-us" className="text-primary hover:underline">About Us page</Link>.
            </p>
          </div>
        </section>

        {/* ── SECTION 6: Service Areas ──────────────────────────── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_south_east_london.s6Heading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-10">
              {scaffolding_south_east_london.s6Intro}
            </p>

            {/* Bromley */}
            <div className="mb-10">
              <h3
                className="text-lg font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_south_east_london.s6BromleyHeading}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SEL_BROMLEY_AREAS.map((area) => (
                  <div
                    key={area.id}
                    className="bg-card border border-border rounded-lg p-5 hover:border-primary/60 transition-colors"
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
                      <Link
                        to={area.href}
                        className="inline-flex items-center gap-1 text-primary text-xs font-semibold hover:gap-2 transition-all"
                      >
                        <span>View page</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bexley */}
            <div>
              <h3
                className="text-lg font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_south_east_london.s6BexleyHeading}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SEL_BEXLEY_AREAS.map((area) => (
                  <div
                    key={area.id}
                    className="bg-card border border-border rounded-lg p-5 hover:border-primary/60 transition-colors"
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
                      <Link
                        to={area.href}
                        className="inline-flex items-center gap-1 text-primary text-xs font-semibold hover:gap-2 transition-all"
                      >
                        <span>View page</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Kent Border Areas */}
            <div className="mt-10">
              <h3
                className="text-lg font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Kent Border Areas
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SEL_KENT_BORDER_AREAS.map((area) => (
                  <div
                    key={area.id}
                    className="bg-card border border-border rounded-lg p-5 hover:border-primary/60 transition-colors"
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
                      <Link
                        to={area.href}
                        className="inline-flex items-center gap-1 text-primary text-xs font-semibold hover:gap-2 transition-all"
                      >
                        <span>View page</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3
                className="text-lg font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                South London
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SEL_SOUTH_LONDON_AREAS.map((area) => (
                  <div
                    key={area.id}
                    className="bg-card border border-border rounded-lg p-5 hover:border-primary/60 transition-colors"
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
                      <Link
                        to={area.href}
                        className="inline-flex items-center gap-1 text-primary text-xs font-semibold hover:gap-2 transition-all"
                      >
                        <span>View page</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQS ─────────────────────────────────────────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_south_east_london.faqHeading}
            </h2>
            <div className="flex flex-col gap-6">
              {scaffolding_south_east_london.faqs.map((faq) => (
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

        {/* ── SECTION 7: Quote / Contact ────────────────────────── */}
        <section className="py-20 bg-background border-t border-border" id="contact">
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
                  {scaffolding_south_east_london.s7Heading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  {scaffolding_south_east_london.s7Body}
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
                  <WhatsAppCTA message="Hello, I would like to enquire about scaffolding in South East London." />
                  <p className="text-xs text-muted-foreground">Mon–Sun, 06:30–20:00. Emergency call-outs available.</p>
                </div>
                <div className="pt-4 border-t border-border">
                  <ul className="space-y-2">
                    {SEL_CREDENTIAL_BULLETS.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-muted-foreground text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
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
