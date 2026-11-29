import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { service_pages, roofer_scaffolding_kent } from 'virtual:content';
import { Phone, CheckCircle2 } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';

const siteUrl = 'https://allscaff.uk';
const page = service_pages.find((p) => p.slug === 'roofer-scaffolding-kent')!;

export default function RooferScaffoldingKentPage() {
  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href={`${siteUrl}/scaffolding-for-roofers`} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/scaffolding-for-roofers`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${siteUrl}/scaffolding-for-roofers#webpage`,
              name: page.metaTitle,
              url: `${siteUrl}/scaffolding-for-roofers`,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-09-08',
              dateModified: '2026-09-12',
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${siteUrl}/scaffolding-for-roofers#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
                { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: `${siteUrl}/scaffolding-for-roofers` },
              ],
            },
            {
              '@type': 'LocalBusiness',
              '@id': `${siteUrl}/#organization`,
              name: 'All Scaffolding Services Kent Ltd',
              url: siteUrl,
              telephone: '+447956491594',
              email: 'enquiries@allscaff.uk',
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'The Coach House, Lower Rd, Hextable',
                addressLocality: 'Swanley',
                postalCode: 'BR8 7RZ',
                addressCountry: 'GB',
              },
              openingHoursSpecification: [
                {
                  '@type': 'OpeningHoursSpecification',
                  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                  opens: '06:30',
                  closes: '20:00',
                },
              ],
              sameAs: [
                'https://www.facebook.com/250845948116658',
                'https://maps.google.com/maps?cid=13243803471925585921',
              ],
            },
          ],
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8"><ol className="flex items-center gap-2 text-xs text-muted-foreground"><li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li><li aria-hidden="true">/</li><li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li><li aria-hidden="true">/</li><li className="text-foreground font-medium">{page.breadcrumb}</li></ol></nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{page.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.h1}</h1>
              <p className="text-muted-foreground text-lg mb-8">{page.tagline}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Trade Enquiry</a>
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"><Phone className="w-4 h-4" />Call 07956 491594</a>
              </div>
            </div>
          </div>
        </section>
        <section className="py-16 bg-card border-b border-border"><div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"><div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} /><p className="text-muted-foreground text-base leading-relaxed">{page.intro}</p></div></section>
        {roofer_scaffolding_kent.sections.map((sec, i) => (<section key={i} className={`py-16 ${i % 2 === 0 ? 'bg-background' : 'bg-card'} border-b border-border`}><div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"><h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>{sec.heading}</h2><ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">{sec.items.map((item) => (<li key={item} className="flex items-start gap-2 text-muted-foreground text-sm"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" /><span>{item}</span></li>))}</ul></div></section>))}
        <section className="py-16 bg-primary"><div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"><h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Trusted by Roofing Contractors Across Kent & SE London</h2><ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">{roofer_scaffolding_kent.whyItems.map((item) => (<li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm"><CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" /><span>{item}</span></li>))}</ul></div></section>
        <section className="py-16 bg-background border-b border-border"><div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"><h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Areas We Serve</h2><p className="text-muted-foreground text-sm mb-6">We work with roofing contractors across Kent and South East London. Select your area for local information:</p><ul className="flex flex-wrap gap-3">{[{label:'Dartford',href:'/scaffolding-dartford'},{label:'Gravesend',href:'/scaffolding-in-gravesend'},{label:'Swanley',href:'/scaffolding-in-swanley'},{label:'Sevenoaks',href:'/scaffolding-in-sevenoaks'},{label:'Maidstone',href:'/scaffolding-in-maidstone'},{label:'Medway',href:'/scaffolding-in-medway'},{label:'Bromley',href:'/scaffolding-in-bromley'},{label:'Bexley',href:'/scaffolding-in-bexley'},{label:'Sidcup',href:'/scaffolding-in-sidcup'},{label:'Orpington',href:'/scaffolding-in-orpington'},{label:'Welling',href:'/scaffolding-in-welling'},{label:'Crayford',href:'/scaffolding-in-crayford'},{label:'Erith',href:'/scaffolding-in-erith'},{label:'Chislehurst',href:'/scaffolding-in-chislehurst'},{label:'South East London',href:'/scaffolding-south-east-london'}].map((area)=>(<li key={area.href}><Link to={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</Link></li>))}</ul></div></section>
        <section className="py-20 bg-card border-t border-border" id="contact"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="grid grid-cols-1 lg:grid-cols-2 gap-16"><div className="space-y-6"><span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Trade Enquiries</span><h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>{page.ctaHeading}</h2><p className="text-muted-foreground text-base leading-relaxed">Get in touch to discuss trade pricing, availability and long-term partnership arrangements.</p><div className="pt-4 border-t border-border space-y-4"><div className="flex items-center gap-3"><span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary"><Phone className="w-4 h-4 text-primary-foreground" /></span><div><p className="text-xs text-muted-foreground uppercase tracking-wider">Trade Line</p><a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a></div></div><WhatsAppCTA message="Hello, I am a roofer in Kent and would like to enquire about scaffolding." /></div></div><div><ContactForm /></div></div></div></section>
      </main>
    </>
  );
}
