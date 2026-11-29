import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { about_us } from 'virtual:content';
import { CheckCircle2, HardHat, MapPin, Phone, Shield, Users } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import ConstructionlineCertificate from '@/components/allscaff/ConstructionlineCertificate';
import AccreditationCertificate from '@/components/allscaff/AccreditationCertificate';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/about-us`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AboutPage',
      '@id': `${pageUrl}#webpage`,
      name: about_us.metaTitle,
      url: pageUrl,
      description: about_us.metaDesc,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      datePublished: '2026-09-08',
      dateModified: '2026-09-23',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'About Us', item: pageUrl },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: about_us.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

export default function AboutUsPage() {
  return (
    <>
      <Helmet>
        <title>{about_us.metaTitle}</title>
        <meta name="description" content={about_us.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={about_us.metaTitle} />
        <meta property="og:description" content={about_us.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={about_us.metaTitle} />
        <meta name="twitter:description" content={about_us.metaDesc} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd).replace(/</g, '\\u003c')}
        </script>
      </Helmet>

      <main>
        {/* ── Hero / H1 ── */}
        <section className="bg-background py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/" className="hover:text-primary transition-colors">
                    Home
                  </Link>
                </li>
                <li className="text-muted-foreground">/</li>
                <li className="text-foreground/70">About Us</li>
              </ol>
            </nav>

            <h1 className="font-['Barlow_Condensed'] text-4xl md:text-5xl lg:text-6xl font-bold text-foreground uppercase tracking-tight mb-6">
              {about_us.h1}
            </h1>
            <p className="text-foreground/80 text-lg md:text-xl leading-relaxed max-w-3xl mb-4">
              {about_us.introP1}
            </p>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-3xl">
              {about_us.introP2}
            </p>
          </div>
        </section>

        {/* ── Experience ── */}
        <section className="bg-card py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4 mb-8">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <HardHat className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight pt-1">
                {about_us.experienceHeading}
              </h2>
            </div>
            <div className="max-w-3xl space-y-5">
              <p className="text-foreground/80 text-base md:text-lg leading-relaxed">
                {about_us.experienceP1}
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                {about_us.experienceP2}
              </p>
            </div>
          </div>
        </section>

        {/* ── Accreditations ── */}
        <section className="bg-background py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4 mb-8">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight pt-1">
                {about_us.accreditationsHeading}
              </h2>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl">
              {about_us.accreditations.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Certificate cards — compact grid, no inline PDF viewers */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
              <ConstructionlineCertificate />
              <AccreditationCertificate
                filePath="/data/Silver.pdf"
                label="Constructionline Silver Member Certificate — All Scaffolding Services Kent Ltd"
                downloadName="Constructionline-Silver-Certificate-All-Scaffolding-Services-Kent"
                title="Constructionline Silver"
              />
              <AccreditationCertificate
                filePath="/data/Bronze.pdf"
                label="Constructionline Bronze Member Certificate — All Scaffolding Services Kent Ltd"
                downloadName="Constructionline-Bronze-Certificate-All-Scaffolding-Services-Kent"
                title="Constructionline Bronze"
              />
              <AccreditationCertificate
                filePath="/data/SSIP_DTS.pdf"
                label="Achilles SSIP Accreditation Certificate — All Scaffolding Services Kent Ltd"
                downloadName="Achilles-SSIP-Certificate-All-Scaffolding-Services-Kent"
                title="Achilles SSIP"
                meta="Independently assessed health and safety pre-qualification"
              />
              <AccreditationCertificate
                filePath="/Cert_Sustainability.pdf"
                label="Achilles Sustainability Certificate — All Scaffolding Services Kent Ltd"
                downloadName="Achilles-Sustainability-Certificate-All-Scaffolding-Services-Kent"
                title="Achilles Sustainability"
                meta="Issued by Achilles Information Limited — 31 July 2026"
              />
            </div>

            {/* Achilles Network Silver — file retained but not displayed as a current accreditation */}
          </div>
        </section>

        {/* ── What We Do ── */}
        <section className="bg-background py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight pt-1">
                {about_us.whatWeDoHeading}
              </h2>
            </div>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-10 max-w-3xl">
              {about_us.whatWeDoIntro}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {about_us.services.map((service) => (
                <div
                  key={service.id}
                  className="bg-card border border-border rounded-lg p-5"
                >
                  <h3 className="font-['Barlow_Condensed'] text-lg font-semibold text-primary uppercase tracking-wide mb-2">
                    {service.name}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {service.desc}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-muted-foreground text-sm">
              View our full range of services on the{' '}
              <Link to="/core-services" className="text-primary hover:underline">
                scaffolding services
              </Link>{' '}
              page, or find out more about{' '}
              <Link to="/domestic-scaffolding" className="text-primary hover:underline">
                domestic scaffolding
              </Link>{' '}
              and{' '}
              <Link to="/commercial-scaffolding" className="text-primary hover:underline">
                commercial scaffolding
              </Link>
              .
            </p>
          </div>
        </section>

        {/* ── Who We Work With ── */}
        <section className="bg-card py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4 mb-8">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight pt-1">
                {about_us.whoWeWorkWithHeading}
              </h2>
            </div>
            <div className="max-w-3xl space-y-5">
              <p className="text-foreground/80 text-base md:text-lg leading-relaxed">
                {about_us.whoWeWorkWithP1}
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                {about_us.whoWeWorkWithP2}
              </p>
            </div>
          </div>
        </section>

        {/* ── Our Approach ── */}
        <section className="bg-background py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4 mb-8">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight pt-1">
                {about_us.approachHeading}
              </h2>
            </div>
            <div className="max-w-3xl space-y-5">
              <p className="text-foreground/80 text-base md:text-lg leading-relaxed">
                {about_us.approachP1}
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                {about_us.approachP2}
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                {about_us.approachP3}
              </p>
            </div>
          </div>
        </section>

        {/* ── Areas We Serve ── */}
        <section className="bg-card py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4 mb-8">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight pt-1">
                {about_us.areasHeading}
              </h2>
            </div>
            <div className="max-w-3xl space-y-5">
              <p className="text-foreground/80 text-base md:text-lg leading-relaxed">
                {about_us.areasP1}
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                {about_us.areasP2}
              </p>
            </div>
            <p className="mt-8 text-muted-foreground text-sm">
              See the full list of areas on our{' '}
              <Link to="/scaffolding-areas" className="text-primary hover:underline">
                scaffolding areas
              </Link>{' '}
              page.
            </p>
          </div>
        </section>

        {/* ── FAQs ── */}
        <section className="bg-background py-16 md:py-20 border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight mb-10">
              Frequently Asked Questions
            </h2>
            <dl className="space-y-4 max-w-3xl">
              {about_us.faqs.map((faq) => (
                <div key={faq.id} className="border border-border rounded px-5 py-4">
                  <dt className="text-sm font-semibold text-foreground mb-2">{faq.q}</dt>
                  <dd className="text-sm text-muted-foreground leading-relaxed">{faq.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── CTA / Contact ── */}
        <section className="bg-background py-16 md:py-20" id="contact">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Phone className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="font-['Barlow_Condensed'] text-3xl md:text-4xl font-bold text-foreground uppercase tracking-tight pt-1">
                {about_us.ctaHeading}
              </h2>
            </div>
            <div className="max-w-3xl space-y-4 mb-10">
              <p className="text-foreground/80 text-base md:text-lg leading-relaxed">
                {about_us.ctaP1}
              </p>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                {about_us.ctaP2}
              </p>
            </div>
            <div className="mb-8">
              <WhatsAppCTA />
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
