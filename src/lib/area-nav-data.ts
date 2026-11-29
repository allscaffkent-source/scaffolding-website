/**
 * Geographic navigation data — used by regional hub pages to render
 * expandable locality groups. NOT rendered directly in the header.
 */

export interface AreaLink {
  label: string;
  href: string;
}

// ── Kent sub-groups ───────────────────────────────────────────────────────────
export const northKentLinks: AreaLink[] = [
  { label: 'Dartford', href: '/scaffolding-dartford' },
  { label: 'Gravesend', href: '/scaffolding-in-gravesend' },
  { label: 'Swanscombe', href: '/scaffolding-in-swanscombe' },
  { label: 'Northfleet', href: '/scaffolding-in-northfleet' },
  { label: 'Ebbsfleet', href: '/scaffolding-in-ebbsfleet' },
  { label: 'Longfield', href: '/scaffolding-in-longfield' },
];

export const medwayLinks: AreaLink[] = [
  { label: 'Rainham', href: '/scaffolding-in-rainham' },
  { label: 'Strood', href: '/scaffolding-in-strood' },
  { label: 'Rochester', href: '/scaffolding-in-rochester' },
  { label: 'Chatham', href: '/scaffolding-in-chatham' },
  { label: 'Gillingham', href: '/scaffolding-in-gillingham' },
];

export const westKentLinks: AreaLink[] = [
  { label: 'Hextable', href: '/scaffolding-in-hextable' },
  { label: 'Swanley', href: '/scaffolding-in-swanley' },
  { label: 'Sevenoaks', href: '/scaffolding-in-sevenoaks' },
  { label: 'Westerham', href: '/scaffolding-in-westerham' },
  { label: 'Tonbridge', href: '/scaffolding-in-tonbridge' },
  { label: 'Maidstone', href: '/scaffolding-in-maidstone' },
  { label: 'West Malling', href: '/scaffolding-in-west-malling' },
  { label: 'Kings Hill', href: '/scaffolding-in-kings-hill' },
  { label: 'Snodland', href: '/scaffolding-in-snodland' },
  { label: 'Paddock Wood', href: '/scaffolding-in-paddock-wood' },
];

export const eastKentLinks: AreaLink[] = [
  { label: 'Sittingbourne', href: '/scaffolding-in-sittingbourne' },
  { label: 'Faversham', href: '/scaffolding-in-faversham' },
];

// ── South East London sub-groups ──────────────────────────────────────────────
export const greenwichAreaLinks: AreaLink[] = [
  { label: 'Greenwich', href: '/scaffolding-in-greenwich' },
  { label: 'Eltham', href: '/scaffolding-in-eltham' },
  { label: 'Thamesmead', href: '/scaffolding-in-thamesmead' },
];

export const bexleyAreaLinks: AreaLink[] = [
  { label: 'Bexley', href: '/scaffolding-in-bexley' },
  { label: 'Bexleyheath', href: '/scaffolding-in-bexleyheath' },
  { label: 'Crayford', href: '/scaffolding-in-crayford' },
  { label: 'Erith', href: '/scaffolding-in-erith' },
  { label: 'Welling', href: '/scaffolding-in-welling' },
  { label: 'Sidcup', href: '/scaffolding-in-sidcup' },
];

export const bromleyAreaLinks: AreaLink[] = [
  { label: 'Bromley', href: '/scaffolding-in-bromley' },
  { label: 'Petts Wood', href: '/scaffolding-in-petts-wood' },
  { label: 'Chislehurst', href: '/scaffolding-in-chislehurst' },
  { label: 'Orpington', href: '/scaffolding-in-orpington' },
  { label: 'Beckenham', href: '/scaffolding-in-beckenham' },
];

export const lewishamAreaLinks: AreaLink[] = [
  { label: 'Lewisham Borough', href: '/scaffolding-in-lewisham-borough' },
  { label: 'Brockley', href: '/scaffolding-in-brockley' },
  { label: 'Lewisham', href: '/scaffolding-in-lewisham' },
  { label: 'Woolwich', href: '/scaffolding-in-woolwich' },
  { label: 'Blackheath', href: '/scaffolding-in-blackheath' },
  { label: 'Deptford', href: '/scaffolding-in-deptford' },
  { label: 'Crystal Palace', href: '/scaffolding-in-crystal-palace' },
  { label: 'Bermondsey', href: '/scaffolding-in-bermondsey' },
  { label: 'Southwark', href: '/scaffolding-in-southwark' },
  { label: 'Elephant & Castle', href: '/scaffolding-in-elephant-and-castle' },
  { label: 'Camberwell', href: '/scaffolding-in-camberwell' },
  { label: 'Lambeth', href: '/scaffolding-in-lambeth' },
  { label: 'Peckham', href: '/scaffolding-in-peckham' },
  { label: 'New Cross', href: '/scaffolding-in-new-cross' },
  { label: 'Forest Hill', href: '/scaffolding-in-forest-hill' },
  { label: 'Sydenham', href: '/scaffolding-in-sydenham' },
  { label: 'Catford', href: '/scaffolding-in-catford' },
  { label: 'Abbey Wood', href: '/scaffolding-in-abbey-wood' },
  { label: 'Plumstead', href: '/scaffolding-in-plumstead' },
  { label: 'Rotherhithe', href: '/scaffolding-in-rotherhithe' },
  { label: 'Herne Hill', href: '/scaffolding-in-herne-hill' },
  { label: 'Penge', href: '/scaffolding-in-penge' },
  { label: 'Lee', href: '/scaffolding-in-lee' },
  { label: 'Grove Park', href: '/scaffolding-in-grove-park' },
];

// ── Central London sub-groups ─────────────────────────────────────────────────
export const centralLondonLinks: AreaLink[] = [
  { label: 'Westminster', href: '/scaffolding-in-westminster' },
  { label: 'Kensington & Chelsea', href: '/scaffolding-in-kensington' },
  { label: 'Camden', href: '/scaffolding-in-camden' },
  { label: 'Islington', href: '/scaffolding-in-islington' },
  { label: 'Waterloo & South Bank', href: '/scaffolding-in-waterloo' },
];

// ── Essex sub-groups ──────────────────────────────────────────────────────────
/** Hub: /scaffolding-essex */
export const essexThurrockLinks: AreaLink[] = [
  { label: 'Thurrock', href: '/scaffolding-in-thurrock' },
  { label: 'Grays', href: '/scaffolding-in-grays' },
  { label: 'Basildon', href: '/scaffolding-in-basildon' },
  { label: 'Brentwood', href: '/scaffolding-in-brentwood' },
  { label: 'Romford', href: '/scaffolding-in-romford' },
];

export const essexNorthLinks: AreaLink[] = [
  { label: 'Chelmsford', href: '/scaffolding-in-chelmsford' },
  { label: 'Harlow', href: '/scaffolding-in-harlow' },
  { label: 'Southend-on-Sea', href: '/scaffolding-in-southend-on-sea' },
  { label: 'Colchester', href: '/scaffolding-in-colchester' },
];

// ── Surrey sub-groups ─────────────────────────────────────────────────────────
/** Hub: /scaffolding-surrey */
export const surreyLinks: AreaLink[] = [
  { label: 'Reigate', href: '/scaffolding-in-reigate' },
  { label: 'Redhill', href: '/scaffolding-in-redhill' },
  { label: 'Epsom', href: '/scaffolding-in-epsom' },
  { label: 'Caterham', href: '/scaffolding-in-caterham' },
  { label: 'Leatherhead', href: '/scaffolding-in-leatherhead' },
];

// ── South London / Croydon fringe ─────────────────────────────────────────────
/** Batch 17 — South London fringe towns */
export const southLondonFringeLinks: AreaLink[] = [
  { label: 'Mitcham', href: '/scaffolding-in-mitcham' },
  { label: 'Morden', href: '/scaffolding-in-morden' },
  { label: 'Wallington', href: '/scaffolding-in-wallington' },
  { label: 'Carshalton', href: '/scaffolding-in-carshalton' },
  { label: 'Kenley', href: '/scaffolding-in-kenley' },
  { label: 'Warlingham', href: '/scaffolding-in-warlingham' },
];

// ── West Sussex sub-groups ────────────────────────────────────────────────────
/**
 * No dedicated hub page exists for West Sussex yet.
 * These locations are accessible via /scaffolding-areas.
 */
export const westSussexLinks: AreaLink[] = [
  { label: 'Worthing', href: '/scaffolding-in-worthing' },
  { label: 'Burgess Hill', href: '/scaffolding-in-burgess-hill' },
  { label: 'Shoreham-by-Sea', href: '/scaffolding-in-shoreham-by-sea' },
  { label: 'Littlehampton', href: '/scaffolding-in-littlehampton' },
  { label: 'Bognor Regis', href: '/scaffolding-in-bognor-regis' },
  { label: 'Chichester', href: '/scaffolding-in-chichester' },
];

// ── Hub registry ──────────────────────────────────────────────────────────────
/**
 * Top-level hub entries used by the Areas mega-menu and hub pages.
 * Each entry carries its hub href and the location arrays that belong to it.
 */
export interface AreaHub {
  label: string;
  href: string;
  groups: { heading: string; links: AreaLink[] }[];
}

export const areaHubs: AreaHub[] = [
  {
    label: 'Scaffolding Kent',
    href: '/scaffolding-kent',
    groups: [
      { heading: 'North Kent', links: northKentLinks },
      { heading: 'Medway', links: medwayLinks },
      { heading: 'West Kent', links: westKentLinks },
      { heading: 'East Kent', links: eastKentLinks },
    ],
  },
  {
    label: 'South East London',
    href: '/scaffolding-south-east-london',
    groups: [
      { heading: 'Greenwich & Woolwich', links: greenwichAreaLinks },
      { heading: 'Bexley', links: bexleyAreaLinks },
      { heading: 'Bromley', links: bromleyAreaLinks },
      { heading: 'Lewisham & Inner SE', links: lewishamAreaLinks },
      { heading: 'South London Fringe', links: southLondonFringeLinks },
    ],
  },
  {
    label: 'Central London',
    href: '/scaffolding-central-london',
    groups: [
      { heading: 'Central London', links: centralLondonLinks },
    ],
  },
  {
    label: 'Essex & Thurrock',
    href: '/scaffolding-essex',
    groups: [
      { heading: 'Thurrock & South Essex', links: essexThurrockLinks },
      { heading: 'North & Mid Essex', links: essexNorthLinks },
    ],
  },
  {
    label: 'Surrey',
    href: '/scaffolding-surrey',
    groups: [
      { heading: 'Surrey', links: surreyLinks },
    ],
  },
  {
    label: 'West Sussex',
    href: '/scaffolding-areas',
    groups: [
      { heading: 'West Sussex', links: westSussexLinks },
    ],
  },
];
