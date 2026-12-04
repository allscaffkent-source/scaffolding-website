import { Helmet } from '@dr.pogodin/react-helmet';
import { type ReactElement } from 'react';
import { ScrollRestoration } from 'react-router';

import HomepageSameAsJsonLd from '@/components/HomepageSameAsJsonLd';
import Footer from '@/layouts/parts/Footer';
import Header from '@/layouts/parts/Header';
import Website from '@/layouts/Website';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import WhatsAppFloat from '@/components/allscaff/WhatsAppFloat';
import MobileContactBar from '@/components/allscaff/MobileContactBar';

/**
 * Root layout component that wraps all pages with consistent header and footer.
 *
 * To customize the header or footer, directly edit the Header.tsx and Footer.tsx
 * files in the layouts/parts directory.
 *
 * Site-wide <title> and <meta> live in the <Helmet> below. Individual pages can
 * override them by rendering their own <Helmet> — last-mounted wins.
 */
interface RootLayoutProps {
  children: ReactElement;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <Website>
      <GoogleAnalytics />
      <Helmet>
        <title>Scaffolding Kent & South East London | All Scaffolding</title>
        <meta name="description" content="All Scaffolding Services Kent Ltd — Constructionline Gold & SSIP accredited scaffolding contractor. Domestic, commercial & industrial scaffolding across Dartford, Kent & South East London-call 01322 222 888 for a free quote." />
      </Helmet>
      <HomepageSameAsJsonLd />
      <ScrollRestoration />
      <Header />
      <div className="pb-16 md:pb-0">
        {children}
      </div>
      <Footer />
      <WhatsAppFloat />
      <MobileContactBar />
    </Website>
  );
}
