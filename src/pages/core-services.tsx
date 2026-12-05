import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { core_services } from 'virtual:content';
import ContactForm from '@/components/allscaff/ContactForm';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { serviceCategories } from '@/lib/service-nav-data';

const siteUrl = 'https://allscaff.uk';

export default function CoreServicesPage() {
  return (
    <>
      <Helmet>
        <title>{core_services.metaTitle}</title>
        <meta name="description" content={core_services.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/core-services`} />
        <meta property="og:title" content={core_services.metaTitle} />
        <meta property="og:description" content={core_services.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/core-services`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={core_services.metaTitle} />
        <meta name="twitter:description" content={core_services.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${siteUrl}/core-services#webpage`,
              name: core_services.metaTitle,
              url: `${siteUrl}/core-services`,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-10-10',
              dateModified: '2026-10-10',
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${siteUrl}/core-services#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: core_services.breadcrumb, item: `${siteUrl}/core-services` },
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
        {/* ── Hero ── */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{core_services.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
                {core_services.eyebrow}
              </span>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {core_services.h1}
              </h1>
              <p className="text-muted-foreground text-lg mb-8">{core_services.intro}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
                >
                  Get a Free Quote
                </a>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── Service cards ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {core_services.services.map((service) => (
                <a
                  key={service.id}
                  href={service.href}
                  className="group flex flex-col bg-background border border-border rounded hover:border-primary transition-colors overflow-hidden no-underline"
                >
                  {/* Accent bar */}
                  <div className="h-1 w-full shrink-0" style={{ background: 'hsl(var(--primary))' }} />
                  <div className="flex flex-col flex-1 p-6 gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <h2
                        className="text-lg font-extrabold text-foreground group-hover:text-primary transition-colors leading-snug"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {service.heading}
                      </h2>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                      {service.body}
                    </p>
                    <span className="text-primary text-xs font-semibold mt-auto pt-2 group-hover:underline">
                      {service.label} →
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── Categorised service sections ── */}
        {serviceCategories.map((cat) => (
          <section
            key={cat.id}
            id={cat.anchor}
            className="py-14 bg-background border-b border-border scroll-mt-20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="w-10 h-1 mb-5" style={{ background: 'hsl(var(--primary))' }} />
              <h2
                className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {cat.heading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.links.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    className="group flex flex-col gap-2 bg-card border border-border rounded p-5 hover:border-primary transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {link.label}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                    </div>
                    <p className="text-muted-foreground text-xs leading-relaxed">{link.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* ── Trust strip ── */}
        <section className="py-12 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-xl md:text-2xl font-extrabold text-primary-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Why Choose All Scaffolding Services Kent Ltd?
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                'Constructionline Gold accredited',
                'Achilles SSIP accreditation',
                'CISRS card-holding scaffolders on every job',
                '£10 million public liability insurance',
                'Over 34 years of scaffolding industry experience',
                'Family-run — same management, same standards',
                'Free site visit and written quote',
                'Available 24 hours for emergencies',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
{/* Process, Comparison & FAQ */}
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">
 {/* Process Section */}
 <section className="scaff-process-section">
 <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
 How Our Scaffolding Process Works
 </h2>
 <p className="text-muted-foreground text-base mb-8">
 Every project across Kent and South East London follows a strict, safety-first workflow managed directly from our Hextable yard:
 </p>
 <ol className="list-decimal pl-6 space-y-4 text-muted-foreground leading-relaxed">
 <li>
 <strong className="text-foreground">Free Site Survey &amp; Quote:</strong> We visit your property or commercial site to measure access points, check ground conditions, and identify obstacles like conservatories, fragile roofs, or public footpaths. You receive a clear, fixed-price quotation with no hidden extras.
 </li>
 <li>
 <strong className="text-foreground">Compliance &amp; Permit Handling:</strong> Standard configurations are engineered to NASC TG20:21 guidelines. If your job requires a bespoke load-bearing design, bridge, or cantilever, our structural engineers produce full calculations and drawings. Where scaffolds sit on a public highway or pavement, we handle the council licence application on your behalf.
 </li>
 <li>
 <strong className="text-foreground">Erection by CISRS-Qualified Scaffolders:</strong> Our experienced, CISRS-qualified and fully insured team arrives on schedule with well-maintained stock, using protective pads and boards to safeguard driveways, patios, and brickwork.
 </li>
 <li>
 <strong className="text-foreground">Handover Certificate &amp; Inspections:</strong> Upon completion, we issue a formal Handover Certificate confirming the structure is safe for use. For ongoing projects, we carry out statutory 7-day inspections and post-weather checks in line with Work at Height Regulations.
 </li>
 <li>
 <strong className="text-foreground">Prompt Dismantle &amp; Clearance:</strong> Once your roofers, builders, or decorators finish, we schedule a fast strike to clear your site and leave everything tidy.
 </li>
 </ol>
 </section>

 {/* Comparison Section */}
 <section className="scaff-comparison-section">
 <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
 Choosing the Right Scaffolding Setup
 </h2>
 <p className="text-muted-foreground text-base mb-8">
 Not sure what type of access your project needs? Here is how we match the right system to your site:
 </p>
 <div className="overflow-x-auto rounded-lg border border-border">
 <table className="w-full text-sm text-left">
 <thead>
 <tr className="bg-muted border-b border-border">
 <th className="px-4 py-3 font-semibold text-foreground">Scaffold Type</th>
 <th className="px-4 py-3 font-semibold text-foreground">Best Suited For</th>
 <th className="px-4 py-3 font-semibold text-foreground">Key Benefits</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-border">
 <tr className="hover:bg-muted/50 transition-colors">
 <td className="px-4 py-3 font-medium text-foreground">Traditional Tube &amp; Fitting</td>
 <td className="px-4 py-3 text-muted-foreground">Victorian terraces, awkward angles, chimney stacks, and extensions</td>
 <td className="px-4 py-3 text-muted-foreground">Adapts to uneven ground, tight alleyways, and complex rooflines</td>
 </tr>
 <tr className="hover:bg-muted/50 transition-colors">
 <td className="px-4 py-3 font-medium text-foreground">System Scaffolding (Cuplock / Kwikstage)</td>
 <td className="px-4 py-3 text-muted-foreground">Large commercial facades, new-build developments, and long runs</td>
 <td className="px-4 py-3 text-muted-foreground">Faster erection times and high load-bearing capacity for heavy trades</td>
 </tr>
 <tr className="hover:bg-muted/50 transition-colors">
 <td className="px-4 py-3 font-medium text-foreground">Temporary Roofs (Tin Hat)</td>
 <td className="px-4 py-3 text-muted-foreground">Full roof replacements, loft conversions, and fire/storm damage</td>
 <td className="px-4 py-3 text-muted-foreground">Keeps the building completely watertight so trades work in all weathers</td>
 </tr>
 <tr className="hover:bg-muted/50 transition-colors">
 <td className="px-4 py-3 font-medium text-foreground">Shoring &amp; Structural Support</td>
 <td className="px-4 py-3 text-muted-foreground">Facade retention, structural alterations, and unstable walls</td>
 <td className="px-4 py-3 text-muted-foreground">Engineered load-bearing support signed off with full design drawings</td>
 </tr>
 </tbody>
 </table>
 </div>
 </section>

 {/* FAQ Section */}
 <section className="scaff-faq-section">
 <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
 Frequently Asked Questions About Our Services
 </h2>
 <div className="divide-y divide-border border-t border-b border-border">
 <div className="py-5">
 <h3 className="text-lg font-semibold text-foreground mb-2">Do you arrange council pavement permits?</h3>
 <p className="text-muted-foreground leading-relaxed">
 Yes. If scaffolding needs to stand on a public pavement or road, a local authority licence is legally required. We liaise directly with Kent County Council, Bexley, Bromley, Dartford, and surrounding boroughs to secure permits and arrange required lighting or pedestrian walkways.
 </p>
 </div>

 <div className="py-5">
 <h3 className="text-lg font-semibold text-foreground mb-2">How quickly can you put scaffolding up?</h3>
 <p className="text-muted-foreground leading-relaxed">
 For standard domestic and trade jobs across Kent and South East London, we typically erect within 2 to 5 working days of quote approval. For urgent structural make-safe work or storm damage, we offer a rapid emergency call-out service.
 </p>
 </div>

 <div className="py-5">
 <h3 className="text-lg font-semibold text-foreground mb-2">Are you insured for commercial and high-risk sites?</h3>
 <p className="text-muted-foreground leading-relaxed">
 Yes. All Scaffolding Services Kent Ltd carries £10 million Public and Employers&apos; Liability Insurance and holds Constructionline Gold and Achilles SSIP accreditations, meeting strict principal contractor and local authority compliance standards.
 </p>
 </div>

 <div className="py-5">
 <h3 className="text-lg font-semibold text-foreground mb-2">How long is the standard hire period?</h3>
 <p className="text-muted-foreground leading-relaxed">
 Our standard quotes include an initial 4 to 6-week hire period, giving your trades plenty of time to complete works without rushing. If bad weather or material delays push your schedule back, we offer flexible, low-cost weekly extensions.
 </p>
 </div>
 </div>
 </section>
 </div>

        {/* ── Contact ── */}
        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">
                  Get in Touch
                </span>
                <h2
                  className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {core_services.ctaHeading}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  Contact our team today for a free, no-obligation scaffolding quote across Kent and South East London.
                </p>
                <div className="pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                      <a
                        href="tel:07956491594"
                        className="text-foreground font-semibold hover:text-primary transition-colors"
                      >
                        07956 491594
                      </a>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
