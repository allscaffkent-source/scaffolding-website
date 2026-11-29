import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { ChevronRight, CheckCircle2, HardHat, Phone } from 'lucide-react';
import { industrial_hub } from 'virtual:content';
import ContactForm from '@/components/allscaff/ContactForm';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/industrial-scaffolding-hub`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

// ── All industrial area pages ──
const KENT_AREAS = [
  { label: 'Industrial scaffolding — Dartford', path: '/industrial-scaffolding-dartford' },
  { label: 'Industrial scaffolding — Gravesend', path: '/industrial-scaffolding-gravesend' },
  { label: 'Industrial scaffolding — Maidstone', path: '/industrial-scaffolding-maidstone' },
  { label: 'Industrial scaffolding — Medway', path: '/industrial-scaffolding-medway' },
  { label: 'Industrial scaffolding — Sevenoaks', path: '/industrial-scaffolding-sevenoaks' },
  { label: 'Industrial scaffolding — Swanley', path: '/industrial-scaffolding-swanley' },
  { label: 'Industrial scaffolding — Tonbridge', path: '/industrial-scaffolding-tonbridge' },
  { label: 'Industrial scaffolding — Tunbridge Wells', path: '/industrial-scaffolding-tunbridge-wells' },
  { label: 'Industrial scaffolding — Grays', path: '/industrial-scaffolding-grays' },
  { label: 'Industrial scaffolding — Thurrock', path: '/industrial-scaffolding-thurrock' },
];

const SEL_AREAS = [
  { label: 'Industrial scaffolding — Erith', path: '/industrial-scaffolding-erith' },
  { label: 'Industrial scaffolding — Bexley', path: '/industrial-scaffolding-bexley' },
  { label: 'Industrial scaffolding — Sidcup', path: '/industrial-scaffolding-sidcup' },
  { label: 'Industrial scaffolding — Crayford', path: '/industrial-scaffolding-crayford' },
  { label: 'Industrial scaffolding — Welling', path: '/industrial-scaffolding-welling' },
  { label: 'Industrial scaffolding — Bromley', path: '/industrial-scaffolding-bromley' },
  { label: 'Industrial scaffolding — Orpington', path: '/industrial-scaffolding-orpington' },
  { label: 'Industrial scaffolding — Chislehurst', path: '/industrial-scaffolding-chislehurst' },
  { label: 'Industrial scaffolding — Beckenham', path: '/industrial-scaffolding-beckenham' },
  { label: 'Industrial scaffolding — Blackheath', path: '/industrial-scaffolding-blackheath' },
  { label: 'Industrial scaffolding — Greenwich', path: '/industrial-scaffolding-greenwich' },
  { label: 'Industrial scaffolding — Lewisham', path: '/industrial-scaffolding-lewisham' },
  { label: 'Industrial scaffolding — Eltham', path: '/industrial-scaffolding-eltham' },
  { label: 'Industrial scaffolding — Croydon', path: '/industrial-scaffolding-croydon' },
  { label: 'Industrial scaffolding — Westminster', path: '/industrial-scaffolding-westminster' },
];

const SECTOR_PAGES = [
  { label: 'Industrial scaffolding (overview)', path: '/industrial-scaffolding' },
  { label: 'Scaffolding for industrial warehouses', path: '/scaffolding-for-industrial-warehouses' },
  { label: 'Commercial scaffolding', path: '/commercial-scaffolding' },
  { label: 'Scaffolding for main contractors', path: '/scaffolding-for-main-contractors' },
  { label: 'Scaffolding for facilities managers', path: '/scaffolding-for-facilities-managers' },
  { label: 'Scaffolding for facilities management', path: '/scaffolding-for-facilities-management' },
  { label: 'Refurbishment scaffolding', path: '/refurbishment-scaffolding' },
  { label: 'Commercial tender centre', path: '/commercial-tender-centre' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: industrial_hub.metaTitle,
      description: industrial_hub.metaDesc,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-11-25',
      dateModified: '2026-11-25',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Industrial Scaffolding', item: `${siteUrl}/industrial-scaffolding` },
        { '@type': 'ListItem', position: 3, name: 'Area Directory', item: pageUrl },
      ],
    },
  ],
};

export default function IndustrialScaffoldingHubPage() {
  return (
    <>
      <Helmet>
        <title>{industrial_hub.metaTitle}</title>
        <meta name="description" content={industrial_hub.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={industrial_hub.metaTitle} />
        <meta property="og:description" content={industrial_hub.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={industrial_hub.metaTitle} />
        <meta name="twitter:description" content={industrial_hub.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd).replace(/</g, '\\u003c')}
        </script>
      </Helmet>

      <main>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="bg-card border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li><Link to="/industrial-scaffolding" className="hover:text-primary transition-colors">Industrial Scaffolding</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground font-medium">Area Directory</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {industrial_hub.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight max-w-3xl">
              {industrial_hub.h1}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-6">
              {industrial_hub.intro}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Get a quote
                <ChevronRight className="w-4 h-4" />
              </a>
              <a
                href="tel:07956491594"
                className="inline-flex items-center gap-2 bg-card border border-border text-foreground px-5 py-2.5 rounded font-semibold text-sm hover:border-primary transition-colors"
              >
                <Phone className="w-4 h-4" />
                07956 491594
              </a>
            </div>
          </div>
        </section>

        {/* Credentials */}
        <section className="bg-primary py-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {industrial_hub.credentials.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Kent areas */}
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-7 h-7 rounded bg-primary/10 flex items-center justify-center shrink-0">
                <HardHat className="w-3.5 h-3.5 text-primary" />
              </div>
              <h2 className="text-xl font-bold font-heading text-foreground">Kent</h2>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{KENT_AREAS.length}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {KENT_AREAS.map((area) => (
                <Link
                  key={area.path}
                  to={area.path}
                  className="group flex items-center gap-2 bg-card border border-border rounded p-3 hover:border-primary transition-colors text-sm text-foreground hover:text-primary"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="font-medium">{area.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* South East London areas */}
        <section className="py-12 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-7 h-7 rounded bg-primary/10 flex items-center justify-center shrink-0">
                <HardHat className="w-3.5 h-3.5 text-primary" />
              </div>
              <h2 className="text-xl font-bold font-heading text-foreground">South East London</h2>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{SEL_AREAS.length}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SEL_AREAS.map((area) => (
                <Link
                  key={area.path}
                  to={area.path}
                  className="group flex items-center gap-2 bg-card border border-border rounded p-3 hover:border-primary transition-colors text-sm text-foreground hover:text-primary"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="font-medium">{area.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Sector pages */}
        <section className="py-10 bg-card border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-base font-bold font-heading text-foreground mb-4">Related sector pages</h2>
            <div className="flex flex-wrap gap-2">
              {SECTOR_PAGES.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="inline-flex items-center gap-1.5 text-xs font-medium bg-background border border-border text-foreground px-3 py-1.5 rounded hover:border-primary hover:text-primary transition-colors"
                >
                  <ChevronRight className="w-3 h-3 text-primary" />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 bg-background border-t border-border" id="contact">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">Industrial scaffolding enquiry</p>
                <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
                  Get a quote for industrial scaffolding
                </h2>
                <p className="text-muted-foreground mb-6">
                  Contact All Scaffolding Services Kent Ltd to discuss your industrial scaffolding project. We carry out free site surveys and provide detailed quotations with full compliance documentation.
                </p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p><span className="font-medium text-foreground">Phone:</span> <a href="tel:07956491594" className="hover:text-primary transition-colors">07956 491594</a></p>
                  <p><span className="font-medium text-foreground">Email:</span> <a href="mailto:enquiries@allscaff.uk" className="hover:text-primary transition-colors">enquiries@allscaff.uk</a></p>
                  <p className="text-xs text-muted-foreground">Mon–Sun, 06:30–20:00</p>
                </div>
              </div>
              <div><ContactForm /></div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
