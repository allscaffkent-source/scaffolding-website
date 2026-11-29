/**
 * Regulatory State — Operational and Regulatory Requirements Tracking
 *
 * Tracks regulatory and operational requirements that may apply to a
 * scaffolding job. These are identified from natural language and recorded
 * for transparency and handover.
 *
 * PRINCIPLES:
 * - Never claim a regulatory requirement is satisfied unless there is
 *   genuine evidence of approval or consent.
 * - Never claim a requirement does NOT apply unless there is genuine
 *   evidence it is not needed.
 * - Uncertain requirements remain uncertain.
 * - ASK IT identifies requirements — it does not provide legal advice.
 * - ASK IT never declares a scaffold safe, compliant, or ready for use
 *   solely because a software state has changed.
 * - Physical/site verification and appropriate human procedures remain
 *   authoritative.
 *
 * REGULATORY ITEMS COVERED:
 * - Highway licence (scaffold on public highway)
 * - Neighbour consent (scaffold on or over neighbour's property)
 * - Council permit (local authority permission)
 * - Pavement licence (scaffold over pavement)
 * - Listed building consent (work on listed buildings)
 * - Party wall notice (work affecting party wall)
 * - Traffic management plan (road/lane closure)
 * - Temporary works design (complex structures)
 *
 * No external dependencies. No npm packages.
 */

// ─── REGULATORY ITEM TYPES ────────────────────────────────────────────────────

/**
 * The type of regulatory or operational requirement.
 */
export type RegulatoryItemType =
  | 'highway-licence'
  | 'neighbour-consent'
  | 'council-permit'
  | 'pavement-licence'
  | 'listed-building-consent'
  | 'party-wall-notice'
  | 'traffic-management-plan'
  | 'temporary-works-design'
  | 'other';

/**
 * The status of a regulatory item.
 *
 * - 'identified'    — requirement identified, not yet actioned
 * - 'in-progress'   — application or process underway
 * - 'approved'      — requirement satisfied / consent obtained
 * - 'refused'       — application refused
 * - 'not-required'  — confirmed not required for this job
 * - 'unknown'       — status not yet established
 */
export type RegulatoryItemStatus =
  | 'identified'
  | 'in-progress'
  | 'approved'
  | 'refused'
  | 'not-required'
  | 'unknown';

/**
 * A single regulatory or operational requirement.
 *
 * Never invented — only created when genuine evidence of a requirement exists.
 */
export interface RegulatoryItem {
  /** Stable identifier */
  id: string;
  /** The type of requirement */
  type: RegulatoryItemType;
  /** Plain-English description of this requirement */
  description: string;
  /** Current status */
  status: RegulatoryItemStatus;
  /**
   * Whether this requirement could block the job from proceeding.
   * null = not yet assessed.
   */
  couldBlockJob: boolean | null;
  /**
   * The turn index at which this requirement was identified.
   */
  identifiedAtTurn: number;
  /**
   * The turn index at which the status last changed.
   */
  statusChangedAtTurn: number;
  /**
   * Any notes about this requirement.
   * e.g. "customer mentioned neighbour has already agreed verbally"
   */
  notes: string | null;
}

/**
 * The full regulatory state for a job.
 */
export interface RegulatoryState {
  /** All identified regulatory requirements */
  items: RegulatoryItem[];
}

// ─── DETECTION PATTERNS ───────────────────────────────────────────────────────

/**
 * Patterns for detecting regulatory requirements from natural language.
 */
const REGULATORY_PATTERNS: ReadonlyArray<{
  type: RegulatoryItemType;
  patterns: RegExp[];
  description: string;
  couldBlockJob: boolean;
}> = [
  {
    type: 'highway-licence',
    patterns: [
      /\b(highway|public highway|road|street)\b.{0,30}\b(licence|license|permit|permission|scaffold)\b/i,
      /\b(scaffold(ing)?)\b.{0,30}\b(on|over|across)\b.{0,20}\b(road|street|highway|public highway|carriageway)\b/i,
      /\b(highway licence|highway license|s50|section 50)\b/i,
    ],
    description: 'Highway licence required — scaffold on or over public highway.',
    couldBlockJob: true,
  },
  {
    type: 'pavement-licence',
    patterns: [
      /\b(pavement|footpath|footway|public footway)\b.{0,30}\b(licence|license|permit|scaffold)\b/i,
      /\b(scaffold(ing)?)\b.{0,30}\b(on|over|across)\b.{0,20}\b(pavement|footpath|footway)\b/i,
      /\b(pavement licence|pavement license)\b/i,
    ],
    description: 'Pavement licence required — scaffold over public pavement.',
    couldBlockJob: true,
  },
  {
    type: 'neighbour-consent',
    patterns: [
      /\b(neighbour|next door|adjacent property|adjoining property)\b.{0,40}\b(consent|permission|agree|allow|access)\b/i,
      /\b(scaffold(ing)?)\b.{0,40}\b(on|over|across|onto)\b.{0,20}\b(neighbour|next door|adjacent|adjoining)\b/i,
      /\b(need(s?) (neighbour|next door|their) (permission|consent|agreement|access))\b/i,
      /\b(neighbour'?s (land|property|garden|wall|roof))\b/i,
    ],
    description: 'Neighbour consent required — scaffold on or over neighbouring property.',
    couldBlockJob: true,
  },
  {
    type: 'council-permit',
    patterns: [
      /\b(council|local authority|planning)\b.{0,30}\b(permit|permission|consent|approval)\b/i,
      /\b(planning permission|planning consent|planning approval)\b/i,
      /\b(council permit|council permission|council approval)\b/i,
    ],
    description: 'Council permit or planning permission may be required.',
    couldBlockJob: true,
  },
  {
    type: 'listed-building-consent',
    patterns: [
      /\b(listed building|grade (i|ii|one|two)|heritage building|conservation area)\b/i,
      /\b(listed building consent|heritage consent|conservation area consent)\b/i,
    ],
    description: 'Listed building or heritage consent may be required.',
    couldBlockJob: true,
  },
  {
    type: 'party-wall-notice',
    patterns: [
      /\b(party wall|party wall notice|party wall agreement|party wall act)\b/i,
      /\b(shared wall|dividing wall|boundary wall)\b.{0,30}\b(notice|agreement|surveyor)\b/i,
    ],
    description: 'Party wall notice may be required.',
    couldBlockJob: false,
  },
  {
    type: 'traffic-management-plan',
    patterns: [
      /\b(traffic management|traffic control|road closure|lane closure|stop.?go|banksman)\b/i,
      /\b(traffic management plan|TMP|traffic control plan)\b/i,
    ],
    description: 'Traffic management plan required.',
    couldBlockJob: true,
  },
  {
    type: 'temporary-works-design',
    patterns: [
      /\b(temporary works design|TWD|temporary works coordinator|TWC)\b/i,
      /\b(structural design|engineer(ing)? design|design check|design certificate)\b.{0,30}\b(scaffold|scaffolding|structure)\b/i,
      /\b(complex (scaffold|scaffolding|structure)|bespoke (scaffold|scaffolding|structure))\b/i,
    ],
    description: 'Temporary works design required — specialist design needed.',
    couldBlockJob: true,
  },
];

// ─── DETECTION ────────────────────────────────────────────────────────────────

/**
 * Detect regulatory requirements from natural language text.
 *
 * Returns an array of RegulatoryItem records for each requirement detected.
 * Returns an empty array when no requirements are detected.
 *
 * Never invents requirements — only detects from genuine signals.
 */
export function detectRegulatoryRequirements(
  text: string,
  turnIndex: number,
  existingItems: RegulatoryItem[],
): RegulatoryItem[] {
  const newItems: RegulatoryItem[] = [];
  const existingTypes = new Set(existingItems.map(i => i.type));

  for (const def of REGULATORY_PATTERNS) {
    // Don't add duplicates
    if (existingTypes.has(def.type)) continue;

    const matched = def.patterns.some(p => p.test(text));
    if (!matched) continue;

    const id = `reg-${def.type}-${turnIndex}`;
    newItems.push({
      id,
      type: def.type,
      description: def.description,
      status: 'identified',
      couldBlockJob: def.couldBlockJob,
      identifiedAtTurn: turnIndex,
      statusChangedAtTurn: turnIndex,
      notes: null,
    });
  }

  return newItems;
}

// ─── STATE MANAGEMENT ─────────────────────────────────────────────────────────

/**
 * Create an empty regulatory state.
 */
export function createRegulatoryState(): RegulatoryState {
  return { items: [] };
}

/**
 * Update the status of a regulatory item.
 *
 * Returns a new item — never mutates the original.
 */
export function updateRegulatoryItemStatus(
  item: RegulatoryItem,
  newStatus: RegulatoryItemStatus,
  atTurn: number,
  notes?: string,
): RegulatoryItem {
  return {
    ...item,
    status: newStatus,
    statusChangedAtTurn: atTurn,
    notes: notes ?? item.notes,
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Return all regulatory items that could block the job.
 */
export function getBlockingRegulatoryItems(state: RegulatoryState): RegulatoryItem[] {
  return state.items.filter(
    i => i.couldBlockJob === true && i.status !== 'approved' && i.status !== 'not-required',
  );
}

/**
 * Return all regulatory items that are still open (not approved or not-required).
 */
export function getOpenRegulatoryItems(state: RegulatoryState): RegulatoryItem[] {
  return state.items.filter(
    i => i.status !== 'approved' && i.status !== 'not-required',
  );
}

/**
 * Return whether any blocking regulatory items are unresolved.
 */
export function hasBlockingRegulatoryIssues(state: RegulatoryState): boolean {
  return getBlockingRegulatoryItems(state).length > 0;
}

/**
 * Build a plain-English summary of the regulatory state.
 *
 * Used for handover summaries and transparency responses.
 */
export function describeRegulatoryState(state: RegulatoryState): string {
  if (state.items.length === 0) return 'No regulatory requirements identified.';

  const lines: string[] = ['Regulatory requirements identified:'];
  for (const item of state.items) {
    const statusLabel = item.status === 'identified' ? 'pending'
      : item.status === 'in-progress' ? 'in progress'
      : item.status === 'approved' ? 'approved'
      : item.status === 'refused' ? 'REFUSED'
      : item.status === 'not-required' ? 'not required'
      : 'unknown';

    const blocking = item.couldBlockJob ? ' [could block job]' : '';
    lines.push(`  - ${item.description} [${statusLabel}]${blocking}`);
  }

  return lines.join('\n');
}

/**
 * Build a plain-English advisory note about regulatory requirements.
 *
 * Returns null when no open requirements exist.
 */
export function buildRegulatoryAdvisoryNote(state: RegulatoryState): string | null {
  const open = getOpenRegulatoryItems(state);
  if (open.length === 0) return null;

  const blocking = open.filter(i => i.couldBlockJob === true);
  const nonBlocking = open.filter(i => i.couldBlockJob !== true);

  const parts: string[] = [];

  if (blocking.length > 0) {
    const types = blocking.map(i => friendlyRegulatoryType(i.type)).join(', ');
    parts.push(
      `This job may require: ${types}. ` +
      `These need to be in place before work can proceed.`
    );
  }

  if (nonBlocking.length > 0) {
    const types = nonBlocking.map(i => friendlyRegulatoryType(i.type)).join(', ');
    parts.push(`You may also need to consider: ${types}.`);
  }

  return parts.join(' ');
}

/** Return a friendly display name for a regulatory item type */
function friendlyRegulatoryType(type: RegulatoryItemType): string {
  switch (type) {
    case 'highway-licence':          return 'a highway licence';
    case 'pavement-licence':         return 'a pavement licence';
    case 'neighbour-consent':        return 'neighbour consent';
    case 'council-permit':           return 'a council permit';
    case 'listed-building-consent':  return 'listed building consent';
    case 'party-wall-notice':        return 'a party wall notice';
    case 'traffic-management-plan':  return 'a traffic management plan';
    case 'temporary-works-design':   return 'a temporary works design';
    case 'other':                    return 'additional permissions';
  }
}
