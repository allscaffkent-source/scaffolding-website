import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_hire } from 'virtual:content';
import { Phone, CheckCircle2, ArrowRight, Shield, ClipboardList } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import RelatedServices from '@/components/allscaff/RelatedServices';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-hire`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: scaffolding_hire.metaTitle,
      url: pageUrl,
      description: scaffolding_hire.metaDesc,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      datePublished: '2026-09-08',
      dateModified: '2026-09-23',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
        { '@type': 'ListItem', position: 3, name: scaffolding_hire.breadcrumb, item: pageUrl },
      ],
    },
    {
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: 'Scaffolding Hire',
      description: scaffolding_hire.intro,
      provider: { '@id': `${siteUrl}/#organization` },
      areaServed: [
        { '@type': 'Place', name: 'Kent' },
        { '@type': 'Place', name: 'South East London' },
        { '@type': 'Place', name: 'Dartford' },
        { '@type': 'Place', name: 'Gravesend' },
        { '@type': 'Place', name: 'Swanley' },
        { '@type': 'Place', name: 'Sevenoaks' },
        { '@type': 'Place', name: 'Maidstone' },
        { '@type': 'Place', name: 'Medway' },
        { '@type': 'Place', name: 'Bromley' },
        { '@type': 'Place', name: 'Bexley' },
      ],
      serviceType: 'Scaffolding Hire',
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: scaffolding_hire.faqs.map((faq: { q: string; a: string }) => ({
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

export default function ScaffoldingHirePage() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_hire.metaTitle}</title>
        <meta name="description" content={scaffolding_hire.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_hire.metaTitle} />
        <meta property="og:description" content={scaffolding_hire.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={scaffolding_hire.metaTitle} />
        <meta name="twitter:description" content={scaffolding_hire.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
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
                <li className="text-foreground font-medium">{scaffolding_hire.breadcrumb}</li>
              </ol>
            </nav>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
                  {scaffolding_hire.eyebrow}
                </span>
                <h1
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_hire.h1}
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                  {scaffolding_hire.tagline}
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
              {/* Trust bar — desktop right column */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {scaffolding_hire.trustItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-card border border-border rounded-lg p-5 flex items-start gap-3"
                  >
                    <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-foreground font-bold text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                        {item.stat}
                      </p>
                      <p className="text-muted-foreground text-xs mt-0.5 leading-snug">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Intro ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed text-lg mb-6">
              {scaffolding_hire.intro}
            </p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Where your project requires technical scaffolding layouts, structural calculations or pre-construction planning, see our{' '}
              <Link to="/scaffolding-design-compliance" className="text-primary hover:underline font-medium">
                scaffolding design &amp; pre-construction compliance
              </Link>{' '}
              page.
            </p>
          </div>
        </section>

        {/* ── What We Provide ── */}
        <section className="py-16 md:py-20 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2
                className="text-3xl md:text-4xl font-extrabold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_hire.whatWeProvideHeading}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed">
                {scaffolding_hire.whatWeProvideBody}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {scaffolding_hire.whatWeProvideItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-card border border-border rounded-lg p-6 flex flex-col gap-3"
                >
                  <ClipboardList className="w-5 h-5 text-primary" />
                  <h3
                    className="text-foreground font-bold text-base"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {item.heading}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Services ── */}
        <section className="py-16 md:py-20 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl md:text-4xl font-extrabold text-foreground mb-12"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_hire.servicesHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {scaffolding_hire.services.map((svc) => (
                <div
                  key={svc.id}
                  className="bg-background border border-border rounded-lg p-6 flex flex-col gap-3 hover:border-primary/40 transition-colors"
                >
                  <h3
                    className="text-foreground font-bold text-lg"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {svc.heading}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed flex-1">{svc.body}</p>
                  {svc.id === 's1' ? (
                    <Link to="/domestic-scaffolding" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : svc.id === 's2' ? (
                    <Link to="/commercial-scaffolding" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : svc.id === 's3' ? (
                    <Link to="/scaffolding-for-roofers" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : svc.id === 's4' ? (
                    <Link to="/domestic-scaffolding" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : svc.id === 's5' ? (
                    <Link to="/domestic-scaffolding" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : svc.id === 's6' ? (
                    <Link to="/chimney-scaffolding" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : svc.id === 's7' ? (
                    <Link to="/scaffolding-for-roofers" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : svc.id === 's8' ? (
                    <Link to="/emergency-scaffolding" className="inline-flex items-center gap-1 text-primary text-sm font-semibold hover:underline mt-1">Learn more <ArrowRight className="w-3.5 h-3.5" /></Link>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="py-16 md:py-20 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl md:text-4xl font-extrabold text-foreground mb-12"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_hire.processHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {scaffolding_hire.processSteps.map((step, idx) => (
                <div key={step.id} className="relative flex flex-col gap-4">
                  {/* connector line — desktop only */}
                  {idx < scaffolding_hire.processSteps.length - 1 && (
                    <span
                      className="hidden lg:block absolute top-5 left-[calc(100%+0.75rem)] w-[calc(100%-1.5rem)] h-px"
                      style={{ background: 'hsl(var(--border))' }}
                      aria-hidden="true"
                    />
                  )}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-primary-foreground font-extrabold text-sm shrink-0"
                    style={{ background: 'hsl(var(--primary))', fontFamily: 'var(--font-heading)' }}
                  >
                    {step.step}
                  </div>
                  <div>
                    <h3
                      className="text-foreground font-bold text-sm mb-1"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {step.heading}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing Factors ── */}
        <section className="py-16 md:py-20 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {scaffolding_hire.pricingHeading}
            </h2>
            <ul className="space-y-2 mb-6">
              {scaffolding_hire.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Free Quote</a>
          </div>
        </section>

        {/* ── Why Choose Us ── */}
        <section className="py-16 md:py-20 bg-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl md:text-4xl font-extrabold text-primary-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_hire.whyHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {scaffolding_hire.whyItems.map((item) => (
                <div key={item.id} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary-foreground shrink-0" />
                    <h3
                      className="text-primary-foreground font-bold text-base"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {item.heading}
                    </h3>
                  </div>
                  <p className="text-primary-foreground/80 text-sm leading-relaxed pl-7">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Areas ── */}
        <section className="py-16 md:py-20 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <h2
                className="text-3xl md:text-4xl font-extrabold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_hire.areasHeading}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed">
                {scaffolding_hire.areasBody}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {scaffolding_hire.areaLinks.map((area) => (
                <a
                  key={area.id}
                  href={area.url}
                  className="inline-flex items-center gap-1.5 bg-background border border-border text-foreground text-sm font-medium px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                >
                  {area.name}
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="py-16 md:py-20 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl md:text-4xl font-extrabold text-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_hire.faqHeading}
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {scaffolding_hire.faqs.map((faq, idx) => (
                <AccordionItem
                  key={faq.id}
                  value={`faq-${idx}`}
                  className="border border-border rounded bg-card px-6 data-[state=open]:border-primary/40"
                >
                  <AccordionTrigger className="text-left text-foreground font-semibold text-base py-5 hover:text-primary hover:no-underline [&>svg]:text-primary">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* ── Areas We Cover ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Areas We Cover</h2>
            <p className="text-muted-foreground text-sm mb-6">We provide scaffolding hire across Kent and South East London, including <Link to="/scaffolding-in-orpington" className="text-primary hover:underline">Orpington</Link>, <Link to="/scaffolding-in-chislehurst" className="text-primary hover:underline">Chislehurst</Link> and <Link to="/scaffolding-in-swanley" className="text-primary hover:underline">Swanley</Link>. Select your area for local information:</p>
            <ul className="flex flex-wrap gap-3">{[
              { label: 'Kent', href: '/scaffolding-kent' },
              { label: 'Dartford', href: '/scaffolding-dartford' },
              { label: 'Gravesend', href: '/scaffolding-in-gravesend' },
              { label: 'Swanley', href: '/scaffolding-in-swanley' },
              { label: 'Sevenoaks', href: '/scaffolding-in-sevenoaks' },
              { label: 'Maidstone', href: '/scaffolding-in-maidstone' },
              { label: 'Medway', href: '/scaffolding-in-medway' },
              { label: 'Bromley', href: '/scaffolding-in-bromley' },
              { label: 'Bexley', href: '/scaffolding-in-bexley' },
              { label: 'Sidcup', href: '/scaffolding-in-sidcup' },
              { label: 'Orpington', href: '/scaffolding-in-orpington' },
              { label: 'Welling', href: '/scaffolding-in-welling' },
              { label: 'Crayford', href: '/scaffolding-in-crayford' },
              { label: 'Erith', href: '/scaffolding-in-erith' },
              { label: 'Chislehurst', href: '/scaffolding-in-chislehurst' },
              { label: 'South East London', href: '/scaffolding-south-east-london' },
            ].map((area) => (
              <li key={area.href}>
                <Link to={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</Link>
              </li>
            ))}</ul>
          </div>
        </section>

        {/* ── Contact / CTA ── */}
        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">
                  Free, No-Obligation Quote
                </span>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_hire.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  {scaffolding_hire.ctaBody}
                </p>
                <div className="space-y-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">
                        07956 491594
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <svg className="w-4 h-4 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">WhatsApp</p>
                      <a
                        href="https://wa.me/4407956491594"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-foreground font-semibold hover:text-primary transition-colors"
                      >
                        Message us on WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
                {/* Internal links to key service pages */}
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Related services</p>
                  <div className="flex flex-wrap gap-2">
                    <Link to="/emergency-scaffolding" className="text-xs text-muted-foreground hover:text-primary border border-border hover:border-primary px-3 py-1.5 rounded transition-colors">Emergency Scaffolding</Link>
                    <Link to="/commercial-scaffolding" className="text-xs text-muted-foreground hover:text-primary border border-border hover:border-primary px-3 py-1.5 rounded transition-colors">Commercial Scaffolding</Link>
                    <Link to="/domestic-scaffolding" className="text-xs text-muted-foreground hover:text-primary border border-border hover:border-primary px-3 py-1.5 rounded transition-colors">Domestic Scaffolding</Link>
                    <Link to="/temporary-roof-systems" className="text-xs text-muted-foreground hover:text-primary border border-border hover:border-primary px-3 py-1.5 rounded transition-colors">Temporary Roof Systems</Link>
                    <Link to="/chimney-scaffolding" className="text-xs text-muted-foreground hover:text-primary border border-border hover:border-primary px-3 py-1.5 rounded transition-colors">Chimney Scaffolding</Link>
                  </div>
                </div>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
        <RelatedServices current="/scaffolding-hire" />
      </main>
    </>
  );
}
