import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import {
  ChevronRight,
  BookOpen,
  HardHat,
  FileText,
  MapPin,
  PoundSterling,
  Shield,
  Wrench,
  Building2,
  Home,
  ClipboardList,
} from 'lucide-react';
import { guides_index } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/guides`;

// ── Legacy content-layer icon map (used by the 5 featured guides) ──
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  g1: PoundSterling,
  g2: HardHat,
  g3: Shield,
  g4: FileText,
  g5: MapPin,
};

const guideHrefs: Record<string, string> = {
  g1: '/guides/scaffolding-hire-cost-uk',
  g2: '/guides/temporary-roof-scaffolding-guide',
  g3: '/guides/tg20-21-cdm-scaffolding-compliance',
  g4: '/guides/scaffolding-pavement-licence-uk',
  g5: '/guides/scaffolding-costs-and-permit-rules-kent',
};

const serviceLinkHrefs: Record<string, string> = {
  sl1: '/commercial-scaffolding',
  sl2: '/domestic-scaffolding-kent',
  sl3: '/chimney-scaffolding',
  sl4: '/scaffolding-areas',
  sl5: '/about-us',
};

// ── Full categorised guide catalogue ──
interface GuideEntry {
  title: string;
  path: string;
  description: string;
}

interface GuideCategory {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  guides: GuideEntry[];
}

const CATEGORIES: GuideCategory[] = [
  {
    id: 'costs',
    label: 'Costs and pricing',
    icon: PoundSterling,
    guides: [
      { title: 'UK Scaffolding Hire Costs and Pricing Guide 2026/2027', path: '/guides/scaffolding-hire-cost-uk', description: 'Factors that drive hire costs across the UK — property types, height, access complexity, and hire periods.' },
      { title: '2026 Scaffolding Costs & Council Permit Rules | Kent & SE London', path: '/guides/scaffolding-costs-and-permit-rules-kent', description: 'Transparent 2026 guide prices for domestic scaffolding in Kent and South East London, plus council permit rules.' },
      { title: 'Scaffolding Costs in Kent — Domestic and Commercial Guide', path: '/guides/scaffolding-costs-kent', description: 'Detailed cost breakdown for scaffolding projects across Kent, from single-storey extensions to multi-storey commercial works.' },
      { title: 'Scaffolding Costs in South East London — Pricing Guide', path: '/guides/scaffolding-cost-guide-south-east-london', description: 'Guide prices for scaffolding across South East London boroughs, including access surcharges and permit costs.' },
      { title: 'Scaffolding Cost Guide — Kent', path: '/guides/scaffolding-cost-guide-kent', description: 'Comprehensive pricing reference for scaffolding in Kent, covering domestic, commercial, and specialist applications.' },
      { title: 'Scaffolding Quotation Guide — What to Expect', path: '/guides/scaffolding-quotation-guide', description: 'How scaffolding quotations are structured, what to check before accepting, and how to compare quotes fairly.' },
      { title: 'How Long Does Scaffolding Take to Erect and Dismantle?', path: '/guides/how-long-does-scaffolding-take', description: 'Typical erection and dismantling times for domestic and commercial scaffolding, and the factors that affect programme.' },
      { title: 'Scaffolding Hire Duration Guide', path: '/guides/scaffolding-hire-duration-guide', description: 'How hire periods are calculated, what happens when a project overruns, and how to minimise hire costs.' },
    ],
  },
  {
    id: 'compliance',
    label: 'Compliance and regulation',
    icon: Shield,
    guides: [
      { title: 'TG20:21 and CDM 2015 Scaffolding Compliance Guide', path: '/guides/tg20-21-cdm-scaffolding-compliance', description: 'TG20:21 compliance sheets, bespoke scaffold design, CDM 2015 duties, RAMS, and handover requirements.' },
      { title: 'TG20:21 Compliance, Handover Certificates and Inspections', path: '/guides/tg20-21-compliance-handover-certificates-inspections', description: 'Detailed guide to TG20:21 compliance documentation, scaffold handover certificates, and statutory inspection intervals.' },
      { title: 'Scaffolding Safety Guide — Working at Height Regulations', path: '/guides/scaffolding-safety-guide', description: 'Working at Height Regulations 2005, scaffold safety requirements, and the responsibilities of duty holders.' },
      { title: 'Scaffolding Inspection Checklist', path: '/guides/scaffolding-inspection-checklist', description: 'A practical checklist for scaffold inspections — what to check, when, and how to record findings.' },
      { title: 'Scaffolding Handover Certificate Guide', path: '/guides/scaffolding-handover-certificate-guide', description: 'What a scaffold handover certificate must contain, who issues it, and what it means for the principal contractor.' },
      { title: 'Scaffolding Wind Loading Guide', path: '/guides/scaffolding-wind-loading-guide', description: 'How wind loading is calculated for scaffolding structures, when a bespoke design is required, and TG20:21 limits.' },
      { title: 'Scaffolding Contract Terms Guide', path: '/guides/scaffolding-contract-terms-guide', description: 'Key contract terms for scaffolding hire — liability, insurance, hire periods, damage, and dispute resolution.' },
      { title: 'Scaffolding Erection Sequence Guide', path: '/guides/scaffolding-erection-sequence-guide', description: 'The standard sequence for erecting and dismantling scaffolding, and the safety requirements at each stage.' },
    ],
  },
  {
    id: 'technical',
    label: 'Technical and specialist',
    icon: Wrench,
    guides: [
      { title: 'Temporary Roof Scaffolding Systems: Design, Spans and Costs', path: '/guides/temporary-roof-scaffolding-guide', description: 'When temporary roofs are required, how they are designed and specified, and the factors that determine cost.' },
      { title: 'Scaffolding for Listed Buildings — Planning and Compliance', path: '/guides/scaffolding-for-listed-buildings-guide', description: 'Special considerations for scaffolding on listed buildings — planning consent, fixings, and Historic England guidance.' },
      { title: 'Scaffolding for Flat Roofs — Access and Safety Guide', path: '/guides/scaffolding-for-flat-roofs-guide', description: 'Access solutions for flat roof works, edge protection requirements, and the difference between scaffolding and MEWP access.' },
      { title: 'Scaffolding Access and Security Guide', path: '/guides/scaffolding-access-and-security-guide', description: 'How to secure a scaffold against unauthorised access, the legal position on scaffold security, and practical measures.' },
      { title: "Scaffolding Over a Neighbour's Conservatory, Driveway or Garden", path: '/guides/scaffolding-over-neighbour-conservatory-driveway', description: "Your rights and responsibilities when scaffolding must overhang or pass over a neighbour's property." },
      { title: 'Scaffolding Neighbour Access Rights', path: '/guides/scaffolding-neighbour-access-rights', description: 'The Access to Neighbouring Land Act, Party Wall Act, and how to handle neighbour access disputes.' },
    ],
  },
  {
    id: 'project-types',
    label: 'Project types',
    icon: Home,
    guides: [
      { title: 'Scaffolding for New Builds — Developer and Self-Build Guide', path: '/guides/scaffolding-for-new-builds-guide', description: 'Scaffolding requirements for new build projects, programme integration, and working with principal contractors.' },
      { title: 'Scaffolding for Extensions — Domestic and Commercial', path: '/guides/scaffolding-for-extensions-guide', description: 'Access solutions for single and double-storey extensions, including confined sites and party wall considerations.' },
      { title: 'Scaffolding for Loft Conversions', path: '/guides/scaffolding-for-loft-conversions-guide', description: 'What scaffolding is needed for a loft conversion, typical configurations, and how to minimise disruption.' },
      { title: 'Scaffolding for Chimney Repairs and Repointing', path: '/guides/scaffolding-for-chimney-repairs-guide', description: 'Access options for chimney repairs — independent scaffolding, chimney lifts, and temporary roof integration.' },
      { title: 'Scaffolding for Render Repairs and External Wall Insulation', path: '/guides/scaffolding-for-render-repairs-guide', description: 'Scaffolding requirements for render repairs, EWI, and cladding replacement on domestic and commercial buildings.' },
      { title: 'Scaffolding Site Survey Guide', path: '/guides/scaffolding-site-survey-guide', description: 'What happens at a scaffolding site survey, what information the surveyor needs, and how to prepare your site.' },
    ],
  },
  {
    id: 'licences',
    label: 'Licences and permits',
    icon: ClipboardList,
    guides: [
      { title: 'Scaffolding Pavement Licences and Highway Permits in England', path: '/guides/scaffolding-pavement-licence-uk', description: 'The application process, fees, lead times, local authority differences, and responsibilities for highway permits.' },
      { title: 'What Is a Scaffolding Licence?', path: '/guides/what-is-a-scaffolding-licence', description: 'The difference between a scaffolding licence, a highway permit, and a pavement licence — and when each is required.' },
      { title: 'Scaffolding Permits — TfL Red Routes', path: '/guides/scaffolding-permits-tfl-red-routes', description: 'How to obtain scaffolding permits on TfL-managed red routes in London — the S278 process, lead times, and fees.' },
    ],
  },
  {
    id: 'permits-kent',
    label: 'Council permit guides — Kent',
    icon: MapPin,
    guides: [
      { title: 'Scaffolding Permits — Dartford Borough Council', path: '/guides/scaffolding-permits-dartford-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Dartford.' },
      { title: 'Scaffolding Permits — Gravesham Borough Council', path: '/guides/scaffolding-permits-gravesham-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Gravesend and Gravesham.' },
      { title: 'Scaffolding Permits — Medway Council', path: '/guides/scaffolding-permits-medway-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Medway — Rochester, Chatham, Gillingham.' },
      { title: 'Scaffolding Permits — Sevenoaks District Council', path: '/guides/scaffolding-permits-sevenoaks-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Sevenoaks district.' },
      { title: 'Scaffolding Permits — Tonbridge and Malling Borough Council', path: '/guides/scaffolding-permits-tonbridge-malling-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Tonbridge and Malling.' },
      { title: 'Scaffolding Permits — Tunbridge Wells Borough Council', path: '/guides/scaffolding-permits-tunbridge-wells-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Tunbridge Wells.' },
      { title: 'Scaffolding Permits — Swale Borough Council', path: '/guides/scaffolding-permits-swale-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Swale — Sittingbourne, Faversham, Sheppey.' },
      { title: 'Scaffolding Permits — Maidstone Borough Council', path: '/guides/scaffolding-permits-maidstone-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Maidstone.' },
      { title: 'Scaffolding Permits — Folkestone and Hythe District Council', path: '/guides/scaffolding-permits-folkestone-hythe-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Folkestone and Hythe.' },
      { title: 'Scaffolding Permits — Ashford Borough Council', path: '/guides/scaffolding-permits-ashford-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Ashford.' },
      { title: 'Scaffolding Permits — Canterbury City Council', path: '/guides/scaffolding-permits-canterbury-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Canterbury.' },
      { title: 'Scaffolding Permits — Dover District Council', path: '/guides/scaffolding-permits-dover-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Dover.' },
      { title: 'Scaffolding Permits — Thanet District Council', path: '/guides/scaffolding-permits-thanet-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Thanet — Margate, Ramsgate, Broadstairs.' },
    ],
  },
  {
    id: 'permits-sel',
    label: 'Council permit guides — South East London',
    icon: Building2,
    guides: [
      { title: 'Scaffolding Permits — Bexley Council', path: '/guides/scaffolding-permits-bexley-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Bexley — Bexleyheath, Sidcup, Erith, Welling.' },
      { title: 'Scaffolding Permits — Bromley Council', path: '/guides/scaffolding-permits-bromley-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Bromley.' },
      { title: 'Scaffolding Permits — Greenwich Council', path: '/guides/scaffolding-permits-greenwich-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Greenwich.' },
      { title: 'Scaffolding Permits — Lewisham Council', path: '/guides/scaffolding-permits-lewisham-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Lewisham.' },
      { title: 'Scaffolding Permits — Croydon Council', path: '/guides/scaffolding-permits-croydon-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Croydon.' },
      { title: 'Scaffolding Permits — Lambeth Council', path: '/guides/scaffolding-permits-lambeth-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Lambeth.' },
      { title: 'Scaffolding Permits — Southwark Council', path: '/guides/scaffolding-permits-southwark-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Southwark.' },
      { title: 'Scaffolding Permits — Wandsworth Council', path: '/guides/scaffolding-permits-wandsworth-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Wandsworth.' },
      { title: 'Scaffolding Permits — Newham Council', path: '/guides/scaffolding-permits-newham-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Newham.' },
      { title: 'Scaffolding Permits — Tower Hamlets Council', path: '/guides/scaffolding-permits-tower-hamlets-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Tower Hamlets.' },
      { title: 'Scaffolding Permits — Barking and Dagenham Council', path: '/guides/scaffolding-permits-barking-dagenham-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Barking and Dagenham.' },
      { title: 'Scaffolding Permits — Havering Council', path: '/guides/scaffolding-permits-havering-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Havering.' },
      { title: 'Scaffolding Permits — Redbridge Council', path: '/guides/scaffolding-permits-redbridge-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Redbridge.' },
      { title: 'Scaffolding Permits — Waltham Forest Council', path: '/guides/scaffolding-permits-waltham-forest-council', description: 'Highway permit requirements, fees, and lead times for scaffolding in Waltham Forest.' },
    ],
  },
];

// ── Area pages cross-link section ──
const AREA_LINKS = [
  { label: 'Scaffolding in Dartford', path: '/scaffolding-in-dartford' },
  { label: 'Scaffolding in Gravesend', path: '/scaffolding-in-gravesend' },
  { label: 'Scaffolding in Maidstone', path: '/scaffolding-in-maidstone' },
  { label: 'Scaffolding in Medway', path: '/scaffolding-in-medway' },
  { label: 'Scaffolding in Sevenoaks', path: '/scaffolding-in-sevenoaks' },
  { label: 'Scaffolding in Swanley', path: '/scaffolding-in-swanley' },
  { label: 'Scaffolding in Sidcup', path: '/scaffolding-in-sidcup' },
  { label: 'Scaffolding in Bexleyheath', path: '/scaffolding-in-bexleyheath' },
  { label: 'Scaffolding in Bromley', path: '/scaffolding-in-bromley' },
  { label: 'Scaffolding in Orpington', path: '/scaffolding-in-orpington' },
  { label: 'Scaffolding in Welling', path: '/scaffolding-in-welling' },
  { label: 'Scaffolding in Blackheath', path: '/scaffolding-in-blackheath' },
  { label: 'Scaffolding in South East London', path: '/scaffolding-south-east-london' },
  { label: 'All areas we cover', path: '/scaffolding-areas' },
];

const totalGuides = CATEGORIES.reduce((n, c) => n + c.guides.length, 0);

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: 'Scaffolding Guides and Resources | All Scaffolding Kent',
      description: `${totalGuides} scaffolding guides covering costs, compliance, permits, and local council rules — from All Scaffolding Services Kent Ltd, with over 34 years of industry experience.`,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-09-01',
      dateModified: '2026-11-25',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: pageUrl },
      ],
    },
    {
      '@type': 'ItemList',
      '@id': `${pageUrl}#guides`,
      name: 'Scaffolding Guides',
      itemListElement: guides_index.guides.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: g.title,
        url: `${siteUrl}${g.href}`,
      })),
    },
  ],
};

export default function GuidesIndexPage() {
  return (
    <>
      <Helmet>
        <title>Scaffolding Guides and Resources | All Scaffolding Kent</title>
        <meta name="description" content={`${totalGuides} scaffolding guides covering costs, compliance, permits, and local council rules — written from over 34 years of industry experience by All Scaffolding Services Kent Ltd.`} />
        <meta property="og:title" content="Scaffolding Guides and Resources | All Scaffolding Kent" />
        <meta property="og:description" content="Authoritative scaffolding guides covering costs, compliance, temporary roofs, highway permits, and council rules across Kent and South East London." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Scaffolding Guides and Resources | All Scaffolding Kent" />
        <meta name="twitter:description" content="Authoritative scaffolding guides covering costs, compliance, temporary roofs, highway permits, and council rules across Kent and South East London." />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd).replace(/</g, '\u003c')}
        </script>
      </Helmet>

      <main>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="bg-card border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3 h-3" /></li>
              <li className="text-foreground font-medium">Guides</li>
            </ol>
          </div>
        </nav>

        {/* Hero */}
        <section className="bg-card border-b border-border py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-3">
              {guides_index.hero.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold font-heading text-foreground mb-4 leading-tight max-w-3xl">
              {guides_index.hero.heading}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-4">
              {guides_index.hero.intro}
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              <span className="text-primary font-semibold">{totalGuides} guides</span> across {CATEGORIES.length} categories — costs, compliance, permits, and local council rules.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/commercial-scaffolding"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Commercial scaffolding
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/scaffolding-areas"
                className="inline-flex items-center gap-2 bg-card border border-border text-foreground px-5 py-2.5 rounded font-semibold text-sm hover:border-primary transition-colors"
              >
                Areas we cover
              </Link>
            </div>
          </div>
        </section>

        {/* Category jump links */}
        <section className="bg-background border-b border-border py-5">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs text-muted-foreground mb-3 font-medium">Jump to category:</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <a
                  key={cat.id}
                  href={`#cat-${cat.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium bg-card border border-border text-foreground px-3 py-1.5 rounded-full hover:border-primary hover:text-primary transition-colors"
                >
                  <cat.icon className="w-3 h-3" />
                  {cat.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Featured guides (from content layer) */}
        <section className="py-14 md:py-16 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-2">
              Most-read guides
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl text-sm">
              Our most frequently consulted guides — covering UK-wide pricing, compliance, and highway permits.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {guides_index.guides.map((guide) => {
                const Icon = iconMap[guide.id] ?? BookOpen;
                const href = guideHrefs[guide.id] ?? '/guides';
                return (
                  <Link
                    key={guide.id}
                    to={href}
                    className="group bg-card border border-border rounded-lg p-5 hover:border-primary transition-colors flex flex-col"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span className="flex-shrink-0 w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Icon className="w-4 h-4 text-primary" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-0.5">
                          {guide.eyebrow}
                        </p>
                        <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                          {guide.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3 flex-1">
                      {guide.description}
                    </p>
                    <ul className="space-y-1 mb-3">
                      {guide.topics.map((topic) => (
                        <li key={topic} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <ChevronRight className="w-3 h-3 text-primary shrink-0" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary mt-auto">
                      Read guide <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Full categorised catalogue */}
        <section className="py-14 md:py-16 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            {CATEGORIES.map((cat) => (
              <div key={cat.id} id={`cat-${cat.id}`}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <cat.icon className="w-4 h-4 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold font-heading text-foreground">
                    {cat.label}
                  </h2>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {cat.guides.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cat.guides.map((guide) => (
                    <Link
                      key={guide.path}
                      to={guide.path}
                      className="group bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors flex flex-col"
                    >
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-snug mb-2">
                        {guide.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed flex-1 mb-3">
                        {guide.description}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary mt-auto">
                        Read <ChevronRight className="w-3 h-3" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Area pages cross-link section */}
        <section className="bg-card border-t border-border py-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold font-heading text-foreground mb-2">
              Scaffolding services by area
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              These guides cover permit and compliance rules across Kent and South East London. For scaffolding services in a specific area, visit the relevant area page.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {AREA_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-center gap-1.5 text-xs text-foreground hover:text-primary transition-colors py-1"
                >
                  <ChevronRight className="w-3 h-3 text-primary shrink-0" />
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* About + service links */}
        <section className="bg-background border-t border-border py-14 md:py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold font-heading text-foreground mb-4">
                  {guides_index.about.heading}
                </h2>
                <p className="text-muted-foreground mb-4">
                  {guides_index.about.body1}
                </p>
                <p className="text-muted-foreground mb-4">
                  {guides_index.about.body2}
                </p>
                <p className="text-muted-foreground">
                  {guides_index.about.body3}
                </p>
              </div>
              <div>
                <h2 className="text-xl font-bold font-heading text-foreground mb-4">
                  {guides_index.services.heading}
                </h2>
                <p className="text-muted-foreground mb-6 text-sm">
                  {guides_index.services.body}
                </p>
                <div className="space-y-3">
                  {guides_index.serviceLinks.map((link) => (
                    <Link
                      key={link.id}
                      to={serviceLinkHrefs[link.id] ?? '/'}
                      className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-primary shrink-0" />
                      <span>{link.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
