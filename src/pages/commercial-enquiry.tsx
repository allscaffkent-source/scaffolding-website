import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { CheckCircle, Phone, Building2, Clock, Shield, Award } from 'lucide-react';
import CommercialEnquiryForm from '@/components/allscaff/CommercialEnquiryForm';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/commercial-enquiry`;
const title = 'Commercial Scaffolding Enquiry | Kent & South East London | All Scaffolding';
const description = 'Submit a commercial scaffolding enquiry to All Scaffolding Services Kent Ltd. Constructionline Gold accredited. We respond within 4 working hours. Covering Kent and South East London.';

const credentials = [
  { icon: Award, text: 'Constructionline Gold accredited' },
  { icon: Shield, text: 'Achilles SSIP certified' },
  { icon: CheckCircle, text: 'Full public liability insurance' },
  { icon: Building2, text: 'Commercial contracts from £5k to £500k+' },
  { icon: Clock, text: 'Response within 4 working hours' },
  { icon: Phone, text: 'Available Mon–Sun, 06:30–20:00' },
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
        { '@type': 'ListItem', position: 2, name: 'Commercial Enquiry', item: pageUrl },
      ],
    },
  ],
};

export default function CommercialEnquiryPage() {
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
              <Link to="/commercial-scaffolding" className="hover:text-primary transition-colors">Commercial Scaffolding</Link>
              <span className="text-muted-foreground/50">›</span>
              <span className="text-foreground">Commercial Enquiry</span>
            </nav>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
              <Clock className="w-3.5 h-3.5" />
              Response within 4 working hours
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              Commercial Scaffolding Enquiry
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-6">
              Tell us about your project and we'll get back to you within 4 working hours with a preliminary response. Providing full project details upfront means we can give you a more accurate, faster quotation — and get the right team assigned from day one.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#commercial-form" className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors">
                Submit your enquiry
              </a>
              <a href="tel:07956491594" className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors">
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
            </div>
          </div>
        </section>

        {/* ── CREDENTIALS STRIP ── */}
        <section className="py-10 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {credentials.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm text-foreground font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FORM + SIDEBAR ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Sidebar */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-card border border-border rounded-xl p-5">
                  <h2 className="font-bold text-foreground mb-3 text-sm" style={{ fontFamily: 'var(--font-heading)' }}>
                    Why provide full project details?
                  </h2>
                  <ul className="space-y-2.5">
                    {[
                      'Faster, more accurate quotation',
                      'Right team assigned from day one',
                      'Design requirements identified early',
                      'Programme conflicts flagged upfront',
                      'Fewer back-and-forth calls',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <CheckCircle className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Prefer to call?</p>
                  <a href="tel:07956491594" className="flex items-center gap-2 text-primary font-bold hover:underline">
                    <Phone className="w-4 h-4" />
                    07956 491594
                  </a>
                  <p className="text-xs text-muted-foreground mt-1">Mon–Sun, 06:30–20:00</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Accreditations</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">Constructionline Gold · Achilles SSIP · Over 34 years of scaffolding industry experience</p>
                </div>
              </div>

              {/* Form */}
              <div id="commercial-form" className="lg:col-span-2 bg-card border border-border rounded-xl p-6 lg:p-8">
                <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                  Project details
                </h2>
                <p className="text-sm text-muted-foreground mb-6">The more detail you provide, the faster and more accurate our response.</p>
                <CommercialEnquiryForm />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
