// seo-title: Scaffolding Dartford | All Scaffolding Services Kent Ltd
// seo-description: Professional scaffolding in Dartford. Domestic, commercial and industrial. Free site survey. Call 07956 491594.
// seo-h1: Scaffolding in Dartford

import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { scaffolding_in_dartford } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import { Link } from 'react-router';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-dartford';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

export default function ScaffoldingDartford() {
  return (
    <>
      <h1 className="sr-only">{scaffolding_in_dartford.h1}</h1>
      <Helmet>
        <title>{scaffolding_in_dartford.metaTitle}</title>
        <meta name="description" content={scaffolding_in_dartford.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_in_dartford.metaTitle} />
        <meta property="og:description" content={scaffolding_in_dartford.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>
      <Tier1AreaPageTemplate
        content={scaffolding_in_dartford}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Dartford."
        region={{ label: 'Kent', href: '/scaffolding-kent' }}
        datePublished="2026-09-17"
        dateModified="2026-10-01"
        afterHero={
          <>
            {/* ── Core trade & specialist scaffolding ── */}
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Core trade & specialist scaffolding
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  We work directly with local developers, roofing contractors, bricklayers and
                  homeowners throughout Dartford, providing reliable scaffolding with rapid
                  mobilisation where required. Dartford is our base; we also cover the wider{' '}
                  <Link to="/scaffolding-kent" className="text-primary hover:underline font-medium">
                    scaffolding across Kent
                  </Link>{' '}
                  area for contractors and clients who need consistent coverage across the county.
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  Our Dartford base puts us within easy reach of the surrounding area. We regularly
                  work in{' '}
                  <Link to="/scaffolding-in-gravesend" className="text-primary hover:underline font-medium">
                    Gravesend
                  </Link>{' '}
                  and{' '}
                  <Link to="/scaffolding-in-swanley" className="text-primary hover:underline font-medium">
                    Swanley
                  </Link>{' '}
                  for both domestic and trade customers, and we cover{' '}
                  <Link to="/scaffolding-in-erith" className="text-primary hover:underline font-medium">
                    Erith
                  </Link>{' '}
                  and the DA8 corridor for commercial and residential projects along the Thames-side
                  industrial and residential belt.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-background border border-border rounded p-5">
                    <h3
                      className="text-sm font-bold text-foreground mb-2"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      <Link to="/scaffolding-for-roofers" className="text-primary hover:underline">
                        Scaffolding for Roofers
                      </Link>
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Trade scaffolding setups providing secure, fully guarded perimeter access for
                      roof replacements, tile repairs and roofing work.
                    </p>
                  </div>
                  <div className="bg-background border border-border rounded p-5">
                    <h3
                      className="text-sm font-bold text-foreground mb-2"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      <Link
                        to="/scaffolding-for-loft-conversions"
                        className="text-primary hover:underline"
                      >
                        Scaffolding for Loft Conversions
                      </Link>
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Safe access platforms for loft conversions and dormer extensions, including
                      spanning beam solutions where required.
                    </p>
                  </div>
                  <div className="bg-background border border-border rounded p-5">
                    <h3
                      className="text-sm font-bold text-foreground mb-2"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      <Link to="/temporary-roof-systems" className="text-primary hover:underline">
                        Temporary Roof Systems
                      </Link>
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Weatherproof temporary roof systems using suitable corrugated iron or system
                      roof coverings to protect exposed structural work and re-roofing projects.
                    </p>
                  </div>
                  <div className="bg-background border border-border rounded p-5">
                    <h3
                      className="text-sm font-bold text-foreground mb-2"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      <Link to="/scaffold-for-bricklayers" className="text-primary hover:underline">
                        Scaffolding for Bricklayers
                      </Link>
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Progressive masonry lifts designed to provide safe working platforms and
                      appropriate working access for bricklaying projects.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── Local project highlight ── */}
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Recent scaffolding projects in Dartford
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  Our Dartford work spans the full range — from licensed highway gantries in the town centre to tight Victorian terrace access and phased new-build lifts across Ebbsfleet and Stone. Here are three recent examples.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="bg-card border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <p className="text-primary text-xs font-bold uppercase tracking-wider mb-2">Dartford Town Centre</p>
                    <h3
                      className="text-foreground font-bold text-base mb-3"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      Commercial Highway Gantry
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Licensed public footway gantry with overhead protection fan, safety lighting, and debris netting for structural facade repairs on a town-centre retail unit. Full Kent County Council highway permit — typical KCC turnaround for Dartford is 5–10 working days — TG20:21 handover, and weekly statutory inspections throughout.
                    </p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <p className="text-primary text-xs font-bold uppercase tracking-wider mb-2">East Hill, DA1</p>
                    <h3
                      className="text-foreground font-bold text-base mb-3"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      Tight Victorian Terrace Access
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Full perimeter scaffold on a mid-terrace Victorian property near East Hill with no side access. Lattice beam bridging over the rear conservatory and a walk-through portal frame at the front to keep the shared footway clear. Erected in a single day with 24/7 emergency call-out cover maintained throughout the hire period across DA1 and DA2.
                    </p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <p className="text-primary text-xs font-bold uppercase tracking-wider mb-2">Ebbsfleet & Stone</p>
                    <h3
                      className="text-foreground font-bold text-base mb-3"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      Phased New-Build Lifts
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Multi-phase new-build scaffolding across a residential development at Ebbsfleet and Stone, with lifts raised in sequence to match the build programme. Bricklayer platforms, loading bays, and independent tied scaffolding adapted at each phase — coordinated directly with the principal contractor's site manager.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── Geographic search coverage ── */}
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_in_dartford.geoSearchHeading}
                </h2>
                <div className="space-y-5">
                  <p className="text-muted-foreground text-base leading-relaxed">
                    {scaffolding_in_dartford.geoSearchParas[0]}
                  </p>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    {scaffolding_in_dartford.geoSearchParas[1]}
                  </p>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    {scaffolding_in_dartford.geoSearchParas[2]}
                  </p>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    {scaffolding_in_dartford.geoSearchParas[3]}
                  </p>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    {scaffolding_in_dartford.geoSearchParas[4]}
                  </p>
                </div>
                <p className="text-muted-foreground text-base leading-relaxed mt-5">
                  Beyond Dartford itself, we cover the wider DA postcode area and the South East
                  London border. Customers in{' '}
                  <Link to="/scaffolding-in-crayford" className="text-primary hover:underline font-medium">
                    Crayford
                  </Link>{' '}
                  and{' '}
                  <Link to="/scaffolding-in-sidcup" className="text-primary hover:underline font-medium">
                    Sidcup
                  </Link>{' '}
                  are within our regular working area, as are homeowners and contractors in{' '}
                  <Link to="/scaffolding-in-bromley" className="text-primary hover:underline font-medium">
                    Bromley
                  </Link>{' '}
                  and the surrounding BR postcodes.
                </p>
                <div className="mt-8 pt-6 border-t border-border">
                  <p className="text-muted-foreground text-sm mb-4">
                    Specialist scaffolding services available across the Dartford area:
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { label: 'Solar Panel Scaffolding', href: '/solar-panel-scaffolding' },
                      { label: 'Heat Pump Scaffolding', href: '/heat-pump-scaffolding' },
                      { label: 'External Wall Insulation Scaffolding', href: '/external-cavity-wall-insulation-scaffolding' },
                      { label: 'Rendering Scaffolding', href: '/rendering-scaffolding' },
                      { label: 'Cladding & Facade Scaffolding', href: '/cladding-facade-scaffolding' },
                      { label: 'Window Installation Scaffolding', href: '/window-installation-glazing-scaffolding' },
                      { label: 'New Build & Developer Scaffolding', href: '/new-build-developer-scaffolding' },
                      { label: 'Chimney Scaffolding', href: '/chimney-scaffolding' },
                    ].map((s) => (
                      <li key={s.href}>
                        <Link
                          to={s.href}
                          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 group-hover:scale-125 transition-transform" />
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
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
          <NearbyAreasSection currentArea="Dartford" areas={[
          { label: 'Gravesend', href: '/scaffolding-in-gravesend' },
          { label: 'Swanley', href: '/scaffolding-in-swanley' },
          { label: 'Erith', href: '/scaffolding-in-erith' },
          { label: 'Northfleet', href: '/scaffolding-in-northfleet' },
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