/**
 * AI Reasoning Layer — Client-side API caller
 *
 * Calls POST /api/adviser/reason with a serialised session snapshot and
 * returns the structured AIReasoningResult.
 *
 * DESIGN PRINCIPLES:
 *   - Never throws. All errors are handled gracefully.
 *   - Returns null (not an error) when the AI layer is unavailable.
 *   - Returns makeUnavailableResult when the API call fails.
 *   - Does NOT modify session state — that is the caller's responsibility.
 *   - The caller decides whether and how to surface the result to the customer.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import type { ConversationSession } from './conversation-context.js';
import type { ConversationTurn } from './conversation-context.js';
import type {
  AIReasoningResult,
  AISessionSnapshot,
} from './ai-reasoning-types.js';
import { makeUnavailableResult } from './ai-reasoning-types.js';

// ─── SESSION → SNAPSHOT ──────────────────────────────────────────────────────

/**
 * Serialises the relevant parts of a ConversationSession into an AISessionSnapshot.
 *
 * Only includes fields the AI needs to reason about the project.
 * Excludes UI state, voice state, and internal processing flags.
 * Excludes Sets (not JSON-serialisable) — converts to arrays.
 */
export function buildSessionSnapshot(
  session: ConversationSession,
  currentInput: string,
  currentTurnIndex: number,
): AISessionSnapshot {
  return {
    turns: session.turns.map(t => ({
      index: t.index,
      rawInput: t.rawInput,
      workDetected: t.result.work,
      scopeDetected: {
        buildingType: t.result.scope.buildingType,
        storeys: t.result.scope.storeys,
        elevations: [...t.result.scope.elevations],
        accessRoutes: [...t.result.scope.accessRoutes],
        features: [...t.result.scope.features],
        roofType: t.result.scope.roofType,
        timescale: t.result.scope.timescale,
        occupiedStatus: t.result.scope.occupiedStatus,
        siteType: t.result.scope.siteType,
      },
      riskLevel: t.result.confidence === 'emergency' ? 'emergency' : 'routine',
      nextQuestionAsked: t.result.nextQuestion?.question ?? null,
    })),
    work: session.work,
    scope: {
      buildingType: session.scope.buildingType,
      storeys: session.scope.storeys,
      elevations: [...session.scope.elevations],
      accessRoutes: [...session.scope.accessRoutes],
      features: [...session.scope.features],
      roofType: session.scope.roofType,
      timescale: session.scope.timescale,
      occupiedStatus: session.scope.occupiedStatus,
      siteType: session.scope.siteType,
    },
    knownAddress: session.knownAddress,
    riskLevel: session.riskState.level,
    riskReasoningFacts: [...session.riskState.reasoningFacts],
    measurementFacts: session.semanticFacts.map(f => ({
      subject: f.subject,
      dimension: f.dimension,
      rawValue: f.rawValue,
      isApproximate: f.isApproximate,
      provenance: f.provenance,
    })),
    contradictions: session.contradictions.map(c => ({
      field: c.field ?? 'unknown',
      description: c.description ?? '',
    })),
    hirePeriod: session.hirePeriod
      ? {
          status: session.hirePeriod.status,
          agreedDuration: session.hirePeriod.agreedDuration,
          expectedEndDate: session.hirePeriod.expectedEndDate,
          extensionRequested: session.hirePeriod.extensionRequested,
          extensionDuration: session.hirePeriod.extensionDuration,
        }
      : null,
    customerHasRequestedPrice: session.customerHasRequestedPrice,
    currentInput,
    currentTurnIndex,
  };
}

// ─── API CALL ─────────────────────────────────────────────────────────────────

/**
 * Calls the AI reasoning API and returns the structured result.
 *
 * Returns makeUnavailableResult (not null) on any error, so the caller
 * always gets a valid AIReasoningResult and can check result.available.
 *
 * @param session       The current conversation session (after addTurn has run)
 * @param turn          The turn that was just added
 * @returns             AIReasoningResult — always valid, never throws
 */
export async function callAIReasoning(
  session: ConversationSession,
  turn: ConversationTurn,
): Promise<AIReasoningResult> {
  const turnIndex = turn.index;

  try {
    const snapshot = buildSessionSnapshot(session, turn.rawInput, turnIndex);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 28000);

    let response: Response;
    try {
      response = await fetch('/api/adviser/reason', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snapshot, turnIndex }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      return makeUnavailableResult(turnIndex, `API returned ${response.status}`);
    }

    const data = await response.json() as AIReasoningResult;

    // Basic sanity check — the server always returns a valid shape
    if (typeof data !== 'object' || data === null) {
      return makeUnavailableResult(turnIndex, 'API returned invalid response shape');
    }

    return data;

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const isTimeout = message.includes('abort') || message.includes('timeout');
    return makeUnavailableResult(
      turnIndex,
      isTimeout ? 'AI reasoning request timed out' : `Network error: ${message}`,
    );
  }
}

// ─── RESULT HELPERS ───────────────────────────────────────────────────────────

/**
 * Returns true if the AI result contains any issues of BLOCKING or SIGNIFICANT severity.
 */
export function hasSignificantIssues(result: AIReasoningResult): boolean {
  return result.novelIssues.some(
    i => i.severity === 'BLOCKING' || i.severity === 'SIGNIFICANT',
  );
}

/**
 * Returns all BLOCKING issues from the result.
 */
export function getBlockingIssues(result: AIReasoningResult) {
  return result.novelIssues.filter(i => i.severity === 'BLOCKING');
}

/**
 * Returns a single human-readable summary of the AI's findings.
 * Used for logging and debugging — not for customer-facing output.
 */
export function summariseAIResult(result: AIReasoningResult): string {
  if (!result.available) {
    return `AI reasoning unavailable: ${result.unavailableReason ?? 'unknown reason'}`;
  }
  if (result.novelIssues.length === 0) {
    return `AI reasoning: no novel issues detected (confidence: ${result.overallConfidence})`;
  }
  const blocking = result.novelIssues.filter(i => i.severity === 'BLOCKING').length;
  const significant = result.novelIssues.filter(i => i.severity === 'SIGNIFICANT').length;
  const advisory = result.novelIssues.filter(i => i.severity === 'ADVISORY').length;
  const parts: string[] = [];
  if (blocking > 0) parts.push(`${blocking} BLOCKING`);
  if (significant > 0) parts.push(`${significant} SIGNIFICANT`);
  if (advisory > 0) parts.push(`${advisory} ADVISORY`);
  return `AI reasoning: ${parts.join(', ')} issue(s) detected (confidence: ${result.overallConfidence})`;
}
