import { Link } from 'react-router';
import { MapPin, Phone, Mail, Clock, Facebook, ChevronRight } from 'lucide-react';

const serviceLinks = [
  { label: 'Emergency Scaffolding', href: '/emergency-scaffolding' },
  { label: 'Commercial Scaffolding', href: '/commercial-scaffolding' },
  { label: 'Domestic Scaffolding', href: '/domestic-scaffolding' },
  { label: 'Temporary Roof Systems', href: '/temporary-roof-systems' },
  { label: 'Chimney Scaffolding', href: '/chimney-scaffolding' },
  { label: 'Solar Panel Scaffolding', href: '/solar-panel-scaffolding' },
  { label: 'Scaffolding Hire', href: '/scaffolding-hire' },
  { label: 'Industrial Scaffolding', href: '/industrial-scaffolding' },
  { label: 'Scaffolding for Roofers', href: '/scaffolding-for-roofers' },
  { label: 'Loft Conversion Scaffolding', href: '/loft-conversion-scaffolding' },
  { label: 'Edge Protection', href: '/edge-protection' },
  { label: 'Refurbishment Scaffolding', href: '/refurbishment-scaffolding' },
];

const regionLinks = [
  { label: 'Kent', href: '/scaffolding-kent' },
  { label: 'South East London', href: '/scaffolding-south-east-london' },
  { label: 'Central London', href: '/scaffolding-central-london' },
  { label: 'Essex & Thurrock', href: '/scaffolding-in-thurrock' },
];

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border">

      {/* ── Yellow top accent bar ── */}
      <div className="h-1 w-full bg-primary" />

      {/* ── Main footer grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

          {/* Col 1 — Brand */}
          <div className="lg:col-span-1">
            <Link to="/" aria-label="ALL SCAFFOLDING SERVICES KENT LTD – Home" className="inline-flex items-center gap-2.5 mb-6 select-none text-primary">
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 32 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect x="3" y="2" width="3" height="28" rx="1" fill="currentColor" />
                  <rect x="26" y="2" width="3" height="28" rx="1" fill="currentColor" />
                  <rect x="3" y="2" width="26" height="3" rx="1" fill="currentColor" />
                  <rect x="3" y="13" width="26" height="2.5" rx="1" fill="currentColor" />
                  <rect x="3" y="24" width="26" height="2.5" rx="1" fill="currentColor" />
                  <rect x="3" y="27" width="26" height="3" rx="1" fill="currentColor" />
                  <rect x="14.5" y="2" width="3" height="28" rx="1" fill="currentColor" />
                  <line x1="6" y1="15.5" x2="14.5" y2="26.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="17.5" y1="15.5" x2="26" y2="26.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="flex flex-col leading-none">
                  <span
                    className="text-white font-bold uppercase tracking-wide"
                    style={{ fontSize: '0.95rem', fontFamily: 'var(--font-heading)' }}
                  >
                    ALL SCAFFOLDING
                  </span>
                  <span
                    className="text-primary font-semibold uppercase"
                    style={{ fontSize: '0.6rem', fontFamily: 'var(--font-heading)', letterSpacing: '0.18em' }}
                  >
                    SERVICES KENT LTD
                  </span>
                </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              All Scaffolding Services Kent Limited has been delivering safe, reliable scaffolding
              across Kent and South East London for over 34 years. Based at The Coach House, Hextable,
              we serve homeowners, roofing contractors, builders and commercial clients
              across Dartford, Gravesend, Bromley, Greenwich, Bexley and the wider Kent and South East London area.
            </p>

            {/* Accreditation badges */}
            <div className="flex items-center gap-4 mb-6 p-4 rounded border border-border bg-background">
              <img
                src="/airo-assets/images/accreditations/achilles-ssip-badge"
                alt="Achilles SSIP accreditation badge"
                className="h-12 w-auto object-contain"
                loading="lazy"
              />
              <img
                src="/airo-assets/images/accreditations/achilles-network-silver"
                alt="Achilles Network Silver accreditation badge"
                className="h-12 w-auto object-contain"
                loading="lazy"
              />
            </div>

            {/* Social links */}
            <div className="flex items-center gap-4">
              <a
                href="https://www.facebook.com/250845948116658"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="All Scaffolding Services on Facebook"
                className="flex items-center justify-center w-9 h-9 rounded border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/4407956491594"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message All Scaffolding Services on WhatsApp"
                className="flex items-center justify-center w-9 h-9 rounded border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 2 — Services */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="w-1 h-5 bg-primary rounded-full shrink-0" aria-hidden="true" />
              <h3 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: 'var(--font-heading)' }}>
                Our Services
              </h3>
            </div>
            <ul className="space-y-2">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="flex items-center gap-1.5 text-muted-foreground text-sm hover:text-primary transition-colors group"
                  >
                    <ChevronRight className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <a
                  href="/core-services"
                  className="inline-flex items-center gap-1.5 text-primary text-sm font-semibold hover:opacity-80 transition-colors"
                >
                  View all services →
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3 — Areas */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="w-1 h-5 bg-primary rounded-full shrink-0" aria-hidden="true" />
              <h3 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: 'var(--font-heading)' }}>
                Areas We Cover
              </h3>
            </div>
            <ul className="space-y-2 mb-4">
              {regionLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="flex items-center gap-1.5 text-muted-foreground text-sm hover:text-primary transition-colors group"
                  >
                    <ChevronRight className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-colors shrink-0" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="/scaffolding-areas"
              className="inline-flex items-center gap-1.5 text-primary text-sm font-semibold hover:opacity-80 transition-colors"
            >
              View all areas →
            </a>
          </div>

          {/* Col 4 — Contact */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="w-1 h-5 bg-primary rounded-full shrink-0" aria-hidden="true" />
              <h3 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: 'var(--font-heading)' }}>
                Contact Us
              </h3>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span className="text-muted-foreground text-sm">
                  The Coach House, Lower Rd, Hextable, Swanley BR8 7RZ
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <a href="tel:01322222888" className="text-muted-foreground text-sm hover:text-primary transition-colors">
                  01322 222 888
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <a href="mailto:enquiries@allscaff.uk" className="text-muted-foreground text-sm hover:text-primary transition-colors">
                  enquiries@allscaff.uk
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <span className="text-muted-foreground text-sm">Mon–Sun: 06:30–20:00</span>
              </li>
            </ul>
            <a
              href="/#contact"
              className="inline-flex items-center justify-center w-full bg-primary text-primary-foreground font-bold text-sm px-5 py-3 rounded transition-colors uppercase tracking-wider hover:bg-primary/90"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Get a Free Quote
            </a>
          </div>

        </div>
      </div>

      {/* ── Credentials strip ── */}
      <div className="border-t border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-8 h-0.5 bg-primary" aria-hidden="true" />
            <h3 className="text-foreground font-bold text-xs uppercase tracking-widest" style={{ fontFamily: 'var(--font-heading)' }}>
              Accreditations &amp; Company Information
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border-l-2 border-primary pl-4">
              <p className="text-foreground text-sm font-semibold mb-1.5" style={{ fontFamily: 'var(--font-heading)' }}>
                Constructionline Gold
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Independently verified health &amp; safety, financial standing and quality management. Pre-qualified for commercial and public-sector supply chains.
              </p>
            </div>
            <div className="border-l-2 border-primary pl-4">
              <p className="text-foreground text-sm font-semibold mb-1.5" style={{ fontFamily: 'var(--font-heading)' }}>
                Achilles SSIP Accreditation
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Health and safety pre-qualification assessed under CDM 2015. Achilles Network Silver membership.
              </p>
            </div>
            <div className="border-l-2 border-primary pl-4">
              <p className="text-foreground text-sm font-semibold mb-1.5" style={{ fontFamily: 'var(--font-heading)' }}>
                Insurance &amp; CISRS Operatives
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                £10 million public liability insurance. £10 million employers' liability insurance. All operatives hold current CISRS cards.
              </p>
            </div>
            <div className="border-l-2 border-primary pl-4">
              <p className="text-foreground text-sm font-semibold mb-1.5" style={{ fontFamily: 'var(--font-heading)' }}>
                Company Information
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                All Scaffolding Services Kent Limited. Registered in England and Wales. Company Registration Number: 12642779.
                Registered office: Nursery Lodge, 64 Leyton Cross Road, Dartford, Kent, DA2 7AN.
                Over 34 years of scaffolding industry experience.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Legal / Copyright ── */}
      <div className="border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs">
            Copyright © 2026 All Scaffolding Services Kent Limited – All Rights Reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href="/about-us" className="text-muted-foreground text-xs hover:text-primary transition-colors">About Us</a>
            <a href="/privacy-policy" className="text-muted-foreground text-xs hover:text-primary transition-colors">Privacy Policy</a>
            <Link to="/careers" className="text-muted-foreground text-xs hover:text-primary transition-colors">Careers</Link>
          </div>
        </div>
      </div>

    </footer>
  );
}
