import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { CheckCircle, Clock, Phone, MapPin, Shield, Star } from 'lucide-react';
import SurveyForm from '@/components/allscaff/SurveyForm';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/free-site-survey`;
const title = 'Free Scaffolding Site Survey Kent & South East London | All Scaffolding';
const description = 'Book a free, no-obligation scaffolding site survey with All Scaffolding Services Kent Ltd. Over 34 years of experience. Covering Kent and South East London. Call 07956 491594.';

const benefits = [
  { icon: Clock, text: 'Confirmed within one working day' },
  { icon: CheckCircle, text: 'No obligation — completely free' },
  { icon: MapPin, text: 'Covering Kent & South East London' },
  { icon: Shield, text: 'Constructionline Gold accredited' },
  { icon: Star, text: 'Over 34 years of industry experience' },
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
        { '@type': 'ListItem', position: 2, name: 'Free Site Survey', item: pageUrl },
      ],
    },
  ],
};

export default function FreeSiteSurveyPage() {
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
              <span className="text-foreground">Free Site Survey</span>
            </nav>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
              <CheckCircle className="w-3.5 h-3.5" />
              No obligation — completely free
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              Book Your Free Scaffolding Site Survey
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-6">
              Not sure what scaffolding you need, or want an accurate quote before committing? Our experienced team will visit your site, assess the access requirements, and provide a detailed written quotation — at no cost and with no obligation.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#survey-form" className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-5 py-3 rounded-lg hover:bg-accent transition-colors">
                Book your free survey
              </a>
              <a href="tel:07956491594" className="inline-flex items-center gap-2 border border-border text-foreground font-semibold px-5 py-3 rounded-lg hover:border-primary hover:text-primary transition-colors">
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
            </div>
          </div>
        </section>

        {/* ── BENEFITS STRIP ── */}
        <section className="py-10 bg-background border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {benefits.map(({ icon: Icon, text }) => (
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

        {/* ── WHAT HAPPENS ── */}
        <section className="py-14 bg-background">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                  What happens at a site survey?
                </h2>
                <div className="space-y-5">
                  {[
                    { step: '01', title: 'We visit your site', body: 'One of our experienced scaffolding supervisors visits at a time that suits you — typically within 2–3 working days of your request.' },
                    { step: '02', title: 'We assess the access requirements', body: 'We measure the property, identify any access challenges (narrow passages, overhead cables, listed building constraints), and discuss your programme with you.' },
                    { step: '03', title: 'You receive a written quotation', body: 'We provide a detailed, fixed-price written quotation within 24 hours of the survey. No hidden extras, no vague estimates.' },
                    { step: '04', title: 'You decide — no pressure', body: 'There is absolutely no obligation to proceed. If you choose to go ahead, we can usually start within 5–7 working days.' },
                  ].map(({ step, title: t, body }) => (
                    <div key={step} className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-sm">
                        {step}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground mb-1">{t}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── FORM ── */}
              <div id="survey-form" className="bg-card border border-border rounded-xl p-6 lg:p-8">
                <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                  Request your free survey
                </h2>
                <p className="text-sm text-muted-foreground mb-6">We'll confirm your appointment within one working day.</p>
                <SurveyForm />
              </div>
            </div>
          </div>
        </section>

        {/* ── TRUST BAR ── */}
        <section className="py-10 bg-card border-t border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm text-muted-foreground mb-2">Trusted by homeowners, builders and developers across Kent and South East London</p>
            <p className="text-foreground font-semibold">Constructionline Gold · Achilles SSIP · Over 34 years of scaffolding industry experience</p>
          </div>
        </section>
      </main>
    </>
  );
}
