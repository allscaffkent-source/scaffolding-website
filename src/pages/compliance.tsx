import { compliance } from 'virtual:content';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Phone, ChevronRight, Shield, FileText, CheckCircle, ExternalLink, Mail } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import ConstructionlineCertificate from '@/components/allscaff/ConstructionlineCertificate';
import AccreditationCertificate from '@/components/allscaff/AccreditationCertificate';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/compliance`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: compliance.meta.title,
      description: compliance.meta.description,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      datePublished: '2026-11-15',
      dateModified: '2026-11-15',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Compliance & Accreditations', item: pageUrl },
      ],
    },
  ],
};

export default function CompliancePage() {
  return (
    <>
      <Helmet>
        <title>{compliance.meta.title}</title>
        <meta name="description" content={compliance.meta.description} />
        <meta property="og:title" content={compliance.meta.title} />
        <meta property="og:description" content={compliance.meta.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}/airo-assets/images/pages/home/hero`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={compliance.meta.title} />
        <meta name="twitter:description" content={compliance.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>

        {/* ── HERO ── */}
        <section className="bg-card border-b border-border py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground">Compliance &amp; Accreditations</span>
            </nav>
            <p className="text-primary text-sm font-bold uppercase tracking-[0.2em] mb-3">
              {compliance.hero.eyebrow}
            </p>
            <h1
              className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {compliance.hero.headline}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mb-8 leading-relaxed">
              {compliance.hero.subheadline}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="tel:07956491594"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
              <Link
                to="#request-documentation"
                className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors"
              >
                <FileText className="w-4 h-4" />
                Request Documentation
              </Link>
            </div>
          </div>
        </section>

        {/* ── ACCREDITATIONS ── */}
        <section className="py-16 bg-background border-b border-border" aria-labelledby="accreditations-heading">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-2">Independently Assessed</p>
              <h2
                id="accreditations-heading"
                className="text-3xl font-extrabold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {compliance.accreditations.heading}
              </h2>
              <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed">
                {compliance.accreditations.intro}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {/* Constructionline Gold badge */}
              <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                      {compliance.accreditations.items[0].name}
                    </p>
                    <p className="text-xs text-muted-foreground">{compliance.accreditations.items[0].registrationRef}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  {compliance.accreditations.items[0].body}
                </p>
                <ConstructionlineCertificate variant="compact" />
              </div>

              {/* Achilles SSIP */}
              <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                      {compliance.accreditations.items[1].name}
                    </p>
                    <p className="text-xs text-muted-foreground">{compliance.accreditations.items[1].registrationRef}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  {compliance.accreditations.items[1].body}
                </p>
                <div className="mt-auto">
                  <img
                    src="/airo-assets/images/accreditations/achilles-ssip-badge"
                    alt="Achilles SSIP accreditation badge — All Scaffolding Services Kent Ltd"
                    className="h-16 w-auto object-contain"
                    loading="lazy"
                    width="120"
                    height="64"
                  />
                </div>
                <AccreditationCertificate
                  filePath="/assets/achilles-ssip-certificate.pdf"
                  label="Achilles SSIP Certificate — All Scaffolding Services Kent Ltd"
                  downloadName="Achilles-SSIP-Certificate-All-Scaffolding-Services-Kent"
                  title="Achilles SSIP Certificate"
                  variant="compact"
                />
              </div>

              {/* Achilles Network Silver */}
              <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                      {compliance.accreditations.items[2].name}
                    </p>
                    <p className="text-xs text-muted-foreground">{compliance.accreditations.items[2].registrationRef}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  {compliance.accreditations.items[2].body}
                </p>
                <div className="mt-auto">
                  <img
                    src="/airo-assets/images/accreditations/achilles-network-silver"
                    alt="Achilles Network Silver accreditation badge — All Scaffolding Services Kent Ltd"
                    className="h-16 w-auto object-contain"
                    loading="lazy"
                    width="120"
                    height="64"
                  />
                </div>
                <AccreditationCertificate
                  filePath="/assets/achilles-network-silver-certificate.pdf"
                  label="Achilles Network Silver Certificate — All Scaffolding Services Kent Ltd"
                  downloadName="Achilles-Network-Silver-Certificate-All-Scaffolding-Services-Kent"
                  title="Achilles Network Silver Certificate"
                  variant="compact"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── INSURANCE ── */}
        <section className="py-16 bg-card border-b border-border" aria-labelledby="insurance-heading">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-2">Cover &amp; Protection</p>
              <h2
                id="insurance-heading"
                className="text-3xl font-extrabold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {compliance.insurance.heading}
              </h2>
              <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed">
                {compliance.insurance.intro}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {compliance.insurance.items.map((item) => (
                <div key={item.id} className="bg-background border border-border rounded-xl p-6">
                  <p className="text-primary font-extrabold text-xl mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                    {item.detail}
                  </p>
                  <p className="font-bold text-foreground text-sm mb-2">{item.name}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 bg-background border border-border rounded-xl p-5">
              <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground leading-relaxed">
                {compliance.insurance.requestNote}
              </p>
            </div>
          </div>
        </section>

        {/* ── HEALTH & SAFETY ── */}
        <section className="py-16 bg-background border-b border-border" aria-labelledby="hs-heading">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-2">Safe Systems of Work</p>
              <h2
                id="hs-heading"
                className="text-3xl font-extrabold text-foreground mb-3"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {compliance.health_safety.heading}
              </h2>
              <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed">
                {compliance.health_safety.intro}
              </p>
            </div>

            <div className="space-y-4">
              {compliance.health_safety.items.map((item) => (
                <div key={item.id} className="bg-card border border-border rounded-xl p-6 flex gap-4">
                  <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                      {item.name}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CDM 2015 ── */}
        <section className="py-16 bg-card border-b border-border" aria-labelledby="cdm-heading">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <div>
                <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-2">Regulations 2015</p>
                <h2
                  id="cdm-heading"
                  className="text-3xl font-extrabold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {compliance.cdm.heading}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-4">{compliance.cdm.body1}</p>
                <p className="text-muted-foreground leading-relaxed mb-6">{compliance.cdm.body2}</p>
                <Link
                  to="/guides/tg20-21-cdm-scaffolding-compliance"
                  className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
                >
                  {compliance.cdm.linkText}
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div>
                <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-2">TG20:21</p>
                <h2
                  className="text-3xl font-extrabold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {compliance.tg20.heading}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-4">{compliance.tg20.body1}</p>
                <p className="text-muted-foreground leading-relaxed mb-6">{compliance.tg20.body2}</p>
                <Link
                  to="/guides/tg20-21-cdm-scaffolding-compliance"
                  className="inline-flex items-center gap-2 text-primary font-semibold text-sm hover:underline"
                >
                  {compliance.tg20.linkText}
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── REQUEST DOCUMENTATION ── */}
        <section id="request-documentation" className="py-16 bg-background border-b border-border" aria-labelledby="docs-heading">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <p className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-2">For Commercial Clients</p>
                <h2
                  id="docs-heading"
                  className="text-3xl font-extrabold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {compliance.documentation.heading}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-6">{compliance.documentation.body}</p>
                <ul className="space-y-2 mb-6">
                  {compliance.documentation.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="mailto:enquiries@allscaff.uk"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  enquiries@allscaff.uk
                </a>
              </div>
              <div>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        {/* ── COMPLIANCE RESOURCES ── */}
        <section className="py-16 bg-card" aria-labelledby="resources-heading">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              id="resources-heading"
              className="text-2xl font-extrabold text-foreground mb-6"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {compliance.resources.heading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link
                to="/guides/tg20-21-cdm-scaffolding-compliance"
                className="bg-background border border-border rounded-xl p-5 hover:border-primary transition-colors group"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </div>
                <p className="font-bold text-foreground text-sm mb-1.5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {compliance.resources.items[0].title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">{compliance.resources.items[0].description}</p>
              </Link>
              <Link
                to="/council-pavement-licences"
                className="bg-background border border-border rounded-xl p-5 hover:border-primary transition-colors group"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </div>
                <p className="font-bold text-foreground text-sm mb-1.5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {compliance.resources.items[1].title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">{compliance.resources.items[1].description}</p>
              </Link>
              <Link
                to="/scaffolding-design-compliance"
                className="bg-background border border-border rounded-xl p-5 hover:border-primary transition-colors group"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </div>
                <p className="font-bold text-foreground text-sm mb-1.5" style={{ fontFamily: 'var(--font-heading)' }}>
                  {compliance.resources.items[2].title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">{compliance.resources.items[2].description}</p>
              </Link>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
