import { project_centre } from 'virtual:content';
import { Helmet } from '@dr.pogodin/react-helmet';
import { HardHat, Building2, Home, Shield, Phone } from 'lucide-react';
import TriageEngine from '@/components/allscaff/triage/TriageEngine';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/project-centre`;
const title = 'Project Centre | All Scaffolding Services Kent Ltd';
const description =
  'Start your scaffolding assessment online. Homeowners, trade subcontractors and commercial clients — get a project reference and submit your enquiry in minutes.';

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
      { '@type': 'ListItem', position: 2, name: 'Project Centre', item: pageUrl },
    ],
  },
};

const TRACKSMeta = [
  {
    icon: Home
  },
  {
    icon: HardHat
  },
  {
    icon: Building2
  },
];

export default function ProjectCentrePage() {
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
        <meta name="twitter:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd).replace(/</g, '\\u003c')}
        </script>
      </Helmet>
      <main>
        {/* Hero */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em]">Project Centre</span>
            </div>
            <h1
              className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Start Your Scaffolding Assessment
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mb-8">
              Whether you are a homeowner, trade subcontractor or commercial client, our assessment engine will guide you through the right enquiry pathway and generate a unique project reference for your records.
            </p>

            {/* Track overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-2">
              {project_centre.TRACKS.map((track, _airoIdx) => {
                const Icon = TRACKSMeta[_airoIdx].icon;

                return (
                  <div key={track.label} className="rounded-lg border border-border bg-card p-4">
                    <Icon className="w-5 h-5 text-primary mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold text-foreground mb-1">{track.label}</p>
                    <p className="text-xs text-muted-foreground leading-snug">{track.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Triage engine */}
        <section className="py-12 bg-background" aria-label="Assessment engine">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <TriageEngine />
          </div>
        </section>

        {/* Trust bar */}
        <section className="py-10 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
                <Shield className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Constructionline Gold</p>
                  <p className="text-xs text-muted-foreground">Registration 1394354. Achilles SSIP accredited.</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
                <HardHat className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-foreground">100% CISRS Certified</p>
                  <p className="text-xs text-muted-foreground">All operatives hold current CISRS cards.</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
                <Phone className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Speak to the team</p>
                  <p className="text-xs text-muted-foreground">
                    <a href="tel:07956491594" className="hover:text-primary transition-colors">07956 491594</a>
                    {' · '}
                    <a href="mailto:enquiries@allscaff.uk" className="hover:text-primary transition-colors">enquiries@allscaff.uk</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
