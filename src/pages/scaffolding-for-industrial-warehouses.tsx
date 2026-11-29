import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, CheckCircle, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { scaffolding_for_industrial_warehouses as page } from 'virtual:content';
import { useState } from 'react';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-for-industrial-warehouses`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: page.service.name,
      description: page.service.description,
      url: pageUrl,
      provider: { '@type': 'Organization', '@id': `${siteUrl}/#organization` },
      areaServed: { '@type': 'AdministrativeArea', name: 'Kent and South East London' },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
        { '@type': 'ListItem', position: 3, name: page.breadcrumb_label, item: pageUrl },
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

export default function ScaffoldingForIndustrialWarehousesPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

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
              <Link to="/core-services" className="hover:text-primary transition-colors">Services</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground">{page.breadcrumb_label}</span>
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
                07956 491594
              </a>
              <Link
                to="/project-centre"
                className="inline-flex items-center gap-2 border border-primary text-primary font-semibold px-5 py-3 rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Project Centre
              </Link>
            </div>
          </div>
        </section>

        {/* ── WHY US ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Why Choose All Scaffolding Services Kent
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.why_items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 bg-card border border-border rounded-lg p-4">
                  <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-foreground text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── SECTORS ── */}
        <section className="py-14 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Sectors We Serve
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {page.sectors.map((sector, i) => (
                <li key={i} className="flex items-center gap-2 bg-background border border-border rounded-lg px-4 py-3 text-sm text-foreground">
                  <Shield className="w-4 h-4 text-primary shrink-0" />
                  {sector}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── CREDENTIALS ── */}
        <section className="py-14 bg-background border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Accreditations & Compliance
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Constructionline Gold', detail: 'Registration 1394354' },
                { label: 'Achilles SSIP', detail: 'Network Accredited' },
                { label: 'Public Liability', detail: '£10 Million Cover' },
                { label: 'CISRS Certified', detail: '100% of Operatives' },
              ].map((cred, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 text-center">
                  <p className="text-primary font-bold text-sm mb-1">{cred.label}</p>
                  <p className="text-muted-foreground text-xs">{cred.detail}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              TG20:21 and SG4:22 compliant scaffold design and erection. Over 34 years of scaffolding industry experience.
            </p>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="py-14 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {page.faq.items.map((item, i) => (
                <div key={i} className="bg-background border border-border rounded-lg overflow-hidden">
                  <button
                    className="w-full flex items-center justify-between px-5 py-4 text-left text-foreground font-semibold text-sm hover:bg-muted transition-colors"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    aria-expanded={openFaq === i}
                  >
                    <span>{item.q}</span>
                    {openFaq === i ? <ChevronUp className="w-4 h-4 text-primary shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-4 text-sm text-muted-foreground border-t border-border pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── RELATED PAGES ── */}
        <section className="py-14 bg-background border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Related Services
            </h2>
            <div className="flex flex-wrap gap-3">
              {page.related.map((link, i) => (
                <Link
                  key={i}
                  to={link.url}
                  className="inline-flex items-center gap-1.5 border border-border text-foreground text-sm px-4 py-2 rounded-lg hover:border-primary hover:text-primary transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── CONTACT FORM ── */}
        <section className="py-14 bg-card border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-2"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Get in Touch
            </h2>
            <p className="text-muted-foreground mb-8">
              Call us on <a href="tel:07956491594" className="text-primary font-semibold hover:underline">07956 491594</a> or use the form below.
            </p>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
