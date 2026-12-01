import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { scaffolding_in_bexley, bexley_video_section } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';
import { Link } from 'react-router-dom';


const slug = 'scaffolding-in-bexley';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const VIDEO_SLOT = '/airo-assets/videos/pages/bexley/bexleyheath-pavement-project-video';

function BexleyheathProjectVideo() {
  return (
    <section
      className="bg-card border-b border-border py-xxl"
      aria-label="Real Bexleyheath project — scaffolding alongside a public pavement"
    >
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Header ── */}
        <div className="mb-10">
          <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
          <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-3">
            <span>{bexley_video_section.eyebrow}</span>
          </p>
          <h2
            className="text-2xl md:text-3xl font-extrabold text-foreground mb-4 leading-tight"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            <span>{bexley_video_section.heading}</span>
          </h2>
          <p className="text-muted-foreground text-base leading-relaxed max-w-3xl">
            <span>{bexley_video_section.intro}</span>
          </p>
        </div>

        {/* ── Two-column layout: video left, cards right ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10 items-start">

          {/* Left — video + caption */}
          <div>
            <div className="rounded-sm overflow-hidden border border-border bg-background">
              <video
                src={VIDEO_SLOT}
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-auto"
                aria-label="Scaffolding erected alongside a public pavement in Bexleyheath — completed project footage"
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mt-3">
              <span>{bexley_video_section.caption}</span>
            </p>
          </div>

          {/* Right — three explanation cards */}
          <div className="flex flex-col gap-5">
            {bexley_video_section.cards.map((card) => (
              <div key={card.id} className="bg-background border border-border rounded p-5">
                <h3
                  className="text-sm font-bold text-foreground mb-2 leading-snug"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  <span>{card.heading}</span>
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  <span>{card.body}</span>
                </p>
              </div>
            ))}
          </div>

        </div>

        {/* ── Closing contact prompt ── */}
        <p
          className="text-sm text-muted-foreground leading-relaxed border-l-2 pl-5 py-1"
          style={{ borderColor: 'hsl(var(--primary))' }}
        >
          <span>{bexley_video_section.closingPrompt}</span>{' '}
          <a href="#contact" className="text-primary font-semibold hover:underline">
            <span>{bexley_video_section.closingLinkText}</span>
          </a>
        </p>

      </div>
    </section>
  );
}

export default function ScaffoldingInBexley() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_bexley.metaTitle}</title>
        <meta name="description" content={scaffolding_in_bexley.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={scaffolding_in_bexley.metaTitle} />
        <meta property="og:description" content={scaffolding_in_bexley.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>
      <h1 className="sr-only">{scaffolding_in_bexley.h1}</h1>
      <Tier1AreaPageTemplate
        content={scaffolding_in_bexley}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Bexley."
        region={{ label: 'South East London', href: '/scaffolding-south-east-london' }}
        datePublished="2026-09-23"
        dateModified="2026-09-28"
        afterHero={
          <>
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_bexley.geoSearchHeading}
                </h2>
                <div className="space-y-4">
                  {scaffolding_in_bexley.geoSearchBody.map((para, i) => (
                    <p key={i} className="text-muted-foreground text-base leading-relaxed">{para}</p>
                  ))}
                </div>
              </div>
            </section>

            {/* ── Hyper-local proof: LBB pavement licences, protection fans, re-roofing wraps ── */}
            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  Scaffolding in Bexley — pavement licences, high-street protection, and residential re-roofing
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">
                  The London Borough of Bexley issues pavement licences for scaffolding that stands on or projects over a public footway. On the busy high streets of Bexleyheath and Sidcup, the borough requires overhead protection fans, safety lighting, and maintained pedestrian clearance — requirements we design to as standard and manage the licence application for on your behalf.
                </p>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  Residential re-roofing is among the most common scaffolding requirements across DA5, DA6, and DA7. The housing stock in Bexley, Welling, and Sidcup includes a high proportion of 1930s and post-war semi-detached and detached houses where full roof wraps — providing perimeter access at eaves level across all elevations — are the standard approach. We cover the full DA5, DA6, and DA7 postcode area for domestic and commercial scaffolding.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>London Borough of Bexley pavement licences</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">We manage LBB pavement licence applications on your behalf for scaffolding that occupies the public footway in Bexleyheath, Sidcup, Welling, and across the borough.</p>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>High-street protection fans in Bexleyheath &amp; Sidcup</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Busy high-street locations require overhead protection fans and safety lighting to maintain pedestrian safety. We design and erect these as standard for town-centre commercial projects.</p>
                  </div>
                  <div className="bg-background border border-border rounded-lg p-5" style={{ borderTop: '3px solid hsl(var(--primary))' }}>
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Residential re-roofing wraps across DA5, DA6 &amp; DA7</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">Full perimeter roof wraps for re-roofing projects on 1930s and post-war semi-detached and detached houses across Bexley, Welling, Sidcup, and the surrounding DA postcodes.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── Rendering scaffolding in Bexley ── */}
            <section className="py-16 bg-background border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_bexley.renderingHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-5">{scaffolding_in_bexley.renderingBody1}</p>
                <a
                  href="/rendering-scaffolding"
                  className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:underline"
                >
                  Rendering scaffolding — full service details →
                </a>
              </div>
            </section>

            <section className="py-16 bg-card border-b border-border">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  {scaffolding_in_bexley.renewablesHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed mb-8">{scaffolding_in_bexley.renewablesBody1}</p>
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
          <BexleyheathProjectVideo />
          <NearbyAreasSection currentArea="Bexley" areas={[
          { label: 'Bexleyheath', href: '/scaffolding-in-bexleyheath' },
          { label: 'Sidcup', href: '/scaffolding-in-sidcup' },
          { label: 'Albany Park', href: '/scaffolding-in-albany-park' },
          { label: 'Crayford', href: '/scaffolding-in-crayford' },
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
