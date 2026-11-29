import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { privacy_policy } from 'virtual:content';
import { DEFAULT_OG_IMAGE } from '@/lib/og-image';

const siteUrl = 'https://allscaff.uk';

export default function PrivacyPolicyPage() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy | All Scaffolding Services Kent Ltd</title>
        <meta name="description" content="Privacy policy for All Scaffolding Services Kent Ltd explaining how we collect, use and protect personal information in line with UK data protection laws." />
        <link rel="canonical" href={`${siteUrl}/privacy-policy`} />
        <meta name="robots" content="noindex" />
      <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />

      <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />

      </Helmet>
      <main>
        <section className="bg-background border-b border-border py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">Privacy Policy</li>
              </ol>
            </nav>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>{privacy_policy.title}</h1>
            <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground text-sm leading-relaxed">
              <p>This privacy policy explains how All Scaffolding Services Kent Limited ("we", "us", "our") collects, uses and protects personal information in accordance with UK data protection laws, including the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.</p>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">Who We Are</h2>
              <p>All Scaffolding Services Kent Limited is a scaffolding contractor based at {privacy_policy.address}. You can contact us at {privacy_policy.email} or {privacy_policy.phone}.</p>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">What Information We Collect</h2>
              <p>We may collect the following personal information when you contact us via our website, telephone or email:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Your name</li>
                <li>Your email address</li>
                <li>Your telephone number</li>
                <li>Your property address or site address</li>
                <li>Details of your scaffolding requirements</li>
              </ul>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">How We Use Your Information</h2>
              <p>We use your personal information to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Respond to your enquiries and provide quotations</li>
                <li>Arrange site surveys and scaffolding installations</li>
                <li>Communicate with you about your project</li>
                <li>Comply with our legal obligations</li>
              </ul>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">Legal Basis for Processing</h2>
              <p>We process your personal data on the basis of legitimate interests (responding to enquiries and providing services) and, where applicable, to fulfil a contract with you.</p>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">Data Retention</h2>
              <p>We retain personal data only for as long as necessary to fulfil the purposes for which it was collected, or as required by law.</p>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">Your Rights</h2>
              <p>Under UK GDPR, you have the right to access, correct, or request deletion of your personal data. To exercise these rights, please contact us at enquiries@allscaff.uk.</p>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">Cookies</h2>
              <p>Our website may use cookies to analyse website traffic and improve your experience. You can control cookie settings through your browser.</p>
              <h2 className="text-foreground font-bold text-xl mt-8 mb-3">Contact Us</h2>
              <p>If you have any questions about this privacy policy, please contact us at {privacy_policy.email} or call {privacy_policy.phone}.</p>
              <p className="text-xs text-muted-foreground/60 mt-8">Last updated: {privacy_policy.lastUpdated}</p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
