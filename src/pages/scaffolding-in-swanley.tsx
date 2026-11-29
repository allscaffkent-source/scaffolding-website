import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { scaffolding_in_swanley } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-swanley';
const siteUrl = 'https://allscaff.uk';

export default function ScaffoldingInSwanley() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_swanley.metaTitle}</title>
        <meta name="description" content={scaffolding_in_swanley.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/${slug}`} />
        <meta property="og:image" content={`${siteUrl}/assets/images/ca305c8bc3a4aaf56a2c9eb13702b2b7.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`${siteUrl}/assets/images/ca305c8bc3a4aaf56a2c9eb13702b2b7.jpg`} />
      </Helmet>
      <h1 className="sr-only">{scaffolding_in_swanley.h1}</h1>
      <Tier1AreaPageTemplate
        content={scaffolding_in_swanley}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Swanley."
        region={{ label: 'Kent', href: '/scaffolding-kent' }}
        datePublished="2026-09-17"
        dateModified="2026-09-28"
        afterHero={
          <>
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_swanley.geoSearchHeading}
                </h2>
                <div className="space-y-4">
                  {scaffolding_in_swanley.geoSearchBody.map((para, i) => (
                    <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
                  ))}
                </div>
              </div>
            </section>

            {/* ── Yard address / operating base ── */}
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_swanley.yardHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_swanley.yardBody1}</p>
                <p className="text-muted-foreground text-base leading-relaxed">{scaffolding_in_swanley.yardBody2}</p>
              </div>
            </section>

            {/* ── Hyper-local proof: yard base, rapid mobilisation, conservatory bridging, permits ── */}
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  Why our Hextable yard makes Swanley our fastest-response area
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  Our yard is on Lower Road, Hextable — less than two miles from Swanley town centre. That proximity means we can mobilise same-day across the BR8 postcode for urgent jobs: storm damage, emergency weather protection, or a contractor whose programme has moved forward. We keep materials loaded and ready, so when you call before 10am we can often be on site the same afternoon.
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  Swanley Village and the surrounding rural lanes present access conditions that differ from the main town. Narrow approach roads, older properties with irregular plot shapes, and gardens that back onto open land all require careful planning. We assess these sites individually and design the scaffold around the specific access available — including lattice beam bridging over conservatories where side access is restricted.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-card border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Same-day mobilisation across BR8</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Our Hextable yard puts us within minutes of Swanley, Hextable, Eynsford, and the surrounding BR8 villages. Urgent jobs can often be attended the same day.</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Conservatory bridging in Swanley Village</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Where side access is blocked by a conservatory, we use lattice beam bridging to span the obstruction and provide a continuous working platform without loading the glass roof.</p>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Sevenoaks District &amp; KCC permit support</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Where scaffolding must stand on or project over a public pavement, we manage the Sevenoaks District Council or Kent County Council highway licence application on your behalf.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_swanley.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_swanley.renewablesBody1}</p>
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
          <NearbyAreasSection currentArea="Swanley" areas={[
          { label: 'Dartford', href: '/scaffolding-dartford' },
          { label: 'Eynsford', href: '/scaffolding-in-eynsford' },
          { label: 'Hextable', href: '/scaffolding-in-hextable' },
          { label: 'Orpington', href: '/scaffolding-in-orpington' },
        ]} />
        </>}
      />
    </>
  );
}