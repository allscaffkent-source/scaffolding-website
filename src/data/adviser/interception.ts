/**
 * Human-in-the-Loop Interception
 *
 * Formalises the conditions under which the Brain should NOT make the
 * final decision and must instead escalate to a human.
 *
 * PRINCIPLES (Principle 10):
 * - The Brain must know when it should NOT make the final decision.
 * - Interception is classified by reason so the appropriate escalation
 *   path can be chosen.
 * - The Brain preserves the issue and escalates — it never guesses.
 * - Interception is deterministic: given the same session state, the
 *   same interception result is always produced.
 * - No external dependencies. No npm packages. Pure functions.
 *
 * INTERCEPTION REASONS:
 *   'unresolved-conflict'       — two pieces of information cannot both be true
 *   'insufficient-authority'    — the source does not have authority to make this change
 *   'financial-consequence'     — significant financial impact requiring human sign-off
 *   'safety-critical'           — safety-related decision that must not be automated
 *   'disputed-information'      — two participants disagree and neither is authoritative
 *   'low-confidence-consequential' — low-confidence change with significant downstream impact
 *   'outside-established-rules' — the situation falls outside the Brain's known rules
 *
 * USAGE:
 *   const result = evaluateInterception(session, turnIndex);
 *   if (result.shouldIntercept) {
 *     // Do not apply the proposed change to verified state.
 *     // Surface result.reasons to the appropriate escalation path.
 *   }
 */

import type { ConversationSession } from './conversation-context';
import { getOpenConflicts } from './declared-facts';
import { getOpenContradictions } from './contradiction-detector';
import { getOpenIssues } from './project-brain';

// ─── INTERCEPTION REASON ──────────────────────────────────────────────────────

/**
 * The classified reason why interception is required.
 *
 * Each reason maps to a different escalation path:
 *   'unresolved-conflict'          → surface to customer for clarification
 *   'insufficient-authority'       → route to authoritative participant
 *   'financial-consequence'        → require explicit human sign-off
 *   'safety-critical'              → immediate human review required
 *   'disputed-information'         → route to both parties for resolution
 *   'low-confidence-consequential' → flag for review before committing
 *   'outside-established-rules'    → route to human for judgement
 */
export type InterceptionReason =
  | 'unresolved-conflict'
  | 'insufficient-authority'
  | 'financial-consequence'
  | 'safety-critical'
  | 'disputed-information'
  | 'low-confidence-consequential'
  | 'outside-established-rules';

// ─── INTERCEPTION TRIGGER ─────────────────────────────────────────────────────

/**
 * A single interception trigger — one reason why the Brain should not
 * make the final decision on this turn.
 */
export interface InterceptionTrigger {
  /**
   * The classified reason for this interception.
   */
  reason: InterceptionReason;

  /**
   * Plain-English description of why interception is required.
   * Factual — never accusatory.
   */
  description: string;

  /**
   * The severity of this interception.
   *
   * 'blocking'  — the Brain must not proceed without human input.
   * 'advisory'  — the Brain can proceed but should flag the issue.
   */
  severity: 'blocking' | 'advisory';

  /**
   * The ID of the related conflict, contradiction, or issue, if any.
   * null when not applicable.
   */
  relatedId: string | null;
}

// ─── INTERCEPTION RESULT ──────────────────────────────────────────────────────

/**
 * The result of evaluating whether human-in-the-loop interception is required.
 */
export interface InterceptionResult {
  /**
   * Whether the Brain should intercept and escalate to a human.
   * true when any blocking trigger is present.
   */
  shouldIntercept: boolean;

  /**
   * All triggers that contributed to this result.
   * Empty when no interception is required.
   */
  triggers: InterceptionTrigger[];

  /**
   * The highest-severity trigger, if any.
   * null when no triggers are present.
   */
  primaryTrigger: InterceptionTrigger | null;

  /**
   * Whether any blocking triggers are present.
   */
  hasBlockingTrigger: boolean;

  /**
   * Whether any advisory triggers are present.
   */
  hasAdvisoryTrigger: boolean;
}

// ─── EVALUATION ───────────────────────────────────────────────────────────────

/**
 * Evaluate whether human-in-the-loop interception is required for the
 * current session state.
 *
 * Checks all known interception conditions in priority order:
 *   1. Safety-critical risk state (blocking)
 *   2. Open provenance conflicts (blocking)
 *   3. Open contradictions (blocking)
 *   4. Open project brain issues (blocking)
 *   5. Revenue leakage flags with unresolved price impact (advisory)
 *   6. Unresolved variations with price impact (advisory)
 *
 * Returns a structured result — never throws.
 * Pure function — does not mutate the session.
 *
 * @param session    The current conversation session
 * @param turnIndex  The current turn index
 */
export function evaluateInterception(
  session: ConversationSession,
  // turnIndex is part of the public API for future time-based rules
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _turnIndex: number,
): InterceptionResult {
  const triggers: InterceptionTrigger[] = [];

  // ── 1. Safety-critical risk state ────────────────────────────────────────────
  if (
    session.riskState.level === 'imminent-danger' ||
    session.riskState.level === 'emergency'
  ) {
    triggers.push({
      reason: 'safety-critical',
      description:
        `Risk level is "${session.riskState.level}". ` +
        `Human review required before proceeding. ` +
        `Evidence: ${session.riskState.evidence.join('; ') || 'none recorded'}.`,
      severity: 'blocking',
      relatedId: null,
    });
  }

  // ── 2. Open provenance conflicts (declared-facts system) ─────────────────────
  const openProvenanceConflicts = getOpenConflicts(session.declaredFacts);
  for (const conflict of openProvenanceConflicts) {
    triggers.push({
      reason: 'unresolved-conflict',
      description: conflict.description,
      severity: 'blocking',
      relatedId: conflict.id,
    });
  }

  // ── 3. Open contradictions (contradiction-detector system) ───────────────────
  const openContradictions = getOpenContradictions(session.contradictions);
  for (const contradiction of openContradictions) {
    triggers.push({
      reason: 'disputed-information',
      description:
        `Contradiction on "${contradiction.field}": ` +
        `"${contradiction.firstValue}" vs "${contradiction.secondValue}". ` +
        `Human clarification required.`,
      severity: 'blocking',
      relatedId: contradiction.id,
    });
  }

  // ── 4. Open project brain issues ─────────────────────────────────────────────
  if (session.projectBrain !== null) {
    const openIssues = getOpenIssues(session.projectBrain);
    for (const issue of openIssues) {
      triggers.push({
        reason: 'outside-established-rules',
        description: `Open project issue: ${issue.description}`,
        severity: 'blocking',
        relatedId: issue.id,
      });
    }
  }

  // ── 5. Revenue leakage flags with unresolved price impact ────────────────────
  const unresolvedLeakage = session.revenueLeakageFlags.filter(f => !f.resolved);
  for (const flag of unresolvedLeakage) {
    triggers.push({
      reason: 'financial-consequence',
      description: flag.description,
      severity: 'advisory',
      relatedId: flag.id,
    });
  }

  // ── 6. Unresolved variations with price impact ────────────────────────────────
  const unresolvedVariations = session.variations.filter(
    v => v.status === 'proposed' && v.couldAffectPrice,
  );
  for (const variation of unresolvedVariations) {
    triggers.push({
      reason: 'financial-consequence',
      description:
        `Variation "${variation.description}" is proposed and could affect the price. ` +
        `Human confirmation required before committing.`,
      severity: 'advisory',
      relatedId: variation.id,
    });
  }

  // ── Build result ──────────────────────────────────────────────────────────────
  const hasBlockingTrigger = triggers.some(t => t.severity === 'blocking');
  const hasAdvisoryTrigger = triggers.some(t => t.severity === 'advisory');

  // Primary trigger: first blocking, or first advisory if no blocking
  const primaryTrigger =
    triggers.find(t => t.severity === 'blocking') ??
    triggers.find(t => t.severity === 'advisory') ??
    null;

  return {
    shouldIntercept: hasBlockingTrigger,
    triggers,
    primaryTrigger,
    hasBlockingTrigger,
    hasAdvisoryTrigger,
  };
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/**
 * Return only the blocking triggers from an interception result.
 */
export function getBlockingTriggers(result: InterceptionResult): InterceptionTrigger[] {
  return result.triggers.filter(t => t.severity === 'blocking');
}

/**
 * Return only the advisory triggers from an interception result.
 */
export function getAdvisoryTriggers(result: InterceptionResult): InterceptionTrigger[] {
  return result.triggers.filter(t => t.severity === 'advisory');
}

/**
 * Return all triggers of a given reason from an interception result.
 */
export function getTriggersByReason(
  result: InterceptionResult,
  reason: InterceptionReason,
): InterceptionTrigger[] {
  return result.triggers.filter(t => t.reason === reason);
}

/**
 * Build a plain-English summary of why interception is required.
 * Returns null when no interception is required.
 */
export function buildInterceptionSummary(result: InterceptionResult): string | null {
  if (!result.shouldIntercept && result.triggers.length === 0) return null;

  const blocking = getBlockingTriggers(result);
  const advisory = getAdvisoryTriggers(result);

  const lines: string[] = [];

  if (blocking.length > 0) {
    lines.push(`${blocking.length} blocking issue${blocking.length > 1 ? 's' : ''} require human review:`);
    for (const t of blocking) {
      lines.push(`  [${t.reason}] ${t.description}`);
    }
  }

  if (advisory.length > 0) {
    lines.push(`${advisory.length} advisory item${advisory.length > 1 ? 's' : ''} flagged for attention:`);
    for (const t of advisory) {
      lines.push(`  [${t.reason}] ${t.description}`);
    }
  }

  return lines.join('\n');
}

// ─── TURN INDEX PARAMETER NOTE ────────────────────────────────────────────────
// The turnIndex parameter is accepted for future use (e.g. time-based
// interception rules, turn-count thresholds). It is not currently used
// in the evaluation logic but is part of the public API so callers do
// not need to change their call sites when it is used.
