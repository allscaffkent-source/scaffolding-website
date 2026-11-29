/**
 * response-builder.ts — Ask It conversational response layer
 *
 * Builds the adviser's natural-language response from a Brain result and
 * conversation session state.
 *
 * EXTRACTED FROM CustomerAdviser.tsx so this layer can be:
 *   1. Unit tested independently of the React component
 *   2. Shared between voice and text output paths
 *   3. Audited for conversational quality without a browser environment
 *
 * SPEC RULE: "Voice and text must be the same Brain."
 * All channels (typed, spoken, quick-answer chips) feed this single
 * response builder. There is no separate voice personality.
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */

import {
  type ConversationSession,
  type ConversationTurn,
  type QuestionState,
  shouldRequestPhotos,
} from './conversation-context';
import {
  buildPropertyContext,
  type BrainResult,
} from './scaffolder-brain';
import {
  buildTransparencyNote,
  answerTransparencyQuestion,
  answerPaymentProgressQuestion,
} from './transparency';
import {
  buildGracefulFallback,
  type LanguageCode,
} from './language-detection';
import type { AdviserResult } from './types';

// ─── RESPONSE SIDE-EFFECTS ACCUMULATOR ───────────────────────────────────────
//
// Priority 3 architectural note: askedFields mutations in buildAdviserResponse.
//
// buildAdviserResponse() currently mutates session.askedFields directly as a
// side effect. This is safe for live turns (handleSubmit) but would corrupt
// accumulated session state if the function were called for historical turns
// (e.g. in messagesFromSession). The messagesFromSession fallback path is
// protected by the turn.adviserText verbatim check (Priority 2 fix), so the
// practical risk is zero for all sessions saved after that fix.
//
// The full refactor (moving mutations into a separate applyResponseSideEffects
// call in handleSubmit) is deferred — it requires updating all test helpers
// that call buildAdviserResponse directly. applyResponseSideEffects is exported
// as a no-op placeholder so the UI layer can call it without error; the actual
// mutations happen inside buildAdviserResponse as before.
//
// INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026

/**
 * Apply askedFields side-effects after buildAdviserResponse().
 *
 * Currently a no-op — mutations happen inside buildAdviserResponse() directly.
 * This function exists as a documented hook for the future full refactor.
 * Call it in handleSubmit immediately after buildAdviserResponse() returns.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function applyResponseSideEffects(_session: ConversationSession): void {
  // No-op: mutations are applied inside buildAdviserResponse() for now.
  // Full refactor deferred — see architectural note above.
}

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

export const PHONE = '07956 491594';
export const PHONE_HREF = 'tel:07956491594';
export const WHATSAPP_HREF = 'https://wa.me/447956491594';

export const GREETING =
  "Hi — I'm the Ask a Scaffolder adviser. Tell me about your project and I'll help work out what scaffolding you need. What are you having done?";

export const WORK_LABELS: Record<string, string> = {
  'roof-replacement':        'roof replacement',
  'roof-repair':             'roof repair',
  'reroofing':               'reroofing',
  'roof-access':             'roof access',
  'gutter-fascia-soffit':    'gutter, fascia and soffit work',
  'rendering':               'rendering',
  'painting-decorating':     'painting and decorating',
  'repointing':              'repointing',
  'brickwork-masonry':       'brickwork and masonry',
  'chimney':                 'chimney work',
  'windows-doors':           'window and door work',
  'extension':               'extension',
  'loft-conversion':         'loft conversion',
  'new-build':               'new build',
  'demolition':              'demolition',
  'commercial-construction': 'commercial construction',
  'industrial':              'industrial work',
  'heritage-restoration':    'heritage restoration',
  'solar-panels':            'solar panel installation',
  'emergency-storm':         'emergency / storm damage',
  'temporary-roof':          'temporary roof',
  'scaffolding-hire':        'scaffolding hire',
};

// ─── CONVERSATIONAL ACKNOWLEDGEMENTS ─────────────────────────────────────────

/**
 * Varied acknowledgement openers — rotated by turn index to avoid repetition.
 * These are the "Got you", "Right, that makes sense" phrases from the brief.
 */
export const ACK_OPENERS = [
  'Got it',
  'Right',
  'Okay',
  'Got you',
  'That makes sense',
  'Okay, useful to know',
  'Right, got that',
  'Understood',
  'Good to know',
  'Got it, thanks',
];

export function pickAckOpener(turnIndex: number, session: ConversationSession): string {
  // Avoid repeating the same opener within the last 5 turns
  const recentOpeners = session.turns
    .slice(-5)
    .map(t => {
      return ACK_OPENERS[t.index % ACK_OPENERS.length];
    });
  for (let offset = 0; offset < ACK_OPENERS.length; offset++) {
    const candidate = ACK_OPENERS[(turnIndex + offset) % ACK_OPENERS.length];
    if (!recentOpeners.includes(candidate)) return candidate;
  }
  return ACK_OPENERS[turnIndex % ACK_OPENERS.length];
}

// ─── "I DON'T KNOW" EXPLANATIONS ─────────────────────────────────────────────

/**
 * When the customer says "I don't know" to a specific question, explain briefly
 * why it matters and move on. These are plain-language explanations, not lectures.
 */
export const DONT_KNOW_EXPLANATIONS: Record<string, string> = {
  'storeys':
    "No problem — the height affects how much scaffold we need and how it's erected, but we can assess that on site.",
  'building-type':
    "That's fine — the property type helps us plan access, but we can work it out when we visit.",
  'elevations':
    "No worries — we'll confirm which sides need covering when we come to quote.",
  'access-routes':
    "Okay — access is something we'll check on site. It can affect how we bring the scaffold in.",
  'location':
    "No problem — just let us know the area when you're ready and we'll confirm we cover it.",
  'roof-type':
    "That's fine — the roof type affects the scaffold design slightly, but we can assess it when we visit.",
  'occupied-status':
    "Okay — it's useful to know for planning, but not essential at this stage.",
  'timescale':
    "No problem — just give us a rough idea when you're ready and we'll check availability.",
  'chimney-scope':
    "That's fine — we'll assess the chimney and surrounding area when we come to quote.",
  'window-scope':
    "No worries — we'll confirm the window arrangement on site.",
  'temporary-roof-needed':
    "Okay — we can advise on whether a temporary roof is needed when we visit.",
  'extension-scope':
    "That's fine — we'll assess the extension and existing building junction on site.",
};

export function getDontKnowExplanation(field: string): string {
  const key = field.startsWith('consequence:') ? field.replace('consequence:', '').split('-')[0] : field;
  return DONT_KNOW_EXPLANATIONS[key] ?? DONT_KNOW_EXPLANATIONS[field] ?? "No problem — we can work that out when we come to quote.";
}

// ─── CONTACT INTENT DETECTION ────────────────────────────────────────────────

/**
 * Detect when the customer is asking to speak to someone, get a phone number,
 * or have someone visit — rather than continuing the questionnaire.
 *
 * These requests must be answered IMMEDIATELY with the contact details.
 * Do NOT ask another project question before or after.
 */
export function detectContactIntent(rawInput: string): boolean {
  const lower = rawInput.trim().toLowerCase();
  return (
    /(what.?s your (number|phone|telephone|contact)|your (number|phone|telephone|contact) (number|details|is)|give me (a|your) (number|phone|contact)|phone number|telephone number|contact number|contact details|is there a number|have you got a number)/i.test(lower) ||
    /(can i|could i|how (can|do) i|how to|i.?d like to|i want to|i need to|i.?d prefer to|i would like to|i would prefer to).{0,30}(contact|speak|talk|call|reach|get through|get in touch|ring|phone)/i.test(lower) ||
    /(can|could|would).{0,20}(someone|somebody|a person|one of (you|your team|your guys)).{0,30}(come out|come round|visit|call me|ring me|phone me|get back to me|speak to me|talk to me)/i.test(lower) ||
    /(i need|i want|i.?d like).{0,20}(someone|somebody|a person|one of (you|your team)).{0,30}(come out|come round|visit|call|ring|phone)/i.test(lower) ||
    /(speak|talk|chat).{0,20}(to a|with a|to an|with an).{0,10}(person|human|real person|member of (staff|the team)|someone|somebody)/i.test(lower) ||
    /(get in touch|make contact|get hold of (you|someone)|how do i reach|how do i get in touch|how do i contact)/i.test(lower) ||
    /(prefer to call|rather call|just call|just phone|just ring|give you a call|give you a ring)/i.test(lower) ||
    /(whatsapp|whats app|what.?s app).{0,20}(number|you|us|message|contact|me)/i.test(lower) ||
    /(can i|could i).{0,10}(whatsapp|whats app|what.?s app)/i.test(lower) ||
    /^(call me|ring me|phone me|contact me|speak to someone|talk to someone|can i call|can i ring|can i phone|can somebody call|can someone call)/i.test(lower) ||
    /(i was wondering|wondering if).{0,30}(give me a call|call me|ring me|phone me|get in touch|speak to me)/i.test(lower) ||
    /(could|can).{0,10}(somebody|someone).{0,20}(give me a (call|ring)|call me|ring me|phone me)/i.test(lower) ||
    /(can|could).{0,10}(someone|somebody).{0,10}(ring|call|phone).{0,5}me/i.test(lower) ||
    /(i.?d like|i would like|i want).{0,20}(someone|somebody).{0,20}(to call|to ring|to phone|to get in touch|to contact)/i.test(lower) ||
    /(i need).{0,20}(someone|somebody).{0,20}(to call|to ring|to phone|to get in touch)/i.test(lower) ||
    /(can i|could i|i.?d like to|i want to).{0,20}(speak|talk|chat).{0,20}(to the team|to someone|to somebody|to a person)/i.test(lower) ||
    /(i.?d rather|i would rather|i prefer|i.?d prefer).{0,20}(speak|talk|chat|call|ring)/i.test(lower) ||
    /(chat|chat box|chat widget|this chat|the chat).{0,30}(not working|isn.?t working|doesn.?t work|doesn.?t seem|seems broken|broken|not great|not very good)/i.test(lower) ||
    /(can somebody help|can someone help|i need (to speak|to talk|to chat).{0,20}(to somebody|to someone|to a person|to the team))/i.test(lower) ||
    /(can you|could you).{0,20}(get someone|have someone|ask someone|get somebody|have somebody).{0,20}(contact me|call me|ring me|get back to me|reach out)/i.test(lower)
  );
}

// ─── META-INTENT DETECTION ────────────────────────────────────────────────────
//
// Detects when the customer is communicating ABOUT Ask It rather than answering
// a scaffolding question. These are customer-care / meta-conversation signals:
//
//   • Complaints about the microphone or voice input
//   • Complaints about Ask It itself (it's not working, it's asking the same thing)
//   • Confusion or requests for help
//   • Requests to go back, start over, or change input method
//   • Expressions of frustration about the conversation
//   • Statements that clearly cannot be answers to any scaffolding question
//
// When meta-intent is detected, the response builder must NOT treat the input
// as an answer to the current question. Instead it must respond to the
// customer's immediate concern and then return to the outstanding question.
//
// ARCHITECTURAL REQUIREMENT: this detection runs BEFORE fact extraction so
// that meta-statements are never forced into a questionnaire slot.
//
// INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026

export type MetaIntentType =
  | 'voice-complaint'      // "the microphone isn't working", "it's not listening"
  | 'system-complaint'     // "something's wrong", "it's asking me the same thing"
  | 'confusion'            // "I don't understand", "what am I supposed to do?"
  | 'repeat-request'       // "can you say that again", "what did you ask?"
  | 'correction-intent'    // "that's not what I meant", "I made a mistake"
  | 'input-method-change'  // "I want to type instead", "can I type?"
  | 'go-back'              // "can I go back?", "start again"
  | 'frustration'          // "this is ridiculous", "why is it doing that?"
  | null;

export interface MetaIntentResult {
  type: MetaIntentType;
  /** Customer-facing response that addresses their concern */
  response: string;
  /** Whether to still append the outstanding question after the response */
  appendOutstandingQuestion: boolean;
}

export function detectMetaIntent(rawInput: string): MetaIntentResult | null {
  const t = rawInput.trim().toLowerCase();

  // ── Voice / microphone complaints ─────────────────────────────────────────
  if (
    /(mic(rophone)?|listening device|voice|speaker|audio|sound).{0,30}(not working|isn.?t working|doesn.?t work|broken|wrong|problem|issue|fault|bad|poor|terrible|awful|useless|can.?t hear|not picking up|not recogni[sz]ing|not understand)/i.test(t) ||
    /(something.?s wrong|there.?s (a |something )(wrong|broken|an issue|a problem)).{0,30}(with the|with this|with your).{0,20}(mic|listening|voice|audio|sound|device|system)/i.test(t) ||
    /(something is wrong|there is (a |something )(wrong|broken|an issue|a problem)).{0,30}(with the|with this|with your).{0,20}(mic|listening|voice|audio|sound|device|system)/i.test(t) ||
    /(there.?s a problem|there is a problem).{0,30}(with the|with this|with your).{0,20}(mic|listening|voice|audio|sound|device|system)/i.test(t) ||
    /(it.?s not listening|it (isn.?t|doesn.?t|won.?t) listen|not listening to me|can.?t hear me|it.?s not hearing|it.?s not picking up|it.?s not recogni[sz]ing)/i.test(t) ||
    /^(it.?s not working|not working|doesn.?t work|isn.?t working|broken|it.?s broken|the mic|the microphone|the listening|the voice)[\s!.?]*$/i.test(t) ||
    /(i can.?t hear (you|it|anything)|can.?t hear (you|it|anything)|nothing (is|was) (said|heard|captured|recorded)|it.?s (silent|quiet|not saying anything))/i.test(t) ||
    /(the (mic|microphone|voice|listening|audio|sound|device|system) (isn.?t|doesn.?t|won.?t|can.?t|is not|does not|will not))/i.test(t)
  ) {
    return {
      type: 'voice-complaint',
      response: "I'm sorry about that — it sounds like there may be a problem with the microphone or voice input. You can type your answer instead using the text box below, and everything will work just the same. If you'd like to try the microphone again, just tap the mic button.",
      appendOutstandingQuestion: true,
    };
  }

  // ── System / Ask It complaints ────────────────────────────────────────────
  if (
    /(it.?s (asking|asked) (me )?(the same|that again|again|the same thing|the same question)|keeps asking (me )?(the same|that)|asking (me )?(again|the same|over and over|repeatedly))/i.test(t) ||
    /(you.?ve (already|just) asked (me )?(that|this|the same)|already asked (me )?(that|this)|asked (me )?(that|this) (already|before|again))/i.test(t) ||
    /(you (just|already) asked (me )?(that|this|the same))/i.test(t) ||
    /(something.?s wrong|there.?s (something |a )(wrong|broken|an issue|a problem)).{0,30}(with (you|this|it|the system|the chat|the bot|the assistant|ask it))/i.test(t) ||
    /(this (isn.?t|doesn.?t|won.?t) work|it.?s not working|this is broken|the system is broken|the chat is broken|the bot is broken)/i.test(t) ||
    /(why (is it|are you|does it|do you).{0,20}(doing that|asking that|saying that|repeating|keep asking|asking again|asking the same))/i.test(t) ||
    /(it.?s (doing|saying|asking) (something |the )(wrong|weird|strange|odd|unexpected|same))/i.test(t)
  ) {
    return {
      type: 'system-complaint',
      response: "I'm sorry if something doesn't seem right. I want to make sure I'm helping you properly — let me pick up where we left off.",
      appendOutstandingQuestion: true,
    };
  }

  // ── Confusion / help requests ─────────────────────────────────────────────
  if (
    /(i (don.?t|do not|can.?t|cannot) (understand|follow|get it|get this|know what|know how)|what (am i|do i|should i|are you|does this|is this)|how (do i|does this|does it|should i))/i.test(t) ||
    /(i.?m (confused|lost|not sure|unsure|puzzled|baffled)|i (don.?t know|don.?t understand) (what|how|why|where))/i.test(t) ||
    /^(what\??|huh\??|pardon\??|sorry\??|what do you mean\??|what does that mean\??|i don.?t understand\??|i.?m confused\??)$/i.test(t) ||
    /(what (am i supposed to|should i|do i need to) (do|say|type|answer)|what (are you asking|do you want|do you need|do you mean))/i.test(t) ||
    /(help( me)?|i need help|can you help|i.?m stuck|i.?m not sure what)/i.test(t)
  ) {
    return {
      type: 'confusion',
      response: "No problem at all — I'll keep it simple. Just tell me in your own words and I'll work out what you need.",
      appendOutstandingQuestion: true,
    };
  }

  // ── Repeat / clarification requests ──────────────────────────────────────
  if (
    /(can you (say|repeat|ask|say that|ask that|tell me|explain).{0,20}(again|once more|one more time)|say that again|repeat that|ask that again|what (did you|did you just) (ask|say|mean))/i.test(t) ||
    /(i (didn.?t|did not|couldn.?t|could not) (hear|catch|get|understand) (that|you|what you said|what you asked))/i.test(t) ||
    /^(again|repeat|what|pardon|come again)[\s!.?]*$/i.test(t) ||
    /^sorry[\s!.?]*$/i.test(t)
  ) {
    return {
      type: 'repeat-request',
      response: "Of course — happy to ask again.",
      appendOutstandingQuestion: true,
    };
  }

  // ── Correction intent ─────────────────────────────────────────────────────
  if (
    /(that.?s not what i (meant|said|wanted|intended)|i (didn.?t|did not) mean (that|to say that)|i made a mistake|i got that wrong|wrong answer|i said the wrong|i meant to say)/i.test(t) ||
    /(can i (change|correct|update|fix|redo|undo) (that|my answer|what i said)|i want to (change|correct|update|fix|redo) (that|my answer))/i.test(t)
  ) {
    return {
      type: 'correction-intent',
      response: "No problem — just tell me the correct answer and I'll update it.",
      appendOutstandingQuestion: false,
    };
  }

  // ── Input method change ───────────────────────────────────────────────────
  if (
    /(i (want|would like|prefer|need|can i).{0,10}(type|use the keyboard|use text|write|text|type instead|use typing))/i.test(t) ||
    /(can i (type|write|use the keyboard|use text|text instead)|i.?d (rather|prefer) (type|write|text|use the keyboard))/i.test(t) ||
    /(turn off (the mic|the microphone|voice|voice mode)|stop (the mic|the microphone|voice|voice mode|listening))/i.test(t)
  ) {
    return {
      type: 'input-method-change',
      response: "Of course — just type your answer in the box below whenever you're ready. The mic button is there if you want to switch back to voice at any point.",
      appendOutstandingQuestion: true,
    };
  }

  // ── Go back / start over ──────────────────────────────────────────────────
  if (
    /(can i (go back|start (again|over)|restart|begin again|start from (the beginning|scratch))|i want to (go back|start (again|over)|restart|begin again))/i.test(t) ||
    /^(start (again|over)|restart|go back|begin again|reset|start from scratch)[\s!.?]*$/i.test(t)
  ) {
    return {
      type: 'go-back',
      response: "Of course — you can use the ↻ Start Again button at the top to start fresh, or just tell me what you'd like to change and I'll update it.",
      appendOutstandingQuestion: false,
    };
  }

  // ── Frustration ───────────────────────────────────────────────────────────
  if (
    /(this is (ridiculous|stupid|useless|terrible|awful|rubbish|a joke|not helpful|not working|a waste of time)|what a (mess|joke|waste))/i.test(t) ||
    /(why (is it|are you|does it|do you).{0,20}(not working|broken|useless|terrible|awful|so bad|so slow|so confusing))/i.test(t) ||
    /(i.?m (frustrated|annoyed|fed up|angry|upset|not happy|not impressed).{0,30}(with (this|you|it|the system|the chat)))/i.test(t)
  ) {
    return {
      type: 'frustration',
      response: "I'm sorry this isn't going smoothly — that's not the experience I want you to have. Let me try to help you more simply.",
      appendOutstandingQuestion: true,
    };
  }

  return null;
}

// ─── ACKNOWLEDGEMENT ─────────────────────────────────────────────────────────

/**
 * Count how many new scope facts were added in this turn vs the previous turn.
 */
export function countNewFacts(turn: ConversationTurn, session: ConversationSession): number {
  const prevTurn = session.turns[turn.index - 1];
  if (!prevTurn) return 0;

  const prev = prevTurn.result;
  const curr = turn.result;
  let count = 0;

  if (curr.work !== 'unknown' && prev.work === 'unknown') count++;

  const ps = prev.scope;
  const cs = curr.scope;
  if (cs.buildingType !== 'unknown' && ps.buildingType === 'unknown') count++;
  if (cs.storeys !== 'unknown' && ps.storeys === 'unknown') count++;
  if (cs.elevations.length > ps.elevations.length) count++;
  if (cs.accessRoutes.length > ps.accessRoutes.length) count++;
  if (cs.features.length > ps.features.length) count++;
  if (cs.roofType !== 'unknown' && ps.roofType === 'unknown') count++;
  if (cs.occupiedStatus !== 'unknown' && ps.occupiedStatus === 'unknown') count++;

  return count;
}

/**
 * Build a natural acknowledgement of what the customer has just told us.
 */
export function buildAcknowledgement(turn: ConversationTurn, session: ConversationSession): string {
  const { result } = turn;
  const { scope, work } = result;

  if (result.recommendHumanContact) return '';

  const opener = pickAckOpener(turn.index, session);

  if (work !== 'unknown' && turn.index === 0) {
    const workLabel = WORK_LABELS[work] ?? work;
    const propCtx = buildPropertyContext(scope);
    const locationSuffix = session.locationName ? ` in ${session.locationName}` : '';
    if (propCtx !== 'the property') {
      return `${opener} — ${workLabel} on ${propCtx}${locationSuffix}.`;
    }
    return `${opener} — ${workLabel}${locationSuffix}.`;
  }

  // Turn 0, work unknown — but location may already be known.
  //
  // Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
  //   "If the customer says 'I need some scaffolding on a project I've got.
  //    I'm in Shooter's Hill.' Ask It must recognise BOTH that they are
  //    looking for scaffolding AND that the project is in Shooter's Hill.
  //    The response should acknowledge both."
  //
  // Previously this path returned '' (empty), so the location was silently
  // captured but never spoken. The customer had no confirmation that their
  // location was heard. The work-type question then fired with no preamble.
  //
  // Fix: when location is known on turn 0, build a brief acknowledgement
  // that names the location and frames the enquiry, so the customer knows
  // their information was captured before the work-type question is asked.
  if (work === 'unknown' && turn.index === 0) {
    if (session.locationName) {
      return `${opener}, I've got a scaffolding enquiry for work in ${session.locationName}.`;
    }
    return '';
  }

  if (session.lastQuestion && session.lastQuestion.answeredAtTurn === turn.index) {
    if (session.dontKnowFields.has(session.lastQuestion.field)) {
      return '';
    }
    const wordCount = turn.rawInput.trim().split(/\s+/).length;
    if (wordCount <= 4) {
      return '';
    }
  }

  if (turn.index > 0 && result.jobSummary) {
    const summary = result.jobSummary.replace(/\.\s*$/, '');
    const newFacts = countNewFacts(turn, session);
    if (newFacts >= 2) {
      return `${opener} — ${summary.charAt(0).toLowerCase()}${summary.slice(1)}.`;
    }
    if (newFacts >= 1) {
      return '';
    }
    const wordCount = turn.rawInput.trim().split(/\s+/).length;
    if (wordCount <= 6) {
      return '';
    }
    return `${opener}.`;
  }

  if (turn.index > 0) {
    const wordCount = turn.rawInput.trim().split(/\s+/).length;
    if (wordCount <= 4) return '';
    return `${opener}.`;
  }

  return '';
}

// ─── QUOTATION GATES ─────────────────────────────────────────────────────────

/**
 * Determine whether the conversation has collected the minimum facts needed
 * to proceed to a quotation decision.
 */
export function hasMinimumForQuotation(session: ConversationSession): boolean {
  if (session.work === 'unknown') return false;
  if (session.work === 'emergency-storm') return false;
  if (!session.hasLocation && !session.knownAddress) return false;

  const scope = session.scope;
  const hasStructural = (
    scope.storeys !== 'unknown' ||
    scope.buildingType !== 'unknown'
  );
  if (!hasStructural) return false;

  // ── Elevations gate ───────────────────────────────────────────────────────
  //
  // ROOT CAUSE OF PREMATURE PRICING INVITATION:
  //
  // Without this check, hasMinimumForQuotation() returned true as soon as
  // work + location + storeys were known — even before the customer had said
  // which side of the property needs scaffolding. This caused the pricing
  // invitation to fire at turn 3 ("pitched tiled roof") before elevations
  // and access-routes were answered.
  //
  // The fallback path in buildAdviserResponse (line ~915) uses
  // hasMinimumForQuotation() as its gate for issuing the pricing invitation.
  // When it fired too early, every subsequent turn also triggered the
  // re-ask path ("Would you like me to put this forward?"), creating a loop
  // that repeated the pricing invitation on turns 4, 5, 6, and 7 — even
  // while the customer was still answering scoping questions.
  //
  // FIX: require at least one elevation to be known before the minimum is
  // considered met. This aligns hasMinimumForQuotation() with the
  // coreFactsKnown gate in buildContextualNextQuestion(), which already
  // required scope.elevations.length > 0.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (scope.elevations.length === 0) return false;

  return true;
}

/**
 * Gate for the quotation DECISION PANEL and the toolbar quotation button.
 *
 * Stricter than hasMinimumForQuotation() — requires the Brain to have sent
 * a pricing invitation (lastAdviserMessageWasPricingInvitation = true).
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */
export function hasMinimumForDecisionPanel(session: ConversationSession): boolean {
  if (!hasMinimumForQuotation(session)) return false;
  if (!session.lastAdviserMessageWasPricingInvitation) return false;
  return true;
}

// ─── CONTEXTUAL NEXT QUESTION ─────────────────────────────────────────────────

/**
 * Generate a contextual next question from the Brain's missingFields list.
 *
 * Called when the Brain has absorbed facts but produced no nextQuestion.
 * Rather than falling back to the generic "could you tell me more?" we ask
 * the single most useful missing thing in natural language.
 */
export function buildContextualNextQuestion(turn: ConversationTurn, session: ConversationSession): string | null {
  const { result } = turn;
  const { work } = result;
  // Use the session's accumulated scope for stage-gate checks — the turn's
  // scope only reflects what was said in this single message, not the full
  // conversation history.
  const scope = session.scope;

  if (work === 'unknown') return null;

  // ── Do NOT short-circuit on high confidence when required fields are missing ──
  //
  // The original `if (result.confidence === 'high') return null` was too
  // aggressive: it prevented re-asking fields that were in missingFields but
  // whose answers the Brain had not yet received. For example, 'access-routes'
  // was asked at turn 2 and added to askedFields. The customer then said
  // "Roofing" (turn 3) — not an access answer. The Brain still had high
  // confidence (work + storeys + building-type known) but access-routes was
  // still in missingFields. The early return caused buildContextualNextQuestion
  // to return null, so buildAdviserResponse fell through to the holdingLine
  // instead of re-asking access-routes.
  //
  // FIX: only short-circuit on high confidence when missingFields is empty
  // (all required fields are actually answered). When missingFields is
  // non-empty, continue into the missingFields loop so the outstanding
  // question is re-asked.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const unansweredMissing = result.missingFields.filter(
    (f: string) => !session.dontKnowFields.has(f)
  );
  if (result.confidence === 'high' && unansweredMissing.length === 0) return null;

  /**
   * Record the question in session.lastQuestion so that the NEXT turn's
   * applyQuestionContext can correctly interpret the customer's answer.
   *
   * This is critical: questions generated here (via the contextual stage logic)
   * are NOT tracked by recordQuestionAsked() in addTurn(), which only fires for
   * result.nextQuestion. Without this, bare answers like "three" or "2" are
   * interpreted against the PREVIOUS lastQuestion (wrong seekingType) and the
   * storeys/elevations fact is never committed.
   */
  function askQ(
    field: string,
    question: string,
    seekingType: QuestionState['seekingType'],
    subject: string | null = null,
  ): string {
    session.lastQuestion = {
      field,
      questionText: question,
      askedAtTurn: session.turns.length,
      seekingType,
      subject,
      answeredAtTurn: null,
    };
    return question;
  }

  for (const field of result.missingFields) {
    if (session.dontKnowFields.has(field)) continue;
    if (session.askedFields.has(field)) continue;

    switch (field) {
      case 'storeys':
        return askQ('storeys', 'How many storeys is the property?', 'storeys');
      case 'building-type':
        return askQ('building-type', 'Is it a house — detached, semi-detached, or terraced?', 'building-type');
      case 'elevations':
        return askQ('elevations', 'Which side of the property needs the scaffolding — front, rear, or both?', 'elevation');
      case 'access-routes': {
        const q = scope.features.includes('conservatory')
          ? 'Is there side access to the rear, or would the scaffold need to come through the property?'
          : 'Is there side access to the property, or any access restrictions we should know about?';
        return askQ('access-routes', q, 'access');
      }
      case 'location':
        if (session.hasLocation || session.knownAddress || result.location) return null;
        return askQ('location', 'Whereabouts in Kent are you based?', 'general');
      case 'roof-type':
        return askQ('roof-type', 'Is it a pitched roof — tiled or slated — or a flat roof?', 'roof-type');
      case 'occupied-status':
        return askQ('occupied-status', 'Will the property be occupied while the work is carried out?', 'yes-no', 'commercial-access');
      case 'timescale':
        return askQ('timescale', 'Do you have a rough timescale in mind for when you need the scaffolding?', 'timescale');
      default:
        continue;
    }
  }

  // ── Linear Stage Transitions (stages 8–10) ──────────────────────────────────
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026

  // ── Re-ask fields that were asked but not answered ────────────────────────
  //
  // The missingFields loop above skips fields that are in askedFields — even
  // if the customer never actually answered them. For example, 'access-routes'
  // was asked at turn 2 and added to askedFields. The customer then said
  // "Roofing" (turn 3) — not an access answer. askedFields.has('access-routes')
  // was true, so the loop skipped it. Without this guard, the function would
  // return null and buildAdviserResponse would fall through to the holdingLine
  // or a generic fallback instead of re-asking access-routes.
  //
  // This guard runs BEFORE coreFactsKnown so that it fires even when
  // elevations are not yet known (coreFactsKnown requires elevations.length > 0).
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const askedButUnansweredEarly = result.missingFields.filter(
    f => !session.dontKnowFields.has(f)
  );
  if (askedButUnansweredEarly.length > 0) {
    for (const field of askedButUnansweredEarly) {
      switch (field) {
        case 'storeys':
          return askQ('storeys', 'How many storeys is the property?', 'storeys');
        case 'building-type':
          return askQ('building-type', 'Is it a house — detached, semi-detached, or terraced?', 'building-type');
        case 'elevations':
          return askQ('elevations', 'Which side of the property needs the scaffolding — front, rear, or both?', 'elevation');
        case 'access-routes': {
          const q = scope.features.includes('conservatory')
            ? 'Is there side access to the rear, or would the scaffold need to come through the property?'
            : 'Is there side access to the property, or any access restrictions we should know about?';
          return askQ('access-routes', q, 'access');
        }
        case 'roof-type':
          return askQ('roof-type', 'Is it a pitched roof — tiled or slated — or a flat roof?', 'roof-type');
        case 'occupied-status':
          return askQ('occupied-status', 'Will the property be occupied while the work is carried out?', 'yes-no', 'commercial-access');
        case 'timescale':
          return askQ('timescale', 'Do you have a rough timescale in mind for when you need the scaffolding?', 'timescale');
        default:
          continue;
      }
    }
  }

  const coreFactsKnown = (
    work !== 'unknown' &&
    (session.knownAddress || session.hasLocation) &&
    scope.storeys !== 'unknown' &&
    scope.buildingType !== 'unknown' &&
    scope.elevations.length > 0
  );

  if (!coreFactsKnown) return null;

  // ── All required fields must be answered, not just asked ─────────────────
  //
  // ROOT CAUSE OF PREMATURE PRICING INVITATION:
  //
  // The missingFields loop above skips fields that are in askedFields — even
  // if the customer never actually answered them. For example, 'access-routes'
  // was asked at turn 2 and added to askedFields. The customer then said
  // "pitched tiled roof" (turn 3) and "front elevation" (turn 4) — neither
  // answered the access question. But askedFields.has('access-routes') was
  // true, so the loop skipped it. coreFactsKnown was true (elevations just
  // set), so the pricing invitation fired at turn 4 while access-routes was
  // still in result.missingFields.
  //
  // FIX: before issuing any stage-transition question or the pricing
  // invitation, verify that result.missingFields is empty (all required
  // fields are actually answered, not just asked). Fields in dontKnowFields
  // are excluded — the customer has explicitly said they don't know, which
  // is a valid answer.
  //
  // This ensures the pricing invitation only fires when the customer has
  // actually provided all the information Ask It needs.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const unansweredRequired = result.missingFields.filter(
    f => !session.dontKnowFields.has(f) && !session.askedFields.has(f)
  );
  // Also check fields that were asked but not answered (in askedFields but
  // still in missingFields — meaning the customer's answer didn't resolve them).
  const askedButUnanswered = result.missingFields.filter(
    f => !session.dontKnowFields.has(f)
  );
  if (askedButUnanswered.length > 0) {
    // There are still required fields that haven't been answered.
    // Don't issue stage-transition questions or the pricing invitation yet.
    // The missingFields loop above already tried to ask about them — if it
    // skipped them (because they're in askedFields), we need to re-ask.
    // Find the first unanswered field and ask it again.
    for (const field of askedButUnanswered) {
      switch (field) {
        case 'storeys':
          return askQ('storeys', 'How many storeys is the property?', 'storeys');
        case 'building-type':
          return askQ('building-type', 'Is it a house — detached, semi-detached, or terraced?', 'building-type');
        case 'elevations':
          return askQ('elevations', 'Which side of the property needs the scaffolding — front, rear, or both?', 'elevation');
        case 'access-routes': {
          const q = scope.features.includes('conservatory')
            ? 'Is there side access to the rear, or would the scaffold need to come through the property?'
            : 'Is there side access to the property, or any access restrictions we should know about?';
          return askQ('access-routes', q, 'access');
        }
        case 'roof-type':
          return askQ('roof-type', 'Is it a pitched roof — tiled or slated — or a flat roof?', 'roof-type');
        case 'occupied-status':
          return askQ('occupied-status', 'Will the property be occupied while the work is carried out?', 'yes-no', 'commercial-access');
        case 'timescale':
          return askQ('timescale', 'Do you have a rough timescale in mind for when you need the scaffolding?', 'timescale');
        default:
          continue;
      }
    }
    return null;
  }
  void unansweredRequired; // suppress unused-variable warning

  if (!session.askedFields.has('dimensions-question')) {
    session.askedFields.add('dimensions-question');
    return askQ('dimensions-question', 'Have you got any dimensions you\'d like to give me for the elevations — width and height? If not, no problem, we can work from what we\'ve got.', 'general');
  }

  if (!session.askedFields.has('specific-info')) {
    session.askedFields.add('specific-info');
    return askQ('specific-info', 'Is there anything specific I need to know about the job — access restrictions, party wall issues, or anything else that might affect the scaffolding?', 'general');
  }

  if (!session.askedFields.has('pricing-invitation')) {
    // ── Final guard: all required fields must be answered ─────────────────
    // result.missingFields is the Brain's authoritative list of fields it
    // still needs. If any are unanswered (not in dontKnowFields), do not
    // issue the pricing invitation — the customer still has questions to answer.
    //
    // This prevents the pricing invitation from firing when the Brain has
    // high confidence but result.missingFields is non-empty (e.g. access-routes
    // was asked but the customer answered a different question instead).
    //
    // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
    const stillMissingForInvitation = result.missingFields.filter(
      (f: string) => !session.dontKnowFields.has(f)
    );
    if (stillMissingForInvitation.length > 0) return null;

    session.askedFields.add('pricing-invitation');
    const isCommercialInvitation = work === 'commercial-construction' || work === 'industrial';
    const invitationText = isCommercialInvitation
      ? "Thanks — I've got a good picture of the project. Would you like to submit an enquiry for a quote, or would you prefer to speak with the team directly? You can call or WhatsApp us on 07956 491594."
      : "Perfect — I've got enough to understand the job. Would you like someone from our team to contact you about a quotation?";
    return askQ('pricing-invitation', invitationText, 'yes-no', 'pricing');
  }

  return null;
}

// ─── SCAFFOLDING KNOWLEDGE LAYER ─────────────────────────────────────────────

/**
 * Produce a brief, accurate answer to a customer's scaffolding question.
 *
 * This is a knowledge layer — it answers common scaffolding questions in plain
 * English without inventing facts about the customer's specific project.
 */
export function answerScaffoldingQuestion(question: string, result: BrainResult, session: ConversationSession): string | null {
  const q = question.toLowerCase();

  const transparencyAnswer = answerTransparencyQuestion(question, result, session);
  if (transparencyAnswer) return transparencyAnswer;

  const paymentAnswer = answerPaymentProgressQuestion(question, session);
  if (paymentAnswer) return paymentAnswer;

  if (
    /\b(what|which|on what)\b.{0,30}\b(address|postcode|location|details|info|information|got|have)\b/i.test(q) ||
    /\b(address|postcode|location|details|info|information)\b.{0,20}\b(have you|do you have|you got|you have|are you using)\b/i.test(q) ||
    /\bwhat (have you|do you have|have you got|info|details|address|postcode)\b/i.test(q) ||
    /\bwhat.{0,15}\b(you got|you have|you.re using|you are using)\b/i.test(q)
  ) {
    if (session.knownAddress) {
      return `I've currently got the address as ${session.knownAddress}. If that's not right, just give me the correct address and I'll update it.`;
    } else {
      return `I don't have an address on record yet. Could you give me the full address and postcode?`;
    }
  }

  if (/space.*(between|from).*(scaffold|wall)|how.*(far|wide).*(scaffold|wall)/.test(q) ||
      /scaffold.*(gap|clearance|distance|space)/.test(q)) {
    return 'Typically we leave around 200–300mm between the scaffold and the wall — enough for the tradespeople to work comfortably.';
  }

  if (/how long.*(erect|put up|set up|build|take to erect|take to put up)/.test(q) ||
      /how long.*(dismantle|take down|remove|come down)/.test(q) ||
      /how long.*(does it take|will it take|would it take).*(put|erect|build|set up|scaffold)/.test(q) ||
      /how long.*(put|erect|build|set up).*(scaffold|it)/.test(q)) {
    return 'Erection time depends on the size of the job — a standard domestic scaffold typically takes half a day to a full day. Dismantling is usually quicker.';
  }

  if (/pavement.*(licence|license|permit)|highway.*(licence|license|permit)|licence.*(pavement|highway)/.test(q)) {
    return 'If the scaffold needs to extend over a public pavement or highway, a licence from the local council is required. We handle that as part of the job.';
  }

  if (/neighbour|party wall|next door|adjacent/.test(q)) {
    return 'Where the scaffold is close to a neighbouring property, we\'ll discuss any party wall or shared access considerations with you before we start.';
  }

  if (/boards.*(roof|on top)|roof.*(boards|decking)|scaffold boards/.test(q)) {
    return 'Whether boards are needed on the roof depends on the type of work. For roof replacements we typically board out the scaffold platform; for chimney or repair work it\'s usually not needed.';
  }

  if (/is it safe|is it secure|is it stable|how safe|how secure/.test(q)) {
    return 'All our scaffolding is erected to TG20 standards and inspected before handover. It\'s designed to be safe for both the tradespeople and the public.';
  }

  if (/can (i|we|they) (use|walk on|access|go on|stand on)/.test(q)) {
    return 'The scaffold is primarily for the tradespeople working on the job. If you need access for any reason, please check with the team first.';
  }

  if (/how long.*(up|stay|remain|be there|hire|rental)|hire period|rental period/.test(q)) {
    return 'The hire period is agreed when we price the job. For most domestic projects it\'s typically 2–6 weeks, but it depends on the work being done.';
  }

  if (/planning permission|planning consent|council permission/.test(q)) {
    return 'Scaffolding itself doesn\'t normally require planning permission, but the work being done might. That\'s a question for your contractor or the local planning authority.';
  }

  if (/what type|what kind|what sort/.test(q) && /scaffold/.test(q)) {
    const work = result.work;
    if (work === 'chimney') return 'For chimney work we typically use a hanging scaffold or a birdcage scaffold depending on the height and access.';
    if (work === 'rendering' || work === 'painting-decorating' || work === 'repointing') return 'For elevation work like this we\'d normally use a standard independent tied scaffold along the relevant side of the property.';
    if (work === 'roof-replacement' || work === 'reroofing') return 'For a full roof replacement we\'d typically erect a scaffold around the perimeter of the roof with a working platform at eaves level.';
    return 'The type of scaffold depends on the specific job. Once we have the details, the team will specify the right configuration.';
  }

  return null;
}

// ─── LANGUAGE WRAPPER ────────────────────────────────────────────────────────

/**
 * Wrap an English adviser response with language-appropriate content
 * when the customer's preferred language is non-English.
 */
export function wrapWithLanguage(
  englishResponse: string,
  preferredLanguage: LanguageCode,
  fallbackAlreadyShown: boolean,
  turnIndex: number,
): string {
  if (preferredLanguage === 'en' || preferredLanguage === 'unknown') {
    return englishResponse;
  }

  if (!fallbackAlreadyShown) {
    const fallback = buildGracefulFallback(preferredLanguage, PHONE, turnIndex);
    if (fallback) return fallback;
    return `I'm sorry, I'm having trouble understanding that language here. If you can send it in English, I'll be happy to help. You can also call or WhatsApp us on ${PHONE}.`;
  }

  return englishResponse;
}

// ─── MAIN RESPONSE BUILDER ───────────────────────────────────────────────────

/**
 * Build the adviser's response text from a brain result and resolver result.
 *
 * SPEC RULE: "Every turn should follow this general pattern:
 *   UNDERSTAND → UPDATE CONTEXT → CONNECT FACTS → REASON
 *   → ACKNOWLEDGE NATURALLY → ASK ONLY WHAT MATTERS NEXT → PROGRESS"
 *
 * The response is built in layers:
 *   1. Human-contact recommendation (brain) — highest priority
 *   2. "I don't know" explanation — when customer can't answer the last question
 *   3. Acknowledgement — brief and human, not a technical summary
 *   4. Advisory notes — natural observations, not a list of warnings
 *   5. Next scoping question (brain) — single most useful question
 *   6. Resolver clarification question (fallback)
 *   7. Location prompt
 *   8. High-confidence close
 *   9. Contextual next question from missingFields (prevents generic fallback)
 *  10. Unknown-work fallback
 *
 * INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
 */
export function buildAdviserResponse(turn: ConversationTurn, resolved: AdviserResult, session: ConversationSession): string {
  const { result } = turn;

  // ── MEASUREMENT HANDOFF ──────────────────────────────────────────────────────
  if (session.pendingMeasurementHandoff) {
    session.pendingMeasurementHandoff = false;
    session.askedFields.add('dimensions-question');
    if (!session.askedFields.has('specific-info')) {
      session.askedFields.add('specific-info');
      return "Thanks, I've got those measurements. Is there anything specific I need to know about the job — access restrictions, party wall issues, or anything else that might affect the scaffolding?";
    }
    if (!session.askedFields.has('pricing-invitation')) {
      session.askedFields.add('pricing-invitation');
      return "Thanks, I've got those measurements. Perfect — I've got enough to understand the job. Would you like someone from our team to contact you about a quotation?";
    }
    return "Thanks, I've got those measurements.";
  }

  // 0. RISK INTELLIGENCE
  const riskLevel = session.riskState?.level ?? 'routine';

  if (riskLevel === 'imminent-danger') {
    return (
      "If there's an immediate risk of someone being hurt, please keep everyone clear of the area " +
      "and contact the emergency services now. " +
      "We can deal with the scaffolding side once it's safe — please call us on " + PHONE + " or send a WhatsApp message."
    );
  }

  if (riskLevel === 'emergency') {
    return (
      "Okay, I understand — this sounds like it needs urgent attention. " +
      "Please call us directly on " + PHONE + " or send a WhatsApp message and we'll deal with it as a priority. " +
      "If there's any immediate risk to people, please keep the area clear."
    );
  }

  // 0b. Information provision intent — fires BEFORE all other logic.
  //
  // Spec (Stewart Smith, Ask It™ — 5 October 2026):
  //   "I'd like to give some measurements" → guide to ruler, NOT address collection.
  //   "I've got some photos" → guide to paperclip, NOT address collection.
  //   Do NOT respond by trying to close the enquiry.
  //   Do NOT push "Would you like me to put this forward for a price?"
  //
  // This fires before recommendHumanContact, the pricing gate, and meta-intent
  // so that measurement/file intent is never swallowed by the Brain's question logic.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (session.informationProvisionIntent === 'measurement') {
    return "Absolutely — just type the measurements in your next message (e.g. \"front elevation is 8m wide, 6m high\") and I'll note them down.";
  }
  if (session.informationProvisionIntent === 'file') {
    return "Absolutely — tap the paperclip below to attach the photo or file and I'll add it to the enquiry.";
  }

  // 0c. ADDRESS HARD GATES — fire before recommendHumanContact.
  //
  // The address stage is a hard stop. While the address is unresolved or
  // awaiting confirmation, no other logic may run — not human-contact routing,
  // not scoping questions, not meta-intent. The customer's "no" or "yes" must
  // be interpreted as an address confirmation answer, not as a project signal.
  //
  // Gate A — Address confirmation pending: echo the captured address and ask
  //   the customer to confirm. ONLY Yes/No chips are shown.
  //
  // Gate B — Address correction path: the customer said "No" to the address.
  //   The wrong address has been moved to rejectedHistory and knownAddress is
  //   now null. Ask for the corrected address — do NOT advance to scoping.
  //
  // Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
  //   "If the customer selects or says 'No', Ask It must NOT simply continue
  //    to the next question. It should respond naturally, for example:
  //    'No problem. What is the correct property address?'"
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (session.addressNeedsConfirmation && session.knownAddress) {
    const ackParts: string[] = [];
    const ack = buildAcknowledgement(turn, session);
    if (ack) ackParts.push(ack);
    ackParts.push(`I've got ${session.knownAddress} — is that correct? If not, just type the right address and I'll update it.`);
    return ackParts.join(' ');
  }

  if (
    !session.knownAddress &&
    !session.addressConfirmed &&
    session.addressRejectedHistory.length > 0
  ) {
    return "No problem — what's the correct property address?";
  }

  // 1. Human contact — highest priority, but shown only ONCE per session.
  //
  // On the first turn where recommendHumanContact is true, return the full
  // message and mark humanContactOffered = true on the session.
  // On all subsequent turns (humanContactOffered already true), fall through
  // to the normal flow so the adviser continues the conversation; a short
  // reminder is appended at the end of the normal response instead.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (result.recommendHumanContact && !session.humanContactOffered) {
    session.humanContactOffered = true;
    const reason = result.humanContactReason
      ? ` ${result.humanContactReason}`
      : '';
    return (
      `This sounds like a project that needs a direct conversation with our team.${reason} ` +
      `Please call us on ${PHONE} or send a WhatsApp message — we'll be happy to help.`
    );
  }

  const parts: string[] = [];

  // 1b. Contact intent
  if (detectContactIntent(turn.rawInput)) {
    return `Call or WhatsApp us on ${PHONE} — the team will be happy to discuss your project and arrange a visit.`;
  }

  // 1c-gate. Customer has already accepted the pricing invitation.
  //
  // INVARIANT 6: once a fact is confidently committed, the system must not ask
  // for that fact again. Once the customer has said "yes please" to a quotation,
  // the conversation is in the post-acceptance phase. Any subsequent customer
  // turn (including "yes I would", "no I'm going to find another company", or
  // any other input) must NOT re-enter the scoping questionnaire or re-issue
  // the pricing invitation.
  //
  // This gate fires BEFORE meta-intent detection so that even meta-statements
  // ("I don't understand") after acceptance are handled gracefully.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (session.customerHasRequestedPrice && !result.readyForEnquiry) {
    // This gate only applies AFTER the customer has been through the conversation
    // and accepted a pricing invitation. On the very first turn (no prior turns),
    // a bare "can I get a quote?" should be treated as an opening request and
    // flow through to address/project collection — not jump straight to the form.
    //
    // Guard: require at least one prior adviser turn before treating this as
    // a post-acceptance state. A first-turn price request means the customer
    // wants a quote but hasn't given us any project details yet — we must
    // collect those first.
    const priorAdviserTurns = session.turns.filter(t => t.adviserText && t.adviserText.length > 0).length;
    if (priorAdviserTurns > 0) {
      // Customer has already accepted — they may be saying something after the
      // enquiry form appeared. Respond graciously and do not re-ask anything.
      const rawLower = turn.rawInput.toLowerCase().trim();

      // Detect explicit rejection / change of mind after acceptance
      if (
        /\b(no|nope|actually|changed my mind|never mind|forget it|don.?t bother|not anymore|not now|cancel|won.?t|going to (find|use|try) (another|a different|someone else))\b/i.test(rawLower) ||
        /\b(find another|use another|try another|going elsewhere|look elsewhere|use someone else|find someone else)\b/i.test(rawLower)
      ) {
        return "No problem at all — if you change your mind or have any other questions, just ask. We're here whenever you need us.";
      }

      // Any other input after acceptance — acknowledge and point to the form
      return "The enquiry form is ready for you below — just fill in your details and we'll get back to you with a price.";
    }
  }

  // 1d. Meta-intent — customer is communicating ABOUT Ask It, not answering a question
  //
  // This check runs BEFORE any question-answer extraction so that complaints,
  // confusion, and meta-statements are never forced into a questionnaire slot.
  //
  // Examples: "something's wrong with the listening device", "I don't understand",
  // "it's asking me the same thing", "can I go back?", "I want to type instead"
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const metaIntent = detectMetaIntent(turn.rawInput);
  if (metaIntent) {
    if (metaIntent.appendOutstandingQuestion && session.lastQuestion) {
      // Respond to the customer's concern, then re-ask the outstanding question
      // naturally — do NOT repeat it mechanically as if they had answered it.
      const outstandingQ = session.lastQuestion.questionText;
      return `${metaIntent.response} ${outstandingQ}`;
    }
    return metaIntent.response;
  }

  // 1c. Address confirmation and correction — now handled above (0c) before
  //     recommendHumanContact. These stubs remain as documentation anchors.
  //     The actual gates fire at 0c and are not repeated here.

  // 2. "I don't know" explanation
  const lastQ = session.lastQuestion;
  if (lastQ && session.dontKnowFields.has(lastQ.field)) {
    const wasJustRecorded = lastQ.answeredAtTurn === turn.index;
    if (wasJustRecorded) {
      const explanation = getDontKnowExplanation(lastQ.field);
      parts.push(explanation);
    }
  }

  // 2b. Customer question
  if (session.pendingCustomerQuestion) {
    const answer = answerScaffoldingQuestion(session.pendingCustomerQuestion, result, session);
    if (answer) {
      parts.push(answer);
      return parts.join(' ');
    }
  }

  // 2c. Information provision intent (address / general)
  //
  // Measurement and file intents are handled earlier (before the pricing gate).
  // Address and general intents are handled here.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (session.informationProvisionIntent) {
    if (session.informationProvisionIntent === 'address') {
      return 'Of course — go ahead with the address.';
    }
    return 'Of course — go ahead.';
  }

  // 3. Acknowledgement
  const intentUnderstood = !!session.pendingCustomerQuestion || !!session.informationProvisionIntent;

  // Pre-compute scaffolding-need signal — used by both 3a (greeting) and 3b (address).
  // Any mention of "scaffolding" or "scaffold" implies a project need, even when
  // work type and location are both unknown (e.g. "I want scaffolding").
  const rawLowerForAddr = turn.rawInput.toLowerCase();
  const scaffoldingMentioned = /\bscaffolding\b|\bscaffold\b/.test(rawLowerForAddr);
  const scaffoldingNeedImplied = result.work !== 'unknown' || session.hasLocation || scaffoldingMentioned;

  // 3a. Greeting-only detection — fires before work-type question.
  //
  // When the customer sends a bare greeting ("Hello", "Hi", "Good morning" etc.)
  // with no scaffolding context, respond warmly and ask what they need.
  // This prevents the bot from jumping straight to "What type of work are you
  // having done?" which feels abrupt and robotic for a first message.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  const isGreetingOnly = (
    session.turns.filter(t => t.adviserText && t.adviserText.length > 0).length === 0 &&
    !scaffoldingNeedImplied &&
    /^(hi|hello|hey|good\s+(morning|afternoon|evening)|howdy|hiya|yo|greetings)[!.,\s]*$/i.test(turn.rawInput.trim())
  );
  if (isGreetingOnly) {
    return "Hi there! How can I help? Tell me about the scaffolding you need and I'll get the details together for you.";
  }

  const ack = (riskLevel === 'potential-risk' && parts.length === 0 && !intentUnderstood)
    ? "Okay, thanks — just a couple of quick things so I can understand the situation properly."
    : buildAcknowledgement(turn, session);
  if (ack && parts.length === 0) parts.push(ack);

  // 3d. Transparency note
  //
  // When a transparency note fires, it becomes the COMPLETE response for this
  // turn. Ask It must ask ONE question at a time — bundling a note + a question
  // in the same response is a multi-question response. The next question will
  // come on the following turn when the customer's next message is processed.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (!session.pendingCustomerQuestion) {
    const transparencyNote = buildTransparencyNote(result, session, turn.rawInput);
    if (transparencyNote) {
      if (ack && parts.length === 0) {
        // Include the acknowledgement so the customer knows their input was heard,
        // then the transparency note explains the implication.
        parts.push(ack);
      }
      parts.push(transparencyNote);
      return parts.join(' ');
    }
  }

  // 3b. Address request
  //
  // Ask for the property address when:
  //   a) Work type is known, OR
  //   b) Location is known — the customer has told us where the project is, OR
  //   c) The customer has mentioned scaffolding at all (bare "I need scaffolding",
  //      "I want scaffolding", "can I get scaffolding") — this is a scaffolding
  //      enquiry service; any mention of scaffolding implies a project need and
  //      the address is always the most useful next piece of information.
  //
  // Address ALWAYS comes before work type. The work-type question (result.nextQuestion)
  // is suppressed below when the address has not yet been collected.
  //
  // Spec (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
  //   "I want scaffolding" / "I need scaffolding"
  //   → Ask It should ask for the property address next, not work type.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (!session.knownAddress && !session.askedFields.has('address-request') &&
      scaffoldingNeedImplied) {
    session.askedFields.add('address-request');
    parts.push(
      "What's the property address? " +
      "If you have the postcode, that helps — but just the street and town is fine too."
    );
    return parts.join(' ');
  }

  // 3c. Photo request
  if (shouldRequestPhotos(session) && !session.photoRequestMade) {
    session.photoRequestMade = true;
  }

  // 4. Advisory notes
  if (result.advisoryNotes.length > 0) {
    parts.push(...result.advisoryNotes);
  }

  // 5. Brain's next scoping question
  // The resolver sees only the current turn's text — once work is committed to
  // the session, its clarification questions are stale and must be suppressed so
  // we fall through to the contextual scoping logic instead.
  const sessionWorkKnown = session.work !== 'unknown';
  if (result.nextQuestion) {
    parts.push(result.nextQuestion.question);
  } else if (!sessionWorkKnown && resolved.status === 'needs-clarification' && resolved.clarification) {
    const isGenericScaffoldQuestion = resolved.clarification.intentId === '__location-only__';
    const workAlreadyKnown = result.work !== 'unknown';
    if (!isGenericScaffoldQuestion || !workAlreadyKnown) {
      parts.push(resolved.clarification.question);
    }
  } else if (result.confidence === 'high' || result.work !== 'unknown') {
    const projectLocationKnown = session.hasLocation || !!session.knownAddress;
    if (resolved.status === 'needs-location' && resolved.locationPrompt && !projectLocationKnown) {
      parts.push(resolved.locationPrompt);
    }

    if (result.readyForEnquiry) {
      const propCtx = buildPropertyContext(result.scope);
      const workLabel = WORK_LABELS[result.work] ?? result.work;
      const closingLine = propCtx !== 'the property'
        ? `I've got a good understanding of the ${workLabel} job on ${propCtx}. If you'd like us to price this for you, just enter your details below and we'll get back to you.`
        : `I've got a good understanding of your project. If you'd like us to price this for you, just enter your details below and we'll get back to you.`;
      parts.push(closingLine);
    }

    if (!result.readyForEnquiry && result.nextQuestion === null && !result.recommendHumanContact) {
      const contextualQ = buildContextualNextQuestion(turn, session);
      if (contextualQ) {
        parts.push(contextualQ);
      } else {
        if (parts.length <= 1 && !hasMinimumForQuotation(session)) {
          // ── Holding line guard ────────────────────────────────────────────
          //
          // The holdingLine is a soft prompt shown when the Brain has absorbed
          // the work type but hasn't yet reached the minimum for a formal
          // pricing invitation. It must only fire:
          //   1. Once — guarded by 'holding-line' in askedFields.
          //   2. When there are no unanswered required fields — if missingFields
          //      is non-empty, the Brain still has outstanding questions and
          //      buildContextualNextQuestion should have re-asked them. If it
          //      returned null (e.g. because the field is in askedFields but
          //      unanswered), we must not show the holdingLine — we must
          //      re-ask the outstanding question via the fallback at line 1077.
          //
          // ROOT CAUSE OF DUPLICATION: without guard 2, the holdingLine fired
          // on every turn where the Brain had high confidence but access-routes
          // was still in missingFields. The customer saw the same holdingLine
          // text repeated for every subsequent turn until they provided the
          // missing information.
          //
          // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
          const stillMissingForHolding = result.missingFields.filter(
            (f: string) => !session.dontKnowFields.has(f)
          );
          if (stillMissingForHolding.length === 0 && !session.askedFields.has('holding-line')) {
            session.askedFields.add('holding-line');
            const propCtx = buildPropertyContext(result.scope);
            const workLabel = WORK_LABELS[result.work] ?? result.work;
            const holdingLine = propCtx !== 'the property'
              ? `I've got a good picture of the ${workLabel} job on ${propCtx}. Is there anything else you'd like to add, or would you like someone from our team to contact you about a quotation?`
              : `I've got a good picture of the job. Is there anything else you'd like to add, or would you like someone from our team to contact you about a quotation?`;
            parts.push(holdingLine);
          }
        } else if (parts.length <= 1 && hasMinimumForQuotation(session) && !session.askedFields.has('pricing-invitation')) {
          // All scoping questions answered — issue the pricing invitation.
          // GUARD: only issue once. askedFields.has('pricing-invitation') is set
          // by buildContextualNextQuestion when it issues the invitation via askQ.
          // This fallback path must respect the same gate so the invitation is
          // never issued twice (which was the root cause of the quotation loop).
          //
          // ADDITIONAL GUARD: result.missingFields must be empty.
          // hasMinimumForQuotation() is a loose check (work + location + storeys
          // + elevations). result.missingFields is the Brain's authoritative list
          // of fields it still needs. If missingFields is non-empty, the Brain
          // still has unanswered questions — do not issue the pricing invitation.
          // Fields in dontKnowFields are excluded (customer said they don't know).
          //
          // ROOT CAUSE: without this check, the pricing invitation fired at turn 4
          // when access-routes was still in missingFields. The Brain had high
          // confidence (result.confidence='high') so buildContextualNextQuestion
          // returned null immediately. This fallback then fired the pricing
          // invitation even though access-routes was unanswered.
          //
          // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
          const stillMissing = result.missingFields.filter(
            (f: string) => !session.dontKnowFields.has(f)
          );
          if (stillMissing.length === 0) {
            session.askedFields.add('pricing-invitation');
            const propCtx = buildPropertyContext(result.scope);
            const workLabel = WORK_LABELS[result.work] ?? result.work;
            const isCommercialWork = result.work === 'commercial-construction' || result.work === 'industrial';
            const invitationLine = isCommercialWork
              ? `Thanks — I've got a good picture of the project. Would you like to submit an enquiry for a quote, or would you prefer to speak with the team directly? You can call or WhatsApp us on ${PHONE}.`
              : propCtx !== 'the property'
                ? `Perfect — I've got a good picture of the ${workLabel} job on ${propCtx}. Would you like someone from our team to contact you about a quotation?`
                : `Perfect — I've got enough to understand the job. Would you like someone from our team to contact you about a quotation?`;
            parts.push(invitationLine);
          }
        }
      }
    }
  } else if (result.work === 'unknown') {
    if (resolved.status === 'needs-clarification' && resolved.clarification) {
      const isGenericFallback = (
        resolved.clarification.intentId === '__context-only__' ||
        resolved.clarification.intentId === '__location-only__'
      );
      if (!isGenericFallback) {
        parts.push(resolved.clarification.question);
      } else {
        parts.push("I didn't quite catch the type of work. Could you tell me what you're having done?");
      }
    } else {
      const isRepeat = session.turns.filter(t => t.result.work === 'unknown').length >= 2;
      if (isRepeat) {
        parts.push("Sorry, I don't think I caught the project details. Could you tell me what work you're planning?");
      } else {
        parts.push("I didn't quite catch that. What type of work are you having done?");
      }
    }
  }

  // Append a short reminder on turns where the human-contact message was
  // already shown but recommendHumanContact is still true.
  const humanContactReminder =
    result.recommendHumanContact && session.humanContactOffered
      ? ` You can also call or WhatsApp us any time on ${PHONE}.`
      : '';

  if (parts.length === 0 && result.work !== 'unknown') {
    const contextualQ = buildContextualNextQuestion(turn, session);
    if (contextualQ) return contextualQ + humanContactReminder;
    if (hasMinimumForQuotation(session)) {
      // The pricing invitation has already been issued (askedFields has
      // 'pricing-invitation'). The customer said something that didn't
      // answer it — gently re-ask rather than returning silence.
      if (session.askedFields.has('pricing-invitation')) {
        return "Would you like someone from our team to contact you about a quotation, or is there anything else you'd like to add?" + humanContactReminder;
      }
      // Minimum reached but invitation not yet issued — issue it now.
      // GUARD: result.missingFields must be empty (all required fields answered).
      // Without this check, the pricing invitation fires when the Brain has
      // high confidence but missingFields is non-empty (e.g. access-routes
      // was asked but not answered). Fields in dontKnowFields are excluded.
      //
      // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
      const stillMissingHere = result.missingFields.filter(
        (f: string) => !session.dontKnowFields.has(f)
      );
      if (stillMissingHere.length > 0) {
        return "Thanks — is there anything else you'd like to tell me about the job, or would you like someone from our team to contact you about a quotation?" + humanContactReminder;
      }
      session.askedFields.add('pricing-invitation');
      const isCommercialFallback = result.work === 'commercial-construction' || result.work === 'industrial';
      return (isCommercialFallback
        ? `Thanks — I've got a good picture of the project. Would you like to submit an enquiry for a quote, or would you prefer to speak with the team directly? You can call or WhatsApp us on ${PHONE}.`
        : "Perfect — I've got enough to understand the job. Would you like someone from our team to contact you about a quotation?") + humanContactReminder;
    }
    return "Thanks — is there anything else you'd like to tell me about the job, or would you like someone from our team to contact you about a quotation?" + humanContactReminder;
  }

  return (parts.join(' ') || "Thanks — could you tell me a bit more about the project?") + humanContactReminder;
}
