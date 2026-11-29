import { Helmet } from '@dr.pogodin/react-helmet';
import { Phone, Mail, Clock, MapPin } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import { Link } from 'react-router';
import { contact } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';

const siteUrl = 'https://allscaff.uk';
const slug = 'contact';
const pageUrl = `${siteUrl}/${slug}`;
const title = 'Contact All Scaffolding Services Kent | Free Quote';
const description =
  'Contact All Scaffolding Services Kent Ltd for a free scaffolding quote. Call, WhatsApp or use our online form. We cover Kent, South East London and surrounding areas.';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      '@id': `${pageUrl}#webpage`,
      name: title,
      url: pageUrl,
      description,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
      datePublished: '2026-10-31',
      dateModified: '2026-10-31',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Contact', item: pageUrl },
      ],
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${siteUrl}/#organization`,
      name: 'All Scaffolding Services Kent Ltd',
      url: siteUrl,
      telephone: '+447956491594',
      email: 'enquiries@allscaff.uk',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'The Coach House, Lower Road, Hextable',
        addressLocality: 'Swanley',
        addressRegion: 'Kent',
        postalCode: 'BR8 7RZ',
        addressCountry: 'GB',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '06:30',
          closes: '20:00',
        },
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+447956491594',
          contactType: 'customer service',
          contactOption: 'TollFree',
          areaServed: ['GB'],
          availableLanguage: 'English',
          hoursAvailable: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '06:30',
            closes: '20:00',
          },
        },
        {
          '@type': 'ContactPoint',
          email: 'enquiries@allscaff.uk',
          contactType: 'customer service',
          availableLanguage: 'English',
        },
      ],
      sameAs: [
        'https://www.facebook.com/250845948116658',
        'https://maps.google.com/maps?cid=13243803471925585921',
      ],
    },
  ],
};

export default function ContactPage() {
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta name="twitter:card" content="summary_large_image" />

        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── HERO ── */}
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">Contact</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
              <h1
                className="text-3xl md:text-5xl font-extrabold text-foreground mb-4 leading-tight"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {contact.hero.heading}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                {contact.hero.intro}
              </p>
            </div>
          </div>
        </section>

        {/* ── CONTACT DETAILS + FORM ── */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

              {/* Left — contact details */}
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {contact.getInTouch.heading}
                </h2>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded flex items-center justify-center shrink-0"
                      style={{ background: 'hsl(var(--primary))' }}
                    >
                      <Phone className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                        {contact.getInTouch.phoneLabel}
                      </p>
                      <a
                        href="tel:+447956491594"
                        className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                      >
                        {contact.getInTouch.phoneNumber}
                      </a>
                      <p className="text-sm text-muted-foreground mt-1">{contact.getInTouch.phoneNote}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded flex items-center justify-center shrink-0"
                      style={{ background: 'hsl(var(--primary))' }}
                    >
                      <Mail className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                        {contact.getInTouch.emailLabel}
                      </p>
                      <a
                        href="mailto:enquiries@allscaff.uk"
                        className="text-base text-foreground hover:text-primary transition-colors"
                      >
                        {contact.getInTouch.emailAddress}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded flex items-center justify-center shrink-0"
                      style={{ background: 'hsl(var(--primary))' }}
                    >
                      <Clock className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                        {contact.getInTouch.hoursLabel}
                      </p>
                      <p className="text-base text-foreground">{contact.getInTouch.hoursDays}</p>
                      <p className="text-base text-foreground">{contact.getInTouch.hoursTimes}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded flex items-center justify-center shrink-0"
                      style={{ background: 'hsl(var(--primary))' }}
                    >
                      <MapPin className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                        {contact.getInTouch.addressLabel}
                      </p>
                      <p className="text-base text-foreground">{contact.getInTouch.addressLine1}</p>
                      <p className="text-base text-foreground">{contact.getInTouch.addressLine2}</p>
                      <a
                        href="https://maps.google.com/maps?cid=13243803471925585921"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline mt-1 inline-block"
                      >
                        {contact.getInTouch.mapsLinkText}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-10">
                  <WhatsAppCTA
                    message="Hello, I would like to enquire about scaffolding."
                    label={contact.getInTouch.whatsappLabel}
                  />
                </div>

                <div className="mt-8 p-5 border border-border rounded bg-background">
                  <p className="text-sm font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                    {contact.getInTouch.coverageHeading}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {contact.getInTouch.coverageBody}
                  </p>
                  <Link
                    to="/scaffolding-areas"
                    className="text-sm text-primary hover:underline mt-2 inline-block"
                  >
                    {contact.getInTouch.coverageLinkText}
                  </Link>
                </div>
              </div>

              {/* Right — enquiry form */}
              <div>
                <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
                <h2
                  className="text-2xl md:text-3xl font-extrabold text-foreground mb-8"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {contact.enquiryForm.heading}
                </h2>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
