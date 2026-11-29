import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_kent } from 'virtual:content';
import { Phone, CheckCircle2, MapPin, Shield, Star, HardHat, Home } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-kent`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

export default function ScaffoldingKentPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: scaffolding_kent.metaTitle,
        url: pageUrl,
        description: scaffolding_kent.metaDesc,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        datePublished: '2026-09-12',
        dateModified: '2026-09-26',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Scaffolding Areas', item: `${siteUrl}/scaffolding-areas` },
          { '@type': 'ListItem', position: 3, name: scaffolding_kent.breadcrumb, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: scaffolding_kent.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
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
        <title>{scaffolding_kent.metaTitle}</title>
        <meta name="description" content={scaffolding_kent.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_kent.metaTitle} />
        <meta property="og:description" content={scaffolding_kent.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={scaffolding_kent.metaTitle} />
        <meta name="twitter:description" content={scaffolding_kent.metaDesc} />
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
                <li><Link to="/scaffolding-areas" className="hover:text-primary transition-colors">Scaffolding Areas</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{scaffolding_kent.breadcrumb}</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{scaffolding_kent.eyebrow}</span>
                <h1
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_kent.h1}
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                  {scaffolding_kent.tagline}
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
                    <span>Call 07956 491594</span>
                  </a>
                </div>
              </div>

              {/* Trust bar */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Home, label: 'Based in Hextable', sub: 'Swanley, Kent' },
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

        {/* ── Introduction ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_kent.introP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_kent.introP2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_kent.introP3}</p>
          </div>
        </section>

        {/* ── Established company section ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_kent.companyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_kent.companyP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_kent.companyP2}</p>
          </div>
        </section>

        {/* ── Services list ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_kent.servicesHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_kent.servicesIntro}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {scaffolding_kent.services.map((svc) => (
                <li key={svc.id} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground text-sm">{svc.label}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground text-sm leading-relaxed">{scaffolding_kent.servicesNote}</p>
          </div>
        </section>

        {/* ── Domestic + Commercial (two-column) ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_kent.domesticHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{scaffolding_kent.domesticP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{scaffolding_kent.domesticP2}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{scaffolding_kent.domesticP3}</p>
              </div>
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_kent.commercialHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{scaffolding_kent.commercialP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{scaffolding_kent.commercialP2}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{scaffolding_kent.commercialP3}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Temporary roofs + Chimney (two-column) ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_kent.tempRoofHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{scaffolding_kent.tempRoofP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{scaffolding_kent.tempRoofP2}</p>
              </div>
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_kent.chimneyHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{scaffolding_kent.chimneyP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{scaffolding_kent.chimneyP2}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Tailored service ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_kent.tailoredHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{scaffolding_kent.tailoredP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_kent.tailoredP2}</p>
          </div>
        </section>

        {/* ── Trade customers ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_kent.tradeHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{scaffolding_kent.tradeP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_kent.tradeP2}</p>
          </div>
        </section>

        {/* ── Safety + Why choose us (two-column) ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_kent.safetyHeading}
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{scaffolding_kent.safetyP1}</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{scaffolding_kent.safetyP2}</p>
              </div>
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_kent.whyHeading}
                </h2>
                <ul className="flex flex-col gap-3">
                  {scaffolding_kent.whyItems.map((item) => (
                    <li key={item.id} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground text-sm">{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── Coverage area — location links ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_kent.coverageHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">
              We cover the whole of Kent and South East London from our base in Hextable, Swanley. Our central location means we are well placed for the full county, and we regularly work across Kent from Sevenoaks and{' '}
              <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>{' '}
              in the north-west to{' '}
              <Link to="/scaffolding-in-sittingbourne" className="text-primary hover:underline">Sittingbourne</Link>{' '}
              in the east and the{' '}
              <Link to="/scaffolding-in-medway" className="text-primary hover:underline">Medway towns</Link>{' '}
              — Rochester,{' '}
              <Link to="/scaffolding-in-chatham" className="text-primary hover:underline">Chatham</Link>{' '}
              and{' '}
              <Link to="/scaffolding-in-gillingham" className="text-primary hover:underline">Gillingham</Link>{' '}
              — in the centre. We also cover{' '}
              <Link to="/scaffolding-in-gravesend" className="text-primary hover:underline">Gravesend</Link>{' '}
              and the surrounding north Kent area.
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">
              To the south and west of our base, we work regularly in{' '}
              <Link to="/scaffolding-in-sevenoaks" className="text-primary hover:underline">Sevenoaks</Link>{' '}
              and{' '}
              <Link to="/scaffolding-in-maidstone" className="text-primary hover:underline">Maidstone</Link>{' '}
              for both domestic and commercial customers. We also cover the South East London border
              areas, including{' '}
              <Link to="/scaffolding-in-orpington" className="text-primary hover:underline">Orpington</Link>{' '}
              and{' '}
              <Link to="/scaffolding-in-chislehurst" className="text-primary hover:underline">Chislehurst</Link>
              , where many of our Kent-based contractors also operate.
            </p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_kent.coverageP2}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'Scaffolding in Dartford', href: '/scaffolding-dartford' },
                { label: 'Scaffolding in Gravesend', href: '/scaffolding-in-gravesend' },
                { label: 'Scaffolding in Hextable', href: '/scaffolding-in-hextable' },
                { label: 'Scaffolding in Swanley', href: '/scaffolding-in-swanley' },
                { label: 'Scaffolding in Sevenoaks', href: '/scaffolding-in-sevenoaks' },
                { label: 'Scaffolding in Westerham', href: '/scaffolding-in-westerham' },
                { label: 'Scaffolding in Maidstone', href: '/scaffolding-in-maidstone' },
                { label: 'Scaffolding in Medway', href: '/scaffolding-in-medway' },
                { label: 'Scaffolding in Orpington', href: '/scaffolding-in-orpington' },
                { label: 'Scaffolding in Bromley', href: '/scaffolding-in-bromley' },
                { label: 'Scaffolding in Sidcup', href: '/scaffolding-in-sidcup' },
                { label: 'Scaffolding in Bexley', href: '/scaffolding-in-bexley' },
                { label: 'Scaffolding in Crayford', href: '/scaffolding-in-crayford' },
                { label: 'Scaffolding in Erith', href: '/scaffolding-in-erith' },
                { label: 'Scaffolding in Welling', href: '/scaffolding-in-welling' },
                { label: 'Scaffolding in Chislehurst', href: '/scaffolding-in-chislehurst' },
                { label: 'Scaffolding in South East London', href: '/scaffolding-south-east-london' },
                { label: 'Scaffolding in Rochester', href: '/scaffolding-in-rochester' },
                { label: 'Scaffolding in Chatham', href: '/scaffolding-in-chatham' },
                { label: 'Scaffolding in Gillingham', href: '/scaffolding-in-gillingham' },
                { label: 'Scaffolding in Beckenham', href: '/scaffolding-in-beckenham' },
                { label: 'Scaffolding in Swanscombe', href: '/scaffolding-in-swanscombe' },
                { label: 'Scaffolding in Sittingbourne', href: '/scaffolding-in-sittingbourne' },
                { label: 'Scaffolding in Rainham', href: '/scaffolding-in-rainham' },
                { label: 'Scaffolding in Brockley', href: '/scaffolding-in-brockley' },
                { label: 'Scaffolding in Strood', href: '/scaffolding-in-strood' },
                { label: 'Scaffolding in Faversham', href: '/scaffolding-in-faversham' },
                { label: 'Scaffolding in Tonbridge', href: '/scaffolding-in-tonbridge' },
                { label: 'Scaffolding in Thamesmead', href: '/scaffolding-in-thamesmead' },
                { label: 'Scaffolding in Eltham', href: '/scaffolding-in-eltham' },
                { label: 'Scaffolding in Greenwich', href: '/scaffolding-in-greenwich' },
              ].map((area) => (
                <Link
                  key={area.href}
                  to={area.href}
                  className="flex items-center gap-3 bg-background border border-border rounded p-4 hover:border-primary hover:text-primary transition-colors group"
                >
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-foreground text-sm font-semibold group-hover:text-primary transition-colors">{area.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Highway licences ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_kent.highwaysHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{scaffolding_kent.highwaysP1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_kent.highwaysP2}</p>
          </div>
        </section>

        {/* ── Pricing ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_kent.pricingHeading}
            </h2>
            <ul className="space-y-2 mb-6">
              {scaffolding_kent.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Free Quote</a>
          </div>
        </section>

        {/* ── Service links ── */}
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-lg font-bold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_kent.serviceLinksHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {[
                { label: 'Emergency Scaffolding', href: '/emergency-scaffolding' },
                { label: 'Commercial Scaffolding', href: '/commercial-scaffolding' },
                { label: 'Domestic Scaffolding', href: '/domestic-scaffolding' },
                { label: 'Industrial Scaffolding', href: '/industrial-scaffolding' },
                { label: 'Temporary Roof Systems', href: '/temporary-roof-systems' },
                { label: 'Scaffolding Hire', href: '/scaffolding-hire' },
                { label: 'Chimney Scaffolding', href: '/chimney-scaffolding' },
                { label: 'Edge Protection', href: '/edge-protection' },
                { label: 'Scaffolding for Roofers', href: '/scaffolding-for-roofers' },
                { label: 'Scaffold for Bricklayers', href: '/scaffold-for-bricklayers' },
                { label: 'Scaffolding for Loft Conversions', href: '/scaffolding-for-loft-conversions' },
                { label: 'Scaffolding for Rendering', href: '/rendering-scaffolding' },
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
              {scaffolding_kent.faqHeading}
            </h2>
            <div className="flex flex-col gap-6">
              {scaffolding_kent.faqs.map((faq) => (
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
                  {scaffolding_kent.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-4">{scaffolding_kent.ctaP1}</p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_kent.ctaP2}</p>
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
                  <WhatsAppCTA message="Hello, I would like to enquire about scaffolding in Kent." />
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
