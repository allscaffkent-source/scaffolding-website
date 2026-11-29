import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { CheckCircle, Phone, Clock } from 'lucide-react';

const siteUrl = 'https://allscaff.uk';
const pageUrl = `${siteUrl}/commercial-enquiry/confirmed`;

export default function CommercialEnquiryConfirmedPage() {
  return (
    <>
      <Helmet>
        <title>Commercial Enquiry Received | All Scaffolding Services Kent Ltd</title>
        <meta name="description" content="Your commercial scaffolding enquiry has been received. Our commercial team will respond within 4 working hours." />
        <link rel="canonical" href={pageUrl} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <main>
        <section className="min-h-[60vh] flex items-center justify-center py-20 bg-background">
          <div className="max-w-lg mx-auto px-4 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-extrabold text-foreground mb-3" style={{ fontFamily: 'var(--font-heading)' }}>
              Commercial enquiry received
            </h1>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Thank you — we've received your commercial scaffolding enquiry. A member of our commercial team will contact you within <strong className="text-foreground">4 working hours</strong>. Check your inbox for a confirmation email.
            </p>
            <div className="bg-card border border-border rounded-xl p-5 mb-8 text-left space-y-3">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm text-foreground">Response within 4 working hours</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm text-foreground">Urgent? Call <a href="tel:07956491594" className="text-primary font-semibold hover:underline">07956 491594</a></span>
              </div>
            </div>
            <Link to="/commercial-scaffolding" className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded-lg hover:bg-accent transition-colors">
              View commercial scaffolding services
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
