import { DEFAULT_OG_IMAGE } from '@/lib/og-image';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { service_pages, chimney_scaffolding } from 'virtual:content';
import { Phone } from 'lucide-react';
import ContactForm from '@/components/allscaff/ContactForm';
import WhatsAppCTA from '@/components/allscaff/WhatsAppCTA';
import RelatedServices from '@/components/allscaff/RelatedServices';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const siteUrl = 'https://allscaff.uk';
const page = service_pages.find((p) => p.slug === 'chimney-scaffolding')!;

export default function ChimneyScaffoldingPage() {
  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDesc} />
        <link rel="canonical" href={`${siteUrl}/${page.slug}`} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/${page.slug}`} />
        <meta property="og:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.metaTitle} />
        <meta name="twitter:description" content={page.metaDesc} />
        <meta name="twitter:image" content={`${siteUrl}${DEFAULT_OG_IMAGE}`} />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebPage',
              '@id': `${siteUrl}/${page.slug}#webpage`,
              name: page.metaTitle,
              url: `${siteUrl}/${page.slug}`,
              isPartOf: { '@id': `${siteUrl}/#website` },
              about: { '@id': `${siteUrl}/#organization` },
              datePublished: '2026-09-08',
              dateModified: '2026-09-23',
            },
            {
              '@type': 'BreadcrumbList',
              '@id': `${siteUrl}/${page.slug}#breadcrumb`,
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
                { '@type': 'ListItem', position: 2, name: 'Services', item: `${siteUrl}/core-services` },
                { '@type': 'ListItem', position: 3, name: page.breadcrumb, item: `${siteUrl}/${page.slug}` },
              ],
            },
            {
              '@type': 'FAQPage',
              '@id': `${siteUrl}/${page.slug}#faqpage`,
              mainEntity: chimney_scaffolding.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.q,
                acceptedAnswer: { '@type': 'Answer', text: faq.a },
              })),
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
                streetAddress: 'The Coach House, Lower Rd, Hextable',
                addressLocality: 'Swanley',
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
              sameAs: [
                'https://www.facebook.com/250845948116658',
                'https://maps.google.com/maps?cid=13243803471925585921',
              ],
            },
            {
              '@type': 'ImageObject',
              '@id': `${siteUrl}/chimney-scaffolding#hanging-scaffold-image`,
              url: `${siteUrl}/airo-assets/images/pages/chimney-scaffolding/hanging-scaffold-chimney-stack`,
              contentUrl: `${siteUrl}/airo-assets/images/pages/chimney-scaffolding/hanging-scaffold-chimney-stack`,
              name: 'Hanging scaffold on a chimney stack — All Scaffolding Services Kent',
              description: 'A hanging scaffold system erected around a chimney stack on an urban rooftop by All Scaffolding Services Kent Ltd.',
            },
          ],
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-background border-b border-border py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-2 text-xs text-muted-foreground">
                <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link to="/core-services" className="hover:text-primary transition-colors">Services</Link></li>
                <li aria-hidden="true">/</li>
                <li className="text-foreground font-medium">{page.breadcrumb}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] mb-4 block">{page.eyebrow}</span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{page.h1}</h1>
              <p className="text-muted-foreground text-lg mb-8">{page.tagline}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Free Quote</a>
                <a href="tel:07956491594" className="inline-flex items-center justify-center gap-2 border border-border text-foreground font-semibold px-7 py-3.5 rounded text-sm hover:border-primary hover:text-primary transition-colors"><Phone className="w-4 h-4" />Call 07956 491594</a>
              </div>
            </div>
          </div>
        </section>
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <p className="text-muted-foreground text-base leading-relaxed">{page.intro}</p>
          </div>
        </section>

        {/* Section 1 — What chimney scaffolding is used for */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Scaffolding for Repairs, Repointing and Access</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">A chimney is one of the most difficult parts of a building to reach safely. It sits above the roofline, often at a considerable height, and the work carried out on it — whether repointing, brick repairs, rebuilding, or replacing a chimney pot — requires a stable working platform rather than a ladder propped against the wall.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">We provide chimney scaffolding for a wide range of work: repointing mortar joints, repairing or replacing individual bricks, rebuilding chimney stacks, removing redundant stacks, replacing chimney pots, repairing lead flashing at the chimney/roof junction, repairing or replacing flaunching, rendering chimney stacks, and carrying out roof repairs in the area immediately around the chimney. We also provide access scaffolding for inspection and condition surveys where a close visual assessment is needed before any repair work is decided.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">The scaffold arrangement for chimney work is planned around the building and the job. A roofer replacing a chimney pot needs a different working platform from a bricklayer rebuilding a stack from the base. A homeowner having a chimney repointed on a standard semi-detached needs a different access arrangement from a builder removing a rear chimney above a single-storey extension. We assess each job individually and design the scaffold around what is actually there.</p>
            <p className="text-muted-foreground text-base leading-relaxed">If you are a homeowner, a roofer, a bricklayer or a builder arranging chimney access, we can help. <Link to="/scaffolding-for-roofers" className="text-primary hover:underline">Roofing contractors</Link> and <Link to="/scaffold-for-bricklayers" className="text-primary hover:underline">bricklayers</Link> can arrange the scaffold directly with us and we will liaise with the property owner where needed.</p>
          </div>
        </section>

        {/* Section 2 — Why chimney scaffolding is different */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Why Chimney Scaffolding Is Specialist Work</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Scaffolding a whole house means working from the ground up, tying the scaffold to the building at regular intervals and building a continuous working platform around the perimeter. Chimney scaffolding is a different problem. The scaffold has to reach a specific point above the roofline, provide a stable working platform at that height, and do so without damaging the roof covering or destabilising the structure.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">The working platform needs to be at the right height for the tradesperson to work comfortably — not so low that they are reaching up awkwardly, and not so high that they are working in a cramped position. There needs to be enough space around the chimney for the person to move, to use both hands, and to handle materials where the work requires it. Edge protection is required to prevent falls from the platform. Where debris is likely — loose mortar, old bricks, broken pot — protection below may also be needed.</p>
            <figure className="my-8 m-0">
              <img
                src="/airo-assets/images/pages/chimney-scaffolding/hanging-scaffold-chimney-stack"
                alt="Hanging scaffolding providing access to both sides of a chimney stack"
                width={1200}
                height={900}
                loading="lazy"
                fetchPriority="auto"
                className="w-full h-auto rounded-sm object-cover"
              />
              <figcaption className="mt-3 text-sm text-muted-foreground leading-relaxed">
                Chimney access made easy — hanging scaffolding providing safe access to both sides of the stack, so the work can be carried out safely from the right position.
              </figcaption>
            </figure>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">The scaffold also has to be stable. A chimney scaffold that is not properly tied or braced is a hazard. On a steep roof, the scaffold cannot simply lean against the chimney — it needs to be designed so that the loads are transferred safely. Where the scaffold contacts the roof surface, protection is needed to prevent damage to tiles or slates.</p>
            <p className="text-muted-foreground text-base leading-relaxed">The exact arrangement — whether a compact chimney scaffold, a ridge scaffold, a stair tower, or a larger independent structure — depends on the chimney, the roof, the access and the work. There is no single standard chimney scaffold that fits every job.</p>
          </div>
        </section>

        {/* Section 3 — The roof */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>How the Roof Affects Chimney Scaffold Design</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">The roof is the main variable in chimney scaffolding. Two properties with chimneys at the same height can require completely different scaffold arrangements depending on the roof design.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Roof pitch matters. A shallow pitch allows a scaffold to be positioned more easily against the slope. A steep pitch — common on Victorian and Edwardian properties — means the scaffold cannot simply rest against the roof surface without proper protection and bracing. The steeper the pitch, the more important it is that the scaffold is properly designed rather than improvised.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Chimney position matters. A chimney near the ridge sits at the highest point of the roof and is generally the most straightforward to scaffold, because the working platform can be positioned at or just above ridge level. A chimney lower down the slope — or on a rear elevation — may require a different approach, particularly if the roof drops away steeply on one or more sides of the stack.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Roof features matter. Valleys, dormers, rooflights and roof windows all affect where scaffold can be positioned and how it is supported. A dormer immediately below a chimney can restrict the options for a scaffold base. A rooflight in the path of the scaffold run needs to be protected or worked around.</p>
            <p className="text-muted-foreground text-base leading-relaxed">Extensions and conservatories matter most of all. A rear chimney above a single-storey extension or conservatory is one of the most common access challenges we deal with. The scaffold cannot load the extension roof or the conservatory glazing. It has to bridge over or work around the obstruction, which typically means a more substantial independent structure rather than a simple chimney scaffold. This is more complex and usually costs more — but it is a problem we deal with regularly across Kent and South East London.</p>
          </div>
        </section>

        {/* Section 4 — Types of chimney work */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Types of Chimney Work — Access Requirements</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">The type of work being carried out affects the scaffold arrangement. Here is how the access requirements typically differ.</p>
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Repointing</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Repointing requires a bricklayer to work at close quarters on all four faces of the stack, raking out old mortar and applying new. The working platform needs to be at the right height to allow this without the bricklayer having to reach or crouch. There needs to be enough space around the stack to move between faces. A ladder does not provide this — a proper working platform does.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Stack Rebuilding</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Rebuilding a chimney stack — whether from the base or from a point partway up — requires more working space than simple repointing. Materials need to be lifted to the working platform. The scaffold needs to be able to handle the additional load of bricks, mortar and tools. Where the stack is being rebuilt from a low point, the scaffold may need to be adjusted as the work progresses.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Removal</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Removing a chimney stack requires controlled access and safe working platforms at each stage of the demolition. Sections of the stack being removed need to be lowered safely rather than dropped. The scaffold needs to provide a stable working position throughout the process, and protection below is important where debris could fall onto a roof, a conservatory or a public area.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Pot Replacement</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Replacing a chimney pot requires safe access to the top of the stack. The working platform needs to be at a height that allows the old pot to be removed and the new one positioned without the operative having to balance on the roof surface. The pot itself needs to be lifted to the platform safely.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Lead Flashing Repairs</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Lead flashing repairs require access to the junction between the chimney and the roof surface. The working platform needs to be positioned so the roofer or plumber can work on the flashing without standing on the roof covering. Where the flashing runs around all four sides of the chimney, access to each side is needed.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Flaunching Repairs</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Flaunching — the mortar bed that holds the chimney pots in place — sits at the very top of the stack. Repairing or replacing it requires access to the top of the chimney. The working platform needs to be at a height that allows the operative to work on the top of the stack comfortably and safely.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Rendering</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Rendering a chimney stack requires access to all four faces. The working platform needs to be at the right height for the renderer to apply the material evenly and to work around the full perimeter of the stack. The scaffold arrangement is similar to repointing in terms of access requirements, though the working space needed may differ depending on the rendering system being used.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Roof Repairs Around Chimneys</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Roofers working on the roof surface immediately around a chimney — replacing tiles or slates, repairing the roof covering, or working on the verge — need safe access to that area. A chimney scaffold can provide a working platform that allows the roofer to work safely without standing on the roof surface. This is particularly relevant on steep roofs where working without a platform is not practical. See our <Link to="/scaffolding-for-roofers" className="text-primary hover:underline">scaffolding for roofers</Link> page for more detail on roof access generally.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Inspection and Condition Surveys</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Sometimes a scaffold is needed before any repair work is decided. A close visual inspection of a chimney — to assess the condition of the mortar, the brickwork, the flashing and the pot — may not be possible from ground level or from a ladder. An access scaffold allows a surveyor, builder or specialist to inspect the chimney properly and make an informed decision about what work is needed.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5 — Difficult access */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Difficult Chimney Access — Conservatories, Steep Roofs, Terraced Properties</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-8">Most chimney scaffolding jobs involve at least one access challenge. These are the situations we deal with most regularly.</p>
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Rear Chimney Above a Conservatory</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">This is one of the most common access problems we encounter. The scaffold cannot load the conservatory roof or glazing. The solution typically involves an independent scaffold structure that bridges over or works around the conservatory without bearing on it. The design depends on the conservatory dimensions, the chimney height, the roof pitch and the available ground space. It is more complex than a straightforward chimney scaffold and the cost reflects that — but it is a problem we solve regularly.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Behind a Rear Extension</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">A chimney positioned above or behind a flat-roofed or pitched rear extension presents similar challenges to a conservatory. The scaffold needs to reach the chimney without loading the extension roof. The available ground space behind the extension, the height of the extension and the chimney position all affect the design. In some cases the scaffold can be erected from the side of the property and extended across; in others a different arrangement is needed.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney on a Steep Roof</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Victorian and Edwardian properties often have steep roof pitches and tall chimney stacks. On a steep roof, the scaffold cannot simply lean against the slope — it needs to be properly designed and tied to ensure stability. Roof ladders, ridge boards and protective pads are used where the scaffold contacts the roof surface. The steeper the pitch, the more important it is that the scaffold is properly engineered rather than improvised.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Chimney on a Terraced Property</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Terraced properties are among the most common properties we scaffold for chimney work. The main considerations are rear access — usually through a side passage or through the property itself — and whether the scaffold will affect the public pavement at the front. Front chimney scaffolding on a terraced property often requires a pavement licence from the local council. We handle this regularly and can advise on what is needed for the specific property and location.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Narrow Side Passage</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">If the only route to the rear of a terraced or semi-detached property is through a narrow side passage, we need to know the width and whether there are any obstructions before we can plan the scaffold. Scaffold tubes and boards can be manoeuvred through relatively narrow spaces, but there are practical limits. In some cases the scaffold can be erected from the front and extended over the roof; in others a different approach is needed. Tell us about the passage when you enquire.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Scaffold Affecting a Public Pavement or Highway</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">Where a scaffold needs to occupy or overhang a public pavement or highway — common on terraced properties close to the road — a licence from the local council is required. The requirements vary by local authority. Not every chimney scaffold job requires a permit, but where one is needed we can advise on the process. The cost and lead time for a pavement licence should be factored into the programme from the outset.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6 — Cost */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>How Much Does Chimney Scaffolding Cost?</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">There is no single fixed price for chimney scaffolding. The cost depends on the property and the job, and two houses that look similar from the road can require completely different scaffold arrangements — and therefore different quotations.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">The main factors that affect the cost are: the height of the property and the chimney; the chimney position (front, rear or side); the roof pitch and design; whether there is a conservatory, extension or other obstruction beneath or near the chimney; the access available at the front, rear and sides of the property; whether the scaffold will affect a public pavement; the size of the working platform required; whether edge protection or debris protection is needed; the erection and dismantling time; and the hire period.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">A straightforward chimney scaffold on a standard two-storey semi-detached with good access will cost less than a chimney scaffold on a tall Victorian terraced property with a steep roof, a rear chimney above a conservatory and restricted side access. The scaffold is different, the erection time is different, and the cost is different.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">To give you an accurate quotation, the most useful information is:</p>
            <ul className="space-y-2 mb-6">
              {[
                'The property address and postcode',
                'The approximate height of the property and the chimney',
                'The chimney location — front, rear or side',
                'The type of work being carried out',
                'The access situation — front only, rear via side passage, rear via garden',
                'Whether there is a conservatory or extension beneath or near the chimney',
                'Whether the scaffold is likely to affect a public pavement',
                'The expected duration of the hire',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0 mt-2" style={{ background: 'hsl(var(--primary))' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">Photographs are extremely helpful. They allow us to understand the job before we visit and often allow us to give a more accurate initial estimate. You can send photographs via WhatsApp to 07956 491594 or through the contact form below. Photographs are useful for an initial assessment but do not replace a proper site visit where one is required.</p>
            <a href="#contact" className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold px-6 py-3 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors">Get a Free Quote</a>
          </div>
        </section>

        {/* Section 7 — Full house scaffolding */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Do I Need the Whole House Scaffolded for Chimney Work?</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Full perimeter scaffolding is not automatically required for chimney work. Many chimney repairs — repointing, pot replacement, flaunching, lead flashing — can be carried out from a compact chimney scaffold or a ridge scaffold that provides access to the stack without scaffolding the entire building.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Whether a larger scaffold arrangement is needed depends on the chimney position, the roof layout, the access requirements, the building height, the work being carried out, the working platform requirements and the stability of the scaffold. A chimney at the front of a tall building with restricted access may require a more substantial scaffold than a chimney at the rear of a standard two-storey property with good garden access.</p>
            <p className="text-muted-foreground text-base leading-relaxed">If other work is being carried out at the same time — guttering, fascias, roof repairs — it may make sense to scaffold more of the building in one operation rather than erecting and dismantling separate scaffolds. We can advise on the most practical arrangement for the work being planned. See our <Link to="/domestic-scaffolding" className="text-primary hover:underline">domestic scaffolding</Link> page if you are considering a larger scaffold for multiple works.</p>
          </div>
        </section>

        {/* Section 8 — For trades */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Scaffolding for Roofers, Bricklayers and Builders</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">We work regularly with roofing contractors, bricklayers and builders who need chimney access for their clients. You can arrange the scaffold directly with us and we will liaise with the homeowner or property manager where needed.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">What professional contractors need from chimney scaffolding is straightforward: safe access, a working platform at the right height, enough space around the chimney to carry out the work, and a scaffold that is stable and properly tied. Where the work involves lifting materials — bricks, mortar, new pots — the scaffold needs to be designed to handle that. Where the work involves removing material, protection below may be needed.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">The scaffold should be planned around the actual scope of work. A bricklayer rebuilding a stack from the base needs a different arrangement from a roofer replacing a pot. Tell us what the work involves and we will design the scaffold around it. If the scope changes once the work starts, let us know as early as possible so we can adjust the arrangement if needed.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">We agree the hire period at the time of booking. If you need more time, the hire period can be extended — just let us know before it expires. We can also arrange <Link to="/scaffolding-hire" className="text-primary hover:underline">scaffold hire</Link> for longer-term projects where the programme is less certain.</p>
            <p className="text-muted-foreground text-base leading-relaxed">When you contact us, the most useful information is: the property address, the chimney location and height, the type of work, the access situation, and your expected programme. Photographs of the chimney and the access route are always helpful and often allow us to give a useful initial estimate before we visit.</p>
          </div>
        </section>

        {/* Section 9 — Pavement/highway */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Pavement Licences and Highway Requirements</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Where scaffolding occupies or overhangs a public pavement or highway, a licence from the local council is required. This is sometimes called a scaffold licence or a highway licence. The requirement applies when any part of the scaffold — including any protective fans or loading bays — is positioned on or over public pavement or road space.</p>
            <p className="text-muted-foreground text-base leading-relaxed mb-4">Not every chimney scaffold job requires a council permit. Whether one is needed depends on where the scaffold is positioned relative to the public highway. On a detached or semi-detached property with a front garden, the scaffold may sit entirely within the property boundary. On a terraced property close to the road, some part of the scaffold may need to occupy pavement space.</p>
            <p className="text-muted-foreground text-base leading-relaxed">Requirements and fees vary by local authority. If you think the scaffold may affect a public pavement, let us know when you enquire and we can advise on the requirements for your location. The lead time for a pavement licence should be factored into the programme — some councils require several weeks' notice.</p>
          </div>
        </section>

        {/* Section 10 — How the job works */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>How the Job Works</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">The process from first enquiry to scaffold down is straightforward.</p>
            <ol className="space-y-4">
              {[
                { n: '01', t: 'Enquiry', d: 'Contact us by phone, WhatsApp or the form below. Tell us about the property, the chimney and the work.' },
                { n: '02', t: 'Understanding the job', d: 'We will ask about the chimney location, the type of work, the access situation and the expected programme.' },
                { n: '03', t: 'Photographs', d: 'Send photographs of the chimney, the roof and the access routes. This helps us understand the job before we visit and often allows us to give a useful initial estimate.' },
                { n: '04', t: 'Site assessment', d: 'Where a site visit is needed before we can quote accurately, we will arrange this.' },
                { n: '05', t: 'Quotation', d: 'We provide a clear, itemised quotation covering erection, hire and dismantling.' },
                { n: '06', t: 'Agree the arrangement', d: 'We confirm the scaffold design, the hire period and the programme with you.' },
                { n: '07', t: 'Erection', d: 'We erect the scaffold on the agreed date. A straightforward chimney scaffold on a standard property can typically be erected in a few hours.' },
                { n: '08', t: 'Handover', d: 'The scaffold is handed over to you or your contractor for use.' },
                { n: '09', t: 'Hire period', d: 'The scaffold remains in place for the agreed hire period. If you need more time, let us know as early as possible.' },
                { n: '10', t: 'Dismantling', d: 'Once the work is complete, we dismantle and remove the scaffold.' },
              ].map((step) => (
                <li key={step.n} className="flex gap-4">
                  <span className="text-primary font-extrabold text-sm shrink-0 w-8 pt-0.5" style={{ fontFamily: 'var(--font-heading)' }}>{step.n}</span>
                  <div>
                    <p className="text-foreground font-semibold text-sm mb-1">{step.t}</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section 11 — Related services */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Related Services</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">Depending on the scope of the work, you may also need one of the following services.</p>
            <ul className="space-y-4">
              <li><Link to="/domestic-scaffolding" className="text-primary font-semibold hover:underline">Domestic Scaffolding</Link><span className="text-muted-foreground text-sm"> — if the chimney work is part of a larger project involving gutters, fascias, rendering or roof repairs, a full domestic scaffold may be more practical than a chimney-only arrangement.</span></li>
              <li><Link to="/commercial-scaffolding" className="text-primary font-semibold hover:underline">Commercial Scaffolding</Link><span className="text-muted-foreground text-sm"> — for chimney work on commercial or mixed-use buildings.</span></li>
              <li><Link to="/scaffolding-for-roofers" className="text-primary font-semibold hover:underline">Scaffolding for Roofers</Link><span className="text-muted-foreground text-sm"> — if the work extends beyond the chimney to the roof surface, our roofing scaffold service covers the wider access requirements.</span></li>
              <li><Link to="/temporary-roof-systems" className="text-primary font-semibold hover:underline">Temporary Roof Systems</Link><span className="text-muted-foreground text-sm"> — where the chimney work requires the roof to be open for an extended period, a temporary roof can protect the building from weather during the works.</span></li>
              <li><Link to="/edge-protection" className="text-primary font-semibold hover:underline">Edge Protection</Link><span className="text-muted-foreground text-sm"> — where work is being carried out at roof level and a full scaffold is not required, edge protection can provide a compliant safety barrier.</span></li>
              <li><Link to="/scaffolding-hire" className="text-primary font-semibold hover:underline">Scaffolding Hire</Link><span className="text-muted-foreground text-sm"> — for contractors who need a scaffold in place for a longer or less certain programme.</span></li>
              <li><Link to="/emergency-scaffolding" className="text-primary font-semibold hover:underline">Emergency Scaffolding</Link><span className="text-muted-foreground text-sm"> — where a chimney has been damaged and urgent access is needed to make the building safe.</span></li>
            </ul>
          </div>
        </section>

        {/* Section 12 — Areas */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Chimney Scaffolding Across Kent and South East London</h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">We provide chimney scaffolding throughout Kent and South East London, including <Link to="/scaffolding-dartford" className="text-primary hover:underline">Dartford</Link>, <Link to="/scaffolding-in-gravesend" className="text-primary hover:underline">Gravesend</Link>, <Link to="/scaffolding-in-swanley" className="text-primary hover:underline">Swanley</Link>, <Link to="/scaffolding-in-sevenoaks" className="text-primary hover:underline">Sevenoaks</Link>, <Link to="/scaffolding-in-maidstone" className="text-primary hover:underline">Maidstone</Link>, <Link to="/scaffolding-in-medway" className="text-primary hover:underline">Medway</Link>, <Link to="/scaffolding-in-bromley" className="text-primary hover:underline">Bromley</Link>, <Link to="/scaffolding-in-bexley" className="text-primary hover:underline">Bexley</Link>, <Link to="/scaffolding-in-orpington" className="text-primary hover:underline">Orpington</Link>, <Link to="/scaffolding-in-sidcup" className="text-primary hover:underline">Sidcup</Link>, <Link to="/scaffolding-in-swanscombe" className="text-primary hover:underline">Swanscombe</Link> and surrounding areas. Select your area below for local information.</p>
            <ul className="flex flex-wrap gap-3">
              {chimney_scaffolding.areaLinks.map((area) => (
                <li key={area.id}>
                  <a href={area.href} className="inline-block border border-border text-muted-foreground text-xs font-semibold px-4 py-2 rounded hover:border-primary hover:text-primary transition-colors">{area.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing factors */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="w-12 h-1 mb-6" style={{ background: 'hsl(var(--primary))' }} />
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{chimney_scaffolding.pricingHeading}</h2>
            <p className="text-muted-foreground text-sm mb-6">There is no single fixed price for chimney scaffolding. Every job is different. The factors below are the main variables that affect the cost — contact us with your property details and we will provide a free, accurate quotation.</p>
            <ul className="space-y-2">
              {chimney_scaffolding.pricingFactors.map((f) => (
                <li key={f} className="flex items-start gap-2 text-muted-foreground text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Related services */}
        <section className="py-16 bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>Related Services</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {chimney_scaffolding.relatedServices.map((s) => (
                <li key={s.id}>
                  <a href={s.href} className="flex items-center gap-2 border border-border rounded px-4 py-3 hover:border-primary transition-colors group">
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 13 — FAQs */}
        <section className="py-16 bg-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: 'var(--font-heading)' }}>Frequently Asked Questions</h2>
            <Accordion type="single" collapsible className="space-y-2">
              {chimney_scaffolding.faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded bg-background px-6 data-[state=open]:border-primary/40">
                  <AccordionTrigger className="text-left text-foreground font-semibold text-base py-5 hover:text-primary hover:no-underline [&>svg]:text-primary">{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="py-20 bg-card border-t border-border" id="contact">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <span className="text-primary text-xs font-bold uppercase tracking-[0.25em] block">Get in Touch</span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>{page.ctaHeading}</h2>
                <p className="text-muted-foreground text-base leading-relaxed">Contact our team today for a free, no-obligation quote. We cover all areas across Kent and South East London.</p>
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center gap-3"><span className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-primary"><Phone className="w-4 h-4 text-primary-foreground" /></span><div><p className="text-xs text-muted-foreground uppercase tracking-wider">Phone</p><a href="tel:07956491594" className="text-foreground font-semibold hover:text-primary transition-colors">07956 491594</a></div></div>
                  <WhatsAppCTA message="Hello, I would like to enquire about chimney scaffolding." />
                </div>
              </div>
              <div><ContactForm /></div>
            </div>
          </div>
        </section>
        <RelatedServices current="/chimney-scaffolding" />
      </main>
    </>
  );
}
