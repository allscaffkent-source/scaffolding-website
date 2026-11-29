import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_design_compliance } from 'virtual:content';
import { Phone, CheckCircle2, ChevronDown, HardHat, Shield, Star, ClipboardList, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-design-compliance`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const c = scaffolding_design_compliance;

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

export default function ScaffoldingDesignCompliancePage() {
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
        datePublished: '2026-09-27',
        dateModified: '2026-09-27',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
          { '@type': 'ListItem', position: 3, name: c.breadcrumb, item: pageUrl },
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
                <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{c.breadcrumb}</li>
              </ol>
            </nav>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">Technical Scaffolding Support — Kent & South East</span>
                <h1
                  className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {c.h1}
                </h1>
                <p className="text-muted-foreground text-lg leading-relaxed mb-3">{c.intro1}</p>
                <p className="text-muted-foreground text-base leading-relaxed mb-3">{c.intro2}</p>
                <p className="text-muted-foreground text-base leading-relaxed mb-3">{c.intro3}</p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{c.intro4}</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                  >
                    Request a Scaffolding Quote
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
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: HardHat, label: 'Over 34 years', sub: 'Scaffolding industry experience' },
                  { icon: Shield, label: 'Achilles Accreditation', sub: 'Constructionline Gold' },
                  { icon: ClipboardList, label: 'RAMS Preparation', sub: 'Project-specific documentation' },
                  { icon: Star, label: '£10m Public Liability', sub: 'Fully insured throughout' },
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

        {/* ── ENGINEERING & TECHNICAL DESIGN ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.engineeringHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-10 max-w-3xl">{c.engineeringIntro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {c.engineeringItems.map((item) => (
                <div key={item.id} className="bg-background border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── COMPLEX & SPECIALIST SCAFFOLDING ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {c.complexHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.complexBody1}</p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{c.complexBody2}</p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/commercial-scaffolding" className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:underline">
                    Commercial scaffolding <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link to="/industrial-scaffolding" className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:underline">
                    Industrial scaffolding <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link to="/temporary-roof-systems" className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:underline">
                    Temporary roof systems <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              <div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {c.complexItems.map((item) => (
                    <li key={item.id} className="flex items-center gap-2.5 bg-card border border-border rounded px-4 py-3">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-foreground text-sm font-medium">{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── RAMS & PRE-CONSTRUCTION ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {c.ramsHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.ramsBody1}</p>
                <p className="text-muted-foreground text-base leading-relaxed">{c.ramsBody2}</p>
              </div>
              <div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {c.ramsItems.map((item) => (
                    <li key={item.id} className="flex items-center gap-2.5 bg-background border border-border rounded px-4 py-3">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-foreground text-sm font-medium">{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── STANDARDS & TECHNICAL REQUIREMENTS ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.standardsHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.standardsBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.standardsBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{c.standardsBody3}</p>
          </div>
        </section>

        {/* ── STRUCTURAL CALCULATIONS ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.calcHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.calcBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{c.calcBody2}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{c.calcBody3}</p>
          </div>
        </section>

        {/* ── PROCESS ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.processHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
              {c.processSteps.map((step) => (
                <div key={step.id} className="bg-card border border-border rounded p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0"
                      style={{ background: 'hsl(var(--primary))' }}
                    >
                      {step.num}
                    </span>
                    <h3 className="text-sm font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>{step.step}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── WHO WE WORK WITH ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {c.whoWeWorkWithHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">{c.whoWeWorkWithBody}</p>
              </div>
              <div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {c.whoItems.map((item) => (
                    <li key={item.id} className="flex items-center gap-2.5 bg-background border border-border rounded px-4 py-3">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-foreground text-sm font-medium">{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── EARLY INVOLVEMENT ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.earlyInvolvementHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-10 max-w-3xl">{c.earlyInvolvementBody}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {c.earlyItems.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded p-5">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CREDENTIALS ── */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.credentialsHeading}
            </h2>
            <p className="text-primary-foreground/90 text-base leading-relaxed mb-4">{c.credentialsBody1}</p>
            <p className="text-primary-foreground/90 text-base leading-relaxed">{c.credentialsBody2}</p>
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

        {/* ── RELATED SERVICES ── */}
        <RelatedServices current="/scaffolding-design-compliance" />

        {/* Areas We Serve */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {c.areasHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{c.areasBody}</p>
            <ul className="flex flex-wrap gap-3">
              {c.areaLinks.map((area) => (
                <li key={area.id}>
                  <a href={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── CTA + CONTACT ── */}
        <section className="py-20 bg-background border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Free, no-obligation quote</span>
                <h2
                  className="text-3xl md:text-4xl font-extrabold text-foreground leading-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {c.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">{c.ctaBody1}</p>
                <p className="text-muted-foreground text-base leading-relaxed">{c.ctaBody2}</p>
                <p className="text-muted-foreground text-base leading-relaxed">{c.ctaBody3}</p>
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
                  <WhatsAppCTA message="Hello, I would like to discuss a scaffolding design or technical project with All Scaffolding Services Kent." />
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
