/**
 * Multi-Trade Project Brain — Core Type Definitions
 *
 * Defines the data structures for a channel-agnostic, multi-participant
 * construction project coordination layer.
 *
 * ARCHITECTURE:
 *   PROJECT BRAIN (this layer)
 *     ↓
 *   Scaffolding Brain  ←  existing Ask It adviser
 *   Roofing Brain      ←  future trade-specific layer
 *   Electrical Brain   ←  future trade-specific layer
 *   etc.
 *
 * The Project Brain understands how individual workstreams interact.
 * Individual trade brains understand the technical requirements of their trade.
 *
 * PRINCIPLES:
 * - One shared project state. Never duplicate state across communication channels.
 * - A WhatsApp message, Ask It message, email, or SMS are all communication
 *   DOORS into the Brain — not separate brains.
 * - Never invent dates, prices, commitments, or measurements.
 * - Preserve provenance. Preserve uncertainty. Preserve disputed information.
 * - The homeowner is a first-class participant. She must not depend on the
 *   Builder privately communicating with trades to know what is happening.
 * - Never make accusations or determine fault without evidence.
 *
 * No external dependencies. No npm packages. Pure types only.
 */

import type { DeclaredFactsStore } from './provenance';

// ─── COMMUNICATION CHANNELS ───────────────────────────────────────────────────

/**
 * The communication channel through which a project event arrived.
 *
 * The Brain is channel-agnostic. The same project state is accessible
 * through any of these channels. Events from all channels are recorded
 * in the same chronological project trail.
 */
export type ProjectEventChannel =
  | 'ask-it'       // Ask It adviser interface (primary)
  | 'web'          // Web interface / project dashboard
  | 'mobile'       // Mobile interface
  | 'whatsapp'     // WhatsApp Business API (future)
  | 'email'        // Email update (future)
  | 'sms'          // SMS message (future)
  | 'push'         // Push notification (future)
  | 'system'       // Automated system state change
  | 'unknown';     // Channel not established

// ─── TRADE TYPES ─────────────────────────────────────────────────────────────

/**
 * The type of trade or role in a construction project.
 *
 * 'homeowner'       — the property owner; always a first-class participant
 * 'builder'         — main contractor / builder coordinating the project
 * 'scaffolder'      — scaffolding contractor (All Scaffolding Services Kent)
 * 'roofer'          — roofing contractor
 * 'electrician'     — electrical contractor
 * 'plumber'         — plumbing / heating contractor
 * 'bricklayer'      — bricklaying / masonry contractor
 * 'plasterer'       — plastering / rendering contractor
 * 'groundworker'    — groundworks / drainage contractor
 * 'painter-decorator' — painting and decorating contractor
 * 'window-door'     — window / door installation contractor
 * 'other'           — any other trade or participant
 */
export type TradeType =
  | 'homeowner'
  | 'builder'
  | 'scaffolder'
  | 'roofer'
  | 'electrician'
  | 'plumber'
  | 'bricklayer'
  | 'plasterer'
  | 'groundworker'
  | 'painter-decorator'
  | 'window-door'
  | 'other';

// ─── PARTICIPANT ROLE ─────────────────────────────────────────────────────────

/**
 * The role a participant plays in the project.
 *
 * 'homeowner'   — property owner; full visibility; cannot be excluded
 * 'builder'     — main contractor; can invite trades; full visibility
 * 'trade'       — a trade contractor; visibility scoped to their workstream
 *                 plus dependencies that affect them
 * 'observer'    — read-only access (e.g. property manager, surveyor)
 */
export type ParticipantRole =
  // Original roles (preserved — do not remove)
  | 'homeowner'
  | 'builder'
  | 'trade'
  | 'observer'
  // Extended roles (Participant Model Item 2)
  | 'customer'
  | 'contractor'
  | 'office_admin'
  | 'surveyor'
  | 'site_manager'
  | 'architect_designer'
  | 'authorised_participant'
  | 'other';

// ─── PROJECT PARTICIPANT ──────────────────────────────────────────────────────

/**
 * A person or organisation participating in the project.
 *
 * The homeowner is always present. The builder and trades are added
 * as they are invited into the project.
 *
 * Never invent participant details. Only record what is genuinely known.
 */
export interface ProjectParticipant {
  /** Stable identifier for this participant */
  id: string;
  /** Role in the project */
  role: ParticipantRole;
  /** Trade type (relevant when role === 'trade') */
  tradeType: TradeType;
  /**
   * Display name for this participant.
   * e.g. 'Smith Family', 'ABC Builders Ltd', 'All Scaffolding Services Kent'
   * null when not yet known.
   */
  name: string | null;
  /**
   * Contact reference — plain text, not a structured contact record.
   * e.g. 'WhatsApp: 07xxx', 'email: info@example.com'
   * null when not yet known. NEVER invented.
   */
  contactRef: string | null;
  /**
   * Whether this participant has been formally invited and has accepted.
   * null = invited but not yet confirmed.
   * false = declined or not yet invited.
   * true = active participant.
   */
  active: boolean | null;
  /**
   * The turn index at which this participant was added to the project.
   */
  addedAtTurn: number;
  /**
   * Any notes about this participant.
   */
  notes: string | null;
}

// ─── TASK STATUS ─────────────────────────────────────────────────────────────

/**
 * The current status of a project task.
 *
 * 'not-started'     — task has not yet begun
 * 'in-progress'     — task is underway
 * 'completed'       — task is done and confirmed
 * 'blocked'         — task cannot proceed (dependency not met)
 * 'delayed'         — task has started late or is running behind
 * 'disputed'        — there is a disagreement about this task's status
 * 'cancelled'       — task has been removed from the programme
 * 'unknown'         — status not yet established
 */
export type TaskStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'blocked'
  | 'delayed'
  | 'disputed'
  | 'cancelled'
  | 'unknown';

// ─── DEPENDENCY STATUS ────────────────────────────────────────────────────────

/**
 * The status of a task dependency.
 *
 * 'pending'     — the prerequisite task has not yet started
 * 'met'         — the prerequisite task is complete; this task can proceed
 * 'at-risk'     — the prerequisite task is delayed; this task may be affected
 * 'blocked'     — the prerequisite task is blocked; this task cannot proceed
 * 'unknown'     — dependency status not yet established
 */
export type DependencyStatus = 'pending' | 'met' | 'at-risk' | 'blocked' | 'unknown';

// ─── PROJECT DEPENDENCY ───────────────────────────────────────────────────────

/**
 * A dependency between two tasks.
 *
 * Represents the relationship: "Task B cannot start until Task A is complete."
 *
 * Example:
 *   prerequisiteTaskId: 'scaffold-erection'
 *   dependentTaskId:    'roofing-works'
 *   → Roofing cannot start until scaffold is erected.
 *
 * Never invent dependencies. Only record what is genuinely known.
 */
export interface ProjectDependency {
  /** Stable identifier for this dependency */
  id: string;
  /** The task that must be completed first */
  prerequisiteTaskId: string;
  /** The task that depends on the prerequisite */
  dependentTaskId: string;
  /** Current status of this dependency */
  status: DependencyStatus;
  /**
   * Plain-English description of why this dependency exists.
   * e.g. 'Roofing cannot commence until scaffold is erected and inspected.'
   */
  description: string;
  /**
   * Whether a delay to the prerequisite task has been flagged as a programme risk.
   */
  riskFlagged: boolean;
  /**
   * The turn index at which this dependency was recorded.
   */
  recordedAtTurn: number;
}

// ─── PROJECT TASK ─────────────────────────────────────────────────────────────

/**
 * A single task in the project programme.
 *
 * Tasks are owned by a participant (the trade responsible for them).
 * Tasks can have dependencies on other tasks.
 *
 * Never invent task details. Only record what is genuinely known.
 * Dates are plain strings — never structured Date objects — because
 * the customer may say "next Monday" or "week 2" rather than a calendar date.
 */
export interface ProjectTask {
  /** Stable identifier for this task */
  id: string;
  /** Plain-English description of the task */
  description: string;
  /** The participant responsible for this task */
  ownerParticipantId: string;
  /** The trade type performing this task */
  tradeType: TradeType;
  /** Current status */
  status: TaskStatus;
  /**
   * Planned start date / period.
   * Plain English — e.g. "Monday 6 October", "week commencing 7 Oct", "TBC".
   * NEVER invented. null when not yet known.
   */
  plannedStart: string | null;
  /**
   * Required completion date / period.
   * Plain English. NEVER invented. null when not yet known.
   */
  requiredCompletion: string | null;
  /**
   * Actual start date, if known.
   * Plain English. NEVER invented. null when not yet started.
   */
  actualStart: string | null;
  /**
   * Actual completion date, if known.
   * Plain English. NEVER invented. null when not yet completed.
   */
  actualCompletion: string | null;
  /**
   * IDs of tasks that must be completed before this task can start.
   * Empty array when no dependencies.
   */
  dependsOnTaskIds: string[];
  /**
   * Whether this task is on the critical path.
   * null = not yet assessed.
   */
  onCriticalPath: boolean | null;
  /**
   * Any notes about this task.
   * e.g. "customer confirmed scaffold erected correctly"
   */
  notes: string | null;
  /**
   * The turn index at which this task was added to the project.
   */
  addedAtTurn: number;
  /**
   * The turn index at which this task was last updated.
   */
  lastUpdatedAtTurn: number;
}

// ─── PROGRAMME STATUS ─────────────────────────────────────────────────────────

/**
 * The overall programme status of the project.
 *
 * 'on-programme'  — all tasks are proceeding as planned
 * 'at-risk'       — one or more tasks are at risk of delay
 * 'delayed'       — one or more tasks are confirmed delayed
 * 'unknown'       — not enough information to assess
 */
export type ProjectProgrammeStatus = 'on-programme' | 'at-risk' | 'delayed' | 'unknown';

// ─── PROJECT ISSUE ────────────────────────────────────────────────────────────

/**
 * An issue, concern, or problem recorded against the project.
 *
 * Issues are factual records — never accusations.
 * The system records what was reported, by whom, and when.
 * It does not determine fault.
 */
export interface ProjectIssue {
  /** Stable identifier */
  id: string;
  /** Plain-English description of the issue */
  description: string;
  /**
   * The participant who raised this issue.
   * null when raised by the system (e.g. dependency risk detection).
   */
  raisedByParticipantId: string | null;
  /**
   * The task this issue relates to, if any.
   */
  relatedTaskId: string | null;
  /**
   * Whether this issue has been resolved.
   */
  resolved: boolean;
  /**
   * Plain-English resolution notes, if resolved.
   * NEVER invented.
   */
  resolutionNotes: string | null;
  /**
   * The turn index at which this issue was recorded.
   */
  recordedAtTurn: number;
  /**
   * The turn index at which this issue was resolved, if applicable.
   */
  resolvedAtTurn: number | null;
}

// ─── PROJECT EVENT ────────────────────────────────────────────────────────────

/**
 * A single event in the project's chronological trail.
 *
 * Events are channel-agnostic. A WhatsApp message, Ask It message,
 * email update, or system state change all produce ProjectEvents.
 *
 * The event carries enough context to associate it with:
 * - the correct project
 * - the correct participant
 * - the correct task (if applicable)
 * - the correct date/time
 * - the relevant status or decision
 *
 * Events are append-only. Never modify an existing event.
 */
export interface ProjectEvent {
  /** Stable identifier: 'pev-{projectId}-{sequence}' */
  id: string;
  /** The project this event belongs to */
  projectId: string;
  /** The communication channel through which this event arrived */
  channel: ProjectEventChannel;
  /**
   * The participant who generated this event.
   * null for system-generated events.
   */
  participantId: string | null;
  /**
   * The task this event relates to, if any.
   */
  relatedTaskId: string | null;
  /**
   * The dependency this event relates to, if any.
   */
  relatedDependencyId: string | null;
  /**
   * ISO 8601 timestamp when this event was recorded.
   * null when not available.
   */
  timestamp: string | null;
  /**
   * The turn index at which this event was recorded.
   * Corresponds to the Ask It conversation turn when channel === 'ask-it'.
   * null for events from other channels.
   */
  turnIndex: number | null;
  /**
   * Plain-English description of what happened.
   * Never invented — derived from actual state changes or reported facts.
   */
  description: string;
  /**
   * The type of event — for filtering and querying.
   */
  eventType: ProjectEventType;
  /**
   * Structured data associated with this event.
   * Always JSON-serialisable.
   */
  data: Record<string, unknown>;
}

// ─── PROJECT EVENT TYPE ───────────────────────────────────────────────────────

/**
 * The type of a project event.
 */
export type ProjectEventType =
  // Project lifecycle
  | 'project-created'
  | 'participant-added'
  | 'participant-confirmed'

  // Programme events
  | 'task-added'
  | 'task-started'
  | 'task-completed'
  | 'task-delayed'
  | 'task-blocked'
  | 'task-cancelled'
  | 'task-status-updated'

  // Dependency events
  | 'dependency-added'
  | 'dependency-met'
  | 'dependency-at-risk'
  | 'dependency-blocked'

  // Issue events
  | 'issue-raised'
  | 'issue-resolved'

  // Programme risk events
  | 'programme-risk-flagged'
  | 'programme-status-changed'

  // Communication events (channel-agnostic)
  | 'update-received'
  | 'update-applied'

  // Variation / scope change events (mirrors variation-engine.ts)
  | 'variation-recorded'
  | 'variation-confirmed'
  | 'variation-declined'

  // Hire period events (mirrors hire-period.ts)
  | 'hire-period-active'
  | 'hire-extension-requested'
  | 'hire-striking-completed'

  // Handover events
  | 'handover-triggered';

// ─── PROJECT SUMMARY ─────────────────────────────────────────────────────────

/**
 * A structured, homeowner-readable summary of the current project state.
 *
 * This is what the homeowner sees on their project dashboard.
 * It is derived from the project state — never invented.
 *
 * Example:
 *   PROJECT: SMITH HOUSE
 *   Overall: ON PROGRAMME
 *   Today: Scaffolding completed. Roofer on site.
 *   Next: Roofing continues. Electrician scheduled.
 *   Dependencies: Electrical first fix follows agreed roofing stage.
 *   Issues: None currently reported.
 */
export interface ProjectSummary {
  /** The project name / address */
  projectName: string;
  /** Overall programme status */
  programmeStatus: ProjectProgrammeStatus;
  /** Plain-English overall status line */
  overallStatusLine: string;
  /** What has been completed */
  completed: string[];
  /** What is happening today / currently in progress */
  today: string[];
  /** What is scheduled next */
  next: string[];
  /** Active dependencies and their status */
  dependencies: DependencySummaryLine[];
  /** Open issues */
  issues: string[];
  /** Actions required from any participant */
  actionsRequired: ActionRequired[];
  /** Whether the homeowner needs to be aware of anything */
  homeownerAlerts: string[];
  /**
   * The last time this summary was generated.
   * ISO 8601 string. null when not available.
   */
  generatedAt: string | null;
}

/**
 * A single dependency line in the project summary.
 */
export interface DependencySummaryLine {
  /** Plain-English description */
  description: string;
  /** Current status */
  status: DependencyStatus;
  /** Whether this is a programme risk */
  isRisk: boolean;
}

/**
 * An action required from a participant.
 */
export interface ActionRequired {
  /** Who needs to act */
  participantRole: ParticipantRole;
  /** Trade type (if role === 'trade') */
  tradeType: TradeType | null;
  /** What action is required */
  action: string;
  /** Why this action is required */
  reason: string;
  /** Whether this is urgent */
  urgent: boolean;
}

// ─── MULTI-TRADE PROJECT STATE ────────────────────────────────────────────────

/**
 * The complete state of a multi-trade construction project.
 *
 * This is the single shared state for the project.
 * All communication channels read from and write to this state.
 * Never duplicate state across channels.
 *
 * IMPORTANT:
 * - The homeowner is always a first-class participant.
 * - The homeowner must not depend on the Builder privately communicating
 *   with trades to know what is happening at her own property.
 * - All participants share ONE chronological project trail.
 */
export interface MultiTradeProjectState {
  /** Stable identifier for this project */
  id: string;
  /**
   * Human-readable project name.
   * e.g. 'Smith House — Roof Replacement', '14 Oak Road — Extension'
   * null when not yet named.
   */
  name: string | null;
  /**
   * The property address.
   * Plain text. NEVER invented. null when not yet known.
   */
  address: string | null;
  /**
   * All participants in this project.
   * The homeowner is always present (index 0).
   */
  participants: ProjectParticipant[];
  /**
   * All tasks in the project programme.
   * Ordered by planned start date where known.
   */
  tasks: ProjectTask[];
  /**
   * All dependencies between tasks.
   */
  dependencies: ProjectDependency[];
  /**
   * All issues recorded against this project.
   */
  issues: ProjectIssue[];
  /**
   * The chronological project trail.
   * Append-only. Events from all channels.
   */
  events: ProjectEvent[];
  /**
   * The overall programme status.
   */
  programmeStatus: ProjectProgrammeStatus;
  /**
   * The turn index at which this project was created.
   */
  createdAtTurn: number;
  /**
   * The turn index at which this project was last updated.
   */
  lastUpdatedAtTurn: number;
  /**
   * Sequential counter for event IDs within this project.
   */
  nextEventSequence: number;
  /**
   * Any notes about this project.
   */
  notes: string | null;

  /**
   * Declared and verified facts with full provenance.
   *
   * Optional for backward compatibility — absent on existing projects.
   * Deserialise with `deserializeDeclaredFacts(project.declaredFacts ?? null)`
   * to get a safe empty store when the field is missing.
   */
  declaredFacts?: DeclaredFactsStore;
}
