/**
 * CustomerAdviser — Ask a Scaffolder
 *
 * A multi-turn conversational adviser that helps customers describe their
 * scaffolding project. Powered by the Scaffolder Brain and Conversation
 * Context layers. Session is persisted to browser storage so the conversation
 * survives page refresh.
 *
 * VOICE INPUT:
 *   Voice is an input method only — not a second brain. Spoken turns feed
 *   the same Scaffolding Brain as typed turns. The Web Speech API is used
 *   for transcription; no audio is retained after transcription.
 *
 *   TWO-STAGE TURN MODEL:
 *   MICROPHONE BUTTON = record / stop recording only.
 *   SEND ARROW        = submit the message to the Brain.
 *   These are two completely separate actions.
 *
 *   When the customer stops recording, the transcript appears in the input
 *   field. The customer reviews, edits if desired, and presses Send.
 *   Nothing is submitted automatically — not on silence, not on speech-end,
 *   not on stop(). The customer controls when their turn is finished.
 *
 *   Voice states: idle → listening → processing → idle (or error)
 *   Interim transcripts are shown live in the input field.
 *   Mixed voice + typed conversations share one continuous session.
 *
 * SSR / HYDRATION SAFETY:
 *   - The component renders an identical static shell on server and client
 *     during the first render pass (isHydrated = false).
 *   - Session is loaded from browser storage only inside a useEffect, which
 *     runs exclusively on the client after hydration.
 *   - This eliminates all hydration mismatch risk.
 *
 * SESSION PERSISTENCE:
 *   - saveSession() is called after every addTurn() — synchronous, < 1 ms.
 *   - loadSession() is called once in useEffect on mount.
 *   - Storage: sessionStorage (primary) + localStorage (fallback, 4-hour TTL).
 *   - Survives: page refresh, tab navigation, tab close/reopen within TTL.
 *
 * SCOPE RULES (enforced by conversation-context.ts):
 *   - Never asks the same question twice.
 *   - Scope expansion ("I've also got a chimney") is NOT a topic reset.
 *   - Pronoun resolution ("it", "that", "there") uses full turn history.
 *   - "The side" without left/right triggers a clarification question.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  createConversation,
  addTurn,
  addDocumentTurn,
  commitSelectedAddress,
  shouldRequestPhotos,
  type ConversationSession,
  type ConversationTurn,
} from '@/data/adviser/conversation-context';
import ActionCard from './ActionCard';
import ProjectUpdateCard from './ProjectUpdateCard';
import type { EpistemicContextResult } from '@/data/adviser/epistemic-context';
import { processDocumentInput } from '@/data/adviser/document-intelligence';
import {
  saveSession,
  loadSession,
  clearSession,
} from '@/data/adviser/session-storage';
import { saveHandoff, clearHandoff } from '@/data/adviser/adviser-handoff';
import { callAIReasoning, hasSignificantIssues, getBlockingIssues } from '@/data/adviser/ai-reasoning-client';
import { resolve } from '@/data/adviser/resolver';
import { buildJobSummary, isPricingInvitation, type BrainResult } from '@/data/adviser/scaffolder-brain';
import {
  PHONE,
  PHONE_HREF,
  WHATSAPP_HREF,
  WORK_LABELS,
  GREETING,
  buildAdviserResponse,
  applyResponseSideEffects,
  hasMinimumForDecisionPanel,
  detectContactIntent,
  wrapWithLanguage,
} from '@/data/adviser/response-builder';
import { normaliseSpeech } from '@/data/adviser/speech-normalise';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import AddressFinderInput from './AddressFinderInput';
import {
  buildSelectedAddress,
  shouldShowAddressFinder,
  buildAddressConfirmedAcknowledgement,
  type AddressSearchResult,
} from '@/data/adviser/address-search';
import { useVoiceOutput } from '@/hooks/useVoiceOutput';
import SpeakerButton from './SpeakerButton';
import type { AdviserResult } from '@/data/adviser/types';
import VGTEView from './vgte/VGTEView';
import type { VGTECompletedMeasurement, VGTESessionSnapshot } from './vgte/VGTEView';
import type { VGTEMeasurementStore, VGTEDelta, VGTEElevation } from '@/data/adviser/vgte-types';

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface DisplayMessage {
  role: 'customer' | 'adviser';
  text: string;
  /** Turn index this message belongs to (customer messages only) */
  turnIndex?: number;
  /** Whether this message was restored from storage */
  restored?: boolean;
  /** Whether this message was sent via voice */
  viaVoice?: boolean;
  /**
   * Clickable service/location links rendered beneath an adviser bubble.
   * Only populated on adviser messages when the resolver returns primaryUrls
   * and the conversation has reached a point where links are relevant.
   */
  links?: Array<{ label: string; url: string }>;
  /**
   * When true, this adviser message is the "ready for enquiry" prompt.
   * The UI renders the inline details form immediately after this message.
   */
  isEnquiryPrompt?: boolean;
  /**
   * When set, this customer message represents a file upload.
   * The value is the file name displayed as an attachment label.
   */
  attachmentLabel?: string;
  /**
   * Inline action card — shown when Ask It needs the customer to choose
   * between a small set of options (clarification, elevation, access, etc.)
   * Generic: not hard-coded to any specific construction object.
   */
  actionCard?: {
    question?: string;
    options: string[];
    answered?: boolean;
    selectedOption?: string;
  };
  /**
   * Inline project update card — shown when Ask It proposes a meaningful
   * project update that requires customer confirmation.
   * Plain English only — no internal terms.
   */
  projectUpdateCard?: {
    itemLabel: string;
    elevation: string | null;
    context: string | null;
    statusLabel: string;
    confirmed?: boolean;
    declined?: boolean;
    /** The epistemic result that triggered this card — used to confirm/decline */
    epistemicResult: EpistemicContextResult;
  };
  /**
   * AI reasoning follow-up — shown when the AI layer detects a significant
   * issue that the deterministic brain did not catch.
   *
   * This is a plain-English advisory message surfaced naturally in conversation.
   * It is NOT a hard block — the customer can continue regardless.
   *
   * Only populated on adviser messages that are AI-generated follow-ups.
   * Never shown on the same message as the deterministic response.
   */
  isAIFollowUp?: boolean;
}

/** Customer details collected in the inline enquiry form */
interface EnquiryDetails {
  name: string;
  address: string;
  phone: string;
  email: string;
  preferredDate: string;
  additionalNote: string;
}

function buildWhatsAppMessage(
  details: EnquiryDetails,
  session: ConversationSession,
): string {
  const lines: string[] = [];

  lines.push('NEW SCAFFOLDING ENQUIRY');
  lines.push('');

  // ── Customer details ──────────────────────────────────────────────────────
  lines.push(`Customer: ${details.name}`);
  lines.push(`Telephone: ${details.phone}`);
  lines.push(`Property address: ${details.address}`);
  if (session.locationName) lines.push(`Location: ${session.locationName}`);
  lines.push('');

  // ── Job details ───────────────────────────────────────────────────────────
  const { work, scope } = session;

  // Scaffold required — the purpose / type of scaffold
  const scaffoldPurposeLabels: Record<string, string> = {
    'roof-replacement':        'Roof replacement scaffold',
    'roof-repair':             'Roof repair scaffold',
    'reroofing':               'Reroofing scaffold',
    'roof-access':             'Roof access scaffold',
    'gutter-fascia-soffit':    'Gutter, fascia and soffit scaffold',
    'rendering':               'Rendering scaffold',
    'painting-decorating':     'Painting and decorating scaffold',
    'repointing':              'Repointing scaffold',
    'brickwork-masonry':       'Brickwork and masonry scaffold',
    'chimney':                 'Chimney access scaffold',
    'windows-doors':           'Window and door scaffold',
    'extension':               'Extension scaffold',
    'loft-conversion':         'Loft conversion scaffold',
    'new-build':               'New build scaffold',
    'demolition':              'Demolition scaffold',
    'commercial-construction': 'Commercial construction scaffold',
    'industrial':              'Industrial scaffold',
    'heritage-restoration':    'Heritage restoration scaffold',
    'solar-panels':            'Solar panel installation scaffold',
    'emergency-storm':         'Emergency scaffold',
    'temporary-roof':          'Temporary roof scaffold',
    'scaffolding-hire':        'Scaffolding hire',
  };

  // Work — the trade / job being done
  const workLabels: Record<string, string> = {
    'roof-replacement':        'Roof replacement',
    'roof-repair':             'Roof repair',
    'reroofing':               'Reroofing',
    'roof-access':             'Roof access',
    'gutter-fascia-soffit':    'Gutter, fascia and soffit',
    'rendering':               'Rendering',
    'painting-decorating':     'Painting and decorating',
    'repointing':              'Repointing / brickwork',
    'brickwork-masonry':       'Brickwork and masonry',
    'chimney':                 'Chimney work',
    'windows-doors':           'Window and door work',
    'extension':               'Rear / side extension',
    'loft-conversion':         'Loft conversion',
    'new-build':               'New build',
    'demolition':              'Demolition',
    'commercial-construction': 'Commercial construction',
    'industrial':              'Industrial',
    'heritage-restoration':    'Heritage restoration',
    'solar-panels':            'Solar panel installation',
    'emergency-storm':         'Emergency / storm damage',
    'temporary-roof':          'Temporary roof',
    'scaffolding-hire':        'Scaffolding hire',
  };

  if (work !== 'unknown') {
    lines.push(`Scaffold required: ${scaffoldPurposeLabels[work] ?? work}`);
    lines.push(`Work: ${workLabels[work] ?? work}`);
  }

  // Property — building type
  if (scope.buildingType !== 'unknown') {
    const btLabels: Record<string, string> = {
      'detached':       'Detached house',
      'semi-detached':  'Semi-detached house',
      'terraced':       'Terraced house',
      'end-of-terrace': 'End-of-terrace house',
      'bungalow':       'Bungalow',
      'flat':           'Flat',
      'maisonette':     'Maisonette',
      'commercial':     'Commercial property',
      'industrial':     'Industrial property',
      'barn':           'Barn',
      'listed':         'Listed building',
      'other':          'Property',
    };
    lines.push(`Property: ${btLabels[scope.buildingType] ?? scope.buildingType}`);
  }

  // Height / storeys — only if known
  if (scope.storeys !== 'unknown') {
    const stLabels: Record<string, string> = {
      'single':     'Single storey',
      'two':        'Two storeys',
      'three-plus': 'Three or more storeys',
    };
    lines.push(`Height / storeys: ${stLabels[scope.storeys] ?? scope.storeys}`);
  }

  // Access — only if known
  const accessNotes: string[] = [];
  if (scope.accessRoutes.includes('no-side-access'))   accessNotes.push('No side access');
  if (scope.accessRoutes.includes('narrow-passage'))   accessNotes.push('Narrow side passage');
  if (scope.accessRoutes.includes('side-access'))      accessNotes.push('Side access available');
  if (scope.accessRoutes.includes('through-property')) accessNotes.push('Scaffold through property');
  if (scope.accessRoutes.includes('rear-access'))      accessNotes.push('Rear access');
  if (scope.accessRoutes.includes('restricted'))       accessNotes.push('Restricted access');
  if (accessNotes.length > 0) lines.push(`Access: ${accessNotes.join(', ')}`);

  // Elevations / areas — only if known
  if (scope.elevations.length > 0) {
    const unique = [...new Set(scope.elevations)].filter(e => e !== 'multiple');
    const elevLabels: Record<string, string> = {
      'front':    'Front',
      'rear':     'Rear',
      'left':     'Left side',
      'right':    'Right side',
      'all-four': 'All four sides',
    };
    const elevDesc = unique.includes('all-four')
      ? 'All four sides'
      : unique.map(e => elevLabels[e] ?? e).join(', ');
    lines.push(`Elevations / areas: ${elevDesc}`);
  }

  // Roof requirements — only if known
  if (scope.roofType !== 'unknown') {
    const roofLabels: Record<string, string> = {
      'slate':   'Slate roof',
      'tile':    'Tiled roof',
      'felt':    'Felt roof',
      'metal':   'Metal roof',
      'flat':    'Flat roof',
      'pitched': 'Pitched roof',
      'hipped':  'Hipped roof',
    };
    lines.push(`Roof requirements: ${roofLabels[scope.roofType] ?? scope.roofType}`);
  }

  // Obstructions — conservatory, bay window, flat roof extension etc.
  const obstructions: string[] = [];
  if (scope.features.includes('conservatory'))        obstructions.push('Conservatory');
  if (scope.features.includes('bay-window'))          obstructions.push('Bay window');
  if (scope.features.includes('flat-roof'))           obstructions.push('Flat roof section');
  if (scope.features.includes('dormer'))              obstructions.push('Dormer');
  if (scope.features.includes('highway-proximity'))   obstructions.push('Property close to highway / pavement');
  if (scope.features.includes('neighbour-proximity')) obstructions.push('Neighbouring property close by');
  if (obstructions.length > 0) lines.push(`Obstructions: ${obstructions.join(', ')}`);

  // Other trades — only if known
  const tradeNotes: string[] = [];
  if (work === 'extension')       tradeNotes.push('Builder / bricklayer (extension)');
  if (work === 'loft-conversion') tradeNotes.push('Builder (loft conversion)');
  if (work === 'new-build')       tradeNotes.push('Main contractor');
  if (tradeNotes.length > 0) lines.push(`Other trades: ${tradeNotes.join(', ')}`);

  // Timescale — only if known
  if (scope.timescale !== 'unknown') {
    const timescaleLabels: Record<string, string> = {
      'immediate':       'As soon as possible',
      'within-month':    'Within the next month',
      'within-3-months': 'Within 3 months',
      'flexible':        'Flexible',
    };
    lines.push(`Timescale: ${timescaleLabels[scope.timescale] ?? scope.timescale}`);
  }

  // Additional information — preferred date + customer's own note + email + semantic facts
  const additionalParts: string[] = [];
  if (details.preferredDate.trim()) additionalParts.push(`Preferred start: ${details.preferredDate}`);
  if (details.additionalNote.trim()) additionalParts.push(details.additionalNote);
  if (details.email.trim()) additionalParts.push(`Email: ${details.email}`);

  // Customer-provided measurements — include with provenance, never invent
  const usefulFacts = session.semanticFacts.filter(f => f.subject !== 'general');
  if (usefulFacts.length > 0) {
    const subjectLabels: Record<string, string> = {
      'conservatory': 'Conservatory', 'rear-elevation': 'Rear elevation',
      'front-elevation': 'Front elevation', 'left-elevation': 'Left elevation',
      'right-elevation': 'Right elevation', 'roof': 'Roof', 'chimney': 'Chimney',
      'fascia-soffit': 'Fascia/soffit', 'side-passage': 'Side passage',
      'extension': 'Extension', 'garage': 'Garage', 'scaffold': 'Scaffold',
    };
    const factLines = usefulFacts.map(f => {
      const subj = subjectLabels[f.subject] ?? f.subject;
      const val = f.metresValue !== null
        ? `${f.isApproximate ? 'approx. ' : ''}${f.metresValue}m`
        : f.rawValue;
      const prov = f.provenance === 'customer-approximate' ? ' (approx.)'
        : f.provenance === 'photo-approximate' ? ' (photo, approx.)'
        : f.provenance === 'photo-supported' ? ' (photo)'
        : '';
      return `${subj} ${f.dimension}: ${val}${prov}`;
    });
    additionalParts.push(`Customer measurements — ${factLines.join('; ')}`);
  }

  if (additionalParts.length > 0) {
    lines.push(`Additional information: ${additionalParts.join(' | ')}`);
  }

  lines.push('');
  lines.push('Customer is requesting a price.');

  return lines.join('\n');
}

function buildEnquiryWhatsAppUrl(details: EnquiryDetails, session: ConversationSession): string {
  const message = buildWhatsAppMessage(details, session);
  return `https://wa.me/447956491594?text=${encodeURIComponent(message)}`;
}

/**
 * Extract clickable links from a resolver result.
 *
 * Returns up to 2 de-duplicated primaryUrls when the conversation has
 * reached a point where service links are relevant (intent resolved,
 * confidence high or work known, not waiting for clarification).
 * Returns an empty array in all other states so no links are shown.
 */
function buildLinks(
  turn: ConversationTurn,
  resolved: AdviserResult,
): Array<{ label: string; url: string }> {
  if (turn.result.recommendHumanContact) return [];
  if (resolved.status === 'needs-clarification') return [];
  if (resolved.primaryUrls.length === 0) return [];
  if (turn.result.work === 'unknown' && turn.result.confidence !== 'high') return [];

  const seen = new Set<string>();
  const out: Array<{ label: string; url: string }> = [];
  for (const ref of resolved.primaryUrls) {
    if (!seen.has(ref.url)) {
      seen.add(ref.url);
      out.push({ label: ref.label, url: ref.url });
    }
    if (out.length === 2) break;
  }
  return out;
}

/**
 * Build quick-reply chip labels for the current adviser turn.
 *
 * CRITICAL RULE — chips must match the question currently being asked:
 *
 * Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
 *   "The question currently being asked must determine the quick-reply
 *    choices currently displayed. Never display answers to a future
 *    question underneath the current question."
 *
 * When the address confirmation is pending, the only valid answers are
 * YES and NO. Any Brain or resolver options belong to a later question
 * and must not appear until the address has been confirmed.
 *
 * When the address correction path is open (address was rejected, no new
 * address yet), there are no chips — the customer must type the address.
 */
function buildChips(
  turn: ConversationTurn,
  resolved: AdviserResult,
  session: ConversationSession,
): string[] {
  // ── HARD GATE: Address confirmation pending ──────────────────────────────
  // ONLY YES / NO are valid answers. Brain options (extension type, building
  // type, scaffolding type, etc.) belong to a later question and must NEVER
  // appear here. This is a true blocking state — no other chips may leak
  // through while addressNeedsConfirmation is true.
  //
  // Spec (Stewart Smith, Ask It™ — 5 October 2026):
  //   "Quick replies must ALWAYS correspond to the question currently being asked."
  //   "Domestic / House, Roofing, Commercial, Emergency must NOT appear during
  //    address confirmation."
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (session.addressNeedsConfirmation && session.knownAddress) {
    return ['Yes', 'No'];
  }

  // ── Address correction path open ─────────────────────────────────────────
  // Customer must type the corrected address. No chips at all.
  // Guard with ?? [] in case the field is absent on a legacy session
  // restored from localStorage before this field was introduced (v2026-10-05).
  const rejectedHistory: string[] = session.addressRejectedHistory ?? [];
  if (!session.knownAddress && rejectedHistory.length > 0 && !session.addressConfirmed) {
    return [];
  }

  // ── Access question chips ─────────────────────────────────────────────────
  // When the current question is about access, show access-specific options.
  // Scaffolding-type buttons (Domestic/Roofing/Commercial/Emergency) must NOT
  // appear here — they belong to a different question entirely.
  //
  // Spec (Stewart Smith, Ask It™ — 5 October 2026):
  //   "When asking about access, the available quick replies should relate to
  //    access — not Domestic / Roofing / Commercial / Emergency."
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (session.lastQuestion?.seekingType === 'access') {
    return ['Good access', 'Limited access', 'No side access', 'Restricted access', 'Not sure'];
  }

  // ── Yes/No questions ──────────────────────────────────────────────────────
  if (session.lastQuestion?.seekingType === 'yes-no') {
    return ['Yes', 'No'];
  }

  // ── Brain-provided options for the current question ───────────────────────
  if (turn.result.nextQuestion?.options?.length) {
    return turn.result.nextQuestion.options;
  }
  if (resolved.clarification?.options?.length) {
    return resolved.clarification.options.map(o => o.label);
  }
  return [];
}

/**
 * Reconstruct the display message list from a restored session.
 * Interleaves customer messages and adviser responses in order.
 * Re-runs resolve() on each turn's resolvedInput so the response text
 * is built from the same pipeline as a live turn.
 */
/**
 * Reconstruct the display message list from a restored session.
 *
 * CRITICAL DESIGN RULE — verbatim text first:
 * When turn.adviserText is non-empty (set by CustomerAdviser after
 * buildAdviserResponse() ran during the original conversation), use it
 * verbatim. Do NOT re-run buildAdviserResponse() for those turns.
 *
 * WHY: buildAdviserResponse() uses session.askedFields, session.scope, and
 * other accumulated state to decide what to say. When called during restore
 * with the FINAL session state (all turns already processed), it generates
 * late-stage responses (e.g. "I've got a good picture of the roof access
 * job…") for every turn where the scope was complete — even turns where the
 * original response was a scoping question. This caused the same message to
 * appear multiple times, stacked on top of each other.
 *
 * Storing and replaying the verbatim text eliminates the re-derivation
 * entirely. buildAdviserResponse() is only called as a fallback for turns
 * serialised before this fix was applied (adviserText === '').
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */
function messagesFromSession(session: ConversationSession): DisplayMessage[] {
  const messages: DisplayMessage[] = [];

  let knownLocation: string | null = session.locationName ?? null;

  for (const turn of session.turns) {
    messages.push({
      role: 'customer',
      text: turn.rawInput,
      turnIndex: turn.index,
      restored: true,
    });

    // ── Verbatim text path (post-fix sessions) ──────────────────────────────
    // Use the exact text that was shown during the original conversation.
    // This is the correct path for all sessions saved after the fix.
    if (turn.adviserText) {
      messages.push({
        role: 'adviser',
        text: turn.adviserText,
        restored: true,
      });
      // Update knownLocation tracker for the fallback path below (no-op here
      // since we're not calling resolve(), but keep the tracker consistent).
      continue;
    }

    // ── Fallback path (pre-fix sessions, adviserText === '') ─────────────────
    // Re-derive the response for sessions serialised before adviserText was
    // added. These sessions will show approximate responses on restore — not
    // pixel-perfect, but acceptable for the one-time migration window.
    const resolverInput =
      knownLocation &&
      !turn.resolvedInput.toLowerCase().includes(knownLocation.toLowerCase())
        ? `${knownLocation} ${turn.resolvedInput}`
        : turn.resolvedInput;

    const resolved = resolve(resolverInput);

    if (resolved.location && !knownLocation) {
      knownLocation = resolved.location.name;
    }

    const lang = session.preferredLanguage ?? 'en';
    const nonEnglishTurnsSoFar = messages.filter(
      m => m.role === 'adviser' && lang !== 'en'
    ).length;
    const fallbackShownForRestore = nonEnglishTurnsSoFar > 0;
    const adviserText = wrapWithLanguage(
      buildAdviserResponse(turn, resolved, session),
      lang,
      fallbackShownForRestore,
      turn.index,
    );
    messages.push({
      role: 'adviser',
      text: adviserText,
      links: buildLinks(turn, resolved),
      restored: true,
    });
  }

  return messages;
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export default function CustomerAdviser() {
  // ── State ──────────────────────────────────────────────────────────────────

  const [isHydrated, setIsHydrated] = useState(false);
  const sessionRef = useRef<ConversationSession | null>(null);
  // Start with an empty message list — the greeting is injected by the mount
  // effect once we know whether we are starting fresh or restoring a session.
  // Seeding GREETING here AND in messagesFromSession() caused a duplicate
  // greeting to appear every time a stored session was restored.
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  /**
   * Synchronous processing lock — set to true at the very start of handleSubmit,
   * before any setTimeout, and cleared when processing completes.
   *
   * React state (isProcessing) updates asynchronously — between setIsProcessing(true)
   * and the next render, a second call from voice transcript, chip click, or rapid
   * typing can still see isProcessing === false and enter the function, causing
   * duplicate turns, duplicate questions, and out-of-order conversation steps.
   *
   * This ref is checked synchronously so the lock is effective immediately.
   * Both this ref AND isProcessing state are kept in sync — the ref guards entry,
   * the state drives UI (disabled inputs, spinner, etc.).
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  const processingRef = useRef(false);
  const [chips, setChips] = useState<string[]>([]);
  const [showRestoredBanner, setShowRestoredBanner] = useState(false);

  /**
   * Project update status indicator.
   * idle     — hidden (no update in progress or recently completed)
   * updating — spinner + "Updating project…" (during addTurn processing)
   * success  — "✓ Project updated" (auto-fades after 2 s)
   * error    — "Update failed — tap to retry" (on exception)
   *
   * RULE: only shown when Ask It is actually processing or saving a project
   * update. Never shown simply because the page is loading.
   */
  type ProjectUpdateStatus = 'idle' | 'updating' | 'success' | 'error';
  const [projectUpdateStatus, setProjectUpdateStatus] = useState<ProjectUpdateStatus>('idle');
  const projectUpdateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Quotation decision panel — shown proactively when minimum facts are collected.
  const [showDecisionPanel, setShowDecisionPanel] = useState(false);
  const [decisionPanelShowPhone, setDecisionPanelShowPhone] = useState(false);

  // Enquiry form state
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [enquiryDetails, setEnquiryDetails] = useState<EnquiryDetails>({
    name: '', address: '', phone: '', email: '', preferredDate: '', additionalNote: '',
  });
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [enquiryErrors, setEnquiryErrors] = useState<Partial<Record<keyof EnquiryDetails, string>>>({});
  /**
   * Submission lifecycle state.
   *   idle       — form is ready to submit
   *   submitting — POST in flight; button disabled, spinner shown
   *   error      — POST failed (network error or non-ok / success:false response);
   *                retryable error banner shown, conversation preserved
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  const [enquirySubmitState, setEnquirySubmitState] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [enquirySubmitErrorMsg, setEnquirySubmitErrorMsg] = useState<string>('');

  // Voice state
  const [voiceInterim, setVoiceInterim] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // VGTE state
  const [showVGTE, setShowVGTE] = useState(false);
  /**
   * VGTE session cache — persists measurement state across open/close cycles.
   * Stored in a ref so it never triggers a re-render.
   * INVARIANT: closing the overlay MUST NOT destroy this cache.
   */
  const vgteSessionRef = useRef<VGTESessionSnapshot | null>(null);

  // File upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadProcessing, setIsUploadProcessing] = useState(false);

  // Address finder state
  // showAddressFinder: true when Ask It has asked for the address and it's not yet confirmed
  const [showAddressFinder, setShowAddressFinder] = useState(false);
  // pendingAddressResult: the result the customer selected — awaiting their "yes" confirmation
  const [pendingAddressResult, setPendingAddressResult] = useState<import('../../data/adviser/address-search').AddressSearchResult | null>(null);
  // Ref so handleSubmit can read pendingAddressResult without a stale closure
  const pendingAddressRef = useRef<import('../../data/adviser/address-search').AddressSearchResult | null>(null);
  const handleSubmitRef = useRef<(rawInput: string, viaVoice?: boolean) => void>(() => {});

  // ── Voice hook ─────────────────────────────────────────────────────────────
  //
  // PUSH-TO-TALK ONLY.
  //
  // The microphone is strictly customer-controlled:
  //   Press mic → starts listening
  //   Press mic again → stops listening → transcript appears in input field
  //   Customer reviews, edits if desired, presses Send
  //
  // Nothing is submitted automatically. The mic never restarts on its own.
  // No Voice Mode. No auto-restart after turns. No TTS-triggered restart.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026

  const handleVoiceTranscript = useCallback((rawTranscript: string) => {
    // Clear interim display
    setVoiceInterim('');

    // Run through speech normaliser before anything else
    const normalised = normaliseSpeech(rawTranscript);

    // Push-to-talk: always place transcript in input field for customer review.
    // Never auto-submit. The customer presses Send when ready.
    setInputValue(normalised);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const handleVoiceInterim = useCallback((interim: string) => {
    setVoiceInterim(interim);
  }, []);

  const voice = useVoiceInput({
    onTranscript: handleVoiceTranscript,
    onInterim: handleVoiceInterim,
    lang: 'en-GB',
  });

  // ── Voice output (text-to-speech) ──────────────────────────────────────────
  // Sits AFTER the Brain response — never delays the written text.
  // activeSpeakerIndex tracks which message is currently being spoken so the
  // correct SpeakerButton shows the active/stop state.
  const voiceOutput = useVoiceOutput({ defaultGender: 'female' });
  const [activeSpeakerIndex, setActiveSpeakerIndex] = useState<number | null>(null);

  // ── TTS lifecycle — active speaker tracking ───────────────────────────────
  //
  // Fires when voiceOutput.state transitions speaking → idle.
  // Clears the active speaker index so the SpeakerButton returns to idle.
  //
  // The mic is NOT restarted here. The customer owns the microphone.
  // After TTS finishes, the customer presses the mic button when ready to speak.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const prevVoiceState = useRef(voiceOutput.state);
  useEffect(() => {
    if (prevVoiceState.current === 'speaking' && voiceOutput.state === 'idle') {
      setActiveSpeakerIndex(null);
    }
    prevVoiceState.current = voiceOutput.state;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceOutput.state]);

  // ── TTS → mic safety: cancel mic when TTS starts speaking ─────────────────
  //
  // Prevents the bot's own voice being captured as the next customer input.
  // When voiceOutput transitions to 'speaking', cancel any active mic session.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  useEffect(() => {
    if (
      voiceOutput.state === 'speaking' &&
      (voice.state === 'listening' || voice.state === 'processing')
    ) {
      voice.cancel();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceOutput.state, voice.state, voice.cancel]);

  // ── Hydration + session restore ────────────────────────────────────────────

  /**
   * Guards the hydration effect against React StrictMode's intentional
   * double-invocation of useEffect in development.
   *
   * React 18+ StrictMode mounts → unmounts → remounts every component in dev.
   * Without this guard, the hydration effect fires twice:
   *   1st mount: loadSession() → messagesFromSession() → setMessages(restored)
   *   2nd mount: loadSession() → messagesFromSession() → setMessages(restored) AGAIN
   *
   * The result is every message appearing twice — exactly the duplication bug.
   *
   * The fix: a ref that is set to true on the first run and checked at the
   * start of the effect. The second invocation sees hydratedOnce = true and
   * returns immediately, making the effect idempotent.
   *
   * This is the correct pattern for effects that must not double-fire.
   * It does NOT suppress StrictMode — all other effects remain double-invoked.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  const hydratedOnceRef = useRef(false);

  useEffect(() => {
    // StrictMode double-invocation guard — see comment on hydratedOnceRef above.
    if (hydratedOnceRef.current) return;
    hydratedOnceRef.current = true;

    setIsHydrated(true);

    const stored = loadSession();

    if (stored && stored.turns.length > 0) {
      // ── Stale session guard ─────────────────────────────────────────────────
      // Reject sessions that contain development artefacts or debug text in
      // their raw inputs. These can appear when a dev-mode session is stored in
      // localStorage and then restored in a later session. The raw inputs are
      // the customer's typed/spoken text — they should never contain debug
      // markers. If any turn's rawInput looks like a debug string, clear the
      // session and start fresh.
      //
      // This specifically addresses the "Debug turn pacing logic" defect where
      // a stale dev session was restored and displayed debug text in the chat.
      const hasDebugArtefact = stored.turns.some(t =>
        /\bdebug\b|\bpacing\s+logic\b|\btest\s+turn\b|\b__test__\b|\b__debug__\b/i.test(t.rawInput)
      );
      if (hasDebugArtefact) {
        clearSession();
        sessionRef.current = createConversation(false, null);
        setMessages([{ role: 'adviser', text: GREETING }]);
        return;
      }

      sessionRef.current = stored;

      const restored = messagesFromSession(stored);
      setMessages(restored);
      setShowRestoredBanner(true);

      const lastTurn = stored.turns[stored.turns.length - 1];
      const restoredLocation = stored.locationName ?? null;
      const lastResolverInput =
        restoredLocation &&
        !lastTurn.resolvedInput.toLowerCase().includes(restoredLocation.toLowerCase())
          ? `${restoredLocation} ${lastTurn.resolvedInput}`
          : lastTurn.resolvedInput;
      const lastResolved = resolve(lastResolverInput);
      setChips(buildChips(lastTurn, lastResolved, sessionRef.current));
    } else {
      sessionRef.current = createConversation(false, null);
      // Inject the greeting now that we know this is a fresh session.
      // (The useState initial value is [] to avoid a duplicate greeting
      // when a stored session is restored via messagesFromSession above.)
      setMessages([{ role: 'adviser', text: GREETING }]);
    }
  }, []);

  // ── Auto-scroll ────────────────────────────────────────────────────────────

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  // ── Audio mutual exclusion — measurement workspace ────────────────────────
  // When the measurement workspace opens, stop the microphone so it cannot
  // capture keystrokes, ambient noise, or the customer's dimension inputs as
  // conversational turns.
  //
  // When the workspace closes, Voice Mode auto-restart (the useEffect below)
  // will reopen the mic if Voice Mode is still ON — no manual restart needed.
  //
  // Spec §5: "When the user enters an interactive workspace such as
  // measurements: stop or pause recognition."
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  useEffect(() => {
    if (showVGTE) {
      // Workspace opened — stop mic immediately
      if (voice.state === 'listening' || voice.state === 'processing') {
        voice.cancel();
      }
      // Also stop any TTS that may be speaking
      if (voiceOutput.state === 'speaking') {
        voiceOutput.stop();
      }
    }
  // voice.state and voice.cancel are stable primitives/callbacks from useVoiceInput.
  // voiceOutput is a stable hook reference — safe to include.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showVGTE, voice.state, voice.cancel]);

  // ── Submit handler ─────────────────────────────────────────────────────────

  const handleSubmit = useCallback((rawInput: string, viaVoice = false) => {
    const text = rawInput.trim();
    // ── Synchronous entry lock ────────────────────────────────────────────────
    // processingRef is checked and set BEFORE any setTimeout so that concurrent
    // calls (voice transcript + chip click, rapid double-submit, etc.) are
    // rejected immediately — not after the 300ms delay when it would be too late.
    // isProcessing (React state) is kept in sync for UI purposes.
    if (!text || processingRef.current || !sessionRef.current) return;

    // ── Greeting-on-restored-session guard ───────────────────────────────────
    // If the customer's FIRST input into a restored session is a pure greeting
    // ("hi", "hello", "hey", etc.), treat it as a fresh-start signal rather
    // than an answer to the pending question.
    //
    // Without this guard, "hi" typed into a session where the Brain was mid-way
    // through questioning (e.g. lastQuestion.field = 'storeys') is fed into
    // addTurn() against the stale session state. The Brain correctly sees no
    // scaffolding content and re-asks the pending question — so the customer
    // gets "How many storeys?" in response to "hi".
    //
    // The fix: silently reset the session before processing when a greeting
    // arrives on a restored session that already has turns. The customer sees
    // their greeting echoed and then the standard opening question — exactly
    // as if they had pressed ↻ Start Again.
    //
    // A "greeting" is defined as: 1–3 words, no scaffolding-relevant tokens,
    // matching the common greeting vocabulary. This is intentionally narrow —
    // "hi I need scaffolding" is NOT a greeting and falls through normally.
    //
    // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
    const isGreeting = (input: string): boolean => {
      const t = input.toLowerCase().trim();
      // Must be short (≤ 3 words) and match a known greeting token
      const words = t.split(/\s+/);
      if (words.length > 3) return false;
      return /^(hi|hello|hey|hiya|howdy|morning|afternoon|evening|good morning|good afternoon|good evening|hi there|hello there|hey there|alright|alright then|right then|ok|okay|start|begin|restart|reset)[\s!?.]*$/.test(t);
    };

    if (
      isGreeting(text) &&
      sessionRef.current.turns.length > 0  // only on a restored session
    ) {
      // Reset to a clean session — same as ↻ Start Again but silent (no
      // voice cancel needed here; the mic is already stopped by the entry
      // guard below, and TTS has not started yet).
      clearSession();
      sessionRef.current = createConversation(false, null);
      // Show the greeting immediately so the screen is never blank while
      // the Brain processes the greeting text. The customer's "hi" and the
      // Brain's opening question will be appended below.
      setMessages([{ role: 'adviser', text: GREETING }]);
      setChips([]);
      setShowRestoredBanner(false);
      setShowDecisionPanel(false);
      setShowEnquiryForm(false);
      setEnquirySubmitted(false);
      setEnquirySubmitState('idle');
      setEnquirySubmitErrorMsg('');
      setEnquiryDetails({ name: '', address: '', phone: '', email: '', preferredDate: '', additionalNote: '' });
      setEnquiryErrors({});
      setShowAddressFinder(false);
      setPendingAddressResult(null);
      pendingAddressRef.current = null;
      // Fall through — the greeting text will be echoed and the Brain will
      // produce the standard opening question against the fresh session.
    }

    processingRef.current = true;
    setIsProcessing(true);
    setInputValue('');
    setVoiceInterim('');
    setChips([]);
    setShowRestoredBanner(false);

    // ── Stop the mic immediately on entry ─────────────────────────────────────
    // The mic must be closed as soon as the customer's turn begins processing.
    // This prevents:
    //   1. The customer's continued speech being captured as a second turn
    //   2. Ambient noise during Brain processing being submitted as input
    //
    // The mic stays closed until the customer deliberately presses it again.
    //
    // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
    if (voice.state === 'listening' || voice.state === 'processing') {
      voice.cancel();
    }

    // Signal that a project update is in progress
    if (projectUpdateTimerRef.current) clearTimeout(projectUpdateTimerRef.current);
    setProjectUpdateStatus('updating');

    setMessages(prev => [...prev, { role: 'customer', text, viaVoice }]);

    setTimeout(() => {
      if (!sessionRef.current) return;

      // Capture language fallback state BEFORE addTurn runs.
      // addTurn sets languageFallbackShown = true on the first non-English turn,
      // so we need to know the pre-turn state to decide whether to show the fallback.
      const fallbackAlreadyShownBeforeTurn = sessionRef.current.languageFallbackShown;

      // ── Address finder confirmation intercept ────────────────────────────
      // If there is a pending address result (customer selected from finder)
      // and this turn is a "yes" confirmation, commit the address and then
      // fall through to the Brain pipeline to generate the next question.
      //
      // IMPORTANT: do NOT return early after committing the address.
      // The Brain must run so it can generate the next question (storeys).
      // The address is already committed before addTurn runs, so
      // processAddressIntelligence will be a no-op on this turn.
      //
      // The isYes regex uses isAddressConfirmation() logic — both contraction
      // ("that's") and expanded ("that is") forms are matched.
      const pending = pendingAddressRef.current;
      if (pending) {
        const lower = text.toLowerCase().trim();
        const isYes =
          /^(yes|yeah|yep|yup|correct|right|exactly|confirmed|confirm|ok|okay|perfect|great|spot on|affirmative|sure|absolutely)[\s!.]*$/.test(lower) ||
          /^that('s| is) (right|correct|it|the one)[.!]?$/.test(lower) ||
          /^yes[,.]?\s+that('s| is) (right|correct|it|the one)[.!]?$/.test(lower) ||
          /^yes[,.]?\s+(correct|right|exactly|confirmed)[.!]?$/.test(lower) ||
          /^yes[,.]?\s+it is( correct| right)?[.!]?$/.test(lower);
        const isNo =
          /^(no|nope|nah|wrong|not right|that.?s not|incorrect|different|change|other|another)[\s!.]*$/.test(lower);

        if (isYes) {
          // Commit the address into the session — BEFORE addTurn runs.
          // This ensures the Brain sees hasLocation = true and knownAddress set
          // when it processes this turn, so it generates the correct next question
          // (storeys) rather than asking for the address again.
          const selected = buildSelectedAddress(pending, sessionRef.current.turns.length);
          commitSelectedAddress(sessionRef.current, selected);
          pendingAddressRef.current = null;
          setPendingAddressResult(null);
          setShowAddressFinder(false);
          saveSession(sessionRef.current);
          saveHandoff(sessionRef.current);

          // Show the address acknowledgement as the first adviser message.
          const ack = buildAddressConfirmedAcknowledgement(selected);
          setMessages(prev => [...prev, { role: 'adviser', text: ack }]);

          // Now fall through to the Brain pipeline below.
          // addTurn will process "yes" with the address already committed —
          // processAddressIntelligence will be a no-op, and the Brain will
          // generate the next question (storeys) correctly.
          // We do NOT return here.
        } else if (isNo) {
          // Customer rejected — clear pending, re-activate finder
          pendingAddressRef.current = null;
          setPendingAddressResult(null);
          setShowAddressFinder(true);
          setMessages(prev => [...prev, {
            role: 'adviser',
            text: "No problem — could you type the correct address and I'll find it for you?",
          }]);
          processingRef.current = false;
          setIsProcessing(false);
          setProjectUpdateStatus('idle');
          return;
        } else {
          // Not a clear yes/no — fall through to normal Brain pipeline
          // (customer may be providing a correction or additional info)
          pendingAddressRef.current = null;
          setPendingAddressResult(null);
        }
      }

      const turn = addTurn(sessionRef.current, text);

      // ── Location resolution ──────────────────────────────────────────────      // Step 1: resolve the raw turn input first — without prepending anything.
      // If the customer mentioned a location in this turn, the resolver will
      // find it here. This is the authoritative check for a location correction.
      const rawResolved = resolve(turn.resolvedInput);

      // Step 2: determine the canonical location for this turn.
      //
      // A location found in the raw input ALWAYS wins — it may be a correction
      // ("I'm in Wilmington, not Maidstone") or a first mention.
      //
      // Only fall back to the stored location (by prepending it) when the raw
      // input contains no location signal at all. This prevents the old location
      // from re-entering after a correction.
      let resolved = rawResolved;

      if (rawResolved.location) {
        // The resolver found a location in the raw turn input.
        // Guard: only treat it as canonical if the location name actually
        // appears in the customer's text. This prevents false positives where
        // the resolver incidentally matches a town name inside a non-location
        // phrase (e.g. "no side access" → Islington).
        const locName = rawResolved.location.name.toLowerCase();
        const firstWord = locName.split(/\s+/)[0];
        const textLower = text.toLowerCase();
        const locationMentioned = textLower.includes(locName) || textLower.includes(firstWord);

        if (locationMentioned) {
          // Explicit location mention — update session if it changed.
          if (rawResolved.location.name !== sessionRef.current.locationName) {
            sessionRef.current.locationName = rawResolved.location.name;
            sessionRef.current.hasLocation = true;
            // Rebuild the job summary now that the canonical location is known.
            turn.result.jobSummary = buildJobSummary(
              turn.result.work,
              turn.result.scope,
              true,
              rawResolved.location.name,
            );
          }
          // rawResolved is the correct result — use it as-is.
        } else {
          // False positive — fall through to the threading path.
          const storedLocation = sessionRef.current.locationName;
          if (storedLocation) {
            const negated = new RegExp(
              `\\bnot\\s+(in\\s+)?${storedLocation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
              'i',
            ).test(text);
            if (!negated) {
              resolved = resolve(`${storedLocation} ${turn.resolvedInput}`);
            }
          }
        }
      } else {
        // No location in this turn's raw input.
        // Re-resolve with the stored location prepended — but only if we have one
        // and the customer hasn't explicitly negated it ("not Maidstone").
        const storedLocation = sessionRef.current.locationName;
        if (storedLocation) {
          const negated = new RegExp(
            `\\bnot\\s+(in\\s+)?${storedLocation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
            'i',
          ).test(text);
          if (!negated) {
            const withLocation = `${storedLocation} ${turn.resolvedInput}`;
            resolved = resolve(withLocation);
          }
        }
      }

      saveHandoff(sessionRef.current);

      const lang = sessionRef.current.preferredLanguage ?? 'en';
      const adviserText = wrapWithLanguage(
        buildAdviserResponse(turn, resolved, sessionRef.current),
        lang,
        fallbackAlreadyShownBeforeTurn,
        turn.index,
      );

      // ── Apply askedFields side-effects (Priority 3) ──────────────────────
      // buildAdviserResponse() accumulates field names to mark in
      // _pendingFieldsToMark instead of mutating session.askedFields directly.
      // applyResponseSideEffects() drains that accumulator into session.askedFields.
      // This must be called BEFORE saveSession() so the updated askedFields
      // are persisted, and AFTER buildAdviserResponse() so the accumulator
      // is populated.
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      applyResponseSideEffects(sessionRef.current);

      // ── Store verbatim adviser text on the turn ──────────────────────────
      // This is the fix for the session-restore message duplication bug.
      //
      // buildAdviserResponse() uses accumulated session state (askedFields,
      // scope, etc.) to decide what to say. When called during restore with
      // the FINAL session state, it generates late-stage responses for every
      // turn where the scope was complete — causing the same message (e.g.
      // "I've got a good picture of the roof access job…") to appear for
      // multiple turns, stacked on top of each other.
      //
      // Storing the verbatim text here, then saving it via saveSession()
      // below, means messagesFromSession() can replay it exactly on restore
      // without re-running buildAdviserResponse() at all.
      //
      // INVARIANT: saveSession() MUST be called AFTER this line so the
      // adviserText is included in the serialised turn.
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      turn.adviserText = adviserText;

      // Save session AFTER adviserText is set so it is included in storage.
      saveSession(sessionRef.current);

      // Track whether this response is a pricing invitation so the next customer
      // turn can treat a bare affirmation ("yes please", "go ahead") as acceptance.
      sessionRef.current.lastAdviserMessageWasPricingInvitation = isPricingInvitation(adviserText);

      // ── Track asked fields ───────────────────────────────────────────────
      // When the Brain's nextQuestion targets a specific field (e.g. 'building-type',
      // 'storeys', 'elevations'), record it in askedFields so that
      // buildContextualNextQuestion does not generate a duplicate text fallback
      // for the same field on the very next turn.
      //
      // Without this, the sequence was:
      //   Turn N:   Brain returns nextQuestion { field:'building-type', options:[...] }
      //             → chips shown ("Detached", "Semi-detached", ...)
      //   Turn N+1: Customer taps "Detached" → extractBuildingType returned 'unknown'
      //             (bare "Detached" didn't match any pattern)
      //             → building-type still in missingFields
      //             → buildContextualNextQuestion generated "Is it a house — detached..."
      //             → duplicate property-type question
      //
      // The primary fix is in extractBuildingType (bare option labels now parse
      // correctly). This askedFields tracking is defence-in-depth: even if parsing
      // somehow fails, the same field question cannot be asked twice in a row.
      //
      // IMPORTANT: only track fields that the Brain explicitly asked about via
      // nextQuestion. Do NOT track consequence fields (they use 'consequence:...'
      // keys and are already tracked separately in selectNextQuestion).
      if (turn.result.nextQuestion?.field &&
          !String(turn.result.nextQuestion.field).startsWith('consequence:')) {
        sessionRef.current.askedFields.add(String(turn.result.nextQuestion.field));
      }

      saveSession(sessionRef.current);

      const newChips = buildChips(turn, resolved, sessionRef.current);
      const adviserLinks = buildLinks(turn, resolved);
      const isEnquiryPrompt = turn.result.readyForEnquiry && !turn.result.recommendHumanContact;

      // ── Epistemic context cards ──────────────────────────────────────────
      // When the epistemic layer handled this turn, attach the appropriate
      // inline card to the adviser message.
      const epistemicResult = sessionRef.current?.lastEpistemicResult ?? null;

      let actionCard: DisplayMessage['actionCard'] | undefined;
      let projectUpdateCard: DisplayMessage['projectUpdateCard'] | undefined;

      if (epistemicResult?.handled) {
        if (epistemicResult.proposingChange && epistemicResult.activeItem && epistemicResult.activeChange) {
          // Proposed change — show a project update card for confirmation
          const item = epistemicResult.activeItem;
          const elevLabel = item.elevation
            ? `${item.elevation.charAt(0)}${item.elevation.slice(1).toLowerCase()} elevation`
            : null;
          projectUpdateCard = {
            itemLabel: item.label,
            elevation: elevLabel,
            context: null,
            statusLabel: 'Not yet verified',
            epistemicResult,
          };
        } else if (epistemicResult.needsClarification && epistemicResult.activeItem) {
          // AI inference needs confirmation — show an action card
          const item = epistemicResult.activeItem;
          const elevLabel = item.elevation
            ? `${item.elevation.charAt(0)}${item.elevation.slice(1).toLowerCase()} elevation`
            : null;
          const contextLabel = elevLabel ?? item.label;
          actionCard = {
            options: [
              `Yes — ${contextLabel}`,
              'Something else',
            ],
          };
        }
      }

      setMessages(prev => [...prev, {
        role: 'adviser',
        text: adviserText,
        links: adviserLinks,
        isEnquiryPrompt,
        actionCard,
        projectUpdateCard,
      }]);
      setChips(newChips);
      processingRef.current = false;
      setIsProcessing(false);

      // ── AI Reasoning Layer (fire-and-forget) ─────────────────────────────
      //
      // Run the AI reasoning layer asynchronously AFTER the synchronous
      // response has already been shown. This means:
      //   - The customer gets an immediate response with zero added latency.
      //   - If the AI detects a significant issue, a follow-up message appears
      //     naturally a few seconds later — like a second thought from the adviser.
      //   - If the AI is unavailable or finds nothing, nothing extra is shown.
      //
      // The AI layer is advisory only. It does NOT block the conversation,
      // does NOT overwrite the deterministic response, and does NOT modify
      // authoritative project state.
      //
      // Only fire on turns with meaningful content (not bare greetings or
      // one-word answers) and only when the session has at least one prior turn
      // (so the AI has context to reason about).
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      if (sessionRef.current.turns.length >= 1 && text.trim().split(/\s+/).length >= 3) {
        const capturedTurn = turn;
        const capturedSession = sessionRef.current;
        callAIReasoning(capturedSession, capturedTurn).then(aiResult => {
          // Store on session for audit / debugging
          capturedSession.lastAIReasoningResult = aiResult;

          if (!aiResult.available || aiResult.novelIssues.length === 0) return;
          if (!hasSignificantIssues(aiResult)) return;

          // Build a natural follow-up message from the most important issue.
          // Prefer BLOCKING issues; fall back to the first SIGNIFICANT one.
          const blocking = getBlockingIssues(aiResult);
          const topIssue = blocking.length > 0
            ? blocking[0]
            : aiResult.novelIssues.find(i => i.severity === 'SIGNIFICANT');

          if (!topIssue) return;

          // Only surface HIGH or MEDIUM confidence issues to the customer.
          // LOW confidence issues are stored on the session for internal use only.
          if (topIssue.confidence === 'LOW' || topIssue.confidence === 'UNKNOWN') return;

          // Use the AI's ready-to-send customerMessage if present.
          // This is a natural, conversational sentence written by the AI in the
          // adviser's voice — addressing the customer directly, no internal jargon.
          // Fall back to null (silent) if the AI did not produce one.
          const followUpText = topIssue.customerMessage;
          if (!followUpText) return;

          setMessages(prev => [...prev, {
            role: 'adviser',
            text: followUpText,
            isAIFollowUp: true,
          }]);
        }).catch(() => {
          // Silently ignore — AI reasoning is advisory, never critical
        });
      }


      // Project update indicator: success → auto-fade after 2 s
      setProjectUpdateStatus('success');
      projectUpdateTimerRef.current = setTimeout(() => {
        setProjectUpdateStatus('idle');
      }, 2000);

      // Activate address finder when Ask It has just asked for the address
      // and the address is not yet confirmed.
      if (sessionRef.current) {
        const shouldShow = shouldShowAddressFinder(
          sessionRef.current.askedFields,
          sessionRef.current.knownAddress,
          sessionRef.current.addressConfirmed,
        );
        setShowAddressFinder(shouldShow);
      }

      // Show the inline enquiry form when the Brain is ready (customer explicitly asked)
      if (isEnquiryPrompt) {
        setShowEnquiryForm(true);
        setShowDecisionPanel(false);
        setEnquirySubmitted(false);
        setEnquirySubmitState('idle');
        setEnquirySubmitErrorMsg('');
        // Pre-populate address from conversation if known and field is empty
        const knownAddr = sessionRef.current.knownAddress;
        if (knownAddr) {
          setEnquiryDetails(prev => ({
            ...prev,
            address: prev.address || knownAddr,
          }));
        }
      } else if (
        // Show the decision panel proactively when minimum facts are collected,
        // but only if the enquiry form isn't already open and the customer
        // hasn't already submitted or dismissed the panel.
        // NOTE: uses hasMinimumForDecisionPanel (stricter than hasMinimumForQuotation)
        // — dimensions must have been captured before the panel appears proactively.
        !isEnquiryPrompt &&
        !showEnquiryForm &&
        !enquirySubmitted &&
        hasMinimumForDecisionPanel(sessionRef.current)
      ) {
        setShowDecisionPanel(true);
        setDecisionPanelShowPhone(false);
      }

      setTimeout(() => inputRef.current?.focus(), 50);
    }, 300);
  // processingRef (not isProcessing state) is the synchronous lock — no dep needed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  handleSubmitRef.current = handleSubmit;

  const handleFormSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit(inputValue);
  }, [inputValue, handleSubmit]);

  const handleChipClick = useCallback((chip: string) => {
    handleSubmit(chip);
  }, [handleSubmit]);

  const handleClearSession = useCallback(() => {
    // ── Voice/mic reset — MUST happen before any state resets ────────────
    //
    // Spec requirement: starting a NEW conversation must completely stop any
    // active recognition session. Without this, an old recognition instance
    // survives into the new conversation and can submit stale transcripts.
    //
    // cancel() is unconditional — it works from any voice state (listening,
    // processing, error, idle) and always returns to idle. It also sets
    // cancelledRef so onerror/onend fire silently without side-effects.
    //
    // Voice Mode is also turned off so the new conversation starts in the
    // default non-voice state. The customer can activate voice again by
    // pressing the mic button.
    voice.cancel();
    voiceOutput.stop();

    clearSession();
    clearHandoff();
    sessionRef.current = createConversation(false, null);
    setMessages([{ role: 'adviser', text: GREETING }]);
    setChips([]);
    setInputValue('');
    setVoiceInterim('');
    setShowRestoredBanner(false);
    setShowDecisionPanel(false);
    setDecisionPanelShowPhone(false);
    setShowEnquiryForm(false);
    setEnquirySubmitted(false);
    setEnquirySubmitState('idle');
    setEnquirySubmitErrorMsg('');
    setEnquiryDetails({ name: '', address: '', phone: '', email: '', preferredDate: '', additionalNote: '' });
    setEnquiryErrors({});
    setShowAddressFinder(false);
    setPendingAddressResult(null);
    pendingAddressRef.current = null;
    if (projectUpdateTimerRef.current) clearTimeout(projectUpdateTimerRef.current);
    setProjectUpdateStatus('idle');
    setTimeout(() => inputRef.current?.focus(), 50);
  // voice.cancel and voiceOutput.stop are stable useCallback refs from their hooks.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.cancel, voiceOutput.stop]);

  // ── Address finder handlers ────────────────────────────────────────────────

  /**
   * Called when the customer selects a suggestion from the address finder.
   * The parent shows the confirmation question in the chat; the address is
   * not yet authoritative — the customer must confirm with "yes".
   */
  const handleAddressSelected = useCallback((
    result: AddressSearchResult,
    confirmationQuestion: string,
  ) => {
    setPendingAddressResult(result);
    pendingAddressRef.current = result;
    // Show the confirmation question as an adviser message
    setMessages(prev => [...prev, {
      role: 'adviser',
      text: confirmationQuestion,
    }]);
    // Hide the finder — the customer now responds in the normal chat input
    setShowAddressFinder(false);
  }, []);

  /**
   * Called when the customer submits free text in the address finder
   * (no suggestion selected). Treat it as a normal chat turn.
   */
  const handleAddressFreeText = useCallback((text: string) => {
    setShowAddressFinder(false);
    handleSubmit(text);
  }, [handleSubmit]);
  // ── Enquiry form handlers ──────────────────────────────────────────────────

  const handleEnquiryChange = useCallback((field: keyof EnquiryDetails, value: string) => {
    setEnquiryDetails(prev => ({ ...prev, [field]: value }));
    // Clear error on change
    setEnquiryErrors(prev => ({ ...prev, [field]: undefined }));
  }, []);

  const handleEnquirySubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionRef.current) return;

    // Validate required fields
    const errors: Partial<Record<keyof EnquiryDetails, string>> = {};
    if (!enquiryDetails.name.trim()) errors.name = 'Please enter your name.';
    if (!enquiryDetails.address.trim()) errors.address = 'Please enter the property address.';
    if (!enquiryDetails.phone.trim()) errors.phone = 'Please enter a phone number.';

    if (Object.keys(errors).length > 0) {
      setEnquiryErrors(errors);
      return;
    }

    // Build the full enquiry message (conversation summary) from the session
    const whatsappMessage = buildWhatsAppMessage(enquiryDetails, sessionRef.current);

    // Build the Inbox payload — the conversation summary is the message body
    const inboxPayload = {
      user: {
        name: enquiryDetails.name.trim(),
        mobile: enquiryDetails.phone.trim(),
        ...(enquiryDetails.email.trim() ? { email: enquiryDetails.email.trim() } : {}),
      },
      conversation: {
        messages_attributes: [{ body: whatsappMessage }],
        data: {
          source: 'ask-it',
          address: enquiryDetails.address.trim(),
          ...(enquiryDetails.preferredDate.trim() ? { preferredDate: enquiryDetails.preferredDate.trim() } : {}),
        },
      },
    };

    // ── 1. POST to Inbox — primary submission path ────────────────────────────
    //
    // This is the authoritative submission. We await the response and verify
    // BOTH response.ok AND the parsed { success: true } value before showing
    // the success state. If either check fails, a retryable error is shown
    // and the conversation is preserved — the customer can correct and retry.
    //
    // The form stays open and the conversation is NOT cleared on failure.
    //
    // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
    setEnquirySubmitState('submitting');
    setEnquirySubmitErrorMsg('');

    try {
      const response = await fetch('/api/contact/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inboxPayload),
      });

      // Check HTTP status first
      if (!response.ok) {
        let detail = '';
        try {
          const body = await response.json() as { error?: string };
          detail = body.error ? ` (${body.error})` : '';
        } catch {
          // ignore parse failure
        }
        console.error(`[Ask It] Inbox POST failed: HTTP ${response.status}${detail}`);
        setEnquirySubmitState('error');
        setEnquirySubmitErrorMsg(
          'There was a problem sending your enquiry. Please check your details and try again, or call us directly.'
        );
        return;
      }

      // Check the parsed success flag
      let parsed: { success?: boolean } = {};
      try {
        parsed = await response.json() as { success?: boolean };
      } catch {
        // Treat an unparseable body as a failure
        console.error('[Ask It] Inbox POST: could not parse response body');
        setEnquirySubmitState('error');
        setEnquirySubmitErrorMsg(
          'There was a problem sending your enquiry. Please check your details and try again, or call us directly.'
        );
        return;
      }

      if (!parsed.success) {
        console.error('[Ask It] Inbox POST: response.ok but success !== true', parsed);
        setEnquirySubmitState('error');
        setEnquirySubmitErrorMsg(
          'There was a problem sending your enquiry. Please check your details and try again, or call us directly.'
        );
        return;
      }

      // ── Both checks passed — enquiry confirmed ────────────────────────────
      setEnquirySubmitState('idle');
      setEnquirySubmitted(true);
      setShowEnquiryForm(false);

    } catch (err: unknown) {
      // Network-level failure (offline, DNS, timeout)
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[Ask It] Inbox POST network error:', msg);
      setEnquirySubmitState('error');
      setEnquirySubmitErrorMsg(
        'Could not reach the server — please check your connection and try again, or call us directly.'
      );
    }

    // ── 2. Open WhatsApp — secondary notification path ────────────────────────
    //
    // WhatsApp is a supplementary notification to the team. It fires regardless
    // of the Inbox result so the team always gets a direct ping. It does NOT
    // gate the success state — only the Inbox POST result does.
    const url = buildEnquiryWhatsAppUrl(enquiryDetails, sessionRef.current);
    window.open(url, '_blank', 'noopener,noreferrer');
  }, [enquiryDetails]);

  // ── Voice button handler ───────────────────────────────────────────────────
  //
  // MICROPHONE = record / stop recording only.
  // SEND ARROW = submit the message.
  // These are two completely separate actions.
  //
  // Pressing the microphone button NEVER submits a message.

  /**
   * Turn Voice Mode ON.
   * Immediately starts the microphone and sets the session-level flag.
   */
  const handleVoiceModeOn = useCallback(() => {
    if (voice.state === 'idle' && voice.isSupported) {
      // Stop TTS before starting the mic — prevents the bot's own voice
      // being captured as the next customer input.
      if (voiceOutput.state === 'speaking') {
        voiceOutput.stop();
      }
      voice.start();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.state, voice.isSupported, voice.start, voiceOutput.state, voiceOutput.stop]);

  /**
   * Turn Voice Mode OFF.
   * Stops the microphone.
   */
  const handleVoiceModeOff = useCallback(() => {
    if (voice.state === 'listening' || voice.state === 'processing') {
      voice.cancel();
    }
    setVoiceInterim('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.state, voice.cancel]);

  /**
   * Microphone button handler — push-to-talk only.
   *
   * Press when idle    → starts listening
   * Press when active  → stops listening; transcript appears in input field
   * Press on error     → clears the error
   *
   * The mic NEVER restarts automatically. No Voice Mode. No auto-restart.
   * The customer controls every microphone activation.
   *
   * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
   */
  const handleVoiceButton = useCallback(() => {
    if (voice.state === 'error') {
      voice.clearError();
      return;
    }
    if (voice.state === 'listening' || voice.state === 'processing') {
      // Customer is deliberately stopping — deliver transcript to input field.
      // Use stop() (graceful end, transcript delivered) not cancel() (discard).
      // The transcript will arrive via onTranscript → handleVoiceTranscript
      // which places it in the input field for review.
      voice.stop();
      return;
    }
    // Mic is idle — customer is deliberately starting.
    handleVoiceModeOn();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.state, voice.clearError, voice.stop, handleVoiceModeOn]);

  /**
   * Pause voice input — stops the mic without clearing Voice Mode state.
   * Kept for the hidden Voice Mode banner UI block.
   */
  const handleVoiceModePause = useCallback(() => {
    if (voice.state === 'listening' || voice.state === 'processing') {
      voice.cancel();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.state, voice.cancel]);

  /**
   * Resume voice input after a pause.
   * Kept for the hidden Voice Mode banner UI block.
   */
  const handleVoiceModeResume = useCallback(() => {
    if (voice.state === 'idle' && voice.isSupported) {
      voice.start();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.state, voice.isSupported, voice.start]);

  // ── File upload handler ────────────────────────────────────────────────────
  //
  // ATTACHMENT BUTTON = open file picker only.
  // No automatic submission. The customer reviews the explanation and can
  // ask follow-up questions naturally via the text input.
  //
  // processDocumentInput() is async (uses FileReader / HTMLImageElement).
  // addDocumentTurn() is synchronous — it integrates the result into the session.

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset the input so the same file can be re-selected if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!file || !sessionRef.current) return;

    setIsUploadProcessing(true);
    setChips([]);
    setShowRestoredBanner(false);

    // Show the file name as a customer "message" immediately
    setMessages(prev => [...prev, {
      role: 'customer',
      text: file.name,
      attachmentLabel: file.name,
    }]);

    try {
      // Run the document intelligence pipeline
      const docResult = await processDocumentInput(sessionRef.current, file);

      // Integrate extracted facts into the session
      const { session: updatedSession, adviserResponse } = addDocumentTurn(
        sessionRef.current,
        docResult,
      );
      sessionRef.current = updatedSession;
      saveSession(sessionRef.current);

      setMessages(prev => [...prev, {
        role: 'adviser',
        text: adviserResponse,
      }]);
    } catch (err) {
      // Never silently swallow errors — show a plain-English message
      const errMsg = err instanceof Error ? err.message : String(err);
      setMessages(prev => [...prev, {
        role: 'adviser',
        text: `I wasn't able to read that file (${file.name}). ${errMsg ? `Details: ${errMsg}. ` : ''}You can describe what it shows and I'll add that to the project instead.`,
      }]);
    } finally {
      setIsUploadProcessing(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, []);

  // ── Derived display values ─────────────────────────────────────────────────

  // Show interim transcript in the input field while listening
  const displayInputValue = voice.state === 'listening' && voiceInterim
    ? voiceInterim
    : inputValue;

  const isVoiceActive = voice.state === 'listening' || voice.state === 'processing';
  // Input is only disabled while the Brain is processing a submitted turn,
  // or while a file upload is being processed.
  const isInputDisabled = !isHydrated || isProcessing || isUploadProcessing;

  // ── Progressive toolbar stage signals ──────────────────────────────────────
  // Derived from the existing session state — no new state system.
  //
  // STAGE 3 — GEOMETRY: measuring tape lights up when the Brain has gathered
  // enough information to scope the job (work type + location + one structural
  // fact). Uses the existing hasMinimumForQuotation() function.
  //
  // STAGE 4 — EVIDENCE: paperclip lights up when the Brain has asked for photos
  // (session.photoRequestMade) OR when shouldRequestPhotos() would return true
  // (i.e. the conditions are met even if the question hasn't fired yet).
  //
  // STAGE 5 — QUOTATION: quotation button lights up when the Brain has sent a
  // pricing invitation (lastAdviserMessageWasPricingInvitation) — i.e. the
  // conversation has reached the natural end of information gathering and Ask It
  // has asked "Would you like me to prepare a quotation?".
  //
  // All signals are read from sessionRef.current — the live session — so they
  // update immediately after each turn without any additional state.
  // Wrapped in try/catch so a session shape mismatch never crashes the render.
  const _stageSession = sessionRef.current;
  let toolStageEvidence  = false;
  let toolStageQuotation = false;
  if (isHydrated && _stageSession !== null) {
    try { toolStageQuotation = hasMinimumForDecisionPanel(_stageSession); } catch { toolStageQuotation = false; }
    try {
      toolStageEvidence = Boolean(
        _stageSession.photoRequestMade ||
        _stageSession.customerOfferedPhotos ||
        shouldRequestPhotos(_stageSession)
      );
    } catch { toolStageEvidence = false; }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <section
      className="py-10 sm:py-16 bg-card border-t border-border"
      aria-label="Ask a Scaffolder — project adviser"
      id="ask-a-scaffolder"
    >
      <div className="max-w-3xl mx-auto px-3 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Ask It — parent product name */}
              <span
                className="text-base sm:text-lg md:text-xl font-bold tracking-tight shrink-0"
                style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-heading)' }}
                aria-label="Ask It"
              >
                Ask It
              </span>
              {/* Yellow vertical divider */}
              <div
                className="w-0.5 h-7 sm:h-8 rounded-sm shrink-0"
                style={{ background: 'hsl(var(--primary))' }}
                aria-hidden="true"
              />
              <h2
                className="text-xl sm:text-2xl md:text-3xl font-extrabold text-foreground truncate"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Ask a Scaffolder
              </h2>
            </div>
            {/* Top "New" button removed — Start Again is now in the fixed bottom control bar */}
          </div>
          <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed ml-4 sm:ml-5">
            Describe your project and we'll help work out what scaffolding you need.
            No sign-up, no obligation.
          </p>
        </div>

        {/* Chat window */}
        <div
          className="bg-background border border-border rounded-lg overflow-hidden"
          role="log"
          aria-live="polite"
          aria-label="Conversation"
        >
          {/* Message list — grows naturally with content, no large empty area */}
          <div className="min-h-[12rem] max-h-[32rem] overflow-y-auto p-3 sm:p-4 space-y-3">

            {/* Restored session banner */}
            {isHydrated && showRestoredBanner && (
              <div className="flex items-center justify-between bg-card border border-border rounded px-3 py-2 text-xs text-muted-foreground">
                <span>Conversation restored from your last visit.</span>
                <button
                  type="button"
                  onClick={handleClearSession}
                  className="text-primary hover:underline ml-4 shrink-0 font-medium"
                >
                  Start fresh
                </button>
              </div>
            )}

            {/* Messages */}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'customer' ? 'justify-end' : 'justify-start'} min-w-0`}
              >
                {/* Adviser avatar dot */}
                {msg.role === 'adviser' && (
                  <div
                    className="w-6 h-6 rounded-full shrink-0 mr-1.5 sm:mr-2 mt-0.5 flex items-center justify-center text-primary-foreground text-xs font-bold"
                    style={{ background: 'hsl(var(--primary))' }}
                    aria-hidden="true"
                  >
                    A
                  </div>
                )}

                <div
                  className={[
                    'max-w-[85%] sm:max-w-[80%] rounded-lg px-3 py-2 text-sm leading-relaxed break-words min-w-0',
                    msg.role === 'customer'
                      ? 'bg-primary text-primary-foreground rounded-br-none'
                      : msg.isAIFollowUp
                        ? 'bg-card border border-primary/30 text-foreground rounded-bl-none'
                        : 'bg-card border border-border text-foreground rounded-bl-none',
                  ].join(' ')}
                >
                  {/* Voice indicator on customer messages */}
                  {msg.role === 'customer' && msg.viaVoice && (
                    <span
                      className="inline-flex items-center gap-1 text-primary-foreground/70 text-xs mr-1.5"
                      aria-label="Sent via voice"
                      title="Sent via voice"
                    >
                      <MicIcon size={10} />
                    </span>
                  )}
                  {/* Attachment indicator on file upload messages */}
                  {msg.role === 'customer' && msg.attachmentLabel && (
                    <span
                      className="inline-flex items-center gap-1.5 text-primary-foreground/80 text-xs"
                      aria-label={`Attached file: ${msg.attachmentLabel}`}
                    >
                      <PaperclipIcon size={11} />
                      <span className="font-medium truncate max-w-[200px]">{msg.attachmentLabel}</span>
                    </span>
                  )}
                  {/* Message text — hidden for pure attachment messages that have no extra text */}
                  {!(msg.attachmentLabel && msg.text === msg.attachmentLabel) && msg.text}
                  {msg.role === 'adviser' && msg.links && msg.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2" role="list" aria-label="Relevant service pages">
                      {msg.links.map(link => (
                        <a
                          key={link.url}
                          href={link.url}
                          role="listitem"
                          className="inline-flex items-center gap-1 text-xs font-semibold border border-primary text-primary hover:bg-primary hover:text-primary-foreground px-2 py-1 sm:px-2.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
                        >
                          {link.label}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                            className="w-3 h-3 shrink-0"
                            aria-hidden="true"
                          >
                            <path
                              fillRule="evenodd"
                              d="M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                      ))}
                    </div>
                  )}
                  {/* Voice output — speaker control preserved in codebase for the
                      proper Ask It product interface. Not rendered on this website.
                      All TTS/speaker functionality, activeSpeakerIndex,
                      and the audio safety system remain fully intact. */}
                  {false && msg.role === 'adviser' && (
                    <SpeakerButton
                      text={msg.text}
                      voiceOutput={voiceOutput}
                      isActive={activeSpeakerIndex === i}
                      onActivate={() => setActiveSpeakerIndex(i)}
                      onDeactivate={() => setActiveSpeakerIndex(null)}
                      onBeforeSpeak={() => { if (voice.state === 'listening' || voice.state === 'processing') voice.cancel(); }}
                    />
                  )}
                  {/* Inline action card — generic option picker */}
                  {msg.role === 'adviser' && msg.actionCard && (
                    <ActionCard
                      question={msg.actionCard.question}
                      options={msg.actionCard.options}
                      answered={msg.actionCard.answered}
                      selectedOption={msg.actionCard.selectedOption}
                      disabled={isProcessing}
                      onSelect={(option) => {
                        // Mark this card as answered
                        setMessages(prev => prev.map((m, idx) =>
                          idx === i && m.actionCard
                            ? { ...m, actionCard: { ...m.actionCard, answered: true, selectedOption: option } }
                            : m
                        ));
                        handleSubmit(option);
                      }}
                    />
                  )}
                  {/* Inline project update card — proposed change confirmation */}
                  {msg.role === 'adviser' && msg.projectUpdateCard && (
                    <ProjectUpdateCard
                      itemLabel={msg.projectUpdateCard.itemLabel}
                      elevation={msg.projectUpdateCard.elevation}
                      context={msg.projectUpdateCard.context}
                      statusLabel={msg.projectUpdateCard.statusLabel}
                      confirmed={msg.projectUpdateCard.confirmed}
                      declined={msg.projectUpdateCard.declined}
                      disabled={isProcessing}
                      onConfirm={() => {
                        // Mark confirmed and submit "yes" to the Brain
                        setMessages(prev => prev.map((m, idx) =>
                          idx === i && m.projectUpdateCard
                            ? { ...m, projectUpdateCard: { ...m.projectUpdateCard, confirmed: true } }
                            : m
                        ));
                        handleSubmit('Yes');
                      }}
                      onChange={() => {
                        // Mark declined and submit "change" to the Brain
                        setMessages(prev => prev.map((m, idx) =>
                          idx === i && m.projectUpdateCard
                            ? { ...m, projectUpdateCard: { ...m.projectUpdateCard, declined: true } }
                            : m
                        ));
                        handleSubmit('Change');
                      }}
                    />
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isProcessing && (
              <div className="flex justify-start">
                <div
                  className="w-6 h-6 rounded-full shrink-0 mr-2 mt-0.5 flex items-center justify-center text-primary-foreground text-xs font-bold"
                  style={{ background: 'hsl(var(--primary))' }}
                  aria-hidden="true"
                >
                  A
                </div>
                <div className="bg-card border border-border rounded-lg rounded-bl-none px-3 py-2">
                  <span className="flex gap-1 items-center h-5">
                    {[0, 1, 2].map(n => (
                      <span
                        key={n}
                        className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce"
                        style={{ animationDelay: `${n * 150}ms` }}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </div>
              </div>
            )}

            {/* Upload processing indicator */}
            {isUploadProcessing && (
              <div className="flex justify-start" aria-live="polite" aria-label="Reading your file…">
                <div
                  className="w-6 h-6 rounded-full shrink-0 mr-2 mt-0.5 flex items-center justify-center text-primary-foreground text-xs font-bold"
                  style={{ background: 'hsl(var(--primary))' }}
                  aria-hidden="true"
                >
                  A
                </div>
                <div className="bg-card border border-border rounded-lg rounded-bl-none px-3 py-2 flex items-center gap-2">
                  <svg className="animate-spin h-3.5 w-3.5 shrink-0 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span className="text-xs text-muted-foreground">Reading your file…</span>
                </div>
              </div>
            )}

            {/* Scroll anchor */}
            <div ref={bottomRef} />
          </div>

          {/* Quotation decision panel — shown when Brain has sent a pricing invitation */}
          {isHydrated && showDecisionPanel && !showEnquiryForm && !enquirySubmitted && (
            <div className="border-t-2 border-primary bg-card px-4 py-5">
              <p className="text-sm font-semibold text-foreground mb-1">
                Perfect — I've got enough to understand the job.
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                Would you like me to prepare a quotation?
              </p>

              {decisionPanelShowPhone ? (
                /* "Speak to the Team" was pressed — show contact details */
                <div className="rounded-lg border border-border bg-background px-4 py-3 mb-3">
                  <p className="text-sm font-semibold text-foreground mb-1">Call or WhatsApp us on</p>
                  <a
                    href="tel:07956491594"
                    className="text-lg font-bold text-primary hover:underline"
                  >
                    07956 491594
                  </a>
                  <p className="text-xs text-muted-foreground mt-1">
                    The team will be happy to discuss your project and arrange a visit.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDecisionPanelShowPhone(false)}
                    className="mt-3 text-xs text-muted-foreground underline hover:text-foreground"
                  >
                    Back
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {/* YES — GET A QUOTATION */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowDecisionPanel(false);
                      setShowEnquiryForm(true);
                      setEnquirySubmitted(false);
                      setEnquirySubmitState('idle');
                      setEnquirySubmitErrorMsg('');
                      const knownAddr = sessionRef.current.knownAddress;
                      if (knownAddr) {
                        setEnquiryDetails(prev => ({
                          ...prev,
                          address: prev.address || knownAddr,
                        }));
                      }
                    }}
                    className="w-full rounded-lg px-4 py-3 text-sm font-semibold text-center"
                    style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
                  >
                    YES — GET A QUOTATION
                  </button>

                  {/* Speak to the Team */}
                  <button
                    type="button"
                    onClick={() => setDecisionPanelShowPhone(true)}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted text-center"
                  >
                    Speak to the Team
                  </button>

                  {/* NO — NOT YET */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowDecisionPanel(false);
                      setTimeout(() => inputRef.current?.focus(), 50);
                    }}
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted text-center"
                  >
                    NO — NOT YET
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Inline enquiry form — shown when Brain is ready for enquiry */}
          {isHydrated && showEnquiryForm && !enquirySubmitted && (
            <div className="border-t border-border bg-card px-4 py-4">
              <p className="text-sm font-semibold text-foreground mb-3">
                Your details — we'll get back to you with a price
              </p>
              <form onSubmit={handleEnquirySubmit} noValidate className="space-y-3">
                {/* Name */}
                <div>
                  <label htmlFor="enquiry-name" className="block text-xs font-medium text-foreground mb-1">
                    Your name <span className="text-destructive" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    value={enquiryDetails.name}
                    onChange={e => handleEnquiryChange('name', e.target.value)}
                    placeholder="e.g. John Smith"
                    autoComplete="name"
                    className={`w-full bg-background border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary ${enquiryErrors.name ? 'border-destructive' : 'border-border'}`}
                    aria-required="true"
                    aria-describedby={enquiryErrors.name ? 'enquiry-name-error' : undefined}
                  />
                  {enquiryErrors.name && (
                    <p id="enquiry-name-error" className="text-xs text-destructive mt-1">{enquiryErrors.name}</p>
                  )}
                </div>

                {/* Property address */}
                <div>
                  <label htmlFor="enquiry-address" className="block text-xs font-medium text-foreground mb-1">
                    Property address <span className="text-destructive" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-address"
                    type="text"
                    value={enquiryDetails.address}
                    onChange={e => handleEnquiryChange('address', e.target.value)}
                    placeholder="e.g. 12 High Street, Maidstone, ME14 1AB"
                    autoComplete="street-address"
                    className={`w-full bg-background border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary ${enquiryErrors.address ? 'border-destructive' : 'border-border'}`}
                    aria-required="true"
                    aria-describedby={enquiryErrors.address ? 'enquiry-address-error' : undefined}
                  />
                  {enquiryErrors.address && (
                    <p id="enquiry-address-error" className="text-xs text-destructive mt-1">{enquiryErrors.address}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="enquiry-phone" className="block text-xs font-medium text-foreground mb-1">
                    Mobile / phone <span className="text-destructive" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    value={enquiryDetails.phone}
                    onChange={e => handleEnquiryChange('phone', e.target.value)}
                    placeholder="e.g. 07700 900000"
                    autoComplete="tel"
                    className={`w-full bg-background border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary ${enquiryErrors.phone ? 'border-destructive' : 'border-border'}`}
                    aria-required="true"
                    aria-describedby={enquiryErrors.phone ? 'enquiry-phone-error' : undefined}
                  />
                  {enquiryErrors.phone && (
                    <p id="enquiry-phone-error" className="text-xs text-destructive mt-1">{enquiryErrors.phone}</p>
                  )}
                </div>

                {/* Email — optional */}
                <div>
                  <label htmlFor="enquiry-email" className="block text-xs font-medium text-foreground mb-1">
                    Email address <span className="text-muted-foreground font-normal">(optional)</span>
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    value={enquiryDetails.email}
                    onChange={e => handleEnquiryChange('email', e.target.value)}
                    placeholder="e.g. john@example.com"
                    autoComplete="email"
                    className="w-full bg-background border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Preferred date — optional */}
                <div>
                  <label htmlFor="enquiry-date" className="block text-xs font-medium text-foreground mb-1">
                    Preferred start date <span className="text-muted-foreground font-normal">(optional)</span>
                  </label>
                  <input
                    id="enquiry-date"
                    type="text"
                    value={enquiryDetails.preferredDate}
                    onChange={e => handleEnquiryChange('preferredDate', e.target.value)}
                    placeholder="e.g. mid-October, ASAP, flexible"
                    className="w-full bg-background border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Additional note — optional */}
                <div>
                  <label htmlFor="enquiry-note" className="block text-xs font-medium text-foreground mb-1">
                    Anything else to add? <span className="text-muted-foreground font-normal">(optional)</span>
                  </label>
                  <textarea
                    id="enquiry-note"
                    value={enquiryDetails.additionalNote}
                    onChange={e => handleEnquiryChange('additionalNote', e.target.value)}
                    placeholder="Any other details you'd like us to know…"
                    rows={2}
                    className="w-full bg-background border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  Your scaffolding job details from this conversation will be included automatically — you don't need to repeat them.
                </p>

                {/* Retryable submission error — shown when POST fails or success:false */}
                {enquirySubmitState === 'error' && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded px-3 py-2 text-xs text-foreground"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0 mt-0.5 text-destructive" aria-hidden="true">
                      <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                    </svg>
                    <span className="flex-1">{enquirySubmitErrorMsg}</span>
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={enquirySubmitState === 'submitting'}
                    className="flex-1 bg-primary text-primary-foreground font-bold text-sm px-4 py-2.5 rounded hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {enquirySubmitState === 'submitting' ? (
                      <>
                        <svg className="animate-spin w-4 h-4 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                        </svg>
                        Sending…
                      </>
                    ) : enquirySubmitState === 'error' ? (
                      'Try again'
                    ) : (
                      'Send enquiry'
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={enquirySubmitState === 'submitting'}
                    onClick={() => setShowEnquiryForm(false)}
                    className="text-xs text-muted-foreground hover:text-foreground border border-border px-3 py-2 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Not yet
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Enquiry submitted confirmation — only shown after Inbox POST confirmed success */}
          {isHydrated && enquirySubmitted && (
            <div className="border-t border-border bg-card px-4 py-4">
              <div className="flex items-start gap-3">
                <div
                  className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-primary-foreground text-xs font-bold mt-0.5"
                  style={{ background: 'hsl(var(--primary))' }}
                  aria-hidden="true"
                >
                  A
                </div>
                <div>
                  <p className="text-sm text-foreground font-medium mb-1">
                    Enquiry received — we'll be in touch.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Your details and job summary have been sent to our team. We'll review everything and get back to you with a price. If you need to speak to us directly, call <a href={PHONE_HREF} className="font-semibold text-foreground hover:text-primary transition-colors">{PHONE}</a>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Voice error banner */}
          {isHydrated && voice.state === 'error' && voice.error && (
            <div
              className="mx-3 mb-2 flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded px-3 py-2 text-xs text-foreground"
              role="alert"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-4 h-4 shrink-0 mt-0.5 text-destructive"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="flex-1">{voice.error.message}</span>
              <button
                type="button"
                onClick={voice.clearError}
                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Dismiss error"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                  <path d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8 9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06 8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8 6.94 5.28 4.22Z" />
                </svg>
              </button>
            </div>
          )}

          {/* ── Project update status indicator ── */}
          {isHydrated && projectUpdateStatus !== 'idle' && (
            <div
              className={[
                'mx-3 mb-1 flex items-center gap-2 rounded px-3 py-1.5 text-xs font-medium transition-all',
                projectUpdateStatus === 'updating'
                  ? 'bg-muted text-muted-foreground'
                  : projectUpdateStatus === 'success'
                  ? 'bg-primary/10 text-primary'
                  : 'bg-destructive/10 text-destructive',
              ].join(' ')}
              aria-live="polite"
              aria-label={
                projectUpdateStatus === 'updating' ? 'Updating project…'
                : projectUpdateStatus === 'success' ? 'Project updated'
                : 'Update failed'
              }
            >
              {projectUpdateStatus === 'updating' && (
                <svg className="animate-spin h-3 w-3 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {projectUpdateStatus === 'success' && (
                <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3 shrink-0" aria-hidden="true">
                  <path d="M3 8L6.5 11.5L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {projectUpdateStatus === 'error' && (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                  <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                </svg>
              )}
              <span>
                {projectUpdateStatus === 'updating' ? 'Updating project…'
                : projectUpdateStatus === 'success' ? '✓ Project updated'
                : 'Update failed'}
              </span>
            </div>
          )}

          {/* ── Voice Mode status banner ─────────────────────────────────────
              Hidden from this website's customer UI.
              The underlying voice lifecycle logic remains intact.
              INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
          ── */}
          {false && isHydrated && voice.isSupported && (
            <div
              className="mx-3 mb-1 flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary"
              aria-live="polite"
            >
              {voice.state === 'listening' && (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" aria-hidden="true" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" aria-hidden="true" />
                </span>
              )}
              <span className="flex-1">
                {voice.state === 'listening' ? 'Listening…' : 'Voice input'}
              </span>
              <button
                type="button"
                onClick={handleVoiceModePause}
                className="shrink-0 underline hover:no-underline"
                aria-label="Stop listening"
              >
                Stop
              </button>
              <button
                type="button"
                onClick={handleVoiceModeResume}
                className="shrink-0 underline hover:no-underline"
                aria-label="Resume listening"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={handleVoiceModeOff}
                className="shrink-0 underline hover:no-underline ml-1"
                aria-label="Turn voice off"
              >
                Turn off
              </button>
            </div>
          )}

          {/* Listening indicator */}
          {isHydrated && voice.state === 'listening' && (
            <div
              className="mx-3 mb-2 flex items-center gap-2 text-xs text-muted-foreground"
              aria-live="polite"
              aria-label="Microphone is listening"
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" aria-hidden="true" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" aria-hidden="true" />
              </span>
              <span>Listening — speak naturally, then tap the mic to stop</span>
            </div>
          )}

          {/* Processing indicator */}
          {isHydrated && voice.state === 'processing' && (
            <div
              className="mx-3 mb-2 flex items-center gap-2 text-xs text-muted-foreground"
              aria-live="polite"
            >
              <svg className="animate-spin h-3 w-3 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>Processing your message…</span>
            </div>
          )}

          {/* Quick-reply chips */}
          {isHydrated && chips.length > 0 && !isProcessing && !isVoiceActive && (
            <div className="border-t border-border pt-2.5 pb-2.5">
              {/*
                On mobile: chips scroll horizontally within this lane.
                overflow-x-auto + flex-nowrap keeps them in one row.
                The negative margin + padding trick keeps the scrollbar
                flush with the chat window edges without clipping focus rings.
                On sm+: wrap naturally.
              */}
              <div className="overflow-x-auto sm:overflow-x-visible scrollbar-none">
                <div className="flex sm:flex-wrap gap-2 px-3 sm:px-4 w-max sm:w-auto">
                  {chips.map(chip => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleChipClick(chip)}
                      className="text-xs font-medium border border-border text-foreground bg-background hover:border-primary hover:text-primary px-3 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Input form
              ─────────────────────────────────────────────────────────────────
              Mobile layout (< sm):
                Row 1: [text input — full width]
                Row 2: [attachment] [mic] [spacer] [SEND icon button]

              Desktop layout (sm+):
                Single row: [attachment] [mic] [text input] [SEND text button]

              This ensures the Send button is never cut off and all controls
              are reachable at 320 px without horizontal scrolling.
              ─────────────────────────────────────────────────────────────────
          */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-border bg-card"
          >
            {/* Hidden file input — triggered by the paperclip button */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.txt,.csv,.svg,.doc,.docx,.xls,.xlsx,.rtf,.dwg,.dxf,.ifc"
              className="sr-only"
              aria-hidden="true"
              tabIndex={-1}
              onChange={handleFileSelect}
            />

            {/* ── Address finder — shown when Ask It has asked for the address ── */}
            {showAddressFinder && (
              <div className="px-3 pt-3 pb-2">
                <p className="text-xs text-muted-foreground mb-2 px-1">
                  Start typing the property address:
                </p>
                <AddressFinderInput
                  onAddressConfirmed={handleAddressSelected}
                  onFreeTextSubmit={handleAddressFreeText}
                  onDismiss={() => setShowAddressFinder(false)}
                  disabled={isProcessing}
                />
                {/* Voice hint — shown when mic is active so the customer knows
                    they can speak their address instead of typing it */}
                {voice.state === 'listening' && (
                  <p className="text-xs text-muted-foreground mt-2 px-1 flex items-center gap-1">
                    <MicIcon size={11} className="shrink-0 text-primary" aria-hidden="true" />
                    <span>Or speak your address — the mic is listening.</span>
                  </p>
                )}
              </div>
            )}

            {/* ── Mobile: two-row layout (hidden on sm+) ── */}
            {/*
              VOICE MODE RULE: the mic button row is NEVER hidden, even when the
              address finder is visible. A customer in Voice Mode must always be
              able to see the mic state and stop/start recording. The text input
              row is hidden when the address finder is shown (to avoid confusion),
              but the controls row (mic, tools, send) remains visible at all times.
            */}
            <div className="sm:hidden">
              {/* Row 1: text input — hidden when address finder is shown */}
              <div className={`px-3 pt-3 pb-1.5${showAddressFinder ? ' hidden' : ''}`}>
                <input
                  ref={inputRef}
                  type="text"
                  value={displayInputValue}
                  onChange={e => {
                    setInputValue(e.target.value);
                    setVoiceInterim('');
                  }}
                  onFocus={() => {
                    // Scroll input into view when the mobile keyboard opens
                    setTimeout(() => {
                      inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }, 300);
                  }}
                  placeholder={
                    !isHydrated ? "Loading…"
                    : voice.state === 'listening' ? "Listening…"
                    : voice.state === 'processing' ? "Processing…"
                    : isUploadProcessing ? "Reading your file…"
                    : sessionRef.current?.addressNeedsConfirmation && sessionRef.current?.knownAddress ? "Type Yes or No…"
                    : sessionRef.current?.addressConfirmed ? "Tell me anything else about the job…"
                    : sessionRef.current?.hasLocation && !sessionRef.current?.knownAddress ? "Enter the property address or postcode…"
                    : "Type your message…"
                  }
                  disabled={isInputDisabled}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Your message"
                  autoComplete="off"
                  maxLength={500}
                  readOnly={voice.state === 'listening'}
                />
              </div>
              {/* Row 2: controls */}
              <div className="flex items-center gap-2 px-3 pb-3">
                {/* Microphone button — single voice input */}
                {isHydrated && (voice.isSupported || voice.state === 'error') && (
                  <button
                    type="button"
                    onClick={handleVoiceButton}
                    disabled={isProcessing}
                    aria-label={
                      voice.state === 'listening' ? 'Stop recording'
                      : voice.state === 'error' ? 'Microphone error — tap to dismiss'
                      : 'Single voice input — tap to record'
                    }
                    aria-pressed={voice.state === 'listening'}
                    title="Single voice input"
                    className={[
                      'shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
                      voice.state === 'listening'
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : voice.state === 'error'
                        ? 'bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/30'
                        : voice.state === 'processing'
                        ? 'bg-muted text-muted-foreground cursor-wait'
                        : 'bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground border border-border',
                    ].join(' ')}
                  >
                    {voice.state === 'listening' ? (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                        <rect x="5" y="5" width="10" height="10" rx="1" />
                      </svg>
                    ) : voice.state === 'processing' ? (
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : voice.state === 'error' ? (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <MicIcon size={16} />
                    )}
                  </button>
                )}
                {/* Spacer pushes project tools and Send to the right */}
                <div className="flex-1" />
                {/* Attachment button — PROJECT TOOLS group (moved from beside mic) */}
                {isHydrated && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing || isUploadProcessing || isVoiceActive}
                    aria-label="Attach a file (photo, drawing, document)"
                    title={toolStageEvidence ? "Ask It is ready for photos or documents — tap to attach" : "Attach a file"}
                    className={[
                      'shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 border disabled:opacity-40 disabled:cursor-not-allowed',
                      toolStageEvidence
                        ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.25)] animate-pulse'
                        : 'bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground border-border',
                    ].join(' ')}
                  >
                    <PaperclipIcon size={16} />
                  </button>
                )}

                {/* Quotation button — lights up at STAGE 5 when Brain has sent pricing invitation */}
                {isHydrated && (
                  <button
                    type="button"
                    onClick={() => {
                      if (toolStageQuotation && !showEnquiryForm && !enquirySubmitted) {
                        setShowDecisionPanel(prev => !prev);
                      }
                    }}
                    disabled={!toolStageQuotation || showEnquiryForm || enquirySubmitted}
                    aria-label={toolStageQuotation ? "Ask It is ready — tap to get a quotation" : "Quotation (not yet ready)"}
                    title={toolStageQuotation ? "Ask It is ready — tap to get a quotation" : "Quotation — Ask It will let you know when ready"}
                    className={[
                      'shrink-0 w-9 h-9 flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 border',
                      toolStageQuotation && !showEnquiryForm && !enquirySubmitted
                        ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.25)] animate-pulse'
                        : 'text-muted-foreground/60 hover:text-muted-foreground hover:bg-muted/60 border-transparent disabled:opacity-40 disabled:cursor-not-allowed',
                    ].join(' ')}
                  >
                    <QuotationIcon size={15} />
                  </button>
                )}
                {/* Send — icon-only on mobile to guarantee it fits at 320 px */}
                {/* ↻ Start Again — always accessible in the bottom bar */}
                {isHydrated && (
                  <button
                    type="button"
                    onClick={handleClearSession}
                    className="shrink-0 h-9 px-2.5 flex items-center gap-1 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
                    aria-label="Start a new conversation"
                    title="Discard this conversation and start fresh"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                      <path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219Z" clipRule="evenodd" />
                    </svg>
                    <span>Start Again</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!isHydrated || isProcessing || isUploadProcessing || isVoiceActive || !inputValue.trim()}
                  className="shrink-0 w-11 h-9 flex items-center justify-center bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
                  aria-label="Send message"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                    <path d="M3.105 2.288a.75.75 0 0 0-.826.95l1.414 4.926A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.897 28.897 0 0 0 15.293-7.154.75.75 0 0 0 0-1.115A28.897 28.897 0 0 0 3.105 2.288Z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* ── Desktop: single-row layout (sm+) ── */}
            {/*
              VOICE MODE RULE: this row is NEVER hidden. The text input is hidden
              when the address finder is shown, but the mic button and tools remain
              visible so a Voice Mode customer can always see the mic state.
            */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-3">
              {/* Microphone button — single voice input */}
              {isHydrated && (voice.isSupported || voice.state === 'error') && (
                <button
                  type="button"
                  onClick={handleVoiceButton}
                  disabled={isProcessing}
                  aria-label={
                    voice.state === 'listening' ? 'Stop recording'
                    : voice.state === 'error' ? 'Microphone error — tap to dismiss'
                    : 'Single voice input — tap to record'
                  }
                  aria-pressed={voice.state === 'listening'}
                  title="Single voice input"
                  className={[
                    'shrink-0 w-9 h-9 rounded flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
                    voice.state === 'listening'
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : voice.state === 'error'
                      ? 'bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/30'
                      : voice.state === 'processing'
                      ? 'bg-muted text-muted-foreground cursor-wait'
                      : 'bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground border border-border',
                  ].join(' ')}
                >
                  {voice.state === 'listening' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                      <rect x="5" y="5" width="10" height="10" rx="1" />
                    </svg>
                  ) : voice.state === 'processing' ? (
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : voice.state === 'error' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                      <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <MicIcon size={16} />
                  )}
                </button>
              )}
              {/* Text input — hidden when address finder is shown */}
              <input
                type="text"
                value={displayInputValue}
                onChange={e => {
                  setInputValue(e.target.value);
                  setVoiceInterim('');
                }}
                placeholder={
                  !isHydrated ? "Loading…"
                  : voice.state === 'listening' ? "Listening…"
                  : voice.state === 'processing' ? "Processing…"
                  : isUploadProcessing ? "Reading your file…"
                  : sessionRef.current?.addressNeedsConfirmation && sessionRef.current?.knownAddress ? "Type Yes or No…"
                  : sessionRef.current?.addressConfirmed ? "Tell me anything else about the job…"
                  : sessionRef.current?.hasLocation && !sessionRef.current?.knownAddress ? "Enter the property address or postcode…"
                  : "Type your message or use the microphone…"
                }
                disabled={isInputDisabled}
                className={`flex-1 min-w-0 bg-background border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed${showAddressFinder ? ' hidden' : ''}`}
                aria-label="Your message"
                autoComplete="off"
                maxLength={500}
                readOnly={voice.state === 'listening'}
              />
              {/* Send button — text label on desktop */}
              {/* Attachment button — PROJECT TOOLS group (moved from beside mic) */}
              {isHydrated && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing || isUploadProcessing || isVoiceActive}
                  aria-label="Attach a file (photo, drawing, document)"
                  title={toolStageEvidence ? "Ask It is ready for photos or documents — tap to attach" : "Attach a file"}
                  className={[
                    'shrink-0 w-9 h-9 rounded flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 border disabled:opacity-40 disabled:cursor-not-allowed',
                    toolStageEvidence
                      ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.25)] animate-pulse'
                      : 'bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground border-border',
                  ].join(' ')}
                >
                  <PaperclipIcon size={16} />
                </button>
              )}

              {/* Quotation button — lights up at STAGE 5 when Brain has sent pricing invitation */}
              {isHydrated && (
                <button
                  type="button"
                  onClick={() => {
                    if (toolStageQuotation && !showEnquiryForm && !enquirySubmitted) {
                      setShowDecisionPanel(prev => !prev);
                    }
                  }}
                  disabled={!toolStageQuotation || showEnquiryForm || enquirySubmitted}
                  aria-label={toolStageQuotation ? "Ask It is ready — tap to get a quotation" : "Quotation (not yet ready)"}
                  title={toolStageQuotation ? "Ask It is ready — tap to get a quotation" : "Quotation — Ask It will let you know when ready"}
                  className={[
                    'shrink-0 w-9 h-9 flex items-center justify-center rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 border',
                    toolStageQuotation && !showEnquiryForm && !enquirySubmitted
                      ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.25)] animate-pulse'
                      : 'text-muted-foreground/60 hover:text-muted-foreground hover:bg-muted/60 border-transparent disabled:opacity-40 disabled:cursor-not-allowed',
                  ].join(' ')}
                >
                  <QuotationIcon size={15} />
                </button>
              )}
              {/* ↻ Start Again — always accessible in the bottom bar */}
              {isHydrated && (
                <button
                  type="button"
                  onClick={handleClearSession}
                  className="shrink-0 h-9 px-3 flex items-center gap-1.5 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
                  aria-label="Start a new conversation"
                  title="Discard this conversation and start fresh"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                    <path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39Zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219Z" clipRule="evenodd" />
                  </svg>
                  <span>Start Again</span>
                </button>
              )}
              <button
                type="submit"
                disabled={!isHydrated || isProcessing || isUploadProcessing || isVoiceActive || !inputValue.trim()}
                className="bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider px-4 py-2 rounded hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                aria-label="Send message"
              >
                Send
              </button>
            </div>
          </form>
        </div>

        {/* Fallback contact strip */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs text-muted-foreground">
          <span>Prefer to speak directly?</span>
          <div className="flex gap-3">
            <a
              href={PHONE_HREF}
              className="font-semibold text-foreground hover:text-primary transition-colors"
            >
              Call {PHONE}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:text-primary transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>

        {/* Inventor attribution */}
        <p className="mt-3 text-center text-[10px] leading-relaxed text-muted-foreground/50 select-none px-4">
          Ask It™ · Original concept invented &amp; developed by Stewart Smith · Origin date: 1 October 2026
        </p>
      </div>

      {/* ── VGTE Overlay ── */}
      {showVGTE && (
        <div
          className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-label="Measure property"
        >
          <div className="relative w-full max-w-lg bg-[hsl(var(--background))] flex flex-col shadow-2xl sm:rounded-2xl sm:my-4 sm:mx-4 overflow-hidden">
            <VGTEView
              initialAddress={sessionRef.current?.knownAddress ?? ''}
              initialProperty={(() => {
                // Skip View 1 (address lookup) whenever ANY address context
                // already exists in the session — verified, manual, or string-only.
                // A restored VGTE session takes precedence (handled by restoredSession).
                if (vgteSessionRef.current) return undefined; // restored session handles it
                const sess = sessionRef.current;
                if (!sess) return undefined;

                // Highest fidelity: Nominatim-verified address from the address finder
                if (sess.selectedAddress) {
                  return {
                    propertyId: 'prop-session',
                    formattedAddress: sess.selectedAddress.displayName,
                    postcode: sess.selectedAddress.postcode,
                    lat: sess.selectedAddress.lat,
                    lng: sess.selectedAddress.lng,
                    placeId: null,
                    uprn: null,
                    addressStatus: sess.selectedAddress.source === 'nominatim'
                      ? 'ADDRESS_FOUND' as const
                      : 'ADDRESS_MANUAL' as const,
                    verificationConfidence: sess.selectedAddress.source === 'nominatim' ? 1.00 : 0.00,
                    verificationStatus: sess.selectedAddress.source === 'nominatim'
                      ? 'VERIFIED' as const
                      : 'UNVERIFIED' as const,
                    source: sess.selectedAddress.source,
                    originalUserInput: sess.selectedAddress.displayName,
                    timestamp: sess.selectedAddress.selectedAt,
                  };
                }

                // Fallback: plain address string extracted by the Brain (manual / free-text)
                if (sess.knownAddress) {
                  return {
                    propertyId: 'prop-known',
                    formattedAddress: sess.knownAddress,
                    postcode: null,
                    lat: null,
                    lng: null,
                    placeId: null,
                    uprn: null,
                    addressStatus: 'ADDRESS_MANUAL' as const,
                    verificationConfidence: 0.00,
                    verificationStatus: 'UNVERIFIED' as const,
                    source: 'manual' as const,
                    originalUserInput: sess.knownAddress,
                    timestamp: Date.now(),
                  };
                }

                return undefined; // no address — show View 1
              })()}
              restoredSession={vgteSessionRef.current}
              onSessionUpdate={(snapshot) => {
                vgteSessionRef.current = snapshot;
              }}
              onMeasurementsSaved={(
                _address: string,
                _elevation: VGTEElevation,
                measurements: VGTECompletedMeasurement[],
                _store: VGTEMeasurementStore,
                _deltas: VGTEDelta[],
                _property,
              ) => {
                // SYSTEM EVENT — not a customer conversational turn.
                // Do NOT call handleSubmit or add a customer message bubble.
                // The measurement workspace closing is an internal system event.
                // We commit the data directly to the session and then generate
                // the next adviser question from the freshly updated session.
                if (measurements.length > 0 && sessionRef.current) {
                  const sess = sessionRef.current;

                  // 1. Commit measurements to session state
                  sess.hasCapturedDimensions = true;

                  // 2. Store measurements against keyed elevations in the session.
                  //
                  //    Spec §6: "Measurements must be tied to an explicit elevation
                  //    identity. Use keyed references such as: front, rear, left, right."
                  //
                  //    Spec §7: "Preserve the previous value in the historical ledger;
                  //    replace the current value."
                  //
                  //    For each measurement, find or create the elevation record,
                  //    then upsert the width or height dimension. If a value already
                  //    exists for that dimension, push it to history before replacing.
                  //
                  //    INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
                  const now = new Date().toISOString();
                  for (const m of measurements) {
                    const elevKey = m.elevation; // e.g. 'FRONT', 'REAR', 'LEFT', 'RIGHT'
                    const dimType = m.dimensionType; // 'WIDTH' or 'HEIGHT'
                    const metres = m.metres;
                    const raw = metres !== null ? `${metres.toFixed(2)}m` : 'unknown';
                    const status: 'USER_CLAIM' | 'IMAGE_ESTIMATE' | 'USER_CALIBRATED_MEASUREMENT' =
                      m.confidence === 'IMAGE_ESTIMATE' ? 'IMAGE_ESTIMATE' :
                      m.confidence === 'USER_CALIBRATED_MEASUREMENT' ? 'USER_CALIBRATED_MEASUREMENT' :
                      'USER_CLAIM';

                    // Find or create the elevation record
                    let elevRecord = sess.vgteMeasurements.find(r => r.elevation === elevKey);
                    if (!elevRecord) {
                      elevRecord = { elevation: elevKey, width: null, height: null, lastUpdated: now };
                      sess.vgteMeasurements.push(elevRecord);
                    }

                    const newDim: import('@/data/adviser/conversation-context').VgteDimensionRecord = {
                      metres,
                      raw,
                      status,
                      history: [],
                    };

                    if (dimType === 'WIDTH') {
                      if (elevRecord.width) {
                        // Preserve previous value in history before replacing
                        newDim.history = [
                          ...elevRecord.width.history,
                          {
                            metres: elevRecord.width.metres,
                            raw: elevRecord.width.raw,
                            status: elevRecord.width.status,
                            replacedAt: Date.now(),
                          },
                        ];
                      }
                      elevRecord.width = newDim;
                    } else if (dimType === 'HEIGHT') {
                      if (elevRecord.height) {
                        newDim.history = [
                          ...elevRecord.height.history,
                          {
                            metres: elevRecord.height.metres,
                            raw: elevRecord.height.raw,
                            status: elevRecord.height.status,
                            replacedAt: Date.now(),
                          },
                        ];
                      }
                      elevRecord.height = newDim;
                    }
                    elevRecord.lastUpdated = now;
                  }

                  // 3. Ensure dimensions-question is marked as asked
                  sess.askedFields.add('dimensions-question');

                  // 4. Close the workspace immediately
                  setShowVGTE(false);

                  // 5. Generate the next adviser question directly from the
                  //    freshly updated session — no Brain turn needed.
                  //    Stage 9: specific job information.
                  let nextQuestion: string;
                  if (!sess.askedFields.has('specific-info')) {
                    sess.askedFields.add('specific-info');
                    nextQuestion = "Thanks, I've got those measurements. Is there anything specific I need to know about the job — access restrictions, party wall issues, or anything else that might affect the scaffolding?";
                  } else if (!sess.askedFields.has('pricing-invitation')) {
                    sess.askedFields.add('pricing-invitation');
                    nextQuestion = "Thanks, I've got those measurements. Perfect — I've got enough to understand the job. Would you like me to prepare a quotation?";
                  } else {
                    nextQuestion = "Thanks, I've got those measurements.";
                  }

                  // 6. Append the adviser message directly — no customer bubble.
                  //    The toolbar re-renders automatically from the updated session.
                  setMessages(prev => [...prev, { role: 'adviser', text: nextQuestion }]);

                  // 7. Save session
                  saveSession(sess);
                  saveHandoff(sess);
                } else {
                  // No measurements — just close the workspace
                  setShowVGTE(false);
                }
              }}
              onClose={() => setShowVGTE(false)}
            />
          </div>
        </div>
      )}
    </section>
  );
}

// ─── INLINE SVG ICONS ─────────────────────────────────────────────────────────

function MicIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );
}

function PaperclipIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

// Document / quotation icon — used for the Stage 5 quotation toolbar button.
// Represents a document with lines, signalling "prepare a quotation".
function QuotationIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}
