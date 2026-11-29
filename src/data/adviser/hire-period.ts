/**
 * Hire Period — Off-Hire / Extension Workflow
 *
 * Manages the scaffolding hire period lifecycle:
 * from agreed hire through extension requests to striking and completion.
 *
 * PRINCIPLES:
 * - Never automatically extend a hire period.
 * - The customer's response must determine the next state.
 * - If an extension may involve additional charges, this must be clearly
 *   identified — never imply an extension is free.
 * - Never invent dates, durations, or charges.
 * - Uncertain information remains uncertain.
 *
 * No external dependencies. No npm packages.
 */

// ─── HIRE STATUS ──────────────────────────────────────────────────────────────

/**
 * The lifecycle status of the scaffold hire period.
 *
 * - 'active'                  — scaffold is up, hire period running
 * - 'extension-requested'     — customer or trade has requested an extension
 * - 'extension-under-review'  — extension is being assessed (e.g. pricing)
 * - 'extension-agreed'        — extension has been agreed by both parties
 * - 'extension-declined'      — extension has been declined
 * - 'ready-for-striking'      — job is complete, scaffold ready to come down
 * - 'striking-in-progress'    — scaffold is being dismantled
 * - 'striking-completed'      — scaffold has been fully dismantled
 * - 'unknown'                 — hire status not yet established
 */
export type HireStatus =
  | 'active'
  | 'extension-requested'
  | 'extension-under-review'
  | 'extension-agreed'
  | 'extension-declined'
  | 'ready-for-striking'
  | 'striking-in-progress'
  | 'striking-completed'
  | 'unknown';

// ─── HIRE PERIOD ─────────────────────────────────────────────────────────────

/**
 * The hire period record for a scaffolding job.
 *
 * Only created when genuine hire information exists.
 * Never fabricated.
 */
export interface HirePeriod {
  /** Current status of the hire */
  status: HireStatus;
  /**
   * The agreed hire duration, if known.
   * Plain English — e.g. "4 weeks", "6 weeks", "until the roof is done".
   * NEVER invented. null when not established.
   */
  agreedDuration: string | null;
  /**
   * The expected end date of the hire, if known.
   * Plain English — e.g. "Friday 10 October", "end of October".
   * NEVER invented. null when not established.
   */
  expectedEndDate: string | null;
  /**
   * Whether an extension has been requested.
   */
  extensionRequested: boolean;
  /**
   * The requested extension duration, if known.
   * Plain English — e.g. "another two weeks", "one more week".
   * NEVER invented. null when not established.
   */
  extensionDuration: string | null;
  /**
   * Whether the extension may involve additional charges.
   * null = not yet assessed.
   * NEVER set to false unless there is genuine evidence it won't.
   */
  extensionMayInvolveCharges: boolean | null;
  /**
   * Whether a re-inspection or re-handover is required before striking.
   * null = not yet established.
   */
  reinspectionRequired: boolean | null;
  /**
   * Any notes about the hire period.
   */
  notes: string | null;
}

// ─── HIRE DETECTION ───────────────────────────────────────────────────────────

/** Patterns indicating a hire extension request */
const EXTENSION_REQUEST_PATTERNS = [
  /\b(leave (it|the scaffold|the scaffolding) up (another|for another|an extra|a few more))\b/i,
  /\b(keep (it|the scaffold|the scaffolding) up (another|for another|an extra|a few more))\b/i,
  /\b(extend (the hire|the scaffold|the scaffolding|it))\b/i,
  /\b(another (week|two weeks|fortnight|month|few weeks|couple of weeks|day|days))\b/i,
  /\b(hire extension|extension of hire|extend the hire period)\b/i,
  /\b(need (it|the scaffold|the scaffolding) (for|up) (another|a few more|an extra))\b/i,
  /\bnot ready (to come down|to strike|for striking)\b/i,
  /\b(work (isn'?t|is not|hasn'?t|has not) (finished|complete|done) yet)\b/i,
];

/** Patterns indicating the scaffold is ready to be struck */
const READY_TO_STRIKE_PATTERNS = [
  /\b(ready to strike|ready for striking|ready to come down|ready to dismantle)\b/i,
  /\b(job (is|'?s) (ready|complete|done|finished))\b/i,
  /\b(work (is|'?s) (complete|done|finished))\b/i,
  /\b(scaffold (can|should) (come down|be struck|be dismantled|be removed))\b/i,
  /\b(please (strike|dismantle|remove|take down) (the scaffold|the scaffolding|it))\b/i,
  /\b(arrange (to strike|striking|dismantling|removal|to dismantle|to remove))\b/i,
];

/** Patterns indicating striking is in progress */
const STRIKING_IN_PROGRESS_PATTERNS = [
  /\b(striking (the scaffold|the scaffolding|it|today|now|this morning|this afternoon))\b/i,
  /\b(dismantling (the scaffold|the scaffolding|it|today|now))\b/i,
  /\b(taking (the scaffold|the scaffolding|it) down)\b/i,
];

/** Patterns indicating striking is complete */
const STRIKING_COMPLETE_PATTERNS = [
  /\b(scaffold (has been|'?s been|is|'?s) (struck|dismantled|removed|taken down|down))\b/i,
  /\b(striking (complete|done|finished|completed))\b/i,
  /\b(dismantling (complete|done|finished|completed))\b/i,
  /\b(scaffold (is|'?s) (off|gone|away|cleared|removed))\b/i,
];

/** Patterns indicating the hire is active (scaffold is up) */
const HIRE_ACTIVE_PATTERNS = [
  /\b(scaffold (is|'?s) (up|erected|standing|in place|on site))\b/i,
  /\b(scaffolding (is|'?s) (up|erected|standing|in place|on site))\b/i,
  /\b(scaffold erected|erection complete|scaffold up)\b/i,
];

/**
 * Detect whether a message contains a hire-period related statement.
 *
 * Returns the detected HireStatus, or null if no hire signal is found.
 */
export function detectHireSignal(text: string): HireStatus | null {
  // Check for negation first — "not ready to come down" is an extension request,
  // not a ready-for-striking signal.
  const hasNotReady = /\bnot ready (to come down|to strike|for striking)\b/i.test(text);

  if (STRIKING_COMPLETE_PATTERNS.some(r => r.test(text))) return 'striking-completed';
  if (STRIKING_IN_PROGRESS_PATTERNS.some(r => r.test(text))) return 'striking-in-progress';
  if (!hasNotReady && READY_TO_STRIKE_PATTERNS.some(r => r.test(text))) return 'ready-for-striking';
  if (EXTENSION_REQUEST_PATTERNS.some(r => r.test(text))) return 'extension-requested';
  if (HIRE_ACTIVE_PATTERNS.some(r => r.test(text))) return 'active';
  return null;
}

/**
 * Extract a hire duration from natural language text.
 *
 * Returns the duration as a plain-English string, or null if not found.
 * NEVER invents a duration.
 */
export function extractHireDuration(text: string): string | null {
  // "another two weeks", "an extra week", "a further month", etc.
  const durationMatch = text.match(
    /\b(another|an extra|a further|one more|a few more|a couple more)\b.{0,20}\b(week|two weeks|fortnight|month|few weeks|couple of weeks|day|days|months|weeks)\b/i,
  );
  if (durationMatch) return durationMatch[0].trim();

  // "2 weeks", "4 weeks", "6 weeks", "1 month", etc.
  const numericMatch = text.match(/\b(\d+)\s*(week|weeks|day|days|month|months|fortnight)\b/i);
  if (numericMatch) return numericMatch[0].trim();

  return null;
}

/**
 * Apply a hire signal to an existing HirePeriod record.
 *
 * Returns a new HirePeriod — never mutates the original.
 * Never auto-extends. Never invents charges.
 */
export function applyHireSignal(
  current: HirePeriod,
  signal: HireStatus,
  rawText: string,
): HirePeriod {
  switch (signal) {
    case 'extension-requested': {
      const duration = extractHireDuration(rawText);
      return {
        ...current,
        status: 'extension-requested',
        extensionRequested: true,
        extensionDuration: duration ?? current.extensionDuration,
        // Extensions may involve charges — flag this but never confirm either way
        extensionMayInvolveCharges: current.extensionMayInvolveCharges ?? true,
        notes: current.notes,
      };
    }

    case 'extension-under-review':
      return {
        ...current,
        status: 'extension-under-review',
      };

    case 'extension-agreed':
      return {
        ...current,
        status: 'extension-agreed',
      };

    case 'extension-declined':
      return {
        ...current,
        status: 'extension-declined',
      };

    case 'ready-for-striking':
      return {
        ...current,
        status: 'ready-for-striking',
      };

    case 'striking-in-progress':
      return {
        ...current,
        status: 'striking-in-progress',
      };

    case 'striking-completed':
      return {
        ...current,
        status: 'striking-completed',
      };

    case 'active':
      return {
        ...current,
        status: 'active',
      };

    default:
      return current;
  }
}

/**
 * Create a new, empty HirePeriod record.
 * Used when initialising hire state — not populated until genuine info exists.
 */
export function createHirePeriod(): HirePeriod {
  return {
    status: 'unknown',
    agreedDuration: null,
    expectedEndDate: null,
    extensionRequested: false,
    extensionDuration: null,
    extensionMayInvolveCharges: null,
    reinspectionRequired: null,
    notes: null,
  };
}

/**
 * Build a plain-English description of the current hire status.
 *
 * Used for transparency responses and handover summaries.
 * Never invents information.
 */
export function describeHireStatus(hire: HirePeriod): string {
  switch (hire.status) {
    case 'active': {
      const parts: string[] = ['Scaffold is currently up and hire period is active.'];
      if (hire.agreedDuration) parts.push(`Agreed hire period: ${hire.agreedDuration}.`);
      if (hire.expectedEndDate) parts.push(`Expected end of hire: ${hire.expectedEndDate}.`);
      return parts.join(' ');
    }

    case 'extension-requested': {
      const parts: string[] = ['A hire period extension has been requested.'];
      if (hire.extensionDuration) parts.push(`Requested extension: ${hire.extensionDuration}.`);
      if (hire.extensionMayInvolveCharges) {
        parts.push('This extension may involve additional charges — confirmation required.');
      }
      return parts.join(' ');
    }

    case 'extension-under-review':
      return 'The hire period extension is currently under review.';

    case 'extension-agreed': {
      const parts: string[] = ['Hire period extension has been agreed.'];
      if (hire.extensionDuration) parts.push(`Extension: ${hire.extensionDuration}.`);
      return parts.join(' ');
    }

    case 'extension-declined':
      return 'The hire period extension has been declined.';

    case 'ready-for-striking':
      return 'The job is complete and the scaffold is ready to be struck.';

    case 'striking-in-progress':
      return 'The scaffold is currently being dismantled.';

    case 'striking-completed':
      return 'The scaffold has been fully dismantled and removed.';

    case 'unknown':
      return 'Hire period status not yet established.';

    default:
      return 'Hire period status unknown.';
  }
}

/**
 * Determine whether the hire period is approaching its end and a prompt
 * should be shown to the customer.
 *
 * Returns a prompt string if appropriate, null otherwise.
 * NEVER auto-extends. The customer's response determines the next state.
 */
export function buildHireEndPrompt(hire: HirePeriod): string | null {
  if (hire.status !== 'active') return null;
  if (!hire.expectedEndDate && !hire.agreedDuration) return null;

  const parts: string[] = [];

  if (hire.expectedEndDate) {
    parts.push(
      `Your agreed scaffold hire period is approaching its end (${hire.expectedEndDate}).`,
    );
  } else if (hire.agreedDuration) {
    parts.push(
      `Your agreed scaffold hire period (${hire.agreedDuration}) is approaching its end.`,
    );
  }

  parts.push(
    'Would you like to request an extension, or shall we arrange for the scaffold to be struck?',
  );

  if (hire.extensionMayInvolveCharges !== false) {
    parts.push('Please note that an extension may involve additional hire charges.');
  }

  return parts.join(' ');
}
