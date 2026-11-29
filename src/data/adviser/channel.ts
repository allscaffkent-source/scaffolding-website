/**
 * Channel Abstraction & Cross-Channel Continuity — Item 3 of 8
 *
 * Defines the trade-neutral channel/interaction model so information can flow
 * into the SAME Project ID and Project State regardless of whether it arrives
 * through website, voice, WhatsApp, SMS, email, or any other channel.
 *
 * PRINCIPLES:
 * - Every interaction has a stable, unique interaction ID.
 * - Every project-related interaction can be linked to a stable Project ID.
 * - Multiple channels can contribute to the SAME project (cross-channel
 *   continuity). A channel change does NOT create a new project.
 * - Channel type does NOT determine truth or authority. Authority is
 *   determined through participant identity, declared/verified state,
 *   provenance, and contradiction handling — not the channel.
 * - Attachments are referenced, not interpreted. A file attached to an
 *   interaction is not claimed to have been understood merely because it
 *   is present. Interpretation is the responsibility of the Document
 *   Intelligence layer.
 * - Duplicate/idempotency protection: the same external interaction must
 *   not silently create duplicate project mutations.
 * - Project isolation: an interaction belonging to Project A must not
 *   become visible to Project B.
 * - No external integrations are wired here. This file defines the
 *   abstraction and interfaces only. Future adapters implement
 *   ChannelAdapter<T> to normalise provider-specific payloads.
 * - No external dependencies. No npm packages. Pure functions only.
 * - Unknown values are null — never invented.
 *
 * ARCHITECTURE:
 *   Channel Adapter → normalised InteractionRecord → Participant → Project ID → Project State
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

// ─── CHANNEL TYPE ─────────────────────────────────────────────────────────────

/**
 * The type of communication channel.
 *
 * Extensible — new values can be added without breaking existing code.
 *
 * 'website'   — the Ask It web widget (current)
 * 'voice'     — voice call (future)
 * 'whatsapp'  — WhatsApp Business API (future)
 * 'sms'       — SMS (future)
 * 'email'     — email (future)
 * 'other'     — any other channel
 *
 * NOTE: The presence of a channel type here does NOT mean the integration
 * exists. It means the architecture is ready to support it.
 */
export type ChannelType = 'website' | 'voice' | 'whatsapp' | 'sms' | 'email' | 'other';

// ─── CHANNEL CAPABILITY ───────────────────────────────────────────────────────

/**
 * What a channel is capable of supporting.
 *
 * These are capabilities of the channel abstraction — NOT proof that an
 * external integration exists or that a feature is currently available.
 *
 * 'text'        — plain text messages
 * 'voice'       — spoken audio
 * 'images'      — photographs and screenshots
 * 'documents'   — PDFs, DOCX, spreadsheets, drawings
 * 'attachments' — any file attachment
 * 'threading'   — parent/reply threading
 * 'delivery-receipts' — delivery confirmation from the provider
 */
export type ChannelCapability =
  | 'text'
  | 'voice'
  | 'images'
  | 'documents'
  | 'attachments'
  | 'threading'
  | 'delivery-receipts';

/**
 * The declared capabilities of each channel type.
 *
 * Read-only reference — not enforced at runtime.
 * Used for capability queries and future adapter validation.
 */
export const CHANNEL_CAPABILITIES: Record<ChannelType, ChannelCapability[]> = {
  website:  ['text', 'images', 'documents', 'attachments', 'threading'],
  voice:    ['voice'],
  whatsapp: ['text', 'images', 'documents', 'attachments', 'threading', 'delivery-receipts'],
  sms:      ['text'],
  email:    ['text', 'images', 'documents', 'attachments', 'threading'],
  other:    ['text'],
};

// ─── INTERACTION DIRECTION ────────────────────────────────────────────────────

/**
 * The direction of an interaction.
 *
 * 'inbound'  — participant/customer → Ask It
 * 'outbound' — Ask It → participant
 */
export type InteractionDirection = 'inbound' | 'outbound';

// ─── INTERACTION STATUS ───────────────────────────────────────────────────────

/**
 * The processing/delivery status of an interaction.
 *
 * IMPORTANT: Do not claim delivery confirmation unless the actual channel
 * integration provides it. 'delivered' is only valid when the provider
 * has confirmed delivery.
 *
 * 'received'   — inbound: received by Ask It; outbound: not applicable
 * 'processing' — being processed by the system
 * 'processed'  — processing complete
 * 'sent'       — outbound: dispatched to the channel provider
 * 'delivered'  — outbound: confirmed delivered by the provider
 * 'failed'     — processing or delivery failed
 */
export type InteractionStatus =
  | 'received'
  | 'processing'
  | 'processed'
  | 'sent'
  | 'delivered'
  | 'failed';

// ─── ATTACHMENT REFERENCE ─────────────────────────────────────────────────────

/**
 * A reference to a file attached to an interaction.
 *
 * IMPORTANT: The presence of an attachment does NOT mean it has been
 * interpreted. Interpretation is the responsibility of the Document
 * Intelligence layer. This record links the attachment to its interaction
 * and preserves provenance.
 *
 * Integrates with the Visual & Document Intelligence layer:
 * - documentIntelligenceResultId links to a DocumentIntelligenceResult
 *   when the attachment has been processed by that layer.
 */
export interface AttachmentReference {
  /**
   * Stable identifier for this attachment reference.
   * Format: 'att-{base36-timestamp}-{counter}'
   */
  attachmentId: string;

  /**
   * The interaction this attachment belongs to.
   */
  interactionId: string;

  /**
   * The original filename as provided by the sender.
   * null when not available.
   */
  filename: string | null;

  /**
   * The MIME type of the attachment.
   * null when not known.
   */
  mimeType: string | null;

  /**
   * The file size in bytes.
   * null when not known.
   */
  sizeBytes: number | null;

  /**
   * A stable reference to the stored file (e.g. a path or content-addressed
   * key). This is NOT a public URL — it is an internal reference only.
   * null when the file has not yet been stored.
   */
  storageRef: string | null;

  /**
   * The ID of the DocumentIntelligenceResult produced when this attachment
   * was processed by the Document Intelligence layer.
   * null when not yet processed.
   */
  documentIntelligenceResultId: string | null;

  /**
   * Whether this attachment has been processed by the Document Intelligence
   * layer. false does NOT mean the file is unimportant — it means
   * interpretation has not yet occurred.
   */
  processed: boolean;

  /**
   * ISO 8601 timestamp when this attachment was received.
   * null when not available.
   */
  receivedAt: string | null;
}

// ─── INTERACTION RECORD ───────────────────────────────────────────────────────

/**
 * A single interaction — one message, event, or exchange — across any channel.
 *
 * Every interaction that relates to a project can be linked to a stable
 * Project ID, enabling cross-channel continuity: the same project receives
 * contributions from website, voice, WhatsApp, SMS, email, or any other
 * channel without creating separate isolated projects.
 *
 * CRITICAL RULES:
 * - Channel type does NOT determine truth or authority.
 * - Attachments are referenced, not claimed to be interpreted.
 * - Participant identity is never silently invented.
 * - Timestamps are never fabricated.
 * - Project isolation: interactions for Project A are never visible to Project B.
 */
export interface InteractionRecord {
  /**
   * Stable unique identifier for this interaction.
   * Format: 'int-{base36-timestamp}-{counter}'
   * Set on creation. Never changes.
   * Used for tracing a specific message, response, or event.
   */
  interactionId: string;

  /**
   * The channel through which this interaction occurred.
   */
  channelId: string;

  /**
   * The channel type at the time of this interaction.
   * Preserved here so the timeline is accurate even if the channel record
   * is later modified.
   */
  channelType: ChannelType;

  /**
   * The project this interaction belongs to.
   * null when not yet associated with a project.
   *
   * Multiple channels can contribute to the SAME projectId — this is the
   * mechanism for cross-channel continuity.
   */
  projectId: string | null;

  /**
   * The participant who sent or received this interaction.
   * null when the participant is not yet known.
   *
   * Never silently invented — only set when genuinely established.
   */
  participantId: string | null;

  /**
   * The direction of this interaction.
   */
  direction: InteractionDirection;

  /**
   * The current processing/delivery status.
   */
  status: InteractionStatus;

  /**
   * ISO 8601 timestamp when this interaction occurred.
   * null when not available.
   * Never fabricated.
   */
  timestamp: string | null;

  /**
   * The text content of this interaction.
   * null when the interaction has no text content (e.g. voice-only).
   */
  content: string | null;

  /**
   * Attachments associated with this interaction.
   * Empty array when no attachments.
   *
   * Attachments are referenced, not claimed to be interpreted.
   */
  attachments: AttachmentReference[];

  /**
   * The interaction this is a reply to, for threading.
   * null when this is a top-level interaction.
   */
  parentInteractionId: string | null;

  /**
   * A correlation ID for grouping related interactions.
   * e.g. all interactions in a single conversation thread.
   * null when not applicable.
   */
  correlationId: string | null;

  /**
   * An external message ID from the originating channel provider.
   * Used for idempotency: the same external message must not be processed twice.
   * null when not applicable (e.g. website interactions generated internally).
   */
  externalMessageId: string | null;

  /**
   * Whether this interaction has been identified as a duplicate of a
   * previously processed interaction.
   * When true, the interaction must NOT trigger new project mutations.
   */
  isDuplicate: boolean;

  /**
   * Plain-English note about provenance — where this interaction came from
   * and how it arrived.
   * null when not applicable.
   */
  provenanceNote: string | null;
}

// ─── CHANNEL RECORD ───────────────────────────────────────────────────────────

/**
 * A communication channel through which a participant interacts with the
 * project record.
 *
 * Architecture-only — no external integrations are wired here.
 * Future channel types are added by implementing a ChannelAdapter and
 * creating a ChannelRecord of the appropriate type.
 */
export interface ChannelRecord {
  /**
   * Stable identifier for this channel.
   * Format: 'chan-{base36-timestamp}-{counter}'
   * Set on creation. Never changes.
   */
  channelId: string;

  /**
   * The type of this channel.
   */
  type: ChannelType;

  /**
   * The project this channel is associated with.
   * null when not yet associated with a project.
   */
  projectId: string | null;

  /**
   * The participant who owns this channel.
   * null when not yet associated with a participant.
   */
  participantId: string | null;

  /**
   * ISO 8601 timestamp when this channel was created.
   * null when not available (e.g. during testing).
   */
  createdAt: string | null;

  /**
   * ISO 8601 timestamp of the most recent activity on this channel.
   * Updated on every turn that uses this channel.
   * null when no activity has been recorded yet.
   */
  lastActivityAt: string | null;

  /**
   * Whether this channel is currently active.
   * Channels are never deleted — they are deactivated.
   */
  active: boolean;

  /**
   * Optional human-readable label for this channel.
   * e.g. 'Website chat widget', 'WhatsApp +44 7700 900000'
   * null when not set.
   */
  label: string | null;
}

// ─── CHANNEL ADAPTER INTERFACE ────────────────────────────────────────────────

/**
 * Interface that future channel adapters must implement.
 *
 * A channel adapter normalises provider-specific payloads into
 * InteractionRecords that the project state layer can consume.
 *
 * IMPORTANT: This is an interface definition only. No real adapters are
 * implemented here. Future adapters (WhatsApp, SMS, email, voice) will
 * implement this interface in their own modules.
 *
 * Architecture:
 *   Channel Adapter → normalised InteractionRecord → Participant → Project ID → Project State
 *
 * @template TProviderPayload  The raw payload type from the external provider
 */
export interface ChannelAdapter<TProviderPayload> {
  /**
   * The channel type this adapter handles.
   */
  readonly channelType: ChannelType;

  /**
   * Normalise a raw provider payload into an InteractionRecord.
   *
   * Must never invent participant identity or fabricate timestamps.
   * Must set externalMessageId when the provider supplies one.
   */
  normalise(
    payload: TProviderPayload,
    channelId: string,
    projectId: string | null,
  ): InteractionRecord;

  /**
   * Return the external message ID from a raw provider payload, if present.
   * Used for idempotency checking before normalisation.
   * Returns null when the provider does not supply a message ID.
   */
  extractExternalMessageId(payload: TProviderPayload): string | null;
}

// ─── CANONICAL PROJECT TIMELINE ENTRY ────────────────────────────────────────

/**
 * A single entry in the canonical project interaction timeline.
 *
 * The timeline is a chronological, multi-channel view of all interactions
 * for a project. It preserves attribution and provenance.
 *
 * Example:
 *   03 Oct — website  — customer   — enquiry
 *   04 Oct — voice    — contractor — measurement discussion
 *   05 Oct — email    — customer   — drawing attached
 *   06 Oct — whatsapp — customer   — requested change
 */
export interface TimelineEntry {
  /**
   * The interaction this entry represents.
   */
  interactionId: string;

  /**
   * The project this entry belongs to.
   */
  projectId: string;

  /**
   * The channel type for display purposes.
   */
  channelType: ChannelType;

  /**
   * The participant ID, if known.
   */
  participantId: string | null;

  /**
   * The direction of the interaction.
   */
  direction: InteractionDirection;

  /**
   * ISO 8601 timestamp — used for chronological ordering.
   * null entries sort to the end.
   */
  timestamp: string | null;

  /**
   * A short plain-English summary of the interaction for display.
   * e.g. 'Customer enquiry', 'Drawing attached', 'Requested change'
   * null when no summary is available.
   */
  summary: string | null;

  /**
   * Whether this interaction has attachments.
   */
  hasAttachments: boolean;

  /**
   * Whether this interaction was identified as a duplicate.
   */
  isDuplicate: boolean;
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _channelCounter = 0;
let _interactionCounter = 0;
let _attachmentCounter = 0;

function makeChannelId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _channelCounter += 1;
  return `chan-${ts}-${_channelCounter}`;
}

function makeInteractionId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _interactionCounter += 1;
  return `int-${ts}-${_interactionCounter}`;
}

function makeAttachmentId(): string {
  const ts = typeof Date !== 'undefined' ? Date.now().toString(36) : '0';
  _attachmentCounter += 1;
  return `att-${ts}-${_attachmentCounter}`;
}

function nowIso(): string | null {
  return typeof Date !== 'undefined' ? new Date().toISOString() : null;
}

// ─── CHANNEL FACTORY ─────────────────────────────────────────────────────────

/**
 * Create a new ChannelRecord.
 *
 * Pure function — returns a new record, does not mutate any store.
 * The caller is responsible for persisting the record.
 */
export function createChannel(params: {
  type: ChannelType;
  projectId: string | null;
  participantId: string | null;
  label: string | null;
}): ChannelRecord {
  return {
    channelId: makeChannelId(),
    type: params.type,
    projectId: params.projectId,
    participantId: params.participantId,
    createdAt: nowIso(),
    lastActivityAt: null,
    active: true,
    label: params.label,
  };
}

// ─── CHANNEL RETRIEVAL ────────────────────────────────────────────────────────

/**
 * Retrieve a channel from a list by channelId.
 * Returns null when not found — never throws.
 * Pure function.
 */
export function getChannel(
  channels: ChannelRecord[],
  channelId: string,
): ChannelRecord | null {
  return channels.find(c => c.channelId === channelId) ?? null;
}

// ─── CHANNEL PROJECT MAPPING ──────────────────────────────────────────────────

/**
 * Return a copy of the channel with projectId set.
 * Pure function — does not mutate the original.
 */
export function mapChannelToProject(
  channel: ChannelRecord,
  projectId: string,
): ChannelRecord {
  return { ...channel, projectId };
}

// ─── CHANNEL ACTIVITY UPDATE ─────────────────────────────────────────────────

/**
 * Return a copy of the channel with lastActivityAt updated to now.
 * Pure function — does not mutate the original.
 */
export function touchChannel(channel: ChannelRecord): ChannelRecord {
  return { ...channel, lastActivityAt: nowIso() };
}

// ─── CHANNEL DEACTIVATE ───────────────────────────────────────────────────────

/**
 * Return a copy of the channel with active set to false.
 * Channels are never deleted — they are deactivated.
 * Pure function — does not mutate the original.
 */
export function deactivateChannel(channel: ChannelRecord): ChannelRecord {
  return { ...channel, active: false };
}

// ─── CHANNEL CAPABILITY QUERY ─────────────────────────────────────────────────

/**
 * Return whether a channel type supports a given capability.
 *
 * This reflects the declared capabilities of the channel abstraction —
 * NOT proof that an external integration exists.
 * Pure function.
 */
export function channelSupports(
  channelType: ChannelType,
  capability: ChannelCapability,
): boolean {
  return CHANNEL_CAPABILITIES[channelType].includes(capability);
}

/**
 * Return all declared capabilities for a channel type.
 * Pure function.
 */
export function getChannelCapabilities(channelType: ChannelType): ChannelCapability[] {
  return [...CHANNEL_CAPABILITIES[channelType]];
}

// ─── INTERACTION FACTORY ──────────────────────────────────────────────────────

/**
 * Create a new InteractionRecord.
 *
 * Pure function — returns a new record, does not mutate any store.
 * The caller is responsible for persisting the record and for idempotency
 * checking (via detectDuplicate) before calling this.
 *
 * @param params.channelId          The channel this interaction came through
 * @param params.channelType        The channel type (preserved for timeline accuracy)
 * @param params.projectId          The project this interaction belongs to (null if not yet known)
 * @param params.participantId      The participant (null if not yet known — never invented)
 * @param params.direction          inbound or outbound
 * @param params.content            Text content (null for voice-only etc.)
 * @param params.parentInteractionId For threading — null for top-level
 * @param params.correlationId      For grouping related interactions
 * @param params.externalMessageId  Provider message ID for idempotency
 * @param params.provenanceNote     Plain-English provenance description
 */
export function createInteraction(params: {
  channelId: string;
  channelType: ChannelType;
  projectId: string | null;
  participantId: string | null;
  direction: InteractionDirection;
  content: string | null;
  parentInteractionId?: string | null;
  correlationId?: string | null;
  externalMessageId?: string | null;
  provenanceNote?: string | null;
}): InteractionRecord {
  return {
    interactionId: makeInteractionId(),
    channelId: params.channelId,
    channelType: params.channelType,
    projectId: params.projectId,
    participantId: params.participantId,
    direction: params.direction,
    status: params.direction === 'inbound' ? 'received' : 'sent',
    timestamp: nowIso(),
    content: params.content,
    attachments: [],
    parentInteractionId: params.parentInteractionId ?? null,
    correlationId: params.correlationId ?? null,
    externalMessageId: params.externalMessageId ?? null,
    isDuplicate: false,
    provenanceNote: params.provenanceNote ?? null,
  };
}

// ─── INTERACTION STATUS UPDATE ────────────────────────────────────────────────

/**
 * Return a copy of the interaction with status updated.
 *
 * IMPORTANT: Do not set 'delivered' unless the actual channel integration
 * has confirmed delivery.
 * Pure function — does not mutate the original.
 */
export function setInteractionStatus(
  interaction: InteractionRecord,
  status: InteractionStatus,
): InteractionRecord {
  return { ...interaction, status };
}

// ─── INTERACTION PROJECT LINK ─────────────────────────────────────────────────

/**
 * Return a copy of the interaction with projectId set.
 *
 * This is the mechanism for cross-channel continuity: interactions from
 * different channels are linked to the SAME projectId.
 * Pure function — does not mutate the original.
 */
export function linkInteractionToProject(
  interaction: InteractionRecord,
  projectId: string,
): InteractionRecord {
  return { ...interaction, projectId };
}

// ─── ATTACHMENT ───────────────────────────────────────────────────────────────

/**
 * Create a new AttachmentReference.
 *
 * Pure function. The attachment is referenced — not claimed to be interpreted.
 * Interpretation is the responsibility of the Document Intelligence layer.
 */
export function createAttachment(params: {
  interactionId: string;
  filename: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  storageRef: string | null;
}): AttachmentReference {
  return {
    attachmentId: makeAttachmentId(),
    interactionId: params.interactionId,
    filename: params.filename,
    mimeType: params.mimeType,
    sizeBytes: params.sizeBytes,
    storageRef: params.storageRef,
    documentIntelligenceResultId: null,
    processed: false,
    receivedAt: nowIso(),
  };
}

/**
 * Return a copy of the interaction with the attachment appended.
 * Pure function — does not mutate the original.
 */
export function addAttachment(
  interaction: InteractionRecord,
  attachment: AttachmentReference,
): InteractionRecord {
  return {
    ...interaction,
    attachments: [...interaction.attachments, attachment],
  };
}

/**
 * Return a copy of the attachment with documentIntelligenceResultId set
 * and processed = true.
 *
 * Called by the Document Intelligence layer after processing.
 * Pure function — does not mutate the original.
 */
export function markAttachmentProcessed(
  attachment: AttachmentReference,
  documentIntelligenceResultId: string,
): AttachmentReference {
  return { ...attachment, documentIntelligenceResultId, processed: true };
}

// ─── IDEMPOTENCY / DUPLICATE DETECTION ───────────────────────────────────────

/**
 * Detect whether an incoming interaction is a duplicate of one already
 * in the provided list.
 *
 * Matching strategy (in order):
 * 1. If externalMessageId is non-null, match on (channelId + externalMessageId).
 * 2. Otherwise, match on (channelId + participantId + content + timestamp
 *    within a 2-second window) — a best-effort heuristic for channels that
 *    do not supply message IDs.
 *
 * Returns the matching existing interaction, or null if no duplicate found.
 *
 * IMPORTANT: When a duplicate is detected, the caller must NOT trigger new
 * project mutations. The duplicate interaction should be recorded with
 * isDuplicate = true for audit purposes.
 *
 * Pure function.
 */
export function detectDuplicate(
  incoming: InteractionRecord,
  existing: InteractionRecord[],
): InteractionRecord | null {
  // Strategy 1: external message ID match
  if (incoming.externalMessageId !== null) {
    const match = existing.find(
      e =>
        e.channelId === incoming.channelId &&
        e.externalMessageId === incoming.externalMessageId,
    );
    if (match) return match;
  }

  // Strategy 2: content + timestamp heuristic (2-second window)
  // Only used when the incoming interaction has no externalMessageId.
  // If externalMessageId is present, strategy 1 is authoritative — do not
  // fall through to the heuristic (avoids false positives when two different
  // messages happen to share the same content within the window).
  if (
    incoming.externalMessageId === null &&
    incoming.content !== null &&
    incoming.participantId !== null &&
    incoming.timestamp !== null
  ) {
    const incomingTs = new Date(incoming.timestamp).getTime();
    const match = existing.find(e => {
      if (
        e.channelId !== incoming.channelId ||
        e.participantId !== incoming.participantId ||
        e.content !== incoming.content ||
        e.timestamp === null
      ) {
        return false;
      }
      const existingTs = new Date(e.timestamp).getTime();
      return Math.abs(incomingTs - existingTs) <= 2000;
    });
    if (match) return match;
  }

  return null;
}

/**
 * Return a copy of the interaction marked as a duplicate.
 * Pure function — does not mutate the original.
 */
export function markAsDuplicate(interaction: InteractionRecord): InteractionRecord {
  return { ...interaction, isDuplicate: true };
}

// ─── RETRIEVAL ────────────────────────────────────────────────────────────────

/**
 * Return all interactions for a given project, across all channels.
 *
 * This is the cross-channel continuity query: all interactions that share
 * the same projectId, regardless of which channel they arrived through.
 *
 * Project isolation: only interactions with the matching projectId are
 * returned. Interactions for other projects are never included.
 *
 * Pure function.
 */
export function getInteractionsForProject(
  interactions: InteractionRecord[],
  projectId: string,
): InteractionRecord[] {
  return interactions.filter(i => i.projectId === projectId);
}

/**
 * Return all interactions for a given channel.
 * Pure function.
 */
export function getInteractionsForChannel(
  interactions: InteractionRecord[],
  channelId: string,
): InteractionRecord[] {
  return interactions.filter(i => i.channelId === channelId);
}

/**
 * Return all interactions in a thread (same correlationId).
 * Pure function.
 */
export function getThread(
  interactions: InteractionRecord[],
  correlationId: string,
): InteractionRecord[] {
  return interactions.filter(i => i.correlationId === correlationId);
}

/**
 * Return all replies to a given interaction (parentInteractionId match).
 * Pure function.
 */
export function getReplies(
  interactions: InteractionRecord[],
  parentInteractionId: string,
): InteractionRecord[] {
  return interactions.filter(i => i.parentInteractionId === parentInteractionId);
}

// ─── CANONICAL PROJECT TIMELINE ───────────────────────────────────────────────

/**
 * Build a chronological project interaction timeline from a list of
 * interactions, all belonging to the same project.
 *
 * The timeline:
 * - Contains one entry per non-duplicate interaction for the project.
 * - Is sorted chronologically (oldest first). Null timestamps sort to the end.
 * - Preserves attribution (participantId) and provenance.
 * - Spans multiple channels — this is the cross-channel view.
 *
 * @param interactions  All interactions (will be filtered to projectId)
 * @param projectId     The project to build the timeline for
 * @param summaryFn     Optional function to generate a summary string per interaction
 */
export function buildTimeline(
  interactions: InteractionRecord[],
  projectId: string,
  summaryFn?: (interaction: InteractionRecord) => string | null,
): TimelineEntry[] {
  const projectInteractions = getInteractionsForProject(interactions, projectId)
    .filter(i => !i.isDuplicate);

  const entries: TimelineEntry[] = projectInteractions.map(i => ({
    interactionId: i.interactionId,
    projectId,
    channelType: i.channelType,
    participantId: i.participantId,
    direction: i.direction,
    timestamp: i.timestamp,
    summary: summaryFn ? summaryFn(i) : (i.content ? i.content.slice(0, 80) : null),
    hasAttachments: i.attachments.length > 0,
    isDuplicate: i.isDuplicate,
  }));

  // Sort chronologically — null timestamps sort to the end
  entries.sort((a, b) => {
    if (a.timestamp === null && b.timestamp === null) return 0;
    if (a.timestamp === null) return 1;
    if (b.timestamp === null) return -1;
    return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });

  return entries;
}
