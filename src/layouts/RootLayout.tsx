import { Helmet } from '@dr.pogodin/react-helmet';
import { type ReactElement } from 'react';
import { ScrollRestoration, useLocation } from 'react-router';

import HomepageSameAsJsonLd from '@/components/HomepageSameAsJsonLd';
import Footer from '@/layouts/parts/Footer';
import Header from '@/layouts/parts/Header';
import Website from '@/layouts/Website';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import WhatsAppFloat from '@/components/allscaff/WhatsAppFloat';
import MobileContactBar from '@/components/allscaff/MobileContactBar';

interface RootLayoutProps {
children: ReactElement;
}

const INDEXED_LOCAL_SLUGS = new Set([
'/scaffolding-dartford',
'/scaffolding-in-swanley',
'/scaffolding-in-bexley',
'/scaffolding-in-bromley',
'/scaffolding-in-sidcup',
'/scaffolding-in-gravesend',
'/scaffolding-in-maidstone',
'/scaffolding-in-medway',
'/scaffolding-in-gillingham',
'/scaffolding-in-orpington',
'/scaffolding-in-erith',
'/scaffolding-in-chislehurst',
'/scaffolding-in-greenhithe',
'/scaffolding-in-swanscombe',
'/scaffolding-in-sevenoaks',
'/scaffolding-in-tonbridge',
'/commercial-scaffolding-croydon',
]);

function isDoorwayOrDistantPage(pathname: string): boolean {
const clean = pathname.replace(/\/+$/, '') || '/';
if (INDEXED_LOCAL_SLUGS.has(clean)) return false;

// Noindex distant town pages (/scaffolding-in-margate, /scaffolding-in-worthing, etc.)
if (clean.startsWith('/scaffolding-in-')) return true;

// Noindex service+town combination pages (e.g. /chimney-scaffolding-beckenham, /commercial-scaffolding-bexley)
const serviceTownPrefixes = [
'/chimney-scaffolding-',
'/commercial-scaffolding-',
'/domestic-scaffolding-',
'/industrial-scaffolding-',
'/new-build-scaffolding-',
'/rendering-scaffolding-',
'/repointing-scaffolding-',
'/solar-panel-scaffolding-',
'/scaffolding-for-roofers-',
'/scaffolding-hire-',
'/emergency-scaffolding-',
'/temporary-roof-',
];

return serviceTownPrefixes.some((prefix) => clean.startsWith(prefix));
}

export default function RootLayout({ children }: RootLayoutProps) {
const { pathname } = useLocation();
const shouldNoindex = isDoorwayOrDistantPage(pathname);

return (
<Website>
<GoogleAnalytics />
<Helmet>
<title>Scaffolding Kent &amp; South East London | All Scaffolding</title>
<meta
name="description"
content="All Scaffolding Services Kent Ltd - Constructionline Gold &amp; SSIP accredited scaffolding contractor. Domestic, commercial &amp; industrial scaffolding across Dartford, Kent &amp; South East London. Call 01322 222 888 for a free quote."
/>
{shouldNoindex && <meta name="robots" content="noindex, follow" />}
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
