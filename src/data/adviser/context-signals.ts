/**
 * Universal Adviser — Context Signal Detection
 *
 * Maps customer/trade identity phrases → ContextTag + trade/sector page URLs.
 *
 * A context signal is detected when the customer identifies themselves
 * (e.g. "I'm a roofer", "we're a main contractor") or their project type
 * (e.g. "commercial job", "domestic property", "listed building").
 *
 * All URLs must be existing routes.
 * All phrases are lower-case, matched against the normalised input.
 */

import type { ContextTag, TradeRef } from './types';

export interface ContextSignalRule {
  tag: ContextTag;
  confidence: 'high' | 'medium';
  /**
   * Phrases that trigger this signal.
   * Lower-case. Matched as substrings of the normalised input.
   */
  phrases: string[];
  /**
   * Trade/sector pages to surface when this signal is detected.
   * Listed in priority order.
   */
  tradePages: Omit<TradeRef, 'reason'>[];
}

export const contextSignalRules: ContextSignalRule[] = [

  // ── TRADE: ROOFER ──────────────────────────────────────────────────────────
  {
    tag: 'roofer',
    confidence: 'high',
    phrases: [
      'roofer', 'roofing contractor', 'roofing company', 'roofing firm',
      'roofing trade', 'roofing subcontractor', 'roofing sub contractor',
      'i am a roofer', 'im a roofer', 'we are roofers', 'we re roofers',
      'roofing business', 'roofing company',
    ],
    tradePages: [
      { label: 'Scaffolding for Roofers', url: '/scaffolding-for-roofers' },
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  // ── TRADE: BUILDER ─────────────────────────────────────────────────────────
  {
    tag: 'builder',
    confidence: 'high',
    phrases: [
      'builder', 'building contractor', 'building company', 'building firm',
      'general builder', 'main builder', 'building trade',
      'i am a builder', 'im a builder', 'we are builders',
      'builders scaffold', 'builders scaffolding',
    ],
    tradePages: [
      { label: 'Builders Scaffold', url: '/builders-scaffold-kent' },
      { label: 'Scaffolding for Main Contractors', url: '/scaffolding-for-main-contractors' },
    ],
  },

  // ── TRADE: BRICKLAYER ──────────────────────────────────────────────────────
  {
    tag: 'bricklayer',
    confidence: 'high',
    phrases: [
      'bricklayer', 'bricklaying', 'bricklaying contractor', 'bricklaying company',
      'i am a bricklayer', 'im a bricklayer', 'we are bricklayers',
      'bricklaying trade', 'bricklaying subcontractor',
    ],
    tradePages: [
      { label: 'Scaffolding for Bricklayers', url: '/scaffolding-for-bricklayers' },
      { label: 'Scaffold for Bricklayers', url: '/scaffold-for-bricklayers' },
    ],
  },

  // ── TRADE: PAINTER / DECORATOR ─────────────────────────────────────────────
  {
    tag: 'painter-decorator',
    confidence: 'high',
    phrases: [
      'painter', 'decorator', 'painter decorator', 'painting contractor',
      'decorating contractor', 'painting and decorating', 'painting decorating',
      'i am a painter', 'im a painter', 'we are painters',
    ],
    tradePages: [
      { label: 'Scaffolding for Painters & Decorators', url: '/scaffolding-for-painters-decorators' },
      { label: 'High-Level Painting & Decorating Scaffolding', url: '/high-level-painting-decorating-scaffolding' },
    ],
  },

  // ── TRADE: WINDOW FITTER ───────────────────────────────────────────────────
  {
    tag: 'window-fitter',
    confidence: 'high',
    phrases: [
      'window fitter', 'window installer', 'window company', 'window firm',
      'glazier', 'glazing contractor', 'glazing company',
      'i am a window fitter', 'im a window fitter',
    ],
    tradePages: [
      { label: 'Scaffolding for Window Fitters', url: '/scaffolding-for-window-fitters' },
      { label: 'Window Installation & Glazing Scaffolding', url: '/window-installation-glazing-scaffolding' },
    ],
  },

  // ── TRADE: SOLAR INSTALLER ─────────────────────────────────────────────────
  {
    tag: 'solar-installer',
    confidence: 'high',
    phrases: [
      // pre-expansion forms
      'solar installer', 'solar company', 'solar firm', 'solar contractor',
      'solar panel installer', 'solar panel company', 'pv installer',
      'i am a solar installer', 'im a solar installer',
      // post-expansion forms (after 'solar' → 'solar panels' and 'pv' → 'solar panels')
      'solar panels installer', 'solar panels company', 'solar panels contractor',
      'solar panels panel installer',
    ],
    tradePages: [
      { label: 'Scaffolding for Solar Installers', url: '/scaffolding-for-solar-installers' },
      { label: 'Solar Panel Scaffolding', url: '/solar-panel-scaffolding' },
    ],
  },

  // ── TRADE: DEVELOPER ───────────────────────────────────────────────────────
  {
    tag: 'developer',
    confidence: 'high',
    phrases: [
      'developer', 'property developer', 'house builder', 'housebuilder',
      'residential developer', 'commercial developer', 'development company',
      'i am a developer', 'im a developer', 'we are developers',
    ],
    tradePages: [
      { label: 'Scaffolding for Developers', url: '/scaffolding-for-developers' },
      { label: 'New Build & Developer Scaffolding', url: '/new-build-developer-scaffolding' },
    ],
  },

  // ── TRADE: MAIN CONTRACTOR ─────────────────────────────────────────────────
  {
    tag: 'main-contractor',
    confidence: 'high',
    phrases: [
      'main contractor', 'principal contractor', 'pc ', 'tier 1 contractor',
      'tier one contractor', 'general contractor', 'managing contractor',
      'i am a main contractor', 'im a main contractor',
    ],
    tradePages: [
      { label: 'Scaffolding for Main Contractors', url: '/scaffolding-for-main-contractors' },
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
      { label: 'Scaffolding Design & Compliance', url: '/scaffolding-design-compliance' },
    ],
  },

  // ── TRADE: MAINTENANCE CONTRACTOR ─────────────────────────────────────────
  {
    tag: 'maintenance-contractor',
    confidence: 'high',
    phrases: [
      'maintenance contractor', 'maintenance company', 'maintenance firm',
      'facilities contractor', 'planned maintenance', 'reactive maintenance',
      'building maintenance',
    ],
    tradePages: [
      { label: 'Scaffolding for Maintenance Contractors', url: '/scaffolding-for-maintenance-contractors' },
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── CUSTOMER TYPE: LANDLORD ────────────────────────────────────────────────
  {
    tag: 'landlord',
    confidence: 'high',
    phrases: [
      'landlord', 'buy to let', 'buy-to-let', 'rental property', 'rental house',
      'letting property', 'investment property', 'i am a landlord', 'im a landlord',
      'we are landlords',
    ],
    tradePages: [
      { label: 'Scaffolding for Landlords', url: '/scaffolding-for-landlords' },
      { label: 'Domestic Scaffolding', url: '/domestic-scaffolding' },
    ],
  },

  // ── CUSTOMER TYPE: HOUSING ASSOCIATION ────────────────────────────────────
  {
    tag: 'housing-association',
    confidence: 'high',
    phrases: [
      'housing association', 'housing trust', 'registered provider',
      'social housing', 'council housing', 'local authority housing',
      'affordable housing',
    ],
    tradePages: [
      { label: 'Scaffolding for Housing Associations', url: '/scaffolding-for-housing-associations' },
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── CUSTOMER TYPE: PROPERTY MANAGER ───────────────────────────────────────
  {
    tag: 'property-manager',
    confidence: 'high',
    phrases: [
      'property manager', 'property management', 'managing agent',
      'block management', 'estate management', 'leasehold management',
      'i am a property manager', 'im a property manager',
    ],
    tradePages: [
      { label: 'Scaffolding for Property Managers', url: '/scaffolding-for-property-managers' },
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── CUSTOMER TYPE: FACILITIES MANAGER ─────────────────────────────────────
  {
    tag: 'facilities-manager',
    confidence: 'high',
    phrases: [
      'facilities manager', 'facilities management', 'fm ', 'facilities team',
      'building manager', 'estates manager', 'estates management',
      'i am a facilities manager', 'im a facilities manager',
    ],
    tradePages: [
      { label: 'Scaffolding for Facilities Managers', url: '/scaffolding-for-facilities-managers' },
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── CUSTOMER TYPE: INSURANCE ───────────────────────────────────────────────
  {
    tag: 'insurance',
    confidence: 'high',
    phrases: [
      'insurance', 'insurance claim', 'insurance work', 'insurance job',
      'loss adjuster', 'loss assessor', 'insurance company', 'insurer',
      'storm claim', 'flood claim', 'fire damage', 'subsidence',
    ],
    tradePages: [
      { label: 'Scaffolding for Insurance Work', url: '/scaffolding-for-insurance-work' },
      { label: 'Emergency Scaffolding', url: '/emergency-scaffolding' },
    ],
  },

  // ── SECTOR: SCHOOL / EDUCATION ────────────────────────────────────────────
  {
    tag: 'school',
    confidence: 'high',
    phrases: [
      'school', 'academy', 'college', 'university', 'student accommodation',
      'halls of residence', 'educational building', 'education sector',
    ],
    tradePages: [
      { label: 'Scaffolding for Schools', url: '/scaffolding-for-schools' },
      { label: 'Scaffolding for Universities', url: '/scaffolding-for-universities' },
      { label: 'Scaffolding for Student Accommodation', url: '/scaffolding-for-student-accommodation' },
    ],
  },

  // ── SECTOR: HOSPITAL / HEALTHCARE ─────────────────────────────────────────
  {
    tag: 'hospital',
    confidence: 'high',
    phrases: [
      'hospital', 'nhs', 'healthcare', 'medical centre', 'medical center',
      'clinic', 'surgery', 'care home commercial', 'nursing home commercial',
    ],
    tradePages: [
      { label: 'Scaffolding for Hospitals', url: '/scaffolding-for-hospitals' },
      { label: 'Scaffolding for Care Homes', url: '/scaffolding-for-care-homes' },
    ],
  },

  // ── SECTOR: HOTEL / LEISURE ────────────────────────────────────────────────
  {
    tag: 'hotel',
    confidence: 'high',
    phrases: [
      'hotel commercial', 'hotel', 'leisure centre', 'leisure center',
      'sports stadium', 'stadium', 'swimming pool', 'theatre', 'museum',
      'library', 'community centre', 'community center',
    ],
    tradePages: [
      { label: 'Scaffolding for Hotels', url: '/scaffolding-for-hotels' },
      { label: 'Scaffolding for Leisure Centres', url: '/scaffolding-for-leisure-centres' },
    ],
  },

  // ── SECTOR: RETAIL ─────────────────────────────────────────────────────────
  {
    tag: 'retail',
    confidence: 'high',
    phrases: [
      'commercial retail', 'retail', 'shop', 'store', 'supermarket',
      'shopping centre', 'shopping center', 'retail park',
    ],
    tradePages: [
      { label: 'Scaffolding for Retail', url: '/scaffolding-for-retail' },
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── SECTOR: OFFICE ─────────────────────────────────────────────────────────
  {
    tag: 'office',
    confidence: 'medium',
    phrases: [
      'commercial office', 'office block', 'office building', 'office development',
    ],
    tradePages: [
      { label: 'Scaffolding for Offices', url: '/scaffolding-for-offices' },
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── SECTOR: WAREHOUSE / INDUSTRIAL ────────────────────────────────────────
  {
    tag: 'warehouse',
    confidence: 'high',
    phrases: [
      'warehouse industrial', 'warehouse', 'distribution centre',
      'distribution center', 'logistics', 'industrial unit',
      'industrial estate', 'industrial park',
    ],
    tradePages: [
      { label: 'Scaffolding for Warehouses', url: '/scaffolding-for-warehouses' },
      { label: 'Industrial Scaffolding', url: '/industrial-scaffolding' },
    ],
  },

  // ── CONTEXT: DOMESTIC / HOMEOWNER ─────────────────────────────────────────
  {
    tag: 'domestic',
    confidence: 'medium',
    phrases: [
      'my house', 'my home', 'my property', 'our house', 'our home',
      'residential', 'homeowner', 'home owner', 'private house',
      'private property', 'domestic property', 'domestic job',
    ],
    tradePages: [
      { label: 'Domestic Scaffolding', url: '/domestic-scaffolding' },
    ],
  },

  // ── CONTEXT: COMMERCIAL ────────────────────────────────────────────────────
  {
    tag: 'commercial',
    confidence: 'medium',
    phrases: [
      'commercial property', 'commercial building', 'commercial job',
      'commercial project', 'commercial site', 'commercial development',
    ],
    tradePages: [
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── CONTEXT: HERITAGE / LISTED ─────────────────────────────────────────────
  {
    tag: 'heritage',
    confidence: 'high',
    phrases: [
      'heritage restoration', 'listed building heritage', 'church heritage',
      'period property heritage', 'converted church heritage',
      'historic building', 'historic property',
    ],
    tradePages: [
      { label: 'Heritage Restoration Scaffolding', url: '/heritage-restoration-scaffolding' },
      { label: 'Scaffolding for Listed Buildings', url: '/scaffolding-for-listed-buildings' },
      { label: 'Church Scaffolding', url: '/church-scaffolding' },
    ],
  },

  // ── CONTEXT: EMERGENCY ─────────────────────────────────────────────────────
  {
    tag: 'emergency',
    confidence: 'high',
    phrases: [
      'emergency', 'urgent', 'asap', 'same day scaffolding', 'same day scaffold',
      'immediately', 'crisis', 'collapsed', 'unsafe', 'dangerous',
    ],
    tradePages: [
      { label: 'Emergency Scaffolding', url: '/emergency-scaffolding' },
    ],
  },

];
