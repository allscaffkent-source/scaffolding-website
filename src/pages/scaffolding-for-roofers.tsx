import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { service_pages, scaffolding_for_roofers, scaffolding_for_roofers_v2 } from 'virtual:content';
import { Phone, CheckCircle2, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';

const siteUrl = 'https://allscaff.uk';
const page = service_pages.find((p) => p.slug === 'scaffolding-for-roofers')!;

export default function ScaffoldingForRoofersPage() {
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <meta name="robots" content="index, follow" />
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
              mainEntity: scaffolding_for_roofers.faqs.map((faq) => ({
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

        {/* Roof types */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_for_roofers.roofTypesHeading}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {scaffolding_for_roofers.roofTypes.map((rt) => (
                <div key={rt.id} className="border border-border rounded px-5 py-4">
                  <h3 className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{rt.heading}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{rt.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Temporary roof */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_for_roofers.tempRoofHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_for_roofers.tempRoofBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffolding_for_roofers.tempRoofItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Working platforms */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_for_roofers.platformsHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_for_roofers.platformsBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffolding_for_roofers.platformItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Safety & compliance */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_for_roofers.safetyHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_for_roofers.safetyBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {scaffolding_for_roofers.safetyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground text-sm leading-relaxed">
              For complex roofing projects requiring technical scaffolding layouts or pre-construction planning, see our{' '}
              <Link to="/scaffolding-design-compliance" className="text-primary hover:underline font-medium">
                scaffolding design &amp; pre-construction compliance
              </Link>{' '}
              page.
            </p>
          </div>
        </section>

        {/* Trade partnerships */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_for_roofers.tradePartnerHeading}</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_for_roofers.tradePartnerBody}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffolding_for_roofers.tradePartnerItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Recent project example */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              Roofing &amp; Vertical Tiling Access Scaffolding – Recent Project
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <figure className="m-0">
                <img
                  src="/airo-assets/images/pages/sidcup/roofing-tiling-bexley-lane"
                  alt="Roofing and vertical tiling access scaffolding"
                  title="Roofing &amp; Vertical Tiling Access Scaffolding"
                  width={800}
                  height={600}
                  loading="lazy"
                  fetchPriority="auto"
                  className="w-full rounded border border-border object-cover"
                />
                <figcaption className="mt-2 text-xs text-muted-foreground">
                  Roofing and vertical tiling access scaffolding
                </figcaption>
              </figure>
              <div className="space-y-4">
                <p className="text-muted-foreground text-sm leading-relaxed">
                  The photograph shows access scaffolding erected at a residential property to support both roofing and vertical tiling works on the front elevation. The structure covers the pitched roof, the vertical tiled sections on the face of the building, and the tiled canopy above the entrance porch.
                </p>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Combining all three working areas within a single tied scaffold meant the roofing contractor could move freely between the roof and the wall elevations without the need to reposition or re-erect equipment. This approach keeps the programme efficient and reduces disruption to the occupants.
                </p>
                <p className="text-sm text-muted-foreground">
                  See the full project detail on our{' '}
                  <Link to="/scaffolding-in-sidcup" className="text-primary hover:underline font-medium">
                    Sidcup scaffolding page
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{scaffolding_for_roofers_v2.pricingHeading}</h2>
            <ul className="space-y-2 mb-6">
              {scaffolding_for_roofers_v2.pricingFactors.map((f) => (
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
            <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Why Roofers Choose All Scaffolding Services Kent Ltd</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffolding_for_roofers.whyItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Frequently Asked Questions</h2>
            <dl className="space-y-3">
              {scaffolding_for_roofers.faqs.map((faq) => (
                <div key={faq.id} className="border border-border rounded overflow-hidden">
                  <dt>
                    <button
                      onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                      className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-foreground hover:text-primary transition-colors"
                      aria-expanded={openFaq === faq.id}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 ml-4 transition-transform ${openFaq === faq.id ? 'rotate-180' : ''}`} />
                    </button>
                  </dt>
                  {openFaq === faq.id && (
                    <dd className="px-5 pb-5 text-muted-foreground text-sm leading-relaxed border-t border-border pt-4">
                      {faq.a}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Related services */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Related Scaffolding Services</h2>
            <p className="text-muted-foreground text-sm mb-6">Depending on your project, you may also find these pages useful:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Scaffolding for Rendering', href: '/rendering-scaffolding', desc: 'Roofers and renderers often work on the same project — re-roofing and re-rendering together' },
                { label: 'Scaffolding for Bricklayers', href: '/scaffold-for-bricklayers', desc: 'Brickwork and blockwork on extensions and new builds alongside roofing work' },
                { label: 'Scaffolding for Loft Conversions', href: '/scaffolding-for-loft-conversions', desc: 'Loft conversion scaffolding supporting roofers, bricklayers and joiners from a single erection' },
                { label: 'Domestic Scaffolding', href: '/domestic-scaffolding', desc: 'General domestic scaffolding for homeowners across Kent and South East London' },
                { label: 'Commercial Scaffolding', href: '/commercial-scaffolding', desc: 'Commercial roofing projects and large-scale access requirements' },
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

        {/* Related Services */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Related Scaffolding Services</h2>
            <p className="text-muted-foreground text-sm mb-6">Depending on your project, you may also find these pages useful:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scaffolding_for_roofers_v2.relatedServices.map((s) => (
                <li key={s.id}>
                  <a href={s.href} className="flex flex-col gap-0.5 border border-border rounded px-4 py-3 hover:border-primary transition-colors group">
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{s.label}</span>
                    <span className="text-xs text-muted-foreground">{s.desc}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Areas We Serve */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Areas We Serve</h2>
            <p className="text-muted-foreground text-sm mb-6">We work with roofing contractors across Kent and South East London. Select your area for local information:</p>
            <ul className="flex flex-wrap gap-3">
              {scaffolding_for_roofers_v2.areaLinks.map((area) => (
                <li key={area.id}>
                  <a href={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Contact */}
        <section className="py-20 bg-background border-t border-border" id="contact">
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
                  <WhatsAppCTA message="Hello, I am a roofer and would like to enquire about scaffolding." />
                </div>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
        <RelatedServices current="/scaffolding-for-roofers" />
      </main>
    </>
  );
}
