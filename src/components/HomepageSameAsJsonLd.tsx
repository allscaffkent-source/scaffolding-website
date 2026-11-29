import { Helmet } from '@dr.pogodin/react-helmet';
import { type ReactElement } from 'react';
import { useLocation } from 'react-router';

import { buildHomepageSameAsJsonLdDocument } from '@/lib/organization-json-ld';
import { useJsonLdSiteUrl } from '@/lib/json-ld-site-url-context';
import { siteMeta } from '@/lib/site-meta';

/**
 * Injects a baseline Organization JSON-LD node (name + sameAs) on every page
 * EXCEPT the homepage (/), where the richer LocalBusiness @graph in index.tsx
 * already declares the same /#organization @id. Emitting both on the homepage
 * would create two conflicting entity declarations for the same @id.
 *
 * On all other pages this node allows WebPage nodes to reference /#organization
 * by @id and have the entity resolved correctly by structured-data parsers.
 */
export default function HomepageSameAsJsonLd(): ReactElement | null {
  const siteUrl: string = useJsonLdSiteUrl();
  const { pathname } = useLocation();

  // Suppress on homepage — index.tsx owns the full LocalBusiness @graph there
  if (!siteUrl || pathname === '/') {
    return null;
  }

  const jsonLd: Record<string, unknown> = buildHomepageSameAsJsonLdDocument({
    siteUrl,
    organizationName: siteMeta.name.trim() || new globalThis.URL(siteUrl).hostname,
  });

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
    </Helmet>
  );
}
