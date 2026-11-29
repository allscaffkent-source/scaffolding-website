import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { scaffolding_in_gravesend } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import { Link } from 'react-router';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-gravesend';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

export default function ScaffoldingInGravesend() {
  return (
    <>
      <h1 className="sr-only">{scaffolding_in_gravesend.h1}</h1>
      <Helmet>
        <title>{scaffolding_in_gravesend.metaTitle}</title>
        <meta name="description" content={scaffolding_in_gravesend.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_in_gravesend.metaTitle} />
        <meta property="og:description" content={scaffolding_in_gravesend.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>
      <Tier1AreaPageTemplate
        content={scaffolding_in_gravesend}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Gravesend."
        region={{ label: 'Kent', href: '/scaffolding-kent' }}
        datePublished="2026-09-17"
        dateModified="2026-09-28"
        afterHero={
          <>
            {/* ── Geographic search coverage ── */}
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_in_gravesend.geoSearchHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  {scaffolding_in_gravesend.geoSearchParas[0]}
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  {scaffolding_in_gravesend.geoSearchParas[1]}
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  {scaffolding_in_gravesend.geoSearchParas[2]}
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  {scaffolding_in_gravesend.geoSearchParas[3]}
                </p>
                <p className="text-muted-foreground text-base leading-relaxed">
                  {scaffolding_in_gravesend.geoSearchParas[4]}
                </p>
              </div>
            </section>

            {/* ── Solar, heat pump and EWI scaffolding ── */}
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-6"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_in_gravesend.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  {scaffolding_in_gravesend.renewablesBody1}
                </p>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Link
                    to="/solar-panel-scaffolding"
                    className="flex items-center gap-3 bg-card border border-border rounded p-4 hover:border-primary transition-colors group"
                  >
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary text-primary-foreground text-xs font-bold">☀</span>
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Solar Panel Scaffolding</span>
                  </Link>
                  <Link
                    to="/heat-pump-scaffolding"
                    className="flex items-center gap-3 bg-card border border-border rounded p-4 hover:border-primary transition-colors group"
                  >
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary text-primary-foreground text-xs font-bold">♨</span>
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Heat Pump Scaffolding</span>
                  </Link>
                  <Link
                    to="/external-cavity-wall-insulation-scaffolding"
                    className="flex items-center gap-3 bg-card border border-border rounded p-4 hover:border-primary transition-colors group"
                  >
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary text-primary-foreground text-xs font-bold">🏠</span>
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">EWI Scaffolding</span>
                  </Link>
                </div>
              </div>
            </section>
          </>
        }
        afterHighways={<>
          <>{/* ── Costs, permits & services ── */}
            <section className="py-10 bg-background border-t border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Costs, permits &amp; services</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <Link to="/guides/scaffolding-costs-and-permit-rules-kent" className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group">
                    <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Kent &amp; SE London Costs &amp; Permit Rules</p>
                    <p className="text-xs text-muted-foreground">Council permit requirements and typical scaffolding costs across Kent and South East London.</p>
                  </Link>
                  <Link to="/domestic-scaffolding" className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group">
                    <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Domestic Scaffolding</p>
                    <p className="text-xs text-muted-foreground">Roof, chimney, extension and loft conversion scaffolding for homeowners.</p>
                  </Link>
                  <Link to="/commercial-scaffolding" className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group">
                    <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Commercial Scaffolding</p>
                    <p className="text-xs text-muted-foreground">Accredited scaffolding for commercial, industrial and managed properties.</p>
                  </Link>
                </div>
              </div>
            </section>
          </>
          <NearbyAreasSection currentArea="Gravesend" areas={[
          { label: 'Northfleet', href: '/scaffolding-in-northfleet' },
          { label: 'Dartford', href: '/scaffolding-dartford' },
          { label: 'Swanscombe', href: '/scaffolding-in-swanscombe' },
          { label: 'Higham', href: '/scaffolding-in-higham' },
        ]} />
        </>}
      />
    </>
  );
}