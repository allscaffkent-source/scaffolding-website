import { Link } from 'react-router';
import { Phone, CheckCircle2 } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const AREAS =
  'Dartford • Gravesend • Maidstone • Medway • Sittingbourne • Sevenoaks • Tonbridge • Tunbridge Wells • Bromley • Bexley • Greenwich • Lewisham • Croydon • Orpington • Swanley • Chatham • Rochester • Gillingham • Ashford • Canterbury';

const BADGES = ['Constructionline Gold', 'Achilles SSIP', '£10m Public Liability'];

export interface ServiceFAQ {
  q: string;
  a: string;
}

export interface ServicePageProps {
  breadcrumb: string;
  eyebrow: string;
  h1: string;
  tagline: string;
  intro: string;
  sections: { heading: string; items: string[] }[];
  whyItems: string[];
  pricingFactors: string[];
  faqs: ServiceFAQ[];
  ctaHeading: string;
  metaTitle: string;
  metaDesc: string;
  canonicalPath: string;
}

export default function ServicePage({
  breadcrumb,
  eyebrow,
  h1,
  tagline,
  intro,
  sections,
  whyItems,
  pricingFactors,
  faqs,
  ctaHeading,
}: ServicePageProps) {
  return (
    <main>
      {/* Hero */}
      <section className="bg-background border-b border-border py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-foreground font-medium">{breadcrumb}</li>
            </ol>
          </nav>
          <div className="max-w-3xl">
            <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{eyebrow}</span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              {h1}
            </h1>
            <p className="text-muted-foreground text-lg mb-6">{tagline}</p>
            <div className="flex flex-wrap gap-2 mb-8">
              {BADGES.map((b) => (
                <span key={b} className="text-primary text-xs font-semibold bg-card border border-border px-3 py-1.5 rounded-full">{b}</span>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">
                Get a Free Quote
              </a>
              <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors">
                <Phone className="w-4 h-4" />
                Call 07956 491594
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="py-16 bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
          <p className="text-muted-foreground text-base leading-relaxed">{intro}</p>
        </div>
      </section>

      {/* Content sections */}
      {sections.map((sec, i) => (
        <section key={i} className={`py-16 ${i % 2 === 0 ? 'bg-background' : 'bg-card'} border-b border-border`}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {sec.heading}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sec.items.map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* Why choose */}
      <section className="py-16 bg-primary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-primary-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
            Why Choose All Scaffolding Services Kent Ltd?
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {whyItems.map((item) => (
              <li key={item} className="flex items-start gap-2 text-primary-foreground/90 text-sm">
                <CheckCircle2 className="w-4 h-4 text-primary-foreground shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 bg-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
            Pricing
          </h2>
          <p className="text-muted-foreground text-sm mb-4">Pricing depends on:</p>
          <ul className="space-y-2 mb-6">
            {pricingFactors.map((f) => (
              <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">
            Get a Competitive Quote
          </a>
        </div>
      </section>

      {/* Areas */}
      <section className="py-16 bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
            Areas We Cover
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">{AREAS}</p>
        </div>
      </section>

      {/* FAQs */}
      {faqs.length > 0 && (
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded bg-card px-6 data-[state=open]:border-primary/40">
                  <AccordionTrigger className="text-left text-foreground font-semibold text-base py-5 hover:text-primary hover:no-underline transition-colors [&>svg]:text-primary">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      {/* Contact */}
      <section className="py-20 bg-card border-t border-border" id="contact">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="space-y-6">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Get in Touch</span>
              <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                {ctaHeading}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed">
                Contact our team today for a free, no-obligation quote. We cover all areas across Kent and South East London.
              </p>
              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                    <Phone className="w-4 h-4 text-primary-foreground" />
                  </span>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p>
                    <a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary">
                    <svg className="w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Email</p>
                    <a href="mailto:enquiries@allscaff.uk" className="text-foreground font-semibold hover:text-primary transition-colors">enquiries@allscaff.uk</a>
                  </div>
                </div>
              </div>
            </div>
            <div><ContactForm /></div>
          </div>
        </div>
      </section>
    </main>
  );
}
