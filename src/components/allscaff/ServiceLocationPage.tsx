/**
 * Shared template for service × location combination pages.
 * Used by all 300 service×location pages to avoid code duplication.
 */
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, CheckCircle, MapPin } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';

export interface ServiceLocationData {
  metaTitle: string;
  metaDescription: string;
  breadcrumb: string;
  h1: string;
  intro: string;
  body1: string;
  body2: string;
  whyItems: string[];
  areaContext: string;
  faqs: { q: string; a: string }[];
  serviceHubUrl: string;
  serviceHubLabel: string;
  locationHubUrl: string;
  locationHubLabel: string;
  datePublished: string;
}

interface Props {
  page: ServiceLocationData;
  slug: string;
}

const siteUrl = 'https://allscaff.uk';

export default function ServiceLocationPage({ page, slug }: Props) {
  const pageUrl = `${siteUrl}/${slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: page.metaTitle,
        description: page.metaDescription,
        url: pageUrl,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        datePublished: page.datePublished,
        dateModified: page.datePublished,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: page.locationHubLabel, item: `${siteUrl}${page.locationHubUrl}` },
          { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: pageUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: page.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDescription} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.metaTitle} />
        <meta name="twitter:description" content={page.metaDescription} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── HERO ── */}
        <section className="bg-card border-b border-border py-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5 flex-wrap">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <Link to={page.locationHubUrl} className="hover:text-primary transition-colors">{page.locationHubLabel}</Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="text-foreground">{page.breadcrumb}</span>
            </nav>
            <h1
              className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {page.h1}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-6">{page.intro}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href="tel:07956491594"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
              <Link
                to="#contact"
                className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors"
              >
                Get a Free Quote
              </Link>
            </div>
          </div>
        </section>

        {/* ── BODY ── */}
        <section className="py-12 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-5">
                <p className="text-muted-foreground leading-relaxed">{page.body1}</p>
                <p className="text-muted-foreground leading-relaxed">{page.body2}</p>
              </div>
              <div className="bg-card border border-border rounded-xl p-6 h-fit">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-4 h-4 text-primary" />
                  <p className="font-semibold text-foreground text-sm">Area information</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{page.areaContext}</p>
                <Link
                  to={page.locationHubUrl}
                  className="text-sm text-primary font-semibold hover:underline"
                >
                  All scaffolding in {page.locationHubLabel} →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── WHY CHOOSE ── */}
        <section className="py-12 bg-card border-y border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Why Choose All Scaffolding Services Kent Ltd?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {page.whyItems.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="py-12 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl font-bold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {page.faqs.map((faq, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-5">
                  <h3 className="font-bold text-foreground mb-2 text-sm">{faq.q}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── RELATED LINKS ── */}
        <section className="py-8 bg-card border-y border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-3">
              <Link
                to={page.serviceHubUrl}
                className="inline-flex items-center gap-1.5 text-sm text-primary font-semibold hover:underline"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                {page.serviceHubLabel}
              </Link>
              <Link
                to={page.locationHubUrl}
                className="inline-flex items-center gap-1.5 text-sm text-primary font-semibold hover:underline"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                All scaffolding in {page.locationHubLabel}
              </Link>
              <Link
                to="/scaffolding-prices-kent"
                className="inline-flex items-center gap-1.5 text-sm text-primary font-semibold hover:underline"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                Scaffolding price guide
              </Link>
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section id="contact" className="py-14 bg-background border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <h2
                  className="text-3xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Get a Free Quote
                </h2>
                <p className="text-muted-foreground mb-6">
                  Call 07956 491594 or complete the form. Free site surveys and written quotations. Same-day response on most enquiries.
                </p>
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
