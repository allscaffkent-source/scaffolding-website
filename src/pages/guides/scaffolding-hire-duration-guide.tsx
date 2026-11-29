import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, CheckCircle2 } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { guide_scaffolding_hire_duration } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = 'https://allscaff.uk/guides/scaffolding-hire-duration-guide';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: guide_scaffolding_hire_duration.hero.heading,
      description: guide_scaffolding_hire_duration.meta.description,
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
        { '@type': 'ListItem', position: 3, name: 'How Long Does Scaffolding Stay Up?', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: guide_scaffolding_hire_duration.faqs.map((f) => ({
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
        <title>{guide_scaffolding_hire_duration.meta.title}</title>
        <meta name="description" content={guide_scaffolding_hire_duration.meta.description} />
        <meta property="og:title" content={guide_scaffolding_hire_duration.meta.title} />
        <meta property="og:description" content={guide_scaffolding_hire_duration.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_scaffolding_hire_duration.meta.title} />
        <meta name="twitter:description" content={guide_scaffolding_hire_duration.meta.description} />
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
              <li className="text-foreground">How Long Does Scaffolding Stay Up?</li>
            </ol>
          </div>
        </nav>

        <section className="bg-secondary border-b border-border py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-medium mb-4">
              <span className="w-6 h-0.5 bg-primary"></span>
              <span>Scaffolding Guide</span>
            </div>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">{guide_scaffolding_hire_duration.hero.heading}</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-6">{guide_scaffolding_hire_duration.hero.intro}</p>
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

              {guide_scaffolding_hire_duration.sections.map((section) => (
                <div key={section.id}>
                  <h2 className="font-heading text-2xl font-bold text-foreground mb-4">{section.heading}</h2>
                  <p className="text-muted-foreground">{section.body}</p>
                </div>
              ))}

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Typical Hire Durations by Job Type</h2>
                <ul className="space-y-2">
                  {guide_scaffolding_hire_duration.jobDurations.map((item) => (
                    <li key={item.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span><strong className="text-foreground">{item.job}:</strong> {item.typical}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {guide_scaffolding_hire_duration.faqs.map((f) => (
                    <div key={f.id} className="border border-border rounded-lg p-5">
                      <h3 className="font-semibold text-foreground mb-2">{f.q}</h3>
                      <p className="text-sm text-muted-foreground">{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Related Services & Guides</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link to="/scaffolding-prices-kent" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Scaffolding prices — Kent</Link>
                  <Link to="/guides/scaffolding-hire-cost-uk" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Scaffolding hire cost guide</Link>
                  <Link to="/guides/scaffolding-costs-and-permit-rules-kent" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Kent costs and permit rules</Link>
                  <Link to="/guides/scaffolding-site-survey-guide" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Site survey guide</Link>
                  <Link to="/trade-scaffolding-accounts" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Trade scaffolding accounts</Link>
                  <Link to="/contact" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Contact us</Link>
                </div>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="bg-secondary border border-border rounded-lg p-5 sticky top-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-3">Get a Free Quote</h3>
                <p className="text-sm text-muted-foreground mb-4">Free site surveys across Kent and South East London. No obligation.</p>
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
                  <li><Link to="/scaffolding-prices-kent" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Scaffolding prices — Kent</Link></li>
                  <li><Link to="/guides/scaffolding-hire-cost-uk" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Scaffolding hire cost guide</Link></li>
                  <li><Link to="/guides/scaffolding-costs-and-permit-rules-kent" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Kent costs and permit rules</Link></li>
                  <li><Link to="/guides/scaffolding-site-survey-guide" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Site survey guide</Link></li>
                  <li><Link to="/guides/scaffolding-pavement-licence-uk" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Pavement licence guide</Link></li>
                </ul>
              </div>
            </aside>
          </div>
        </section>

        <section className="py-12 bg-secondary border-t border-border">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2 text-center">Request a Free Quote</h2>
            <p className="text-muted-foreground text-center mb-8">Free site surveys across Kent and South East London. No obligation.</p>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
