import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Layers, Info, ChevronRight, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import ScaffoldSvg from '@/components/allscaff/configurator/ScaffoldSvg';
import {
  CONFIG_OPTIONS,
  LAYER_OPTIONS,
  TECHNICAL_NOTES,
  type ConfigType,
  type LayerId,
} from '@/components/allscaff/configurator/types';
import { scaffold_configurator as page } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/tools/scaffold-configurator`;
const title = page.meta.title;
const description = page.meta.description;

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${pageUrl}#webpage`,
  name: title,
  description,
  url: pageUrl,
  isPartOf: { '@id': `${siteUrl}/#website` },
  about: { '@id': `${siteUrl}/#organization` },
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${siteUrl}/tools` },
      { '@type': 'ListItem', position: 3, name: 'Scaffold Configurator', item: pageUrl },
    ],
  },
};

export default function ScaffoldConfiguratorPage() {
  const [activeType, setActiveType] = useState<ConfigType>('independent-tied');
  const [activeLayers, setActiveLayers] = useState<Set<LayerId>>(new Set(['structural']));
  const [activeNote, setActiveNote] = useState<string | null>(null);

  function toggleLayer(id: LayerId) {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  const currentConfig = CONFIG_OPTIONS.find((c) => c.id === activeType)!;
  const notes = TECHNICAL_NOTES[activeType];

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* Hero */}
        <section className="py-14 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">{page.hero.eyebrow}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {page.hero.heading}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mb-4">
              {page.hero.intro}
            </p>
            <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-3 max-w-2xl">
              <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">Conceptual illustrations only.</strong> {page.hero.disclaimer}
              </p>
            </div>
          </div>
        </section>

        {/* Configurator */}
        <section className="py-10 bg-background" aria-label="Scaffold configurator">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Config type selector */}
            <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Scaffold type">
              {CONFIG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => { setActiveType(opt.id); setActiveNote(null); }}
                  className={`text-xs font-semibold px-3.5 py-2 rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    activeType === opt.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-foreground border-border hover:border-primary/60'
                  }`}
                  aria-pressed={activeType === opt.id}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* SVG panel */}
              <div className="lg:col-span-2">
                <div className="rounded-xl border border-border bg-card p-4">
                  {/* Layer toggles */}
                  <div className="flex flex-wrap items-center gap-3 mb-4 pb-4 border-b border-border">
                    <Layers className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-muted-foreground mr-1">Layers:</span>
                    {LAYER_OPTIONS.map((layer) => (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => toggleLayer(layer.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          activeLayers.has(layer.id)
                            ? `border-current ${layer.color} bg-current/10`
                            : 'border-border text-muted-foreground hover:border-primary/40'
                        }`}
                        aria-pressed={activeLayers.has(layer.id)}
                        title={layer.description}
                      >
                        <span className={`w-2 h-2 rounded-full ${activeLayers.has(layer.id) ? 'bg-current' : 'bg-muted'}`} aria-hidden="true" />
                        {layer.label}
                      </button>
                    ))}
                  </div>

                  {/* SVG illustration */}
                  <div className="aspect-[4/3] w-full">
                    <ScaffoldSvg type={activeType} layers={activeLayers} />
                  </div>

                  <p className="text-xs text-muted-foreground text-center mt-3 italic">
                    {page.svgCaption}
                  </p>
                </div>
              </div>

              {/* Info panel */}
              <div className="space-y-4">
                {/* Config description */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <h2 className="text-base font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                    {currentConfig.label}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {currentConfig.description}
                  </p>
                </div>

                {/* Technical notes */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary" aria-hidden="true" />
                    Technical Notes
                  </h3>
                  <div className="space-y-2">
                    {notes.map((note) => (
                      <div key={note.id}>
                        <button
                          type="button"
                          onClick={() => setActiveNote(activeNote === note.id ? null : note.id)}
                          className="w-full text-left flex items-center justify-between gap-2 py-2 px-3 rounded-lg border border-border hover:border-primary/60 hover:bg-muted/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          aria-expanded={activeNote === note.id}
                        >
                          <span className="text-xs font-semibold text-foreground">{note.title}</span>
                          <ChevronRight
                            className={`w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform ${activeNote === note.id ? 'rotate-90' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                        {activeNote === note.id && (
                          <div className="mt-1 px-3 pb-3 pt-2 rounded-b-lg bg-muted/20 border border-t-0 border-border">
                            <p className="text-xs text-muted-foreground leading-relaxed mb-2">{note.body}</p>
                            {note.compliance && (
                              <span className="inline-block text-[10px] font-mono text-primary border border-primary/30 rounded px-1.5 py-0.5">
                                {note.compliance}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <p className="text-xs font-semibold text-foreground mb-2">{page.ctaHeading}</p>
                  <p className="text-xs text-muted-foreground mb-3">
                    {page.ctaBody}
                  </p>
                  <Link
                    to="/project-centre"
                    className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold text-xs px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    {page.ctaLabel} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
