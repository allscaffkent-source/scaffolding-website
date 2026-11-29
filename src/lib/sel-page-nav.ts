// Navigation constants for the South East London page.
// Kept in a separate lib module so the content-layer tooling does not
// treat them as page content and move them into virtual:content.

export const SEL_RESIDENTIAL_LINKS = [
  { id: 'rl1', href: '/domestic-scaffolding', label: 'Domestic Scaffolding' },
  { id: 'rl2', href: '/scaffolding-for-loft-conversions', label: 'Scaffolding for Loft Conversions' },
  { id: 'rl3', href: '/rendering-scaffolding', label: 'Scaffolding for Rendering' },
  { id: 'rl4', href: '/chimney-scaffolding', label: 'Chimney Scaffolding' },
] as const;

export const SEL_COMMERCIAL_LINKS = [
  { id: 'cl1', href: '/commercial-scaffolding', label: 'Commercial Scaffolding' },
  { id: 'cl2', href: '/temporary-roof-systems', label: 'Temporary Roof Systems' },
] as const;

export const SEL_TRADE_LINKS = [
  { id: 'tl1', href: '/scaffolding-for-roofers', label: 'Scaffolding for Roofers' },
  { id: 'tl2', href: '/scaffold-for-bricklayers', label: 'Scaffold for Bricklayers' },
  { id: 'tl3', href: '/edge-protection', label: 'Edge Protection' },
] as const;

export const SEL_BROMLEY_AREAS = [
  { id: 'b1', href: '/scaffolding-in-bromley', name: 'Bromley', note: 'BR1 & BR2 — borough centre and surrounding areas' },
  { id: 'b2', href: '/scaffolding-in-orpington', name: 'Orpington', note: 'BR5 & BR6 — Petts Wood, Chelsfield, Green Street Green' },
  { id: 'b2b', href: '/scaffolding-in-petts-wood', name: 'Petts Wood', note: 'BR5 — 1930s conservation area housing' },
  { id: 'b3', href: '/scaffolding-in-chislehurst', name: 'Chislehurst', note: 'BR7 — Chislehurst and surrounding area' },
  { id: 'b4', href: '/scaffolding-in-beckenham', name: 'Beckenham', note: 'BR3 — Beckenham, Shortlands, Elmers End' },
  { id: 'b5', href: '/scaffolding-in-brockley', name: 'Brockley', note: 'SE4 — Brockley, Crofton Park, Honor Oak, New Cross' },
] as const;

export const SEL_BEXLEY_AREAS = [
  { id: 'bx1', href: '/scaffolding-in-bexley', name: 'Bexley', note: 'DA5 — Bexley village and surrounding area' },
  { id: 'bx1b', href: '/scaffolding-in-bexleyheath', name: 'Bexleyheath', note: 'DA6/DA7 — Broadway and surrounding streets' },
  { id: 'bx2', href: '/scaffolding-in-sidcup', name: 'Sidcup', note: 'DA14 & DA15 — Sidcup and surrounding area' },
  { id: 'bx3', href: '/scaffolding-in-welling', name: 'Welling', note: 'DA16 — Welling, East Wickham, Falconwood' },
  { id: 'bx4', href: '/scaffolding-in-erith', name: 'Erith', note: 'DA8 — Erith, Belvedere, Lessness Heath' },
  { id: 'bx5', href: '/scaffolding-in-crayford', name: 'Crayford', note: 'DA1 — Crayford, Barnes Cray, Slade Green' },
  { id: 'bx6', href: '/scaffolding-in-thamesmead', name: 'Thamesmead', note: 'SE28 — Thamesmead, Abbey Wood, Plumstead' },
  { id: 'bx7', href: '/scaffolding-in-eltham', name: 'Eltham', note: 'SE9 — Eltham, New Eltham, Mottingham' },
  { id: 'bx8', href: '/scaffolding-in-greenwich', name: 'Greenwich', note: 'SE10 — Greenwich, Blackheath, Charlton, Kidbrooke' },
] as const;

export const SEL_KENT_BORDER_AREAS = [
  { id: 'kb1', href: '/scaffolding-in-rainham', name: 'Rainham', note: 'ME8 — Rainham, Parkwood, Wigmore, Hempstead' },
  { id: 'kb2', href: '/scaffolding-in-strood', name: 'Strood', note: 'ME2 — Strood, Frindsbury, Wainscott' },
  { id: 'kb3', href: '/scaffolding-in-faversham', name: 'Faversham', note: 'ME13 — Faversham and surrounding villages' },
  { id: 'kb4', href: '/scaffolding-in-tonbridge', name: 'Tonbridge', note: 'TN9/TN10 — Tonbridge and surrounding area' },
] as const;

export const SEL_SOUTH_LONDON_AREAS = [
  { id: 'sl1', href: '/scaffolding-in-lewisham-borough', name: 'Lewisham Borough', note: 'Full London Borough of Lewisham hub page' },
  { id: 'sl2', href: '/scaffolding-in-lambeth', name: 'Lambeth', note: 'SW2/SW9 — Brixton, Stockwell, Clapham, Streatham, Kennington' },
] as const;

export const SEL_CREDENTIAL_BULLETS = [
  'Over 34 years of scaffolding industry experience',
  'Constructionline Gold accredited',
  'Achilles accredited',
  '\u00a310 million public liability insurance',
  '100% CISRS-certified operatives',
] as const;
