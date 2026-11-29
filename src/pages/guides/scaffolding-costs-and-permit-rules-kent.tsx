import { guide_costs_permits } from 'virtual:content';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, CheckCircle, AlertCircle, Building2, MapPin } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/guides/scaffolding-costs-and-permit-rules-kent`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: guide_costs_permits.meta.title,
      description: guide_costs_permits.meta.description,
      url: pageUrl,
      datePublished: '2026-11-15',
      dateModified: '2026-11-15',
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
        { '@type': 'ListItem', position: 3, name: '2026 Scaffolding Costs & Permit Rules', item: pageUrl },
      ],
    },
  ],
};

export default function ScaffoldingCostsAndPermitRulesKentPage() {
  return (
    <>
      <Helmet>
        <title>{guide_costs_permits.meta.title}</title>
        <meta name="description" content={guide_costs_permits.meta.description} />
        <meta property="og:title" content={guide_costs_permits.meta.title} />
        <meta property="og:description" content={guide_costs_permits.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={guide_costs_permits.meta.title} />
        <meta name="twitter:description" content={guide_costs_permits.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd).replace(/</g, '\\u003c')}
        </script>
      </Helmet>

      <main>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li><Link to="/guides" className="hover:text-primary transition-colors">Guides</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground font-medium">2026 Scaffolding Costs &amp; Permit Rules</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {guide_costs_permits.hero.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight">
              {guide_costs_permits.hero.heading}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">
              {guide_costs_permits.hero.intro}
            </p>
          </div>
        </section>

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">

          {/* Contents */}
          <nav aria-label="Page contents" className="bg-card border border-border rounded-lg p-6 mb-12">
            <h2 className="text-base font-semibold text-foreground mb-4">Contents</h2>
            <ol className="space-y-2 text-sm">
              {[
                ['#guide-prices', 'Typical 2026 guide prices'],
                ['#when-licence', 'When do you need a council licence?'],
                ['#council-rules', 'Local council permit rules'],
                ['#get-quote', 'Get a fixed quote'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-primary hover:underline flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 shrink-0" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Guide prices */}
          <section id="guide-prices" className="mb-14">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              {guide_costs_permits.prices.heading}
            </h2>
            <p className="text-muted-foreground mb-8">
              {guide_costs_permits.prices.intro}
            </p>

            {/* Price table */}
            <div className="overflow-x-auto rounded-xl border border-border mb-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    <th className="text-left px-5 py-3 font-semibold text-foreground">Job type</th>
                    <th className="text-left px-5 py-3 font-semibold text-primary whitespace-nowrap">Price range (Ex. VAT)</th>
                    <th className="text-left px-5 py-3 font-semibold text-foreground hidden sm:table-cell">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {guide_costs_permits.prices.items.map((item, i) => (
                    <tr key={item.id} className={i % 2 === 0 ? 'bg-card' : 'bg-background'}>
                      <td className="px-5 py-3.5 font-medium text-foreground">{item.job}</td>
                      <td className="px-5 py-3.5 font-bold text-primary whitespace-nowrap">{item.range}</td>
                      <td className="px-5 py-3.5 text-muted-foreground hidden sm:table-cell">{item.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile detail cards */}
            <div className="sm:hidden space-y-3 mb-6">
              {guide_costs_permits.prices.items.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded-lg p-4">
                  <p className="font-semibold text-foreground text-sm mb-1">{item.job}</p>
                  <p className="text-primary font-bold text-base mb-1">{item.range}</p>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* What's included */}
            <div className="bg-muted/40 border border-border rounded-lg p-5 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">What&apos;s included in every quote</p>
                <p className="text-sm text-muted-foreground">{guide_costs_permits.prices.included}</p>
              </div>
            </div>
          </section>

          {/* When do you need a licence */}
          <section id="when-licence" className="mb-14">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-6">
              {guide_costs_permits.permits.heading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* No licence */}
              <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="w-5 h-5 text-[hsl(var(--success))] shrink-0" aria-hidden="true" />
                  <p className="font-bold text-foreground text-sm">{guide_costs_permits.permits.privateProperty.label}</p>
                </div>
                <p className="text-sm text-muted-foreground">{guide_costs_permits.permits.privateProperty.body}</p>
              </div>
              {/* Licence required */}
              <div className="bg-card border border-primary/40 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <p className="font-bold text-foreground text-sm">{guide_costs_permits.permits.publicHighway.label}</p>
                </div>
                <p className="text-sm text-muted-foreground">{guide_costs_permits.permits.publicHighway.body}</p>
              </div>
            </div>
          </section>

          {/* Council rules */}
          <section id="council-rules" className="mb-14">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-6">
              {guide_costs_permits.councils.heading}
            </h2>
            <div className="space-y-4 mb-6">
              {guide_costs_permits.councils.items.map((council) => (
                <div key={council.id} className="bg-card border border-border rounded-xl p-6">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-bold text-foreground mb-2">{council.name}</p>
                      <p className="text-sm text-muted-foreground">{council.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-primary/10 border border-primary/30 rounded-xl p-5 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-sm text-foreground">{guide_costs_permits.councils.cta}</p>
            </div>

            {/* Link to full pavement licence tool */}
            <p className="text-sm text-muted-foreground mt-5">
              Use our{' '}
              <Link to="/council-pavement-licences" className="text-primary hover:underline font-medium">
                council pavement licence lookup tool
              </Link>{' '}
              to find the exact highway authority and application link for your postcode.
            </p>
          </section>

          {/* Get a quote */}
          <section id="get-quote" className="mb-14">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-6">
              {guide_costs_permits.contact.heading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
              {/* WhatsApp */}
              <div className="bg-card border border-border rounded-xl p-5">
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-2">Fast WhatsApp Quotes</p>
                <p className="text-sm text-muted-foreground mb-4">{guide_costs_permits.contact.whatsapp}</p>
                <a
                  href="https://wa.me/4407956491594"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[hsl(var(--whatsapp))] text-[hsl(var(--whatsapp-foreground))] font-bold text-sm px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  WhatsApp 07956 491594
                </a>
              </div>
              {/* Email */}
              <div className="bg-card border border-border rounded-xl p-5">
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-2">Email &amp; Drawings</p>
                <p className="text-sm text-muted-foreground mb-4">{guide_costs_permits.contact.email}</p>
                <a
                  href="mailto:enquiries@allscaff.uk"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Email enquiries@allscaff.uk
                </a>
              </div>
              {/* Emergency */}
              <div className="bg-card border border-border rounded-xl p-5">
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-2">24/7 Emergency Scaffolding</p>
                <p className="text-sm text-muted-foreground mb-4">{guide_costs_permits.contact.emergency}</p>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center gap-2 border border-primary text-primary font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary/10 transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  Call 07956 491594
                </a>
              </div>
            </div>

            <ContactForm />
          </section>

          {/* Related guides */}
          <section aria-labelledby="related-heading" className="border-t border-border pt-10">
            <h2 id="related-heading" className="text-lg font-bold font-heading text-foreground mb-5">Related guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                to="/guides/scaffolding-hire-cost-uk"
                className="bg-card border border-border rounded-xl p-5 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">UK Scaffolding Hire Costs Guide</p>
                <p className="text-xs text-muted-foreground">Detailed national pricing factors and how to compare quotes.</p>
              </Link>
              <Link
                to="/guides/scaffolding-pavement-licence-uk"
                className="bg-card border border-border rounded-xl p-5 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Scaffolding Pavement Licence Guide</p>
                <p className="text-xs text-muted-foreground">Full national guide to highway permits and Highways Act requirements.</p>
              </Link>
              <Link
                to="/#cost-estimator"
                className="bg-card border border-border rounded-xl p-5 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Instant Scaffolding Cost Estimator</p>
                <p className="text-xs text-muted-foreground">Get an instant ballpark figure for your project on our homepage.</p>
              </Link>
            </div>
          </section>

        </article>
      </main>
    </>
  );
}
