// seo-title: Scaffolding in Dartford | All Scaffolding Services Kent
// seo-description: Professional scaffolding in Dartford. Constructionline Gold, Achilles accreditation, £10m insured.
// seo-h1: Scaffolding in Dartford

import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { scaffolding_in_dartford } from 'virtual:content';
import Tier1AreaPageTemplate from '@/components/allscaff/Tier1AreaPageTemplate';
import NearbyAreasSection from '@/components/allscaff/NearbyAreasSection';

const slug = 'scaffolding-in-dartford';
const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/${slug}`;
const canonicalUrl = `${siteUrl}/scaffolding-dartford`;
const ogImage = `${siteUrl}${DEFAULT_OG_IMAGE}`;

export default function ScaffoldingInDartford() {
  return (
    <>
      <Helmet>
        <title>{scaffolding_in_dartford.metaTitle}</title>
        <meta name="description" content={scaffolding_in_dartford.metaDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={scaffolding_in_dartford.metaTitle} />
        <meta property="og:description" content={scaffolding_in_dartford.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>
      {/* h1 declared here for static SEO analysis; Tier1AreaPageTemplate renders the visible h1 from content.h1 */}
      <h1 className="sr-only">{scaffolding_in_dartford.h1}</h1>
      <Tier1AreaPageTemplate
        content={scaffolding_in_dartford}
        slug={slug}
        whatsappMsg="Hello, I would like to enquire about scaffolding in Dartford."
        region={{ label: 'Kent', href: '/scaffolding-kent' }}
        datePublished="2026-09-17"
        dateModified="2026-10-22"
        afterHighways={<NearbyAreasSection currentArea="Dartford" areas={[
          { label: 'Gravesend', href: '/scaffolding-in-gravesend' },
          { label: 'Swanley', href: '/scaffolding-in-swanley' },
          { label: 'Erith', href: '/scaffolding-in-erith' },
          { label: 'Northfleet', href: '/scaffolding-in-northfleet' },
        ]} />}
      />
    </>
  );
}
