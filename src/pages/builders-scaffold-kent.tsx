import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { service_pages, builders_scaffold_kent } from 'virtual:content';
import { Phone, CheckCircle2 } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const siteUrl = 'https://allscaff.uk';
const page = service_pages.find((p) => p.slug === 'builders-scaffold-kent')!;

export default function BuildersScaffoldKentPage() {
  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/builders-scaffold-kent`} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/builders-scaffold-kent`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${siteUrl}/builders-scaffold-kent#webpage`,
              name: page.metaTitle,
              url: `${siteUrl}/builders-scaffold-kent`,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-09-08',
              dateModified: '2026-09-23',
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${siteUrl}/builders-scaffold-kent#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
                { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: `${siteUrl}/builders-scaffold-kent` },
              ],
            },
            {
              '@type': 'FAQPage',
              '@id': `${siteUrl}/builders-scaffold-kent#faqpage`,
              mainEntity: builders_scaffold_kent.faqs.map((faq) => ({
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
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>
        {/* Hero */}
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
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{page.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.h1}</h1>
              <p className="text-muted-foreground text-lg mb-8">{page.tagline}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Trade Enquiry</a>
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"><Phone className="w-4 h-4" />Call 07956 491594</a>
              </div>
            </div>
          </div>
        </section>

        {/* Intro */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{builders_scaffold_kent.introBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{builders_scaffold_kent.introBody2}</p>
          </div>
        </section>

        {/* Extensions */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>{builders_scaffold_kent.extensionsHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{builders_scaffold_kent.extensionsBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{builders_scaffold_kent.extensionsBody2}</p>
            <Link to="/scaffolding-for-loft-conversions" className="text-primary font-semibold text-sm hover:underline">Scaffolding for loft conversions — full details →</Link>
          </div>
        </section>

        {/* New builds */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>{builders_scaffold_kent.newBuildsHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{builders_scaffold_kent.newBuildsBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{builders_scaffold_kent.newBuildsBody2}</p>
            <Link to="/commercial-scaffolding" className="text-primary font-semibold text-sm hover:underline">Commercial scaffolding — full details →</Link>
          </div>
        </section>

        {/* Refurbishments */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>{builders_scaffold_kent.refurbishmentsHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{builders_scaffold_kent.refurbishmentsBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{builders_scaffold_kent.refurbishmentsBody2}</p>
            <Link to="/domestic-scaffolding" className="text-primary font-semibold text-sm hover:underline">Domestic scaffolding — full details →</Link>
          </div>
        </section>

        {/* Services list sections */}
        {builders_scaffold_kent.sections.map((sec, i) => (
          <section key={sec.id} className={`py-16 ${i % 2 === 0 ? 'bg-card' : 'bg-background'} border-b border-border`}>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>{sec.heading}</h2>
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

        {/* Trade accounts */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>{builders_scaffold_kent.tradeAccountHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-5">{builders_scaffold_kent.tradeAccountBody1}</p>
            <p className="text-muted-foreground text-base leading-relaxed">{builders_scaffold_kent.tradeAccountBody2}</p>
          </div>
        </section>

        {/* Why choose us */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Trusted by Builders Across Kent & South East London</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {builders_scaffold_kent.whyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{builders_scaffold_kent.pricingHeading}</h2>
            <p className="text-muted-foreground text-sm mb-6">There is no single fixed price for builders scaffolding — the cost depends on the project, the access and the programme. The factors below are the main variables that affect the cost.</p>
            <ul className="space-y-2 mb-6">
              {builders_scaffold_kent.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Trade Quote</a>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Frequently Asked Questions</h2>
            <Accordion type="single" collapsible className="space-y-2">
              {builders_scaffold_kent.faqs.map((faq, i) => (
                <AccordionItem key={faq.id} value={`faq-${i}`} className="border border-border rounded bg-background px-6 data-[state=open]:border-primary/40">
                  <AccordionTrigger className="text-left text-foreground font-semibold text-base py-5 hover:text-primary hover:no-underline [&>svg]:text-primary">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Related services */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Related Scaffolding Services</h2>
            <ul className="flex flex-wrap gap-3">
              {builders_scaffold_kent.relatedServices.map((s) => (
                <li key={s.id}><a href={s.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{s.label}</a></li>
              ))}
            </ul>
          </div>
        </section>

        {/* Areas */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Areas We Serve</h2>
            <p className="text-muted-foreground text-sm mb-6">We work with builders across Kent and South East London. Select your area for local information:</p>
            <ul className="flex flex-wrap gap-3">
              {builders_scaffold_kent.areaLinks.map((area) => (
                <li key={area.id}><Link to={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</Link></li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-background border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Trade Enquiries</span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>{page.ctaHeading}</h2>
                <p className="text-muted-foreground text-base leading-relaxed">Get in touch to discuss trade pricing, availability and long-term partnership arrangements.</p>
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary"><Phone className="w-4 h-4 text-primary-foreground" /></span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Trade Line</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a>
                    </div>
                  </div>
                  <WhatsAppCTA message="Hello, I am a builder in Kent and would like to enquire about scaffolding." />
                </div>
              </div>
              <div><ContactForm /></div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
