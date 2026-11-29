/**
 * Universal Adviser — Session Persistence
 *
 * Serialises and deserialises ConversationSession to/from plain JSON
 * so it can be stored in sessionStorage (active tab) and localStorage
 * (cross-page-load within the same browser session).
 *
 * STORAGE STRATEGY:
 *   sessionStorage  — primary store; survives page navigation within the tab
 *   localStorage    — secondary store; survives tab close/reopen within the
 *                     same browser session (cleared after SESSION_TTL_MS)
 *
 * RULES:
 *   - No external dependencies, no npm packages
 *   - Never store PII beyond what the customer explicitly typed
 *   - TTL: 4 hours — stale sessions are discarded, not restored
 *   - The Set<string> in ConversationSession is serialised as string[]
 *   - Safe to call in SSR context (guards against missing window/storage)
 *
 * Entry points:
 *   saveSession(session)    → void
 *   loadSession()           → ConversationSession | null
 *   clearSession()          → void
 *   serializeSession(s)     → SerializedSession  (plain JSON-safe object)
 *   deserializeSession(raw) → ConversationSession
 */

import {
  emptyScope,
  type WorkCategory,
} from './scaffolder-brain';

import type {
  ConversationSession,
  ConversationTurn,
  ScopeProvenance,
  Provenance,
  CorrectionRecord,
  QuestionState,
} from './conversation-context';

import type { VariationRecord } from './variation-engine';
import type { HirePeriod } from './hire-period';
import type { AuditLog } from './audit-log';
import type { OriginalScopeSnapshot } from './original-scope';
import type { ContradictionRecord } from './contradiction-detector';
import type { RegulatoryState } from './regulatory-state';
import type { AsyncContinuationState } from './async-continuation';
import type { RevenueLeakageFlag } from './revenue-leakage';
import type { MultiTradeProjectState } from './project-brain-types';
import { deserializeDeclaredFacts, createEmptyStore } from './declared-facts';
import type { DeclaredFactsStore } from './provenance';
import type { InterceptionResult } from './interception';
import type { ProjectRecord } from './project-record';

import type { ProjectScope } from './types';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const SESSION_KEY    = 'asc_adviser_session';
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const PROJECT_KEY_PREFIX = 'asc_project_';

// ─── SERIALISED SHAPE ────────────────────────────────────────────────────────

/**
 * Plain JSON-safe representation of ConversationSession.
 * Set<string> → string[], Date → number (epoch ms).
 */
export interface SerializedSession {
  /** Epoch ms when this was saved — used for TTL check */
  savedAt: number;
  turns: SerializedTurn[];
  scope: ProjectScope;
  work: WorkCategory;
  hasLocation: boolean;
  locationName: string | null;
  provenance: ScopeProvenance;
  /** askedFields as plain array */
  askedFields: string[];
  /** emittedNotes as plain array */
  emittedNotes: string[];
  /** dontKnowFields as plain array */
  dontKnowFields: string[];
  /** Whether the customer has explicitly asked for a price on any turn */
  customerHasRequestedPrice: boolean;
  /** Whether the most recent Ask It response was a pricing invitation */
  lastAdviserMessageWasPricingInvitation: boolean;
  /** Whether the customer stated "the side" without specifying left/right */
  sideUnspecified: boolean;
  /** Corrections the customer has made */
  corrections: CorrectionRecord[];
  /** Conflicting field name, if any */
  conflictField: string | null;
  /** Last question asked — for question-answer linking */
  lastQuestion: QuestionState | null;
  // ── New state modules (serialised as plain JSON) ──────────────────────────
  variations: VariationRecord[];
  hirePeriod: HirePeriod | null;
  auditLog: AuditLog;
  originalScope: OriginalScopeSnapshot | null;
  contradictions: ContradictionRecord[];
  regulatoryState: RegulatoryState;
  asyncContinuation: AsyncContinuationState;
  revenueLeakageFlags: RevenueLeakageFlag[];
  /**
   * Multi-trade project brain state.
   * null when no project brain is active.
   * Serialised as plain JSON — safe to store and restore.
   */
  projectBrain: MultiTradeProjectState | null;
  /**
   * Declared/verified fact store.
   * Serialised as plain JSON — safe to store and restore.
   * Absent on sessions serialised before this field existed — deserialise with empty store.
   */
  declaredFacts?: DeclaredFactsStore;
  /**
   * Stable project identifier.
   * null when no project record has been created for this session.
   * Absent on sessions serialised before this field existed — deserialise as null.
   */
  projectId?: string | null;
  /**
   * True once the human-contact message has been shown in this session.
   * Absent on sessions serialised before this field existed — deserialise as false.
   */
  humanContactOffered?: boolean;
}

export interface SerializedTurn {
  index: number;
  rawInput: string;
  resolvedInput: string;
  isTopicReset: boolean;
  resolvedRefs: Array<{ original: string; resolved: string }>;
  /** BrainResult is large — we store only what the UI needs to re-display */
  resultSummary: {
    work: WorkCategory;
    confidence: string;
    nextQuestionField: string | null;
    nextQuestionText: string | null;
    advisoryNotes: string[];
    recommendHumanContact: boolean;
    humanContactReason: string | null;
    jobSummary: string | null;
  };
  /**
   * The exact adviser response text shown to the customer for this turn.
   *
   * Stored verbatim so the restore path (messagesFromSession) can display it
   * without re-running buildAdviserResponse() against the accumulated session
   * state. Re-running buildAdviserResponse() on restore caused the same
   * late-stage response (e.g. pricing invitation) to be generated for every
   * turn where the scope was complete, producing visual message duplication.
   *
   * Empty string on turns serialised before this field existed — those turns
   * fall back to buildAdviserResponse() for backward compatibility.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  adviserText: string;
}

// ─── SERIALISE ────────────────────────────────────────────────────────────────

/**
 * Convert a ConversationSession to a plain JSON-safe object.
 * Safe to pass to JSON.stringify().
 */
export function serializeSession(session: ConversationSession & { sideUnspecified?: boolean }): SerializedSession {
  return {
    savedAt:         Date.now(),
    scope:           session.scope,
    work:            session.work,
    hasLocation:     session.hasLocation,
    locationName:    session.locationName,
    provenance:      session.provenance,
    askedFields:     Array.from(session.askedFields),
    emittedNotes:    Array.from(session.emittedNotes ?? []),
    dontKnowFields:  Array.from(session.dontKnowFields ?? []),
    customerHasRequestedPrice: session.customerHasRequestedPrice ?? false,
    lastAdviserMessageWasPricingInvitation: session.lastAdviserMessageWasPricingInvitation ?? false,
    sideUnspecified: session.sideUnspecified ?? false,
    corrections:     session.corrections ?? [],
    conflictField:   session.conflictField ?? null,
    lastQuestion:    session.lastQuestion ?? null,
    // New state modules
    variations:          session.variations ?? [],
    hirePeriod:          session.hirePeriod ?? null,
    auditLog:            session.auditLog ?? { events: [], nextSequence: 0 },
    originalScope:       session.originalScope ?? null,
    contradictions:      session.contradictions ?? [],
    regulatoryState:     session.regulatoryState ?? { items: [] },
    asyncContinuation:   session.asyncContinuation ?? { items: [], nextSequence: 0 },
    revenueLeakageFlags: session.revenueLeakageFlags ?? [],
    projectBrain:        session.projectBrain ?? null,
    declaredFacts:       session.declaredFacts ?? createEmptyStore(),
    projectId:           session.projectId ?? null,
    humanContactOffered: session.humanContactOffered ?? false,
    turns: session.turns.map(t => ({
      index:        t.index,
      rawInput:     t.rawInput,
      resolvedInput: t.resolvedInput,
      isTopicReset: t.isTopicReset,
      resolvedRefs: t.resolvedRefs,
      adviserText:  t.adviserText ?? '',
      resultSummary: {
        work:                  t.result.work,
        confidence:            t.result.confidence,
        nextQuestionField:     t.result.nextQuestion?.field ?? null,
        nextQuestionText:      t.result.nextQuestion?.question ?? null,
        advisoryNotes:         t.result.advisoryNotes,
        recommendHumanContact: t.result.recommendHumanContact,
        humanContactReason:    t.result.humanContactReason,
        jobSummary:            t.result.jobSummary ?? null,
      },
    })),
  };
}

// ─── DESERIALISE ─────────────────────────────────────────────────────────────

/**
 * Reconstruct a ConversationSession from a serialised object.
 *
 * NOTE: The full BrainResult is not stored — only the summary fields.
 * The turns array is restored for display/history purposes.
 * The session is fully functional for new turns via addTurn().
 */
export function deserializeSession(raw: SerializedSession): ConversationSession & { sideUnspecified: boolean } {
  // Reconstruct turns with stub BrainResults (enough for display + deduplication)
  const turns: ConversationTurn[] = raw.turns.map(t => ({
    index:         t.index,
    rawInput:      t.rawInput,
    resolvedInput: t.resolvedInput,
    isTopicReset:  t.isTopicReset,
    resolvedRefs:  t.resolvedRefs,
    // Verbatim adviser response — empty string on pre-fix sessions (fallback
    // to buildAdviserResponse() in messagesFromSession for those turns).
    adviserText:   t.adviserText ?? '',
    result: {
      work:                  t.resultSummary.work,
      projectTypes:          [],
      accessTarget:          'unknown' as const,
      scope:                 raw.scope, // use final accumulated scope
      missingFields:         [],
      nextQuestion:          t.resultSummary.nextQuestionField
        ? {
            field:    t.resultSummary.nextQuestionField as never,
            question: t.resultSummary.nextQuestionText ?? '',
          }
        : null,
      confidence:            t.resultSummary.confidence as never,
      recommendHumanContact: t.resultSummary.recommendHumanContact,
      humanContactReason:    t.resultSummary.humanContactReason,
      advisoryNotes:         t.resultSummary.advisoryNotes,
      consequences:          [],
      jobSummary:            t.resultSummary.jobSummary ?? null,
    },
  }));

  return {
    turns,
    scope:           raw.scope ?? emptyScope(),
    work:            raw.work ?? 'unknown',
    hasLocation:     raw.hasLocation ?? false,
    locationName:    raw.locationName ?? null,
    provenance:      raw.provenance ?? defaultProvenance(),
    askedFields:     new Set(raw.askedFields ?? []),
    emittedNotes:    new Set(raw.emittedNotes ?? []),
    dontKnowFields:  new Set(raw.dontKnowFields ?? []),
    customerHasRequestedPrice: raw.customerHasRequestedPrice ?? false,
    lastAdviserMessageWasPricingInvitation: raw.lastAdviserMessageWasPricingInvitation ?? false,
    sideUnspecified: raw.sideUnspecified ?? false,
    corrections:     raw.corrections ?? [],
    conflictField:   raw.conflictField ?? null,
    lastQuestion:    raw.lastQuestion ?? null,
    pendingContextualFacts: [],
    // Phase 3 fields — default-safe for sessions serialised before they existed
    semanticFacts:               [],
    photoRequestMade:            false,
    customerOfferedPhotos:       false,
    knownAddress:                null,
    addressNeedsConfirmation:    false,
    addressConfirmed:            false,
    addressRejectedHistory:      Array.isArray((raw as { addressRejectedHistory?: unknown }).addressRejectedHistory)
      ? (raw as { addressRejectedHistory: string[] }).addressRejectedHistory
      : [],
    pendingCustomerQuestion:     null,
    informationProvisionIntent:  null,
    // Risk intelligence — default to routine for pre-existing sessions
    riskState: { level: 'routine' as const, reasoningFacts: [], source: null, evidence: [] },
    // Language intelligence — default to English for pre-existing sessions
    detectedLanguage:      'en' as const,
    preferredLanguage:     'en' as const,
    languageFallbackShown: false,
    // Payment / progress / scope-change — null/empty for pre-existing sessions
    paymentState:  null,
    progressState: null,
    scopeChanges:  [],
    // Variation records and hire period — empty/null for pre-existing sessions
    variations:  raw.variations  ?? [],
    hirePeriod:  raw.hirePeriod  ?? null,
    // New state modules — safe defaults for pre-existing sessions
    auditLog:            raw.auditLog            ?? { events: [], nextSequence: 0 },
    originalScope:       raw.originalScope       ?? null,
    contradictions:      raw.contradictions      ?? [],
    regulatoryState:     raw.regulatoryState     ?? { items: [] },
    asyncContinuation:   raw.asyncContinuation   ?? { items: [], nextSequence: 0 },
    revenueLeakageFlags: raw.revenueLeakageFlags ?? [],
    // Multi-trade project brain — null for pre-existing sessions
    projectBrain: raw.projectBrain ?? null,
    // Declared/verified facts — empty store for pre-existing sessions
    declaredFacts: deserializeDeclaredFacts(raw.declaredFacts),
    // Interception result — recalculated on next addTurn(), null until then
    lastInterceptionResult: null as InterceptionResult | null,
    // Project record link — null for pre-existing sessions
    projectId: raw.projectId ?? null,
    // Human-contact offered flag — false for pre-existing sessions
    humanContactOffered: raw.humanContactOffered ?? false,
    // Epistemic context layer — empty store for pre-existing sessions
    projectItems: (raw as { projectItems?: unknown }).projectItems
      ? (raw as { projectItems: import('./epistemic-context').ProjectItemStore }).projectItems
      : { items: [], proposedChanges: [], nextId: 0 },
    lastEpistemicResult: null,
  };
}

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────────

function isStorageAvailable(type: 'sessionStorage' | 'localStorage'): boolean {
  try {
    const s = window[type];
    const test = '__asc_test__';
    s.setItem(test, '1');
    s.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

/**
 * Save the current session to both sessionStorage and localStorage.
 * Silent no-op in SSR or when storage is unavailable.
 */
export function saveSession(session: ConversationSession & { sideUnspecified?: boolean }): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(serializeSession(session));
    if (isStorageAvailable('sessionStorage')) {
      window.sessionStorage.setItem(SESSION_KEY, serialized);
    }
    if (isStorageAvailable('localStorage')) {
      window.localStorage.setItem(SESSION_KEY, serialized);
    }
  } catch {
    // Storage quota exceeded or other error — fail silently
  }
}

/**
 * Persist a ProjectRecord to localStorage under a stable key.
 * Called alongside saveSession() when a project record is active.
 * Silent no-op in SSR or when storage is unavailable.
 */
export function saveProjectRecord(record: ProjectRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const key = `${PROJECT_KEY_PREFIX}${record.projectId}`;
    const serialized = JSON.stringify(record);
    if (isStorageAvailable('localStorage')) {
      window.localStorage.setItem(key, serialized);
    }
  } catch {
    // Fail silently
  }
}

/**
 * Load a ProjectRecord from localStorage by projectId.
 * Returns null if not found or storage is unavailable.
 */
export function loadProjectRecord(projectId: string): ProjectRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = `${PROJECT_KEY_PREFIX}${projectId}`;
    let raw: string | null = null;
    if (isStorageAvailable('localStorage')) {
      raw = window.localStorage.getItem(key);
    }
    if (!raw) return null;
    return JSON.parse(raw) as ProjectRecord;
  } catch {
    return null;
  }
}

/**
 * Load a session from storage.
 * Prefers sessionStorage (current tab), falls back to localStorage.
 * Returns null if no session exists, storage is unavailable, or the session
 * has expired (> SESSION_TTL_MS old).
 */
export function loadSession(): (ConversationSession & { sideUnspecified: boolean }) | null {
  if (typeof window === 'undefined') return null;
  try {
    let raw: string | null = null;

    if (isStorageAvailable('sessionStorage')) {
      raw = window.sessionStorage.getItem(SESSION_KEY);
    }
    if (!raw && isStorageAvailable('localStorage')) {
      raw = window.localStorage.getItem(SESSION_KEY);
    }
    if (!raw) return null;

    const parsed: SerializedSession = JSON.parse(raw);

    // TTL check
    if (Date.now() - parsed.savedAt > SESSION_TTL_MS) {
      clearSession();
      return null;
    }

    return deserializeSession(parsed);
  } catch {
    return null;
  }
}

/**
 * Clear the stored session from both storage types.
 * Also clears any associated project record.
 */
export function clearSession(): void {
  if (typeof window === 'undefined') return;
  try {
    // Clear session
    if (isStorageAvailable('sessionStorage')) window.sessionStorage.removeItem(SESSION_KEY);
    if (isStorageAvailable('localStorage'))   window.localStorage.removeItem(SESSION_KEY);
    // Clear any project records (scan localStorage for project keys)
    if (isStorageAvailable('localStorage')) {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(PROJECT_KEY_PREFIX)) keysToRemove.push(k);
      }
      for (const k of keysToRemove) window.localStorage.removeItem(k);
    }
  } catch {
    // Fail silently
  }
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function defaultProvenance(): ScopeProvenance {
  const u: Provenance = 'unknown';
  return {
    buildingType: u, storeys: u, elevations: u,
    accessRoutes: u, features: u, location: u, workType: u,
  };
}
