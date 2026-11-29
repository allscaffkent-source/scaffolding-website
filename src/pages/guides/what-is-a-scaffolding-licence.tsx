import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { guide_what_is_a_scaffolding_licence } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = 'https://allscaff.uk/guides/what-is-a-scaffolding-licence';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: guide_what_is_a_scaffolding_licence.hero.heading,
      description: guide_what_is_a_scaffolding_licence.meta.description,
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
        { '@type': 'ListItem', position: 3, name: 'What is a Scaffolding Licence?', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: guide_what_is_a_scaffolding_licence.faqs.map((f) => ({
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
        <title>{guide_what_is_a_scaffolding_licence.meta.title}</title>
        <meta name="description" content={guide_what_is_a_scaffolding_licence.meta.description} />
        <meta property="og:title" content={guide_what_is_a_scaffolding_licence.meta.title} />
        <meta property="og:description" content={guide_what_is_a_scaffolding_licence.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_what_is_a_scaffolding_licence.meta.title} />
        <meta name="twitter:description" content={guide_what_is_a_scaffolding_licence.meta.description} />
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
              <li className="text-foreground">What is a Scaffolding Licence?</li>
            </ol>
          </div>
        </nav>

        <section className="bg-secondary border-b border-border py-12 md:py-16">
          <div className="max-w-5xl mx-auto px-4">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-medium mb-4">
              <span className="w-6 h-0.5 bg-primary"></span>
              <span>{guide_what_is_a_scaffolding_licence.hero.eyebrow}</span>
            </div>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">{guide_what_is_a_scaffolding_licence.hero.heading}</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-6">{guide_what_is_a_scaffolding_licence.hero.intro}</p>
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

              {guide_what_is_a_scaffolding_licence.sections.map((s) => (
                <div key={s.id}>
                  <h2 className="font-heading text-2xl font-bold text-foreground mb-4">{s.heading}</h2>
                  <p className="text-muted-foreground">{s.body}</p>
                </div>
              ))}

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {guide_what_is_a_scaffolding_licence.faqs.map((f) => (
                    <div key={f.id} className="border border-border rounded-lg p-5">
                      <h3 className="font-semibold text-foreground mb-2">{f.q}</h3>
                      <p className="text-sm text-muted-foreground">{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Related Guides</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link to="/guides/scaffolding-costs-and-permit-rules-kent" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Kent costs and permit rules</Link>
                  <Link to="/guides/scaffolding-pavement-licence-uk" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Pavement licence guide</Link>
                  <Link to="/guides/what-is-a-scaffolding-licence" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />What is a scaffolding licence?</Link>
                  <Link to="/guides/scaffolding-safety-guide" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded px-3 py-2 hover:border-primary/50"><ChevronRight className="w-3 h-3 text-primary shrink-0" />Scaffolding safety guide</Link>
                </div>
              </div>

            </div>
            <aside className="space-y-6">
              <div className="bg-primary rounded-lg p-6">
                <h2 className="font-heading text-xl font-bold text-primary-foreground mb-2">Free Quote</h2>
                <p className="text-sm text-primary-foreground/80 mb-4">Over 34 years of scaffolding industry experience. NASC accredited. Constructionline Gold.</p>
                <a href="tel:01322800333" className="flex items-center gap-2 bg-primary-foreground text-primary px-4 py-2.5 rounded font-semibold hover:bg-primary-foreground/90 transition-colors text-sm">
                  <Phone className="w-4 h-4" /> 01322 800 333
                </a>
              </div>
              <ContactForm compact />
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}
