import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_in_sevenoaks } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-sevenoaks';
const siteUrl = 'https://allscaff.uk';

export default function ScaffoldingInSevenoaks() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_sevenoaks.metaTitle}</title>
        <meta name="description" content={scaffolding_in_sevenoaks.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/${slug}`} />
        <meta property="og:image" content={`${siteUrl}/assets/images/ca305c8bc3a4aaf56a2c9eb13702b2b7.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`${siteUrl}/assets/images/ca305c8bc3a4aaf56a2c9eb13702b2b7.jpg`} />
      </Helmet>
      <h1 className="sr-only">{scaffolding_in_sevenoaks.h1}</h1>
      <Tier1AreaPageTemplate
        content={scaffolding_in_sevenoaks}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Sevenoaks."
        region={{ label: 'Kent', href: '/scaffolding-kent' }}
        datePublished="2026-09-17"
        dateModified="2026-09-28"
        afterHero={
          <>
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_sevenoaks.geoSearchHeading}
                </h2>
                <div className="space-y-4">
                  {scaffolding_in_sevenoaks.geoSearchBody.map((para, i) => (
                    <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
                  ))}
                </div>
              </div>
            </section>

            {/* ── Hyper-local proof: conservation tie systems, chimney access, KCC road permits ── */}
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  Scaffolding in Sevenoaks — conservation areas, period properties, and KCC permits
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  The Sevenoaks district contains a significant number of conservation areas and listed buildings, particularly across TN13 and TN14. Period properties in Sevenoaks town, Otford, Kemsing, Westerham, and the surrounding villages require scaffolding tie systems that do not damage historic masonry or render — we use through-ties, reveal pins, and raker systems designed around the specific construction of the building, and we discuss the tie approach with the contractor before erection.
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  Chimney access is among the most common specialist scaffolding requirements across the Sevenoaks district. Many of the older properties in TN13 and TN14 have chimney stacks that need periodic repointing, flashing replacement, or pot replacement, and a properly designed chimney scaffold is essential for safe working at height. Where scaffolding must stand on or project over a public road or pavement, we manage the Kent County Council highway licence application on your behalf.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Heritage &amp; conservation-area tie systems</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Through-ties, reveal pins, and raker systems designed to avoid damage to historic masonry across conservation areas and listed buildings in TN13 and TN14.</p>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney access across TN13 &amp; TN14</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Specialist chimney scaffolding for repointing, flashing replacement, pot replacement, and chimney rebuilding on period properties across the Sevenoaks district.</p>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Kent County Council road permits</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Where scaffolding must stand on or project over a public road or pavement in the Sevenoaks district, we manage the KCC highway licence application on your behalf.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── Heritage and restoration scaffolding ── */}
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_sevenoaks.heritageHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_sevenoaks.heritageBody1}</p>
                <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_in_sevenoaks.heritageBody2}</p>
              </div>
            </section>

            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_sevenoaks.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_sevenoaks.renewablesBody1}</p>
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
        afterHighways={<>
          <>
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
          <NearbyAreasSection currentArea="Sevenoaks" areas={[
          { label: 'Otford', href: '/scaffolding-in-otford' },
          { label: 'Kemsing', href: '/scaffolding-in-kemsing' },
          { label: 'Westerham', href: '/scaffolding-in-westerham' },
          { label: 'Borough Green', href: '/scaffolding-in-borough-green' },
        ]} />
        </>}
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
    </>
  );
}