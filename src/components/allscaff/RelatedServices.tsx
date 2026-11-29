import { Link } from 'react-router';

interface RelatedService {
  label: string;
  desc: string;
  href: string;
}

interface RelatedServicesProps {
  current: string; // href of the current page — excluded from the list
  heading?: string;
}

const ALL_SERVICES: RelatedService[] = [
  { label: 'Emergency Scaffolding', desc: 'Rapid response for storm damage, structural failures and urgent access requirements.', href: '/emergency-scaffolding' },
  { label: 'Commercial Scaffolding', desc: 'Fully accredited scaffolding for contractors, developers and public sector clients.', href: '/commercial-scaffolding' },
  { label: 'Domestic Scaffolding', desc: 'Safe, reliable scaffolding for homeowners and residential projects across Kent & SE London.', href: '/domestic-scaffolding' },
  { label: 'Industrial Scaffolding', desc: 'Specialist scaffolding for factories, warehouses, plant and large-scale industrial projects.', href: '/industrial-scaffolding' },
  { label: 'Temporary Roof Systems', desc: 'Full weather protection for re-roofing, structural repairs and construction projects.', href: '/temporary-roof-systems' },
  { label: 'Scaffolding Hire', desc: 'Short and long-term scaffold hire with full erection and dismantling service.', href: '/scaffolding-hire' },
  { label: 'Chimney Scaffolding', desc: 'Specialist access scaffolding for chimney repairs, repointing and removals.', href: '/chimney-scaffolding' },
  { label: 'Solar Panel Scaffolding', desc: 'Safe access scaffolding for solar panel installation and maintenance.', href: '/solar-panel-scaffolding' },
  { label: 'Edge Protection', desc: 'Fully compliant fall protection systems for roofs, flat roofs and leading edges.', href: '/edge-protection' },
  { label: 'Scaffolding for Roofers', desc: 'Trade scaffolding for roofing contractors across Kent and South East London.', href: '/scaffolding-for-roofers' },
  { label: 'Scaffold for Bricklayers', desc: 'Reliable bricklayer scaffolding for new builds, extensions and refurbishments.', href: '/scaffolding-for-bricklayers' },
  { label: 'Scaffolding for Loft Conversions', desc: 'Safe access scaffolding for loft conversions and dormer extensions.', href: '/loft-conversion-scaffolding' },
  { label: 'Scaffolding for Rendering', desc: 'Scaffolding for external rendering, insulation and cladding projects.', href: '/rendering-scaffolding' },
];

export default function RelatedServices({ current, heading = 'Related Services' }: RelatedServicesProps) {
  const related = ALL_SERVICES.filter((s) => s.href !== current).slice(0, 4);

  return (
    <section className="py-16 bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <h2
            className="text-2xl md:text-3xl font-extrabold text-foreground"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {heading}
          </h2>
          <div className="flex-1 h-px bg-border" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {related.map((svc) => (
            <Link
              key={svc.href}
              to={svc.href}
              className="group bg-background border border-border rounded-lg p-5 hover:border-primary transition-colors"
            >
              <h3
                className="text-foreground font-bold text-base mb-2 group-hover:text-primary transition-colors"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {svc.label}
              </h3>
              <p className="text-muted-foreground text-sm">{svc.desc}</p>
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Link
            to="/core-services"
            className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:text-primary/80 transition-colors"
          >
            View all services
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
