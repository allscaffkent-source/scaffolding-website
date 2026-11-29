export type ConfigType =
  | 'independent-tied'
  | 'chimney-ridge-saddle'
  | 'conservatory-lattice-bridge'
  | 'temporary-roof'
  | 'pavement-gantry';

export type LayerId = 'structural' | 'safety' | 'compliance';

export interface ConfigOption {
  id: ConfigType;
  label: string;
  shortLabel: string;
  description: string;
}

export interface LayerOption {
  id: LayerId;
  label: string;
  description: string;
  color: string;
}

export interface TechnicalNote {
  id: string;
  title: string;
  body: string;
  compliance?: string;
}

export const CONFIG_OPTIONS: ConfigOption[] = [
  {
    id: 'independent-tied',
    label: 'Independent Tied Scaffold',
    shortLabel: 'Independent Tied',
    description: 'The most common scaffold type for domestic and commercial work. Two rows of standards connected by ledgers and transoms, tied back to the building at regular intervals.',
  },
  {
    id: 'chimney-ridge-saddle',
    label: 'Chimney Ridge Saddle',
    shortLabel: 'Ridge Saddle',
    description: 'A specialised configuration spanning the roof ridge to provide access to chimney stacks. The saddle distributes load across both roof slopes without bearing on the roof covering.',
  },
  {
    id: 'conservatory-lattice-bridge',
    label: 'Conservatory Lattice Bridge',
    shortLabel: 'Lattice Bridge',
    description: 'A bridging scaffold that spans over a conservatory or other fragile roof structure. The lattice transfers all loads to the outer standards, keeping the conservatory roof free of any scaffold load.',
  },
  {
    id: 'temporary-roof',
    label: 'Temporary Roof (Tin Hat)',
    shortLabel: 'Temporary Roof',
    description: 'A weatherproof enclosure scaffold covering the entire roof area. Used for major roof replacements, fire damage repairs and projects requiring a weather-tight working environment.',
  },
  {
    id: 'pavement-gantry',
    label: 'Pedestrian Pavement Gantry',
    shortLabel: 'Pavement Gantry',
    description: 'An overhead protection structure spanning the public pavement. Provides a safe pedestrian walkway beneath the scaffold and protects the public from falling materials.',
  },
];

export const LAYER_OPTIONS: LayerOption[] = [
  {
    id: 'structural',
    label: 'Structural',
    description: 'Standards, ledgers, transoms, boards and couplers',
    color: 'text-primary',
  },
  {
    id: 'safety',
    label: 'Safety',
    description: 'Guard rails, toe boards, hoarding and walkways',
    color: 'text-[hsl(var(--success))]',
  },
  {
    id: 'compliance',
    label: 'Compliance',
    description: 'Regulatory notes, clearances and approval requirements',
    color: 'text-[hsl(var(--info))]',
  },
];

export const TECHNICAL_NOTES: Record<ConfigType, TechnicalNote[]> = {
  'independent-tied': [
    {
      id: 'it-1',
      title: 'Wall Ties',
      body: 'Ties must be installed at maximum 2m vertical and 2.5m horizontal centres, or as specified in the TG20:21 design. Ties must be capable of resisting both tension and compression.',
      compliance: 'TG20:21 §6.4',
    },
    {
      id: 'it-2',
      title: 'Base Plates and Sole Boards',
      body: 'All standards must be fitted with base plates. Sole boards are required where the ground is soft or uneven. The base must be capable of supporting the imposed loads.',
      compliance: 'TG20:21 §5.2',
    },
    {
      id: 'it-3',
      title: 'Guard Rails and Toe Boards',
      body: 'All working platforms must have a main guard rail at 950–1150mm, an intermediate guard rail, and a toe board of at least 150mm. Gaps must not exceed 470mm.',
      compliance: 'SG4:22 §7',
    },
    {
      id: 'it-4',
      title: 'Inspection',
      body: 'The scaffold must be inspected by a competent person before first use, after any event likely to affect its stability, and at least every 7 days.',
      compliance: 'NAWR 2005 Reg 12',
    },
  ],
  'chimney-ridge-saddle': [
    {
      id: 'cs-1',
      title: 'Ridge Saddle Design',
      body: 'A ridge saddle must be designed to span both roof slopes without bearing on the roof covering. The design must account for the roof pitch, chimney height and imposed loads.',
      compliance: 'Site-specific design required',
    },
    {
      id: 'cs-2',
      title: 'Three or More Storeys',
      body: 'At three or more storeys, a ridge saddle configuration requires a site-specific structural assessment. This is an automatic POA condition — contact us for a site visit.',
      compliance: 'Site assessment required',
    },
    {
      id: 'cs-3',
      title: 'Roof Covering Protection',
      body: 'Roof tiles and slates must be protected from damage. Padding or protective boards must be used where the scaffold bears on or near the roof covering.',
      compliance: 'Good practice',
    },
  ],
  'conservatory-lattice-bridge': [
    {
      id: 'cl-1',
      title: 'No Load on Conservatory Roof',
      body: 'The lattice bridge must be designed so that no scaffold load is transferred to the conservatory roof. All loads must be carried by the outer standards bearing on firm ground.',
      compliance: 'Site-specific design required',
    },
    {
      id: 'cl-2',
      title: 'Span Calculation',
      body: 'The span of the lattice bridge must be calculated to ensure adequate strength and stiffness. Deflection must be limited to prevent contact with the conservatory roof.',
      compliance: 'Site-specific design required',
    },
    {
      id: 'cl-3',
      title: 'Site Assessment',
      body: 'A conservatory lattice bridge always requires a site assessment. Contact us to arrange a visit before submitting an enquiry.',
      compliance: 'POA — site assessment required',
    },
  ],
  'temporary-roof': [
    {
      id: 'tr-1',
      title: 'Structural Assessment',
      body: 'Temporary roof systems require a bespoke structural assessment accounting for wind loading, snow loading and the specific roof geometry. This is always a POA item.',
      compliance: 'BS EN 12811-1',
    },
    {
      id: 'tr-2',
      title: 'Wind Loading',
      body: 'Temporary roofs are particularly susceptible to wind uplift. The design must include wind loading calculations for the specific site location and exposure category.',
      compliance: 'BS EN 1991-1-4',
    },
    {
      id: 'tr-3',
      title: 'Sheeting and Drainage',
      body: 'Aluminium or steel sheeting must be properly lapped and sealed. Drainage must be provided to prevent water accumulation on the temporary roof.',
      compliance: 'Good practice',
    },
  ],
  'pavement-gantry': [
    {
      id: 'pg-1',
      title: 'Highway Licence',
      body: 'A scaffold licence from the relevant highway authority is required before any scaffold is erected on or over a public pavement or highway. Application lead times vary by authority.',
      compliance: 'Highways Act 1980 §169',
    },
    {
      id: 'pg-2',
      title: 'Pedestrian Clearance',
      body: 'A minimum clear height of 2m must be maintained for pedestrians. The walkway must be at least 1.2m wide. Lighting must be provided where natural light is insufficient.',
      compliance: 'HAUC Code of Practice',
    },
    {
      id: 'pg-3',
      title: 'TfL Red Routes',
      body: 'Scaffolds on TfL Red Routes require Transport for London approval in addition to the local highway authority licence. Early application is essential — contact us for guidance.',
      compliance: 'TfL Red Route restrictions',
    },
    {
      id: 'pg-4',
      title: 'Traffic Management',
      body: 'Where the scaffold affects the carriageway, a traffic management plan approved by the highway authority is required. This may include temporary traffic signals or lane closures.',
      compliance: 'Traffic Management Act 2004',
    },
  ],
};
