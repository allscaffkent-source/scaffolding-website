import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { service_pages, commercial_scaffolding } from 'virtual:content';
import { Phone, CheckCircle2, ChevronDown, HardHat, Shield, Star, Building2, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';

const siteUrl = 'https://allscaff.uk';
const pageSlug = 'commercial-scaffolding';
const pageUrl = `${siteUrl}/${pageSlug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const page = service_pages.find((p) => p.slug === pageSlug)!;

function CommercialFAQs() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div className="border-t border-border">
      {commercial_scaffolding.faqs.map((faq, idx) => (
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

export default function CommercialScaffoldingPage() {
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
        mainEntity: commercial_scaffolding.faqs.map((f) => ({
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
        name: commercial_scaffolding.howItWorksHeading,
        description: commercial_scaffolding.howItWorksIntro,
        step: commercial_scaffolding.howItWorksSteps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.step,
          text: s.body,
        })),
      },
      {
        '@type': 'ImageObject',
        '@id': `${pageUrl}#multi-storey-image`,
        url: `${siteUrl}/airo-assets/images/pages/commercial-scaffolding/multi-storey-project`,
        contentUrl: `${siteUrl}/airo-assets/images/pages/commercial-scaffolding/multi-storey-project`,
        name: 'Commercial scaffolding on a multi-storey building — All Scaffolding Services Kent',
        description: 'Commercial scaffolding erected on a multi-storey historic building in London by All Scaffolding Services Kent Ltd, providing safe access for external works.',
        representativeOfPage: true,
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
                <li><a href="/" className="hover:text-primary transition-colors">Home</a></li>
                <li aria-hidden="true">/</li>
                <li><a href="/core-services" className="hover:text-primary transition-colors">Services</a></li>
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
                  { icon: Building2, label: 'Commercial Specialists', sub: 'Contractors, developers & councils' },
                  { icon: Shield, label: 'SSIP Accredited', sub: 'Constructionline Gold member' },
                  { icon: Star, label: 'Full RAMS Provided', sub: 'Project-specific, not templates' },
                  { icon: HardHat, label: '£10m Public Liability', sub: 'CISRS card-holding scaffolders' },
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
              {commercial_scaffolding.introHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.introBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.introBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">
              We work directly with main contractors, specialist subcontractors, property management companies and public-sector clients across the region — including{' '}
              <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>,{' '}
              <Link to="/scaffolding-in-medway" className="text-primary hover:underline">commercial scaffolding across Medway</Link>,{' '}
              <Link to="/scaffolding-in-maidstone" className="text-primary hover:underline">Maidstone</Link>,{' '}
              <Link to="/scaffolding-in-gravesend" className="text-primary hover:underline">Gravesend</Link>,{' '}
              <Link to="/scaffolding-in-sevenoaks" className="text-primary hover:underline">Sevenoaks</Link> and{' '}
              <Link to="/scaffolding-in-erith" className="text-primary hover:underline">Erith</Link>.{' '}
              Whether you need a straightforward access scaffold or a complex birdcage structure with loading bays and edge protection, our team will survey the site, produce a design and deliver a scaffold that meets your programme.
            </p>
          </div>
        </section>


        {/* ── PQQ / COMPLIANCE TABLE ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Commercial PQQ &amp; Compliance Summary
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">
              We work directly with principal contractors, local authorities, housing associations, schools, and commercial property managers across Kent, South East London, and Central London.
            </p>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    <th className="text-left px-5 py-3 font-semibold text-foreground w-1/3">Requirement</th>
                    <th className="text-left px-5 py-3 font-semibold text-foreground">Our Standard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground align-top">Accreditations</td>
                    <td className="px-5 py-4 text-muted-foreground">Constructionline Gold (Reg No. 1394354) &amp; Achilles SSIP Accredited (CDM 2015 Compliant)</td>
                  </tr>
                  <tr className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground align-top">Insurance Cover</td>
                    <td className="px-5 py-4 text-muted-foreground">£10,000,000 Public Liability &amp; £10,000,000 Employers’ Liability</td>
                  </tr>
                  <tr className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground align-top">Workforce Standards</td>
                    <td className="px-5 py-4 text-muted-foreground">100% CISRS-Carded Operatives &amp; Supervisors (DBS-checked teams available for schools &amp; care homes)</td>
                  </tr>
                  <tr className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground align-top">Technical &amp; Safety Pack</td>
                    <td className="px-5 py-4 text-muted-foreground">Site-specific RAMS, TG20:21 compliance sheets, bespoke structural scaffold designs, and NASC handover certificates</td>
                  </tr>
                  <tr className="hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-4 font-semibold text-foreground align-top">Commercial Pricing &amp; Terms</td>
                    <td className="px-5 py-4 text-muted-foreground">Competitive m² rates (typically £22–£33/m²), out-of-hours drops, and free same-day site surveys</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <a
                href="#contact"
                className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
              >
                Request PQQ Pack
              </a>
              <a
                href="tel:07956491594"
                className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call 07956 491594</span>
              </a>
            </div>
            <div className="mt-4">
              <a
                href="#commercial-quote"
                className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
              >
                Submit tender drawings / BOQ for pricing <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* ── PROJECT IMAGE ── */}
        <section className="bg-card border-b border-border py-xxl" aria-label="Commercial scaffolding project example">
          <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
            <figure className="m-0">
              <img
                src="/airo-assets/images/pages/commercial-scaffolding/multi-storey-project"
                alt="Commercial scaffolding on a multi-storey building project"
                width={1200}
                height={800}
                loading="lazy"
                fetchPriority="auto"
                className="w-full h-auto rounded-sm object-cover"
              />
              <figcaption className="mt-3 text-sm text-muted-foreground leading-relaxed">
                Commercial scaffolding for a multi-storey building project, providing safe access for external works.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ── PROJECT VIDEO ── */}
        <section className="bg-background border-b border-border py-xxl" aria-label="Real project: scaffolding alongside a public pavement">
          <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-2"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.pavementProjectHeading}
            </h2>
            <h3
              className="text-lg font-semibold text-muted-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.pavementProjectSubheading}
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{commercial_scaffolding.pavementProjectIntro}</p>

            <div className="mb-4 rounded-sm overflow-hidden bg-card border border-border">
              <video
                src="/airo-assets/videos/pages/commercial-scaffolding/pavement-project-video"
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-auto"
                aria-label="Scaffolding erected alongside a public pavement — completed project footage"
              />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-10">{commercial_scaffolding.pavementProjectVideoCaption}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {commercial_scaffolding.pavementProjectSections.map((sec) => (
                <div key={sec.id} className="bg-card border border-border rounded p-5">
                  <h4
                    className="text-sm font-bold text-foreground mb-3"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {sec.heading}
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>

            {/* CTA callout — retains original message, adds two actions */}
            <div className="rounded-lg border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div>
                <p className="text-foreground font-semibold text-sm mb-1">Pavement &amp; Highway Scaffolding</p>
                <p className="text-muted-foreground text-sm leading-relaxed">{commercial_scaffolding.pavementProjectCta}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <a
                  href="#commercial-quote"
                  className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-5 py-2.5 rounded text-xs uppercase tracking-wider hover:bg-primary/90 transition-colors whitespace-nowrap"
                >
                  Request a Pavement &amp; Highway Survey
                </a>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-5 py-2.5 rounded text-xs hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. SCAFFOLDING SYSTEMS ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.systemsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.systemsBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{commercial_scaffolding.systemsBody2}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {commercial_scaffolding.systems.map((sys) => (
                <div key={sys.id} className="bg-card border border-border rounded p-5">
                  <h3
                    className="text-sm font-bold text-foreground mb-2"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {sys.heading}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-3">{sys.body}</p>
                  {sys.heading === 'Edge Protection Systems' && (
                    <Link
                      to="/edge-protection"
                      className="inline-flex items-center gap-1.5 text-primary font-semibold text-xs hover:underline"
                    >
                      Edge protection — full service details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. SECTORS ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.sectorsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.sectorsBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{commercial_scaffolding.sectorsBody2}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
              {commercial_scaffolding.sectors.map((sec) => (
                <div key={sec.id} className="bg-background border border-border rounded p-5">
                  <h3
                    className="text-sm font-bold text-foreground mb-2"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {sec.heading}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>

            {/* Mid-page CTA banner */}
            <div className="rounded-lg bg-primary p-8">
              <p className="text-primary-foreground text-xs font-bold uppercase tracking-[0.25em] mb-3">Commercial &amp; Public-Sector Projects</p>
              <h3
                className="text-xl md:text-2xl font-extrabold text-primary-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Planning a Commercial or Public-Sector Project?
              </h3>
              <p className="text-primary-foreground/80 text-sm leading-relaxed mb-6 max-w-2xl">
                Whether you're planning a commercial development, refurbishment, school project, industrial installation or public-sector contract, contact our team to arrange a site survey or submit your tender drawings for pricing.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="#commercial-quote"
                  className="inline-flex items-center justify-center bg-primary-foreground text-primary font-bold px-6 py-3 rounded text-xs uppercase tracking-wider hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Request a Free Site Survey
                </a>
                <a
                  href="#commercial-quote"
                  className="inline-flex items-center justify-center border-2 border-primary-foreground text-primary-foreground font-bold px-6 py-3 rounded text-xs uppercase tracking-wider hover:bg-primary-foreground/10 transition-colors whitespace-nowrap"
                >
                  Upload Tender Drawings
                </a>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center justify-center gap-2 border-2 border-primary-foreground/60 text-primary-foreground font-semibold px-6 py-3 rounded text-xs hover:border-primary-foreground transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. COMPLIANCE & SAFETY ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {commercial_scaffolding.complianceHeading}
                </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.complianceBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.complianceBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{commercial_scaffolding.complianceBody3}</p>
            <Link
              to="/scaffolding-design-compliance"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
            >
              Scaffolding design &amp; pre-construction compliance <ArrowRight className="w-4 h-4" />
            </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {commercial_scaffolding.complianceItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-2 bg-card border border-border rounded p-4">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground text-sm font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. INDUSTRIAL & LARGE-SCALE ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.industrialHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.industrialBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{commercial_scaffolding.industrialBody2}</p>
            <a
              href="/industrial-scaffolding"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
            >
              Industrial scaffolding — full service details <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* ── 7. TEMPORARY ROOFING ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.tempRoofHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{commercial_scaffolding.tempRoofBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{commercial_scaffolding.tempRoofBody2}</p>
            <a
              href="/temporary-roof-systems"
              className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
            >
              Temporary roof systems — full service details <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* ── 7b. OCCUPIED & SENSITIVE SITES ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-5"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.occupiedSitesHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{commercial_scaffolding.occupiedSitesIntro1}</p>
            <p className="text-muted-foreground text-base leading-relaxed font-medium mb-8">{commercial_scaffolding.occupiedSitesIntro2}</p>

            <h3
              className="text-lg font-bold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.occupiedSitesSubheading1}
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{commercial_scaffolding.occupiedSitesBody1}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
              {commercial_scaffolding.occupiedSitesCards.map((card) => (
                <div key={card.id} className="bg-background border border-border rounded p-5">
                  <h4
                    className="text-sm font-bold text-foreground mb-2"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {card.heading}
                  </h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>

            <h3
              className="text-lg font-bold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.occupiedSitesSubheading2}
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{commercial_scaffolding.occupiedSitesClosing1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{commercial_scaffolding.occupiedSitesClosing2}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-10">{commercial_scaffolding.occupiedSitesClosing3}</p>

            {/* Walkaround CTA callout card */}
            <div className="rounded-lg border border-border bg-background p-6" style={{ borderLeft: '4px solid hsl(var(--primary))' }}>
              <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-3">Occupied &amp; Sensitive Sites</p>
              <h3
                className="text-lg md:text-xl font-extrabold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Book an Occupied / Sensitive Site Walkaround
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-5">
                We understand the additional planning required when scaffolding is installed around occupied buildings and sensitive environments. Our team can discuss access arrangements, pedestrian routes, fire exits, security, noise management and suitable working schedules before work begins.
              </p>
              <ul className="space-y-2 mb-6">
                {([
                  'CISRS-qualified scaffolding operatives',
                  'DBS-checked personnel where required',
                  'Out-of-hours and weekend working arrangements where agreed',
                  'Protection of pedestrian routes, emergency exits and site access',
                ] as string[]).map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#commercial-quote"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-xs uppercase tracking-wider hover:bg-primary/90 transition-colors"
              >
                Arrange a Site Walkaround <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* ── 8. HOW IT WORKS ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.howItWorksHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-10">{commercial_scaffolding.howItWorksIntro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {commercial_scaffolding.howItWorksSteps.map((step, idx) => (
                <div key={step.id} className="bg-background border border-border rounded p-5">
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

        {/* ── 9. CREDENTIALS ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.credentialsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{commercial_scaffolding.credentialsBody}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {commercial_scaffolding.credentials.map((cred) => (
                <div key={cred.id} className="bg-card border border-border rounded p-5 flex items-start gap-3">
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

        {/* ── 10. WHY CHOOSE US ── */}
        <section className="py-16 bg-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.whyHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {commercial_scaffolding.whyItems.map((item) => (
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
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{commercial_scaffolding.pricingHeading}</h2>
            <p className="text-muted-foreground text-sm mb-6">Commercial scaffolding is priced on a project-by-project basis following a site survey. The factors below are the main variables that affect the cost of a commercial contract.</p>
            <ul className="space-y-2">
              {commercial_scaffolding.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 11. FAQs ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {commercial_scaffolding.faqHeading}
            </h2>
            <CommercialFAQs />
          </div>
        </section>

        {/* ── 13. CONTACT / CTA ── */}
        <section className="py-20 bg-card border-t border-border" id="contact" aria-labelledby="commercial-quote-heading">
          {/* id="commercial-quote" anchor for tender drawings / BOQ / walkaround CTAs */}
          <span id="commercial-quote" className="sr-only" aria-hidden="true" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Get in Touch</span>
                <h2
                  id="commercial-quote-heading"
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {page.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  Contact our team for a free commercial scaffolding survey and quotation. We cover all of Kent and South East London.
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
                  <WhatsAppCTA message="Hello, I would like to enquire about commercial scaffolding." />
                </div>
              </div>
              <div>
                <ContactForm
                  nameLabelOverride="Your Name &amp; Company"
                  namePlaceholderOverride="Your name and company name"
                />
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
                to="/guides/tg20-21-cdm-scaffolding-compliance"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">TG20:21 & CDM 2015 Compliance</p>
                <p className="text-xs text-muted-foreground">Understanding TG20:21 design standards and CDM 2015 duties for scaffolding.</p>
              </Link>
              <Link
                to="/guides/tg20-21-compliance-handover-certificates-inspections"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">7-Day Inspections & Handover Certificates</p>
                <p className="text-xs text-muted-foreground">Statutory inspection intervals, handover certificates and documentation requirements.</p>
              </Link>
              <Link
                to="/guides/scaffolding-costs-and-permit-rules-kent"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Kent & SE London Costs & Permit Rules</p>
                <p className="text-xs text-muted-foreground">Local council permit requirements and cost guidance for Kent and South East London.</p>
              </Link>
            </div>
          </div>
        </section>

        <RelatedServices current="/commercial-scaffolding" />

      </main>
    </>
  );
}
