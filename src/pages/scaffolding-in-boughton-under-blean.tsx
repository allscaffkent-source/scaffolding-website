import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { scaffolding_in_boughton_under_blean } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-boughton-under-blean';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

export default function ScaffoldingInBoughtonUnderBleanPage() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_boughton_under_blean.metaTitle}</title>
        <meta name="description" content={scaffolding_in_boughton_under_blean.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_in_boughton_under_blean.metaTitle} />
        <meta property="og:description" content={scaffolding_in_boughton_under_blean.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>
      <Tier1AreaPageTemplate
        content={scaffolding_in_boughton_under_blean}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Boughton under Blean."
        region={{ label: 'Kent', href: '/scaffolding-kent' }}
        datePublished="2026-11-25"
        dateModified="2026-11-25"
        afterHero={
          <>
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_boughton_under_blean.geoSearchHeading}
                </h2>
                <div className="space-y-4">
                  {scaffolding_in_boughton_under_blean.geoSearchBody.map((para, i) => (
                    <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
                  ))}
                </div>
              </div>
            </section>
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_boughton_under_blean.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_boughton_under_blean.renewablesBody1}</p>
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
        afterHighways={<NearbyAreasSection currentArea="Boughton under Blean" areas={[
          { label: 'Faversham', href: '/scaffolding-in-faversham' }, { label: 'Canterbury', href: '/scaffolding-in-canterbury' }, { label: 'Whitstable', href: '/scaffolding-in-whitstable' }, { label: 'Sittingbourne', href: '/scaffolding-in-sittingbourne' },
        ]} />}
      />
    </>
  );
}
