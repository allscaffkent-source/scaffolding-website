import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { terms_and_conditions } from 'virtual:content';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/terms-and-conditions`;

export default function TermsAndConditionsPage() {
  return (
    <>
      <Helmet>
        <title>{terms_and_conditions.metaTitle}</title>
        <meta name="description" content={terms_and_conditions.metaDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={terms_and_conditions.metaTitle} />
        <meta property="og:description" content={terms_and_conditions.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${pageUrl}#webpage`,
              name: terms_and_conditions.metaTitle,
              url: pageUrl,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${pageUrl}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: terms_and_conditions.breadcrumb, item: pageUrl },
              ],
            },
          ],
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* Header */}
        <section className="bg-background border-b border-border py-14 md:py-18">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{terms_and_conditions.breadcrumb}</li>
              </ol>
            </nav>
            <h1
              className="text-4xl sm:text-5xl font-extrabold text-foreground leading-tight mb-4"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {terms_and_conditions.h1}
            </h1>
            <p className="text-muted-foreground text-base">
              Last updated: <span>{terms_and_conditions.lastUpdated}</span>
            </p>
          </div>
        </section>

        {/* Body */}
        <section className="py-14 md:py-18">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Intro */}
            <p className="text-muted-foreground text-base leading-relaxed mb-10 border-l-4 border-primary pl-5">
              {terms_and_conditions.intro}
            </p>

            {/* Sections */}
            {terms_and_conditions.sections.map((section) => (
              <div key={section.id} className="mb-10">
                <h2
                  className="text-xl sm:text-2xl font-bold text-foreground mb-4"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {section.heading}
                </h2>
                {section.body.map((para) => (
                  <p key={para.id} className="text-muted-foreground text-base leading-relaxed mb-3">
                    {para.text}
                  </p>
                ))}
              </div>
            ))}

            {/* Contact details */}
            <div className="mt-12 border-t border-border pt-10">
              <h2
                className="text-xl sm:text-2xl font-bold text-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                13. Contact Details
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed mb-2">
                If you have any questions about these Terms, or wish to raise a complaint, please contact us:
              </p>
              <address className="not-italic text-muted-foreground text-base leading-relaxed space-y-1">
                <p><strong className="text-foreground">All Scaffolding Services Kent Ltd</strong></p>
                <p>The Coach House, Lower Rd, Hextable, Swanley BR8 7RZ</p>
                <p>
                  Telephone:{' '}
                  <a href="tel:07956491594" className="text-primary hover:underline">
                    07956 491594
                  </a>
                </p>
                <p>
                  Email:{' '}
                  <a href="mailto:enquiries@allscaff.uk" className="text-primary hover:underline">
                    enquiries@allscaff.uk
                  </a>
                </p>
              </address>

              <p className="text-muted-foreground text-base leading-relaxed mt-6">
                For information on how we handle your personal data, please read our{' '}
                <Link to="/privacy-policy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>

          </div>
        </section>
      </main>
    </>
  );
}
