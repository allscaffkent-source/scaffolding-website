import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, Info, CheckCircle } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import { scaffolding_prices_kent as page } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-prices-kent`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${pageUrl}#article`,
      headline: page.meta.title,
      description: page.meta.description,
      url: pageUrl,
      datePublished: '2026-11-15',
      dateModified: '2026-11-15',
      author: { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'All Scaffolding Services Kent Ltd' },
      publisher: { '@type': 'Organization', '@id': `${siteUrl}/#organization` },
      isPartOf: { '@id': `${siteUrl}/#website` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Scaffolding Prices Kent', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faqpage`,
      mainEntity: page.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

export default function ScaffoldingPricesKentPage() {
  return (
    <>
      <Helmet>
        <title>{page.meta.title}</title>
        <meta name="description" content={page.meta.description} />
        <meta property="og:title" content={page.meta.title} />
        <meta property="og:description" content={page.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.meta.title} />
        <meta name="twitter:description" content={page.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground font-medium">Scaffolding Prices Kent</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">2026 Cost Guide</p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight">
              Scaffolding Prices in Kent &amp; South East London
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-4">
              In 2026, domestic scaffolding in Kent and South East London typically costs between £550 and £2,500+ (excluding VAT) for a standard 4-to-6-week hire period, depending on property size and access. Small jobs like chimney stacks or single elevations sit at the lower end, while full-house wraps, commercial scaffolds, and temporary tin roofs cost more due to extra materials and labour.
            </p>
            <p className="text-muted-foreground max-w-3xl">
              At All Scaffolding Services Kent Ltd, we have been erecting safe, compliant scaffolding from our Hextable, Swanley base for over 34 years. Below is our straightforward 2026 pricing breakdown to help homeowners, roofers, builders, and commercial managers budget accurately.
            </p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-16">

          {/* Contents */}
          <nav aria-label="Page contents" className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-base font-semibold text-foreground mb-4">Contents</h2>
            <ol className="space-y-2 text-sm">
              {[
                ['#guide-prices', '2026 guide prices by job type'],
                ['#whats-included', "What's included in every quote"],
                ['#factors', '5 factors that affect your quote'],
                ['#permits', 'Do I need a council permit?'],
                ['#why-cheap', 'Why cheap quotes can cost you more'],
                ['#faq', 'Frequently asked questions'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-primary hover:underline flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 shrink-0" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Guide Prices Table */}
          <section id="guide-prices">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-2">
              2026 Guide Prices by Job Type
            </h2>
            <p className="text-muted-foreground mb-6">
              All guide prices below exclude VAT and are based on straightforward ground access for a 4-to-6-week hire period.
            </p>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted border-b border-border">
                    <th className="text-left px-4 py-3 font-semibold text-foreground">Scaffolding type</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground">Kent &amp; SE London Borders</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground">Central / Inner London</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground hidden md:table-cell">Typical use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    { type: 'Chimney Stack Access', kent: '£550 – £850', london: '£660 – £1,020', use: 'Chimney repointing, flashing repairs, pot replacement, or flue lining.' },
                    { type: 'Single Elevation', kent: '£650 – £950', london: '£780 – £1,150', use: 'Gutter replacement, fascia work, or painting one side of a house.' },
                    { type: 'Conservatory Bridge', kent: '£850 – £1,350', london: '£1,020 – £1,620', use: 'Lattice beam bridging safely over a glass conservatory roof without loading it.' },
                    { type: '3-Bed Semi-Detached Wrap', kent: '£1,150 – £1,650', london: '£1,380 – £1,980', use: 'Full roof replacement, external rendering, or solar panel installation.' },
                    { type: '4-Bed Detached Wrap', kent: '£1,650 – £2,500+', london: '£1,980 – £3,000+', use: 'Large re-roofing projects, multi-elevation repairs, or full house renovations.' },
                    { type: 'Temporary Tin Roof', kent: 'From £2,750+', london: 'From £3,300+', use: 'Full-span weatherproof protection for loft conversions and exposed roof builds.' },
                    { type: 'Commercial Building Scaffold', kent: '£3,000 – £25,000+', london: '£3,600 – £30,000+', use: 'Full-perimeter commercial access, loading bays, and traffic management.' },
                    { type: 'Extended Weekly Hire', kent: '£60 – £150 / week', london: '£75 – £180 / week', use: 'Charged per week only if your build runs past the initial 4–6 week hire period.' },
                  ].map((row) => (
                    <tr key={row.type} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{row.type}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.kent}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row.london}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{row.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-start gap-3 bg-muted rounded-lg p-4 border border-border">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                Want a quick figure for your project? Use our <Link to="/#estimator" className="text-primary hover:underline">Instant Scaffolding Cost Estimator</Link> on our homepage, or call Stewart and our Hextable office on <a href="tel:07956491594" className="text-primary hover:underline">01322 222 888 / 07956 491594</a> for a free site survey.
              </p>
            </div>
          </section>

          {/* What's Included */}
          <section id="whats-included">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              What Is Included in Every Quote?
            </h2>
            <p className="text-muted-foreground mb-6">
              When you book with All Scaffolding Services Kent Ltd, there are no hidden extras or surprise delivery fees. Every written quotation includes:
            </p>
            <ul className="space-y-3">
              {[
                { label: 'Delivery & Collection', detail: 'Transport from our Hextable, Swanley yard straight to your site.' },
                { label: '100% CISRS-Certified Erection', detail: 'Built safely by our own directly employed, qualified scaffolders.' },
                { label: 'Statutory Handover Certificate', detail: 'Full sign-off to TG20:21 UK safety standards.' },
                { label: 'Weekly Safety Inspections', detail: 'Regular 7-day compliance checks and scaffold tagging while on hire.' },
                { label: '£10 Million Insurance Cover', detail: "Full Public and Employers' Liability insurance protecting your property and the public." },
                { label: 'Prompt Dismantling', detail: 'Once your contractor finishes, we prioritise taking the scaffold down quickly.' },
              ].map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground"><strong className="text-foreground">{item.label}:</strong> {item.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 5 Factors */}
          <section id="factors">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              5 Factors That Affect Your Scaffolding Quote
            </h2>
            <p className="text-muted-foreground mb-6">
              Every property across Dartford, Bromley, Sevenoaks, Maidstone, and South East London is different. When we carry out a free site survey, we check five main things:
            </p>
            <ol className="space-y-4">
              {[
                { n: '1', label: 'Property Height and Width', detail: 'A two-storey Victorian terrace in Dartford needs fewer lifts and materials than a three-storey detached home in Chislehurst or Blackheath.' },
                { n: '2', label: 'Restricted Access or Obstacles', detail: 'If your home has a glass conservatory, fragile flat roof, narrow alleyway, or sloped garden, we use specialist lattice beams to bridge over obstacles safely.' },
                { n: '3', label: 'Hire Duration', detail: 'Standard quotes include a 4-to-6-week hire period. Longer builds—such as loft conversions or major extensions—carry a low weekly extension rate afterwards.' },
                { n: '4', label: 'Add-Ons and Safety Extras', detail: 'Busy high streets and commercial sites often require debris netting, brick guards, safety lighting, rubbish chutes, or pedestrian walkways.' },
                { n: '5', label: 'Council Pavement or Highway Licences', detail: 'If scaffolding must stand on a public pavement or road rather than your private driveway, a local council permit is required.' },
              ].map((item) => (
                <li key={item.n} className="flex items-start gap-4 bg-card border border-border rounded-lg p-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">{item.n}</span>
                  <div>
                    <p className="font-semibold text-foreground mb-1">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Council Permits */}
          <section id="permits">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              Do I Need a Council Permit for Scaffolding?
            </h2>
            <p className="text-muted-foreground mb-4">
              Yes, you legally need a highway licence under the Highways Act 1980 if any part of the scaffolding rests on or overhangs a public pavement or road. You do not need a permit if the entire structure sits within your own private driveway, front garden, or rear garden.
            </p>
            <ul className="space-y-3 mb-6">
              {[
                { area: 'Kent Areas (Dartford, Swanley, Sevenoaks, Gravesend, Maidstone)', detail: 'Licences are issued by Kent County Council (KCC), taking roughly 5 to 10 working days to process.' },
                { area: 'South East London Boroughs (Bexley, Bromley, Greenwich, Lewisham)', detail: 'Managed by your local London Borough council, with strict rules around town centres, bus routes, and school zones.' },
                { area: 'Medway Council', detail: 'Requires advance highway approval and clear pedestrian diversion signage where footways are narrow.' },
                { area: 'How We Help', detail: 'Our Hextable office handles the entire council licence application, safety lighting, and £10m insurance paperwork for you.' },
              ].map((item) => (
                <li key={item.area} className="flex items-start gap-3">
                  <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-1" />
                  <span className="text-muted-foreground"><strong className="text-foreground">{item.area}:</strong> {item.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Why Cheap Quotes */}
          <section id="why-cheap">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
              Why Cheap Quotes Can Cost You More
            </h2>
            <p className="text-muted-foreground mb-6">
              Always check that your scaffolder is properly insured and qualified before letting them onto your property. Uninsured or uncertified erectors put homeowners and builders at serious legal and financial risk.
            </p>
            <p className="text-muted-foreground mb-4">With All Scaffolding Services Kent Ltd, you get:</p>
            <ul className="space-y-3">
              {[
                { label: '34+ Years of Local Experience', detail: 'A real, family-run business founded by Stewart Smith—never a call centre or lead broker.' },
                { label: 'Constructionline Gold & Achilles SSIP Accredited', detail: 'Independently audited for health, safety, and quality management.' },
                { label: '100% CISRS-Carded Workforce', detail: 'Every operative holds a current CISRS card, with DBS-checked staff available for schools and occupied sites.' },
                { label: '24/7 Emergency Call-Outs', detail: 'Rapid make-safe and storm-damage response across Kent and South East London.' },
              ].map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground"><strong className="text-foreground">{item.label}:</strong> {item.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQ */}
          <section id="faq">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-6">
              Scaffolding Cost FAQs
            </h2>
            <div className="space-y-4">
              {[
                { q: 'Do you charge for a site survey?', a: 'No. We provide free site surveys and fixed written quotations across Kent and South East London with zero obligation.' },
                { q: 'How far in advance should I book scaffolding?', a: 'For standard domestic jobs on private land, booking 1 to 2 weeks ahead is ideal. If you need a council pavement permit, allow 2 to 3 weeks so we can secure council approval first.' },
                { q: 'Do I pay the council permit fee separately?', a: 'Council highway licence fees (typically £75 to £350 depending on the council) are charged directly by the local authority. We handle all the paperwork and tell you the exact council fee upfront so there are no surprises.' },
                { q: 'How do I get an exact price today?', a: 'Call Stewart and the team directly on 01322 222 888 / 07956 491594, message us on WhatsApp, or email enquiries@allscaff.uk with your postcode and a quick photo or description of the work.' },
              ].map((item) => (
                <div key={item.q} className="bg-card border border-border rounded-lg p-5">
                  <h3 className="font-semibold text-foreground mb-2">{item.q}</h3>
                  <p className="text-sm text-muted-foreground">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* ── CTA / CONTACT ── */}
        <section id="quote" className="py-16 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <h2
                  className="text-3xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {page.cta.heading}
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">{page.cta.body}</p>
                <a
                  href="tel:07956491594"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded-lg hover:bg-accent transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  01322 222 888 / 07956 491594
                </a>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
