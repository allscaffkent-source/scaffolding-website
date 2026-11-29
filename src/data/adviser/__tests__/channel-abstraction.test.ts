/**
 * Channel Abstraction & Cross-Channel Continuity — Tests (Item 3 of 8)
 *
 * Covers all 15 areas from the specification:
 *   1.  Channel creation — stable ID, type, defaults
 *   2.  Stable interaction IDs — uniqueness, format
 *   3.  Inbound / outbound direction
 *   4.  Timestamps — set on creation, never fabricated
 *   5.  Participant linking — set when known, null when not
 *   6.  Project linking — cross-channel continuity
 *   7.  Attachment references — referenced not interpreted
 *   8.  Threading / correlation
 *   9.  Channel capabilities — declared, not proof of integration
 *  10.  Processing / delivery status
 *  11.  Cross-channel continuity — same project, different channels
 *  12.  Canonical timeline ordering — chronological, multi-channel
 *  13.  Duplicate / idempotency handling
 *  14.  Project isolation — Project A ≠ Project B
 *  15.  Channel-neutral provenance — channel does not determine truth
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — originator and developer of the Ask It product concept,
 * workflow and specification.
 */

import { describe, it, expect } from 'vitest';

import {
  createChannel,
  getChannel,
  mapChannelToProject,
  touchChannel,
  deactivateChannel,
  channelSupports,
  getChannelCapabilities,
  CHANNEL_CAPABILITIES,
  createInteraction,
  setInteractionStatus,
  linkInteractionToProject,
  createAttachment,
  addAttachment,
  markAttachmentProcessed,
  detectDuplicate,
  markAsDuplicate,
  getInteractionsForProject,
  getInteractionsForChannel,
  getThread,
  getReplies,
  buildTimeline,
} from '../channel';

import type {
  ChannelType,
  ChannelCapability,
  InteractionRecord,
} from '../channel';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function makeWebsiteChannel(projectId: string | null = null) {
  return createChannel({ type: 'website', projectId, participantId: null, label: null });
}

function makeWhatsAppChannel(projectId: string | null = null) {
  return createChannel({ type: 'whatsapp', projectId, participantId: null, label: null });
}

function makeInbound(
  channelId: string,
  projectId: string | null,
  content: string,
  participantId: string | null = 'part-001',
): InteractionRecord {
  return createInteraction({
    channelId,
    channelType: 'website',
    projectId,
    participantId,
    direction: 'inbound',
    content,
  });
}

function makeInboundWithTimestamp(
  channelId: string,
  projectId: string,
  content: string,
  timestamp: string,
): InteractionRecord {
  const i = createInteraction({
    channelId,
    channelType: 'website',
    projectId,
    participantId: 'part-001',
    direction: 'inbound',
    content,
  });
  // Override timestamp for timeline ordering tests
  return { ...i, timestamp };
}

// ─── SECTION 1: Channel creation ─────────────────────────────────────────────

describe('Channel creation', () => {

  it('createChannel returns a ChannelRecord with channelId set', () => {
    const c = makeWebsiteChannel();
    expect(c.channelId).toBeTruthy();
    expect(typeof c.channelId).toBe('string');
  });

  it('channelId starts with "chan-"', () => {
    const c = makeWebsiteChannel();
    expect(c.channelId.startsWith('chan-')).toBe(true);
  });

  it('sets type correctly', () => {
    const c = makeWebsiteChannel();
    expect(c.type).toBe('website');
  });

  it('active is true on creation', () => {
    const c = makeWebsiteChannel();
    expect(c.active).toBe(true);
  });

  it('createdAt is a valid ISO timestamp', () => {
    const c = makeWebsiteChannel();
    expect(c.createdAt).not.toBeNull();
    expect(new Date(c.createdAt!).getFullYear()).toBeGreaterThan(2020);
  });

  it('lastActivityAt is null on creation', () => {
    const c = makeWebsiteChannel();
    expect(c.lastActivityAt).toBeNull();
  });

  it('projectId is null when not provided', () => {
    const c = makeWebsiteChannel();
    expect(c.projectId).toBeNull();
  });

  it('all channel types are accepted', () => {
    const types: ChannelType[] = ['website', 'voice', 'whatsapp', 'sms', 'email', 'other'];
    for (const type of types) {
      const c = createChannel({ type, projectId: null, participantId: null, label: null });
      expect(c.type).toBe(type);
    }
  });

  it('getChannel retrieves by channelId', () => {
    const a = makeWebsiteChannel();
    const b = makeWebsiteChannel();
    const found = getChannel([a, b], b.channelId);
    expect(found?.channelId).toBe(b.channelId);
  });

  it('getChannel returns null for unknown ID', () => {
    const c = makeWebsiteChannel();
    expect(getChannel([c], 'chan-unknown')).toBeNull();
  });

  it('mapChannelToProject sets projectId', () => {
    const c = makeWebsiteChannel();
    const mapped = mapChannelToProject(c, 'proj-abc');
    expect(mapped.projectId).toBe('proj-abc');
  });

  it('mapChannelToProject does not mutate original', () => {
    const c = makeWebsiteChannel();
    mapChannelToProject(c, 'proj-abc');
    expect(c.projectId).toBeNull();
  });

  it('touchChannel updates lastActivityAt', () => {
    const c = makeWebsiteChannel();
    const touched = touchChannel(c);
    expect(touched.lastActivityAt).not.toBeNull();
  });

  it('deactivateChannel sets active to false', () => {
    const c = makeWebsiteChannel();
    const deactivated = deactivateChannel(c);
    expect(deactivated.active).toBe(false);
  });

  it('deactivateChannel does not mutate original', () => {
    const c = makeWebsiteChannel();
    deactivateChannel(c);
    expect(c.active).toBe(true);
  });
});

// ─── SECTION 2: Stable interaction IDs ───────────────────────────────────────

describe('Stable interaction IDs', () => {

  it('interactionId is set on creation', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    expect(i.interactionId).toBeTruthy();
  });

  it('interactionId starts with "int-"', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    expect(i.interactionId.startsWith('int-')).toBe(true);
  });

  it('two interactions have different IDs', () => {
    const c = makeWebsiteChannel();
    const a = makeInbound(c.channelId, null, 'hello');
    const b = makeInbound(c.channelId, null, 'world');
    expect(a.interactionId).not.toBe(b.interactionId);
  });

  it('interactionId does not change after status update', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    const original = i.interactionId;
    const updated = setInteractionStatus(i, 'processed');
    expect(updated.interactionId).toBe(original);
  });

  it('interactionId does not change after project link', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    const original = i.interactionId;
    const linked = linkInteractionToProject(i, 'proj-abc');
    expect(linked.interactionId).toBe(original);
  });
});

// ─── SECTION 3: Inbound / outbound direction ─────────────────────────────────

describe('Interaction direction', () => {

  it('inbound interaction has direction "inbound"', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: null, participantId: null,
      direction: 'inbound', content: 'hello',
    });
    expect(i.direction).toBe('inbound');
  });

  it('outbound interaction has direction "outbound"', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: null, participantId: null,
      direction: 'outbound', content: 'reply',
    });
    expect(i.direction).toBe('outbound');
  });

  it('inbound interaction starts with status "received"', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: null, participantId: null,
      direction: 'inbound', content: 'hello',
    });
    expect(i.status).toBe('received');
  });

  it('outbound interaction starts with status "sent"', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: null, participantId: null,
      direction: 'outbound', content: 'reply',
    });
    expect(i.status).toBe('sent');
  });
});

// ─── SECTION 4: Timestamps ────────────────────────────────────────────────────

describe('Timestamps', () => {

  it('interaction timestamp is set on creation', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    expect(i.timestamp).not.toBeNull();
  });

  it('interaction timestamp is a valid ISO string', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    expect(() => new Date(i.timestamp!)).not.toThrow();
    expect(new Date(i.timestamp!).getFullYear()).toBeGreaterThan(2020);
  });

  it('attachment receivedAt is set on creation', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'plan.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 12345,
      storageRef: null,
    });
    expect(att.receivedAt).not.toBeNull();
  });
});

// ─── SECTION 5: Participant linking ──────────────────────────────────────────

describe('Participant linking', () => {

  it('participantId is set when provided', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: null, participantId: 'part-001',
      direction: 'inbound', content: 'hello',
    });
    expect(i.participantId).toBe('part-001');
  });

  it('participantId is null when not provided', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: null, participantId: null,
      direction: 'inbound', content: 'hello',
    });
    expect(i.participantId).toBeNull();
  });

  it('participantId null does not mean participant was invented', () => {
    // The model must not silently create participant identity.
    // A null participantId is the correct representation of an unknown participant.
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: null, participantId: null,
      direction: 'inbound', content: 'hello',
    });
    expect(i.participantId).toBeNull();
    // No participant was created — the interaction simply has no participant link
  });
});

// ─── SECTION 6: Project linking ───────────────────────────────────────────────

describe('Project linking', () => {

  it('projectId is null when not provided', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    expect(i.projectId).toBeNull();
  });

  it('linkInteractionToProject sets projectId', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    const linked = linkInteractionToProject(i, 'proj-abc');
    expect(linked.projectId).toBe('proj-abc');
  });

  it('linkInteractionToProject does not mutate original', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    linkInteractionToProject(i, 'proj-abc');
    expect(i.projectId).toBeNull();
  });

  it('interaction can be created with projectId directly', () => {
    const c = makeWebsiteChannel('proj-abc');
    const i = makeInbound(c.channelId, 'proj-abc', 'hello');
    expect(i.projectId).toBe('proj-abc');
  });
});

// ─── SECTION 7: Attachment references ────────────────────────────────────────

describe('Attachment references', () => {

  it('createAttachment returns an AttachmentReference with attachmentId', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'plan.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 12345,
      storageRef: null,
    });
    expect(att.attachmentId).toBeTruthy();
    expect(att.attachmentId.startsWith('att-')).toBe(true);
  });

  it('attachment is linked to its interaction', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'plan.pdf',
      mimeType: 'application/pdf',
      sizeBytes: null,
      storageRef: null,
    });
    expect(att.interactionId).toBe(i.interactionId);
  });

  it('attachment starts as not processed', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'photo.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: null,
      storageRef: null,
    });
    expect(att.processed).toBe(false);
    expect(att.documentIntelligenceResultId).toBeNull();
  });

  it('addAttachment appends to interaction', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'plan.pdf',
      mimeType: 'application/pdf',
      sizeBytes: null,
      storageRef: null,
    });
    const updated = addAttachment(i, att);
    expect(updated.attachments.length).toBe(1);
    expect(updated.attachments[0].attachmentId).toBe(att.attachmentId);
  });

  it('addAttachment does not mutate original interaction', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'plan.pdf',
      mimeType: 'application/pdf',
      sizeBytes: null,
      storageRef: null,
    });
    addAttachment(i, att);
    expect(i.attachments.length).toBe(0);
  });

  it('markAttachmentProcessed sets processed and resultId', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'plan.pdf',
      mimeType: 'application/pdf',
      sizeBytes: null,
      storageRef: null,
    });
    const processed = markAttachmentProcessed(att, 'di-result-001');
    expect(processed.processed).toBe(true);
    expect(processed.documentIntelligenceResultId).toBe('di-result-001');
  });

  it('markAttachmentProcessed does not mutate original', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'plan.pdf',
      mimeType: 'application/pdf',
      sizeBytes: null,
      storageRef: null,
    });
    markAttachmentProcessed(att, 'di-result-001');
    expect(att.processed).toBe(false);
  });

  it('attachment presence does not claim interpretation', () => {
    // The model must not claim a file has been interpreted merely because
    // it is attached. processed = false is the correct initial state.
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'see attached');
    const att = createAttachment({
      interactionId: i.interactionId,
      filename: 'drawing.dwg',
      mimeType: 'application/acad',
      sizeBytes: null,
      storageRef: null,
    });
    expect(att.processed).toBe(false);
    expect(att.documentIntelligenceResultId).toBeNull();
  });

  it('multiple attachments can be added to one interaction', () => {
    const c = makeWebsiteChannel();
    let i = makeInbound(c.channelId, null, 'see attached');
    const att1 = createAttachment({ interactionId: i.interactionId, filename: 'a.pdf', mimeType: 'application/pdf', sizeBytes: null, storageRef: null });
    const att2 = createAttachment({ interactionId: i.interactionId, filename: 'b.jpg', mimeType: 'image/jpeg', sizeBytes: null, storageRef: null });
    i = addAttachment(i, att1);
    i = addAttachment(i, att2);
    expect(i.attachments.length).toBe(2);
  });
});

// ─── SECTION 8: Threading / correlation ──────────────────────────────────────

describe('Threading and correlation', () => {

  it('parentInteractionId is null by default', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    expect(i.parentInteractionId).toBeNull();
  });

  it('parentInteractionId can be set', () => {
    const c = makeWebsiteChannel();
    const parent = makeInbound(c.channelId, 'proj-abc', 'hello');
    const reply = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: null,
      direction: 'outbound', content: 'reply',
      parentInteractionId: parent.interactionId,
    });
    expect(reply.parentInteractionId).toBe(parent.interactionId);
  });

  it('getReplies returns interactions with matching parentInteractionId', () => {
    const c = makeWebsiteChannel();
    const parent = makeInbound(c.channelId, 'proj-abc', 'hello');
    const reply = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: null,
      direction: 'outbound', content: 'reply',
      parentInteractionId: parent.interactionId,
    });
    const unrelated = makeInbound(c.channelId, 'proj-abc', 'other');
    const replies = getReplies([parent, reply, unrelated], parent.interactionId);
    expect(replies.length).toBe(1);
    expect(replies[0].interactionId).toBe(reply.interactionId);
  });

  it('correlationId groups related interactions', () => {
    const c = makeWebsiteChannel();
    const corrId = 'corr-001';
    const i1 = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: null,
      direction: 'inbound', content: 'first',
      correlationId: corrId,
    });
    const i2 = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: null,
      direction: 'outbound', content: 'second',
      correlationId: corrId,
    });
    const unrelated = makeInbound(c.channelId, 'proj-abc', 'other');
    const thread = getThread([i1, i2, unrelated], corrId);
    expect(thread.length).toBe(2);
  });

  it('getThread returns empty array when no matching correlationId', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, 'proj-abc', 'hello');
    expect(getThread([i], 'corr-nonexistent')).toEqual([]);
  });
});

// ─── SECTION 9: Channel capabilities ─────────────────────────────────────────

describe('Channel capabilities', () => {

  it('website supports text', () => {
    expect(channelSupports('website', 'text')).toBe(true);
  });

  it('website supports attachments', () => {
    expect(channelSupports('website', 'attachments')).toBe(true);
  });

  it('website does not support delivery-receipts', () => {
    expect(channelSupports('website', 'delivery-receipts')).toBe(false);
  });

  it('voice supports voice capability', () => {
    expect(channelSupports('voice', 'voice')).toBe(true);
  });

  it('voice does not support documents', () => {
    expect(channelSupports('voice', 'documents')).toBe(false);
  });

  it('whatsapp supports delivery-receipts', () => {
    expect(channelSupports('whatsapp', 'delivery-receipts')).toBe(true);
  });

  it('sms supports text only', () => {
    const caps = getChannelCapabilities('sms');
    expect(caps).toContain('text');
    expect(caps).not.toContain('documents');
    expect(caps).not.toContain('voice');
  });

  it('email supports documents', () => {
    expect(channelSupports('email', 'documents')).toBe(true);
  });

  it('getChannelCapabilities returns a copy — mutation does not affect CHANNEL_CAPABILITIES', () => {
    const caps = getChannelCapabilities('website');
    const originalLength = CHANNEL_CAPABILITIES.website.length;
    (caps as ChannelCapability[]).push('delivery-receipts');
    expect(CHANNEL_CAPABILITIES.website.length).toBe(originalLength);
  });

  it('capabilities are declared — not proof of external integration', () => {
    // whatsapp has delivery-receipts declared but no real integration exists
    expect(channelSupports('whatsapp', 'delivery-receipts')).toBe(true);
    // This is a capability declaration, not a claim that WhatsApp is connected
  });
});

// ─── SECTION 10: Processing / delivery status ─────────────────────────────────

describe('Processing and delivery status', () => {

  it('setInteractionStatus updates status', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    const updated = setInteractionStatus(i, 'processed');
    expect(updated.status).toBe('processed');
  });

  it('setInteractionStatus does not mutate original', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    setInteractionStatus(i, 'processed');
    expect(i.status).toBe('received');
  });

  it('all status values are accepted', () => {
    const statuses = ['received', 'processing', 'processed', 'sent', 'delivered', 'failed'] as const;
    const c = makeWebsiteChannel();
    for (const status of statuses) {
      const i = makeInbound(c.channelId, null, 'hello');
      const updated = setInteractionStatus(i, status);
      expect(updated.status).toBe(status);
    }
  });

  it('status transitions: received → processing → processed', () => {
    const c = makeWebsiteChannel();
    let i = makeInbound(c.channelId, null, 'hello');
    expect(i.status).toBe('received');
    i = setInteractionStatus(i, 'processing');
    expect(i.status).toBe('processing');
    i = setInteractionStatus(i, 'processed');
    expect(i.status).toBe('processed');
  });

  it('failed status can be set', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, null, 'hello');
    const failed = setInteractionStatus(i, 'failed');
    expect(failed.status).toBe('failed');
  });
});

// ─── SECTION 11: Cross-channel continuity ────────────────────────────────────

describe('Cross-channel continuity', () => {

  it('interactions from different channels can share the same projectId', () => {
    const webChannel = makeWebsiteChannel();
    const waChannel = makeWhatsAppChannel();
    const projectId = 'proj-abc';

    const webInteraction = createInteraction({
      channelId: webChannel.channelId, channelType: 'website',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'The scaffold needs to be 10 metres.',
    });
    const waInteraction = createInteraction({
      channelId: waChannel.channelId, channelType: 'whatsapp',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'Actually make that 12 metres.',
    });

    expect(webInteraction.projectId).toBe(projectId);
    expect(waInteraction.projectId).toBe(projectId);
  });

  it('getInteractionsForProject returns interactions from all channels', () => {
    const webChannel = makeWebsiteChannel();
    const waChannel = makeWhatsAppChannel();
    const projectId = 'proj-abc';

    const webInt = createInteraction({
      channelId: webChannel.channelId, channelType: 'website',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'website message',
    });
    const waInt = createInteraction({
      channelId: waChannel.channelId, channelType: 'whatsapp',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'whatsapp message',
    });

    const all = getInteractionsForProject([webInt, waInt], projectId);
    expect(all.length).toBe(2);
    expect(all.map(i => i.channelType)).toContain('website');
    expect(all.map(i => i.channelType)).toContain('whatsapp');
  });

  it('a channel change does NOT create a new project', () => {
    // Both interactions share the same projectId — the project is not duplicated
    const webChannel = makeWebsiteChannel();
    const emailChannel = createChannel({ type: 'email', projectId: null, participantId: null, label: null });
    const projectId = 'proj-abc';

    const i1 = createInteraction({
      channelId: webChannel.channelId, channelType: 'website',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'initial enquiry',
    });
    const i2 = createInteraction({
      channelId: emailChannel.channelId, channelType: 'email',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'follow-up by email',
    });

    expect(i1.projectId).toBe(i2.projectId);
  });

  it('getInteractionsForChannel returns only interactions for that channel', () => {
    const webChannel = makeWebsiteChannel();
    const waChannel = makeWhatsAppChannel();
    const projectId = 'proj-abc';

    const webInt = createInteraction({
      channelId: webChannel.channelId, channelType: 'website',
      projectId, participantId: null, direction: 'inbound', content: 'web',
    });
    const waInt = createInteraction({
      channelId: waChannel.channelId, channelType: 'whatsapp',
      projectId, participantId: null, direction: 'inbound', content: 'wa',
    });

    const webOnly = getInteractionsForChannel([webInt, waInt], webChannel.channelId);
    expect(webOnly.length).toBe(1);
    expect(webOnly[0].channelType).toBe('website');
  });
});

// ─── SECTION 12: Canonical timeline ordering ──────────────────────────────────

describe('Canonical project timeline', () => {

  it('buildTimeline returns entries sorted chronologically', () => {
    const c = makeWebsiteChannel();
    const projectId = 'proj-abc';

    const i1 = makeInboundWithTimestamp(c.channelId, projectId, 'first',  '2026-10-03T09:00:00Z');
    const i2 = makeInboundWithTimestamp(c.channelId, projectId, 'second', '2026-10-03T11:00:00Z');
    const i3 = makeInboundWithTimestamp(c.channelId, projectId, 'third',  '2026-10-03T10:00:00Z');

    const timeline = buildTimeline([i1, i2, i3], projectId);
    expect(timeline.length).toBe(3);
    expect(timeline[0].summary).toBe('first');
    expect(timeline[1].summary).toBe('third');
    expect(timeline[2].summary).toBe('second');
  });

  it('buildTimeline includes interactions from multiple channels', () => {
    const webChannel = makeWebsiteChannel();
    const waChannel = makeWhatsAppChannel();
    const projectId = 'proj-abc';

    const webInt = { ...makeInboundWithTimestamp(webChannel.channelId, projectId, 'web enquiry', '2026-10-03T09:00:00Z'), channelType: 'website' as ChannelType };
    const waInt  = { ...makeInboundWithTimestamp(waChannel.channelId,  projectId, 'wa update',   '2026-10-04T10:00:00Z'), channelType: 'whatsapp' as ChannelType };

    const timeline = buildTimeline([webInt, waInt], projectId);
    expect(timeline.length).toBe(2);
    expect(timeline[0].channelType).toBe('website');
    expect(timeline[1].channelType).toBe('whatsapp');
  });

  it('buildTimeline excludes duplicate interactions', () => {
    const c = makeWebsiteChannel();
    const projectId = 'proj-abc';

    const i1 = makeInboundWithTimestamp(c.channelId, projectId, 'original', '2026-10-03T09:00:00Z');
    const dup = markAsDuplicate({ ...i1, interactionId: 'int-dup' });

    const timeline = buildTimeline([i1, dup], projectId);
    expect(timeline.length).toBe(1);
    expect(timeline[0].interactionId).toBe(i1.interactionId);
  });

  it('buildTimeline null timestamps sort to the end', () => {
    const c = makeWebsiteChannel();
    const projectId = 'proj-abc';

    const withTs    = makeInboundWithTimestamp(c.channelId, projectId, 'has timestamp', '2026-10-03T09:00:00Z');
    const withoutTs = { ...makeInbound(c.channelId, projectId, 'no timestamp'), timestamp: null };

    const timeline = buildTimeline([withoutTs, withTs], projectId);
    expect(timeline[0].interactionId).toBe(withTs.interactionId);
    expect(timeline[1].interactionId).toBe(withoutTs.interactionId);
  });

  it('buildTimeline entry has hasAttachments = true when attachments present', () => {
    const c = makeWebsiteChannel();
    const projectId = 'proj-abc';

    let i = makeInboundWithTimestamp(c.channelId, projectId, 'with attachment', '2026-10-03T09:00:00Z');
    const att = createAttachment({ interactionId: i.interactionId, filename: 'plan.pdf', mimeType: 'application/pdf', sizeBytes: null, storageRef: null });
    i = addAttachment(i, att);

    const timeline = buildTimeline([i], projectId);
    expect(timeline[0].hasAttachments).toBe(true);
  });

  it('buildTimeline preserves participantId attribution', () => {
    const c = makeWebsiteChannel();
    const projectId = 'proj-abc';

    const i = makeInboundWithTimestamp(c.channelId, projectId, 'hello', '2026-10-03T09:00:00Z');
    const timeline = buildTimeline([i], projectId);
    expect(timeline[0].participantId).toBe('part-001');
  });

  it('buildTimeline accepts a custom summaryFn', () => {
    const c = makeWebsiteChannel();
    const projectId = 'proj-abc';

    const i = makeInboundWithTimestamp(c.channelId, projectId, 'hello', '2026-10-03T09:00:00Z');
    const timeline = buildTimeline([i], projectId, () => 'custom summary');
    expect(timeline[0].summary).toBe('custom summary');
  });
});

// ─── SECTION 13: Duplicate / idempotency handling ────────────────────────────

describe('Duplicate and idempotency handling', () => {

  it('detectDuplicate returns null when no duplicate exists', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, 'proj-abc', 'hello');
    expect(detectDuplicate(i, [])).toBeNull();
  });

  it('detectDuplicate matches on externalMessageId + channelId', () => {
    const c = makeWebsiteChannel();
    const existing = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: 'part-001',
      direction: 'inbound', content: 'hello',
      externalMessageId: 'ext-msg-001',
    });
    const incoming = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: 'part-001',
      direction: 'inbound', content: 'hello',
      externalMessageId: 'ext-msg-001',
    });
    const dup = detectDuplicate(incoming, [existing]);
    expect(dup).not.toBeNull();
    expect(dup!.interactionId).toBe(existing.interactionId);
  });

  it('detectDuplicate does not match different externalMessageId', () => {
    const c = makeWebsiteChannel();
    const existing = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: 'part-001',
      direction: 'inbound', content: 'hello',
      externalMessageId: 'ext-msg-001',
    });
    const incoming = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: 'part-001',
      direction: 'inbound', content: 'hello',
      externalMessageId: 'ext-msg-002',
    });
    expect(detectDuplicate(incoming, [existing])).toBeNull();
  });

  it('detectDuplicate does not match same externalMessageId on different channel', () => {
    const c1 = makeWebsiteChannel();
    const c2 = makeWhatsAppChannel();
    const existing = createInteraction({
      channelId: c1.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: 'part-001',
      direction: 'inbound', content: 'hello',
      externalMessageId: 'ext-msg-001',
    });
    const incoming = createInteraction({
      channelId: c2.channelId, channelType: 'whatsapp',
      projectId: 'proj-abc', participantId: 'part-001',
      direction: 'inbound', content: 'hello',
      externalMessageId: 'ext-msg-001',
    });
    expect(detectDuplicate(incoming, [existing])).toBeNull();
  });

  it('markAsDuplicate sets isDuplicate = true', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, 'proj-abc', 'hello');
    const dup = markAsDuplicate(i);
    expect(dup.isDuplicate).toBe(true);
  });

  it('markAsDuplicate does not mutate original', () => {
    const c = makeWebsiteChannel();
    const i = makeInbound(c.channelId, 'proj-abc', 'hello');
    markAsDuplicate(i);
    expect(i.isDuplicate).toBe(false);
  });

  it('duplicate interaction is excluded from timeline', () => {
    const c = makeWebsiteChannel();
    const projectId = 'proj-abc';
    const i = makeInboundWithTimestamp(c.channelId, projectId, 'original', '2026-10-03T09:00:00Z');
    const dup = markAsDuplicate({ ...i, interactionId: 'int-dup-x' });
    const timeline = buildTimeline([i, dup], projectId);
    expect(timeline.length).toBe(1);
  });
});

// ─── SECTION 14: Project isolation ───────────────────────────────────────────

describe('Project isolation', () => {

  it('getInteractionsForProject returns only interactions for the specified project', () => {
    const c = makeWebsiteChannel();
    const iA = makeInbound(c.channelId, 'proj-A', 'message for A');
    const iB = makeInbound(c.channelId, 'proj-B', 'message for B');

    const forA = getInteractionsForProject([iA, iB], 'proj-A');
    expect(forA.length).toBe(1);
    expect(forA[0].projectId).toBe('proj-A');
  });

  it('Project A interactions are never returned for Project B', () => {
    const c = makeWebsiteChannel();
    const iA = makeInbound(c.channelId, 'proj-A', 'message for A');
    const iB = makeInbound(c.channelId, 'proj-B', 'message for B');

    const forB = getInteractionsForProject([iA, iB], 'proj-B');
    expect(forB.every(i => i.projectId === 'proj-B')).toBe(true);
  });

  it('buildTimeline for Project A does not include Project B interactions', () => {
    const c = makeWebsiteChannel();
    const iA = makeInboundWithTimestamp(c.channelId, 'proj-A', 'A message', '2026-10-03T09:00:00Z');
    const iB = makeInboundWithTimestamp(c.channelId, 'proj-B', 'B message', '2026-10-03T10:00:00Z');

    const timeline = buildTimeline([iA, iB], 'proj-A');
    expect(timeline.length).toBe(1);
    expect(timeline[0].projectId).toBe('proj-A');
  });

  it('null projectId interactions are not returned for any project', () => {
    const c = makeWebsiteChannel();
    const unlinked = makeInbound(c.channelId, null, 'not yet linked');
    const forA = getInteractionsForProject([unlinked], 'proj-A');
    expect(forA.length).toBe(0);
  });
});

// ─── SECTION 15: Channel-neutral provenance ───────────────────────────────────

describe('Channel-neutral provenance', () => {

  it('channelType is preserved on the interaction record', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: null,
      direction: 'inbound', content: 'hello',
    });
    expect(i.channelType).toBe('website');
  });

  it('channelType is preserved even after project link', () => {
    const c = makeWhatsAppChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'whatsapp',
      projectId: null, participantId: null,
      direction: 'inbound', content: 'hello',
    });
    const linked = linkInteractionToProject(i, 'proj-abc');
    expect(linked.channelType).toBe('whatsapp');
  });

  it('provenanceNote is stored on the interaction', () => {
    const c = makeWebsiteChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'website',
      projectId: 'proj-abc', participantId: null,
      direction: 'inbound', content: 'hello',
      provenanceNote: 'Received via website chat widget on 3 Oct 2026.',
    });
    expect(i.provenanceNote).toBe('Received via website chat widget on 3 Oct 2026.');
  });

  it('channel type does NOT determine truth — whatsapp and website interactions are equal in authority', () => {
    // The model must not treat one channel as inherently more authoritative.
    // Both interactions are plain InteractionRecords with no authority weighting.
    const webChannel = makeWebsiteChannel();
    const waChannel = makeWhatsAppChannel();
    const projectId = 'proj-abc';

    const webInt = createInteraction({
      channelId: webChannel.channelId, channelType: 'website',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'scaffold length is 8m',
    });
    const waInt = createInteraction({
      channelId: waChannel.channelId, channelType: 'whatsapp',
      projectId, participantId: 'part-001',
      direction: 'inbound', content: 'scaffold length is 10m',
    });

    // Neither interaction has an authority field — channel does not determine truth
    expect('authority' in webInt).toBe(false);
    expect('authority' in waInt).toBe(false);
    // Both are plain interactions — authority is determined by participant model
    expect(webInt.channelType).toBe('website');
    expect(waInt.channelType).toBe('whatsapp');
  });

  it('externalMessageId is stored for provenance tracing', () => {
    const c = makeWhatsAppChannel();
    const i = createInteraction({
      channelId: c.channelId, channelType: 'whatsapp',
      projectId: 'proj-abc', participantId: null,
      direction: 'inbound', content: 'hello',
      externalMessageId: 'wa-msg-abc123',
    });
    expect(i.externalMessageId).toBe('wa-msg-abc123');
  });

  it('timeline entry preserves channelType for attribution', () => {
    const waChannel = makeWhatsAppChannel();
    const projectId = 'proj-abc';
    const i = {
      ...makeInboundWithTimestamp(waChannel.channelId, projectId, 'wa message', '2026-10-03T09:00:00Z'),
      channelType: 'whatsapp' as ChannelType,
    };
    const timeline = buildTimeline([i], projectId);
    expect(timeline[0].channelType).toBe('whatsapp');
  });
});
