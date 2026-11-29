import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_in_bromley } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-bromley';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

export default function ScaffoldingInBromley() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_bromley.metaTitle}</title>
        <meta name="description" content={scaffolding_in_bromley.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_in_bromley.metaTitle} />
        <meta property="og:description" content={scaffolding_in_bromley.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ImageObject',
          '@id': `${pageUrl}#chimney-image`,
          url: `${siteUrl}/airo-assets/images/pages/bromley/chimney-scaffolding`,
          contentUrl: `${siteUrl}/airo-assets/images/pages/bromley/chimney-scaffolding`,
          name: 'Chimney scaffolding on a residential property in Bromley',
          description: 'Scaffolding erected around a chimney stack on a residential rooftop in Bromley by All Scaffolding Services Kent Ltd.',
          representativeOfPage: true,
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <h1 className="sr-only">{scaffolding_in_bromley.h1}</h1>
      <Tier1AreaPageTemplate
        content={scaffolding_in_bromley}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Bromley."
        region={{ label: 'South East London', href: '/scaffolding-south-east-london' }}
        datePublished="2026-09-23"
        dateModified="2026-09-28"
        afterHero={
          <>
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_bromley.geoSearchHeading}
                </h2>
                <div className="space-y-4">
                  {scaffolding_in_bromley.geoSearchBody.map((para, i) => (
                    <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
                  ))}
                </div>
              </div>
            </section>
            {/* ── Hyper-local proof: LBB permits, gantry rules, temp roofs, ULEZ ── */}
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  Scaffolding in Bromley — permits, gantries, and Victorian properties
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  The London Borough of Bromley issues pavement licences and temporary highway occupation permits for scaffolding that stands on or projects over a public footway. Town-centre locations — particularly around Bromley High Street, Market Square, and the Glades — have strict pedestrian gantry requirements: overhead protection fans, safety lighting, and minimum clear headroom of 2.4 metres must be maintained at all times. We manage the LBB licence application on your behalf and design the gantry to meet the borough's current requirements.
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  The BR1 and BR2 postcodes contain a high proportion of Victorian and Edwardian properties — terraced streets in Bromley town, Shortlands, and Bickley, and larger detached and semi-detached houses in Sundridge, Plaistow, and the surrounding roads. Many of these properties are candidates for temporary tin roof systems during re-roofing works, particularly where the project is expected to run over multiple days and the interior fabric needs to be protected from weather. Our ULEZ-compliant fleet means we can access all areas of the London Borough of Bromley without surcharge.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>London Borough of Bromley highway permits</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">We manage LBB pavement licence and temporary highway occupation applications on your behalf, including gantry design to meet the borough's pedestrian protection requirements.</p>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Temporary roofs for Victorian &amp; Edwardian properties</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">For re-roofing projects on older properties across BR1 and BR2, we provide temporary tin roof systems that keep the building weathertight throughout the works.</p>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Strict town-centre pedestrian gantry rules</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Bromley High Street and Market Square require overhead protection fans, safety lighting, and minimum 2.4m clear headroom. We design to these requirements as standard.</p>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>ULEZ-compliant fleet</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Our vehicles meet ULEZ standards, so we can access all areas of the London Borough of Bromley without surcharge or restriction.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_bromley.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_bromley.renewablesBody1}</p>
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
        beforeContact={
          <section className="py-12 bg-card border-t border-border">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="border border-border rounded-lg overflow-hidden">
                <div className="bg-primary px-6 py-4">
                  <h2
                    className="text-base font-extrabold text-primary-foreground"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Typical 2026 Scaffolding Guide Prices (4–6 Week Hire, ex. VAT)
                  </h2>
                </div>
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-border">
                    <tr className="hover:bg-muted/40 transition-colors">
                      <td className="px-6 py-3 font-semibold text-foreground">Chimney Stack Access</td>
                      <td className="px-6 py-3 text-muted-foreground text-right">£550 – £850</td>
                    </tr>
                    <tr className="hover:bg-muted/40 transition-colors">
                      <td className="px-6 py-3 font-semibold text-foreground">Single Elevation Access</td>
                      <td className="px-6 py-3 text-muted-foreground text-right">£650 – £950</td>
                    </tr>
                    <tr className="hover:bg-muted/40 transition-colors">
                      <td className="px-6 py-3 font-semibold text-foreground">Conservatory Bridge</td>
                      <td className="px-6 py-3 text-muted-foreground text-right">£850 – £1,350</td>
                    </tr>
                    <tr className="hover:bg-muted/40 transition-colors">
                      <td className="px-6 py-3 font-semibold text-foreground">3-Bed Semi-Detached Wrap</td>
                      <td className="px-6 py-3 text-muted-foreground text-right">£1,150 – £1,650</td>
                    </tr>
                  </tbody>
                </table>
                <div className="px-6 py-4 border-t border-border">
                  <a
                    href="/scaffolding-prices-kent"
                    className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
                  >
                    View Full 2026 Price Guide &amp; Permit Rules →
                  </a>
                </div>
              </div>
            </div>
          </section>
        }
      />

      {/* Chimney scaffolding project example — Bromley */}
      <section className="bg-card py-xxl" aria-label="Chimney scaffolding project example">
        <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-lg">
            Chimney Scaffolding in Bromley
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-base items-start">
            <figure className="m-0">
              <img
                src="/airo-assets/images/pages/bromley/chimney-scaffolding"
                alt="Chimney scaffolding in Bromley providing safe roof-level access to a chimney stack"
                title="Chimney Scaffolding Bromley"
                width={800}
                height={600}
                loading="lazy"
                fetchPriority="auto"
                className="w-full h-auto rounded-sm object-cover"
              />
              <figcaption className="mt-2 text-sm text-muted-foreground">
                Chimney scaffolding on a residential property in Bromley — a genuine job carried out by our team.
              </figcaption>
            </figure>
            <div className="flex flex-col gap-base">
              <p className="text-muted-foreground leading-relaxed">
                Chimney scaffolding erected on a residential property in Bromley, providing safe working access at roof level to the chimney stack. The structure gives the contractor a stable platform for repointing, pot replacement or other chimney repairs without loading the roof covering.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                The London Borough of Bromley has a large number of Victorian, Edwardian and 1930s properties where chimney stacks are a regular maintenance requirement. We design each chimney scaffold around the specific property — taking into account roof pitch, chimney height and position, and any access restrictions around the site.
              </p>
              <p className="text-muted-foreground leading-relaxed text-sm">
                For <a href="/chimney-scaffolding" className="text-primary underline underline-offset-2 hover:no-underline">chimney scaffolding in Bromley</a>, call us on <a href="tel:07956491594" className="text-primary underline underline-offset-2 hover:no-underline">07956 491594</a> for a free, no-obligation quotation.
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
