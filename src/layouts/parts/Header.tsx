import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Phone, Menu, X, ChevronDown, ChevronRight } from 'lucide-react';

const serviceNavItems = [
  { label: 'All Services', href: '/core-services' },
  { label: 'Core Services', href: '/core-services#core-services' },
  { label: 'Trade & Building', href: '/core-services#trade-building' },
  { label: 'Specialist Access', href: '/core-services#specialist-access' },
  { label: 'Structural / Specialist', href: '/core-services#structural-specialist' },
  { label: 'Plant / High-Level Access', href: '/core-services#plant-access' },
  { label: 'Sector Clients', href: '/core-services#sector-clients' },
];

const areaHubLinks = [
  { label: 'All Areas', href: '/scaffolding-areas' },
  { label: 'Scaffolding Kent', href: '/scaffolding-kent' },
  { label: 'South East London', href: '/scaffolding-south-east-london' },
  { label: 'Central London', href: '/scaffolding-central-london' },
];

function DropdownLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          to={href}
          className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:text-primary transition-colors rounded group"
        >
          <ChevronRight className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          {label}
        </Link>
      </NavigationMenuLink>
    </li>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [areasOpen, setAreasOpen] = useState(false);
  const location = useLocation();

  const isActive = (href: string) =>
    href === '/' ? location.pathname === '/' : location.pathname.startsWith(href);

  const quoteHref = location.pathname === '/' ? '#contact' : '/#contact';
  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-background">

      {/* Top utility bar */}
      <div className="hidden lg:block border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-9">
            <p className="text-xs text-muted-foreground">
              Constructionline Gold &amp; Achilles SSIP Accredited · Kent &amp; South East London
            </p>
            <div className="flex items-center gap-6">
              <a
                href="mailto:enquiries@allscaff.uk"
                className="text-xs text-muted-foreground transition-colors hover:text-primary"
              >
                enquiries@allscaff.uk
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main nav bar */}
      <div className="border-b border-border" style={{ boxShadow: 'var(--shadow-lg)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Logo with yellow left-edge accent */}
            <Link
              to="/"
              className="shrink-0 flex items-center self-stretch"
              aria-label="ALL SCAFFOLDING SERVICES KENT LTD – Home"
            >
              <span
                className="self-stretch w-1 mr-4 hidden sm:block bg-primary"
                aria-hidden="true"
              />
              {/* Inline SVG + typography logo — white/gold on dark header */}
              <span className="inline-flex items-center gap-2.5 select-none text-primary">
                <svg
                  width="32"
                  height="32"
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
              </span>
            </Link>

            {/* Desktop nav */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center">
              <NavigationMenu>
                <NavigationMenuList className="gap-0">

                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        to="/"
                        className={`px-4 py-2 text-sm font-semibold transition-colors ${
                          isActive('/') ? 'text-primary' : 'text-foreground hover:text-primary'
                        }`}
                      >
                        Home
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <NavigationMenuTrigger className="px-4 py-2 text-sm font-semibold text-foreground hover:text-primary bg-transparent hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent data-[state=open]:text-primary">
                      Services
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div
                        className="rounded border border-border bg-card p-3"
                        style={{ width: '240px', boxShadow: 'var(--shadow-xl)' }}
                      >
                        <div className="h-0.5 -mx-3 -mt-3 mb-3 rounded-t bg-primary" />
                        <ul>
                          {serviceNavItems.map((item) => (
                            <DropdownLink key={item.href} href={item.href} label={item.label} />
                          ))}
                        </ul>
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <NavigationMenuTrigger className="px-4 py-2 text-sm font-semibold text-foreground hover:text-primary bg-transparent hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent data-[state=open]:text-primary">
                      Areas
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div
                        className="rounded border border-border bg-card p-3"
                        style={{ width: '220px', boxShadow: 'var(--shadow-xl)' }}
                      >
                        <div className="h-0.5 -mx-3 -mt-3 mb-3 rounded-t bg-primary" />
                        <ul>
                          {areaHubLinks.map((link) => (
                            <DropdownLink key={link.href} href={link.href} label={link.label} />
                          ))}
                        </ul>
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        to="/scaffolding-prices-kent"
                        className={`px-4 py-2 text-sm font-semibold transition-colors ${
                          isActive('/scaffolding-prices-kent') ? 'text-primary' : 'text-foreground hover:text-primary'
                        }`}
                      >
                        Pricing
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        to="/about-us"
                        className={`px-4 py-2 text-sm font-semibold transition-colors ${
                          isActive('/about-us') ? 'text-primary' : 'text-foreground hover:text-primary'
                        }`}
                      >
                        About
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        to="/careers"
                        className={`px-4 py-2 text-sm font-semibold transition-colors ${
                          isActive('/careers') ? 'text-primary' : 'text-foreground hover:text-primary'
                        }`}
                      >
                        Careers
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>

                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        to="/guides"
                        className={`px-4 py-2 text-sm font-semibold transition-colors ${
                          isActive('/guides') ? 'text-primary' : 'text-foreground hover:text-primary'
                        }`}
                      >
                        Resources
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>

                </NavigationMenuList>
              </NavigationMenu>
            </nav>

            {/* Desktop CTAs */}
            <div className="hidden lg:flex items-center gap-3">
              <a
                href="tel:01322 222 888491594"
                className="flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:opacity-80"
              >
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                  <Phone className="w-4 h-4" />
                </span>
                01322 222 888 491594
              </a>
              <a
                href={quoteHref}
                className="inline-flex items-center justify-center bg-primary text-primary-foreground font-bold text-sm px-6 py-2.5 rounded transition-colors uppercase tracking-wider hover:bg-primary/90"
              >
                Free Quote
              </a>
            </div>

            {/* Mobile controls */}
            <div className="flex lg:hidden items-center gap-2">
              <a
                href="tel:01322 222 888491594"
                className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground font-bold text-xs px-3 py-2 rounded"
                aria-label="Call 01322 222 888 491594"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Us</span>
              </a>
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-2 rounded text-foreground"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 overflow-y-auto bg-background">
          <div className="h-1 w-full bg-primary" />
          <nav aria-label="Mobile navigation" className="px-5 py-6 space-y-1">

            <Link
              to="/"
              onClick={closeMobile}
              className={`flex items-center justify-between px-4 py-4 text-base font-bold rounded transition-colors border-b border-border ${
                isActive('/') ? 'text-primary' : 'text-foreground hover:text-primary'
              }`}
            >
              Home
            </Link>

            <div className="border-b border-border">
              <button
                onClick={() => setServicesOpen(!servicesOpen)}
                className="w-full flex items-center justify-between px-4 py-4 text-base font-bold text-foreground hover:text-primary transition-colors"
                aria-expanded={servicesOpen}
              >
                Services
                <ChevronDown
                  className="w-5 h-5 text-primary transition-transform"
                  style={{ transform: servicesOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </button>
              {servicesOpen && (
                <div className="pb-3 pl-4 space-y-0.5">
                  <Link to="/core-services" onClick={closeMobile} className="flex items-center gap-2 px-4 py-3 text-sm font-bold text-primary rounded transition-colors">
                    <ChevronRight className="w-4 h-4" />
                    All Services
                  </Link>
                  {serviceNavItems.slice(1).map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={closeMobile}
                      className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:text-primary rounded transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="border-b border-border">
              <button
                onClick={() => setAreasOpen(!areasOpen)}
                className="w-full flex items-center justify-between px-4 py-4 text-base font-bold text-foreground hover:text-primary transition-colors"
                aria-expanded={areasOpen}
              >
                Areas
                <ChevronDown
                  className="w-5 h-5 text-primary transition-transform"
                  style={{ transform: areasOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </button>
              {areasOpen && (
                <div className="pb-3 pl-4 space-y-0.5">
                  {areaHubLinks.map((link) => (
                    <Link
                      key={link.href}
                      to={link.href}
                      onClick={closeMobile}
                      className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:text-primary rounded transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/scaffolding-prices-kent"
              onClick={closeMobile}
              className={`flex items-center justify-between px-4 py-4 text-base font-bold rounded transition-colors border-b border-border ${
                isActive('/scaffolding-prices-kent') ? 'text-primary' : 'text-foreground hover:text-primary'
              }`}
            >
              Pricing
            </Link>

            <Link
              to="/about-us"
              onClick={closeMobile}
              className={`flex items-center justify-between px-4 py-4 text-base font-bold rounded transition-colors border-b border-border ${
                isActive('/about-us') ? 'text-primary' : 'text-foreground hover:text-primary'
              }`}
            >
              About
            </Link>

            <Link
              to="/careers"
              onClick={closeMobile}
              className={`flex items-center justify-between px-4 py-4 text-base font-bold rounded transition-colors border-b border-border ${
                isActive('/careers') ? 'text-primary' : 'text-foreground hover:text-primary'
              }`}
            >
              Careers
            </Link>

            <Link
              to="/guides"
              onClick={closeMobile}
              className={`flex items-center justify-between px-4 py-4 text-base font-bold rounded transition-colors border-b border-border ${
                isActive('/guides') ? 'text-primary' : 'text-foreground hover:text-primary'
              }`}
            >
              Resources
            </Link>

            <div className="pt-6 space-y-3">
              <a
                href="tel:01322 222 888491594"
                onClick={closeMobile}
                className="flex items-center justify-center gap-3 w-full border-2 border-primary text-primary font-bold text-base px-5 py-4 rounded transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Phone className="w-5 h-5" />
                01322 222 888 491594
              </a>
              <a
                href={quoteHref}
                onClick={closeMobile}
                className="flex items-center justify-center w-full bg-primary text-primary-foreground font-bold text-base px-5 py-4 rounded transition-colors uppercase tracking-wider hover:bg-primary/90"
              >
                Get a Free Quote
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
