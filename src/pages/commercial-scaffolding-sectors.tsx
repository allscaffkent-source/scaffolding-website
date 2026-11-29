import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { ChevronRight, CheckCircle2, Building2, Phone } from 'lucide-react';
import { commercial_sectors } from 'virtual:content';
import ContactForm from '@/components/allscaff/ContactForm';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/commercial-scaffolding-sectors`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

interface SectorGroup {
  heading: string;
  description: string;
  pages: { label: string; path: string; description: string }[];
}

const SECTOR_GROUPS: SectorGroup[] = [
  {
    heading: 'Principal contractors and main contractors',
    description: 'Scaffolding for principal contractors and main contractors on CDM-regulated projects across Kent and South East London.',
    pages: [
      { label: 'Scaffolding for main contractors', path: '/scaffolding-for-main-contractors', description: 'CDM 2015 compliant scaffolding for principal contractors — full documentation, RAMS, and handover certificates as standard.' },
      { label: 'Commercial scaffolding', path: '/commercial-scaffolding', description: 'Commercial scaffolding across Kent and South East London — new build, refurbishment, and maintenance.' },
      { label: 'Industrial scaffolding', path: '/industrial-scaffolding', description: 'Industrial scaffolding for factories, warehouses, utilities and plant — Constructionline Gold, SSIP accredited.' },
      { label: 'Commercial tender centre', path: '/commercial-tender-centre', description: 'Submit commercial scaffold tenders, PQQ packs and BOQ documents.' },
    ],
  },
  {
    heading: 'Property management and maintenance',
    description: 'Scaffolding for property managers, facilities managers, landlords and housing associations.',
    pages: [
      { label: 'Scaffolding for facilities managers', path: '/scaffolding-for-facilities-managers', description: 'Planned maintenance scaffolding for facilities managers — responsive, documented, and on programme.' },
      { label: 'Scaffolding for facilities management', path: '/scaffolding-for-facilities-management', description: 'Scaffolding integrated into planned preventative maintenance programmes.' },
      { label: 'Scaffolding for landlords', path: '/scaffolding-for-landlords', description: 'Scaffolding for landlords managing residential and commercial property portfolios.' },
      { label: 'Scaffolding for housing associations', path: '/scaffolding-for-housing-associations', description: 'Scaffolding for housing association planned maintenance, refurbishment and new build programmes.' },
      { label: 'Refurbishment scaffolding', path: '/refurbishment-scaffolding', description: 'Scaffolding for full building refurbishment — external envelope, roof, windows and cladding.' },
    ],
  },
  {
    heading: 'Public sector and specialist',
    description: 'Scaffolding for schools, care homes, churches and other public sector and specialist buildings.',
    pages: [
      { label: 'Scaffolding for schools', path: '/scaffolding-for-schools', description: 'Scaffolding for school refurbishment and maintenance — pedestrian protection, phased programmes, CDM compliant.' },
      { label: 'Scaffolding for care homes', path: '/scaffolding-for-care-homes', description: 'Scaffolding for care home refurbishment and maintenance — sensitive environments, minimal disruption.' },
      { label: 'Church scaffolding', path: '/church-scaffolding', description: 'Specialist scaffolding for church repairs, restoration and maintenance — listed buildings experience.' },
      { label: 'Scaffolding for maintenance contractors', path: '/scaffolding-for-maintenance-contractors', description: 'Scaffolding for maintenance contractors on planned and reactive maintenance programmes.' },
    ],
  },
  {
    heading: 'New build and development',
    description: 'Scaffolding for developers, self-builders and new build programmes.',
    pages: [
      { label: 'New build developer scaffolding', path: '/new-build-developer-scaffolding', description: 'Scaffolding for new build residential and commercial developments — programme-integrated, CDM compliant.' },
      { label: 'Scaffolding for industrial warehouses', path: '/scaffolding-for-industrial-warehouses', description: 'Scaffolding for warehouse construction, cladding and roof works.' },
      { label: 'Demolition scaffolding', path: '/demolition-scaffolding', description: 'Scaffolding for demolition works — debris netting, temporary enclosures, and pedestrian protection.' },
    ],
  },
];

const AREA_LINKS = [
  { label: 'Commercial scaffolding — Dartford', path: '/commercial-scaffolding-dartford' },
  { label: 'Commercial scaffolding — Gravesend', path: '/commercial-scaffolding-gravesend' },
  { label: 'Commercial scaffolding — Maidstone', path: '/commercial-scaffolding-maidstone' },
  { label: 'Commercial scaffolding — Medway', path: '/commercial-scaffolding-medway' },
  { label: 'Commercial scaffolding — Sevenoaks', path: '/commercial-scaffolding-sevenoaks' },
  { label: 'Commercial scaffolding — Bromley', path: '/commercial-scaffolding-bromley' },
  { label: 'Commercial scaffolding — Bexley', path: '/commercial-scaffolding-bexley' },
  { label: 'Commercial scaffolding — Sidcup', path: '/commercial-scaffolding-sidcup' },
  { label: 'Commercial scaffolding — Greenwich', path: '/commercial-scaffolding-greenwich' },
  { label: 'Commercial scaffolding — Lewisham', path: '/commercial-scaffolding-lewisham' },
  { label: 'Commercial scaffolding — Erith', path: '/commercial-scaffolding-erith' },
  { label: 'Commercial scaffolding — Welling', path: '/commercial-scaffolding-welling' },
  { label: 'Commercial scaffolding — Kent', path: '/commercial-scaffolding-kent' },
  { label: 'Commercial scaffolding — South East London', path: '/commercial-scaffolding-south-east-london' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: commercial_sectors.metaTitle,
      description: commercial_sectors.metaDesc,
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
        { '@type': 'ListItem', position: 2, name: 'Commercial Scaffolding', item: `${siteUrl}/commercial-scaffolding` },
        { '@type': 'ListItem', position: 3, name: 'Sectors', item: pageUrl },
      ],
    },
  ],
};

export default function CommercialScaffoldingSectorsPage() {
  return (
    <>
      <Helmet>
        <title>{commercial_sectors.metaTitle}</title>
        <meta name="description" content={commercial_sectors.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={commercial_sectors.metaTitle} />
        <meta property="og:description" content={commercial_sectors.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={commercial_sectors.metaTitle} />
        <meta name="twitter:description" content={commercial_sectors.metaDesc} />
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
              <li><Link to="/commercial-scaffolding" className="hover:text-primary transition-colors">Commercial Scaffolding</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground font-medium">Sectors</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {commercial_sectors.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight max-w-3xl">
              {commercial_sectors.h1}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-6">
              {commercial_sectors.intro}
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
              {commercial_sectors.credentials.map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Sector groups */}
        <section className="py-14 md:py-16 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {SECTOR_GROUPS.map((group) => (
              <div key={group.heading}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-7 h-7 rounded bg-primary/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold font-heading text-foreground">{group.heading}</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-5 ml-10">{group.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {group.pages.map((page) => (
                    <Link
                      key={page.path}
                      to={page.path}
                      className="group bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors flex flex-col"
                    >
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors mb-1.5">
                        {page.label}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed flex-1 mb-2">
                        {page.description}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary mt-auto">
                        View page <ChevronRight className="w-3 h-3" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Area links */}
        <section className="bg-card border-t border-border py-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-base font-bold font-heading text-foreground mb-4">Commercial scaffolding by area</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {AREA_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-center gap-1.5 text-xs text-foreground hover:text-primary transition-colors py-1"
                >
                  <ChevronRight className="w-3 h-3 text-primary shrink-0" />
                  <span>{link.label}</span>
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
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">Commercial scaffolding enquiry</p>
                <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
                  Get a quote for commercial scaffolding
                </h2>
                <p className="text-muted-foreground mb-6">
                  Contact All Scaffolding Services Kent Ltd to discuss your commercial scaffolding project. We carry out free site surveys and provide detailed quotations with full compliance documentation.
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
