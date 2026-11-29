import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, CheckCircle, HardHat, FileText } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { trade_scaffolding_accounts as page } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/trade-scaffolding-accounts`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: page.meta.title,
      description: page.meta.description,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Trade Accounts', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faqpage`,
      mainEntity: page.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export default function TradeScaffoldingAccountsPage() {
  return (
    <>
      <Helmet>
        <title>{page.meta.title}</title>
        <meta name="description" content={page.meta.description} />
        <meta property="og:title" content={page.meta.title} />
        <meta property="og:description" content={page.meta.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.meta.title} />
        <meta name="twitter:description" content={page.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── HERO ── */}
        <section className="bg-card border-b border-border py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground">Trade Accounts</span>
            </nav>
            <p className="text-primary text-sm font-semibold uppercase tracking-wide mb-3">{page.hero.eyebrow}</p>
            <h1
              className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.hero.headline}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-6">{page.hero.subheadline}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href="tel:07956491594"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
              <Link
                to="#enquire"
                className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors"
              >
                Enquire About a Trade Account
              </Link>
            </div>
          </div>
        </section>

        {/* ── INTRO ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.intro.heading}
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">{page.intro.body}</p>
          </div>
        </section>

        {/* ── BENEFITS ── */}
        <section className="py-14 bg-card border-y border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.benefits.heading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {page.benefits.items.map((item) => (
                <div key={item.id} className="bg-background border border-border rounded-xl p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-foreground mb-2">{item.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TRADES ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-10"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.trades.heading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {page.trades.items.map((item) => (
                <div key={item.id} className="flex items-start gap-4 bg-card border border-border rounded-xl p-6">
                  <HardHat className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-foreground mb-2">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── COMPLIANCE ── */}
        <section className="py-14 bg-card border-y border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4">
              <FileText className="w-8 h-8 text-primary shrink-0 mt-1" />
              <div>
                <h2
                  className="text-3xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {page.compliance.heading}
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl">{page.compliance.body}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-3xl font-bold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.faq.heading}
            </h2>
            <div className="space-y-4">
              {page.faq.items.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded-xl p-6">
                  <h3 className="font-bold text-foreground mb-2">{item.q}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section id="enquire" className="py-16 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <h2
                  className="text-3xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {page.cta.heading}
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">{page.cta.body}</p>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded-lg hover:bg-accent transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  07956 491594
                </a>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
