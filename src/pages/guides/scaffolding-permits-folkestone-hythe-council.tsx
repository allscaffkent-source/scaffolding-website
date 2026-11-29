import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import {
  guide_permits_folkestone_hythe,
  scaffolding_permits_folkestone_hythe_council,
} from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = 'https://allscaff.uk/guides/scaffolding-permits-folkestone-hythe-council';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: guide_permits_folkestone_hythe.hero.heading,
      description: guide_permits_folkestone_hythe.meta.description,
      url: pageUrl,
      datePublished: '2026-11-21',
      dateModified: '2026-11-21',
      author: { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'All Scaffolding Services Kent Ltd' },
      publisher: { '@type': 'Organization', '@id': `${siteUrl}/#organization` },
      isPartOf: { '@id': `${siteUrl}/#website` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${siteUrl}/guides` },
        { '@type': 'ListItem', position: 3, name: 'Scaffolding Permits — Dartford', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: guide_permits_folkestone_hythe.faqs.map((f) => ({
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
        <title>{guide_permits_folkestone_hythe.meta.title}</title>
        <meta name="description" content={guide_permits_folkestone_hythe.meta.description} />
        <meta property="og:title" content={guide_permits_folkestone_hythe.meta.title} />
        <meta property="og:description" content={guide_permits_folkestone_hythe.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_permits_folkestone_hythe.meta.title} />
        <meta name="twitter:description" content={guide_permits_folkestone_hythe.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main>
        <nav aria-label="Breadcrumb" className="bg-secondary border-b border-border">
          <div className="max-w-5xl mx-auto px-4 py-3">
            <ol className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><ChevronRight className="w-3 h-3" /></li>
              <li><Link to="/guides" className="hover:text-primary transition-colors">Guides</Link></li>
              <li><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground">Scaffolding Permits — Dartford</li>
            </ol>
          </div>
        </nav>

        <section className="bg-secondary border-b border-border py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-medium mb-4">
              <span className="w-6 h-0.5 bg-primary"></span>
              <span>{guide_permits_folkestone_hythe.hero.eyebrow}</span>
            </div>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">{guide_permits_folkestone_hythe.hero.heading}</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-6">{guide_permits_folkestone_hythe.hero.intro}</p>
            <div className="flex flex-wrap gap-3">
              <a href="tel:01322800333" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded font-semibold hover:bg-primary/90 transition-colors">
                <Phone className="w-4 h-4" /> 01322 800 333
              </a>
              <Link to="/contact" className="inline-flex items-center gap-2 border border-border text-foreground px-5 py-2.5 rounded font-semibold hover:border-primary hover:text-primary transition-colors">
                Get a Quote
              </Link>
            </div>
          </div>
        </section>

        <section className="py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">{guide_permits_folkestone_hythe.authoritySection.heading}</h2>
                <p className="text-muted-foreground mb-4">{guide_permits_folkestone_hythe.authoritySection.body}</p>
                <div className="bg-secondary border border-border rounded-lg p-5">
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-3">Key Authorities</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /><span><strong className="text-foreground">Scaffolding Permits — Folkestone & Hythe District Council</strong> — planning authority; not involved in highway scaffolding licences</span></li>
                    <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /><span><strong className="text-foreground">National Highways</strong> — manages the M25 and A2(M) trunk roads; separate permit required for works adjacent to these routes</span></li>
                  </ul>
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">When Do You Need a Scaffolding Licence?</h2>
                <p className="text-muted-foreground mb-4">A Section 169 licence is required whenever scaffolding is erected on, over or adjacent to the public highway. This includes:</p>
                <ul className="space-y-2 text-muted-foreground mb-4">
                  {scaffolding_permits_folkestone_hythe_council.whenNeededItems.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Application Requirements</h2>
                <ol className="space-y-3 mb-6">
                  {scaffolding_permits_folkestone_hythe_council.applicationSteps.map((item) => (
                    <li key={item.step} className="flex gap-4 bg-secondary border border-border rounded-lg p-4">
                      <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">{item.step}</span>
                      <div>
                        <p className="font-semibold text-foreground text-sm">{item.title}</p>
                        <p className="text-muted-foreground text-sm mt-0.5">{item.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="flex items-start gap-3 bg-secondary border border-primary/30 rounded-lg p-4">
                  <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Note:</strong> All Scaffolding Services Kent Ltd manages the full permit application process on your behalf. With over 34 years of scaffolding industry experience, we handle all licence applications as part of our service.
                  </p>
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Timescales and Key Facts</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {guide_permits_folkestone_hythe.timescales.map((t) => (
                    <div key={t.id} className="bg-secondary border border-border rounded-lg p-4">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">{t.label}</p>
                      <p className="font-semibold text-foreground">{t.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {guide_permits_folkestone_hythe.faqs.map((f) => (
                    <div key={f.id} className="border border-border rounded-lg p-5">
                      <h3 className="font-semibold text-foreground mb-2">{f.q}</h3>
                      <p className="text-sm text-muted-foreground">{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Scaffolding Services in the Area</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link to="/scaffolding-dartford" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Scaffolding in Dartford</Link>
                  <Link to="/domestic-scaffolding-dartford" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Domestic scaffolding — Dartford</Link>
                  <Link to="/commercial-scaffolding-dartford" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Commercial scaffolding — Dartford</Link>
                  <Link to="/emergency-scaffolding-dartford" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Emergency scaffolding — Dartford</Link>
                  <Link to="/chimney-scaffolding-dartford" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Chimney scaffolding — Dartford</Link>
                  <Link to="/council-pavement-licences" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Council pavement licences</Link>
                  <Link to="/guides/scaffolding-pavement-licence-uk" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Pavement licence guide (national)</Link>
                  <Link to="/guides/scaffolding-costs-and-permit-rules-kent" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Kent costs and permit rules</Link>
                </div>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="bg-secondary border border-border rounded-lg p-5 sticky top-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-3">Need a Permit Managed?</h3>
                <p className="text-sm text-muted-foreground mb-4">We handle the full licence application for all scaffolding projects in this area. Call us or request a quote.</p>
                <a href="tel:01322800333" className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded font-semibold text-sm hover:bg-primary/90 transition-colors w-full justify-center mb-3">
                  <Phone className="w-4 h-4" /> 01322 800 333
                </a>
                <Link to="/contact" className="flex items-center gap-2 border border-border text-foreground px-4 py-2.5 rounded font-semibold text-sm hover:border-primary hover:text-primary transition-colors w-full justify-center">
                  Request a Quote
                </Link>
              </div>
              <div className="bg-secondary border border-border rounded-lg p-5">
                <h3 className="font-heading text-base font-bold text-foreground mb-3">Related Guides</h3>
                <ul className="space-y-2">
                  <li><Link to="/guides/scaffolding-pavement-licence-uk" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Pavement licence guide (national)</Link></li>
                  <li><Link to="/guides/scaffolding-costs-and-permit-rules-kent" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Kent costs and permit rules</Link></li>
                  <li><Link to="/guides/scaffolding-permits-tfl-red-routes" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />TfL red routes guide</Link></li>
                  <li><Link to="/council-pavement-licences" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Council pavement licences</Link></li>
                  <li><Link to="/guides/scaffolding-permits-bexley-council" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Bexley Council permit guide</Link></li>
                </ul>
              </div>
            </aside>
          </div>
        </section>

        <section className="py-12 bg-secondary border-t border-border">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2 text-center">Get a Quote</h2>
            <p className="text-muted-foreground text-center mb-8">We manage permits, erection, hire and dismantling across Kent and South East London.</p>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
