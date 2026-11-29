/**
 * Universal Adviser — Contact Form Handoff
 *
 * Converts an accumulated ConversationSession into a plain pre-fill object
 * that the ContactForm can read on mount to populate the message textarea.
 *
 * RULES:
 *   - Never invent information the customer has not stated
 *   - Only include fields that are explicitly known (not 'unknown' / empty)
 *   - The ContactForm reads this once on mount and only pre-fills if the
 *     field is currently empty — it never overwrites manual input
 *   - Stored under a separate key from the conversation session so the two
 *     stores are independently clearable
 *   - SSR-safe: all storage access is guarded by typeof window checks
 *   - No external dependencies, no npm packages
 *
 * Entry points:
 *   buildHandoff(session)   → AdviserHandoff
 *   saveHandoff(session)    → void
 *   loadHandoff()           → AdviserHandoff | null
 *   clearHandoff()          → void
 */

import type { ConversationSession } from './conversation-context';
import type { WorkCategory } from './scaffolder-brain';
import type {
  BuildingType,
  Storeys,
  Elevation,
  AccessRoute,
  ScopeFeature,
} from './types';
import type { MeasurementFact, RiskState } from './conversation-context';

// ─── STORAGE KEY ─────────────────────────────────────────────────────────────

const HANDOFF_KEY = 'asc_adviser_handoff';

// ─── TYPES ───────────────────────────────────────────────────────────────────

/**
 * The structured pre-fill data passed from the adviser to the contact form.
 * Every field is optional — only populated when the customer explicitly stated it.
 */
export interface AdviserHandoff {
  /** ISO timestamp when this handoff was written */
  savedAt: number;
  /** Human-readable work description, e.g. "roof replacement" */
  workDescription: string | null;
  /** Location name if resolved, e.g. "Dartford" */
  locationName: string | null;
  /**
   * Property address extracted from the conversation, or null if not yet known.
   * Pre-populates the address field in the enquiry form.
   * The customer can still correct it before submitting.
   */
  propertyAddress: string | null;
  /** Building type if stated */
  buildingType: BuildingType | null;
  /** Storeys if stated */
  storeys: Storeys | null;
  /** Elevations if stated */
  elevations: Elevation[];
  /** Access routes if stated */
  accessRoutes: AccessRoute[];
  /** Physical features if stated */
  features: ScopeFeature[];
  /**
   * Pre-formatted message text ready to drop into the textarea.
   * Built from all known fields. Empty string when nothing is known.
   */
  messageText: string;
  /**
   * Customer-provided measurements and structural facts with provenance.
   * Included in the WhatsApp handoff under "Additional information" where useful.
   * Never includes invented values.
   */
  semanticFacts: MeasurementFact[];
  /**
   * The risk state at the time of handoff.
   * Included in the WhatsApp message when not routine.
   * Never exposes internal reasoning labels to the customer — only used
   * to add a brief risk note to the message for the team.
   */
  riskState: RiskState | null;
}

// ─── LABEL MAPS ──────────────────────────────────────────────────────────────

const WORK_LABELS: Record<WorkCategory, string> = {
  'roof-replacement':        'Roof replacement',
  'roof-repair':             'Roof repair',
  'reroofing':               'Reroofing',
  'roof-access':             'Roof access',
  'gutter-fascia-soffit':    'Gutter, fascia and soffit work',
  'rendering':               'Rendering',
  'painting-decorating':     'Painting and decorating',
  'repointing':              'Repointing',
  'brickwork-masonry':       'Brickwork and masonry',
  'chimney':                 'Chimney work',
  'windows-doors':           'Window and door work',
  'extension':               'Extension',
  'loft-conversion':         'Loft conversion',
  'new-build':               'New build',
  'demolition':              'Demolition',
  'commercial-construction': 'Commercial construction',
  'industrial':              'Industrial work',
  'heritage-restoration':    'Heritage restoration',
  'solar-panels':            'Solar panel installation',
  'emergency-storm':         'Emergency / storm damage',
  'temporary-roof':          'Temporary roof',
  'scaffolding-hire':        'Scaffolding hire',
  'unknown':                 '',
};

const BUILDING_TYPE_LABELS: Partial<Record<BuildingType, string>> = {
  'detached':       'Detached house',
  'semi-detached':  'Semi-detached house',
  'terraced':       'Terraced house',
  'end-of-terrace': 'End-of-terrace house',
  'bungalow':       'Bungalow',
  'flat':           'Flat / apartment',
  'maisonette':     'Maisonette',
  'commercial':     'Commercial property',
  'industrial':     'Industrial property',
  'barn':           'Barn / agricultural building',
  'listed':         'Listed building',
  'other':          'Other property type',
};

const STOREYS_LABELS: Partial<Record<Storeys, string>> = {
  'single':     'Single storey',
  'two':        'Two storey',
  'three-plus': 'Three or more storeys',
};

const ELEVATION_LABELS: Partial<Record<Elevation, string>> = {
  'front':         'front',
  'rear':          'rear',
  'left':          'left side',
  'right':         'right side',
  'front-rear':    'front and rear',
  'front-sides':   'front and sides',
  'all-four':      'all four sides',
  'multiple':      'multiple elevations',
  'specific-area': 'specific area',
};

const ACCESS_LABELS: Partial<Record<AccessRoute, string>> = {
  'side-access':         'side access available',
  'rear-access':         'rear access available',
  'narrow-passage':      'narrow side passage',
  'gate-access':         'gate access',
  'through-property':    'access through property',
  'restricted':          'restricted access',
  'no-side-access':      'no side access',
  'road-closure-likely': 'highway / pavement proximity',
};

const FEATURE_LABELS: Partial<Record<ScopeFeature, string>> = {
  'conservatory':        'conservatory',
  'extension':           'extension',
  'garage':              'garage',
  'outbuilding':         'outbuilding',
  'bay-window':          'bay window',
  'porch':               'porch',
  'flat-roof':           'flat roof',
  'dormer':              'dormer',
  'balcony':             'balcony',
  'narrow-passage':      'narrow passage',
  'highway-proximity':   'highway proximity',
  'neighbour-proximity': 'neighbouring property',
};

const SUBJECT_LABELS: Record<string, string> = {
  'conservatory':     'Conservatory',
  'rear-elevation':   'Rear elevation',
  'front-elevation':  'Front elevation',
  'left-elevation':   'Left elevation',
  'right-elevation':  'Right elevation',
  'roof':             'Roof',
  'chimney':          'Chimney',
  'fascia-soffit':    'Fascia/soffit',
  'side-passage':     'Side passage',
  'extension':        'Extension',
  'garage':           'Garage',
  'scaffold':         'Scaffold',
};

// ─── MESSAGE BUILDER ─────────────────────────────────────────────────────────

/**
 * Build the pre-fill message text from known scope fields.
 * Only includes lines where the value is actually known.
 * Never invents or assumes values.
 */
function buildMessageText(handoff: Omit<AdviserHandoff, 'messageText' | 'savedAt'>): string {
  const lines: string[] = [];

  if (handoff.workDescription) {
    lines.push(`Work type: ${handoff.workDescription}`);
  }

  if (handoff.locationName) {
    lines.push(`Location: ${handoff.locationName}`);
  }

  if (handoff.buildingType && handoff.buildingType !== 'unknown') {
    const label = BUILDING_TYPE_LABELS[handoff.buildingType];
    if (label) {
      const storeysSuffix =
        handoff.storeys && handoff.storeys !== 'unknown'
          ? `, ${STOREYS_LABELS[handoff.storeys] ?? handoff.storeys}`
          : '';
      lines.push(`Property: ${label}${storeysSuffix}`);
    }
  } else if (handoff.storeys && handoff.storeys !== 'unknown') {
    const label = STOREYS_LABELS[handoff.storeys];
    if (label) lines.push(`Property: ${label}`);
  }

  const elevationLabels = handoff.elevations
    .filter(e => e !== 'unknown' && e !== 'multiple')
    .map(e => ELEVATION_LABELS[e])
    .filter(Boolean) as string[];
  if (elevationLabels.length > 0) {
    lines.push(`Elevations: ${elevationLabels.join(', ')}`);
  }

  const accessLabels = handoff.accessRoutes
    .filter(r => r !== 'unknown')
    .map(r => ACCESS_LABELS[r])
    .filter(Boolean) as string[];
  if (accessLabels.length > 0) {
    lines.push(`Access: ${accessLabels.join(', ')}`);
  }

  const featureLabels = handoff.features
    .filter(f => f !== 'unknown')
    .map(f => FEATURE_LABELS[f])
    .filter(Boolean) as string[];
  if (featureLabels.length > 0) {
    lines.push(`Site features: ${featureLabels.join(', ')}`);
  }

  // ── Semantic facts — customer-provided measurements with provenance ──────
  // Only include facts that have a clear subject and value.
  // Clearly label as approximate/customer-provided — never invent or upgrade.
  if (handoff.semanticFacts.length > 0) {
    const factLines: string[] = [];
    for (const fact of handoff.semanticFacts) {
      if (fact.subject === 'general') continue; // too vague to include
      const subjectLabel = SUBJECT_LABELS[fact.subject] ?? fact.subject;
      const valueLabel = fact.metresValue !== null
        ? `${fact.isApproximate ? 'approx. ' : ''}${fact.metresValue}m`
        : fact.rawValue;
      const provenanceLabel = fact.provenance === 'customer-approximate' ? ' (customer-approximate)'
        : fact.provenance === 'photo-approximate' ? ' (photo-approximate)'
        : fact.provenance === 'photo-supported' ? ' (photo-supported)'
        : ' (customer-stated)';
      factLines.push(`${subjectLabel} ${fact.dimension}: ${valueLabel}${provenanceLabel}`);
    }
    if (factLines.length > 0) {
      lines.push(`Customer measurements: ${factLines.join('; ')}`);
    }
  }

  // ── Risk state — include when not routine ────────────────────────────────
  // Only include when there is a meaningful risk level to report.
  // Never expose internal reasoning labels to the customer — this is for the team.
  if (handoff.riskState && handoff.riskState.level !== 'routine') {
    const levelLabel =
      handoff.riskState.level === 'imminent-danger' ? 'IMMINENT DANGER — immediate safety concern'
      : handoff.riskState.level === 'emergency'     ? 'Emergency — urgent attention required'
      : 'Potential risk — review on site visit';
    const factsNote = handoff.riskState.reasoningFacts.length > 0
      ? ` (${handoff.riskState.reasoningFacts.join('; ')})`
      : '';
    lines.push(`Risk note: ${levelLabel}${factsNote}`);
  }

  return lines.join('\n');
}

// ─── BUILD HANDOFF ────────────────────────────────────────────────────────────

/**
 * Convert a ConversationSession into an AdviserHandoff.
 * Returns null when the session has no useful scope to pass on
 * (no turns, or work is still unknown and no location is known).
 */
export function buildHandoff(session: ConversationSession): AdviserHandoff | null {
  // Nothing to hand off if no turns have been taken
  if (session.turns.length === 0) return null;

  const scope = session.scope;
  const work = session.work;

  // Nothing useful to hand off if work is unknown and no location
  if (work === 'unknown' && !session.locationName) return null;

  const workDescription = work !== 'unknown' ? (WORK_LABELS[work] || null) : null;

  const partial: Omit<AdviserHandoff, 'messageText' | 'savedAt'> = {
    workDescription,
    locationName:    session.locationName ?? null,
    propertyAddress: session.knownAddress ?? null,
    buildingType:    scope.buildingType !== 'unknown' ? scope.buildingType : null,
    storeys:         scope.storeys !== 'unknown' ? scope.storeys : null,
    elevations:      scope.elevations.filter(e => e !== 'unknown'),
    accessRoutes:    scope.accessRoutes.filter(r => r !== 'unknown'),
    features:        scope.features.filter(f => f !== 'unknown'),
    semanticFacts:   session.semanticFacts.filter(f => f.subject !== 'general'),
    riskState:       session.riskState.level !== 'routine' ? session.riskState : null,
  };

  const messageText = buildMessageText(partial);

  // If nothing produced any text, don't hand off
  if (!messageText) return null;

  return {
    ...partial,
    messageText,
    savedAt: Date.now(),
  };
}

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────────

function isStorageAvailable(type: 'sessionStorage' | 'localStorage'): boolean {
  try {
    const s = window[type];
    const test = '__asc_hoff_test__';
    s.setItem(test, '1');
    s.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

/**
 * Persist the handoff derived from the current session.
 * Silent no-op in SSR or when storage is unavailable.
 * Clears the handoff key if the session produces no useful scope.
 */
export function saveHandoff(session: ConversationSession): void {
  if (typeof window === 'undefined') return;
  const handoff = buildHandoff(session);
  try {
    if (!handoff) {
      clearHandoff();
      return;
    }
    const serialized = JSON.stringify(handoff);
    if (isStorageAvailable('sessionStorage')) {
      window.sessionStorage.setItem(HANDOFF_KEY, serialized);
    }
  } catch {
    // Storage quota exceeded or other error — fail silently
  }
}

/**
 * Load the current handoff from sessionStorage.
 * Returns null if nothing is stored or storage is unavailable.
 */
export function loadHandoff(): AdviserHandoff | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!isStorageAvailable('sessionStorage')) return null;
    const raw = window.sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdviserHandoff;
  } catch {
    return null;
  }
}

/**
 * Clear the handoff from sessionStorage.
 */
export function clearHandoff(): void {
  if (typeof window === 'undefined') return;
  try {
    if (isStorageAvailable('sessionStorage')) {
      window.sessionStorage.removeItem(HANDOFF_KEY);
    }
  } catch {
    // Fail silently
  }
}
