import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { home } from 'virtual:content';
import { Link } from 'react-router';
import FAQSection from '@/components/allscaff/FAQSection';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import TestimonialsSection from '@/components/allscaff/TestimonialsSection';
import ConstructionlineCertificate from '@/components/allscaff/ConstructionlineCertificate';
import AccreditationCertificate from '@/components/allscaff/AccreditationCertificate';
import CustomerAdviser from '@/components/allscaff/CustomerAdviser';
import { Phone, ArrowRight, CheckCircle2, MapPin, Shield, Award, Clock } from 'lucide-react';
import ScaffoldingCostEstimator from '@/components/allscaff/ScaffoldingCostEstimator';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/`;
const title = 'Scaffolding Kent & South East London | All Scaffolding';
const description =
  'Constructionline Gold & SSIP accredited scaffolding contractor. Domestic, commercial & industrial scaffolding across Kent & South East London. Free quotes.';
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': `${siteUrl}/#organization`,
      name: 'All Scaffolding Services Kent Ltd',
      alternateName: 'All Scaffolding Services Kent',
      description:
        'All Scaffolding Services Kent Ltd is a professional, family-run scaffolding contractor providing fully compliant domestic, commercial, and industrial scaffolding solutions across Kent and South East London. With over 34 years of scaffolding industry experience, our fully insured (\u00a310m Public Liability) and CISRS-certified team operates strictly to TG20 and SG4 safety standards. Holding Constructionline Gold and Achilles SSIP accreditations, we specialise in access scaffolds, temporary roof systems, chimney scaffolding, edge protection, and bespoke design. Based near Swanley, we offer rapid mobilisation and free site surveys across Dartford, Bexleyheath, Sidcup, Chislehurst, Crayford, and surrounding areas.',
      url: siteUrl,
      telephone: '+441322222888',
      email: 'enquiries@allscaff.uk',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'The Coach House, Lower Road, Hextable',
        addressLocality: 'Swanley',
        addressRegion: 'Kent',
        postalCode: 'BR8 7RZ',
        addressCountry: 'GB',
      },
      areaServed: [
        'Erith', 'Stone', 'Bexley', 'Sidcup', 'Bromley', 'Chatham',
        'Swanley', 'Welling', 'Dartford', 'Gravesend', 'Rochester', 'Gillingham',
        'Bexleyheath', 'Chislehurst', 'Hextable', 'Crayford',
        'Sevenoaks', 'Maidstone', 'Blackheath', 'South East London',
      ],
      image: ogImage,
      identifier: [
        {
          '@type': 'PropertyValue',
          name: 'Constructionline Registration Number',
          value: '1394354',
        },
      ],
      hasCredential: [
        {
          '@type': 'EducationalOccupationalCredential',
          name: 'Constructionline Gold',
          credentialCategory: 'Accreditation',
          recognizedBy: { '@type': 'Organization', name: 'Constructionline' },
        },
        {
          '@type': 'EducationalOccupationalCredential',
          name: 'Achilles SSIP',
          credentialCategory: 'Health and Safety Pre-Qualification',
          recognizedBy: { '@type': 'Organization', name: 'Achilles Information Limited' },
        },
      ],
      knowsAbout: [
        'Scaffolding', 'Domestic scaffolding', 'Commercial scaffolding', 'Industrial scaffolding',
        'Temporary roof systems', 'Chimney scaffolding', 'Edge protection',
        'Loft conversion scaffolding', 'TG20:21 scaffolding design', 'CDM 2015 regulations', 'CISRS scaffolding certification',
      ],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.8',
        reviewCount: '20',
        bestRating: '5',
        worstRating: '1',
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
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'All Scaffolding Services Kent Ltd',
      publisher: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-09-08',
      dateModified: '2026-11-25',
    },
    {
      '@type': 'ImageObject',
      '@id': `${siteUrl}/#hero-image`,
      url: 'https://img1.wsimg.com/isteam/getty/2269115684',
      contentUrl: 'https://img1.wsimg.com/isteam/getty/2269115684',
      name: 'All Scaffolding Services Kent — scaffolding on a brick building facade',
      description: 'Scaffolding erected on a residential brick building facade by All Scaffolding Services Kent Ltd.',
      representativeOfPage: true,
    },
    {
      '@type': 'ImageObject',
      '@id': `${siteUrl}/#fleet-team-image`,
      url: `${siteUrl}/airo-assets/images/pages/home/fleet-team`,
      contentUrl: `${siteUrl}/airo-assets/images/pages/home/fleet-team`,
      name: 'All Scaffolding Services Kent — team and fleet',
      description: 'The All Scaffolding Services Kent Ltd team and vehicle fleet on a historic building renovation project.',
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faqpage`,
      mainEntity: (home.homepageFaqs ?? []).map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <link rel="apple-touch-icon" href="/assets/other/e0a777bd133b6ad055c1501d14450b9a.svg" sizes="180x180" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>

        {/* ── HERO — full-bleed photo with bold overlay ── */}
        <section className="relative overflow-hidden bg-background" style={{ minHeight: '85vh' }}>
          {/* Background photo */}
          <div className="absolute inset-0 pointer-events-none">
            <img
              src="https://img1.wsimg.com/isteam/getty/2269115684"
              alt="Commercial sheeted tube and fitting scaffolding on a historic building facade in London and Kent"
              className="w-full h-full object-cover"
              width={1600}
              height={900}
              loading="eager"
              fetchPriority="high"
            />
            {/* Dark gradient overlay — left-heavy so text is readable */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(105deg, hsl(var(--background) / 0.92) 0%, hsl(var(--background) / 0.75) 55%, hsl(var(--background) / 0.25) 100%)',
              }}
            />
          </div>

          {/* Content */}
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-32 lg:py-40">
            <div className="max-w-2xl">

              {/* Yellow eyebrow */}
              <div className="flex items-center gap-3 mb-6">
                <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
                <span className="text-primary text-xs font-bold uppercase tracking-[0.3em]">
                  {home.hero.eyebrow}
                </span>
              </div>

              {/* H1 */}
              <h1
                className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-foreground leading-[1.0] tracking-tight mb-6"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {home.hero.headline}
              </h1>

              <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-xl">
                {home.hero.subheadline}
              </p>

              {/* Credential pills */}
              <div className="flex flex-wrap gap-2 mb-10">
                {['Constructionline Gold', 'Achilles SSIP', '£10m Insured', 'CISRS Certified'].map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold border border-primary/40 text-foreground px-3 py-1.5 rounded-full bg-primary/10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                    {badge}
                  </span>
                ))}
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-8 py-4 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {home.hero.cta_primary}
                </a>
                <a
                  href={home.hero.cta_secondary_href}
                  className="inline-flex items-center justify-center gap-2 border-2 border-foreground/30 text-foreground font-semibold px-8 py-4 rounded text-sm hover:border-primary hover:text-primary transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  {home.hero.cta_secondary}
                </a>
              </div>
            </div>
          </div>

          {/* Yellow bottom accent bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary" />
        </section>

        {/* ── TRUST BAR ── */}
        <section className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
              {home.trust_bar.map((item) => (
                <div key={item.id} className="flex items-center justify-center gap-3 py-5 px-6">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                  <span className="text-foreground text-sm font-semibold text-center">{item.stat}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ASK A SCAFFOLDER — dev only ── */}
        {/* HIDDEN FROM PUBLIC WEBSITE — development continues in Airo preview only.
            Ask It is fully preserved. To restore public access, change `false` back
            to `import.meta.env.DEV` and republish.
            INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026 */}
        {import.meta.env.DEV && <CustomerAdviser />}

        {/* ── ABOUT ── */}
        <section className="py-24 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

              {/* Left — pull quote */}
              <div>
                <div className="flex items-center gap-3 mb-8">
                  <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
                  <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">About Us</span>
                </div>
                <p
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-8"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {home.about.pull_quote}
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                  >
                    Get a Free Quote
                  </a>
                  <a
                    href="tel:+441322222888"
                    className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-6 py-3 rounded text-sm hover:border-primary hover:text-primary transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    Call 01322 222 888
                  </a>
                </div>
              </div>

              {/* Right — body + bento cards */}
              <div>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  {home.about.body}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {home.bento_cards.map((card) => (
                    <div
                      key={card.id}
                      className="bg-card border border-border rounded-lg p-5"
                      style={{ borderTop: '3px solid hsl(var(--primary))' }}
                    >
                      <h3
                        className="text-foreground font-bold text-lg mb-2"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {card.title}
                      </h3>
                      <p className="text-muted-foreground text-xs leading-relaxed">{card.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── COST ESTIMATOR ── */}
        <ScaffoldingCostEstimator />

        {/* ── PRICE GUIDE LINK ── */}
        <div className="bg-card border-b border-border py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
            <Link
              to="/scaffolding-prices-kent"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-8 py-4 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
            >
              View Full 2026 Price Guide &amp; Permit Rules <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* ── PROJECT CENTRE CTA ── */}
        <section className="py-12 bg-background border-b border-border" aria-label="Commercial tenders">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-1">Commercial Clients &amp; Main Contractors</p>
              <p className="text-foreground font-semibold text-base">Submit a tender, request RAMS or manage an ongoing project.</p>
            </div>
            <Link
              to="/project-centre"
              className="inline-flex items-center gap-2 border-2 border-primary text-primary font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors shrink-0"
            >
              Open Project Centre <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ── SERVICES ── */}
        <section className="py-24 bg-card border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
                  <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">What We Do</span>
                </div>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-foreground"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Our Scaffolding Services
                </h2>
              </div>
              <Link
                to="/core-services"
                className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:opacity-80 transition-colors"
              >
                View all services <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Core 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              {home.coreServices.map((svc) => (
                <Link
                  key={svc.href}
                  to={svc.href}
                  className={`group rounded-lg p-7 border transition-all hover:border-primary ${
                    svc.highlight ? 'bg-primary border-primary' : 'bg-background border-border hover:bg-card'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3
                      className={`font-bold text-2xl leading-tight transition-colors ${
                        svc.highlight ? 'text-primary-foreground' : 'text-foreground group-hover:text-primary'
                      }`}
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {svc.label}
                    </h3>
                    <ArrowRight
                      className={`w-5 h-5 shrink-0 mt-1 transition-transform group-hover:translate-x-1 ${
                        svc.highlight ? 'text-primary-foreground/70' : 'text-primary'
                      }`}
                    />
                  </div>
                  <p className={`text-sm leading-relaxed ${svc.highlight ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                    {svc.desc}
                  </p>
                </Link>
              ))}
            </div>

            {/* Secondary grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {home.secondaryServices.map((svc) => (
                <Link
                  key={svc.href}
                  to={svc.href}
                  className="group flex flex-col gap-2 bg-background border border-border rounded-lg px-4 py-4 hover:border-primary transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{svc.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{svc.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── TRADE & BUILDERS ── */}
        <section className="py-16 md:py-20 bg-primary" aria-label="Trade and builder accounts">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-primary-foreground/70 text-xs font-bold uppercase tracking-[0.3em] mb-4">Trade Accounts</p>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-primary-foreground leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Roofers, Builders &amp; Trade Accounts
                </h2>
                <p className="text-primary-foreground/80 text-base leading-relaxed mb-8">
                  We work directly with roofers, builders, bricklayers and main contractors across Kent and South East London. Our own team, our own lorries, and our own scaffolding — no subcontracting, no delays. Call our Hextable office direct and speak to Stewart or the team.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  {([
                    'Reliable scheduling — we turn up when we say',
                    'Competitive trade pricing for repeat contracts',
                    'Prompt erection and dismantling to your programme',
                    'TG20:21 compliant — handover certificates issued',
                    'Priority response for trade customers',
                    'Repeat-contract support and account management',
                  ] as string[]).map((point) => (
                    <div key={point} className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-primary-foreground">
                        <svg className="w-3 h-3 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      <span className="text-primary-foreground/90 text-sm leading-relaxed">{point}</span>
                    </div>
                  ))}
                </div>
                <Link
                  to="/commercial-scaffolding"
                  className="inline-flex items-center gap-2 bg-primary-foreground text-primary font-bold px-8 py-4 rounded text-sm uppercase tracking-wider hover:opacity-90 transition-opacity"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Request Trade Rates <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {([
                  { label: 'Direct Office Contact', body: 'Call our Hextable yard direct — 01322 222 888. No call centres, no automated systems. Speak to Stewart or the team.' },
                  { label: 'Our Own Workforce', body: 'Every operative is directly employed by us, CISRS card-holding, and uniformed. No day-labour, no agency scaffolders.' },
                  { label: 'Our Own Vehicles', body: 'Company-branded lorries operating from our Hextable yard. We control our own scheduling and delivery.' },
                  { label: 'TG20:21 & CDM Compliant', body: 'Full handover documentation, weekly inspection records, and RAMS provided for every commercial project.' },
                ] as { label: string; body: string }[]).map((card) => (
                  <div key={card.label} className="bg-primary-foreground/10 border border-primary-foreground/20 rounded-lg p-5">
                    <h3
                      className="text-primary-foreground font-bold text-sm mb-2"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {card.label}
                    </h3>
                    <p className="text-primary-foreground/70 text-xs leading-relaxed">{card.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── ACCREDITATIONS ── */}
        <section className="py-24 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Accreditations &amp; Compliance</span>
            </div>
            <h2
              className="text-4xl md:text-5xl font-extrabold text-foreground mb-12"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {home.credentials.headline}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              {[
                {
                  title: 'Constructionline Gold',
                  desc: 'The highest level of Constructionline accreditation — independently verified for health & safety, financial standing and quality management.',
                  icon: <Award className="w-6 h-6 text-primary" />,
                },
                {
                  title: 'Achilles SSIP',
                  desc: 'Independently assessed health and safety pre-qualification under CDM 2015.',
                  icon: (
                    <img
                      src="/airo-assets/images/accreditations/achilles-ssip-badge"
                      alt="Achilles SSIP badge"
                      className="w-8 h-auto object-contain"
                      width={32}
                      height={22}
                      loading="lazy"
                    />
                  ),
                },
                {
                  title: '£10m Public Liability',
                  desc: 'Fully insured with £10 million Public Liability Insurance on every project — domestic, commercial and industrial.',
                  icon: <Shield className="w-6 h-6 text-primary" />,
                },
                {
                  title: 'CISRS Certified',
                  desc: 'All operatives hold current CISRS cards — the industry-standard certification for scaffolding operatives and supervisors in the UK.',
                  icon: <CheckCircle2 className="w-6 h-6 text-primary" />,
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-card border border-border rounded-lg p-6 flex flex-col gap-4"
                  style={{ borderTop: '3px solid hsl(var(--primary))' }}
                >
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 border border-primary/20">
                    {item.icon}
                  </div>
                  <h3
                    className="text-foreground font-bold text-base"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between flex-wrap gap-4 mb-8">
              <Link
                to="/about-us"
                className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:opacity-80 transition-colors"
              >
                View all accreditations &amp; certificates <ArrowRight className="w-4 h-4" />
              </Link>
              {/* Pre-qualification pack download */}
              <a
                href="/data/PreQualPack.pdf"
                download="All-Scaffolding-Services-Kent-PreQual-Pack.pdf"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-2.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                aria-label="Download Commercial Pre-Qualification Pack (PDF)"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Pre-Qualification Pack
              </a>
            </div>

            {/* Certificate cards */}
            <div className="border-t border-border pt-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <ConstructionlineCertificate />
                <AccreditationCertificate
                  filePath="/data/SSIP_DTS.pdf"
                  label="Achilles SSIP Accreditation Certificate — All Scaffolding Services Kent Ltd"
                  downloadName="Achilles-SSIP-Certificate-All-Scaffolding-Services-Kent"
                  title="Achilles SSIP"
                  meta="Independently assessed health and safety pre-qualification"
                />
              </div>
              <details className="group">
                <summary className="cursor-pointer text-xs text-muted-foreground hover:text-primary transition-colors select-none list-none flex items-center gap-1.5 mb-3">
                  <svg className="w-3.5 h-3.5 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Additional certificates (Silver, Bronze, Sustainability)
                </summary>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <AccreditationCertificate
                    filePath="/data/Silver.pdf"
                    label="Constructionline Silver Member Certificate — All Scaffolding Services Kent Ltd"
                    downloadName="Constructionline-Silver-Certificate-All-Scaffolding-Services-Kent"
                    title="Constructionline Silver"
                    meta="Supply chain pre-qualification — Silver tier"
                  />
                  <AccreditationCertificate
                    filePath="/data/Bronze.pdf"
                    label="Constructionline Bronze Member Certificate — All Scaffolding Services Kent Ltd"
                    downloadName="Constructionline-Bronze-Certificate-All-Scaffolding-Services-Kent"
                    title="Constructionline Bronze"
                    meta="Supply chain pre-qualification — Bronze tier"
                  />
                  <AccreditationCertificate
                    filePath="/data/Sustainability.pdf"
                    label="Constructionline Sustainability Certificate — All Scaffolding Services Kent Ltd"
                    downloadName="Constructionline-Sustainability-Certificate-All-Scaffolding-Services-Kent"
                    title="Constructionline Sustainability"
                    meta="Environmental and sustainability pre-qualification"
                  />
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* ── PROJECT PORTFOLIO ── */}
        <section className="bg-card border-y border-border overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Project Portfolio</span>
            </div>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
              <h2
                className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Recent Projects Across Kent &amp; South East London
              </h2>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 border-2 border-primary text-primary font-bold px-5 py-2.5 rounded text-sm uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors shrink-0"
              >
                Get a Quote for a Similar Project <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">

              {/* Project 1 — Bromley */}
              <div className="bg-background border border-border rounded-lg p-6 flex flex-col" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                <p className="text-primary text-xs font-bold uppercase tracking-wider mb-2">Bromley, BR1</p>
                <h3 className="text-foreground font-bold text-lg mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
                  Temporary Roof &amp; Conservatory Bridge
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">
                  Independent perimeter scaffold with heavy-duty aluminium lattice beams spanning safely over a fragile glass conservatory roof — zero weight on the glass. Full Monarflex weatherproof temporary roof for complete re-roofing. Erected in 3 days, zero weather downtime over a 6-week build. TG20:21 handover certificate issued.
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['Temporary Roof', 'Conservatory Bridge', 'TG20:21'] as string[]).map((tag) => (
                    <span key={tag} className="text-xs font-semibold border border-primary/30 text-primary px-2 py-1 rounded-full bg-primary/10">{tag}</span>
                  ))}
                </div>
              </div>

              {/* Project 2 — Dartford */}
              <div className="bg-background border border-border rounded-lg p-6 flex flex-col" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                <p className="text-primary text-xs font-bold uppercase tracking-wider mb-2">Dartford, DA1</p>
                <h3 className="text-foreground font-bold text-lg mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
                  Commercial Pavement Gantry &amp; Facade Refurbishment
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">
                  Licensed public footway gantry with overhead protection fan, safety lighting, and debris netting for structural facade repairs on a busy high street. Full Kent County Council highway permit arranged, TG20:21 handover certificate, and weekly statutory inspections. Pedestrian walkway maintained throughout.
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['Commercial', 'Highway Permit', 'Pavement Gantry'] as string[]).map((tag) => (
                    <span key={tag} className="text-xs font-semibold border border-primary/30 text-primary px-2 py-1 rounded-full bg-primary/10">{tag}</span>
                  ))}
                </div>
              </div>

              {/* Project 3 — Swanley */}
              <div className="bg-background border border-border rounded-lg p-6 flex flex-col" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                <p className="text-primary text-xs font-bold uppercase tracking-wider mb-2">Swanley, BR8</p>
                <h3 className="text-foreground font-bold text-lg mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
                  Rear Extension, Chimney Access &amp; Temporary Roof
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">
                  Lattice beam bridge access over a glass conservatory roof plus full chimney stack working platform for repointing and leadwork. Full-span weatherproof temporary tin roof installed so the loft conversion could proceed through winter rain without water damage. Erected next-day with zero disruption to the homeowner.
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['Domestic', 'Chimney', 'Temporary Roof', 'Loft Conversion'] as string[]).map((tag) => (
                    <span key={tag} className="text-xs font-semibold border border-primary/30 text-primary px-2 py-1 rounded-full bg-primary/10">{tag}</span>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── TEAM / EQUIPMENT / WORK SHOWCASE ── */}
        <section className="py-16 md:py-20 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Our Business</span>
            </div>
            <h2
              className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Our Team. Our Equipment. Our Work.
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-10 max-w-3xl">
              All Scaffolding Services Kent Ltd operates from our own yard at The Coach House, Lower Road, Hextable. We own our scaffolding materials and equipment, run our own company-branded vehicles, and employ our own CISRS-qualified team directly. No subcontracting. No agency labour. No surprises.
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Photo */}
              <div className="rounded-lg overflow-hidden border border-border">
                <img
                  src="/airo-assets/images/pages/home/fleet-team"
                  alt="All Scaffolding Services Kent Ltd team and branded vehicles on a scaffolding project"
                  className="w-full h-auto object-cover"
                  width={800}
                  height={533}
                  loading="lazy"
                />
              </div>
              {/* Capability grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {([
                  {
                    label: 'Hextable Scaffolding Yard',
                    body: 'Our base at The Coach House, Lower Road, Hextable, BR8 7RZ. All materials, equipment and vehicles are stored and maintained here.',
                  },
                  {
                    label: 'Company-Branded Vehicles',
                    body: 'Our own lorries and vans — not hired transport. We control our own scheduling and can respond quickly across Kent and South East London.',
                  },
                  {
                    label: 'Directly Employed Team',
                    body: 'Every operative is directly employed by us. 100% CISRS card-holding, uniformed, and working under our own supervision on every project.',
                  },
                  {
                    label: 'Domestic Projects',
                    body: 'Chimney scaffolds, roof access, loft conversions, extensions and conservatory bridges — all sizes of residential project.',
                  },
                  {
                    label: 'Commercial Projects',
                    body: 'Pavement gantries, facade refurbishments, multi-storey access, industrial scaffolding and public-sector contracts.',
                  },
                  {
                    label: 'Temporary Roof Systems',
                    body: 'Full-span Monarflex weatherproof roofs for re-roofing, structural repairs and construction projects in all weather.',
                  },
                ] as { label: string; body: string }[]).map((item) => (
                  <div key={item.label} className="bg-card border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3
                      className="text-sm font-bold text-foreground mb-2"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {item.label}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── COVERAGE ── */}
        <section className="py-24 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

              {/* Left */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
                  <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Coverage</span>
                </div>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {home.coverage.headline}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-4">
                  {home.coverage.body}
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  For a full list of our service areas, see our{' '}
                  <Link to="/scaffolding-kent" className="text-primary underline hover:opacity-80 transition-opacity">
                    {home.coverage.kentLinkText}
                  </Link>{' '}
                  page.
                </p>
                <Link
                  to="/scaffolding-areas"
                  className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:opacity-80 transition-colors"
                >
                  Find your area <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Right — coverage checklist */}
              <div className="bg-card border border-border rounded-lg p-8" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                <div className="flex items-center gap-2 mb-6">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h3
                    className="text-foreground font-bold text-lg"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Areas We Cover
                  </h3>
                </div>
                <ul className="space-y-3">
                  {home.coveragePoints.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-primary"
                      >
                        <svg className="w-3 h-3 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      <span className="text-foreground text-sm">{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-6 border-t border-border flex items-center gap-3">
                  <Clock className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-muted-foreground text-sm">Mon–Sun: 06:30–20:00</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── WHY CHOOSE US TRUST STRIP ── */}
        <section className="py-14 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Why Choose Us</span>
            </div>
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Why Homeowners &amp; Contractors Choose All Scaffolding
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {([
                {
                  label: 'Direct Family Firm — No Call Centres',
                  body: 'Founded by Stewart Smith with 34+ years of hands-on experience. You deal directly with our Hextable office and our own directly employed CISRS team.',
                },
                {
                  label: 'Fixed Written Quotes',
                  body: 'Clear, itemised pricing with zero hidden delivery fees or surprise extras.',
                },
                {
                  label: 'Prompt Strike Guarantee',
                  body: 'Once your builder or roofer signs off the work, we prioritise dismantling so you get your driveway and daylight back fast.',
                },
                {
                  label: 'Full Council Permit Management',
                  body: 'Need scaffolding on a public pavement or road? We handle the highway licence, safety lighting, and £10m insurance paperwork for you.',
                },
              ] as { label: string; body: string }[]).map((card) => (
                <div
                  key={card.label}
                  className="bg-background border border-border rounded-lg p-6"
                  style={{ borderTop: '3px solid hsl(var(--primary))' }}
                >
                  <CheckCircle2 className="w-6 h-6 text-primary mb-3" />
                  <h3
                    className="text-sm font-bold text-foreground mb-2"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {card.label}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section className="pt-14 pb-24 bg-card border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <TestimonialsSection />
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="pt-14 pb-24 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FAQSection />
          </div>
        </section>


        {/* ── FAMILY BUSINESS ── */}
        <section className="py-16 md:py-20 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">About Us</span>
            </div>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground leading-tight mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              A Real Local Family Business — Not a Call Centre
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-10 max-w-3xl">
              When you call All Scaffolding Services Kent Ltd, you speak directly to Stewart Smith and our Hextable office team—not a national call centre or lead-generation middleman.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
              {[
                {
                  label: '34+ Years on the Tools',
                  body: 'Founded by Stewart Smith, our family-run business has spent over three decades erecting safe, reliable scaffolding across Kent, South East London, and Medway.',
                },
                {
                  label: 'Our Own Lads, Our Own Lorries',
                  body: 'We never farm your job out to random day-labourers. Every structure is erected, inspected, and dismantled by our own uniformed, 100% CISRS-qualified team operating out of our yard at The Coach House, Lower Road, Hextable.',
                },
                {
                  label: 'Zero-Risk Guarantee',
                  body: 'Fixed written quotes with no hidden delivery fees, TG20:21 handover certificates, weekly safety inspections, £10m insurance cover, and a Prompt Strike Guarantee once your builder finishes.',
                },
              ].map((item) => (
                <div key={item.label} className="bg-card border border-border rounded-lg p-6" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                  <h3
                    className="text-base font-bold text-foreground mb-3"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {item.label}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* ── CONTACT ── */}
        <section id="contact" className="py-24 bg-card border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

              {/* Left — contact info */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
                  <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Get in Touch</span>
                </div>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {home.contact.headline}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-10">
                  {home.contact.subtext}
                </p>

                <div className="space-y-5">
                  <a
                    href="tel:+441322222888"
                    className="flex items-center gap-4 group"
                  >
                    <span className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-colors">
                      <Phone className="w-5 h-5 text-primary" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Phone</p>
                      <p className="text-foreground font-bold text-lg group-hover:text-primary transition-colors">01322 222 888</p>
                    </div>
                  </a>
                  <a
                    href="mailto:enquiries@allscaff.uk"
                    className="flex items-center gap-4 group"
                  >
                    <span className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-colors">
                      <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Email</p>
                      <p className="text-foreground font-bold group-hover:text-primary transition-colors">enquiries@allscaff.uk</p>
                    </div>
                  </a>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 border border-primary/20">
                      <MapPin className="w-5 h-5 text-primary" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Address</p>
                      <p className="text-foreground font-semibold">The Coach House, Lower Rd, Hextable, Swanley BR8 7RZ</p>
                    </div>
                  </div>
                </div>

                <WhatsAppCTA />
              </div>

              {/* Right — form */}
              <div className="bg-background border border-border rounded-lg p-8" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
