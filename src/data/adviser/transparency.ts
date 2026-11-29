/**
 * Customer Transparency Layer
 *
 * Generates plain-English scope, cost, payment, and progress explanations
 * for the customer.
 *
 * PRINCIPLES:
 * - Never invent a price.
 * - Never invent a payment amount.
 * - Never invent payment terms.
 * - Never present an inference as a confirmed fact.
 * - Never treat additional work as agreed without evidence.
 * - Distinguish: confirmed / estimated / provisional / range / insufficient-info.
 * - Keep it short, conversational, reassuring, practical, honest.
 * - Only raise issues that are actually relevant to the customer's job.
 * - Do not produce a checklist. One or two natural sentences at most.
 * - Answer the customer's actual question first.
 * - Do not ignore a question and continue with the enquiry questionnaire.
 *
 * This module is purely functional — no side effects, no session mutation.
 * All inputs come from BrainResult and ConversationSession.
 */

import type { BrainResult, ProjectScope } from './scaffolder-brain';
import type { ConversationSession } from './conversation-context';
import {
  getDuePayments,
  getPaidPayments,
  getPendingPayments,
  getCompletedWork,
  getRemainingWork,
  getPriceAffectingChanges,
  getUnagreedChanges,
  type PaymentTerm,
  type CompletionRecord,
  type ScopeChangeRecord,
} from './project-state';

// ─── SCOPE EXPLANATION ───────────────────────────────────────────────────────

/**
 * Build a short, natural explanation of what Ask It currently understands
 * about the scope of the job.
 *
 * Returns null when there is not yet enough information to say anything useful.
 * Never invents facts. Only states what is actually known.
 */
export function buildScopeExplanation(result: BrainResult, session: ConversationSession): string | null {
  const { work, scope } = result;

  if (work === 'unknown') return null;

  const parts: string[] = [];

  // Work type
  const workLabel = WORK_LABEL[work] ?? work;
  parts.push(`So the scaffold is for ${workLabel}`);

  // Building type
  if (scope.buildingType !== 'unknown') {
    const buildingLabel = BUILDING_LABEL[scope.buildingType] ?? scope.buildingType;
    parts.push(`on ${buildingLabel}`);
  }

  // Storeys
  if (scope.storeys !== 'unknown') {
    const storeysLabel = STOREYS_LABEL[scope.storeys] ?? scope.storeys;
    parts.push(`(${storeysLabel})`);
  }

  // Elevations
  if (scope.elevations.length > 0) {
    const elevLabel = scope.elevations.length === 1
      ? `the ${scope.elevations[0]} elevation`
      : `${scope.elevations.length} elevations`;
    parts.push(`— ${elevLabel} involved`);
  }

  // Features that affect scope
  const scopeFeatures = scope.features.filter(f =>
    SCOPE_AFFECTING_FEATURES.includes(f)
  );
  if (scopeFeatures.length > 0) {
    const featureLabels = scopeFeatures.map(f => FEATURE_LABEL[f] ?? f);
    parts.push(`— we'll need to allow for ${featureLabels.join(' and ')}`);
  }

  // Address
  if (session.knownAddress) {
    parts.push(`at ${session.knownAddress}`);
  }

  if (parts.length <= 1) return null; // Only have work label — not useful yet

  return parts.join(' ') + '.';
}

// ─── TRANSPARENCY NOTE ───────────────────────────────────────────────────────

/**
 * Build a short transparency note when new information arrives that has
 * scope or cost implications.
 *
 * This is the "explain what just changed" layer — it fires when the customer
 * provides a fact that materially affects the job, and explains the implication
 * naturally without frightening them.
 *
 * Returns null when there is nothing new to explain.
 */
export function buildTransparencyNote(
  result: BrainResult,
  session: ConversationSession,
  rawInput: string,
): string | null {
  const lower = rawInput.toLowerCase();
  const { scope } = result;

  // Conservatory / extension — affects scaffold arrangement and potentially cost.
  //
  // IMPORTANT: the note text must reflect what the customer ACTUALLY said.
  // Never substitute "conservatory" when the customer said "extension", or
  // vice versa — that is a Project State integrity failure.
  //
  // We detect which feature the customer mentioned and use that exact label.
  // If the customer said "extension", the note says "extension".
  // If the customer said "conservatory", the note says "conservatory".
  //
  // SPEC (Stewart Smith, Ask It™ — Origin date: 1 October 2026):
  //   "Do NOT say 'That changes the access arrangements.' The customer has not
  //    told you anything about access. Instead acknowledge what was actually
  //    said and ask about access if access genuinely needs to be established."
  //
  // The note must ONLY acknowledge that the feature has been captured —
  // it must NOT invent access implications. Access is a separate question
  // that the Brain will ask when it determines access is the next useful fact.
  //
  // INVENTOR: Stewart Smith · Ask It™ · Origin date: 1 October 2026
  if (
    /\b(conservatory|extension|lean-to|lean to|outbuilding|garage)\b/.test(lower) &&
    scope.features.some(f => f === 'conservatory' || f === 'extension' || f === 'outbuilding' || f === 'garage')
  ) {
    // Determine the label from what the customer actually said — in priority order
    // so the most specific match wins (e.g. "rear extension" → "extension").
    let featureLabel = 'this feature';
    if (/\bconservatory\b/.test(lower)) featureLabel = 'the conservatory';
    else if (/\bextension\b/.test(lower)) featureLabel = 'the extension';
    else if (/\blean-to|lean to\b/.test(lower)) featureLabel = 'the lean-to';
    else if (/\boutbuilding\b/.test(lower)) featureLabel = 'the outbuilding';
    else if (/\bgarage\b/.test(lower)) featureLabel = 'the garage';
    return `I've noted ${featureLabel} — this can affect the scaffold arrangement and may have a bearing on the price. I'll make sure it's included in the enquiry.`;
  }

  // Rear access / restricted access
  if (
    /\b(no.{0,10}(rear|back|side)\s*(access|gate|entry)|restricted\s*access|tight\s*access|narrow\s*(access|gap|passage))\b/.test(lower) &&
    scope.features.some(f => f === 'narrow-passage')
  ) {
    return "Restricted access can affect how the scaffold is erected and may add to the cost. I'll flag that in the enquiry so the team can allow for it.";
  }

  // Restricted access mentioned even without feature yet extracted
  if (
    /\b(no.{0,10}(rear|back|side)\s*(access|gate|entry)|restricted\s*access|tight\s*access|narrow\s*(access|gap|passage))\b/.test(lower)
  ) {
    return "Restricted access can affect how the scaffold is erected and may add to the cost. I'll flag that in the enquiry so the team can allow for it.";
  }

  // Highway / pavement
  if (
    /\b(pavement|highway|road|footpath|public\s*path)\b/.test(lower) &&
    scope.features.some(f => f === 'highway-proximity')
  ) {
    return "If the scaffold needs to extend over the pavement or highway, a council licence is required. We handle that, but it's worth knowing it can add a small cost and lead time.";
  }

  // Neighbouring property
  if (
    /\b(neighbour|next.?door|party\s*wall|adjacent\s*property)\b/.test(lower) &&
    scope.features.some(f => f === 'neighbour-proximity')
  ) {
    return "Where the scaffold is close to a neighbouring property, we'll need to discuss access and any party wall considerations before we start. I'll include that in the enquiry.";
  }

  // Additional elevation added
  if (
    /\b(also|and|plus|as well|additionally).{0,20}(front|rear|back|side|gable|elevation)\b/.test(lower) &&
    scope.elevations.length > 1
  ) {
    return "Adding another elevation will affect the size of the scaffold and the price. I've updated the scope to include that.";
  }

  // Additional trade added
  if (
    /\b(also|and|plus|as well|additionally).{0,40}(roofer|plasterer|painter|decorator|bricklayer|builder|window|fascia|gutter)\b/.test(lower) ||
    /\b(roofer|plasterer|painter|decorator|bricklayer).{0,20}(also|as well|too|access)\b/.test(lower)
  ) {
    return "I've noted the additional trade. If the scaffold needs to serve more than one contractor, that can affect the hire period and the price — I'll include that in the enquiry.";
  }

  return null;
}

// ─── CUSTOMER QUESTION ANSWERS ───────────────────────────────────────────────

/**
 * Answer a customer transparency question — scope, inclusions, cost, next steps.
 *
 * Returns null when the question is not a transparency question (caller should
 * fall through to the scaffolding-knowledge layer).
 *
 * NEVER invents a price. NEVER presents an inference as a confirmed fact.
 */
export function answerTransparencyQuestion(
  question: string,
  result: BrainResult,
  session: ConversationSession,
): string | null {
  const q = question.toLowerCase();

  // ── "What have you included?" / "What's in scope?" ───────────────────────
  if (
    /\b(what.{0,15}(included|in scope|got so far|have you got|understand|know about|recorded))\b/.test(q) ||
    /\b(what.{0,10}(scope|details|information|info|facts))\b/.test(q) ||
    /\b(what.{0,10}(you.ve got|you have|you.re working with))\b/.test(q)
  ) {
    return buildInclusionsAnswer(result, session);
  }

  // ── "What happens next?" / "What's the next step?" ───────────────────────
  if (
    /\b(what.{0,10}(happens|next|step|process|after this|now))\b/.test(q) ||
    /\b(next step|what do (i|we) do|what should (i|we) do)\b/.test(q)
  ) {
    return buildNextStepAnswer(result, session);
  }

  // ── "How much will it cost?" / "What should I budget?" ───────────────────
  if (
    /\b(how much|what.{0,10}cost|what.{0,10}price|what.{0,10}budget|what.{0,10}charge|what.{0,10}rate|what.{0,10}figure|what.{0,10}money)\b/.test(q) ||
    /\b(give me a (price|quote|figure|estimate|ballpark)|rough (price|cost|figure|idea))\b/.test(q)
  ) {
    return buildCostAnswer(result, session);
  }

  // ── "Could the price change?" / "What might affect the cost?" ────────────
  if (
    /\b(could.{0,15}(price|cost).{0,15}(change|vary|increase|go up|different))\b/.test(q) ||
    /\b(what.{0,15}(affect|change|impact).{0,15}(price|cost))\b/.test(q) ||
    /\b(price.{0,15}(change|vary|final|confirmed|fixed))\b/.test(q)
  ) {
    return buildCostChangeAnswer(result, session);
  }

  // ── "Why do you need that?" ───────────────────────────────────────────────
  if (
    /\b(why.{0,15}(need|ask|asking|want|require|necessary))\b/.test(q) ||
    /\b(what.{0,10}(for|reason|purpose|point))\b/.test(q)
  ) {
    return buildWhyAnswer(result, session);
  }

  // ── "Will the scaffold go over the conservatory?" ────────────────────────
  if (
    /\b(will.{0,20}(scaffold|scaffolding).{0,20}(over|around|conservatory|extension|garage))\b/.test(q) ||
    /\b(conservatory.{0,20}(scaffold|included|covered|allowed for))\b/.test(q)
  ) {
    const hasConservatory = result.scope.features.some(
      f => f === 'conservatory' || f === 'extension' || f === 'garage'
    );
    if (hasConservatory) {
      return "Yes — I've included the conservatory in the scope. The team will allow for it when they work out the scaffold arrangement.";
    }
    return "If the scaffold needs to go over the conservatory, that will affect the arrangement and the price. Could you confirm whether it does?";
  }

  return null;
}

// ─── PAYMENT & PROGRESS QUESTIONS ────────────────────────────────────────────

/**
 * Answer a customer question about payment, progress, or scope changes.
 *
 * Returns null when the question is not a payment/progress question.
 *
 * NEVER invents a payment amount. NEVER invents payment terms.
 * NEVER tells a customer a payment is due unless that requirement actually exists.
 * NEVER treats additional work as agreed without evidence.
 */
export function answerPaymentProgressQuestion(
  question: string,
  session: ConversationSession,
): string | null {
  const q = question.toLowerCase();

  // ── "What am I paying for?" / "What does this payment cover?" ────────────
  if (
    /\b(what.{0,15}(paying for|am i paying|does this payment cover|payment cover|payment for|paying))\b/.test(q) ||
    /\b(what.{0,10}(payment|deposit|charge).{0,10}(for|cover|include|relate|is for))\b/.test(q) ||
    /\b(what.{0,10}(does|is).{0,10}(payment|deposit|charge).{0,10}(for|cover|relate))\b/.test(q)
  ) {
    return buildWhatAmIPayingForAnswer(session);
  }

  // ── "How much is left to pay?" / "What's outstanding?" ───────────────────
  if (
    /\b(how much.{0,15}(left|outstanding|still|remaining|owe|to pay))\b/.test(q) ||
    /\b(what.{0,10}(outstanding|left to pay|still owe|balance|remaining))\b/.test(q) ||
    /\b(how much.{0,10}(more|do i owe|do i still owe))\b/.test(q)
  ) {
    return buildOutstandingBalanceAnswer(session);
  }

  // ── "What has actually been done?" / "What's been completed?" ────────────
  if (
    /\b(what.{0,15}(been done|been completed|has been done|actually done|completed so far|finished))\b/.test(q) ||
    /\b(what.{0,10}(work.{0,10}(done|completed|finished)))\b/.test(q)
  ) {
    return buildCompletedWorkAnswer(session);
  }

  // ── "What remains?" / "What's left to do?" ───────────────────────────────
  if (
    /\b(what.{0,15}(remains|left to do|still to do|still to be done|outstanding work|not done yet|not yet done))\b/.test(q) ||
    /\b(what.{0,10}work.{0,10}(remains|left|still))\b/.test(q)
  ) {
    return buildRemainingWorkAnswer(session);
  }

  // ── "Why is there another payment?" ──────────────────────────────────────
  if (
    /\b(why.{0,20}(another payment|extra payment|additional payment|more payment|another charge))\b/.test(q) ||
    /\b(why.{0,10}(do i|am i).{0,10}(paying|owe|charged).{0,10}(more|again|another))\b/.test(q)
  ) {
    return buildAnotherPaymentAnswer(session);
  }

  // ── "Is that extra work included?" / "Will this cost me more?" ───────────
  if (
    /\b(is.{0,20}(extra|additional|more).{0,20}(included|covered|part of))\b/.test(q) ||
    /\b(will.{0,15}(cost.{0,10}more|extra|additional))\b/.test(q) ||
    /\b(is.{0,10}(that|this).{0,10}(included|extra|additional|covered))\b/.test(q)
  ) {
    return buildExtraWorkIncludedAnswer(session);
  }

  // ── "What stage is the job at?" / "Where are we up to?" ──────────────────
  if (
    /\b(what.{0,15}(stage|point|position).{0,10}(job|work|project))\b/.test(q) ||
    /\b(where.{0,10}(are we|up to|are things|do things stand))\b/.test(q) ||
    /\b(how.{0,10}(far|much).{0,10}(along|through|done))\b/.test(q) ||
    /\b(what.{0,10}(next step|the next step|is next|comes next))\b/.test(q)
  ) {
    return buildJobStageAnswer(session);
  }

  return null;
}

/**
 * Build a transparency note when a scope change has price or payment implications.
 *
 * Called when a new `ScopeChangeRecord` is added to the session.
 * Returns null when there is nothing material to explain.
 */
export function buildScopeChangeNote(change: ScopeChangeRecord): string | null {
  if (change.type === 'addition') {
    if (change.couldAffectPrice === true) {
      const agreed = change.agreedWithTrade === true
        ? " This has been agreed with the trade."
        : " This is not yet agreed with the trade — it would need to be confirmed before it's treated as part of the job.";
      return `I've noted that as additional work: ${change.description}.${agreed} That could affect the price — I'll make sure it's flagged.`;
    }
    const agreedNote = change.agreedWithTrade === true
      ? ""
      : " This is not yet agreed with the trade.";
    return `I've noted that as additional work: ${change.description}.${agreedNote} I'll include that in the scope.`;
  }

  if (change.type === 'removal') {
    return `I've noted that ${change.description} has been removed from the scope. If that changes the price, it would need to be confirmed with the trade.`;
  }

  if (change.type === 'correction') {
    return `I've updated that — ${change.description}.`;
  }

  return null;
}

// ─── PRIVATE PAYMENT/PROGRESS HELPERS ────────────────────────────────────────

function buildWhatAmIPayingForAnswer(session: ConversationSession): string {
  const { paymentState } = session;

  if (!paymentState || paymentState.terms.length === 0) {
    return "I don't have any payment details for this job yet. Payment terms are usually set out in the quote — once you've received one, I can help you understand what each payment covers.";
  }

  const lines: string[] = ["Here's what I have for the payments on this job:"];
  for (const term of paymentState.terms) {
    const amount = term.amount ? ` — ${term.amount}` : '';
    const relatesTo = term.relatesTo ? ` (for: ${term.relatesTo})` : '';
    const status = term.status !== 'unknown' ? ` [${PAYMENT_STATUS_LABEL[term.status]}]` : '';
    const provenanceNote = term.amountProvenance === 'approximate'
      ? ' (approximate)'
      : term.amountProvenance === 'inferred'
      ? ' (inferred — not confirmed)'
      : '';
    lines.push(`• ${PAYMENT_TYPE_LABEL[term.type] ?? term.type}${amount}${provenanceNote}${relatesTo}${status}`);
  }

  if (paymentState.totalAgreedPrice) {
    const provenanceNote = paymentState.totalPriceProvenance === 'approximate'
      ? ' (approximate)'
      : paymentState.totalPriceProvenance === 'quoted'
      ? ' (from quote)'
      : '';
    lines.push(`\nTotal: ${paymentState.totalAgreedPrice}${provenanceNote}`);
  }

  return lines.join('\n');
}

function buildOutstandingBalanceAnswer(session: ConversationSession): string {
  const { paymentState } = session;

  if (!paymentState || paymentState.terms.length === 0) {
    return "I don't have payment details for this job yet. Once you've received a quote, I can help you track what's been paid and what's still outstanding.";
  }

  const due = getDuePayments(paymentState);
  const pending = getPendingPayments(paymentState);
  const paid = getPaidPayments(paymentState);

  const lines: string[] = [];

  if (paid.length > 0) {
    lines.push(`Paid so far: ${paid.map(p => p.amount ?? p.description).join(', ')}`);
  }

  if (due.length > 0) {
    lines.push(`Currently due: ${due.map(p => formatPaymentTerm(p)).join(', ')}`);
  }

  if (pending.length > 0) {
    lines.push(`Still to come: ${pending.map(p => formatPaymentTerm(p)).join(', ')}`);
  }

  if (lines.length === 0) {
    return "I don't have enough payment information to tell you what's outstanding. Could you share the details from your quote?";
  }

  return lines.join('\n');
}

function buildCompletedWorkAnswer(session: ConversationSession): string {
  const { progressState } = session;

  if (!progressState || progressState.items.length === 0) {
    return "I don't have any progress information for this job yet. If you can tell me what's been done, I'll keep track of it.";
  }

  const completed = getCompletedWork(progressState);
  const inProgress = progressState.items.filter(i => i.status === 'in-progress');

  if (completed.length === 0 && inProgress.length === 0) {
    return "From what I have, the work hasn't started yet.";
  }

  const lines: string[] = [];

  if (completed.length > 0) {
    lines.push("Completed:");
    for (const item of completed) {
      const when = item.completedAt ? ` (${item.completedAt})` : '';
      lines.push(`• ${item.description}${when}`);
    }
  }

  if (inProgress.length > 0) {
    lines.push("In progress:");
    for (const item of inProgress) {
      lines.push(`• ${item.description}`);
    }
  }

  return lines.join('\n');
}

function buildRemainingWorkAnswer(session: ConversationSession): string {
  const { progressState } = session;

  if (!progressState || progressState.items.length === 0) {
    return "I don't have a full picture of the work yet. If you can tell me what's been agreed, I'll keep track of what's done and what's still to come.";
  }

  const remaining = getRemainingWork(progressState);

  if (remaining.length === 0) {
    return "From what I have, all the agreed work has been completed.";
  }

  const lines = ["Still to be done:"];
  for (const item of remaining) {
    const status = item.status === 'in-progress' ? ' (in progress)' : '';
    lines.push(`• ${item.description}${status}`);
  }

  return lines.join('\n');
}

function buildAnotherPaymentAnswer(session: ConversationSession): string {
  const { paymentState, scopeChanges } = session;

  // Check for scope changes that could explain an additional payment
  const priceAffecting = getPriceAffectingChanges(scopeChanges);

  if (priceAffecting.length > 0) {
    const changeDescriptions = priceAffecting
      .map(c => c.description)
      .slice(0, 2)
      .join(' and ');
    return `An additional payment may relate to changes in the scope — specifically: ${changeDescriptions}. Any additional payment should be set out clearly and relate to agreed work. If you're not sure what it covers, ask for a written breakdown before paying.`;
  }

  if (!paymentState || paymentState.terms.length === 0) {
    return "I don't have the payment terms for this job, so I can't explain why there might be another payment. Any additional payment should be clearly explained and relate to agreed work. If you're not sure what it covers, ask for a written breakdown before paying.";
  }

  const variation = paymentState.terms.find(t => t.type === 'variation');
  if (variation) {
    const amount = variation.amount ? ` of ${variation.amount}` : '';
    const relatesTo = variation.relatesTo ? ` for: ${variation.relatesTo}` : '';
    return `There's a variation payment${amount}${relatesTo} recorded. This should relate to agreed additional work. If you haven't agreed to this work, you're not obliged to pay for it without a clear explanation.`;
  }

  return "Any additional payment should be clearly explained and relate to agreed work. If you're not sure what it covers, ask for a written breakdown before paying.";
}

function buildExtraWorkIncludedAnswer(session: ConversationSession): string {
  const { scopeChanges } = session;

  const additions = scopeChanges.filter(c => c.type === 'addition');
  const unagreed = getUnagreedChanges(additions);

  if (additions.length === 0) {
    return "I don't have any additional work recorded for this job. If something new has come up, it would need to be agreed and priced separately — it wouldn't automatically be included in the original price.";
  }

  if (unagreed.length > 0) {
    const descriptions = unagreed.map(c => c.description).slice(0, 2).join(' and ');
    return `The additional work (${descriptions}) hasn't been confirmed as agreed yet. Additional work is not automatically included in the original price — it would need to be agreed and priced separately.`;
  }

  // All additions are agreed
  const descriptions = additions.map(c => c.description).slice(0, 2).join(' and ');
  return `The additional work (${descriptions}) has been recorded as agreed. Whether it's included in the original price or priced separately depends on what was agreed — check the written confirmation.`;
}

function buildJobStageAnswer(session: ConversationSession): string {
  const { progressState, paymentState } = session;

  if (progressState?.currentStageSummary) {
    return progressState.currentStageSummary;
  }

  if (!progressState || progressState.items.length === 0) {
    return "I don't have a detailed progress record for this job yet. If you can tell me what's been done, I'll keep track of where things stand.";
  }

  const completed = getCompletedWork(progressState);
  const remaining = getRemainingWork(progressState);
  const total = progressState.items.length;

  const lines: string[] = [];

  if (completed.length === total) {
    lines.push("From what I have, all the agreed work has been completed.");
  } else if (completed.length === 0) {
    lines.push("From what I have, the work hasn't started yet.");
  } else {
    lines.push(`${completed.length} of ${total} items completed.`);
    if (remaining.length > 0) {
      lines.push(`Still to do: ${remaining.map(r => r.description).join(', ')}.`);
    }
  }

  // Add payment context if available
  const due = getDuePayments(paymentState);
  if (due.length > 0) {
    lines.push(`Payment currently due: ${due.map(p => formatPaymentTerm(p)).join(', ')}.`);
  }

  return lines.join(' ');
}

function formatPaymentTerm(term: PaymentTerm): string {
  const amount = term.amount ? term.amount : PAYMENT_TYPE_LABEL[term.type] ?? term.type;
  const relatesTo = term.relatesTo ? ` (${term.relatesTo})` : '';
  return `${amount}${relatesTo}`;
}

const PAYMENT_TYPE_LABEL: Record<string, string> = {
  'deposit':       'Deposit',
  'stage':         'Stage payment',
  'progress':      'Progress payment',
  'final-balance': 'Final balance',
  'variation':     'Variation payment',
  'unknown':       'Payment',
};

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  'pending':  'pending',
  'due':      'due now',
  'paid':     'paid',
  'disputed': 'disputed',
  'unknown':  '',
};

function buildInclusionsAnswer(result: BrainResult, session: ConversationSession): string {
  const { work, scope } = result;

  if (work === 'unknown') {
    return "I don't have enough information yet to describe the scope. Could you tell me what work is being done?";
  }

  const lines: string[] = [];
  const workLabel = WORK_LABEL[work] ?? work;

  lines.push(`From what you've told me, I've included:`);
  lines.push(`• Scaffold for ${workLabel}`);

  if (scope.buildingType !== 'unknown') {
    lines.push(`• ${BUILDING_LABEL[scope.buildingType] ?? scope.buildingType}`);
  }

  if (scope.storeys !== 'unknown') {
    lines.push(`• ${STOREYS_LABEL[scope.storeys] ?? scope.storeys}`);
  }

  if (scope.elevations.length > 0) {
    lines.push(`• ${scope.elevations.map(e => e + ' elevation').join(', ')}`);
  }

  const scopeFeatures = scope.features.filter(f => SCOPE_AFFECTING_FEATURES.includes(f));
  for (const f of scopeFeatures) {
    lines.push(`• ${FEATURE_LABEL[f] ?? f}`);
  }

  if (session.knownAddress) {
    lines.push(`• Property: ${session.knownAddress}`);
  }

  const missing = result.missingFields;
  if (missing.length > 0) {
    const missingLabels = missing
      .slice(0, 3)
      .map(f => MISSING_FIELD_LABEL[f] ?? f)
      .filter(Boolean);
    if (missingLabels.length > 0) {
      lines.push(`\nStill to confirm: ${missingLabels.join(', ')}.`);
    }
  }

  return lines.join('\n');
}

function buildNextStepAnswer(result: BrainResult, session: ConversationSession): string {
  if (result.readyForEnquiry) {
    return "The next step is to submit your details so we can put a price together. Just fill in the form below and we'll come back to you.";
  }

  if (result.nextQuestion) {
    return `Once I've got a bit more information, I'll be able to put this forward for a price. The main thing I still need is: ${result.nextQuestion.question.toLowerCase().replace(/\?$/, '')}. After that, you can ask for a price and we'll get back to you.`;
  }

  if (result.work === 'unknown') {
    return "Once you've told me what work is being done, I can build up the scope and then put it forward for a price.";
  }

  return "Once I've confirmed the remaining details, you can ask for a price and we'll come back to you with a figure.";
}

function buildCostAnswer(result: BrainResult, _session: ConversationSession): string {
  // NEVER invent a price. NEVER guess. Be honest about what is and isn't known.

  if (result.work === 'unknown') {
    return "I can't give you a reliable figure yet — I don't know enough about the job. Once you've told me what work is being done and a bit about the property, I'll be able to put it forward for a proper price.";
  }

  const missing = result.missingFields;
  const criticalMissing = missing.filter(f =>
    ['storeys', 'building-type', 'elevations', 'access-routes'].includes(f)
  );

  if (criticalMissing.length > 0) {
    const missingLabels = criticalMissing
      .slice(0, 2)
      .map(f => MISSING_FIELD_LABEL[f] ?? f)
      .filter(Boolean);
    return `I don't want to give you a figure that turns out to be wrong. I still need to know ${missingLabels.join(' and ')} before I can put this forward for a reliable price.`;
  }

  // Enough information to invite a price — but we don't have an actual figure
  return "I've got a reasonable picture of the job. I wouldn't want to give you a number off the top of my head — the best thing is to put this forward for a proper price so you get an accurate figure. Would you like me to do that?";
}

function buildCostChangeAnswer(result: BrainResult, _session: ConversationSession): string {
  const factors: string[] = [];

  const { scope } = result;

  if (scope.features.some(f => f === 'conservatory' || f === 'extension')) {
    factors.push('the conservatory or extension');
  }
  if (scope.features.some(f => f === 'highway-proximity')) {
    factors.push('the pavement licence');
  }
  if (scope.features.some(f => f === 'narrow-passage')) {
    factors.push('restricted access');
  }
  if (result.missingFields.includes('access-routes')) {
    factors.push('access details we haven\'t confirmed yet');
  }
  if (result.missingFields.includes('storeys')) {
    factors.push('the height of the property');
  }
  if (result.missingFields.includes('elevations')) {
    factors.push('which elevations are involved');
  }

  if (factors.length === 0) {
    return "The price could change if the scope changes — for example, if additional elevations or access requirements come to light. The figure we give you will be based on what's been confirmed.";
  }

  const factorList = factors.length === 1
    ? factors[0]
    : factors.slice(0, -1).join(', ') + ' and ' + factors[factors.length - 1];

  return `Yes — the price could be affected by ${factorList}. I'll make sure those are included in the enquiry so the team can allow for them properly.`;
}

function buildWhyAnswer(result: BrainResult, _session: ConversationSession): string {
  if (result.nextQuestion) {
    const field = result.nextQuestion.field;
    const reason = WHY_FIELD_MATTERS[field];
    if (reason) return reason;
  }
  return "The more detail I have, the more accurate the price will be — and the less likely you are to get a surprise later.";
}

// ─── LABELS ──────────────────────────────────────────────────────────────────

const WORK_LABEL: Record<string, string> = {
  'roof-replacement':     'a roof replacement',
  'reroofing':            'reroofing',
  'chimney':              'chimney work',
  'rendering':            'rendering',
  'painting-decorating':  'painting and decorating',
  'repointing':           'repointing',
  'fascia-guttering':     'fascia and guttering work',
  'solar-panels':         'solar panel installation',
  'loft-conversion':      'a loft conversion',
  'new-build':            'a new build',
  'extension':            'an extension',
  'commercial':           'commercial work',
  'maintenance':          'maintenance work',
  'inspection':           'an inspection',
  'window-replacement':   'window replacement',
  'cladding':             'cladding work',
  'brickwork':            'brickwork',
  'general-access':       'general access',
};

const BUILDING_LABEL: Record<string, string> = {
  'house':          'a house',
  'flat':           'a flat',
  'bungalow':       'a bungalow',
  'commercial':     'a commercial property',
  'industrial':     'an industrial building',
  'heritage':       'a heritage building',
  'new-build':      'a new build',
};

const STOREYS_LABEL: Record<string, string> = {
  'one':        'single storey',
  'two':        'two storeys',
  'three-plus': 'three or more storeys',
};

const FEATURE_LABEL: Record<string, string> = {
  'conservatory':       'conservatory',
  'extension':          'extension',
  'garage':             'garage',
  'outbuilding':        'outbuilding',
  'bay-window':         'bay window',
  'porch':              'porch',
  'flat-roof':          'flat roof',
  'dormer':             'dormer',
  'balcony':            'balcony',
  'narrow-passage':     'restricted access',
  'highway-proximity':  'highway/pavement proximity',
  'neighbour-proximity':'neighbouring property',
};

const SCOPE_AFFECTING_FEATURES = [
  'conservatory',
  'extension',
  'garage',
  'outbuilding',
  'narrow-passage',
  'highway-proximity',
  'neighbour-proximity',
  'flat-roof',
  'dormer',
  'balcony',
];

const MISSING_FIELD_LABEL: Record<string, string> = {
  'location':       'the property location',
  'building-type':  'the type of property',
  'storeys':        'the number of storeys',
  'elevations':     'which elevations are involved',
  'access-routes':  'access details',
  'features':       'any special features',
  'work-type':      'what work is being done',
  'chimney-scope':  'the chimney details',
};

const WHY_FIELD_MATTERS: Record<string, string> = {
  'storeys':        "The height of the property affects how much scaffold is needed and how long it takes to erect — so it has a direct effect on the price.",
  'building-type':  "The type of property affects the scaffold design and what access arrangements are needed.",
  'elevations':     "Knowing which sides of the property are involved tells us how much scaffold is needed and whether there are any access issues.",
  'access-routes':  "Access to the site affects how the scaffold can be erected and whether any special arrangements are needed — which can affect the cost.",
  'features':       "Features like conservatories or restricted access can change the scaffold arrangement and the price.",
  'location':       "The property location helps us check access, plan the job, and give you an accurate price.",
};
