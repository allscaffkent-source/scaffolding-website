/**
 * AI Reasoning Layer — Type Definitions
 *
 * Defines the structured output of the AI reasoning layer.
 *
 * ARCHITECTURE:
 *   The AI reasoning layer sits ALONGSIDE the deterministic brain.
 *   It does NOT replace it. It does NOT write to authoritative project state.
 *   All AI conclusions are advisory — they must pass through the existing
 *   Project-State / certainty / provenance architecture before becoming facts.
 *
 * WHAT THE AI LAYER DOES:
 *   - Identifies problems that were never explicitly programmed as rules
 *   - Detects contradictions between pieces of information
 *   - Identifies missing information that the deterministic brain missed
 *   - Challenges assumptions
 *   - Recognises when a stated solution does not resolve the underlying problem
 *   - Analyses novel combinations of facts
 *   - Distinguishes confirmed facts from claims, assumptions, and AI inference
 *   - Explains WHY it believes something is wrong
 *   - Escalates uncertainty rather than inventing an answer
 *
 * WHAT THE AI LAYER DOES NOT DO:
 *   - Does NOT overwrite authoritative project state
 *   - Does NOT invent facts the customer has not stated
 *   - Does NOT claim a problem is resolved merely because a rule matched
 *   - Does NOT produce customer-facing responses directly
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 *
 * No external dependencies. No npm packages. Pure types only.
 */

// ─── CONFIDENCE LEVEL ────────────────────────────────────────────────────────

/**
 * How confident the AI layer is in its analysis.
 *
 * HIGH    — Strong evidence; the AI is confident in its conclusion.
 * MEDIUM  — Reasonable evidence; the AI believes this is likely but not certain.
 * LOW     — Weak evidence; the AI is flagging a possibility, not a conclusion.
 * UNKNOWN — Insufficient information to form a view.
 */
export type AIConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';

// ─── ISSUE SEVERITY ──────────────────────────────────────────────────────────

/**
 * How serious an identified issue is.
 *
 * BLOCKING    — Must be resolved before proceeding (safety, legal, structural).
 * SIGNIFICANT — Should be addressed; may affect price, feasibility, or safety.
 * ADVISORY    — Worth noting; does not block progress.
 * INFORMATIONAL — Context only; no action required.
 */
export type AIIssueSeverity = 'BLOCKING' | 'SIGNIFICANT' | 'ADVISORY' | 'INFORMATIONAL';

// ─── ISSUE TYPE ──────────────────────────────────────────────────────────────

/**
 * The category of issue the AI has identified.
 *
 * NOVEL_PROBLEM     — A problem not covered by any programmed rule.
 * CONTRADICTION     — Two pieces of information that cannot both be true.
 * MISSING_INFO      — Information that is absent but necessary.
 * ASSUMPTION_RISK   — A stated assumption that may not hold.
 * SOLUTION_GAP      — A proposed solution that does not resolve the problem.
 * SCOPE_RISK        — A combination of facts that creates unusual complexity.
 * SAFETY_CONCERN    — A safety issue not caught by the deterministic risk layer.
 * REGULATORY_RISK   — A regulatory or compliance issue not in the rule set.
 */
export type AIIssueType =
  | 'NOVEL_PROBLEM'
  | 'CONTRADICTION'
  | 'MISSING_INFO'
  | 'ASSUMPTION_RISK'
  | 'SOLUTION_GAP'
  | 'SCOPE_RISK'
  | 'SAFETY_CONCERN'
  | 'REGULATORY_RISK';

// ─── INDIVIDUAL ISSUE ────────────────────────────────────────────────────────

/**
 * A single issue identified by the AI reasoning layer.
 */
export interface AIIssue {
  /** The type of issue */
  type: AIIssueType;
  /** How serious this issue is */
  severity: AIIssueSeverity;
  /**
   * A clear, specific description of the issue.
   * Written as a statement of what the AI has identified, not a question.
   * e.g. "The customer states the scaffold is needed for one week, but also
   *       describes a full roof replacement — a job that typically requires
   *       3–4 weeks of scaffold hire."
   */
  description: string;
  /**
   * The specific evidence from the conversation that supports this issue.
   * Verbatim quotes or paraphrases of what the customer actually said.
   * Never invented.
   */
  evidenceUsed: string[];
  /**
   * Why the AI believes this is an issue — the reasoning chain.
   * e.g. "A full roof replacement on a semi-detached house requires scaffold
   *       on at least two elevations and typically takes 2–3 weeks of work.
   *       A one-week hire period is inconsistent with this scope."
   */
  reasoning: string;
  /**
   * The recommended action to resolve or investigate this issue.
   * Written as an INTERNAL instruction for the adviser system.
   * e.g. "Ask the customer to confirm the expected duration of the roof work,
   *       and clarify whether the one-week figure refers to scaffold hire or
   *       the total project duration."
   * NOT shown to the customer directly — use customerMessage for that.
   */
  recommendedAction: string;
  /**
   * A ready-to-send natural English message to the customer about this issue.
   *
   * Written in the voice of a helpful, professional scaffolding adviser.
   * Addresses the customer directly ("you", "your").
   * Does NOT use internal jargon or reference the AI system.
   * Does NOT alarm unnecessarily — frames issues as helpful observations.
   * Ends with a specific question or clear next step for the customer.
   *
   * e.g. "Just worth flagging — a full roof replacement on a three-storey
   *       house typically needs scaffold for around four to six weeks. You
   *       mentioned one week — is that the scaffold hire period, or the total
   *       project duration? I want to make sure we quote you correctly."
   *
   * null when the issue does not warrant a customer-facing message
   * (e.g. INFORMATIONAL severity, or LOW/UNKNOWN confidence).
   */
  customerMessage: string | null;
  /**
   * The confidence level for this specific issue.
   */
  confidence: AIConfidenceLevel;
}

// ─── FOUNDATION FACTS ────────────────────────────────────────────────────────

/**
 * A fact established from the conversation that the AI used as a basis
 * for its reasoning.
 *
 * The AI distinguishes between:
 *   CONFIRMED_FACT  — stated explicitly by the customer, no ambiguity
 *   CUSTOMER_CLAIM  — stated by the customer but not independently verified
 *   AI_INFERENCE    — inferred by the AI from context; never treated as fact
 *   UNKNOWN         — not established; the AI is noting its absence
 */
export type FoundationFactStatus =
  | 'CONFIRMED_FACT'
  | 'CUSTOMER_CLAIM'
  | 'AI_INFERENCE'
  | 'UNKNOWN';

export interface AIFoundationFact {
  /** The field or topic this fact relates to */
  field: string;
  /** The value or description */
  value: string;
  /** How this fact was established */
  status: FoundationFactStatus;
  /** The turn index when this fact was established, or null if unknown */
  turnIndex: number | null;
}

// ─── KNOWN RULE VIOLATION ────────────────────────────────────────────────────

/**
 * A violation of a known, explicitly programmed rule.
 * These are detected by the deterministic brain and reported here for
 * completeness — the AI layer does not re-detect them, but records them
 * so the full picture is available in one place.
 */
export interface AIKnownRuleViolation {
  /** The rule that was violated */
  rule: string;
  /** A description of the violation */
  description: string;
  /** Severity */
  severity: AIIssueSeverity;
}

// ─── FULL REASONING RESULT ───────────────────────────────────────────────────

/**
 * The complete structured output of the AI reasoning layer for one turn.
 *
 * This is the authoritative record of what the AI found.
 * It is stored on the session as lastAIReasoningResult and is available
 * to the response builder, the UI, and the audit log.
 *
 * It does NOT modify project state directly.
 * All conclusions are advisory until passed through the provenance pipeline.
 */
export interface AIReasoningResult {
  /**
   * The turn index this result was produced for.
   */
  turnIndex: number;

  /**
   * ISO timestamp when this result was produced.
   */
  producedAt: string;

  /**
   * The facts the AI used as the foundation for its reasoning.
   * Drawn from the session state and the current turn.
   */
  foundationFacts: AIFoundationFact[];

  /**
   * Violations of known, explicitly programmed rules.
   * Reported from the deterministic brain — not re-detected by the AI.
   */
  knownRuleViolations: AIKnownRuleViolation[];

  /**
   * Issues identified by the AI that were NOT covered by any programmed rule.
   * This is the primary value of the AI layer.
   *
   * Each issue includes:
   *   - What the problem is
   *   - Why the AI believes it is a problem
   *   - The evidence used
   *   - The recommended action
   *   - The confidence level
   */
  novelIssues: AIIssue[];

  /**
   * The overall confidence of the AI in its analysis.
   * Reflects the quality and completeness of the information available.
   */
  overallConfidence: AIConfidenceLevel;

  /**
   * Whether the AI recommends escalating to a human.
   * True when any BLOCKING issue is present, or when the AI has LOW confidence
   * in the face of significant complexity.
   */
  recommendEscalation: boolean;

  /**
   * The primary recommended action for this turn.
   * Synthesised from all identified issues.
   * null when no action is needed.
   */
  primaryRecommendedAction: string | null;

  /**
   * Whether the AI reasoning layer was available for this turn.
   * false when the API key is missing, the API is unreachable, or an error occurred.
   * When false, all other fields reflect a safe empty state.
   */
  available: boolean;

  /**
   * If available is false, the reason why.
   * null when available is true.
   */
  unavailableReason: string | null;

  /**
   * The raw model used to produce this result.
   * e.g. 'gpt-4o-mini'
   */
  model: string | null;
}

// ─── EMPTY / UNAVAILABLE RESULT ──────────────────────────────────────────────

/**
 * Returns a safe empty AIReasoningResult for when the AI layer is unavailable.
 */
export function makeUnavailableResult(
  turnIndex: number,
  reason: string,
): AIReasoningResult {
  return {
    turnIndex,
    producedAt: new Date().toISOString(),
    foundationFacts: [],
    knownRuleViolations: [],
    novelIssues: [],
    overallConfidence: 'UNKNOWN',
    recommendEscalation: false,
    primaryRecommendedAction: null,
    available: false,
    unavailableReason: reason,
    model: null,
  };
}

// ─── SESSION SNAPSHOT ────────────────────────────────────────────────────────

/**
 * The minimal session snapshot sent to the AI reasoning API.
 *
 * This is a serialisable subset of ConversationSession — only the fields
 * the AI needs to reason about the project. It does NOT include UI state,
 * voice state, or internal processing flags.
 *
 * Kept small to minimise token usage and latency.
 */
export interface AISessionSnapshot {
  /** All customer messages in order, with their turn index */
  turns: Array<{
    index: number;
    rawInput: string;
    workDetected: string;
    scopeDetected: {
      buildingType: string;
      storeys: string;
      elevations: string[];
      accessRoutes: string[];
      features: string[];
      roofType: string;
      timescale: string;
      occupiedStatus: string;
      siteType: string;
    };
    riskLevel: string;
    nextQuestionAsked: string | null;
  }>;
  /** Accumulated work category */
  work: string;
  /** Accumulated scope */
  scope: {
    buildingType: string;
    storeys: string;
    elevations: string[];
    accessRoutes: string[];
    features: string[];
    roofType: string;
    timescale: string;
    occupiedStatus: string;
    siteType: string;
  };
  /** Known address if any */
  knownAddress: string | null;
  /** Current risk level */
  riskLevel: string;
  /** Risk reasoning facts */
  riskReasoningFacts: string[];
  /** Measurement facts */
  measurementFacts: Array<{
    subject: string;
    dimension: string;
    rawValue: string;
    isApproximate: boolean;
    provenance: string;
  }>;
  /** Contradictions detected by the deterministic brain */
  contradictions: Array<{
    field: string;
    description: string;
  }>;
  /** Hire period if known */
  hirePeriod: {
    /** Current hire status — e.g. "active", "extension-requested", "unknown" */
    status: string;
    /** Agreed hire duration as plain English — e.g. "4 weeks", "one week", null if unknown */
    agreedDuration: string | null;
    /** Expected end date as plain English — e.g. "end of October", null if unknown */
    expectedEndDate: string | null;
    /** Whether an extension has been requested */
    extensionRequested: boolean;
    /** Requested extension duration as plain English — e.g. "another two weeks", null if none */
    extensionDuration: string | null;
  } | null;
  /** Whether the customer has requested a price */
  customerHasRequestedPrice: boolean;
  /** The current turn's raw input */
  currentInput: string;
  /** The current turn index */
  currentTurnIndex: number;
}
