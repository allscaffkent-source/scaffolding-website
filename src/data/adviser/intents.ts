/**
 * Universal Adviser — Intent Registry
 *
 * Maps customer language → work intent → service page(s).
 *
 * POPULATION STATUS: scaffold only — phrases arrays are stubs.
 * Full vocabulary is added in subsequent steps.
 *
 * Rules:
 * - All urls must be existing routes. Never invent new URLs.
 * - phrases are lower-case, partial-match safe.
 * - primaryServices[0] is always the best single match.
 * - requiresClarification = true means a ClarificationRule must exist
 *   in clarifications.ts with the same intentId.
 */

import type { Intent } from './types';

export const intents: Intent[] = [

  // ── ROOFING ──────────────────────────────────────────────────────────────

  {
    id: 'roofing-general',
    label: 'Roof work',
    projectType: 'roofing',
    contextTags: ['domestic', 'roofer'],
    requiresClarification: false,
    phrases: [
      // Direct scaffolding for roof requests
      'scaffolding for roofing',
      'scaffolding for roof',
      'scaffolding for my roof',
      'scaffolding for a roof',
      'roof scaffolding',
      'roofing scaffolding',
      'scaffolding to do my roof',
      'scaffolding to replace my roof',
      'scaffolding for roof replacement',
      'scaffolding for roof replacement',
      // Post-normalisation: "reroof" → "roof replacement"
      'scaffolding for roof replacement',
      'roof replacement scaffolding',
      // Roofer-phrased
      'need scaffolding for roofing work',
      'scaffolding for a roofer',
      'roofer needs scaffolding',
      'my roofer needs scaffolding',
      'scaffolding so roofer can work',
      'scaffolding for pitched roof',
      // "I need" statements
      'i need scaffolding for my roof',
      'i need roof scaffolding',
      'need scaffolding for roof work',
      'need scaffolding for roofing',
      // Questions
      'do i need scaffolding for my roof',
      'do i need scaffolding to replace my roof',
      'do i need scaffolding for roofing',
      'how much is scaffolding for a roof',
      'how much does roof scaffolding cost',
      'how much for scaffolding for my roof',
      'can you put scaffolding up for my roof',
      'can you provide scaffolding for roofing',
      // Whole house / all elevations
      'scaffolding all the way round',
      'scaffolding all round the house',
      'scaffolding around the whole house',
      'scaffolding around the entire house',
      'full scaffolding around house',
      'scaffolding all four sides',
      'scaffolding all elevations',
      'scaffolding whole house',
      'whole house scaffolding',
      'full house scaffolding',
      'scaffolding for whole property',
      // Front / rear / side elevation
      'scaffolding on the front',
      'scaffolding on the front of the house',
      'front elevation scaffolding',
      'scaffolding on the back',
      'scaffolding on the rear',
      'rear elevation scaffolding',
      'scaffolding on the side',
      'side elevation scaffolding',
      'scaffolding on two sides',
      'scaffolding on three sides',
      // Roof access general
      'access to my roof',
      'access to the roof',
      'get access to the roof',
      'roof access scaffolding',
      'scaffolding for roof access',
      'need access to roof',
      // Informal / voice-style
      'just need scaffolding for the roof',
      'getting my roof done need scaffolding',
      'having my roof done',
      'roof is being replaced need scaffolding',
      'roof needs doing need scaffolding',
      'getting the roof replaced',
      'having the roof replaced',
      'roof replacement coming up',
      // Exact post-normalisation phrase for "getting my roof replaced"
      'getting my roof replaced need scaffolding',
      // Tile / slate specific (normaliser maps these to roofing)
      'scaffolding for roofing',
      'scaffolding for roofing',
      // Pitched roof
      'pitched roof scaffolding',
      'scaffolding for pitched roof',
    ],
    primaryServices: [
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
    relatedServices: [
      { label: 'Roof Repair Scaffolding', url: '/roof-repair-scaffolding' },
      { label: 'Chimney Scaffolding', url: '/chimney-scaffolding' },
      { label: 'Temporary Roof Systems', url: '/temporary-roof-systems' },
    ],
  },

  {
    id: 'roof-repair',
    label: 'Roof repair',
    projectType: 'roofing',
    contextTags: ['domestic', 'roofer'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "leaking roof/roof leak/roof damage" → "roof repair"
      'scaffolding for roof repair',
      'roof repair scaffolding',
      'scaffolding to repair my roof',
      'scaffolding for a leaking roof',
      'scaffolding for roof repair',
      // "I need" statements
      'i need scaffolding for roof repair',
      'need scaffolding to fix my roof',
      'need scaffolding for a leaking roof',
      // Questions
      'do i need scaffolding to repair my roof',
      'how much is scaffolding for roof repair',
      'can you erect scaffolding for roof repair',
      // Informal
      'my roof is leaking need scaffolding',
      'got a leaking roof need scaffolding',
      'roof is damaged need scaffolding',
      'roof has blown off need scaffolding',
      'tiles have come off need scaffolding',
      'missing tiles need scaffolding',
      'roof repair coming up need scaffolding',
      'getting my roof repaired',
      'having my roof repaired need scaffolding',
      // Post-normalisation: "storm damage/wind damage" → "emergency roof repair"
      'scaffolding for emergency roof repair',
      'emergency roof repair scaffolding',
      'scaffolding after storm damage',
      'scaffolding after wind damage',
    ],
    primaryServices: [
      { label: 'Roof Repair Scaffolding', url: '/roof-repair-scaffolding' },
    ],
    relatedServices: [
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
      { label: 'Emergency Scaffolding', url: '/emergency-scaffolding' },
    ],
  },

  {
    id: 'flat-roof',
    label: 'Flat roof work',
    projectType: 'roofing',
    contextTags: ['domestic', 'roofer'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "flat roofing/flat roofs/flat-roof" → "flat roof"
      'scaffolding for flat roof',
      'flat roof scaffolding',
      'scaffolding for a flat roof',
      'scaffolding for my flat roof',
      'scaffolding for flat roof replacement',
      'scaffolding for flat roof repair',
      'flat roof replacement scaffolding',
      'flat roof repair scaffolding',
      // "I need" statements
      'i need scaffolding for my flat roof',
      'need scaffolding for flat roof work',
      // Questions
      'do i need scaffolding for a flat roof',
      'how much is scaffolding for a flat roof',
      'can you do scaffolding for flat roofs',
      // Informal
      'getting my flat roof replaced need scaffolding',
      'having my flat roof done',
      'flat roof is leaking need scaffolding',
      'flat roof needs replacing',
      'flat roof needs redoing',
      // Extension flat roof
      'scaffolding for flat roof on extension',
      'flat roof extension scaffolding',
      // Garage flat roof
      'scaffolding for flat roof on garage',
      'garage flat roof scaffolding',
      // Balcony / terrace flat roof
      'scaffolding for flat roof balcony',
    ],
    primaryServices: [
      { label: 'Flat Roof Scaffolding', url: '/flat-roof-scaffolding' },
    ],
    relatedServices: [
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  {
    id: 'temporary-roof',
    label: 'Temporary roof / weather protection',
    projectType: 'temporary-protection',
    contextTags: ['domestic', 'commercial', 'roofer', 'insurance'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "temp roof/temporary roof/weather protection/monarflex/shrink wrap" → "temporary roof"
      'temporary roof scaffolding',
      'scaffolding with temporary roof',
      'scaffolding and temporary roof',
      'temporary roof systems',
      'temporary roof over scaffolding',
      'scaffolding for temporary roof',
      // Weather protection
      'weather protection scaffolding',
      'scaffolding with weather protection',
      'weatherproof scaffolding',
      'scaffolding with sheeting',
      'scaffold sheeting',
      // Monarflex / shrink wrap
      'monarflex scaffolding',
      'shrink wrap scaffolding',
      // "I need" statements
      'i need a temporary roof',
      'need a temporary roof while work is done',
      'need temporary roof cover',
      'need scaffolding with a temporary roof',
      // Questions
      'can you put a temporary roof on',
      'do you do temporary roofs',
      'how much is a temporary roof',
      'what is a temporary roof system',
      // Informal / insurance context
      'my roof has come off need temporary cover',
      'roof blown off need temporary protection',
      'need to keep the rain out while roof is done',
      'need cover over the house while roof is replaced',
      'insurance claim need temporary roof',
      'temporary roof for insurance work',
      'scaffolding and temporary roof for insurance',
    ],
    primaryServices: [
      { label: 'Temporary Roof Systems', url: '/temporary-roof-systems' },
    ],
    relatedServices: [
      { label: 'Emergency Scaffolding', url: '/emergency-scaffolding' },
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  // ── CHIMNEY ───────────────────────────────────────────────────────────────

  {
    id: 'chimney',
    label: 'Chimney work',
    projectType: 'chimney',
    contextTags: ['domestic', 'roofer', 'bricklayer'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "chimney stack/pot/breast/repair/repoint" → "chimney"
      'scaffolding for chimney',
      'chimney scaffolding',
      'scaffolding for my chimney',
      'scaffolding for a chimney',
      'scaffolding to access chimney',
      'scaffolding for chimney repair',
      'chimney repair scaffolding',
      'scaffolding for chimney repointing',
      'chimney repointing scaffolding',
      'scaffolding for chimney stack',
      'chimney stack scaffolding',
      'scaffolding for chimney pot',
      'chimney pot scaffolding',
      // Flaunching / flashing (normaliser maps these to chimney)
      'scaffolding for chimney roofing',
      'scaffolding for chimney flashing',
      // "I need" statements
      'i need scaffolding for my chimney',
      'need scaffolding for chimney work',
      'need scaffolding to reach my chimney',
      'need scaffolding for chimney repair',
      // Questions
      'do i need scaffolding for my chimney',
      'do i need scaffolding to repoint my chimney',
      'how much is scaffolding for a chimney',
      'how much does chimney scaffolding cost',
      'can you put scaffolding up for chimney work',
      // Informal
      'my chimney needs repointing need scaffolding',
      'chimney is crumbling need scaffolding',
      'chimney needs repairing',
      'chimney needs work doing',
      'getting my chimney done need scaffolding',
      'having my chimney repointed',
      'chimney stack needs attention need scaffolding',
      'chimney pot needs replacing need scaffolding',
      'chimney is leaking need scaffolding',
      // Bricklayer context
      'bricklayer needs scaffolding for chimney',
      'scaffolding for bricklayer to do chimney',
    ],
    primaryServices: [
      { label: 'Chimney Scaffolding', url: '/chimney-scaffolding' },
    ],
    relatedServices: [
      { label: 'Repointing Scaffolding', url: '/repointing-scaffolding' },
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  // ── REPOINTING / MASONRY ──────────────────────────────────────────────────

  {
    id: 'repointing',
    label: 'Repointing / masonry',
    projectType: 'repointing',
    contextTags: ['domestic', 'commercial', 'bricklayer'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "repoint/pointing/mortar/brickwork/brick work/masonry/stonework" → "repointing"
      'scaffolding for repointing',
      'repointing scaffolding',
      'scaffolding for repointing my house',
      'scaffolding for repointing the house',
      'scaffolding for repointing brickwork',
      'scaffolding for repointing masonry',
      'scaffolding for repointing stonework',
      'scaffolding for repointing work',
      'scaffolding for brickwork repointing',
      'scaffolding for masonry repointing',
      // "I need" statements
      'i need scaffolding for repointing',
      'need scaffolding for repointing',
      'need scaffolding to repoint my house',
      'need scaffolding for repointing work',
      // Questions
      'do i need scaffolding for repointing',
      'do i need scaffolding to repoint my house',
      // Post-normalisation: "repoint" expands to "repointing" — add both forms
      'do i need scaffolding to repointing my house',
      'how much is scaffolding for repointing',
      'how much does scaffolding for repointing cost',
      'can you provide scaffolding for repointing',
      // Informal
      'my brickwork needs repointing need scaffolding',
      'house needs repointing need scaffolding',
      'mortar is crumbling need scaffolding',
      'pointing is falling out need scaffolding',
      'brickwork is deteriorating need scaffolding',
      'getting my house repointed need scaffolding',
      'having the brickwork repointed',
      'repointing the whole house need scaffolding',
      'repointing front of house need scaffolding',
      'repointing rear of house need scaffolding',
      'repointing all elevations need scaffolding',
      // Bricklayer context
      'bricklayer needs scaffolding for repointing',
      'scaffolding for bricklayer to repoint',
      // Stone / period property
      'scaffolding for repointing stonework',
      'scaffolding for repointing stone house',
      'scaffolding for repointing period property',
    ],
    primaryServices: [
      { label: 'Repointing Scaffolding', url: '/repointing-scaffolding' },
    ],
    relatedServices: [
      { label: 'Rendering Scaffolding', url: '/rendering-scaffolding' },
      { label: 'Heritage Restoration Scaffolding', url: '/heritage-restoration-scaffolding' },
    ],
  },

  // ── RENDERING ─────────────────────────────────────────────────────────────

  {
    id: 'rendering',
    label: 'Rendering / external wall finish',
    projectType: 'rendering',
    contextTags: ['domestic', 'commercial', 'builder'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "render/rendering/monocouche/k-rend/pebbledash/dryvit" → "rendering"
      'scaffolding for rendering',
      'rendering scaffolding',
      'scaffolding for rendering my house',
      'scaffolding for rendering the house',
      'scaffolding for rendering work',
      'scaffolding for external rendering',
      'scaffolding for rendering all round',
      'scaffolding for rendering front of house',
      'scaffolding for rendering rear of house',
      'scaffolding for rendering all elevations',
      // Specific render types (all normalise to "rendering")
      'scaffolding for rendering',
      'scaffolding for rendering',
      // "I need" statements
      'i need scaffolding for rendering',
      'need scaffolding for rendering',
      'need scaffolding to render my house',
      'need scaffolding for rendering work',
      'need scaffolding for external rendering',
      // Questions
      'do i need scaffolding for rendering',
      'do i need scaffolding to render my house',
      'how much is scaffolding for rendering',
      'how much does scaffolding for rendering cost',
      'can you provide scaffolding for rendering',
      // Informal
      'getting my house rendered need scaffolding',
      'having my house rendered',
      'house is being rendered need scaffolding',
      'rendering the whole house need scaffolding',
      'rendering front of house need scaffolding',
      'rendering all round need scaffolding',
      'plasterer needs scaffolding for rendering',
      'builder needs scaffolding for rendering',
      // Pebbledash removal / replacement
      'scaffolding for rendering removal',
      'removing rendering need scaffolding',
      'pebbledash removal scaffolding',
      // EWI / external wall insulation (normaliser → "external wall insulation")
      // These are handled by cavity-wall-insulation intent but rendering is a fallback
      'scaffolding for external wall insulation rendering',
    ],
    primaryServices: [
      { label: 'Rendering Scaffolding', url: '/rendering-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Rendering', url: '/scaffolding-for-rendering' },
      { label: 'External Cavity Wall Insulation Scaffolding', url: '/external-cavity-wall-insulation-scaffolding' },
      { label: 'Cladding & Facade Scaffolding', url: '/cladding-facade-scaffolding' },
    ],
  },

  // ── EXTENSION ─────────────────────────────────────────────────────────────

  {
    id: 'extension',
    label: 'House extension',
    projectType: 'extension',
    contextTags: ['domestic', 'builder', 'developer'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "extension/extensions/house extension/rear extension/side extension/
      //   single storey/double storey/wrap around" → "extension"
      'scaffolding for extension',
      'extension scaffolding',
      'scaffolding for a house extension',
      'scaffolding for my extension',
      'scaffolding for house extension',
      'scaffolding for building an extension',
      'scaffolding for extension build',
      'scaffolding for rear extension',
      'scaffolding for side extension',
      'scaffolding for single storey extension',
      'scaffolding for double storey extension',
      'scaffolding for wrap around extension',
      'scaffolding for two storey extension',
      // "I need" statements
      'i need scaffolding for my extension',
      'need scaffolding for an extension',
      'need scaffolding for building an extension',
      'need scaffolding for extension work',
      // Questions
      'do i need scaffolding for an extension',
      'do i need scaffolding to build an extension',
      'how much is scaffolding for an extension',
      'how much does scaffolding for an extension cost',
      'can you provide scaffolding for an extension',
      // Informal
      'building an extension need scaffolding',
      'having an extension built need scaffolding',
      'getting an extension done need scaffolding',
      'extension is being built need scaffolding',
      'builder needs scaffolding for extension',
      'scaffolding for my new extension',
      // Specific extension types
      'scaffolding for kitchen extension',
      'kitchen extension scaffolding',
      'scaffolding for garage conversion',
      // NOTE: 'scaffolding for outbuilding' removed — outbuildings are agricultural
      // structures, not extensions. Moved to barn-agricultural intent.
    ],
    primaryServices: [
      { label: 'Extension Scaffolding', url: '/extension-scaffolding' },
    ],
    relatedServices: [
      { label: 'New Build / Developer Scaffolding', url: '/new-build-developer-scaffolding' },
      { label: 'Timber Frame Scaffolding', url: '/timber-frame-scaffolding' },
    ],
  },

  // ── LOFT CONVERSION ───────────────────────────────────────────────────────

  {
    id: 'loft-conversion',
    label: 'Loft conversion',
    projectType: 'loft-conversion',
    contextTags: ['domestic', 'builder', 'developer'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "loft" → "loft conversion"; "dormer" → "dormer loft conversion"
      'scaffolding for loft conversion',
      'loft conversion scaffolding',
      'scaffolding for my loft conversion',
      'scaffolding for a loft conversion',
      'scaffolding for loft conversion work',
      'scaffolding for dormer loft conversion',
      'dormer loft conversion scaffolding',
      'scaffolding for dormer',
      'dormer scaffolding',
      'scaffolding for loft conversion',
      // Hip to gable / mansard / velux (normaliser → "loft conversion")
      'scaffolding for loft conversion',
      // "I need" statements
      'i need scaffolding for my loft conversion',
      'need scaffolding for loft conversion',
      'need scaffolding for a loft conversion',
      'need scaffolding for dormer loft conversion',
      // Questions
      'do i need scaffolding for a loft conversion',
      'do i need scaffolding for my loft conversion',
      'how much is scaffolding for a loft conversion',
      'how much does scaffolding for a loft conversion cost',
      'can you provide scaffolding for a loft conversion',
      // Informal
      'getting a loft conversion need scaffolding',
      'having a loft conversion done need scaffolding',
      'loft conversion is being done need scaffolding',
      'builder needs scaffolding for loft conversion',
      'scaffolding for my new loft conversion',
      'loft conversion starting need scaffolding',
      // Dormer specific
      'getting a dormer need scaffolding',
      'having a dormer built need scaffolding',
      'dormer window scaffolding',
      'scaffolding for dormer window',
    ],
    primaryServices: [
      { label: 'Loft Conversion Scaffolding', url: '/loft-conversion-scaffolding' },
      { label: 'Scaffolding for Loft Conversions', url: '/scaffolding-for-loft-conversions' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Dormer Conversions', url: '/scaffolding-for-dormer-conversions' },
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  // ── NEW BUILD / DEVELOPMENT ───────────────────────────────────────────────

  {
    id: 'new-build',
    label: 'New build / development',
    projectType: 'new-build',
    contextTags: ['developer', 'main-contractor', 'builder'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "new build/newbuild/new-build" → "new build";
      // "development/housing development" → "new build development";
      // "plot/self build/self-build" → "new build".
      // Phrases written in normalised form.

      // Direct scaffolding requests
      'scaffolding for new build',
      'new build scaffolding',
      'scaffolding for a new build',
      'scaffolding for new build house',
      'new build house scaffolding',
      'scaffolding for new build development',
      'new build development scaffolding',
      'scaffolding for new build development housing',
      'new build development housing scaffolding',
      'scaffolding for new build plot',
      'new build plot scaffolding',

      // Self-build (normalised)
      'scaffolding for new build self',
      'new build self scaffolding',
      'scaffolding for self new build',
      'self new build scaffolding',

      // Developer / main contractor context
      'scaffolding for new build developer',
      'new build developer scaffolding',
      'scaffolding for new build main contractor',
      'new build main contractor scaffolding',
      'scaffolding for new build builder',
      'new build builder scaffolding',
      'scaffolding for new build site',
      'new build site scaffolding',
      'scaffolding for new build construction',
      'new build construction scaffolding',

      // Multiple plots / development
      'scaffolding for new build development plots',
      'scaffolding for new build development site',
      'scaffolding for new build development houses',
      'scaffolding for new build development homes',

      // "I need" statements
      'i need scaffolding for a new build',
      'need scaffolding for new build',
      'need scaffolding for a new build',
      'need scaffolding for new build development',
      'need scaffolding for new build site',
      'need scaffolding for new build house',

      // Questions
      'do you do scaffolding for new builds',
      'can you provide scaffolding for new build',
      'can you erect scaffolding for new build',
      'how much is scaffolding for a new build',
      'how much does scaffolding for a new build cost',
      'do you cover new build development',
      'do you work on new build sites',

      // Informal / voice-style
      'building a new build need scaffolding',
      'building new build houses need scaffolding',
      'we are building new build homes need scaffolding',
      'new build going up need scaffolding',
      'new build under construction need scaffolding',
      'new build starting need scaffolding',
    ],
    primaryServices: [
      { label: 'New Build & Developer Scaffolding', url: '/new-build-developer-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for New Builds', url: '/scaffolding-for-new-builds' },
      { label: 'Scaffolding for Developers', url: '/scaffolding-for-developers' },
      { label: 'Timber Frame Scaffolding', url: '/timber-frame-scaffolding' },
      { label: 'Scaffolding Design & Compliance', url: '/scaffolding-design-compliance' },
    ],
  },

  // ── SOLAR PANELS ──────────────────────────────────────────────────────────

  {
    id: 'solar-panels',
    label: 'Solar panel installation',
    projectType: 'solar-energy',
    contextTags: ['domestic', 'commercial', 'solar-installer'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "solar/pv/photovoltaic/solar pv/solar panel" → "solar panels".
      // Phrases written in normalised form.

      // Direct scaffolding requests
      'scaffolding for solar panels',
      'solar panels scaffolding',
      'scaffolding for solar panels installation',
      'solar panels installation scaffolding',
      'scaffolding for solar panels fitting',
      'solar panels fitting scaffolding',
      'scaffolding for solar panels work',
      'scaffolding for solar panels on my roof',
      'scaffolding for solar panels on the roof',
      'scaffolding for solar panels roof',

      // Solar installer context
      'scaffolding for solar panels installer',
      'solar panels installer needs scaffolding',
      'my solar panels installer needs scaffolding',
      'scaffolding for a solar panels installer',
      'scaffolding so solar panels installer can work',

      // "I need" statements
      'i need scaffolding for solar panels',
      'need scaffolding for solar panels',
      'need scaffolding for solar panels installation',
      'need scaffolding for solar panels fitting',
      'need scaffolding to install solar panels',
      'need scaffolding to fit solar panels',
      'need scaffolding for solar panels on my roof',

      // Questions
      'do i need scaffolding for solar panels',
      'do i need scaffolding to install solar panels',
      'do i need scaffolding to fit solar panels',
      'how much is scaffolding for solar panels',
      'how much does scaffolding for solar panels cost',
      'how much for scaffolding for solar panels',
      'can you put scaffolding up for solar panels',
      'can you provide scaffolding for solar panels',
      'can you erect scaffolding for solar panels',

      // Informal / voice-style
      'getting solar panels installed need scaffolding',
      'having solar panels fitted need scaffolding',
      'solar panels are being installed need scaffolding',
      'solar panels going on my roof need scaffolding',
      'getting solar panels done need scaffolding',
      'solar panels installer coming need scaffolding',
      'having solar panels put on need scaffolding',

      // Battery / inverter access (often same scaffold)
      'scaffolding for solar panels and battery',
      'scaffolding for solar panels system',
    ],
    primaryServices: [
      { label: 'Solar Panel Scaffolding', url: '/solar-panel-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Solar Installers', url: '/scaffolding-for-solar-installers' },
      { label: 'Heat Pump Scaffolding', url: '/heat-pump-scaffolding' },
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  // ── HEAT PUMP ─────────────────────────────────────────────────────────────

  {
    id: 'heat-pump',
    label: 'Heat pump / air source installation',
    projectType: 'solar-energy',
    contextTags: ['domestic', 'commercial'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "heat pump" → "heat pump"  (stays as-is)
      // "air source" → "heat pump"
      // "ground source" → "heat pump"
      // "ashp" → "heat pump"
      // "gshp" → "heat pump"
      // "heat pump" alone → "heat pump"  (no further expansion)
      //
      // Intent boundary:
      //   • Every phrase must contain "heat pump" (normalised) as the
      //     discriminating token. Do NOT use bare "heating" or "boiler" —
      //     those are general heating, not heat pump scaffolding.
      //   • "solar" expands to "solar panels" — do not mix solar and
      //     heat pump phrases; they are separate intents.
      //   • "hvac" expands to "hvac plant access" — keep distinct.

      // Direct scaffolding requests
      'scaffolding for heat pump',
      'heat pump scaffolding',
      'scaffolding for heat pump installation',
      'heat pump installation scaffolding',
      'scaffolding for heat pump unit',
      'heat pump unit scaffolding',
      'scaffolding to install heat pump',
      'scaffolding for heat pump access',
      'heat pump access scaffolding',

      // Air source / ground source (normalised to "heat pump")
      'scaffolding for heat pump air source',
      'heat pump air source scaffolding',
      'scaffolding for heat pump ground source',
      'heat pump ground source scaffolding',

      // "I need" / question forms
      'i need scaffolding for heat pump',
      'need scaffolding for heat pump installation',
      'do i need scaffolding for heat pump',
      'do i need scaffolding for heat pump installation',
      'how much is scaffolding for heat pump',
      'how much does scaffolding for heat pump installation cost',
      'can you provide scaffolding for heat pump installation',

      // Informal / voice-style
      'getting heat pump installed need scaffolding',
      'having heat pump fitted need scaffolding',
      'heat pump being installed need scaffolding',
      'heat pump company coming need scaffolding',
      'heat pump installer needs scaffolding',
      'heat pump engineer needs scaffolding',
      'heat pump fitter needs scaffolding',
      'getting heat pump done need scaffolding',
      'having heat pump put in need scaffolding',

      // Roof-mounted / high-level access context
      'scaffolding for heat pump on roof',
      'heat pump on roof scaffolding',
      'scaffolding for heat pump on wall',
      'heat pump on wall scaffolding',
      'scaffolding for heat pump high up',
      'scaffolding to reach heat pump',
      'access scaffolding for heat pump',

      // Spelling / voice-transcription variants
      'scaffolding for heat pumb',
      'scaffolding for heat pomp',
      'heat pumb scaffolding',
      'heat pomp scaffolding',
      'scaffolding for ashp',
      'scaffolding for gshp',
      'ashp scaffolding',
      'gshp scaffolding',
    ],
    primaryServices: [
      { label: 'Heat Pump Scaffolding', url: '/heat-pump-scaffolding' },
    ],
    relatedServices: [
      { label: 'Solar Panel Scaffolding', url: '/solar-panel-scaffolding' },
    ],
  },

  // ── CLADDING / FACADE ─────────────────────────────────────────────────────

  {
    id: 'cladding-facade',
    label: 'Cladding / facade work',
    projectType: 'cladding-facade',
    contextTags: ['commercial', 'developer', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "cladding" → "cladding facade"
      // "facade" / "façade" → "cladding facade"
      // "facing" → "cladding facade"  (watch: "brick facing" also expands)
      // "panelling" / "paneling" → "cladding facade"
      //
      // Intent boundary:
      //   • Every phrase must contain "cladding facade" (normalised) as the
      //     discriminating token.
      //   • Do NOT use bare "rendering" or "painting" — those are separate intents.
      //   • "external wall insulation" is cavity-wall-insulation territory.
      //   • "recladding" contains "cladding" → expands to "cladding facade" ✓
      //   • "overcladding" contains "cladding" → expands ✓

      // Direct scaffolding requests
      'scaffolding for cladding facade',
      'cladding facade scaffolding',
      'scaffolding for cladding facade work',
      'cladding facade work scaffolding',
      'scaffolding for cladding facade installation',
      'cladding facade installation scaffolding',
      'scaffolding for cladding facade system',
      'cladding facade system scaffolding',
      'scaffolding for cladding facade replacement',
      'cladding facade replacement scaffolding',
      'scaffolding for cladding facade removal',
      'cladding facade removal scaffolding',
      'scaffolding for cladding facade repair',
      'cladding facade repair scaffolding',

      // Recladding / overcladding
      // NOTE: "recladding" does NOT expand via normaliser (\bcladding\b word boundary
      // does not match inside "recladding"). Add direct phrases for both the
      // un-expanded form and the normalised form (for "re-cladding" / "re cladding"
      // which DO expand because "cladding" is at a word boundary after the hyphen/space).
      'scaffolding for recladding facade',
      'recladding facade scaffolding',
      'scaffolding for recladding',
      'recladding scaffolding',
      'scaffolding for overcladding facade',
      'overcladding facade scaffolding',
      'scaffolding for overcladding',
      'overcladding scaffolding',
      'scaffolding for re cladding facade',
      're cladding facade scaffolding',

      // Panelling (normalised)
      'scaffolding for cladding facade panelling',
      'cladding facade panelling scaffolding',

      // "I need" / question forms
      'i need scaffolding for cladding facade',
      'need scaffolding for cladding facade',
      'need scaffolding for cladding facade installation',
      'do i need scaffolding for cladding facade',
      'how much is scaffolding for cladding facade',
      'how much does scaffolding for cladding facade cost',
      'can you do scaffolding for cladding facade',

      // Informal / voice-style
      'getting cladding facade done need scaffolding',
      'having cladding facade fitted need scaffolding',
      'cladding facade being installed need scaffolding',
      'cladding facade contractor needs scaffolding',
      'cladding facade company needs scaffolding',
      'getting cladding facade replaced need scaffolding',
      'having cladding facade removed need scaffolding',

      // Spelling / voice-transcription variants
      'scaffolding for cladding facade pannelling',
      'scaffolding for cladding fasade',
      'cladding fasade scaffolding',
      'scaffolding for cladding fazade',
    ],
    primaryServices: [
      { label: 'Cladding & Facade Scaffolding', url: '/cladding-facade-scaffolding' },
    ],
    relatedServices: [
      { label: 'Rendering Scaffolding', url: '/rendering-scaffolding' },
      { label: 'Refurbishment Scaffolding', url: '/refurbishment-scaffolding' },
    ],
  },

  // ── REFURBISHMENT ─────────────────────────────────────────────────────────

  {
    id: 'refurbishment',
    label: 'Refurbishment / renovation',
    projectType: 'refurbishment',
    contextTags: ['domestic', 'commercial', 'landlord', 'developer'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "refurbishment" → "refurbishment"  (no expansion — stays as-is)
      // "refurb" → "refurb"  (no expansion)
      // "renovation" → "renovation"  (no expansion)
      // "commercial refurbishment" → "commercial refurbishment"  ✓
      // "flat refurbishment" → "flat refurbishment"  (flat stays as flat)
      // "block of flats refurbishment" → "flat refurbishment"
      //
      // Intent boundary rules:
      //   • Do NOT include phrases that contain roofing, chimney, repointing,
      //     rendering, extension, loft, painting, solar, windows, fascia/soffit/
      //     gutters, emergency, or any other word that expands to a specialist
      //     intent — those queries must route to the specialist intent.
      //   • "commercial refurbishment" is already in commercial-general phrases;
      //     refurbishment intent covers the same phrase — both can score, but
      //     commercial-general will win when "commercial" is the dominant signal.
      //     Refurbishment wins when "refurbishment/refurb/renovation" is the
      //     dominant signal without a specialist qualifier.
      //   • "renovation" is a genuine refurbishment signal — not to be confused
      //     with "heritage restoration" (which the normaliser expands "restoration" to).
      //     "renovation" stays un-expanded, so it is safe to use here.

      // Direct scaffolding requests — "refurbishment" (un-expanded)
      'scaffolding for refurbishment',
      'refurbishment scaffolding',
      'scaffolding for a refurbishment',
      'scaffolding for property refurbishment',
      'property refurbishment scaffolding',
      'scaffolding for house refurbishment',
      'house refurbishment scaffolding',
      'scaffolding for full refurbishment',
      'full refurbishment scaffolding',
      'scaffolding for building refurbishment',
      'building refurbishment scaffolding',
      'scaffolding for external refurbishment',
      'external refurbishment scaffolding',
      'scaffolding for whole house refurbishment',
      'whole house refurbishment scaffolding',

      // "refurb" shorthand (un-expanded)
      'scaffolding for refurb',
      'refurb scaffolding',
      'scaffolding for a refurb',
      'scaffolding for property refurb',
      'property refurb scaffolding',
      'scaffolding for house refurb',
      'house refurb scaffolding',
      'scaffolding for full refurb',
      'full refurb scaffolding',
      'scaffolding for building refurb',
      'building refurb scaffolding',
      'need scaffolding for refurb',
      'need scaffolding for a refurb',

      // "renovation" (un-expanded — safe, does not collide with "restoration")
      'scaffolding for renovation',
      'renovation scaffolding',
      'scaffolding for a renovation',
      'scaffolding for property renovation',
      'property renovation scaffolding',
      'scaffolding for house renovation',
      'house renovation scaffolding',
      'scaffolding for full renovation',
      'full renovation scaffolding',
      'scaffolding for building renovation',
      'building renovation scaffolding',
      'scaffolding for external renovation',
      'external renovation scaffolding',
      'scaffolding for whole house renovation',
      'whole house renovation scaffolding',
      'need scaffolding for renovation',
      'need scaffolding for a renovation',

      // Landlord / HMO / buy-to-let context
      'scaffolding for landlord refurbishment',
      'landlord refurbishment scaffolding',
      'scaffolding for landlord refurb',
      'landlord refurb scaffolding',
      'scaffolding for buy to let refurbishment',
      'buy to let refurbishment scaffolding',
      'scaffolding for hmo refurbishment',
      'hmo refurbishment scaffolding',
      'scaffolding for rental property refurbishment',
      'rental property refurbishment scaffolding',

      // Flat / block context (normaliser: "block of flats" → "flat")
      'scaffolding for flat refurbishment',
      'flat refurbishment scaffolding',
      'scaffolding for flat renovation',
      'flat renovation scaffolding',
      'scaffolding for flat refurb',
      'flat refurb scaffolding',
      'scaffolding for block refurbishment',
      'block refurbishment scaffolding',
      'scaffolding for block renovation',
      'block renovation scaffolding',

      // "I need" statements
      'i need scaffolding for refurbishment',
      'i need scaffolding for a refurb',
      'i need scaffolding for renovation',
      'need scaffolding for refurbishment work',
      'need scaffolding for renovation work',
      'need scaffolding for refurb work',
      'need scaffolding for property refurbishment',
      'need scaffolding for house refurbishment',
      'need scaffolding for building refurbishment',

      // Questions
      'do you do scaffolding for refurbishment',
      'can you provide scaffolding for refurbishment',
      'can you erect scaffolding for a refurb',
      'how much is scaffolding for refurbishment',
      'how much does scaffolding for a refurb cost',
      'how much for scaffolding for renovation',
      'do you cover refurbishment work',
      'do you work on refurbishment projects',

      // Informal / voice-style
      'doing up my house need scaffolding',
      'doing up a property need scaffolding',
      'doing up a flat need scaffolding',
      'doing up a building need scaffolding',
      'doing up a block need scaffolding',
      'doing the house up need scaffolding',
      'doing the property up need scaffolding',
      'house is being done up need scaffolding',
      'property is being done up need scaffolding',
      'getting the house done up need scaffolding',
      'having the house refurbished need scaffolding',
      'having the property refurbished need scaffolding',
      'house is being refurbished need scaffolding',
      'property is being refurbished need scaffolding',
      'house is being renovated need scaffolding',
      'property is being renovated need scaffolding',
      'getting the house renovated need scaffolding',
      'having the house renovated need scaffolding',

      // Spelling / voice-transcription variants
      'scaffolding for refurbishement',
      'scaffolding for refurbishmant',
      'scaffolding for refurbushment',
      'scaffolding for renovashun',
      'scaffolding for renervation',
    ],
    primaryServices: [
      { label: 'Refurbishment Scaffolding', url: '/refurbishment-scaffolding' },
    ],
    relatedServices: [
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
      { label: 'Domestic Scaffolding', url: '/domestic-scaffolding' },
    ],
  },

  // ── PAINTING / DECORATING ─────────────────────────────────────────────────

  {
    id: 'painting-decorating',
    label: 'External painting / decorating',
    projectType: 'access-maintenance',
    contextTags: ['domestic', 'commercial', 'painter-decorator'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "painting/decorating/external paint/masonry paint/spraying" → "painting decorating"
      'scaffolding for painting decorating',
      'painting decorating scaffolding',
      'scaffolding for external painting decorating',
      'scaffolding for painting the house',
      'scaffolding for painting outside',
      'scaffolding for exterior painting decorating',
      'scaffolding for painting decorating outside',
      'scaffolding for painting decorating work',
      'scaffolding for painting decorating all round',
      'scaffolding for painting decorating front of house',
      // Painter / decorator context
      'scaffolding for painter decorator',
      'painter decorator needs scaffolding',
      'my painter decorator needs scaffolding',
      'scaffolding for a painter decorator',
      // "I need" statements
      'i need scaffolding for painting decorating',
      'need scaffolding for painting decorating',
      'need scaffolding to paint my house',
      'need scaffolding for exterior painting decorating',
      // Questions
      'do i need scaffolding for painting decorating',
      'do i need scaffolding to paint my house',
      'how much is scaffolding for painting decorating',
      'how much does scaffolding for painting decorating cost',
      'can you provide scaffolding for painting decorating',
      // Informal
      'getting my house painted need scaffolding',
      'having my house painted need scaffolding',
      'house is being painted need scaffolding',
      'painting the outside of the house need scaffolding',
      'painting all round the house need scaffolding',
      'painting the front of the house need scaffolding',
      'painting the rear of the house need scaffolding',
      // Masonry paint / spray
      'scaffolding for painting decorating masonry',
      'scaffolding for painting decorating spray',
    ],
    primaryServices: [
      { label: 'High-Level Painting & Decorating Scaffolding', url: '/high-level-painting-decorating-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Painters & Decorators', url: '/scaffolding-for-painters-decorators' },
      { label: 'Domestic Scaffolding', url: '/domestic-scaffolding' },
    ],
  },

  // ── WINDOWS / GLAZING ─────────────────────────────────────────────────────

  {
    id: 'windows-glazing',
    label: 'Window installation / glazing',
    projectType: 'window-door',
    contextTags: ['domestic', 'commercial', 'window-fitter'],
    requiresClarification: false,
    phrases: [
      // Normaliser coverage notes:
      // "windows" (plural) → "window installation" ✓
      // "window replacement" → "window installation" ✓
      // "double glazing" → "window installation" ✓
      // "upvc" → "window installation" ✓
      // "glazier" → "window installation" ✓
      // "glazing" → "window installation" ✓
      // "sash windows" → "window installation" ✓
      // "bay window" → "window installation" ✓
      // GAP: "window" (singular) → stays as "window" (not expanded)
      // Strategy: add phrases for both "window installation" (normalised) AND "window" (singular).

      // Direct scaffolding requests — normalised form
      'scaffolding for window installation',
      'window installation scaffolding',
      'scaffolding for window installation replacement',
      'window installation replacement scaffolding',
      'scaffolding for window installation fitting',
      'scaffolding for window installation work',
      'scaffolding for window installation glazing',
      'scaffolding to replace window installation',
      'scaffolding to fit window installation',

      // Singular "window" (un-expanded)
      'scaffolding for window',
      'scaffolding for my window',
      'scaffolding for a window',
      'scaffolding to replace window',
      'scaffolding to fit window',
      'need scaffolding for window',
      'need scaffolding to replace window',
      'need scaffolding for window replacement',
      'need scaffolding for window fitting',
      'do i need scaffolding for window',
      'do i need scaffolding to replace window',
      'how much is scaffolding for window',

      // Window fitter context
      'scaffolding for window installation fitter',
      'window installation fitter needs scaffolding',
      'my window installation fitter needs scaffolding',
      'scaffolding for a window installation fitter',
      'scaffolding so window installation fitter can work',
      // Un-expanded fitter
      'window fitter needs scaffolding',
      'my window fitter needs scaffolding',
      'scaffolding for window fitter',
      'scaffolding for a window fitter',

      // "I need" statements
      'i need scaffolding for window installation',
      'need scaffolding for window installation',
      'need scaffolding for window installation replacement',
      'need scaffolding for window installation fitting',
      'need scaffolding for window installation work',

      // Questions
      'do i need scaffolding for window installation',
      'do i need scaffolding to replace window installation',
      'do i need scaffolding for window installation replacement',
      'how much is scaffolding for window installation',
      'how much does scaffolding for window installation cost',
      'can you put scaffolding up for window installation',
      'can you provide scaffolding for window installation',

      // Informal / voice-style
      'getting my window installation replaced need scaffolding',
      'having my window installation replaced need scaffolding',
      'window installation are being replaced need scaffolding',
      'window installation need replacing need scaffolding',
      'getting new window installation need scaffolding',
      'having new window installation fitted need scaffolding',
      'window installation fitter coming need scaffolding',
      'getting window installation done need scaffolding',
      // Un-expanded informal
      'getting my windows replaced need scaffolding',
      'having my windows replaced need scaffolding',
      'windows being replaced need scaffolding',
      'new windows being fitted need scaffolding',

      // Upper floors / high-level
      'scaffolding for upstairs window installation',
      'scaffolding for first floor window installation',
      'scaffolding for second floor window installation',
      'scaffolding for high level window installation',
      'scaffolding for window installation on upper floors',
      // Un-expanded upper floor
      'scaffolding for upstairs windows',
      'scaffolding for first floor windows',
      'scaffolding for second floor windows',

      // Bay window (normalised)
      'scaffolding for window installation bay',
      'window installation bay scaffolding',
    ],
    primaryServices: [
      { label: 'Window Installation & Glazing Scaffolding', url: '/window-installation-glazing-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Window Fitters', url: '/scaffolding-for-window-fitters' },
      { label: 'Fascia, Soffit & Gutter Scaffolding', url: '/fascia-soffit-gutter-scaffolding' },
    ],
  },

  // ── FASCIA / SOFFIT / GUTTERS ─────────────────────────────────────────────

  {
    id: 'fascia-soffit-gutters',
    label: 'Fascia, soffit & gutter work',
    projectType: 'access-maintenance',
    contextTags: ['domestic', 'roofer'],
    requiresClarification: false,
    phrases: [
      // Normaliser coverage notes:
      // "gutters" → "fascia soffit gutters" ✓
      // "guttering" → "fascia soffit fascia soffit gutters" (cascades) ✓ (contains "fascia soffit gutters")
      // "gutter" → "fascia soffit fascia soffit gutters" ✓
      // "fascia" → cascades to long string containing "fascia soffit gutters" ✓
      // "soffit" → cascades to string containing "fascia soffit gutters" ✓
      // "rainwater" → "fascia soffit gutters" ✓
      // "downpipe" → "fascia soffit gutters" ✓
      // GAPS: "soffits" (plural) → stays as "soffits" (not expanded)
      //        "fascias" (plural) → stays as "fascias" (not expanded)
      //        "downpipes" (plural) → stays as "downpipes" (not expanded)
      // Strategy: add phrases for both normalised form AND un-expanded plurals.

      // Direct scaffolding requests — normalised form
      'scaffolding for fascia soffit gutters',
      'fascia soffit gutters scaffolding',
      'scaffolding for fascia soffit gutters work',
      'scaffolding for fascia soffit gutters replacement',
      'scaffolding for fascia soffit gutters repair',
      'fascia soffit gutters replacement scaffolding',
      'fascia soffit gutters repair scaffolding',
      'scaffolding to replace fascia soffit gutters',
      'scaffolding to repair fascia soffit gutters',
      'scaffolding to fix fascia soffit gutters',
      'scaffolding to clean fascia soffit gutters',

      // Un-expanded plural forms customers actually say
      'scaffolding for soffits',
      'soffits scaffolding',
      'scaffolding to replace soffits',
      'scaffolding for my soffits',
      'need scaffolding for soffits',
      'need scaffolding to replace soffits',
      'scaffolding for fascias',
      'fascias scaffolding',
      'scaffolding to replace fascias',
      'scaffolding for my fascias',
      'need scaffolding for fascias',
      'scaffolding for downpipes',
      'downpipes scaffolding',
      'scaffolding to replace downpipes',
      'scaffolding for my downpipes',
      'need scaffolding for downpipes',

      // "I need" statements
      'i need scaffolding for fascia soffit gutters',
      'need scaffolding for fascia soffit gutters',
      'need scaffolding for fascia soffit gutters work',
      'need scaffolding for fascia soffit gutters replacement',
      'need scaffolding to replace fascia soffit gutters',
      'need scaffolding to repair fascia soffit gutters',

      // Questions
      'do i need scaffolding for fascia soffit gutters',
      'do i need scaffolding to replace fascia soffit gutters',
      'do i need scaffolding to repair fascia soffit gutters',
      'how much is scaffolding for fascia soffit gutters',
      'how much does scaffolding for fascia soffit gutters cost',
      'can you put scaffolding up for fascia soffit gutters',
      'can you provide scaffolding for fascia soffit gutters',
      'do i need scaffolding for soffits',
      'how much is scaffolding for soffits',
      'do i need scaffolding for fascias',

      // Informal / voice-style
      'getting my fascia soffit gutters replaced need scaffolding',
      'having my fascia soffit gutters replaced need scaffolding',
      'fascia soffit gutters are being replaced need scaffolding',
      'fascia soffit gutters need replacing need scaffolding',
      'fascia soffit gutters are leaking need scaffolding',
      'fascia soffit gutters are blocked need scaffolding',
      'fascia soffit gutters are broken need scaffolding',
      'fascia soffit gutters are falling off need scaffolding',
      'getting the fascia soffit gutters done need scaffolding',
      'having the fascia soffit gutters done need scaffolding',
      'roofer needs scaffolding for fascia soffit gutters',
      'my roofer needs scaffolding for fascia soffit gutters',
      'scaffolding so roofer can do fascia soffit gutters',
      // Un-expanded plural informal
      'my soffits need replacing need scaffolding',
      'soffits are falling off need scaffolding',
      'getting my soffits replaced need scaffolding',
      'my fascias need replacing need scaffolding',
      'getting my fascias done need scaffolding',

      // All-round / front / rear
      'scaffolding all round for fascia soffit gutters',
      'scaffolding for fascia soffit gutters all round the house',
      'scaffolding for fascia soffit gutters on the front',
      'scaffolding for fascia soffit gutters on the back',
      'scaffolding for fascia soffit gutters on the rear',
    ],
    primaryServices: [
      { label: 'Fascia, Soffit & Gutter Scaffolding', url: '/fascia-soffit-gutter-scaffolding' },
    ],
    relatedServices: [
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
      { label: 'Domestic Scaffolding', url: '/domestic-scaffolding' },
    ],
  },

  // ── EMERGENCY ─────────────────────────────────────────────────────────────

  {
    id: 'emergency',
    label: 'Emergency scaffolding',
    projectType: 'emergency',
    contextTags: ['emergency', 'insurance', 'domestic', 'commercial'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation:
      // "urgent/asap/as soon as possible/same day/immediately/crisis" → "emergency"
      // "collapsed/collapse/unsafe/dangerous/fallen" → "emergency"
      // "storm damage/wind damage" → "emergency roof repair"
      // Phrases written in normalised form.

      // Direct emergency scaffolding requests
      'emergency scaffolding',
      'scaffolding emergency',
      'emergency scaffolding needed',
      'need emergency scaffolding',
      'i need emergency scaffolding',
      'emergency scaffolding required',

      // Urgency signals (normalised)
      'scaffolding emergency needed',
      'scaffolding emergency required',
      'emergency scaffolding today',
      'emergency scaffolding now',
      'scaffolding emergency today',
      'scaffolding emergency now',
      'emergency scaffolding as soon as possible',
      'scaffolding emergency as soon as possible',
      'emergency scaffolding same day',
      'scaffolding emergency same day',

      // Structural emergency (normalised)
      'scaffolding emergency collapsed',
      'scaffolding emergency collapse',
      'scaffolding emergency unsafe',
      'scaffolding emergency dangerous',
      'scaffolding emergency fallen',
      'emergency scaffolding collapsed',
      'emergency scaffolding unsafe',
      'emergency scaffolding dangerous',
      'emergency scaffolding fallen',

      // Insurance / out-of-hours context
      'emergency scaffolding insurance',
      'scaffolding emergency insurance',
      'emergency scaffolding for insurance',
      'scaffolding emergency for insurance work',
      'emergency scaffolding out of hours',
      'scaffolding emergency out of hours',
      'emergency scaffolding weekend',
      'scaffolding emergency weekend',
      'emergency scaffolding overnight',

      // "I need" statements
      'need scaffolding emergency',
      'need emergency scaffolding urgently',
      'need scaffolding emergency today',
      'need scaffolding emergency now',
      'need scaffolding emergency as soon as possible',
      'need scaffolding emergency same day',

      // Questions
      'do you do emergency scaffolding',
      'can you provide emergency scaffolding',
      'can you erect emergency scaffolding today',
      'how quickly can you put up emergency scaffolding',
      'how fast can you erect emergency scaffolding',
      'do you offer emergency scaffolding',
      'do you cover emergency scaffolding',

      // Informal / voice-style
      'my roof has come off need emergency scaffolding',
      'roof blown off need emergency scaffolding',
      'wall has collapsed need emergency scaffolding',
      'building is unsafe need emergency scaffolding',
      'structure is dangerous need emergency scaffolding',
      'emergency scaffolding after storm',
      'scaffolding needed urgently',
      'scaffolding needed emergency',
      'scaffolding needed same day',
      'scaffolding needed today emergency',
    ],
    primaryServices: [
      { label: 'Emergency Scaffolding', url: '/emergency-scaffolding' },
    ],
    relatedServices: [
      { label: 'Temporary Roof Systems', url: '/temporary-roof-systems' },
      { label: 'Scaffolding for Insurance Work', url: '/scaffolding-for-insurance-work' },
    ],
  },

  // ── EDGE PROTECTION ───────────────────────────────────────────────────────

  {
    id: 'edge-protection',
    label: 'Edge protection',
    projectType: 'access-maintenance',
    contextTags: ['commercial', 'developer', 'main-contractor', 'roofer'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "edge protection" → "edge protection"  (stays as-is)
      // "parapet" → "edge protection"
      // "guard rail" / "guardrail" → "edge protection"
      // "fall protection" → "edge protection"
      // "fall arrest" → "edge protection"
      //
      // Intent boundary:
      //   • Every phrase must contain "edge protection" (normalised) as the
      //     discriminating token.
      //   • "pedestrian protection" is a separate intent — do NOT use
      //     "pedestrian" here.
      //   • "roof" alone does not distinguish edge protection from roofing
      //     access — only use "roof" when paired with "edge protection".
      //   • "handrail" is not in the normaliser — add as a direct phrase.

      // Direct requests
      'edge protection',
      'edge protection scaffolding',
      'scaffolding for edge protection',
      'edge protection system',
      'edge protection system scaffolding',
      'scaffolding edge protection',
      'temporary edge protection',
      'temporary edge protection scaffolding',
      'edge protection for roof',
      'edge protection for flat roof',
      'edge protection for pitched roof',
      'roof edge protection',
      'roof edge protection scaffolding',
      'scaffolding for roof edge protection',

      // Parapet / guardrail (normalised)
      'edge protection parapet',
      'edge protection parapet wall',
      'edge protection guard rail',
      'edge protection guardrail',
      'scaffolding for edge protection guard rail',
      'scaffolding for edge protection parapet',

      // Fall protection / fall arrest (normalised)
      'edge protection fall protection',
      'edge protection fall arrest',
      'scaffolding for edge protection fall protection',
      'scaffolding for edge protection fall arrest',
      'fall protection edge protection scaffolding',

      // Handrail (un-expanded — normaliser does not expand "handrail")
      'handrail edge protection',
      'handrail edge protection scaffolding',
      'scaffolding for handrail edge protection',
      'temporary handrail edge protection',

      // "I need" / question forms
      'i need edge protection',
      'need edge protection scaffolding',
      'do i need edge protection',
      'do i need edge protection for my roof',
      'how much does edge protection cost',
      'how much is edge protection scaffolding',
      'can you supply edge protection',
      'can you install edge protection',

      // Informal / voice-style
      'need edge protection on the roof',
      'need edge protection around the roof',
      'edge protection around the perimeter',
      'edge protection around the building',
      'edge protection for the works',
      'edge protection while works are carried out',
      'edge protection for roofers',
      'edge protection for roofing work',
      'edge protection for flat roof work',
      'edge protection for maintenance',

      // Spelling / voice-transcription variants
      'edge protecton scaffolding',
      'edge protecshun scaffolding',
      'edj protection scaffolding',
    ],
    primaryServices: [
      { label: 'Edge Protection', url: '/edge-protection' },
    ],
    relatedServices: [
      { label: 'Scaffolding Design & Compliance', url: '/scaffolding-design-compliance' },
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  // ── HERITAGE / LISTED BUILDINGS ───────────────────────────────────────────

  {
    id: 'heritage-listed',
    label: 'Heritage / listed building work',
    projectType: 'heritage-listed',
    contextTags: ['heritage', 'listed-building', 'commercial'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation:
      // "listed building/listed property" → "listed building heritage"
      // "grade i/grade ii/grade 1/grade 2" → "listed building heritage"
      // "conservation area" → "listed building heritage"
      // "heritage/restoration/historic" → "heritage restoration"
      // "victorian/edwardian/georgian" → "heritage restoration"
      // "church/chapel" → "church heritage"
      // "period property/period home" → "period property heritage"
      // "barn conversion" → "barn conversion"
      // "oast house/oast/barn" → "barn oast agricultural"
      // Phrases written in normalised form.

      // Listed building — direct
      'scaffolding for listed building heritage',
      'listed building heritage scaffolding',
      'scaffolding for a listed building heritage',
      'scaffolding for listed building heritage property',
      'listed building heritage property scaffolding',
      'scaffolding for listed building heritage work',
      'scaffolding for listed building heritage restoration',

      // Grade I / Grade II (normalised)
      'scaffolding for listed building heritage grade',
      'listed building heritage grade scaffolding',
      'scaffolding for listed building heritage grade i',
      'scaffolding for listed building heritage grade ii',

      // Conservation area (normalised)
      'scaffolding for listed building heritage area',
      'listed building heritage area scaffolding',
      'scaffolding in listed building heritage area',
      'scaffolding for work in listed building heritage area',

      // Heritage restoration (normalised)
      'scaffolding for heritage restoration',
      'heritage restoration scaffolding',
      'scaffolding for heritage restoration building',
      'heritage restoration building scaffolding',
      'scaffolding for heritage restoration work',
      'scaffolding for heritage restoration project',

      // Historic / period (normalised)
      'scaffolding for heritage restoration historic',
      'heritage restoration historic scaffolding',
      'scaffolding for heritage restoration period property',
      'heritage restoration period property scaffolding',
      'scaffolding for period property heritage',
      'period property heritage scaffolding',

      // Victorian / Edwardian / Georgian (normalised)
      'scaffolding for heritage restoration victorian',
      'heritage restoration victorian scaffolding',
      'scaffolding for heritage restoration edwardian',
      'heritage restoration edwardian scaffolding',
      'scaffolding for heritage restoration georgian',
      'heritage restoration georgian scaffolding',

      // Church / chapel (normalised)
      'scaffolding for church heritage',
      'church heritage scaffolding',
      'scaffolding for a church heritage',
      'church heritage building scaffolding',
      'scaffolding for church heritage restoration',
      'church heritage restoration scaffolding',

      // "I need" statements
      'i need scaffolding for listed building heritage',
      'need scaffolding for listed building heritage',
      'need scaffolding for heritage restoration',
      'need scaffolding for heritage restoration building',
      'need scaffolding for listed building heritage property',
      'need scaffolding for period property heritage',

      // Questions
      'do you do scaffolding for listed building heritage',
      'can you provide scaffolding for listed building heritage',
      'can you erect scaffolding on a listed building heritage',
      'how much is scaffolding for listed building heritage',
      'do you have experience with listed building heritage',
      'do you work on listed building heritage buildings',
      'do you work on heritage restoration buildings',

      // Informal / voice-style
      'my house is listed building heritage need scaffolding',
      'my property is listed building heritage need scaffolding',
      'it is a listed building heritage need scaffolding',
      'listed building heritage building needs scaffolding',
      'heritage restoration building needs scaffolding',
      'old heritage restoration building needs scaffolding',
      'heritage restoration church needs scaffolding',
      // "listed" alone (un-expanded — "listed building" phrase not present)
      'my house is listed need scaffolding',
      'my property is listed need scaffolding',
      'it is listed need scaffolding',
      'building is listed need scaffolding',
      'property is listed need scaffolding',
    ],
    primaryServices: [
      { label: 'Heritage Restoration Scaffolding', url: '/heritage-restoration-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Listed Buildings', url: '/scaffolding-for-listed-buildings' },
      { label: 'Church Scaffolding', url: '/church-scaffolding' },
      { label: 'Repointing Scaffolding', url: '/repointing-scaffolding' },
    ],
  },

  // ── DEMOLITION ────────────────────────────────────────────────────────────

  {
    id: 'demolition',
    label: 'Demolition',
    projectType: 'demolition',
    contextTags: ['commercial', 'developer', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "demolition" → "demolition"  (stays as-is)
      // "demolish" → "demolition"
      // "knock down" → "demolition"
      // "knocking down" → "demolition"
      // "strip out" → "demolition"
      //
      // Intent boundary:
      //   • Every phrase must contain "demolition" (normalised) as the
      //     discriminating token.
      //   • Do NOT use bare "refurbishment" or "renovation" — those route
      //     to the refurbishment intent unless demolition is the primary signal.
      //   • "strip out" normalises to "demolition" — safe to use in phrases.
      //   • "partial demolition" is a legitimate signal — include it.

      // Direct scaffolding requests
      'scaffolding for demolition',
      'demolition scaffolding',
      'scaffolding for demolition work',
      'demolition work scaffolding',
      'scaffolding for demolition project',
      'demolition project scaffolding',
      'scaffolding for partial demolition',
      'partial demolition scaffolding',
      'scaffolding for demolition of building',
      'demolition of building scaffolding',
      'scaffolding for demolition of wall',
      'demolition of wall scaffolding',
      'scaffolding for demolition of chimney',
      'demolition of chimney scaffolding',
      'scaffolding for demolition of extension',
      'demolition of extension scaffolding',

      // Strip out (normalised)
      'scaffolding for demolition strip out',
      'demolition strip out scaffolding',
      'scaffolding for demolition strip out work',

      // "demolishing" (un-expanded — normaliser matches \bdemolish\b not \bdemolishing\b)
      'scaffolding for demolishing',
      'scaffolding for demolishing a building',
      'scaffolding for demolishing a wall',
      'scaffolding for demolishing a chimney',
      'scaffolding for demolishing an extension',
      'scaffolding while demolishing',
      'demolishing a building need scaffolding',
      'demolishing a wall need scaffolding',
      'demolition knock down scaffolding',
      'scaffolding to demolition knock down building',
      'scaffolding while demolition knock down',

      // "I need" / question forms
      'i need scaffolding for demolition',
      'need scaffolding for demolition',
      'need scaffolding for demolition work',
      'do i need scaffolding for demolition',
      'how much is scaffolding for demolition',
      'how much does demolition scaffolding cost',
      'can you provide scaffolding for demolition',
      'do you do demolition scaffolding',

      // Informal / voice-style
      'knocking building down need scaffolding',
      'demolition demolition need scaffolding',
      'taking building down need scaffolding',
      'building being demolished need scaffolding',
      'demolition contractor needs scaffolding',
      'demolition company needs scaffolding',
      'demolition crew needs scaffolding',
      'having building demolished need scaffolding',
      'getting building demolished need scaffolding',
      'demolition of old building need scaffolding',
      'demolition of old extension need scaffolding',
      'demolition of outbuilding need scaffolding',

      // Spelling / voice-transcription variants
      'scaffolding for demolision',
      'demolision scaffolding',
      'scaffolding for demoliton',
      'demoliton scaffolding',
      'scaffolding for demolishon',
    ],
    primaryServices: [
      { label: 'Demolition Scaffolding', url: '/demolition-scaffolding' },
    ],
    relatedServices: [
      { label: 'Pedestrian Protection & Gantry', url: '/pedestrian-protection-gantry-scaffolding' },
      { label: 'Industrial Scaffolding', url: '/industrial-scaffolding' },
    ],
  },

  // ── INDUSTRIAL ────────────────────────────────────────────────────────────

  {
    id: 'industrial',
    label: 'Industrial / plant access',
    projectType: 'industrial',
    contextTags: ['industrial', 'facilities-manager', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "factory" → "industrial"
      // "warehouse" → "warehouse industrial"
      // "plant" → "industrial plant"
      // "power station" → "industrial power station"
      //
      // Intent boundary:
      //   • "warehouse" normalises to "warehouse industrial" — phrases using
      //     "warehouse industrial" will score against industrial intent.
      //     commercial-general deliberately avoids "warehouse" phrases.
      //     Industrial wins when the full context clearly identifies an
      //     industrial environment.
      //   • "commercial" alone routes to commercial-general — do NOT use
      //     bare "commercial" here.
      //   • "plant" → "industrial plant" — safe to use in phrases.
      //   • "hvac" → "hvac plant access" — keep distinct; do not use "hvac"
      //     in industrial phrases.

      // Direct scaffolding requests — "industrial" (factory normalised)
      'scaffolding for industrial',
      'industrial scaffolding',
      'scaffolding for industrial building',
      'industrial building scaffolding',
      'scaffolding for industrial unit',
      'industrial unit scaffolding',
      'scaffolding for industrial site',
      'industrial site scaffolding',
      'scaffolding for industrial premises',
      'industrial premises scaffolding',
      'scaffolding for industrial work',
      'industrial work scaffolding',
      'scaffolding for industrial project',
      'industrial project scaffolding',

      // Factory (normalises to "industrial")
      'scaffolding for industrial factory',
      'industrial factory scaffolding',
      'scaffolding for industrial unit factory',

      // Warehouse (normalises to "warehouse industrial")
      'scaffolding for warehouse industrial',
      'warehouse industrial scaffolding',
      'scaffolding for warehouse industrial building',
      'warehouse industrial building scaffolding',
      'scaffolding for warehouse industrial unit',
      'warehouse industrial unit scaffolding',
      'scaffolding for warehouse industrial site',
      'warehouse industrial site scaffolding',
      'scaffolding for warehouse industrial premises',
      'warehouse industrial premises scaffolding',

      // Plant / plant room (normalises to "industrial plant")
      'scaffolding for industrial plant',
      'industrial plant scaffolding',
      'scaffolding for industrial plant room',
      'industrial plant room scaffolding',
      'scaffolding for industrial plant access',
      'industrial plant access scaffolding',
      'scaffolding for industrial plant maintenance',
      'industrial plant maintenance scaffolding',

      // Power station (normalises to "industrial power station")
      'scaffolding for industrial power station',
      'industrial power station scaffolding',
      'scaffolding for industrial power station maintenance',

      // "I need" / question forms
      'i need scaffolding for industrial',
      'need scaffolding for industrial site',
      'need scaffolding for industrial building',
      'do i need scaffolding for industrial',
      'how much is scaffolding for industrial',
      'how much does industrial scaffolding cost',
      'can you provide scaffolding for industrial site',
      'do you do industrial scaffolding',

      // Informal / voice-style
      'scaffolding for the factory',
      'scaffolding for the warehouse',
      'scaffolding for the industrial unit',
      'scaffolding for the plant',
      'scaffolding at the industrial site',
      'scaffolding at the factory',
      'scaffolding at the warehouse',
      'industrial contractor needs scaffolding',
      'industrial site needs scaffolding',
      'factory needs scaffolding',
      'warehouse needs scaffolding',
      'plant needs scaffolding',
    ],
    primaryServices: [
      { label: 'Industrial Scaffolding', url: '/industrial-scaffolding' },
    ],
    relatedServices: [
      { label: 'HVAC & Plant Access Scaffolding', url: '/hvac-plant-access-scaffolding' },
      { label: 'Scaffolding for Warehouses', url: '/scaffolding-for-warehouses' },
      { label: 'Scaffolding for Power Stations', url: '/scaffolding-for-power-stations' },
    ],
  },

  // ── COMMERCIAL ────────────────────────────────────────────────────────────

  {
    id: 'commercial-general',
    label: 'Commercial scaffolding',
    projectType: 'commercial-development',
    contextTags: ['commercial', 'developer', 'main-contractor', 'facilities-manager'],
    requiresClarification: false,
    phrases: [
      // "commercial" stays as "commercial" after normalisation.
      // "office block" → "commercial office"; "hotel" → "hotel commercial";
      // "school" → "school commercial"; "hospital" → "hospital commercial";
      // "care home/nursing home" → "care home commercial";
      // "retail park/shopping centre" → "commercial retail";
      // "warehouse" → "warehouse industrial" (avoid — collision risk with industrial intent).
      // Phrases written in normalised form.

      // Direct scaffolding requests
      'scaffolding for commercial',
      'commercial scaffolding',
      'scaffolding for commercial property',
      'commercial property scaffolding',
      'scaffolding for commercial building',
      'commercial building scaffolding',
      'scaffolding for commercial premises',
      'commercial premises scaffolding',
      'scaffolding for commercial work',
      'scaffolding for commercial project',
      'commercial project scaffolding',

      // Office / office block (normalised)
      'scaffolding for commercial office',
      'commercial office scaffolding',
      'scaffolding for commercial office block',
      'commercial office block scaffolding',

      // Retail (normalised)
      'scaffolding for commercial retail',
      'commercial retail scaffolding',
      'scaffolding for commercial retail unit',
      'commercial retail unit scaffolding',
      'scaffolding for commercial shop',
      'commercial shop scaffolding',

      // Hotel (normalised)
      'scaffolding for hotel commercial',
      'hotel commercial scaffolding',
      'scaffolding for hotel commercial building',

      // School (normalised)
      'scaffolding for school commercial',
      'school commercial scaffolding',
      'scaffolding for school commercial building',

      // Hospital / care home (normalised)
      'scaffolding for hospital commercial',
      'hospital commercial scaffolding',
      'scaffolding for care home commercial',
      'care home commercial scaffolding',

      // Developer / main contractor context
      'scaffolding for commercial developer',
      'commercial developer scaffolding',
      'scaffolding for main contractor commercial',
      'main contractor commercial scaffolding',
      'scaffolding for commercial contractor',
      'commercial contractor scaffolding',

      // "I need" statements
      'i need scaffolding for commercial',
      'need scaffolding for commercial',
      'need scaffolding for commercial building',
      'need scaffolding for commercial property',
      'need scaffolding for commercial project',
      'need commercial scaffolding',

      // Questions
      'do you do commercial scaffolding',
      'can you provide commercial scaffolding',
      'can you erect scaffolding for commercial',
      'how much is commercial scaffolding',
      'how much does commercial scaffolding cost',
      'do you cover commercial work',
      'do you work on commercial buildings',

      // Informal / voice-style
      'we have a commercial building need scaffolding',
      'commercial building needs scaffolding',
      'commercial site needs scaffolding',
      'scaffolding for our commercial site',
      'scaffolding for a commercial site',
      'scaffolding for commercial refurbishment',
      'commercial refurbishment scaffolding',
      'scaffolding for commercial renovation',
      'commercial renovation scaffolding',
    ],
    primaryServices: [
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Developers', url: '/scaffolding-for-developers' },
      { label: 'Scaffolding for Main Contractors', url: '/scaffolding-for-main-contractors' },
      { label: 'Scaffolding Design & Compliance', url: '/scaffolding-design-compliance' },
    ],
  },

  // ── DOMESTIC ──────────────────────────────────────────────────────────────

  {
    id: 'domestic-general',
    label: 'Domestic scaffolding',
    projectType: 'refurbishment',
    contextTags: ['domestic'],
    requiresClarification: false,
    phrases: [
      // General domestic / house scaffolding — catch-all for homeowners
      'scaffolding for my house',
      'scaffolding for a house',
      'house scaffolding',
      'domestic scaffolding',
      'scaffolding for domestic work',
      'scaffolding for my home',
      'scaffolding for a home',
      'home scaffolding',
      'residential scaffolding',
      'scaffolding for residential property',
      'scaffolding for my property',
      'scaffolding for a property',
      // Property types (normaliser maps these)
      'scaffolding for terraced house',
      'terraced house scaffolding',
      'scaffolding for semi detached house',
      'semi detached house scaffolding',
      'scaffolding for detached house',
      'detached house scaffolding',
      'scaffolding for bungalow',
      'bungalow scaffolding',
      'scaffolding for flat',
      'scaffolding for maisonette',
      // "I need" statements
      'i need scaffolding for my house',
      'i need scaffolding for my home',
      'need scaffolding for my house',
      'need scaffolding for my property',
      'need scaffolding for my home',
      // Questions
      'how much is scaffolding for a house',
      'how much does house scaffolding cost',
      'how much for scaffolding on my house',
      'how much would scaffolding cost for my house',
      'how long does scaffolding take to erect',
      'how long does it take to put scaffolding up',
      'how long will scaffolding be up',
      'do i need scaffolding for my house',
      'can you put scaffolding up on my house',
      'can you erect scaffolding for my house',
      // Informal / voice-style
      'just need some scaffolding',
      'need scaffolding put up',
      'need scaffolding erected',
      'need scaffolding up',
      'need scaffolding for some work on my house',
      'getting some work done on my house need scaffolding',
      'having work done on my house need scaffolding',
      'work being done on my house need scaffolding',
      'some work needs doing on my house',
      'need scaffolding for work on my property',
      // Whole house / all elevations
      'scaffolding all round my house',
      'scaffolding all the way round my house',
      'scaffolding around my house',
      'full scaffolding for my house',
      'scaffolding for the whole house',
      'scaffolding for all four sides of my house',
      'scaffolding for all elevations of my house',
      // Front / rear / side
      'scaffolding on the front of my house',
      'scaffolding on the back of my house',
      'scaffolding on the side of my house',
      'scaffolding on the rear of my house',
      'front of house scaffolding',
      'rear of house scaffolding',
      'side of house scaffolding',
    ],
    primaryServices: [
      { label: 'Domestic Scaffolding', url: '/domestic-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding Hire', url: '/scaffolding-hire' },
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
    ],
  },

  // ── SCAFFOLDING HIRE ──────────────────────────────────────────────────────

  {
    id: 'scaffolding-hire',
    label: 'Scaffolding hire',
    projectType: 'access-maintenance',
    contextTags: ['domestic', 'commercial', 'builder'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "hire/rent/rental" → "scaffolding hire"
      'scaffolding hire',
      'hire scaffolding',
      'scaffolding for hire',
      'scaffolding to hire',
      'scaffolding hire near me',
      'scaffolding hire in kent',
      'scaffolding hire in london',
      'scaffolding hire locally',
      'rent scaffolding',
      'scaffolding rental',
      'scaffolding to rent',
      'scaffolding for rent',
      // "I need" statements
      'i need to hire scaffolding',
      'i need scaffolding hire',
      'need to hire scaffolding',
      'need scaffolding hire',
      'need to rent scaffolding',
      // Questions
      'how much is scaffolding hire',
      'how much does it cost to hire scaffolding',
      'how much to hire scaffolding',
      'how much is scaffolding rental',
      'can i hire scaffolding',
      'do you hire out scaffolding',
      'do you do scaffolding hire',
      'where can i hire scaffolding',
      // Informal
      'just want to hire scaffolding',
      'looking to hire scaffolding',
      'want to hire scaffolding',
      'interested in scaffolding hire',
      'scaffolding hire for a week',
      'scaffolding hire for a month',
      'short term scaffolding hire',
      'long term scaffolding hire',
    ],
    primaryServices: [
      { label: 'Scaffolding Hire', url: '/scaffolding-hire' },
    ],
    relatedServices: [
      { label: 'Domestic Scaffolding', url: '/domestic-scaffolding' },
    ],
  },

  // ── CONSERVATORY / ORANGERY ───────────────────────────────────────────────

  {
    id: 'conservatory',
    label: 'Conservatory / orangery',
    projectType: 'extension',
    contextTags: ['domestic', 'builder'],
    requiresClarification: false,
    phrases: [
      // Post-normalisation: "conservatory/orangery/sunroom" → "conservatory orangery"
      'scaffolding for conservatory orangery',
      'conservatory orangery scaffolding',
      'scaffolding for my conservatory orangery',
      'scaffolding for a conservatory orangery',
      'scaffolding for conservatory orangery build',
      'scaffolding for conservatory orangery roof',
      'scaffolding over conservatory orangery',
      'scaffolding above conservatory orangery',
      // "I need" statements
      'i need scaffolding for my conservatory orangery',
      'need scaffolding for conservatory orangery',
      'need scaffolding over my conservatory orangery',
      'need scaffolding above my conservatory orangery',
      // Questions
      'do i need scaffolding for a conservatory orangery',
      'do i need scaffolding over my conservatory orangery',
      'how much is scaffolding for a conservatory orangery',
      'can you scaffold over a conservatory orangery',
      'can you put scaffolding over a conservatory orangery',
      // Informal
      'getting a conservatory orangery built need scaffolding',
      'having a conservatory orangery built need scaffolding',
      'conservatory orangery is being built need scaffolding',
      'scaffolding to go over my conservatory orangery',
      'need to scaffold over the conservatory orangery',
      'roof work above conservatory orangery need scaffolding',
      'working above conservatory orangery need scaffolding',
      'scaffolding for roof over conservatory orangery',
    ],
    primaryServices: [
      { label: 'Conservatory & Orangery Scaffolding', url: '/conservatory-orangery-scaffolding' },
      { label: 'Scaffolding Over Conservatory', url: '/scaffolding-over-conservatory' },
    ],
    relatedServices: [
      { label: 'Extension Scaffolding', url: '/extension-scaffolding' },
    ],
  },

  // ── BALCONY / ROOF TERRACE ────────────────────────────────────────────────

  {
    id: 'balcony-roof-terrace',
    label: 'Balcony / roof terrace',
    projectType: 'access-maintenance',
    contextTags: ['domestic', 'commercial'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "balcony" → "balcony roof terrace"  ✓
      // "roof terrace" → "roof terraced house"  ← IMPORTANT: "terrace" alone
      //   fires \bterrace\b → "terraced house" BEFORE the two-word "roof terrace"
      //   rule can fire. So "roof terrace" normalises to "roof terraced house",
      //   NOT "balcony roof terrace". Phrases for roof-terrace inputs must use
      //   "roof terraced house" (the actual normalised form).
      // "roof garden" → "balcony roof terrace"  ✓
      // "terrace" alone → "terraced house"  — do NOT use bare "terrace"
      //
      // Intent boundary:
      //   • Balcony phrases use "balcony roof terrace" (normalised from "balcony").
      //   • Roof-terrace phrases use "roof terraced house" (actual normalised form).
      //   • Do NOT use bare "roof" — that routes to roofing intents.
      //   • "flat roof" is a separate intent.

      // ── Balcony phrases ("balcony" → "balcony roof terrace") ─────────────

      'scaffolding for balcony roof terrace',
      'balcony roof terrace scaffolding',
      'scaffolding for balcony roof terrace work',
      'balcony roof terrace work scaffolding',
      'scaffolding for balcony roof terrace repair',
      'balcony roof terrace repair scaffolding',
      'scaffolding for balcony roof terrace installation',
      'balcony roof terrace installation scaffolding',
      'scaffolding for balcony roof terrace access',
      'balcony roof terrace access scaffolding',
      'scaffolding for balcony roof terrace construction',
      'balcony roof terrace construction scaffolding',
      'scaffolding for balcony roof terrace renovation',
      'balcony roof terrace renovation scaffolding',
      'scaffolding for balcony roof terrace waterproofing',
      'balcony roof terrace waterproofing scaffolding',
      'scaffolding for my balcony roof terrace',
      'need scaffolding for balcony roof terrace',
      'i need scaffolding for balcony roof terrace',
      'scaffolding to access balcony roof terrace',
      'scaffolding around balcony roof terrace',
      'scaffolding under balcony roof terrace',
      'scaffolding below balcony roof terrace',
      'do i need scaffolding for balcony roof terrace',
      'do i need scaffolding for my balcony roof terrace',
      'how much is scaffolding for balcony roof terrace',
      'how much does balcony roof terrace scaffolding cost',
      'can you provide scaffolding for balcony roof terrace',
      'can you erect scaffolding for balcony roof terrace',
      'getting balcony roof terrace done need scaffolding',
      'having balcony roof terrace repaired need scaffolding',
      'balcony roof terrace being worked on need scaffolding',
      'balcony roof terrace work need scaffolding',
      'balcony roof terrace needs scaffolding',
      'balcony roof terrace contractor needs scaffolding',
      'balcony roof terrace builder needs scaffolding',
      'having balcony roof terrace built need scaffolding',
      'getting balcony roof terrace repaired need scaffolding',
      'balcony roof terrace leaking need scaffolding',
      'balcony roof terrace waterproofing need scaffolding',

      // ── Roof terrace phrases ("roof terrace" → "roof terraced house") ────
      // The normaliser fires \bterrace\b → "terraced house" before the two-word
      // "roof terrace" rule, so "roof terrace" becomes "roof terraced house".

      'scaffolding for roof terraced house',
      'roof terraced house scaffolding',
      'scaffolding for roof terraced house work',
      'roof terraced house work scaffolding',
      'scaffolding for roof terraced house repair',
      'roof terraced house repair scaffolding',
      'scaffolding for roof terraced house access',
      'roof terraced house access scaffolding',
      'scaffolding for roof terraced house construction',
      'roof terraced house construction scaffolding',
      'scaffolding for roof terraced house waterproofing',
      'roof terraced house waterproofing scaffolding',
      'getting roof terraced house done need scaffolding',
      'having roof terraced house repaired need scaffolding',
      'roof terraced house leaking need scaffolding',
      'roof terraced house needs scaffolding',
      'need scaffolding for roof terraced house',
      'i need scaffolding for roof terraced house',
      'do i need scaffolding for roof terraced house',
      'how much is scaffolding for roof terraced house',

      // ── Roof garden phrases ("roof garden" → "balcony roof terrace") ─────

      'scaffolding for balcony roof terrace garden',
      'balcony roof terrace garden scaffolding',

      // ── Spelling / voice-transcription variants ───────────────────────────
      // Typos of "balcony" don't expand via normaliser — add as direct phrases.
      // These are short enough that the resolver's fuzzy matching may catch them,
      // but explicit phrases are more reliable.
      'scaffolding for balconey',
      'balconey scaffolding',
      'scaffolding for balkony',
      'balkony scaffolding',
      'scaffolding for balcony',
      'balcony scaffolding',
    ],
    primaryServices: [
      { label: 'Balcony & Roof Terrace Scaffolding', url: '/balcony-roof-terrace-scaffolding' },
    ],
    relatedServices: [
      { label: 'Flat Roof Scaffolding', url: '/flat-roof-scaffolding' },
    ],
  },

  // ── CAVITY WALL INSULATION ────────────────────────────────────────────────

  {
    id: 'cavity-wall-insulation',
    label: 'External wall insulation / EWI',
    projectType: 'rendering',
    contextTags: ['domestic', 'commercial', 'housing-association'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "cavity wall insulation" → "cavity external wall insulation"
      //   (the sub-phrase "wall insulation" fires → "external wall insulation",
      //    leaving "cavity" as a prefix)
      // "ewi" → "external external wall insulation"  (double-expansion)
      // "external wall insulation" → "external external wall insulation"
      // "wall insulation" → "external wall insulation"
      // "external insulation" → "external external wall insulation"
      // "insulation" alone → "insulation"  (no expansion — stays as-is)
      // "solid wall insulation" → "solid external wall insulation"  (different — not cavity)
      // "internal wall insulation" → "internal external wall insulation"  (different)
      //
      // Strategy:
      //   • Primary phrases use "cavity external wall insulation" (the normalised form of
      //     "cavity wall insulation") — this is the most specific signal.
      //   • Secondary phrases use "external wall insulation" as a substring — matches
      //     both the ewi/external-insulation expansions and the wall-insulation expansion.
      //   • Every phrase must contain at least one specific EWI/cavity qualifier:
      //     "cavity", "external wall insulation", "ewi", "wall insulation",
      //     "housing association", "retrofit", "eco scheme", "energy efficiency",
      //     "whole house insulation", "block insulation", or a clear context phrase
      //     like "insulation company coming" / "insulating the outside".
      //   • NEVER use bare "insulation" as the sole discriminating token — that would
      //     match loft insulation, underfloor insulation, and any other insulation type.
      //     Bare "insulation" alone (un-expanded) scores 0 against all phrases here
      //     and correctly returns null from the resolver.
      //   • Deliberately exclude "solid external wall insulation" and
      //     "internal external wall insulation" — those are different products.
      //   • Intent boundary: rendering intent has one phrase
      //     'scaffolding for external wall insulation rendering' as a fallback;
      //     cavity-wall-insulation must score higher on specific EWI phrases.

      // Direct scaffolding requests — "cavity external wall insulation" (normalised)
      'scaffolding for cavity external wall insulation',
      'cavity external wall insulation scaffolding',
      'scaffolding for cavity external wall insulation work',
      'scaffolding for cavity external wall insulation installation',
      'cavity external wall insulation installation scaffolding',
      'scaffolding for cavity external wall insulation system',
      'scaffolding for cavity external wall insulation contractor',
      'cavity external wall insulation contractor needs scaffolding',

      // "external wall insulation" substring — catches ewi/external-insulation expansions
      'scaffolding for external wall insulation',
      'external wall insulation scaffolding',
      'scaffolding for external wall insulation work',
      'scaffolding for external wall insulation installation',
      'external wall insulation installation scaffolding',
      'scaffolding for external wall insulation system',
      'external wall insulation system scaffolding',
      'scaffolding for external wall insulation contractor',
      'external wall insulation contractor needs scaffolding',
      'my external wall insulation contractor needs scaffolding',
      'scaffolding so external wall insulation contractor can work',

      // "wall insulation" qualifier (normalises to "external wall insulation")
      // — specific enough: "wall insulation" is not used for loft/underfloor
      'scaffolding for wall insulation',
      'wall insulation scaffolding',
      'scaffolding for cavity wall insulation',
      'cavity wall insulation scaffolding',
      'scaffolding for my cavity wall insulation',
      'need scaffolding for cavity wall insulation',
      'need scaffolding for wall insulation',

      // Housing association / retrofit / eco scheme context
      // — all contain a specific qualifier beyond bare "insulation"
      'scaffolding for housing association insulation',
      'housing association insulation scaffolding',
      'scaffolding for housing association external wall insulation',
      'scaffolding for retrofit insulation',
      'retrofit insulation scaffolding',
      'scaffolding for eco scheme insulation',
      'eco scheme insulation scaffolding',
      'scaffolding for energy efficiency insulation',
      'energy efficiency insulation scaffolding',
      'scaffolding for insulation retrofit',
      'insulation retrofit scaffolding',
      'scaffolding for whole house insulation',
      'whole house insulation scaffolding',
      'scaffolding for block insulation',
      'block insulation scaffolding',

      // "I need" statements — all contain a specific EWI/cavity qualifier
      'i need scaffolding for cavity wall insulation',
      'i need scaffolding for external wall insulation',
      'need scaffolding for cavity external wall insulation',
      'need scaffolding for external wall insulation installation',

      // Cavity-specific enquiries that do NOT mention scaffolding
      // — customer is describing the work, not yet asking for scaffolding
      'need insulation in the cavity',
      'insulation in the cavity',
      'cavity insulation',
      'cavity wall insulation needed',
      'getting cavity wall insulation',
      'having cavity wall insulation fitted',
      'cavity wall insulation being installed',
      'having external wall insulation done',
      'getting external wall insulation done',
      'external wall insulation being fitted',
      'external wall insulation being installed',
      'having ewi done',
      'getting ewi done',
      'ewi being fitted',
      'ewi being installed',
      'insulating the external walls',
      'insulating the outside walls',
      'insulating the outside of my house',
      'insulating the outside of the house',
      'insulating the outside of the building',
      'putting insulation on the outside of my house',
      'putting insulation on the outside of the house',
      'putting insulation on the outside walls',

      // Questions
      'do i need scaffolding for cavity wall insulation',
      'do i need scaffolding for external wall insulation',
      'how much is scaffolding for cavity wall insulation',
      'how much does scaffolding for external wall insulation cost',
      'can you provide scaffolding for cavity wall insulation',
      'can you erect scaffolding for external wall insulation',

      // Informal / voice-style — all contain a specific EWI/cavity qualifier
      // or a context phrase that unambiguously identifies EWI work
      'getting cavity wall insulation done need scaffolding',
      'having cavity wall insulation fitted need scaffolding',
      'cavity wall insulation being installed need scaffolding',
      'getting external wall insulation done need scaffolding',
      'having external wall insulation fitted need scaffolding',
      'insulation company coming need scaffolding',
      'insulation contractor coming need scaffolding',
      'getting insulation put on my house need scaffolding',
      'having insulation fitted to my house need scaffolding',
      'my house is getting insulated need scaffolding',
      'insulating the outside of my house need scaffolding',
      'putting insulation on the outside of my house need scaffolding',

      // Spelling / voice-transcription variants (un-expanded — normaliser won't catch these)
      'scaffolding for cavety wall insulation',
      'scaffolding for cavity wal insulation',
      'scaffolding for cavaty wall insulation',
      'scaffolding for ewi work',
      'scaffolding for ewi installation',
      'ewi scaffolding',
      'ewi work scaffolding',
      'need scaffolding for ewi',
    ],
    primaryServices: [
      { label: 'External Cavity Wall Insulation Scaffolding', url: '/external-cavity-wall-insulation-scaffolding' },
    ],
    relatedServices: [
      { label: 'Rendering Scaffolding', url: '/rendering-scaffolding' },
      { label: 'Cladding & Facade Scaffolding', url: '/cladding-facade-scaffolding' },
    ],
  },

  // ── PEDESTRIAN PROTECTION ─────────────────────────────────────────────────

  {
    id: 'pedestrian-protection',
    label: 'Pedestrian protection / gantry',
    projectType: 'temporary-protection',
    contextTags: ['commercial', 'developer', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "gantry" → "pedestrian protection gantry"
      // "pedestrian" → "pedestrian protection"
      // "footpath" → "pedestrian protection"
      // "pavement" → "pedestrian protection"
      // "public protection" → "pedestrian protection"
      //
      // Intent boundary:
      //   • Every phrase must contain "pedestrian protection" (normalised) as
      //     the discriminating token.
      //   • "edge protection" is a separate intent — do NOT use "edge protection"
      //     here.
      //   • "pavement" normalises to "pedestrian protection" — safe to use.
      //   • "footpath" normalises to "pedestrian protection" — safe to use.
      //   • General scaffold access phrases must NOT be included here — only
      //     phrases that specifically identify pedestrian/public protection.

      // Direct requests
      'pedestrian protection',
      'pedestrian protection scaffolding',
      'scaffolding for pedestrian protection',
      'pedestrian protection gantry',
      'pedestrian protection gantry scaffolding',
      'scaffolding for pedestrian protection gantry',
      'pedestrian protection covered walkway',
      'covered walkway scaffolding',
      'scaffolding for covered walkway',
      'pedestrian protection over footpath',
      'pedestrian protection over pavement',
      'pedestrian protection over pedestrian protection',

      // Gantry (normalised)
      'scaffolding gantry pedestrian protection',
      'gantry scaffolding pedestrian protection',
      'pedestrian protection gantry over pedestrian protection',
      'pedestrian protection gantry over road',
      'pedestrian protection gantry over footpath',
      'pedestrian protection gantry over pavement',
      'pedestrian protection gantry over walkway',
      'scaffolding with pedestrian protection gantry',
      'scaffolding including pedestrian protection gantry',

      // Footpath / pavement (normalised)
      'scaffolding over pedestrian protection footpath',
      'scaffolding over pedestrian protection pavement',
      'scaffolding protecting pedestrian protection',
      'scaffolding to protect pedestrian protection',
      'pedestrian protection scaffolding over pedestrian protection',
      'pedestrian protection scaffolding over road',
      'pedestrian protection scaffolding over footpath',
      'pedestrian protection scaffolding over pavement',

      // Public protection (normalised)
      'pedestrian protection public protection scaffolding',
      'scaffolding for pedestrian protection public protection',

      // "I need" / question forms
      'i need pedestrian protection scaffolding',
      'need pedestrian protection scaffolding',
      'need scaffolding for pedestrian protection',
      'do i need pedestrian protection scaffolding',
      'how much is pedestrian protection scaffolding',
      'how much does pedestrian protection scaffolding cost',
      'can you provide pedestrian protection scaffolding',
      'can you erect pedestrian protection gantry',
      'do you do pedestrian protection scaffolding',

      // Informal / voice-style
      'scaffolding over the pavement',
      'scaffolding over the footpath',
      'scaffolding over the road',
      'scaffolding to protect the public',
      'scaffolding to protect pedestrians',
      'covered walkway for pedestrians',
      'covered walkway over pavement',
      'covered walkway over footpath',
      'need to protect pedestrians during works',
      'need to protect public during works',
      'pedestrian protection during building works',
      'pedestrian protection during scaffolding works',
      'pedestrian protection gantry for building works',
      'pedestrian protection gantry for scaffolding works',

      // Spelling / voice-transcription variants
      'pedestrian protecton scaffolding',
      'pedestrian protecshun scaffolding',
      'pedistrian protection scaffolding',
      'pedistrian protection gantry',
      'scaffolding for pedistrian protection',
      'gantrey scaffolding pedestrian protection',
    ],
    primaryServices: [
      { label: 'Pedestrian Protection & Gantry Scaffolding', url: '/pedestrian-protection-gantry-scaffolding' },
    ],
    relatedServices: [
      { label: 'Commercial Scaffolding', url: '/commercial-scaffolding' },
    ],
  },

  // ── STAIR TOWER ───────────────────────────────────────────────────────────

  {
    id: 'stair-tower',
    label: 'Stair tower / temporary staircase',
    projectType: 'access-maintenance',
    contextTags: ['commercial', 'developer', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "stair tower" → "stair tower"  ✓
      // "staircase tower" → "stair tower"  ✓
      // "temporary stairs" → "stair tower"  ✓
      // "temporary staircase" → "stair tower"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "stair tower" (normalised) as the
      //     discriminating token.
      //   • Do NOT use bare "access" or "scaffold access" — those are
      //     general scaffolding enquiries, not stair tower requests.
      //   • "loading bay" is a separate intent.

      // Direct requests
      'stair tower',
      'stair tower scaffolding',
      'scaffolding stair tower',
      'scaffold stair tower',
      'a stair tower',
      'need a stair tower',
      'i need a stair tower',
      'need stair tower scaffolding',

      // Temporary stairs / staircase (normalised)
      'stair tower temporary stairs',
      'temporary stairs stair tower',
      'stair tower temporary staircase',
      'temporary staircase stair tower',
      'scaffolding with stair tower',
      'scaffolding including stair tower',
      'scaffolding and stair tower',

      // Questions
      'do you do stair tower scaffolding',
      'can you provide a stair tower',
      'can you supply a stair tower',
      'how much is a stair tower',
      'how much does a stair tower cost',
      'do you hire stair towers',
      'do you supply stair towers',

      // Informal / voice-style
      'need stair tower for site access',
      'stair tower for the site',
      'stair tower for the building',
      'stair tower for the scaffold',
      'stair tower for access to upper floors',
      'stair tower for contractor access',
      'stair tower for safe access',
      'getting a stair tower erected',
      'having a stair tower put up',

      // Spelling / voice-transcription variants
      'stair towa scaffolding',
      'stair towa',
      'stare tower scaffolding',
    ],
    primaryServices: [
      { label: 'Stair Tower & Access Scaffolding', url: '/stair-tower-access-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffold Loading Bays & Material Access', url: '/scaffold-loading-bays-material-access' },
    ],
  },

  // ── LOADING BAYS / MATERIAL HOISTS ────────────────────────────────────────

  {
    id: 'loading-bays',
    label: 'Loading bays / material access',
    projectType: 'access-maintenance',
    contextTags: ['commercial', 'developer', 'main-contractor', 'builder'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "loading bay" → "loading bays material access"  ✓
      // "material hoist" → "loading bays material access"  ✓
      // "hoist" → "loading bays material access"  ✓
      // "material access" → "loading bays material access"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "loading bays material access" (normalised)
      //     as the discriminating token.
      //   • Do NOT use bare "platform" — ordinary scaffold platforms are not
      //     loading bays.
      //   • "stair tower" is a separate intent.

      // Direct requests — normalised form
      'loading bays material access',
      'loading bays material access scaffolding',
      'scaffolding with loading bays material access',
      'scaffolding and loading bays material access',
      'scaffolding including loading bays material access',
      'need loading bays material access',
      'i need loading bays material access',
      'need a loading bays material access',

      // Questions
      'do you do loading bays material access',
      'can you provide loading bays material access',
      'can you supply loading bays material access',
      'how much is a loading bays material access',
      'how much does loading bays material access cost',
      'do you supply loading bays material access',

      // Informal / voice-style
      'need a loading bay on the scaffold',
      'need a loading bay for materials',
      'loading bay for the site',
      'loading bay for the scaffold',
      'loading bay for materials delivery',
      'loading bay for lifting materials',
      'hoist for the scaffold',
      'material hoist for the scaffold',
      'need a hoist on the scaffold',
      'need a material hoist',
      'getting materials up to the scaffold',
      'lifting materials up the scaffold',
      'need to get materials up to the scaffold',

      // Spelling / voice-transcription variants
      'loading bay scaffolding',
      'scaffold loading bay',
      'loading bay scaffold',
      'material hoist scaffolding',
      'scaffold hoist',
    ],
    primaryServices: [
      { label: 'Scaffold Loading Bays & Material Access', url: '/scaffold-loading-bays-material-access' },
    ],
    relatedServices: [
      { label: 'Stair Tower & Access Scaffolding', url: '/stair-tower-access-scaffolding' },
    ],
  },

  // ── STRUCTURAL STEEL / RSJ ────────────────────────────────────────────────

  {
    id: 'structural-steel',
    label: 'Structural steel / RSJ / beam installation',
    projectType: 'extension',
    contextTags: ['builder', 'developer', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "structural" → "structural steel"  ✓
      // "rsj" → "structural steel rsj"  ✓
      // "steel beam" → "structural steel rsj"  ✓
      // "i beam" → "structural steel rsj"  ✓
      // "steel frame" → "structural steel"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "structural steel" (normalised) as the
      //     discriminating token.
      //   • Do NOT use bare "steel" alone — it is too broad.
      //   • "industrial" is a separate intent — do not use "industrial" here
      //     unless paired with "structural steel".
      //   • "timber frame" is a separate intent.

      // Direct requests — "structural steel" (normalised)
      'scaffolding for structural steel',
      'structural steel scaffolding',
      'scaffolding for structural steel installation',
      'structural steel installation scaffolding',
      'scaffolding for structural steel work',
      'structural steel work scaffolding',
      'scaffolding for structural steel frame',
      'structural steel frame scaffolding',

      // RSJ / steel beam (normalised to "structural steel rsj")
      'scaffolding for structural steel rsj',
      'structural steel rsj scaffolding',
      'scaffolding for structural steel rsj installation',
      'structural steel rsj installation scaffolding',
      'scaffolding for structural steel rsj beam',
      'structural steel rsj beam scaffolding',

      // "I need" / question forms
      'i need scaffolding for structural steel',
      'need scaffolding for structural steel installation',
      'do i need scaffolding for structural steel',
      'how much is scaffolding for structural steel',
      'can you provide scaffolding for structural steel',
      'do you do scaffolding for structural steel',

      // Informal / voice-style
      'getting structural steel installed need scaffolding',
      'having structural steel put in need scaffolding',
      'structural steel being installed need scaffolding',
      'structural steel contractor needs scaffolding',
      'structural steel engineer needs scaffolding',
      'structural steel going in need scaffolding',
      'putting in structural steel need scaffolding',
      'installing structural steel need scaffolding',

      // Un-expanded direct phrases (for inputs where normaliser may not fire)
      'scaffolding for rsj installation',
      'rsj installation scaffolding',
      'scaffolding for rsj',
      'rsj scaffolding',
      'scaffolding for steel beam installation',
      'steel beam installation scaffolding',
      'scaffolding for steel beam',
      'steel beam scaffolding',
      'scaffolding for i beam',
      'i beam scaffolding',
    ],
    primaryServices: [
      { label: 'Structural Steel & RSJ Scaffolding', url: '/structural-steel-rsj-scaffolding' },
    ],
    relatedServices: [
      { label: 'Extension Scaffolding', url: '/extension-scaffolding' },
    ],
  },

  // ── LIFT SHAFT ────────────────────────────────────────────────────────────

  {
    id: 'lift-shaft',
    label: 'Lift shaft / internal access',
    projectType: 'specialist-access',
    contextTags: ['commercial', 'developer', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "lift shaft" → "lift shaft"  ✓
      // "elevator shaft" → "lift shaft"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "lift shaft" (normalised) as the
      //     discriminating token.
      //   • Do NOT use bare "lift" or "elevator" alone — too broad.
      //   • Do NOT use bare "internal scaffolding" — that is general access.
      //   • "loading bay" / "stair tower" are separate intents.

      // Direct requests
      'scaffolding for lift shaft',
      'lift shaft scaffolding',
      'scaffolding in lift shaft',
      'scaffolding inside lift shaft',
      'scaffolding for lift shaft installation',
      'lift shaft installation scaffolding',
      'scaffolding for lift shaft access',
      'lift shaft access scaffolding',
      'scaffolding for lift shaft work',
      'lift shaft work scaffolding',
      'scaffolding for lift shaft construction',
      'lift shaft construction scaffolding',

      // Elevator shaft (normalised)
      'scaffolding for lift shaft elevator',
      'lift shaft elevator scaffolding',

      // "I need" / question forms
      'i need scaffolding for lift shaft',
      'need scaffolding for lift shaft',
      'need scaffolding inside lift shaft',
      'do i need scaffolding for lift shaft',
      'how much is scaffolding for lift shaft',
      'can you provide scaffolding for lift shaft',
      'do you do lift shaft scaffolding',

      // Informal / voice-style
      'lift shaft needs scaffolding',
      'scaffolding to work in lift shaft',
      'scaffolding to access lift shaft',
      'lift being installed need scaffolding in shaft',
      'lift installation need scaffolding',
      'lift contractor needs scaffolding for shaft',
      'scaffolding for the lift shaft',
      'working in the lift shaft need scaffolding',

      // Spelling / voice-transcription variants
      'lift shaf scaffolding',
      'lift shaft scafolding',
      'scaffolding for lift shaf',
    ],
    primaryServices: [
      { label: 'Lift Shaft Scaffolding', url: '/lift-shaft-scaffolding' },
    ],
    relatedServices: [
      { label: 'Industrial Scaffolding', url: '/industrial-scaffolding' },
    ],
  },

  // ── LIGHTWELL ─────────────────────────────────────────────────────────────

  {
    id: 'lightwell',
    label: 'Lightwell / basement access',
    projectType: 'specialist-access',
    contextTags: ['domestic', 'commercial'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "lightwell" → "lightwell basement"  ✓
      // "light well" → "lightwell basement"  ✓
      // "basement" → "lightwell basement"  ✓
      // "cellar" → "lightwell basement"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "lightwell basement" (normalised) as the
      //     discriminating token.
      //   • "basement" alone normalises to "lightwell basement" — safe to use
      //     in phrases, but pair with a scaffolding-specific qualifier to avoid
      //     matching general basement renovation queries.
      //   • Do NOT use bare "domestic scaffolding" — that is the domestic-general
      //     intent.

      // Direct requests — "lightwell basement" (normalised)
      'scaffolding for lightwell basement',
      'lightwell basement scaffolding',
      'scaffolding for lightwell basement access',
      'lightwell basement access scaffolding',
      'scaffolding for lightwell basement work',
      'lightwell basement work scaffolding',
      'scaffolding for lightwell basement conversion',
      'lightwell basement conversion scaffolding',

      // Lightwell-specific (normalised)
      'scaffolding for lightwell',
      'lightwell scaffolding',
      'scaffolding in lightwell',
      'scaffolding around lightwell',
      'scaffolding over lightwell',
      'scaffolding to access lightwell',
      'scaffolding for lightwell access',
      'lightwell access scaffolding',

      // Basement-specific (normalised — "basement" → "lightwell basement")
      'scaffolding for lightwell basement excavation',
      'lightwell basement excavation scaffolding',
      'scaffolding for lightwell basement dig',
      'scaffolding for lightwell basement underpinning',
      'lightwell basement underpinning scaffolding',

      // "I need" / question forms
      'i need scaffolding for lightwell',
      'need scaffolding for lightwell',
      'need scaffolding for lightwell basement',
      'do i need scaffolding for lightwell basement',
      'how much is scaffolding for lightwell basement',
      'can you provide scaffolding for lightwell basement',
      'do you do lightwell basement scaffolding',

      // Informal / voice-style
      'lightwell needs scaffolding',
      'scaffolding to work in lightwell',
      'scaffolding to access the lightwell',
      'scaffolding for the lightwell',
      'scaffolding for the basement lightwell',
      'basement lightwell needs scaffolding',
      'working in the lightwell need scaffolding',
      'lightwell work need scaffolding',

      // Spelling / voice-transcription variants
      'scaffolding for light well',
      'light well scaffolding',
      'scaffolding for lighwell',
      'lighwell scaffolding',
    ],
    primaryServices: [
      { label: 'Lightwell Scaffolding', url: '/lightwell-scaffolding' },
    ],
    relatedServices: [
      { label: 'Scaffolding for Basement Conversions', url: '/scaffolding-for-basement-conversions' },
    ],
  },

  // ── TIMBER FRAME ──────────────────────────────────────────────────────────

  {
    id: 'timber-frame',
    label: 'Timber frame construction',
    projectType: 'new-build',
    contextTags: ['builder', 'developer'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "timber frame" → "timber frame"  ✓
      // "oak frame" → "timber frame"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "timber frame" (normalised) as the
      //     discriminating token.
      //   • Do NOT use bare "timber" or bare "frame" — too broad.
      //   • "new build" is a separate intent — timber frame phrases must
      //     specifically identify the construction method, not just the
      //     new build context.
      //   • "structural steel" is a separate intent.

      // Direct requests
      'scaffolding for timber frame',
      'timber frame scaffolding',
      'scaffolding for timber frame construction',
      'timber frame construction scaffolding',
      'scaffolding for timber frame building',
      'timber frame building scaffolding',
      'scaffolding for timber frame house',
      'timber frame house scaffolding',
      'scaffolding for timber frame new build',
      'timber frame new build scaffolding',
      'scaffolding for timber frame extension',
      'timber frame extension scaffolding',

      // Oak frame (normalised to "timber frame")
      'scaffolding for timber frame oak',
      'timber frame oak scaffolding',
      'scaffolding for timber frame oak frame',
      'timber frame oak frame scaffolding',

      // "I need" / question forms
      'i need scaffolding for timber frame',
      'need scaffolding for timber frame',
      'need scaffolding for timber frame construction',
      'do i need scaffolding for timber frame',
      'how much is scaffolding for timber frame',
      'can you provide scaffolding for timber frame',
      'do you do timber frame scaffolding',
      'do you work on timber frame buildings',

      // Informal / voice-style
      'building a timber frame house need scaffolding',
      'timber frame house being built need scaffolding',
      'timber frame going up need scaffolding',
      'timber frame construction need scaffolding',
      'timber frame builder needs scaffolding',
      'timber frame contractor needs scaffolding',
      'getting timber frame built need scaffolding',
      'having timber frame built need scaffolding',

      // Spelling / voice-transcription variants
      'scaffolding for timberframe',
      'timberframe scaffolding',
      'scaffolding for timber fram',
      'timber fram scaffolding',
    ],
    primaryServices: [
      { label: 'Timber Frame Scaffolding', url: '/timber-frame-scaffolding' },
    ],
    relatedServices: [
      { label: 'New Build & Developer Scaffolding', url: '/new-build-developer-scaffolding' },
    ],
  },

  // ── BARN / AGRICULTURAL ───────────────────────────────────────────────────

  {
    id: 'barn-agricultural',
    label: 'Barn / agricultural / oast',
    projectType: 'heritage-listed',
    contextTags: ['domestic', 'heritage'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "barn" → "barn oast agricultural"
      // "barn conversion" → "barn oast agricultural conversion"
      // "oast house" → long cascade containing "barn oast agricultural"
      // "oast" → "barn oast agricultural oast agricultural"
      // "agricultural building" → "agricultural building"  (no expansion)
      // "farm building" → "farm building"  (no expansion)
      // "stable" / "stables" → stays as-is  (no expansion)
      // "outbuilding" → stays as-is  (no expansion)
      //
      // Intent boundary rules:
      //   • "barn oast agricultural" is the normalised core signal — use it
      //     in primary phrases.
      //   • Also add un-expanded phrases for "agricultural building", "farm
      //     building", "stable/stables", "outbuilding", "rural" — these stay
      //     as-is and are specific enough not to collide with commercial/
      //     industrial/domestic intents.
      //   • "barn conversion" normalises to "barn oast agricultural conversion"
      //     — this is distinct from "extension" (which normalises "extension").
      //     No collision risk.
      //   • Avoid "warehouse", "factory", "plant" — those expand to industrial
      //     tokens and belong to industrial intent.
      //   • Avoid "commercial" — belongs to commercial-general.
      //   • "agricultural" alone is safe — no other intent uses it.

      // Direct scaffolding requests — "barn oast agricultural" (normalised)
      'scaffolding for barn oast agricultural',
      'barn oast agricultural scaffolding',
      'scaffolding for a barn oast agricultural',
      'scaffolding for barn oast agricultural building',
      'barn oast agricultural building scaffolding',
      'scaffolding for barn oast agricultural roof',
      'barn oast agricultural roof scaffolding',
      'scaffolding for barn oast agricultural conversion',
      'barn oast agricultural conversion scaffolding',
      'scaffolding for barn oast agricultural work',
      'scaffolding for barn oast agricultural repair',
      'barn oast agricultural repair scaffolding',
      'scaffolding for barn oast agricultural restoration',
      'barn oast agricultural restoration scaffolding',

      // Un-expanded: "agricultural building" / "agricultural"
      'scaffolding for agricultural building',
      'agricultural building scaffolding',
      'scaffolding for an agricultural building',
      'scaffolding for agricultural buildings',
      'agricultural buildings scaffolding',
      'scaffolding for agricultural work',
      'agricultural scaffolding',
      'scaffolding for agricultural property',
      'agricultural property scaffolding',

      // Un-expanded: "farm building" / "farm"
      'scaffolding for farm building',
      'farm building scaffolding',
      'scaffolding for a farm building',
      'scaffolding for farm buildings',
      'farm buildings scaffolding',
      'scaffolding for farm',
      'farm scaffolding',
      'scaffolding for a farm',
      'scaffolding for farm work',
      'scaffolding for farm property',
      'farm property scaffolding',
      'scaffolding for farmhouse',
      'farmhouse scaffolding',
      'scaffolding for a farmhouse',
      'scaffolding for farmhouse roof',
      'farmhouse roof scaffolding',

      // Un-expanded: "stable" / "stables"
      'scaffolding for stable',
      'stable scaffolding',
      'scaffolding for stables',
      'stables scaffolding',
      'scaffolding for a stable',
      'scaffolding for a stable block',
      'stable block scaffolding',
      'scaffolding for stable roof',
      'stable roof scaffolding',
      'scaffolding for stables roof',
      'stables roof scaffolding',

      // Un-expanded: "outbuilding" / "rural"
      'scaffolding for outbuilding',
      'outbuilding scaffolding',
      'scaffolding for an outbuilding',
      'scaffolding for outbuildings',
      'outbuildings scaffolding',
      'scaffolding for rural building',
      'rural building scaffolding',
      'scaffolding for rural property',
      'rural property scaffolding',
      'rural scaffolding',

      // "I need" statements
      'i need scaffolding for a barn',
      'i need scaffolding for barn conversion',
      'i need scaffolding for an oast house',
      'i need scaffolding for agricultural building',
      'i need scaffolding for a farm building',
      'need scaffolding for barn oast agricultural',
      'need scaffolding for a barn',
      'need scaffolding for barn conversion',
      'need scaffolding for oast house',
      'need scaffolding for agricultural building',
      'need scaffolding for farm building',
      'need scaffolding for stables',
      'need scaffolding for outbuilding',

      // Questions
      'do you do scaffolding for barns',
      'do you do scaffolding for agricultural buildings',
      'can you provide scaffolding for a barn',
      'can you erect scaffolding for a barn conversion',
      'can you provide scaffolding for farm buildings',
      'how much is scaffolding for a barn',
      'how much does scaffolding for a barn conversion cost',
      'how much for scaffolding for an oast house',
      'do you cover agricultural scaffolding',
      'do you work on farm buildings',
      'do you work on barns',

      // Informal / voice-style
      'converting a barn need scaffolding',
      'converting an oast house need scaffolding',
      'barn is being converted need scaffolding',
      'oast house is being converted need scaffolding',
      'barn needs a new roof need scaffolding',
      'farm building needs scaffolding',
      'agricultural building needs scaffolding',
      'stables need scaffolding',
      'outbuilding needs scaffolding',
      'got a barn need scaffolding',
      'got an oast house need scaffolding',
      'got a farm building need scaffolding',
      'have a barn need scaffolding',
      'have an oast house need scaffolding',
      'have a farm building need scaffolding',
      'scaffolding for my barn',
      'scaffolding for my oast house',
      'scaffolding for my farm building',
      'scaffolding for my stables',
      'scaffolding for my outbuilding',

      // Spelling / voice-transcription variants
      'scaffolding for a barne',
      'scaffolding for a barnn',
      'scaffolding for oast hous',
      'scaffolding for oasthouse',
      'scaffolding for agrecultural building',
      'scaffolding for agricultral building',
      'scaffolding for agriculural building',
    ],
    primaryServices: [
      { label: 'Barn, Oast & Agricultural Scaffolding', url: '/barn-oast-agricultural-scaffolding' },
    ],
    relatedServices: [
      { label: 'Heritage Restoration Scaffolding', url: '/heritage-restoration-scaffolding' },
      { label: 'Scaffolding for Barn Conversions', url: '/scaffolding-for-barn-conversions' },
    ],
  },

  // ── INSPECTION ────────────────────────────────────────────────────────────

  {
    id: 'inspection',
    label: 'Scaffolding inspection',
    projectType: 'access-maintenance',
    contextTags: ['commercial', 'main-contractor', 'facilities-manager'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "inspection" → "scaffolding inspection"  ✓
      // "handover" → "scaffolding inspection"  ✓
      // "hand over" → "scaffolding inspection"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "scaffolding inspection" (normalised) as
      //     the discriminating token.
      //   • Do NOT use bare "safe" or "safety check" — those are incidental
      //     safety mentions, not inspection requests.
      //   • "design-compliance" is a separate intent — do not use "compliance"
      //     or "design" as the primary signal here.
      //   • "handover" normalises to "scaffolding inspection" — safe to use.

      // Direct requests
      'scaffolding inspection',
      'scaffold inspection',
      'scaffolding inspection service',
      'scaffold inspection service',
      'scaffolding inspection required',
      'scaffolding inspection needed',
      'need a scaffolding inspection',
      'i need a scaffolding inspection',
      'need scaffold inspection',

      // Handover (normalised)
      'scaffolding inspection handover',
      'scaffold inspection handover',
      'scaffolding inspection handover certificate',
      'scaffold inspection handover certificate',

      // Questions
      'do you do scaffolding inspections',
      'can you inspect my scaffolding',
      'can you carry out a scaffolding inspection',
      'how much is a scaffolding inspection',
      'how often does scaffolding need inspecting',
      'who inspects scaffolding',
      'do you provide scaffolding inspection certificates',
      'do you offer scaffolding inspection',

      // Informal / voice-style
      'scaffolding needs inspecting',
      'scaffold needs an inspection',
      'need someone to inspect the scaffolding',
      'need the scaffolding inspected',
      'getting the scaffolding inspected',
      'having the scaffolding inspected',
      'scaffolding inspection for insurance',
      'scaffolding inspection for the site',
      'weekly scaffolding inspection',
      'regular scaffolding inspection',

      // Spelling / voice-transcription variants
      'scaffolding inspeckshun',
      'scaffold inspecton',
      'scaffolding inspecshun',
    ],
    primaryServices: [
      { label: 'Scaffolding Inspection Service', url: '/scaffolding-inspection-service' },
    ],
    relatedServices: [
      { label: 'Scaffolding Design & Compliance', url: '/scaffolding-design-compliance' },
    ],
  },

  // ── DESIGN / COMPLIANCE ───────────────────────────────────────────────────

  {
    id: 'design-compliance',
    label: 'Scaffolding design & compliance',
    projectType: 'specialist-access',
    contextTags: ['commercial', 'developer', 'main-contractor'],
    requiresClarification: false,
    phrases: [
      // ── Normalisation notes ────────────────────────────────────────────
      // "compliance" → "scaffolding design compliance"  ✓
      // "design" → "scaffolding design"  ✓
      //
      // Intent boundary:
      //   • Every phrase must contain "scaffolding design" or
      //     "scaffolding design compliance" (normalised) as the discriminating
      //     token.
      //   • Do NOT use bare "safe" or "safety" — those are incidental mentions
      //     that appear in all scaffolding contexts.
      //   • Do NOT use bare "regulations" or "standards" without a design/
      //     compliance qualifier — those are too broad.
      //   • "inspection" is a separate intent — do not use "scaffolding inspection"
      //     as the primary signal here.
      //   • Customers asking specifically about scaffold design, engineering
      //     drawings, TG20, BS EN 12811, or compliance documentation belong here.

      // Direct requests — "scaffolding design" (normalised)
      'scaffolding design',
      'scaffold design',
      'scaffolding design service',
      'scaffold design service',
      'scaffolding design required',
      'scaffolding design needed',
      'need a scaffolding design',
      'i need a scaffolding design',
      'need scaffold design',

      // "scaffolding design compliance" (normalised)
      'scaffolding design compliance',
      'scaffold design compliance',
      'scaffolding design compliance service',
      'scaffolding design compliance required',
      'scaffolding design compliance documentation',
      'need scaffolding design compliance',
      'i need scaffolding design compliance',

      // Questions
      'do you do scaffolding design',
      'can you provide scaffolding design',
      'can you produce scaffolding design drawings',
      'do you offer scaffolding design service',
      'how much is a scaffolding design',
      'do you do scaffold design and compliance',
      'can you provide scaffolding design compliance documentation',
      'do you produce scaffolding design drawings',

      // Informal / voice-style
      'need scaffolding design drawings',
      'need scaffold design drawings',
      'need a scaffold design for the project',
      'need scaffolding design for the site',
      'scaffolding design for complex project',
      'scaffolding design for the works',
      'need scaffolding compliance documentation',
      'need scaffolding compliance paperwork',
      'need scaffolding compliance for the site',
      'scaffolding compliance for the project',
      'scaffolding compliance for the contract',

      // Spelling / voice-transcription variants
      'scaffolding dezign',
      'scaffold dezign',
      'scaffolding complianse',
      'scaffold complianse',
    ],
    primaryServices: [
      { label: 'Scaffolding Design & Compliance', url: '/scaffolding-design-compliance' },
    ],
    relatedServices: [
      { label: 'Scaffolding Inspection Service', url: '/scaffolding-inspection-service' },
    ],
  },

  // ── AMBIGUOUS: ROOFING vs TEMPORARY ROOF ─────────────────────────────────

  {
    id: 'roofing-or-temp-roof',
    label: 'Roof work (type unclear)',
    projectType: 'roofing',
    contextTags: ['domestic', 'roofer', 'insurance'],
    requiresClarification: true,
    phrases: [],
    primaryServices: [
      { label: 'Roofing Scaffolding', url: '/roofing-scaffolding' },
      { label: 'Temporary Roof Systems', url: '/temporary-roof-systems' },
    ],
    relatedServices: [
      { label: 'Emergency Scaffolding', url: '/emergency-scaffolding' },
    ],
  },

];
