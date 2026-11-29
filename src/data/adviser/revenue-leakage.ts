/**
 * Revenue Leakage Detection
 *
 * Identifies situations where the scope or hire period has changed in a way
 * that could affect the price, but where no agreed price exists for the change.
 *
 * PRINCIPLES:
 * - Never invent prices.
 * - Never claim a price is agreed unless there is genuine evidence.
 * - Revenue leakage detection is advisory only — it flags potential issues
 *   for the trade to address, not for Ask It to resolve.
 * - Flags are informational — they do not block the conversation.
 * - A flag is raised when: scope/hire changed AND could affect price AND
 *   no agreed price for the change exists.
 * - A flag is resolved when: a price is agreed, or the change is confirmed
 *   as included in the original price.
 *
 * WHAT IS DETECTED:
 * - Variations with couldAffectPrice=true and no agreedPrice
 * - Hire extensions with no agreed extension price
 * - Scope deltas (original vs current) with no recorded variation
 * - Scope changes with couldAffectPrice=true and agreedWithTrade=null
 *
 * WHAT IS NOT DETECTED:
 * - Changes where couldAffectPrice is explicitly false
 * - Changes where a price has been agreed
 * - Changes where the trade has confirmed inclusion in original price
 *
 * No external dependencies. No npm packages.
 */

import type { VariationRecord } from './variation-engine';
import type { ScopeChangeRecord } from './project-state';
import type { HirePeriod } from './hire-period';
import type { ScopeDelta } from './original-scope';

// ─── REVENUE LEAKAGE FLAG ─────────────────────────────────────────────────────

/**
 * The category of revenue leakage.
 *
 * - 'variation-unpriced'      — variation requested but no price agreed
 * - 'hire-extension-unpriced' — hire extension requested but no price agreed
 * - 'scope-delta-unrecorded'  — scope changed vs original but no variation recorded
 * - 'scope-change-unagreed'   — scope change recorded but not agreed with trade
 */
export type RevenueLeakageCategory =
  | 'variation-unpriced'
  | 'hire-extension-unpriced'
  | 'scope-delta-unrecorded'
  | 'scope-change-unagreed';

/**
 * A single revenue leakage flag.
 *
 * Advisory only — does not block the conversation.
 * Never invents prices or agreements.
 */
export interface RevenueLeakageFlag {
  /** Stable identifier */
  id: string;
  /** The category of leakage */
  category: RevenueLeakageCategory;
  /** Plain-English description of the potential leakage */
  description: string;
  /**
   * The ID of the related entity (variation, scope change, etc.)
   * null when not applicable.
   */
  relatedEntityId: string | null;
  /**
   * Whether this flag has been resolved.
   * false until a price is agreed or the change is confirmed as included.
   */
  resolved: boolean;
  /**
   * How this flag was resolved, if applicable.
   * null when not resolved.
   */
  resolutionNote: string | null;
}

// ─── DETECTION ────────────────────────────────────────────────────────────────

/**
 * Detect potential revenue leakage from the current session state.
 *
 * Returns an array of RevenueLeakageFlag records.
 * Returns an empty array when no leakage is detected.
 *
 * Never invents prices. Never claims a price is agreed.
 */
export function detectRevenueLeakage(params: {
  variations: VariationRecord[];
  scopeChanges: ScopeChangeRecord[];
  hirePeriod: HirePeriod | null;
  scopeDeltas: ScopeDelta[];
}): RevenueLeakageFlag[] {
  const flags: RevenueLeakageFlag[] = [];
  let sequence = 0;

  // 1. Variations with price impact but no agreed price
  for (const variation of params.variations) {
    if (
      variation.couldAffectPrice === true &&
      variation.priceAgreed !== true &&
      variation.status !== 'declined' &&
      variation.status !== 'clarification-required'
    ) {
      flags.push({
        id: `leakage-${sequence++}`,
        category: 'variation-unpriced',
        description: buildVariationLeakageDescription(variation),
        relatedEntityId: variation.id,
        resolved: false,
        resolutionNote: null,
      });
    }
  }

  // 2. Hire extension with no agreed price
  if (
    params.hirePeriod &&
    params.hirePeriod.extensionRequested &&
    params.hirePeriod.extensionMayInvolveCharges !== false &&
    params.hirePeriod.status !== 'extension-declined'
  ) {
    const hasExtensionVariation = params.variations.some(
      v => v.rawRequest.toLowerCase().includes('extension') ||
           v.rawRequest.toLowerCase().includes('leave') ||
           v.rawRequest.toLowerCase().includes('keep') ||
           v.description.toLowerCase().includes('hire period extension')
    );

    if (!hasExtensionVariation) {
      flags.push({
        id: `leakage-${sequence++}`,
        category: 'hire-extension-unpriced',
        description: buildHireExtensionLeakageDescription(params.hirePeriod),
        relatedEntityId: null,
        resolved: false,
        resolutionNote: null,
      });
    }
  }

  // 3. Scope deltas not recorded as variations
  for (const delta of params.scopeDeltas) {
    if (delta.couldAffectPrice === true && !delta.recordedAsVariation) {
      flags.push({
        id: `leakage-${sequence++}`,
        category: 'scope-delta-unrecorded',
        description: buildScopeDeltaLeakageDescription(delta),
        relatedEntityId: null,
        resolved: false,
        resolutionNote: null,
      });
    }
  }

  // 4. Scope changes with price impact but not agreed with trade
  for (const change of params.scopeChanges) {
    if (
      change.couldAffectPrice === true &&
      change.agreedWithTrade !== true
    ) {
      flags.push({
        id: `leakage-${sequence++}`,
        category: 'scope-change-unagreed',
        description: buildScopeChangeLeakageDescription(change),
        relatedEntityId: change.id,
        resolved: false,
        resolutionNote: null,
      });
    }
  }

  return flags;
}

// ─── RESOLUTION ───────────────────────────────────────────────────────────────

/**
 * Mark a revenue leakage flag as resolved.
 *
 * Returns a new flag — never mutates the original.
 */
export function resolveRevenueLeakageFlag(
  flag: RevenueLeakageFlag,
  resolutionNote: string,
): RevenueLeakageFlag {
  return {
    ...flag,
    resolved: true,
    resolutionNote,
  };
}

// ─── QUERY HELPERS ────────────────────────────────────────────────────────────

/**
 * Return all unresolved revenue leakage flags.
 */
export function getUnresolvedLeakageFlags(flags: RevenueLeakageFlag[]): RevenueLeakageFlag[] {
  return flags.filter(f => !f.resolved);
}

/**
 * Return whether any unresolved revenue leakage exists.
 */
export function hasRevenueLeakage(flags: RevenueLeakageFlag[]): boolean {
  return getUnresolvedLeakageFlags(flags).length > 0;
}

/**
 * Build a plain-English advisory note about revenue leakage.
 *
 * Returns null when no unresolved flags exist.
 * This note is for the trade/business — not for the customer.
 */
export function buildRevenueLeakageAdvisory(flags: RevenueLeakageFlag[]): string | null {
  const unresolved = getUnresolvedLeakageFlags(flags);
  if (unresolved.length === 0) return null;

  const lines: string[] = [
    `REVENUE LEAKAGE ADVISORY — ${unresolved.length} item(s) require attention:`,
  ];

  for (const flag of unresolved) {
    lines.push(`  - [${flag.category}] ${flag.description}`);
  }

  lines.push('');
  lines.push('These items may involve additional charges that have not yet been agreed.');
  lines.push('No prices have been invented — these are potential gaps only.');

  return lines.join('\n');
}

// ─── INTERNAL HELPERS ─────────────────────────────────────────────────────────

function buildVariationLeakageDescription(variation: VariationRecord): string {
  const status = variation.status === 'accepted'
    ? 'accepted but no price agreed'
    : variation.status === 'proposed'
      ? 'proposed but not yet priced'
      : 'pending';

  return `Variation "${variation.description}" is ${status}. Price impact not yet agreed.`;
}

function buildHireExtensionLeakageDescription(hire: HirePeriod): string {
  const duration = hire.extensionDuration
    ? ` (${hire.extensionDuration})`
    : '';
  return `Hire period extension${duration} requested. Extension charges not yet agreed.`;
}

function buildScopeDeltaLeakageDescription(delta: ScopeDelta): string {
  return (
    `Scope change detected: ${delta.field} changed from "${delta.originalValue}" ` +
    `to "${delta.currentValue}". This may affect the price but has not been recorded as a variation.`
  );
}

function buildScopeChangeLeakageDescription(change: ScopeChangeRecord): string {
  return (
    `Scope change "${change.description}" could affect the price ` +
    `but has not been agreed with the trade.`
  );
}
