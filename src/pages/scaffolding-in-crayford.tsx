import { Helmet } from '@dr.pogodin/react-helmet';
import { scaffolding_in_crayford } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-crayford';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}/assets/images/ca305c8bc3a4aaf56a2c9eb13702b2b7.jpg`;

const crayfordJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: 'Scaffolding in Crayford DA1 | All Scaffolding Services Kent',
      description:
        'Scaffolding contractor in Crayford, DA1. Domestic, commercial & roofing scaffolding. Constructionline Gold, Achilles accreditation. Free quotes — 07956 491594.',
      datePublished: '2026-09-17',
      dateModified: '2026-09-28',
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      image: ogImage,
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: siteUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'South East London',
          item: `${siteUrl}/scaffolding-south-east-london`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Crayford',
          item: pageUrl,
        },
      ],
    },
    {
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: 'Scaffolding Services in Crayford',
      provider: { '@id': `${siteUrl}/#organization` },
      areaServed: {
        '@type': 'Place',
        name: 'Crayford',
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: 'London Borough of Bexley',
        },
      },
      description:
        'Domestic and commercial scaffolding in Crayford DA1. Specialists in low-lying river basin geotechnics, sole board and spreader plate load distribution, birdcage scaffold structures for Stadium Way and Greyhound Way trade premises, and CDM/RAMS-compliant site access configurations.',
      serviceType: 'Scaffolding',
    },
  ],
};

export default function ScaffoldingInCrayford() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_crayford.metaTitle}</title>
        <meta name="description" content={scaffolding_in_crayford.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(crayfordJsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <Tier1AreaPageTemplate
        content={scaffolding_in_crayford}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Crayford."
        region={{ label: 'South East London', href: '/scaffolding-south-east-london' }}
        datePublished="2026-09-17"
        dateModified="2026-09-28"
        afterHero={
          <>
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_crayford.geoSearchHeading}
                </h2>
                <div className="space-y-4">
                  {scaffolding_in_crayford.geoSearchBody.map((para, i) => (
                    <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
                  ))}
                </div>
              </div>
            </section>
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_crayford.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_crayford.renewablesBody1}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <a href="/solar-panel-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Solar Panel Scaffolding</span>
                    <span className="text-xs text-muted-foreground">Safe roof-level access for solar PV installations</span>
                  </a>
                  <a href="/heat-pump-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>Heat Pump Scaffolding</span>
                    <span className="text-xs text-muted-foreground">Access scaffolding for air source heat pump installations</span>
                  </a>
                  <a href="/external-cavity-wall-insulation-scaffolding" className="flex flex-col gap-1 border border-border rounded px-4 py-4 hover:border-primary transition-colors group">
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors" style={{ fontFamily: 'var(--font-heading)' }}>EWI Scaffolding</span>
                    <span className="text-xs text-muted-foreground">Wide platforms and loading bays for external wall insulation</span>
                  </a>
                </div>
              </div>
            </section>
          </>
        }
        afterHighways={<NearbyAreasSection currentArea="Crayford" areas={[
          { label: 'Dartford', href: '/scaffolding-dartford' },
          { label: 'Bexleyheath', href: '/scaffolding-in-bexleyheath' },
          { label: 'Barnehurst', href: '/scaffolding-in-barnehurst' },
          { label: 'Slade Green', href: '/scaffolding-in-slade-green' },
        ]} />}
      />
    </>
  );
}