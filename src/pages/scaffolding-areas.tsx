import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { useState, useCallback } from 'react';
import { scaffolding_areas } from 'virtual:content';
import { MapPin, Phone, ArrowRight, ExternalLink, Search, ChevronRight } from 'lucide-react';
import { searchLocations, type LocationEntry } from '@/data/location-search';
import ContactForm from '@/components/allscaff/ContactForm';
import LocalPermitFinder from '@/components/LocalPermitFinder';

// Map area IDs to their dedicated location page URLs (where they exist)
const AREA_PAGE_URLS: Record<string, string> = {
  // ── Original Tier 1 ──────────────────────────────────────────────────────
  a1:        '/scaffolding-dartford',
  a2:        '/scaffolding-in-swanley',
  a2b:       '/scaffolding-in-hextable',
  a3:        '/scaffolding-in-gravesend',
  a4:        '/scaffolding-in-sevenoaks',
  a4b:       '/scaffolding-in-westerham',
  a5:        '/scaffolding-in-bexley',
  a5b:       '/scaffolding-in-bexleyheath',
  a6:        '/scaffolding-in-bromley',
  a6b:       '/scaffolding-in-petts-wood',
  a7:        '/scaffolding-in-chislehurst',
  a8:        '/scaffolding-in-sidcup',
  a9:        '/scaffolding-in-crayford',
  a10:       '/scaffolding-in-erith',
  a11:       '/scaffolding-in-welling',
  a12:       '/scaffolding-in-orpington',
  a13:       '/scaffolding-in-maidstone',
  a14:       '/scaffolding-in-medway',
  a15:       '/scaffolding-in-rochester',
  a16:       '/scaffolding-in-chatham',
  a17:       '/scaffolding-in-gillingham',
  a18:       '/scaffolding-in-beckenham',
  a19:       '/scaffolding-in-swanscombe',
  a20:       '/scaffolding-in-sittingbourne',
  a21:       '/scaffolding-in-rainham',
  a22:       '/scaffolding-in-brockley',
  a23:       '/scaffolding-in-lambeth',
  a24:       '/scaffolding-in-lewisham-borough',
  c0d6fd7f:  '/scaffolding-in-strood',
  '38cc9596':'/scaffolding-in-thamesmead',
  bc72beda:  '/scaffolding-in-faversham',
  '4e732f51':'/scaffolding-in-tonbridge',
  '3046474f':'/scaffolding-in-eltham',
  a28:       '/scaffolding-in-greenwich',
  // ── Tier 1 SE London ─────────────────────────────────────────────────────
  t1sel01:   '/scaffolding-in-lewisham',
  t1sel02:   '/scaffolding-in-woolwich',
  t1sel03:   '/scaffolding-in-blackheath',
  t1sel04:   '/scaffolding-in-deptford',
  t1sel05:   '/scaffolding-in-bermondsey',
  t1sel06:   '/scaffolding-in-southwark',
  t1sel07:   '/scaffolding-in-elephant-and-castle',
  t1sel08:   '/scaffolding-in-camberwell',
  t1sel09:   '/scaffolding-in-peckham',
  // ── Tier 1 Kent ──────────────────────────────────────────────────────────
  t1k01:     '/scaffolding-in-northfleet',
  t1k02:     '/scaffolding-in-ebbsfleet',
  t1k03:     '/scaffolding-in-west-malling',
  // ── Tier 2 SE London ─────────────────────────────────────────────────────
  t2sel01:   '/scaffolding-in-new-cross',
  t2sel02:   '/scaffolding-in-forest-hill',
  t2sel03:   '/scaffolding-in-sydenham',
  t2sel04:   '/scaffolding-in-catford',
  t2sel05:   '/scaffolding-in-abbey-wood',
  t2sel06:   '/scaffolding-in-plumstead',
  t2sel07:   '/scaffolding-in-rotherhithe',
  t2sel08:   '/scaffolding-in-herne-hill',
  t2sel09:   '/scaffolding-in-penge',
  t2sel10:   '/scaffolding-in-lee',
  t2sel11:   '/scaffolding-in-grove-park',
  t2sel12:   '/scaffolding-in-crystal-palace',
  // ── Tier 2 Kent ──────────────────────────────────────────────────────────
  t2k01:     '/scaffolding-in-paddock-wood',
  t2k02:     '/scaffolding-in-snodland',
  t2k03:     '/scaffolding-in-longfield',
  t2k04:     '/scaffolding-in-kings-hill',
  // ── Central London ───────────────────────────────────────────────────────
  cl01:      '/scaffolding-in-westminster',
  cl02:      '/scaffolding-in-kensington',
  cl03:      '/scaffolding-in-camden',
  cl04:      '/scaffolding-in-islington',
  cl05:      '/scaffolding-in-waterloo',
  // ── Essex & Thurrock ─────────────────────────────────────────────────────
  essex01:   '/scaffolding-in-thurrock',
};

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/scaffolding-areas`;
const title = 'Areas We Cover | SE London & Kent Scaffolding';
const description =
  'All Scaffolding Services Kent Ltd covers Dartford, Gravesend, Sevenoaks, Bexley, Bromley, Sidcup, Orpington, Maidstone, Medway, Rochester and Chatham.';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: title,
      url: pageUrl,
      description,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-09-08',
      dateModified: '2026-09-29',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Scaffolding Areas', item: pageUrl },
      ],
    },
  ],
};

export default function ScaffoldingAreasPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationEntry[]>([]);
  const [searched, setSearched] = useState(false);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim().length >= 2) {
      setResults(searchLocations(val));
      setSearched(true);
    } else {
      setResults([]);
      setSearched(false);
    }
  }, []);

  const noResults = searched && query.trim().length >= 2 && results.length === 0;
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── HERO ─────────────────────────────────────────────── */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">Scaffolding Areas</li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
                {scaffolding_areas.hero.eyebrow}
              </span>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-6"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {scaffolding_areas.hero.headline}
              </h1>
              <p className="text-muted-foreground text-base leading-relaxed max-w-2xl">
                {scaffolding_areas.hero.subtext}
              </p>

              {/* Search bar */}
              <div className="relative mt-8 max-w-2xl">
                <label htmlFor="area-search" className="sr-only">Enter your town or postcode</label>
                <div className="relative flex items-center">
                  <Search className="absolute left-4 w-5 h-5 text-muted-foreground pointer-events-none" aria-hidden="true" />
                  <input
                    id="area-search"
                    type="search"
                    autoComplete="off"
                    value={query}
                    onChange={handleChange}
                    placeholder="Enter your town or postcode — e.g. Dartford, DA1, Bromley, SE18"
                    className="w-full bg-card border border-border rounded pl-12 pr-4 py-4 text-foreground placeholder:text-muted-foreground text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
                  />
                </div>

                {/* Live results */}
                {results.length > 0 && (
                  <ul
                    className="mt-2 bg-card border border-border rounded overflow-hidden divide-y divide-border"
                    role="listbox"
                    aria-label="Matching locations"
                  >
                    {results.map((loc) => (
                      <li key={loc.url} role="option" aria-selected="false">
                        <a
                          href={loc.url}
                          className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-muted transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                              <span className="text-foreground font-semibold text-sm group-hover:text-primary transition-colors">
                                {loc.name}
                              </span>
                              <span className="text-muted-foreground text-xs ml-2">{loc.region}</span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                {/* No results */}
                {noResults && (
                  <div className="mt-2 bg-card border border-border rounded px-4 py-4">
                    <p className="text-muted-foreground text-sm">
                      No exact match found for <strong className="text-foreground">"{query}"</strong>. We may still cover your area —{' '}
                      <a href="tel:07956491594" className="text-primary hover:underline font-medium">call 01322 222 888 / 07956 491594</a>{' '}
                      or browse by region below.
                    </p>
                  </div>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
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
                  Call 01322 222 888 / 07956 491594
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── INTRO ────────────────────────────────────────────── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-3xl md:text-4xl font-extrabold text-foreground mb-4 leading-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {scaffolding_areas.intro.headline}
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  <span>{scaffolding_areas.intro.body}</span>{' '}
                  <span>If you are looking for{' '}
                    <Link to="/scaffolding-kent" className="text-primary underline hover:opacity-80 transition-opacity">
                      {scaffolding_areas.intro.bodyLinkText}
                    </Link>
                    , visit our dedicated Kent page for full details of our services and coverage.
                  </span>{' '}
                  <span>{scaffolding_areas.intro.bodyPost}</span>
                </p>
              </div>
              <div className="bg-background border border-border rounded-lg p-6 space-y-4">
                <h3 className="text-foreground font-bold text-sm uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>
                  Contact Details
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <a href="tel:07956491594" className="text-foreground text-sm font-semibold hover:text-primary transition-colors">
                      01322 222 888 / 07956 491594
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className="w-4 h-4 text-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <a href="mailto:enquiries@allscaff.uk" className="text-foreground text-sm font-semibold hover:text-primary transition-colors">
                      enquiries@allscaff.uk
                    </a>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-muted-foreground text-sm">
                      The Coach House, Lower Rd, Hextable, Swanley BR8 7RZ
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── LOCAL PERMIT FINDER ──────────────────────────── */}
        <LocalPermitFinder />

        {/* ── AREAS GRID ───────────────────────────────────────── */}
        <section className="py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-3 block">
                Where We Work
              </span>
              <h2
                className="text-3xl md:text-4xl font-extrabold text-foreground"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Areas We Cover
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {scaffolding_areas.areas.map((area) => {
                const pageUrl = AREA_PAGE_URLS[area.id];
                return (
                  <div
                    key={area.id}
                    className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors group"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      {pageUrl ? (
                        <Link
                          to={pageUrl}
                          className="text-foreground font-bold text-lg leading-tight hover:text-primary transition-colors"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {area.name}
                        </Link>
                      ) : (
                        <h3
                          className="text-foreground font-bold text-lg leading-tight"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {area.name}
                        </h3>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {area.description}
                    </p>
                    <div className="flex items-center gap-4 mt-4">
                      <a
                        href="#contact"
                        className="inline-flex items-center gap-1 text-primary text-xs font-semibold hover:gap-2 transition-all"
                      >
                        Get a quote <ArrowRight className="w-3 h-3" />
                      </a>
                      {pageUrl && (
                        <Link
                          to={pageUrl}
                          className="inline-flex items-center gap-1 text-muted-foreground text-xs font-semibold hover:text-primary transition-colors"
                        >
                          View page <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── ADDITIONAL PAGES ─────────────────────────────────── */}
        <section className="py-12 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-background border border-border rounded-lg p-6">
                <div>
                  <h2
                    className="text-xl font-extrabold text-foreground mb-1"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Scaffolding Across Kent
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    County-wide scaffolding for domestic, commercial and industrial projects throughout Kent.
                  </p>
                </div>
                <Link
                  to="/scaffolding-kent"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors shrink-0"
                >
                  View Kent page
                </Link>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-background border border-border rounded-lg p-6">
                <div>
                  <h2
                    className="text-xl font-extrabold text-foreground mb-1"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Scaffolding Across South East London
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    We cover all SE London boroughs including Bromley, Bexley, Orpington, Sidcup, Welling, Erith and Crayford.
                  </p>
                </div>
                <Link
                  to="/scaffolding-south-east-london"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors shrink-0"
                >
                  View SE London page
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA BANNER ───────────────────────────────────────── */}
        <section className="py-16 bg-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2
              className="text-3xl md:text-4xl font-extrabold text-primary-foreground mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {scaffolding_areas.cta.headline}
            </h2>
            <p className="text-primary-foreground/80 text-base mb-8 max-w-xl mx-auto">
              {scaffolding_areas.cta.body}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="#contact"
                className="inline-flex items-center justify-center bg-background text-foreground font-bold px-8 py-4 rounded text-sm uppercase tracking-wider hover:bg-background/90 transition-colors"
              >
                {scaffolding_areas.cta.button}
              </a>
              <a
                href="tel:07956491594"
                className="inline-flex items-center justify-center gap-2 border-2 border-primary-foreground text-primary-foreground font-bold px-8 py-4 rounded text-sm uppercase tracking-wider hover:bg-primary-foreground/10 transition-colors"
              >
                <Phone className="w-4 h-4" />
                01322 222 888 / 07956 491594
              </a>
            </div>
          </div>
        </section>

        {/* ── CONTACT FORM ─────────────────────────────────────── */}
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
                  Free Scaffolding Quote
                </h2>
                <p className="text-muted-foreground text-base leading-relaxed">
                  Tell us about your project and we'll get back to you with a competitive, no-obligation quote. We cover all areas listed above and more — just ask.
                </p>
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <Phone className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                      <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">
                        01322 222 888 / 07956 491594
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                      <MapPin className="w-4 h-4 text-primary-foreground" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Based in</p>
                      <p className="text-foreground font-semibold text-sm">Hextable, Swanley, Kent</p>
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
