/**
 * Location, Council & Highway Authority data for the Postcode & Permit Finder.
 * All council and highway authority information is based on verified official sources.
 * Do not invent permit rules, fees, processing times or contact details.
 *
 * Highway authority note:
 * - In London boroughs, TfL is the highway authority for red routes (A roads);
 *   the borough council is the highway authority for all other roads.
 * - In Kent, Kent County Council is the highway authority for most roads;
 *   Medway Council is the unitary authority and highway authority for Medway.
 * - Borough/district councils are the planning and licensing authority but not
 *   always the highway authority.
 */

export interface LocationPermitEntry {
  /** Display name for the matched location */
  name: string;
  /** Existing town page URL (must exist on the site) */
  pageUrl: string | null;
  /** Regional hub URL */
  hubUrl: string;
  /** Region label */
  region: string;
  /** Search terms: town names, postcode prefixes, aliases */
  terms: string[];
  /** The local borough, district or unitary council */
  localCouncil: string;
  /** The highway authority for most roads in this area */
  highwayAuthority: string;
  /** Additional note about highway authority (e.g. TfL red routes) */
  highwayNote?: string;
  /** Official council page for pavement/highway scaffolding licences (verified URL or null) */
  permitPageUrl: string | null;
  /** Whether TfL red routes are present in this area */
  hasTflRedRoutes: boolean;
}

export interface ServiceEntry {
  id: string;
  label: string;
  pageUrl: string;
  description: string;
}

// ── SERVICE DEFINITIONS ──────────────────────────────────────────────────────

export const SERVICES: ServiceEntry[] = [
  {
    id: 'domestic',
    label: 'Domestic Scaffolding',
    pageUrl: '/domestic-scaffolding',
    description: 'Scaffolding for houses, flats and residential properties — roof repairs, extensions, rendering, chimney work and more.',
  },
  {
    id: 'commercial',
    label: 'Commercial Scaffolding',
    pageUrl: '/commercial-scaffolding',
    description: 'Scaffolding for commercial buildings, offices, retail premises, schools and public-sector projects.',
  },
  {
    id: 'industrial',
    label: 'Industrial Scaffolding',
    pageUrl: '/industrial-scaffolding',
    description: 'Heavy-duty scaffolding for industrial sites, warehouses, factories and large-scale structures.',
  },
  {
    id: 'temporary-roof',
    label: 'Temporary Roof Systems',
    pageUrl: '/temporary-roof-systems',
    description: 'Temporary weatherproof roofing structures to protect buildings during re-roofing, storm damage repair or major works.',
  },
  {
    id: 'emergency',
    label: 'Emergency Scaffolding',
    pageUrl: '/emergency-scaffolding',
    description: 'Rapid-response scaffolding for storm damage, structural failures and urgent safety situations.',
  },
  {
    id: 'chimney',
    label: 'Chimney Scaffolding',
    pageUrl: '/chimney-scaffolding',
    description: 'Specialist chimney scaffolding for repointing, rebuilding, lining and chimney breast removal.',
  },
  {
    id: 'roofers',
    label: 'Scaffolding for Roofers',
    pageUrl: '/scaffolding-for-roofers',
    description: 'Trade scaffolding for roofing contractors — fast turnaround, reliable access, CISRS-qualified operatives.',
  },
  {
    id: 'hire',
    label: 'Scaffolding Hire',
    pageUrl: '/scaffolding-hire',
    description: 'Full scaffolding hire service including supply, erection, weekly inspections and dismantling.',
  },
  {
    id: 'edge-protection',
    label: 'Edge Protection',
    pageUrl: '/edge-protection',
    description: 'Permanent and temporary edge protection for flat roofs, mezzanine floors and open floor edges.',
  },
  {
    id: 'solar',
    label: 'Solar Panel Scaffolding',
    pageUrl: '/solar-panel-scaffolding',
    description: 'Scaffolding for solar panel installation on residential and commercial roofs.',
  },
  {
    id: 'heritage',
    label: 'Heritage & Refurbishment Scaffolding',
    pageUrl: '/heritage-restoration-scaffolding',
    description: 'Specialist scaffolding for listed buildings, conservation areas and heritage restoration projects.',
  },
  {
    id: 'pavement',
    label: 'Pavement & Highway Scaffolding',
    pageUrl: '/commercial-scaffolding',
    description: 'Scaffolding over public pavements and highways — full licence management and pedestrian protection.',
  },
];

// ── LOCATION & COUNCIL DATA ───────────────────────────────────────────────────

export const LOCATION_PERMIT_DATA: LocationPermitEntry[] = [

  // ── KENT ─────────────────────────────────────────────────────────────────

  {
    name: 'Dartford',
    pageUrl: '/scaffolding-dartford',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['dartford', 'da1', 'da2', 'ebbsfleet', 'stone', 'greenhithe', 'bean', 'sutton at hone', 'wilmington', 'hawley'],
    localCouncil: 'Dartford Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Gravesend',
    pageUrl: '/scaffolding-in-gravesend',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['gravesend', 'da11', 'da12', 'da13', 'northfleet', 'istead rise', 'higham', 'chalk', 'gravesham'],
    localCouncil: 'Gravesham Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Swanley',
    pageUrl: '/scaffolding-in-swanley',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['swanley', 'br8', 'hextable', 'crockenhill', 'eynsford', 'farningham', 'lullingstone'],
    localCouncil: 'Sevenoaks District Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Sevenoaks',
    pageUrl: '/scaffolding-in-sevenoaks',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['sevenoaks', 'tn13', 'tn14', 'tn15', 'otford', 'kemsing', 'shoreham', 'westerham', 'edenbridge'],
    localCouncil: 'Sevenoaks District Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Maidstone',
    pageUrl: '/scaffolding-in-maidstone',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['maidstone', 'me14', 'me15', 'me16', 'me17', 'bearsted', 'barming', 'allington', 'loose', 'tovil', 'boxley', 'kings hill', 'west malling', 'east malling'],
    localCouncil: 'Maidstone Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Medway',
    pageUrl: '/scaffolding-in-medway',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['medway', 'rochester', 'chatham', 'gillingham', 'strood', 'rainham', 'me1', 'me2', 'me3', 'me4', 'me5', 'me7', 'me8'],
    localCouncil: 'Medway Council',
    highwayAuthority: 'Medway Council',
    highwayNote: 'Medway is a unitary authority — Medway Council is both the local council and the highway authority.',
    permitPageUrl: 'https://www.medway.gov.uk/info/200149/planning_applications/1038/scaffolding_licences',
    hasTflRedRoutes: false,
  },
  {
    name: 'Rochester',
    pageUrl: '/scaffolding-in-rochester',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['rochester', 'me1', 'borstal', 'strood'],
    localCouncil: 'Medway Council',
    highwayAuthority: 'Medway Council',
    highwayNote: 'Medway is a unitary authority — Medway Council is both the local council and the highway authority.',
    permitPageUrl: 'https://www.medway.gov.uk/info/200149/planning_applications/1038/scaffolding_licences',
    hasTflRedRoutes: false,
  },
  {
    name: 'Chatham',
    pageUrl: '/scaffolding-in-chatham',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['chatham', 'me4', 'me5', 'luton', 'walderslade', 'lordswood'],
    localCouncil: 'Medway Council',
    highwayAuthority: 'Medway Council',
    highwayNote: 'Medway is a unitary authority — Medway Council is both the local council and the highway authority.',
    permitPageUrl: 'https://www.medway.gov.uk/info/200149/planning_applications/1038/scaffolding_licences',
    hasTflRedRoutes: false,
  },
  {
    name: 'Gillingham',
    pageUrl: '/scaffolding-in-gillingham',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['gillingham', 'me7', 'me8', 'wigmore', 'parkwood', 'hempstead', 'rainham mark'],
    localCouncil: 'Medway Council',
    highwayAuthority: 'Medway Council',
    highwayNote: 'Medway is a unitary authority — Medway Council is both the local council and the highway authority.',
    permitPageUrl: 'https://www.medway.gov.uk/info/200149/planning_applications/1038/scaffolding_licences',
    hasTflRedRoutes: false,
  },
  {
    name: 'Tonbridge',
    pageUrl: '/scaffolding-in-tonbridge',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['tonbridge', 'tn9', 'tn10', 'tn11', 'hildenborough', 'hadlow'],
    localCouncil: 'Tonbridge and Malling Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Tunbridge Wells',
    pageUrl: '/scaffolding-in-tunbridge-wells',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['tunbridge wells', 'royal tunbridge wells', 'tn1', 'tn2', 'tn3', 'tn4', 'southborough', 'pembury'],
    localCouncil: 'Tunbridge Wells Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Swanscombe',
    pageUrl: '/scaffolding-in-swanscombe',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['swanscombe', 'da10', 'northfleet', 'ebbsfleet', 'ingress park'],
    localCouncil: 'Dartford Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Sittingbourne',
    pageUrl: '/scaffolding-in-sittingbourne',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['sittingbourne', 'me9', 'me10', 'me11', 'queenborough', 'sheerness', 'minster on sea', 'leysdown', 'newington', 'teynham', 'iwade'],
    localCouncil: 'Swale Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Faversham',
    pageUrl: '/scaffolding-in-faversham',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['faversham', 'me13', 'ospringe', 'boughton'],
    localCouncil: 'Swale Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Canterbury',
    pageUrl: '/scaffolding-in-canterbury',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['canterbury', 'ct1', 'ct2', 'ct3', 'ct4'],
    localCouncil: 'Canterbury City Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Folkestone',
    pageUrl: '/scaffolding-in-folkestone',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['folkestone', 'ct18', 'ct19', 'ct20', 'hythe', 'sandgate'],
    localCouncil: 'Folkestone & Hythe District Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Dover',
    pageUrl: '/scaffolding-in-dover',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['dover', 'ct15', 'ct16', 'ct17', 'deal', 'sandwich'],
    localCouncil: 'Dover District Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
  {
    name: 'Ashford',
    pageUrl: '/scaffolding-in-ashford',
    hubUrl: '/scaffolding-kent',
    region: 'Kent',
    terms: ['ashford', 'tn23', 'tn24', 'tn25', 'tn26', 'tn27', 'tenterden', 'headcorn'],
    localCouncil: 'Ashford Borough Council',
    highwayAuthority: 'Kent County Council',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },

  // ── SOUTH EAST LONDON ────────────────────────────────────────────────────

  {
    name: 'Bexley',
    pageUrl: '/scaffolding-in-bexley',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['bexley', 'da5', 'da6', 'da7', 'bexleyheath', 'welling', 'sidcup', 'crayford', 'erith', 'belvedere', 'slade green', 'barnehurst', 'northumberland heath'],
    localCouncil: 'London Borough of Bexley',
    highwayAuthority: 'London Borough of Bexley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bexley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bexley.gov.uk/services/planning-and-building-control/planning-applications/scaffolding-licences',
    hasTflRedRoutes: true,
  },
  {
    name: 'Bexleyheath',
    pageUrl: '/scaffolding-in-bexleyheath',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['bexleyheath', 'da6', 'da7', 'broadway'],
    localCouncil: 'London Borough of Bexley',
    highwayAuthority: 'London Borough of Bexley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bexley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bexley.gov.uk/services/planning-and-building-control/planning-applications/scaffolding-licences',
    hasTflRedRoutes: true,
  },
  {
    name: 'Welling',
    pageUrl: '/scaffolding-in-welling',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['welling', 'da16', 'falconwood', 'shooters hill'],
    localCouncil: 'London Borough of Bexley',
    highwayAuthority: 'London Borough of Bexley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bexley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bexley.gov.uk/services/planning-and-building-control/planning-applications/scaffolding-licences',
    hasTflRedRoutes: true,
  },
  {
    name: 'Crayford',
    pageUrl: '/scaffolding-in-crayford',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['crayford', 'da1', 'slade green', 'barnehurst'],
    localCouncil: 'London Borough of Bexley',
    highwayAuthority: 'London Borough of Bexley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bexley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bexley.gov.uk/services/planning-and-building-control/planning-applications/scaffolding-licences',
    hasTflRedRoutes: true,
  },
  {
    name: 'Erith',
    pageUrl: '/scaffolding-in-erith',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['erith', 'da8', 'da18', 'belvedere', 'thamesmead', 'abbey wood'],
    localCouncil: 'London Borough of Bexley',
    highwayAuthority: 'London Borough of Bexley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bexley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bexley.gov.uk/services/planning-and-building-control/planning-applications/scaffolding-licences',
    hasTflRedRoutes: true,
  },
  {
    name: 'Bromley',
    pageUrl: '/scaffolding-in-bromley',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['bromley', 'br1', 'br2', 'br3', 'br4', 'br5', 'br6', 'beckenham', 'orpington', 'petts wood', 'chislehurst', 'hayes', 'keston', 'biggin hill', 'west wickham', 'shortlands', 'downham', 'sundridge'],
    localCouncil: 'London Borough of Bromley',
    highwayAuthority: 'London Borough of Bromley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bromley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bromley.gov.uk/licences/temporary-highway-licences/5',
    hasTflRedRoutes: true,
  },
  {
    name: 'Orpington',
    pageUrl: '/scaffolding-in-orpington',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['orpington', 'br5', 'br6', 'petts wood', 'st mary cray', 'st pauls cray', 'farnborough', 'green street green', 'pratts bottom'],
    localCouncil: 'London Borough of Bromley',
    highwayAuthority: 'London Borough of Bromley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bromley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bromley.gov.uk/licences/temporary-highway-licences/5',
    hasTflRedRoutes: true,
  },
  {
    name: 'Chislehurst',
    pageUrl: '/scaffolding-in-chislehurst',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['chislehurst', 'br7', 'foots cray', 'scadbury', 'camden park'],
    localCouncil: 'London Borough of Bromley',
    highwayAuthority: 'London Borough of Bromley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bromley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bromley.gov.uk/licences/temporary-highway-licences/5',
    hasTflRedRoutes: true,
  },
  {
    name: 'Beckenham',
    pageUrl: '/scaffolding-in-beckenham',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['beckenham', 'br3', 'elmstead', 'copers cope', 'langley', 'monks orchard'],
    localCouncil: 'London Borough of Bromley',
    highwayAuthority: 'London Borough of Bromley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bromley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bromley.gov.uk/licences/temporary-highway-licences/5',
    hasTflRedRoutes: true,
  },
  {
    name: 'Sidcup',
    pageUrl: '/scaffolding-in-sidcup',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['sidcup', 'da14', 'da15', 'foots cray', 'albany park', 'longlands', 'blackfen', 'lamorbey', 'avery hill', 'new eltham'],
    localCouncil: 'London Borough of Bexley',
    highwayAuthority: 'London Borough of Bexley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bexley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bexley.gov.uk/services/planning-and-building-control/planning-applications/scaffolding-licences',
    hasTflRedRoutes: true,
  },
  {
    name: 'Greenwich',
    pageUrl: '/scaffolding-in-greenwich',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['greenwich', 'se10', 'se18', 'woolwich', 'charlton', 'kidbrooke', 'eltham', 'plumstead', 'abbey wood', 'thamesmead'],
    localCouncil: 'Royal Borough of Greenwich',
    highwayAuthority: 'Royal Borough of Greenwich',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The Royal Borough of Greenwich is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Lewisham',
    pageUrl: '/scaffolding-in-lewisham',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['lewisham', 'se13', 'se6', 'se12', 'catford', 'hither green', 'lee', 'grove park', 'downham', 'bellingham', 'brockley', 'new cross', 'deptford', 'forest hill', 'sydenham', 'honor oak'],
    localCouncil: 'London Borough of Lewisham',
    highwayAuthority: 'London Borough of Lewisham',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Lewisham is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Blackheath',
    pageUrl: '/scaffolding-in-blackheath',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['blackheath', 'se3', 'kidbrooke'],
    localCouncil: 'Royal Borough of Greenwich',
    highwayAuthority: 'Royal Borough of Greenwich',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The Royal Borough of Greenwich is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Southwark',
    pageUrl: '/scaffolding-in-southwark',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['southwark', 'se1', 'se15', 'se16', 'se17', 'bermondsey', 'peckham', 'rotherhithe', 'elephant and castle', 'camberwell', 'nunhead', 'herne hill'],
    localCouncil: 'London Borough of Southwark',
    highwayAuthority: 'London Borough of Southwark',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Southwark is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Petts Wood',
    pageUrl: '/scaffolding-in-petts-wood',
    hubUrl: '/scaffolding-south-east-london',
    region: 'South East London',
    terms: ['petts wood', 'br5'],
    localCouncil: 'London Borough of Bromley',
    highwayAuthority: 'London Borough of Bromley',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Bromley is the highway authority for all other roads.',
    permitPageUrl: 'https://www.bromley.gov.uk/licences/temporary-highway-licences/5',
    hasTflRedRoutes: true,
  },

  // ── CENTRAL LONDON ───────────────────────────────────────────────────────

  {
    name: 'Westminster',
    pageUrl: '/scaffolding-in-westminster',
    hubUrl: '/scaffolding-central-london',
    region: 'Central London',
    terms: ['westminster', 'w1', 'sw1', 'w2', 'wc2', 'mayfair', 'belgravia', 'pimlico', 'marylebone', 'paddington', 'soho', 'fitzrovia', 'covent garden'],
    localCouncil: 'City of Westminster',
    highwayAuthority: 'City of Westminster',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in Westminster. The City of Westminster is the highway authority for all other roads. Westminster has extensive pavement licensing requirements.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Camden',
    pageUrl: '/scaffolding-in-camden',
    hubUrl: '/scaffolding-central-london',
    region: 'Central London',
    terms: ['camden', 'wc1', 'nw1', 'nw3', 'nw5', 'bloomsbury', 'holborn', 'fitzrovia', 'kentish town', 'hampstead'],
    localCouncil: 'London Borough of Camden',
    highwayAuthority: 'London Borough of Camden',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Camden is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Islington',
    pageUrl: '/scaffolding-in-islington',
    hubUrl: '/scaffolding-central-london',
    region: 'Central London',
    terms: ['islington', 'n1', 'ec1', 'angel', 'highbury', 'finsbury', 'holloway'],
    localCouncil: 'London Borough of Islington',
    highwayAuthority: 'London Borough of Islington',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Islington is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Kensington',
    pageUrl: '/scaffolding-in-kensington',
    hubUrl: '/scaffolding-central-london',
    region: 'Central London',
    terms: ['kensington', 'chelsea', 'knightsbridge', 'sw3', 'sw5', 'sw7', 'sw10', 'w8', 'w14'],
    localCouncil: 'Royal Borough of Kensington and Chelsea',
    highwayAuthority: 'Royal Borough of Kensington and Chelsea',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The Royal Borough of Kensington and Chelsea is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },
  {
    name: 'Waterloo',
    pageUrl: '/scaffolding-in-waterloo',
    hubUrl: '/scaffolding-central-london',
    region: 'Central London',
    terms: ['waterloo', 'south bank', 'se1', 'lambeth north', 'vauxhall'],
    localCouncil: 'London Borough of Lambeth',
    highwayAuthority: 'London Borough of Lambeth',
    highwayNote: 'TfL is the highway authority for red routes (A roads) in the borough. The London Borough of Lambeth is the highway authority for all other roads.',
    permitPageUrl: null,
    hasTflRedRoutes: true,
  },

  // ── ESSEX & THURROCK ─────────────────────────────────────────────────────

  {
    name: 'Thurrock',
    pageUrl: '/scaffolding-in-thurrock',
    hubUrl: '/scaffolding-essex',
    region: 'Essex & Thurrock',
    terms: ['thurrock', 'grays', 'rm17', 'rm18', 'rm19', 'rm20', 'tilbury', 'purfleet', 'south ockendon', 'chafford hundred'],
    localCouncil: 'Thurrock Council',
    highwayAuthority: 'Thurrock Council',
    highwayNote: 'Thurrock is a unitary authority — Thurrock Council is both the local council and the highway authority.',
    permitPageUrl: null,
    hasTflRedRoutes: false,
  },
];

// ── SEARCH FUNCTION ───────────────────────────────────────────────────────────

/**
 * Search the location permit data by postcode prefix or town name.
 * Returns up to 5 matching entries, ordered by relevance.
 */
export function searchLocationPermitData(query: string): LocationPermitEntry[] {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (q.length < 2) return [];

  // Normalise postcode: remove spaces, lowercase
  const qNorm = q.replace(/\s/g, '');

  const scored: Array<{ entry: LocationPermitEntry; score: number }> = [];

  for (const entry of LOCATION_PERMIT_DATA) {
    let score = 0;

    for (const term of entry.terms) {
      const termNorm = term.replace(/\s/g, '');

      // Exact match on normalised term
      if (termNorm === qNorm) { score = Math.max(score, 100); break; }

      // Postcode prefix: query starts with term (e.g. "da1" matches "da1 2ab")
      if (qNorm.startsWith(termNorm) && termNorm.length >= 2) { score = Math.max(score, 90); }

      // Term starts with query (e.g. "dart" matches "dartford")
      if (term.startsWith(q) && q.length >= 3) { score = Math.max(score, 80); }

      // Query starts with term (e.g. "dartford town" matches "dartford")
      if (q.startsWith(term) && term.length >= 3) { score = Math.max(score, 75); }

      // Term contains query
      if (term.includes(q) && q.length >= 3) { score = Math.max(score, 60); }

      // Query contains term
      if (q.includes(term) && term.length >= 3) { score = Math.max(score, 50); }
    }

    if (score > 0) scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(s => s.entry);
}
