import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_in_sidcup } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-sidcup';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

export default function ScaffoldingInSidcup() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_sidcup.metaTitle}</title>
        <meta name="description" content={scaffolding_in_sidcup.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_in_sidcup.metaTitle} />
        <meta property="og:description" content={scaffolding_in_sidcup.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ImageObject',
          '@id': `${pageUrl}#roofing-image`,
          url: `${siteUrl}/airo-assets/images/pages/sidcup/roofing-tiling-bexley-lane`,
          contentUrl: `${siteUrl}/airo-assets/images/pages/sidcup/roofing-tiling-bexley-lane`,
          name: 'Scaffolding for roofing and tiling on Bexley Lane, Sidcup',
          description: 'Scaffolding erected for a roofing and tiling project on Bexley Lane, Sidcup by All Scaffolding Services Kent Ltd.',
          representativeOfPage: true,
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <h1 className="sr-only">{scaffolding_in_sidcup.h1}</h1>
      <Tier1AreaPageTemplate
        content={scaffolding_in_sidcup}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Sidcup."
        region={{ label: 'South East London', href: '/scaffolding-south-east-london' }}
        datePublished="2026-09-23"
        dateModified="2026-09-28"
        afterHero={
          <>
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_sidcup.geoSearchHeading}
                </h2>
                <div className="space-y-4">
                  {scaffolding_in_sidcup.geoSearchBody.map((para, i) => (
                    <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
                  ))}
                </div>
              </div>
            </section>
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_sidcup.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_sidcup.renewablesBody1}</p>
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
      />

      {/* Local project example — Bexley Lane, Sidcup */}
      <section className="bg-card py-xxl" aria-label="Local project example">
        <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-lg">
            Roofing &amp; Vertical Tiling Access Scaffolding in Sidcup
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-base items-start">
            <figure className="m-0">
              <img
                src="/airo-assets/images/pages/sidcup/roofing-tiling-bexley-lane"
                alt="Roofing and vertical tiling scaffolding in Sidcup on Bexley Lane"
                title="Roofing &amp; Tiling Scaffolding – Sidcup"
                width={800}
                height={600}
                loading="lazy"
                fetchPriority="auto"
                className="w-full h-auto rounded-sm object-cover"
              />
              <figcaption className="mt-2 text-sm text-muted-foreground">
                Roofing &amp; Vertical Tiling Access Scaffolding in Sidcup
              </figcaption>
            </figure>
            <div className="flex flex-col gap-base">
              <p className="text-muted-foreground leading-relaxed">
                Scaffolding erected at a residential property on Bexley Lane, Sidcup, to provide safe working access for roofing and vertical tiling works across the front elevation.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                The structure was arranged to give independent access to three distinct areas: the pitched front roof, the vertical tiled sections on the face of the building, and the tiled canopy above the entrance porch. Running these as a single tied scaffold — rather than separate lifts — meant the contractor could move between roof and wall without repositioning equipment, keeping the programme on track.
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Location:</span> Bexley Lane, Sidcup, DA14
              </p>
              <p className="text-muted-foreground leading-relaxed text-sm">
                If you need <a href="/scaffolding-for-roofers" className="text-primary underline underline-offset-2 hover:no-underline">roofing access scaffolding</a> or tiling scaffolding in Sidcup, call us on <a href="tel:07956491594" className="text-primary underline underline-offset-2 hover:no-underline">07956 491594</a> for a free, no-obligation quotation.
              </p>
            </div>
          </div>
        </div>
      </section>

        {/* ── Costs, permits & services ── */}
        <section className="py-10 bg-background border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-4">Costs, permits &amp; services</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Link
                to="/guides/scaffolding-costs-and-permit-rules-kent"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Kent &amp; SE London Costs &amp; Permit Rules</p>
                <p className="text-xs text-muted-foreground">Council permit requirements and typical scaffolding costs across Kent and South East London.</p>
              </Link>
              <Link
                to="/domestic-scaffolding"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Domestic Scaffolding</p>
                <p className="text-xs text-muted-foreground">Roof, chimney, extension and loft conversion scaffolding for homeowners.</p>
              </Link>
              <Link
                to="/commercial-scaffolding"
                className="bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors group"
              >
                <p className="font-bold text-foreground text-sm mb-1 group-hover:text-primary transition-colors">Commercial Scaffolding</p>
                <p className="text-xs text-muted-foreground">Accredited scaffolding for commercial, industrial and managed properties.</p>
              </Link>
            </div>
          </div>
        </section>
    </>
  );
}
