/**
 * Service navigation data — used by the Services landing page to render
 * categorised service grids. NOT rendered directly in the header.
 * The header shows only category names linking to /core-services.
 */

export interface ServiceLink {
  label: string;
  href: string;
  desc: string;
}

export interface ServiceCategory {
  id: string;
  heading: string;
  anchor: string;
  links: ServiceLink[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'core',
    heading: 'Core Services',
    anchor: 'core-services',
    links: [
      { label: 'Emergency Scaffolding', href: '/emergency-scaffolding', desc: 'Rapid-response scaffolding for storm damage, fire damage, unsafe structures and urgent building works.' },
      { label: 'Commercial Scaffolding', href: '/commercial-scaffolding', desc: 'Accredited commercial scaffolding for contractors, developers and commercial property owners.' },
      { label: 'Domestic Scaffolding', href: '/domestic-scaffolding', desc: 'Scaffolding for homeowners — roof repairs, loft conversions, extensions, chimney works and more.' },
      { label: 'Industrial Scaffolding', href: '/industrial-scaffolding', desc: 'Specialist scaffolding for factories, warehouses, plant and large-scale industrial projects.' },
      { label: 'Temporary Roof Systems', href: '/temporary-roof-systems', desc: 'Full weather protection for re-roofing, structural repairs and construction projects.' },
      { label: 'Chimney Scaffolding', href: '/chimney-scaffolding', desc: 'Specialist chimney access for repointing, rebuilds, pot replacement and chimney removal.' },
      { label: 'Solar Panel Scaffolding', href: '/solar-panel-scaffolding', desc: 'Specialist scaffolding for solar panel installation across Kent and South East London.' },
      { label: 'Scaffolding Hire', href: '/scaffolding-hire', desc: 'Professional scaffold hire — fully erected, inspected and dismantled. Domestic and commercial.' },
    ],
  },
  {
    id: 'trade',
    heading: 'Trade & Building',
    anchor: 'trade-building',
    links: [
      { label: 'Scaffolding for Roofers', href: '/scaffolding-for-roofers', desc: 'Trade scaffolding packages designed to work around roofing contractors\' schedules.' },
      { label: 'Scaffold for Bricklayers', href: '/scaffolding-for-bricklayers', desc: 'Reliable bricklayers\' scaffolding with loading bays and adjustable platforms.' },
      { label: 'Scaffolding for Loft Conversions', href: '/loft-conversion-scaffolding', desc: 'Specialist scaffolding for dormer, hip-to-gable and roof-space conversion projects.' },
      { label: 'Extension Scaffolding', href: '/extension-scaffolding', desc: 'Scaffolding for single and double-storey extensions — domestic and commercial.' },
      { label: 'Scaffolding for Rendering', href: '/rendering-scaffolding', desc: 'Full-elevation scaffolding for rendering contractors and homeowners.' },
      { label: 'Repointing Scaffolding', href: '/repointing-scaffolding', desc: 'Safe, stable access for brick repointing and masonry repair works.' },
      { label: 'Fascia, Soffit & Gutter Scaffolding', href: '/fascia-soffit-gutter-scaffolding', desc: 'Scaffolding for fascia, soffit and guttering replacement and repair.' },
      { label: 'New Build & Developer Scaffolding', href: '/new-build-developer-scaffolding', desc: 'Scaffolding for new-build residential and commercial development projects.' },
      { label: 'Cladding & Facade Scaffolding', href: '/cladding-facade-scaffolding', desc: 'Scaffolding for cladding installation, facade refurbishment and external wall works.' },
      { label: 'External & Cavity Wall Insulation', href: '/external-cavity-wall-insulation-scaffolding', desc: 'Scaffolding for EWI, cavity wall insulation and external insulation systems.' },
      { label: 'Scaffolding for Painters & Decorators', href: '/scaffolding-for-painters-decorators', desc: 'Scaffolding for exterior painting, decorating and surface preparation.' },
      { label: 'Roof Repair Scaffolding', href: '/roof-repair-scaffolding', desc: 'Scaffolding for roof repairs, tile replacement and flat roof works.' },
      { label: 'Builders Scaffold Kent', href: '/builders-scaffold-kent', desc: 'Reliable scaffolding for building contractors — extensions, new builds, refurbishments.' },
    ],
  },
  {
    id: 'specialist',
    heading: 'Specialist Access',
    anchor: 'specialist-access',
    links: [
      { label: 'Lift Shaft Scaffolding', href: '/lift-shaft-scaffolding', desc: 'Internal and external scaffolding for lift shaft installation, maintenance and repair.' },
      { label: 'Lightwell Scaffolding', href: '/lightwell-scaffolding', desc: 'Specialist scaffolding for lightwell access, basement and below-ground works.' },
      { label: 'Balcony & Roof-Terrace Scaffolding', href: '/balcony-roof-terrace-scaffolding', desc: 'Scaffolding for balcony construction, repair and roof-terrace projects.' },
      { label: 'Conservatory & Orangery Scaffolding', href: '/conservatory-orangery-scaffolding', desc: 'Scaffolding for conservatory and orangery construction and repair.' },
      { label: 'Scaffolding Over Conservatory', href: '/scaffolding-over-conservatory', desc: 'Specialist bridging scaffolding over conservatories for roof and upper-storey access.' },
      { label: 'Stair Tower & Access Tower Scaffolding', href: '/stair-tower-access-scaffolding', desc: 'Stair towers and access towers for safe vertical movement on site.' },
      { label: 'Pedestrian Protection & Gantry', href: '/pedestrian-protection-gantry-scaffolding', desc: 'Covered walkways and gantry systems for public protection during works.' },
      { label: 'Edge Protection', href: '/edge-protection', desc: 'Compliant edge protection systems for flat roofs and working-at-height safety.' },
      { label: 'Window Installation & Glazing', href: '/window-installation-glazing-scaffolding', desc: 'Scaffolding for window installation, replacement and glazing works.' },
    ],
  },
  {
    id: 'structural',
    heading: 'Structural / Specialist',
    anchor: 'structural-specialist',
    links: [
      { label: 'Structural Steel & RSJ Scaffolding', href: '/structural-steel-rsj-scaffolding', desc: 'Scaffolding for structural steel installation, RSJ beams and steel frame works.' },
      { label: 'Timber Frame Scaffolding', href: '/timber-frame-scaffolding', desc: 'Scaffolding for timber frame construction and structural timber works.' },
      { label: 'Barn, Oast House & Agricultural', href: '/barn-oast-agricultural-scaffolding', desc: 'Specialist scaffolding for barn conversions, oast houses and agricultural buildings.' },
      { label: 'Heritage & Restoration Scaffolding', href: '/heritage-restoration-scaffolding', desc: 'Sensitive scaffolding for listed buildings, heritage structures and restoration projects.' },
      { label: 'Scaffolding Design & Compliance', href: '/scaffolding-design-compliance', desc: 'Bespoke scaffolding design, structural calculations and compliance documentation.' },
    ],
  },
  {
    id: 'plant',
    heading: 'Plant / High-Level Access',
    anchor: 'plant-access',
    links: [
      { label: 'HVAC, Plant & Equipment Access', href: '/hvac-plant-access-scaffolding', desc: 'Scaffolding for HVAC installation, plant maintenance and rooftop equipment access.' },
      { label: 'External Flue, Extraction & Ductwork', href: '/external-flue-extraction-ductwork-scaffolding', desc: 'Scaffolding for external flue, extraction systems and ductwork installation.' },
      { label: 'CCTV, Security & Lighting Access', href: '/cctv-security-lighting-access-scaffolding', desc: 'Scaffolding for CCTV installation, security systems and external lighting.' },
      { label: 'Bird Proofing & Pest Control Access', href: '/bird-proofing-pest-control-access-scaffolding', desc: 'Scaffolding for bird proofing, netting installation and pest control access.' },
      { label: 'Scaffold Loading Bays & Material Access', href: '/scaffold-loading-bays-material-access', desc: 'Loading bays and material hoists for efficient on-site material handling.' },
    ],
  },
  {
    id: 'sector',
    heading: 'Sector Clients',
    anchor: 'sector-clients',
    links: [
      { label: 'Scaffolding for Landlords', href: '/scaffolding-for-landlords', desc: 'Scaffolding for landlords — planned maintenance, repairs and compliance works.' },
      { label: 'Scaffolding for Contractors', href: '/scaffolding-for-main-contractors', desc: 'Scaffolding for main contractors — commercial, residential and mixed-use projects.' },
      { label: 'Refurbishment Scaffolding', href: '/refurbishment-scaffolding', desc: 'Scaffolding for full and partial building refurbishment projects.' },
      { label: 'Scaffolding for Housing Associations', href: '/scaffolding-for-housing-associations', desc: 'Scaffolding for housing associations — planned maintenance and improvement programmes.' },
      { label: 'Scaffolding for Homes', href: '/scaffolding-for-care-homes', desc: 'Scaffolding for care homes and residential facilities — minimal disruption guaranteed.' },
      { label: 'Scaffolding for Facilities Managers', href: '/scaffolding-for-facilities-managers', desc: 'Scaffolding for facilities managers — planned and reactive maintenance works.' },
      { label: 'Demolition Scaffolding', href: '/demolition-scaffolding', desc: 'Scaffolding for demolition, strip-out and structural removal projects.' },
      { label: 'Scaffolding for Schools', href: '/scaffolding-for-schools', desc: 'Scaffolding for schools and educational buildings — safe, compliant and low-disruption.' },
      { label: 'Church Scaffolding', href: '/church-scaffolding', desc: 'Specialist scaffolding for churches, chapels and places of worship.' },
      { label: 'Scaffolding for Developers', href: '/scaffolding-for-developers', desc: 'Scaffolding for property developers — new build, conversion and refurbishment.' },
      { label: 'Scaffolding for Property Managers', href: '/scaffolding-for-property-managers', desc: 'Scaffolding for property managers — reactive and planned maintenance.' },
      { label: 'Scaffolding for Maintenance Contractors', href: '/scaffolding-for-maintenance-contractors', desc: 'Scaffolding for maintenance contractors — fast turnaround, reliable access.' },
      { label: 'Scaffolding for Insurance Work', href: '/scaffolding-for-insurance-work', desc: 'Scaffolding for insurance-funded repairs — documentation and compliance support.' },
      { label: 'Scaffolding for Solar Installers', href: '/scaffolding-for-solar-installers', desc: 'Scaffolding for solar panel installers — domestic, commercial and industrial roofs.' },
      { label: 'Scaffolding Inspection Service', href: '/scaffolding-inspection-service', desc: 'Independent scaffolding inspections and compliance certificates.' },
      { label: 'Scaffolding for Window Fitters', href: '/scaffolding-for-window-fitters', desc: 'Scaffolding for window fitters — upper-storey and full-elevation access.' },
      { label: 'Flat Roof Scaffolding', href: '/flat-roof-scaffolding', desc: 'Scaffolding for flat roof installation, repair and waterproofing works.' },
      { label: 'Heat Pump Scaffolding', href: '/heat-pump-scaffolding', desc: 'Scaffolding for air source and ground source heat pump installation.' },
    ],
  },
];

/** Flat list of all service links — used where a full inventory is needed. */
export const allServiceLinks: ServiceLink[] = serviceCategories.flatMap((cat) => cat.links);
