import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    q: 'What scaffolding services do you offer?',
    a: 'Domestic and residential scaffolding, commercial scaffolding, industrial scaffolding, temporary roof systems, chimney scaffolding, edge protection, birdcage scaffolding, loft conversion scaffolding, and bespoke access solutions. We work for homeowners, roofing contractors, builders, main contractors and local authorities across Kent and South East London.',
  },
  {
    q: 'Do you work on both residential and commercial properties?',
    a: "Yes — from a chimney scaffold on a terraced house in Dartford to a multi-storey commercial project in South East London. We adapt the scaffold design to the specific requirements of each site and client.",
  },
  {
    q: 'Can you provide temporary roof systems?',
    a: 'Yes. We design and erect temporary roof systems that provide full weather protection for re-roofing works, structural repairs and construction projects. Systems are designed to suit any roof shape or pitch and comply with current health and safety regulations.',
  },
  {
    q: 'Are you accredited and insured?',
    a: 'We hold Constructionline Gold and Achilles SSIP accreditations. All operatives hold current CISRS cards. We carry £10 million Public Liability Insurance. All scaffolding is erected in accordance with the Work at Height Regulations 2005 and current British Standards.',
  },
  {
    q: 'Do you offer emergency scaffolding?',
    a: 'Yes. We offer emergency call-out for storm damage, structural failures and safety-critical access requirements. Call 07956 491594 directly — do not use the contact form for emergencies.',
  },
  {
    q: 'How do I get a quote?',
    a: 'Call 07956 491594, email enquiries@allscaff.uk, or complete the contact form on this page. We offer free site surveys and written quotations. Most enquiries are responded to the same working day.',
  },
  {
    q: 'What insurance do you carry?',
    a: 'We carry £10 million Public Liability Insurance on every project — domestic, commercial and industrial. Insurance certificates are available on request.',
  },
  {
    q: 'Do I need a council licence for scaffolding on a pavement or road, and do you arrange it?',
    a: 'Yes—if scaffolding needs to sit on a public pavement, footpath, or highway, a council pavement licence is required. We handle the entire permit application process with your local council across Kent and South East London (including Bexley, Bromley, Dartford, and Greenwich) so your project stays fully compliant.',
  },
];

export default function FAQSection() {
  return (
    <section className="py-20 bg-background" id="faq">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-primary text-xs font-semibold uppercase tracking-[0.2em] mb-3 block">
            Frequently Asked Questions
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold text-foreground leading-tight"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Scaffolding FAQs –{' '}
            <span className="text-primary">Kent, South East London & Commercial Compliance</span>
          </h2>
        </div>

        <Accordion type="single" collapsible className="space-y-2">
          {faqs.map((faq, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="border border-border rounded bg-card px-6 data-[state=open]:border-primary/40"
            >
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
  );
}
