import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { service_pages, scaffold_for_bricklayers } from 'virtual:content';
import { Phone, CheckCircle2 } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';

const siteUrl = 'https://allscaff.uk';
const page = service_pages.find((p) => p.slug === 'scaffold-for-bricklayers')!;

export default function ScaffoldForBricklayersPage() {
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
              dateModified: '2026-09-13',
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
              mainEntity: scaffold_for_bricklayers.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.q,
                acceptedAnswer: { '@type': 'Answer', text: faq.a },
              })),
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
            <p className="text-muted-foreground text-base leading-relaxed">{page.intro}</p>
          </div>
        </section>

        {/* How we work */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>{scaffold_for_bricklayers.processHeading}</h2>
            <ol className="space-y-6">
              {scaffold_for_bricklayers.processSteps.map((ps) => (
                <li key={ps.id} className="flex gap-5">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-extrabold flex items-center justify-center" style={{ fontFamily: 'var(--font-heading)' }}>{ps.step}</span>
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>{ps.heading}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{ps.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Working platforms */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffold_for_bricklayers.platformsHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffold_for_bricklayers.platformsBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffold_for_bricklayers.platformItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Repointing section */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffold_for_bricklayers.repointing_heading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">{scaffold_for_bricklayers.repointing_body1}</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffold_for_bricklayers.repointing_body2}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {scaffold_for_bricklayers.repointing_items.map((item) => (
                <div key={item.id} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{item.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Safety & compliance */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffold_for_bricklayers.safetyHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffold_for_bricklayers.safetyBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffold_for_bricklayers.safetyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Project types */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>{scaffold_for_bricklayers.projectTypesHeading}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {scaffold_for_bricklayers.projectTypes.map((pt) => (
                <div key={pt.id} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{pt.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{pt.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffold_for_bricklayers.pricingHeading}</h2>
            <ul className="space-y-2 mb-6">
              {scaffold_for_bricklayers.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Trade Quote</a>
          </div>
        </section>

        {/* Why choose us */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Why Bricklayers Choose All Scaffolding Services Kent Ltd</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffold_for_bricklayers.whyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Frequently Asked Questions</h2>
            <dl className="space-y-6">
              {scaffold_for_bricklayers.faqs.map((faq) => (
                <div key={faq.id} className="border border-border rounded px-5 py-4">
                  <dt className="text-sm font-semibold text-foreground mb-2">{faq.q}</dt>
                  <dd className="text-sm text-muted-foreground leading-relaxed">{faq.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Related services */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Related Scaffolding Services</h2>
            <p className="text-muted-foreground text-sm mb-6">Depending on your project, you may also find these pages useful:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Scaffolding for Rendering', href: '/rendering-scaffolding', desc: 'Extensions and new builds that need rendering after the brickwork is complete' },
                { label: 'Scaffolding for Loft Conversions', href: '/scaffolding-for-loft-conversions', desc: 'Dormer cheek brickwork on loft conversions — scaffold designed to support all trades' },
                { label: 'Domestic Scaffolding', href: '/domestic-scaffolding', desc: 'House extensions, loft conversions and residential new builds' },
                { label: 'Commercial Scaffolding', href: '/commercial-scaffolding', desc: 'Commercial builds, apartment blocks and development sites' },
                { label: 'Edge Protection', href: '/edge-protection', desc: 'Flat roofs, open floors and exposed perimeters on new build sites' },
                { label: 'Scaffolding Hire', href: '/scaffolding-hire', desc: 'Scaffold erected and left for your own team to work from' },
              ].map((s) => (
                <li key={s.href}>
                  <Link to={s.href} className="flex flex-col gap-0.5 border border-border rounded px-4 py-3 hover:border-primary hover:text-primary transition-colors group">
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{s.label}</span>
                    <span className="text-xs text-muted-foreground">{s.desc}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Areas */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Areas We Serve</h2>
            <p className="text-muted-foreground text-sm mb-6">We work with bricklayers and builders across Kent and South East London. Select your area for local information:</p>
            <ul className="flex flex-wrap gap-3">
              {[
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
                { label: 'Kent', href: '/scaffolding-kent' },
              ].map((area) => (
                <li key={area.href}>
                  <Link to={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Contact */}
        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Trade Enquiries</span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>{page.ctaHeading}</h2>
                <p className="text-muted-foreground text-base leading-relaxed">Get in touch to discuss trade pricing, availability and long-term partnership arrangements.</p>
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Trade Line</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a>
                    </div>
                  </div>
                  <WhatsAppCTA message="Hello, I am a bricklayer and would like to enquire about scaffolding." />
                </div>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
        <RelatedServices current="/scaffold-for-bricklayers" />
      </main>
    </>
  );
}
