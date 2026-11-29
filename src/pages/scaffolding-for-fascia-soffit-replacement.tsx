import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, CheckCircle2 } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import { scaffolding_for_fascia_soffit_replacement } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = 'https://allscaff.uk/scaffolding-for-fascia-soffit-replacement';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: scaffolding_for_fascia_soffit_replacement.meta.title,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-11-21',
      dateModified: '2026-11-21',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
        { '@type': 'ListItem', position: 3, name: 'Scaffolding for Fascia & Soffit Replacement', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: scaffolding_for_fascia_soffit_replacement.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_for_fascia_soffit_replacement.meta.title}</title>
        <meta name="description" content={scaffolding_for_fascia_soffit_replacement.meta.description} />
        <meta property="og:title" content={scaffolding_for_fascia_soffit_replacement.meta.title} />
        <meta property="og:description" content={scaffolding_for_fascia_soffit_replacement.meta.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={scaffolding_for_fascia_soffit_replacement.meta.title} />
        <meta name="twitter:description" content={scaffolding_for_fascia_soffit_replacement.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main>
        <nav aria-label="Breadcrumb" className="bg-secondary border-b border-border">
          <div className="max-w-5xl mx-auto px-4 py-3">
            <ol className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><ChevronRight className="w-3 h-3" /></li>
              <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
              <li><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground">Scaffolding for Fascia & Soffit Replacement</li>
            </ol>
          </div>
        </nav>

        <section className="bg-secondary border-b border-border py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4">
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">{scaffolding_for_fascia_soffit_replacement.hero.heading}</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-6">{scaffolding_for_fascia_soffit_replacement.hero.intro}</p>
            <div className="flex flex-wrap gap-3">
              <a href="tel:01322800333" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded font-semibold hover:bg-primary/90 transition-colors">
                <Phone className="w-4 h-4" /> 01322 800 333
              </a>
              <Link to="/contact" className="inline-flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded font-semibold hover:border-primary hover:text-primary transition-colors">
                Get a Free Quote
              </Link>
            </div>
          </div>
        </section>

        <section className="py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">{scaffolding_for_fascia_soffit_replacement.whySection.heading}</h2>
                <p className="text-muted-foreground">{scaffolding_for_fascia_soffit_replacement.whySection.body}</p>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Access Solutions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scaffolding_for_fascia_soffit_replacement.accessTypes.map((item) => (
                    <div key={item.id} className="bg-secondary border border-border rounded-lg p-5">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground text-sm mb-1">{item.title}</p>
                          <p className="text-muted-foreground text-sm">{item.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {scaffolding_for_fascia_soffit_replacement.faqs.map((f) => (
                    <div key={f.id} className="border border-border rounded-lg p-5">
                      <h3 className="font-semibold text-foreground mb-2">{f.q}</h3>
                      <p className="text-sm text-muted-foreground">{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Related Services</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link to="/fascia-soffit-gutter-scaffolding" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Fascia, soffit & gutter scaffolding</Link>
                  <Link to="/roofing-scaffolding" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Roofing scaffolding</Link>
                  <Link to="/scaffolding-for-ridge-tiles" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Ridge tile scaffolding</Link>
                  <Link to="/guides/scaffolding-hire-duration-guide" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Scaffold hire duration guide</Link>
                </div>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="bg-secondary border border-border rounded-lg p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-3">Get a Free Quote</h3>
                <p className="text-sm text-muted-foreground mb-4">Free site surveys across Kent and South East London. No obligation.</p>
                <a href="tel:01322800333" className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded font-semibold hover:bg-primary/90 transition-colors text-sm w-full justify-center mb-3">
                  <Phone className="w-4 h-4" /> 01322 800 333
                </a>
                <WhatsAppCTA />
              </div>
              <div className="bg-secondary border border-border rounded-lg p-6">
                <h3 className="font-heading text-base font-bold text-foreground mb-3">Why All Scaffolding?</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />Over 34 years of scaffolding industry experience</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />Constructionline Gold accredited</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />Achilles SSIP & Network Silver</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />Full public liability insurance</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />TG20 compliant scaffold designs</li>
                </ul>
              </div>
            </aside>
          </div>
        </section>

        <section className="bg-secondary border-t border-border py-12 md:py-16">
          <div className="max-w-2xl mx-auto px-4">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2 text-center">Request a Free Quote</h2>
            <p className="text-muted-foreground text-center mb-8">Free site surveys across Kent and South East London. No obligation.</p>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
