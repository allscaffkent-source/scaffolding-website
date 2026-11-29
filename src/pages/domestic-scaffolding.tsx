import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { service_pages, domestic_scaffolding } from 'virtual:content';
import { Phone, CheckCircle2, ChevronDown, HardHat, Shield, Star, Home, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';

const siteUrl = 'https://allscaff.uk';
const pageSlug = 'domestic-scaffolding';
const pageUrl = `${siteUrl}/${pageSlug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const page = service_pages.find((p) => p.slug === pageSlug)!;

function DomesticFAQs() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div className="border-t border-border">
      {domestic_scaffolding.faqs.map((faq, idx) => (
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

export default function DomesticScaffoldingPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: page.metaTitle,
        url: pageUrl,
        description: page.metaDesc,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        datePublished: '2026-09-08',
        dateModified: '2026-09-23',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
          { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: domestic_scaffolding.faqs.map((f) => ({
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
      {
        '@type': 'HowTo',
        '@id': `${pageUrl}#howto`,
        name: domestic_scaffolding.howItWorksHeading,
        description: domestic_scaffolding.howItWorksIntro,
        step: domestic_scaffolding.howItWorksSteps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.step,
          text: s.body,
        })),
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.metaTitle} />
        <meta name="twitter:description" content={page.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>

        {/* ── 1. HERO ── */}
        <section className="bg-background border-b border-border py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{page.breadcrumb}</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{page.eyebrow}</span>
                <h1
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {page.h1}
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed mb-8">{page.tagline}</p>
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
                  { icon: Home, label: 'Based in Hextable', sub: 'Covering all of Kent & SE London' },
                  { icon: Shield, label: 'SSIP Accredited', sub: 'Independently assessed' },
                  { icon: Star, label: 'Constructionline Gold', sub: 'Over 34 years of experience' },
                  { icon: HardHat, label: '£10m Public Liability', sub: 'CISRS card holders' },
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

        {/* ── 2. INTRO ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.introHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.introBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">Based in Hextable, we cover <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>, Gravesend, Maidstone, Medway, <Link to="/scaffolding-in-bromley" className="text-primary hover:underline">Bromley</Link>, <Link to="/scaffolding-in-bexley" className="text-primary hover:underline">Bexley</Link>, <Link to="/scaffolding-in-welling" className="text-primary hover:underline">Welling</Link>, <Link to="/scaffolding-in-sidcup" className="text-primary hover:underline">Sidcup</Link>, <Link to="/scaffolding-in-orpington" className="text-primary hover:underline">Orpington</Link>, <Link to="/scaffolding-in-chislehurst" className="text-primary hover:underline">Chislehurst</Link> and the surrounding areas. We work directly with homeowners as well as roofing contractors, builders and tradespeople who need a reliable scaffolding partner for residential projects.</p>
            <p className="text-muted-foreground text-base leading-relaxed">{domestic_scaffolding.introBody3}</p>
          </div>
        </section>

        {/* ── 3. ROOF SCAFFOLDING ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.roofingHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.roofingBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.roofingBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{domestic_scaffolding.roofingBody3}</p>
            <Link
              to="/scaffolding-for-roofers"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
            >
              Scaffolding for roofers — how we work with roofing contractors <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── 4. LOFT CONVERSIONS & EXTENSIONS ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.loftHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.loftBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.loftBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{domestic_scaffolding.loftBody3}</p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/scaffolding-for-loft-conversions"
                className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
              >
                Scaffolding for loft conversions <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/scaffold-for-bricklayers"
                className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
              >
                Scaffold for bricklayers <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/scaffolding-design-compliance"
                className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
              >
                Technical scaffolding support <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── 5. CHIMNEY SCAFFOLDING ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.chimneyHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.chimneyBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.chimneyBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{domestic_scaffolding.chimneyBody3}</p>
            <Link
              to="/chimney-scaffolding"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
            >
              Chimney scaffolding — full service details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── 6. RENDERING & EXTERNAL WALL WORK ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.renderingHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.renderingBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{domestic_scaffolding.renderingBody2}</p>
            <Link
              to="/rendering-scaffolding"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
            >
              Scaffolding for rendering — full service details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── 7. SCAFFOLD HIRE ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.hireHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.hireBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{domestic_scaffolding.hireBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{domestic_scaffolding.hireBody3}</p>
            <Link
              to="/scaffolding-hire"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
            >
              Scaffolding hire — rates and availability <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── 8. PROPERTY TYPES ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.propertyTypesHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{domestic_scaffolding.propertyTypesBody1}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {domestic_scaffolding.propertyTypes.map((pt) => (
                <div key={pt.id} className="bg-background border border-border rounded p-5">
                  <h3
                    className="text-sm font-bold text-foreground mb-2"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {pt.heading}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{pt.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 9. HOW IT WORKS ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.howItWorksHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-10">{domestic_scaffolding.howItWorksIntro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {domestic_scaffolding.howItWorksSteps.map((step, idx) => (
                <div key={step.id} className="bg-card border border-border rounded p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0"
                      style={{ background: 'hsl(var(--primary))' }}
                    >
                      {idx + 1}
                    </span>
                    <h3
                      className="text-sm font-bold text-foreground"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {step.step}
                    </h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 10. CREDENTIALS ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.credentialsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{domestic_scaffolding.credentialsBody}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {domestic_scaffolding.credentials.map((cred) => (
                <div key={cred.id} className="bg-background border border-border rounded p-5 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h3
                      className="text-sm font-bold text-foreground mb-1"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {cred.heading}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{cred.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 11. WHY CHOOSE US ── */}
        <section className="py-16 bg-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.whyHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {domestic_scaffolding.whyItems.map((item) => (
                <div key={item.id} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span className="text-primary-foreground/90 text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing factors ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{domestic_scaffolding.pricingHeading}</h2>
            <p className="text-muted-foreground text-sm mb-6">Every domestic scaffold is priced individually. The factors below are the main variables that affect the cost — contact us with your property details for a free, no-obligation quote.</p>
            <ul className="space-y-2">
              {domestic_scaffolding.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Guide prices ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.guidePricesHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">
              {domestic_scaffolding.guidePricesIntro}
            </p>

            {/* Desktop table */}
            <div className="overflow-x-auto rounded-xl border border-border mb-6 hidden sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    <th className="text-left px-5 py-3 font-semibold text-foreground">Job type</th>
                    <th className="text-left px-5 py-3 font-semibold text-primary whitespace-nowrap">Price range (Ex. VAT)</th>
                    <th className="text-left px-5 py-3 font-semibold text-foreground">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {domestic_scaffolding.guidePricesItems.map((item, i) => (
                    <tr key={item.id} className={i % 2 === 0 ? 'bg-card' : 'bg-background'}>
                      <td className="px-5 py-3.5 font-medium text-foreground">{item.job}</td>
                      <td className="px-5 py-3.5 font-bold text-primary whitespace-nowrap">{item.range}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{item.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden space-y-3 mb-6">
              {domestic_scaffolding.guidePricesItems.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded-lg p-4">
                  <p className="font-semibold text-foreground text-sm mb-1">{item.job}</p>
                  <p className="text-primary font-bold text-base mb-1">{item.range}</p>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* What's included */}
            <div className="bg-muted/40 border border-border rounded-lg p-5 flex items-start gap-3 mb-5">
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">What&apos;s included in every quote</p>
                <p className="text-sm text-muted-foreground">{domestic_scaffolding.guidePricesIncluded}</p>
              </div>
            </div>

            {/* CTA */}
            <p className="text-sm text-muted-foreground">{domestic_scaffolding.guidePricesCta}</p>
          </div>
        </section>

        {/* ── 12. FAQs ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.faqHeading}
            </h2>
            <DomesticFAQs />
          </div>
        </section>

        {/* ── 13. AREA LINKS ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.areaLinksHeading}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">{domestic_scaffolding.areaLinksIntro}</p>
            <ul className="flex flex-wrap gap-3">
              {domestic_scaffolding.areaLinks.map((area) => (
                <li key={area.id}>
                  <a
                    href={area.href}
                    className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    {area.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 14. SERVICE LINKS ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {domestic_scaffolding.serviceLinksHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {domestic_scaffolding.serviceLinks.map((svc) => (
                <li key={svc.id}>
                  <a
                    href={svc.href}
                    className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors"
                  >
                    {svc.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 15. CONTACT / CTA ── */}
        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Get in Touch</span>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {page.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  Contact our friendly team today for a free, no-obligation domestic scaffolding quote. We cover all of Kent and South East London.
                </p>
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
                  <WhatsAppCTA message="Hello, I would like to enquire about domestic scaffolding." />
                </div>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>


        {/* ── Helpful Guides & Resources ── */}
        <section className="py-10 bg-background border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Helpful guides & resources</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Link
                to="/guides/scaffolding-hire-cost-uk"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">UK Scaffolding Hire Costs</p>
                <p className="text-xs text-muted-foreground">What does scaffolding cost? Typical price ranges by project type.</p>
              </Link>
              <Link
                to="/guides/scaffolding-costs-and-permit-rules-kent"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Kent & SE London Costs & Permit Rules</p>
                <p className="text-xs text-muted-foreground">Local council permit requirements and cost guidance for Kent and South East London.</p>
              </Link>
              <Link
                to="/guides/scaffolding-over-neighbour-conservatory-driveway"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Neighbour's Conservatory & Driveway Access</p>
                <p className="text-xs text-muted-foreground">Rights, permissions and practical guidance for scaffolding over neighbouring property.</p>
              </Link>
            </div>
          </div>
        </section>

        <RelatedServices current="/domestic-scaffolding" />

      </main>
    </>
  );
}
