import { Helmet } from '@dr.pogodin/react-helmet';
import { Phone } from 'lucide-react';
import { Link } from 'react-router';
import { scaffolding_in_medway } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-medway';
const siteUrl = 'https://allscaff.uk';

const serviceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${siteUrl}/scaffolding-in-medway#service`,
  name: 'Scaffolding Services in Medway',
  description:
    'Professional scaffolding services across the Medway towns — Rochester, Chatham, Gillingham, Strood and Rainham — for domestic, commercial and trade customers.',
  provider: {
    '@type': 'LocalBusiness',
    '@id': `${siteUrl}/#organization`,
  },
  areaServed: {
    '@type': 'AdministrativeArea',
    name: 'Medway',
  },
  serviceType: 'Scaffolding',
};

const medwayCtaSection = (
  <>
    {/* ── Town-level body prose ── */}
    <section className="py-14 bg-card border-b border-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
        <h2
          className="text-2xl md:text-3xl font-extrabold text-foreground mb-4"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          Scaffolding across the Medway towns
        </h2>
        <p className="text-muted-foreground text-base leading-relaxed mb-4">
          The Medway towns — Rochester, Chatham, Gillingham, Strood and Rainham — form the largest urban area in Kent and represent a significant part of our regular working area. Our base in Hextable, Swanley is well placed for the full Medway area, and we work across all five towns and the surrounding communities on a consistent basis.
        </p>
        <p className="text-muted-foreground text-base leading-relaxed">
          We have dedicated pages for{' '}
          <Link to="/scaffolding-in-chatham" className="text-primary hover:underline font-medium">
            scaffolding in Chatham
          </Link>
          ,{' '}
          <Link to="/scaffolding-in-gillingham" className="text-primary hover:underline font-medium">
            scaffolding in Gillingham
          </Link>{' '}
          and{' '}
          <Link to="/scaffolding-in-rochester" className="text-primary hover:underline font-medium">
            scaffolding in Rochester
          </Link>{' '}
          with local project information, coverage details and contact options for each town.
        </p>
      </div>
    </section>

    {/* ── CTA bar ── */}
    <section className="py-10 bg-primary border-b border-primary/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-primary-foreground font-bold text-xl md:text-2xl mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
          Need Scaffolding in Medway?
        </p>
        <p className="text-primary-foreground/90 text-sm md:text-base mb-6 max-w-2xl">
          Call All Scaffolding Services Kent Ltd on <a href="tel:07956491594" className="font-bold underline underline-offset-2">07956 491594</a> to discuss your scaffolding requirements across Medway — Rochester, Chatham, Gillingham, Strood and Rainham.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="tel:07956491594"
            className="inline-flex items-center justify-center gap-2 bg-primary-foreground text-primary font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary-foreground/90 transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>Call 07956 491594</span>
          </a>
          <Link
            to="/scaffolding-in-chatham"
            className="inline-flex items-center justify-center border border-primary-foreground/40 text-primary-foreground font-semibold px-6 py-3.5 rounded text-sm hover:border-primary-foreground transition-colors"
          >
            Scaffolding in Chatham
          </Link>
          <Link
            to="/scaffolding-in-gillingham"
            className="inline-flex items-center justify-center border border-primary-foreground/40 text-primary-foreground font-semibold px-6 py-3.5 rounded text-sm hover:border-primary-foreground transition-colors"
          >
            Scaffolding in Gillingham
          </Link>
          <Link
            to="/scaffolding-in-rochester"
            className="inline-flex items-center justify-center border border-primary-foreground/40 text-primary-foreground font-semibold px-6 py-3.5 rounded text-sm hover:border-primary-foreground transition-colors"
          >
            Scaffolding in Rochester
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default function ScaffoldingInMedway() {
  return (
    <>
      <h1 className="sr-only">{scaffolding_in_medway.h1}</h1>
      <Helmet>
        <title>{scaffolding_in_medway.metaTitle}</title>
        <meta name="description" content={scaffolding_in_medway.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/${slug}`} />
        <meta property="og:image" content={`${siteUrl}/assets/images/ca305c8bc3a4aaf56a2c9eb13702b2b7.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`${siteUrl}/assets/images/ca305c8bc3a4aaf56a2c9eb13702b2b7.jpg`} />
        <script type="application/ld+json">{JSON.stringify(serviceJsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <Tier1AreaPageTemplate
        content={scaffolding_in_medway}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Medway."
        region={{ label: 'Kent', href: '/scaffolding-kent' }}
        datePublished="2026-09-17"
        dateModified="2026-09-26"
        afterHero={medwayCtaSection}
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
          <NearbyAreasSection currentArea="Medway" areas={[
          { label: 'Rochester', href: '/scaffolding-in-rochester' },
          { label: 'Chatham', href: '/scaffolding-in-chatham' },
          { label: 'Gillingham', href: '/scaffolding-in-gillingham' },
          { label: 'Strood', href: '/scaffolding-in-strood' },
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