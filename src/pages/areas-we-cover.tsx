import { areas_we_cover } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
// seo-title: Areas We Cover | Scaffolding Kent, SE London, Central London & Essex
// seo-description: Find scaffolding services in your area. Search by town or postcode, or browse by region. All Scaffolding Services Kent Ltd covers Kent, South East London, Central London and Essex & Thurrock.
// seo-h1: Areas We Cover

import { useState, useCallback } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Search, MapPin, ChevronRight, Phone } from 'lucide-react';
import { searchLocations, type LocationEntry } from '@/data/location-search';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/areas-we-cover`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: 'Areas We Cover | All Scaffolding Services Kent Ltd',
      url: pageUrl,
      description: 'Find scaffolding services in your area. Search by town or postcode, or browse by region across Kent, South East London, Central London and Essex & Thurrock.',
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Areas We Cover', item: pageUrl },
      ],
    },
  ],
};

export default function AreasWeCoverPage() {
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
        <title>Areas We Cover | Scaffolding Kent, SE London, Central London &amp; Essex</title>
        <meta name="description" content="Find scaffolding services in your area. Search by town or postcode, or browse by region. All Scaffolding Services Kent Ltd covers Kent, South East London, Central London and Essex &amp; Thurrock." />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content="Areas We Cover | All Scaffolding Services Kent Ltd" />
        <meta property="og:description" content="Find scaffolding services in your area. Search by town or postcode, or browse by region across Kent, South East London, Central London and Essex &amp; Thurrock." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>

        {/* ── HERO / SEARCH ── */}
        <section className="bg-background border-b border-border py-16 md:py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-10">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">Areas We Cover</li>
              </ol>
            </nav>

            <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">
              Coverage
            </span>
            <h1
              className="text-4xl sm:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Where do you need scaffolding?
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-10">
              We cover Kent, South East London, Central London and Essex &amp; Thurrock. Enter your town or postcode to find your local page, or browse by region below.
            </p>

            {/* Search input */}
            <div className="relative">
              <label htmlFor="location-search" className="sr-only">Enter your town or postcode</label>
              <div className="relative flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-muted-foreground pointer-events-none" aria-hidden="true" />
                <input
                  id="location-search"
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
                    <a href="tel:07956491594" className="text-primary hover:underline font-medium">call 07956 491594</a>{' '}
                    or browse by region below.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── BROWSE BY REGION ── */}
        <section className="py-16 md:py-20 bg-card border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2
              className="text-2xl md:text-3xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Browse by region
            </h2>
            <p className="text-muted-foreground text-base mb-10">
              Select a region to see all areas we cover, with links to individual location pages.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {areas_we_cover.regions.map((region) => (
                <a
                  key={region.href}
                  href={region.href}
                  className="group flex flex-col gap-3 bg-background border border-border rounded p-6 hover:border-primary transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3
                      className="text-lg font-extrabold text-foreground group-hover:text-primary transition-colors leading-tight"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {region.name}
                    </h3>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-0.5" aria-hidden="true" />
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{region.description}</p>
                  <span className="text-xs text-muted-foreground font-mono">{region.postcodes}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── FALLBACK / CONTACT ── */}
        <section className="py-14 bg-background">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2
              className="text-xl font-extrabold text-foreground mb-3"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Not sure if we cover your area?
            </h2>
            <p className="text-muted-foreground text-base mb-6">
              Our coverage extends beyond the locations listed here. Call us and we'll confirm whether we can help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:07956491594"
                className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call 07956 491594
              </a>
              <a
                href="/#contact"
                className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"
              >
                Send an Enquiry
              </a>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
