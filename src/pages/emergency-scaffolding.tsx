import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { service_pages, emergency_scaffolding } from 'virtual:content';
import { Phone, CheckCircle2, AlertTriangle, Shield, Users, Building2, Home, Wrench } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const siteUrl = 'https://allscaff.uk';
const page = service_pages.find((p) => p.slug === 'emergency-scaffolding')!;

export default function EmergencyScaffoldingPage() {
  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/${page.slug}`} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/${page.slug}`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.metaTitle} />
        <meta name="twitter:description" content={page.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${siteUrl}/${page.slug}#webpage`,
              name: page.metaTitle,
              url: `${siteUrl}/${page.slug}`,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-09-08',
              dateModified: '2026-09-23',

            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${siteUrl}/${page.slug}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
                { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: `${siteUrl}/${page.slug}` },
              ],
            },
            {
              '@type': 'FAQPage',
              '@id': `${siteUrl}/${page.slug}#faq`,
              mainEntity: emergency_scaffolding.faqs.map((f) => ({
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
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>

        {/* ── Hero ── */}
        <section className="bg-background border-b border-border py-16 md:py-20">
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
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.2em] mb-4 block">{page.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                {page.h1}
              </h1>
              <p className="text-muted-foreground text-lg mb-8 leading-relaxed">{page.tagline}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">
                  <Phone className="w-4 h-4" />
                  Call 07956 491594
                </a>
                <a href="#contact" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors">
                  Send an Enquiry
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── Intro ── */}
        <section className="py-14 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed">{page.intro}</p>
          </div>
        </section>

        {/* ── What is emergency scaffolding ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              What Is Emergency Scaffolding?
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.whatIsEmergencyScaffoldingBody }} />
          </div>
        </section>

        {/* ── Three columns: types / what it provides / who we work with ── */}
        {emergency_scaffolding.sections.map((sec, i) => (
          <section key={sec.id} className={`py-16 ${i % 2 === 0 ? 'bg-card' : 'bg-background'} border-b border-border`}>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                {sec.heading}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sec.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        {/* ── Storm damage ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-5">
              <AlertTriangle className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Storm Damage Scaffolding
              </h2>
            </div>
            <p className="text-muted-foreground text-base leading-relaxed">{emergency_scaffolding.stormDamageBody}</p>
          </div>
        </section>

        {/* ── Fire damage ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              Fire Damage Scaffolding
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">{emergency_scaffolding.fireDamageBody}</p>
          </div>
        </section>

        {/* ── Structural damage ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              Structural Damage and Unsafe Buildings
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">{emergency_scaffolding.structuralDamageBody}</p>
          </div>
        </section>

        {/* ── Chimney and masonry ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              Unsafe Chimneys and Loose Masonry
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.chimneyAndMasonryBody }} />
          </div>
        </section>

        {/* ── Temporary roof ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              Temporary Roof Protection
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.temporaryRoofBody }} />
          </div>
        </section>

        {/* ── Public protection ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-5">
              <Shield className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Public Protection
              </h2>
            </div>
            <p className="text-muted-foreground text-base leading-relaxed">{emergency_scaffolding.publicProtectionBody}</p>
          </div>
        </section>

        {/* ── Mid-page CTA ── */}
        <section className="py-12 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-primary-foreground font-extrabold text-xl md:text-2xl" style={{ fontFamily: 'var(--font-heading)' }}>
                Need emergency scaffolding now?
              </p>
              <p className="text-primary-foreground/80 text-sm mt-1">Call us to discuss your situation and we will advise on the best course of action.</p>
            </div>
            <a href="tel:07956491594" className="inline-flex items-center gap-2 bg-background text-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-card transition-colors shrink-0">
              <Phone className="w-4 h-4" />
              07956 491594
            </a>
          </div>
        </section>

        {/* ── Domestic customers ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-5">
              <Home className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Homeowners
              </h2>
            </div>
            <p className="text-muted-foreground text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.domesticCustomersBody }} />
          </div>
        </section>

        {/* ── Landlords / property managers ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-5">
              <Users className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Landlords, Property Managers and Housing Associations
              </h2>
            </div>
            <p className="text-muted-foreground text-base leading-relaxed">{emergency_scaffolding.landlordsPropertyManagersBody}</p>
          </div>
        </section>

        {/* ── Commercial clients ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-5">
              <Building2 className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Commercial Property Owners and Facilities Managers
              </h2>
            </div>
            <p className="text-muted-foreground text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.commercialClientsBody }} />
          </div>
        </section>

        {/* ── Insurance and loss adjusters ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              Insurance Companies, Loss Adjusters and Insurance Repair Contractors
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">{emergency_scaffolding.insuranceBody}</p>
          </div>
        </section>

        {/* ── Contractors ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-5">
              <Wrench className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Roofing Contractors, Builders and Specialist Repair Contractors
              </h2>
            </div>
            <p className="text-muted-foreground text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.contractorsBody }} />
          </div>
        </section>

        {/* ── Why choose us ── */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              Why Choose All Scaffolding Services Kent Ltd?
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {emergency_scaffolding.whyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Coverage: Kent ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              Emergency Scaffolding Across Kent
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.kentCoverageBody }} />
            <ul className="flex flex-wrap gap-3">
              {emergency_scaffolding.areaLinks.filter(a => a.id !== 'al15').map((area) => (
                <li key={area.id}>
                  <a href={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {area.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Coverage: SE London ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              Emergency Scaffolding in South East London
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8" dangerouslySetInnerHTML={{ __html: emergency_scaffolding.seLondonCoverageBody }} />
            <ul className="flex flex-wrap gap-3">
              {emergency_scaffolding.areaLinks.filter(a => ['al7','al8','al9','al10','al11','al12','al13','al14','al15'].includes(a.id)).map((area) => (
                <li key={area.id}>
                  <a href={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {area.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Pricing factors ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>What Affects the Cost of Emergency Scaffolding?</h2>
            <p className="text-muted-foreground text-sm mb-6">Emergency scaffolding is priced on the specific situation. The factors below are the main variables that affect the cost — call us on 07956 491594 to discuss your situation and we will advise on the most appropriate approach.</p>
            <ul className="space-y-2">
              {emergency_scaffolding.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── FAQs ── */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {emergency_scaffolding.faqs.map((faq, i) => (
                <AccordionItem key={faq.id} value={`faq-${i}`} className="border border-border rounded bg-card px-6 data-[state=open]:border-primary/40">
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

        {/* ── Related services ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {emergency_scaffolding.relatedServicesHeading}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {emergency_scaffolding.relatedServices.map((svc) => (
                <li key={svc.id}>
                  <a href={svc.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">
                    {svc.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Contact ── */}
        <section className="py-20 bg-background border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.2em] block">Emergency Contact</span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                  {page.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  Call us on 07956 491594 to discuss your situation. For non-urgent enquiries, use the form below and we will get back to you.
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
                  <WhatsAppCTA message="Hello, I need emergency scaffolding assistance." />
                </div>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        <RelatedServices current="/emergency-scaffolding" />

      </main>
    </>
  );
}
