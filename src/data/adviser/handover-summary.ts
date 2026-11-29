/**
 * Handover Summary
 *
 * Produces a structured plain-English summary of the full project ledger
 * for human handover and for the homeowner project dashboard view.
 *
 * PRINCIPLES:
 * - Never invent information. Only report what is genuinely known.
 * - Preserve provenance. Preserve uncertainty. Preserve disputed information.
 * - The homeowner is always a first-class participant.
 * - The summary is the authoritative record of what happened and when.
 * - All amounts are reported exactly as stated — never converted or rounded.
 *
 * DESIGN:
 * buildHandoverSummary() is a pure function. It reads from the session and
 * returns a structured HandoverSummary object. It does not mutate the session.
 *
 * No external dependencies. No npm packages.
 */

import type { ConversationSession } from './conversation-context';
import type { VariationRecord } from './variation-engine';
import type { HirePeriod } from './hire-period';
import type { ProjectPaymentState, ProjectProgressState, ScopeChangeRecord } from './project-state';
import type { OriginalScopeSnapshot } from './original-scope';
import type { ContradictionRecord } from './contradiction-detector';
import type { RegulatoryState } from './regulatory-state';
import type { RevenueLeakageFlag } from './revenue-leakage';
import type { MultiTradeProjectState } from './project-brain-types';
import { buildProjectSummary } from './project-brain';
import { buildAuditSummary } from './audit-log';
import { getOpenPendingItems } from './async-continuation';

// ─── HANDOVER SUMMARY TYPES ───────────────────────────────────────────────────

/**
 * The full structured handover summary for a conversation / project.
 *
 * Used for:
 * - Human handover (passing to a person who will take over the conversation)
 * - Homeowner project dashboard view
 * - Audit and accountability trail
 */
export interface HandoverSummary {
  /** When this summary was generated (ISO 8601) */
  generatedAt: string | null;

  /** ── SCOPE ── */
  scope: ScopeSummary;

  /** ── ORIGINAL SCOPE (at point of first price request) ── */
  originalScope: OriginalScopeSummary | null;

  /** ── VARIATIONS ── */
  variations: VariationSummary[];

  /** ── HIRE PERIOD ── */
  hirePeriod: HirePeriodSummary | null;

  /** ── PAYMENTS ── */
  payments: PaymentSummary | null;

  /** ── PROGRESS ── */
  progress: ProgressSummary | null;

  /** ── SCOPE CHANGES ── */
  scopeChanges: ScopeChangeSummary[];

  /** ── CONTRADICTIONS ── */
  contradictions: ContradictionSummary[];

  /** ── REGULATORY REQUIREMENTS ── */
  regulatory: RegulatorySummary;

  /** ── OPEN ITEMS ── */
  openItems: OpenItem[];

  /** ── MULTI-TRADE PROJECT BRAIN (when active) ── */
  projectBrain: ProjectBrainSummary | null;

  /** ── AUDIT TRAIL ── */
  auditTrail: string;

  /** ── PLAIN-ENGLISH NARRATIVE ── */
  narrative: string;
}

export interface ScopeSummary {
  workDescription: string | null;
  buildingType: string;
  storeys: string;
  elevations: string[];
  accessRoutes: string[];
  features: string[];
  location: string | null;
  address: string | null;
  timescale: string;
  occupiedStatus: string;
  siteType: string;
}

export interface OriginalScopeSummary {
  capturedAtTurn: number;
  workDescription: string | null;
  buildingType: string;
  storeys: string;
  elevations: string[];
  features: string[];
}

export interface VariationSummary {
  id: string;
  description: string;
  status: string;
  couldAffectPrice: boolean | null;
  requestedAtTurn: number;
  resolvedAtTurn: number | null;
}

export interface HirePeriodSummary {
  status: string;
  plannedDuration: string | null;
  startDate: string | null;
  endDate: string | null;
  extensionRequested: boolean;
  extensionAgreed: boolean | null;
  strikingRequested: boolean;
}

export interface PaymentSummary {
  totalAgreedPrice: string | null;
  totalPriceProvenance: string;
  formalQuoteProvided: boolean | null;
  terms: PaymentTermSummary[];
  customerNotes: string[];
}

export interface PaymentTermSummary {
  id: string;
  type: string;
  description: string;
  amount: string | null;
  amountProvenance: string;
  status: string;
  whenDue: string | null;
}

export interface ProgressSummary {
  currentStageSummary: string | null;
  completedItems: string[];
  inProgressItems: string[];
  notStartedItems: string[];
  disputedItems: string[];
}

export interface ScopeChangeSummary {
  id: string;
  type: string;
  description: string;
  couldAffectPrice: boolean | null;
  agreedWithTrade: boolean | null;
  recordedAtTurn: number;
}

export interface ContradictionSummary {
  field: string;
  firstValue: string;
  secondValue: string;
  resolved: boolean;
}

export interface RegulatorySummary {
  items: RegulatoryItemSummary[];
}

export interface RegulatoryItemSummary {
  type: string;
  status: string;
  notes: string | null;
}

export interface OpenItem {
  category: 'variation' | 'contradiction' | 'regulatory' | 'revenue-leakage' | 'programme-risk' | 'async-continuation';
  description: string;
  urgent: boolean;
}

export interface ProjectBrainSummary {
  projectName: string;
  programmeStatus: string;
  overallStatusLine: string;
  participantCount: number;
  taskCount: number;
  completedTaskCount: number;
  openIssueCount: number;
  homeownerAlerts: string[];
  actionsRequired: string[];
  completed: string[];
  today: string[];
  next: string[];
  dependencies: string[];
}

// ─── MAIN FUNCTION ────────────────────────────────────────────────────────────

/**
 * Build a full handover summary from a conversation session.
 *
 * Pure function — does not mutate the session.
 * Returns a structured HandoverSummary object.
 */
export function buildHandoverSummary(session: ConversationSession): HandoverSummary {
  const scope = buildScopeSummary(session);
  const originalScope = buildOriginalScopeSummary(session.originalScope);
  const variations = buildVariationsSummary(session.variations ?? []);
  const hirePeriod = buildHirePeriodSummary(session.hirePeriod);
  const payments = buildPaymentSummary(session.paymentState);
  const progress = buildProgressSummary(session.progressState);
  const scopeChanges = buildScopeChangesSummary(session.scopeChanges ?? []);
  const contradictions = buildContradictionsSummary(session.contradictions ?? []);
  const regulatory = buildRegulatorySummary(session.regulatoryState);
  const openItems = buildOpenItems(session);
  const projectBrain = session.projectBrain
    ? buildProjectBrainSummary(session.projectBrain)
    : null;
  const auditTrail = buildAuditSummary(session.auditLog);
  const narrative = buildNarrative(session, scope, variations, hirePeriod, projectBrain);

  return {
    generatedAt: typeof Date !== 'undefined' ? new Date().toISOString() : null,
    scope,
    originalScope,
    variations,
    hirePeriod,
    payments,
    progress,
    scopeChanges,
    contradictions,
    regulatory,
    openItems,
    projectBrain,
    auditTrail,
    narrative,
  };
}

// ─── SECTION BUILDERS ─────────────────────────────────────────────────────────

function buildScopeSummary(session: ConversationSession): ScopeSummary {
  const s = session.scope;
  return {
    workDescription: session.work !== 'unknown' ? session.work : null,
    buildingType:    s.buildingType,
    storeys:         s.storeys,
    elevations:      s.elevations,
    accessRoutes:    s.accessRoutes,
    features:        s.features,
    location:        session.locationName,
    address:         session.knownAddress,
    timescale:       s.timescale,
    occupiedStatus:  s.occupiedStatus,
    siteType:        s.siteType,
  };
}

function buildOriginalScopeSummary(
  snap: OriginalScopeSnapshot | null,
): OriginalScopeSummary | null {
  if (!snap) return null;
  return {
    capturedAtTurn:  snap.capturedAtTurn,
    workDescription: snap.work !== 'unknown' ? snap.work : null,
    buildingType:    snap.scope.buildingType,
    storeys:         snap.scope.storeys,
    elevations:      snap.scope.elevations,
    features:        snap.scope.features,
  };
}

function buildVariationsSummary(variations: VariationRecord[]): VariationSummary[] {
  return variations.map(v => ({
    id:               v.id,
    description:      v.description,
    status:           v.status,
    couldAffectPrice: v.couldAffectPrice,
    requestedAtTurn:  v.requestedAtTurn,
    resolvedAtTurn:   v.resolvedAtTurn ?? null,
  }));
}

function buildHirePeriodSummary(hirePeriod: HirePeriod | null): HirePeriodSummary | null {
  if (!hirePeriod) return null;
  return {
    status:             hirePeriod.status,
    plannedDuration:    hirePeriod.plannedDuration,
    startDate:          hirePeriod.startDate,
    endDate:            hirePeriod.endDate,
    extensionRequested: hirePeriod.extensionRequested,
    extensionAgreed:    hirePeriod.extensionAgreed,
    strikingRequested:  hirePeriod.strikingRequested,
  };
}

function buildPaymentSummary(
  paymentState: ProjectPaymentState | null,
): PaymentSummary | null {
  if (!paymentState) return null;
  return {
    totalAgreedPrice:      paymentState.totalAgreedPrice,
    totalPriceProvenance:  paymentState.totalPriceProvenance,
    formalQuoteProvided:   paymentState.formalQuoteProvided,
    customerNotes:         paymentState.customerNotes,
    terms: paymentState.terms.map(t => ({
      id:               t.id,
      type:             t.type,
      description:      t.description,
      amount:           t.amount,
      amountProvenance: t.amountProvenance,
      status:           t.status,
      whenDue:          t.whenDue,
    })),
  };
}

function buildProgressSummary(
  progressState: ProjectProgressState | null,
): ProgressSummary | null {
  if (!progressState) return null;
  return {
    currentStageSummary: progressState.currentStageSummary,
    completedItems:   progressState.items.filter(i => i.status === 'completed').map(i => i.description),
    inProgressItems:  progressState.items.filter(i => i.status === 'in-progress').map(i => i.description),
    notStartedItems:  progressState.items.filter(i => i.status === 'not-started').map(i => i.description),
    disputedItems:    progressState.items.filter(i => i.status === 'disputed').map(i => i.description),
  };
}

function buildScopeChangesSummary(changes: ScopeChangeRecord[]): ScopeChangeSummary[] {
  return changes.map(c => ({
    id:               c.id,
    type:             c.type,
    description:      c.description,
    couldAffectPrice: c.couldAffectPrice,
    agreedWithTrade:  c.agreedWithTrade,
    recordedAtTurn:   c.recordedAtTurn,
  }));
}

function buildContradictionsSummary(
  contradictions: ContradictionRecord[],
): ContradictionSummary[] {
  return contradictions.map(c => ({
    field:        c.field,
    firstValue:   c.firstValue,
    secondValue:  c.secondValue,
    resolved:     c.resolved,
  }));
}

function buildRegulatorySummary(regulatoryState: RegulatoryState): RegulatorySummary {
  return {
    items: (regulatoryState?.items ?? []).map(item => ({
      type:   item.type,
      status: item.status,
      notes:  item.notes ?? null,
    })),
  };
}

function buildOpenItems(session: ConversationSession): OpenItem[] {
  const items: OpenItem[] = [];

  // Pending variations
  for (const v of session.variations ?? []) {
    if (v.status === 'new-request' || v.status === 'proposed' || v.status === 'clarification-required') {
      items.push({
        category:    'variation',
        description: `Variation pending: ${v.description} (status: ${v.status})`,
        urgent:      false,
      });
    }
  }

  // Unresolved contradictions
  for (const c of session.contradictions ?? []) {
    if (!c.resolved) {
      items.push({
        category:    'contradiction',
        description: `Contradiction on "${c.field}": "${c.firstValue}" vs "${c.secondValue}"`,
        urgent:      false,
      });
    }
  }

  // Regulatory items not yet confirmed
  for (const r of session.regulatoryState?.items ?? []) {
    if (r.status !== 'confirmed' && r.status !== 'not-required') {
      items.push({
        category:    'regulatory',
        description: `Regulatory item pending: ${r.type} (status: ${r.status})`,
        urgent:      r.status === 'required',
      });
    }
  }

  // Revenue leakage flags
  for (const f of session.revenueLeakageFlags ?? []) {
    if (!f.resolved) {
      items.push({
        category:    'revenue-leakage',
        description: `Revenue leakage risk: ${f.description}`,
        urgent:      false,
      });
    }
  }

  // Programme risks (from project brain)
  if (session.projectBrain) {
    for (const dep of session.projectBrain.dependencies) {
      if (dep.riskFlagged && dep.status !== 'met') {
        items.push({
          category:    'programme-risk',
          description: `Programme risk: ${dep.description}`,
          urgent:      dep.status === 'blocked',
        });
      }
    }
  }

  // Async continuation — items awaiting follow-up from customer, trade, or third party
  const pendingAsync = getOpenPendingItems(session.asyncContinuation ?? { items: [], nextSequence: 0 });
  for (const item of pendingAsync) {
    items.push({
      category:    'async-continuation',
      description: `Awaiting: ${item.description} (expected from: ${item.expectedFrom})`,
      urgent:      false,
    });
  }

  return items;
}

function buildProjectBrainSummary(
  projectBrain: MultiTradeProjectState,
): ProjectBrainSummary {
  const summary = buildProjectSummary(projectBrain);
  return {
    projectName:        summary.projectName,
    programmeStatus:    summary.programmeStatus,
    overallStatusLine:  summary.overallStatusLine,
    participantCount:   projectBrain.participants.length,
    taskCount:          projectBrain.tasks.length,
    completedTaskCount: projectBrain.tasks.filter(t => t.status === 'completed').length,
    openIssueCount:     projectBrain.issues.filter(i => !i.resolved).length,
    homeownerAlerts:    summary.homeownerAlerts,
    actionsRequired:    summary.actionsRequired.map(a => `${a.action} (${a.reason})`),
    completed:          summary.completed,
    today:              summary.today,
    next:               summary.next,
    dependencies:       summary.dependencies.map(d =>
      `${d.description} [${d.status}${d.isRisk ? ' — RISK' : ''}]`
    ),
  };
}

// ─── NARRATIVE ────────────────────────────────────────────────────────────────

/**
 * Build a plain-English narrative of the conversation / project.
 *
 * This is the human-readable summary for handover.
 * Never invents information.
 */
function buildNarrative(
  session: ConversationSession,
  scope: ScopeSummary,
  variations: VariationSummary[],
  hirePeriod: HirePeriodSummary | null,
  projectBrain: ProjectBrainSummary | null,
): string {
  const lines: string[] = [];

  lines.push('HANDOVER SUMMARY');
  lines.push('');

  // Scope
  lines.push('SCOPE');
  if (scope.workDescription) lines.push(`  Work: ${scope.workDescription}`);
  if (scope.buildingType !== 'unknown') lines.push(`  Building: ${scope.buildingType}`);
  if (scope.storeys !== 'unknown') lines.push(`  Storeys: ${scope.storeys}`);
  if (scope.elevations.length > 0) lines.push(`  Elevations: ${scope.elevations.join(', ')}`);
  if (scope.features.length > 0) lines.push(`  Features: ${scope.features.join(', ')}`);
  if (scope.location) lines.push(`  Location: ${scope.location}`);
  if (scope.address) lines.push(`  Address: ${scope.address}`);
  if (scope.timescale !== 'unknown') lines.push(`  Timescale: ${scope.timescale}`);
  lines.push('');

  // Variations
  if (variations.length > 0) {
    lines.push('VARIATIONS');
    for (const v of variations) {
      lines.push(`  [${v.status.toUpperCase()}] ${v.description}`);
      if (v.couldAffectPrice === true) lines.push('    → Could affect price');
    }
    lines.push('');
  }

  // Hire period
  if (hirePeriod) {
    lines.push('HIRE PERIOD');
    lines.push(`  Status: ${hirePeriod.status}`);
    if (hirePeriod.plannedDuration) lines.push(`  Duration: ${hirePeriod.plannedDuration}`);
    if (hirePeriod.startDate) lines.push(`  Start: ${hirePeriod.startDate}`);
    if (hirePeriod.endDate) lines.push(`  End: ${hirePeriod.endDate}`);
    if (hirePeriod.extensionRequested) {
      lines.push(`  Extension requested: ${hirePeriod.extensionAgreed === true ? 'agreed' : hirePeriod.extensionAgreed === false ? 'declined' : 'pending'}`);
    }
    if (hirePeriod.strikingRequested) lines.push('  Striking requested');
    lines.push('');
  }

  // Project brain
  if (projectBrain) {
    lines.push('MULTI-TRADE PROJECT');
    lines.push(`  ${projectBrain.projectName}`);
    lines.push(`  Programme: ${projectBrain.overallStatusLine}`);
    lines.push(`  Participants: ${projectBrain.participantCount}`);
    lines.push(`  Tasks: ${projectBrain.completedTaskCount}/${projectBrain.taskCount} completed`);
    if (projectBrain.openIssueCount > 0) {
      lines.push(`  Open issues: ${projectBrain.openIssueCount}`);
    }
    if (projectBrain.today.length > 0) {
      lines.push('  Today:');
      for (const t of projectBrain.today) lines.push(`    - ${t}`);
    }
    if (projectBrain.next.length > 0) {
      lines.push('  Next:');
      for (const t of projectBrain.next) lines.push(`    - ${t}`);
    }
    if (projectBrain.homeownerAlerts.length > 0) {
      lines.push('  Homeowner alerts:');
      for (const a of projectBrain.homeownerAlerts) lines.push(`    ! ${a}`);
    }
    lines.push('');
  }

  // Open items
  const openItems = buildOpenItems(session);
  if (openItems.length > 0) {
    lines.push('OPEN ITEMS');
    for (const item of openItems) {
      lines.push(`  ${item.urgent ? '[URGENT] ' : ''}${item.description}`);
    }
    lines.push('');
  }

  // Turn count
  lines.push(`Conversation turns: ${session.turns.length}`);

  return lines.join('\n');
}
