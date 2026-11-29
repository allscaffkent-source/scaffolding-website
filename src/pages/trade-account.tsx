import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { CheckCircle, Phone, Users, FileText, Clock, Star } from 'lucide-react';
import TradeAccountForm from '@/components/allscaff/TradeAccountForm';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/trade-account`;
const title = 'Trade Account Application | Scaffolding for Builders & Contractors | All Scaffolding Kent';
const description = 'Apply for a trade account with All Scaffolding Services Kent Ltd. Priority scheduling, dedicated account manager, monthly invoicing and preferential rates for builders, roofers and contractors across Kent and South East London.';

const benefits = [
  { icon: Clock, title: 'Priority scheduling', body: 'Trade account holders get priority booking across our full coverage area in Kent and South East London.' },
  { icon: Users, title: 'Dedicated account manager', body: 'One point of contact who knows your business, your sites and your programme.' },
  { icon: FileText, title: 'Consolidated monthly invoicing', body: 'One invoice per month covering all jobs — no chasing individual receipts.' },
  { icon: Star, title: 'Preferential rates', body: 'Competitive pricing on repeat bookings, with volume discounts available for high-frequency customers.' },
  { icon: CheckCircle, title: 'Constructionline Gold accredited', body: 'We hold Constructionline Gold and Achilles SSIP — accepted on most principal contractor approved lists.' },
  { icon: Phone, title: 'Direct line to our team', body: 'Trade customers get a direct number for our operations team — no waiting in a general queue.' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: title,
      description,
      url: pageUrl,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-11-25',
      dateModified: '2026-11-25',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Trade Account', item: pageUrl },
      ],
    },
  ],
};

export default function TradeAccountPage() {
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
        {/* ── HERO ── */}
        <section className="bg-card border-b border-border py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 flex-wrap">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <span className="text-muted-foreground/50">›</span>
              <span className="text-foreground">Trade Account</span>
            </nav>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
              <Users className="w-3.5 h-3.5" />
              For builders, roofers &amp; contractors
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              Apply for a Trade Account
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-6">
              If you're a builder, roofer, bricklayer, developer or facilities manager who needs reliable scaffolding across multiple sites, a trade account with All Scaffolding Services Kent Ltd gives you priority access, simplified billing and a dedicated point of contact.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#trade-form" className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors">
                Apply now — takes 3 minutes
              </a>
              <a href="tel:07956491594" className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors">
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
            </div>
          </div>
        </section>

        {/* ── BENEFITS ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              What you get with a trade account
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
              {benefits.map(({ icon: Icon, title: t, body }) => (
                <div key={t} className="bg-card border border-border rounded-xl p-5">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <p className="font-semibold text-foreground mb-1.5 text-sm">{t}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{body}</p>
                </div>
              ))}
            </div>

            {/* ── FORM ── */}
            <div id="trade-form" className="max-w-2xl mx-auto bg-card border border-border rounded-xl p-6 lg:p-8">
              <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                Trade account application
              </h2>
              <p className="text-sm text-muted-foreground mb-6">Takes about 3 minutes. Our accounts team reviews applications within 2 working days.</p>
              <TradeAccountForm />
            </div>
          </div>
        </section>

        {/* ── TRUST ── */}
        <section className="py-10 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-foreground font-semibold">Constructionline Gold · Achilles SSIP · Over 34 years of scaffolding industry experience</p>
            <p className="text-sm text-muted-foreground mt-1">Covering Kent and South East London from our Hextable base</p>
          </div>
        </section>
      </main>
    </>
  );
}
