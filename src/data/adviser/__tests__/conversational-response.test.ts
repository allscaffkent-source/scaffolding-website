/**
 * conversational-response.test.ts
 *
 * Tests the ACTUAL TEXT the customer reads or hears.
 *
 * This is the quality gate for Ask It's conversational layer.
 * Every test drives the real Brain (addTurn + resolve + buildAdviserResponse)
 * and asserts on the string the customer would receive — not on internal state.
 *
 * NINE QUALITY CRITERIA (from the spec):
 *   Q1  Natural language — no robotic phrases
 *   Q2  No re-asking answered questions
 *   Q3  Correct acknowledgement of what was just said
 *   Q4  Single focused next question (not a list)
 *   Q5  No hallucination — only customer-stated facts
 *   Q6  Handles corrections gracefully
 *   Q7  Handles "I don't know" gracefully
 *   Q8  Answers customer questions and returns to the job
 *   Q9  Rude / frustrated customers treated with patience
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  createConversation,
  addTurn,
  type ConversationSession,
} from '../conversation-context';
import { resolve } from '../resolver';
import {
  buildAdviserResponse,
  GREETING,
  PHONE,
} from '../response-builder';

// ── Test helpers ──────────────────────────────────────────────────────────────

/** Drive one turn through the full pipeline and return the response text. */
function respond(session: ConversationSession, input: string): string {
  const resolved = resolve(input);
  const turn = addTurn(session, input);
  return buildAdviserResponse(turn, resolved, session);
}

/**
 * Bypass the address confirmation gate for tests that need to set a known
 * address without going through the full confirmation turn sequence.
 *
 * The hard gate (5 Oct 2026) means ALL addresses require explicit "Yes"
 * confirmation before addressConfirmed = true. Tests that manually inject
 * an address into session state must also set addressConfirmed = true and
 * addressNeedsConfirmation = false, otherwise the gate fires on the next
 * turn and the test gets a confirmation prompt instead of the expected response.
 *
 * Use this helper instead of `setAddress(session, '...')` directly.
 */
function setAddress(session: ConversationSession, address: string): void {
  session.knownAddress = address;
  session.addressConfirmed = true;
  session.addressNeedsConfirmation = false;
  session.hasLocation = true;
}

/** Phrases that must never appear in any response (robotic / form-like). */
const ROBOTIC_PHRASES = [
  'please provide',
  'your response has been recorded',
  'proceed to',
  'input received',
  'data captured',
  'field',
  'null',
  'undefined',
  'error',
  'exception',
];

function assertNotRobotic(text: string) {
  const lower = text.toLowerCase();
  for (const phrase of ROBOTIC_PHRASES) {
    expect(lower, `Response must not contain "${phrase}": "${text}"`).not.toContain(phrase);
  }
}

function assertSingleQuestion(text: string) {
  // Count question marks — a well-formed response asks at most one thing
  const questionMarks = (text.match(/\?/g) ?? []).length;
  expect(questionMarks, `Response should ask at most one question: "${text}"`).toBeLessThanOrEqual(1);
}

function assertNotEmpty(text: string) {
  expect(text.trim().length, 'Response must not be empty').toBeGreaterThan(0);
}

// ─────────────────────────────────────────────────────────────────────────────
// GREETING
// ─────────────────────────────────────────────────────────────────────────────

describe('Greeting', () => {
  it('is warm and inviting, not a form prompt', () => {
    expect(GREETING).toContain("I'm the Ask a Scaffolder adviser");
    expect(GREETING).not.toContain('please provide');
    expect(GREETING).not.toContain('select an option');
    expect(GREETING.length).toBeGreaterThan(20);
  });

  it('ends with an open question', () => {
    expect(GREETING).toMatch(/\?$/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q1 — NATURAL LANGUAGE
// ─────────────────────────────────────────────────────────────────────────────

describe('Q1 — Natural language (no robotic phrases)', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('first response to a clear job description is natural', () => {
    const r = respond(session, 'I need scaffolding for a roof replacement on my semi-detached house in Sidcup');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });

  it('response to storeys answer is natural', () => {
    respond(session, 'I need scaffolding for a roof replacement in Bromley');
    setAddress(session, '14 High Street, Bromley');
    session.askedFields.add('address-request');
    const r = respond(session, 'It\'s a two-storey semi-detached');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });

  it('response to "I don\'t know" is natural', () => {
    respond(session, 'I need scaffolding for rendering in Dartford');
    setAddress(session, '5 Market Street, Dartford');
    session.askedFields.add('address-request');
    const r = respond(session, 'I don\'t know how many storeys it is');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });

  it('response to a customer question is natural', () => {
    respond(session, 'I need scaffolding for a chimney repair in Bexley');
    setAddress(session, '22 Church Road, Bexley');
    session.askedFields.add('address-request');
    const r = respond(session, 'How long does it take to put the scaffold up?');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });

  it('response to a rude message is natural and patient', () => {
    respond(session, 'I need scaffolding for a roof replacement in Orpington');
    const r = respond(session, 'This is taking forever, just give me a bloody price');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q2 — NO RE-ASKING ANSWERED QUESTIONS
// ─────────────────────────────────────────────────────────────────────────────

describe('Q2 — No re-asking answered questions', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('does not ask for work type again after it was given in the first message', () => {
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    const r = respond(session, 'It\'s a three-storey detached house');
    expect(r.toLowerCase()).not.toMatch(/what (type|kind|sort) of work/);
    expect(r.toLowerCase()).not.toMatch(/what (are you|work are you) having done/);
  });

  it('does not ask for storeys again after they were given', () => {
    respond(session, 'I need scaffolding for rendering on a two-storey semi in Bromley');
    setAddress(session, '8 Park Road, Bromley');
    session.askedFields.add('address-request');
    const r = respond(session, 'The front and rear elevations need covering');
    expect(r.toLowerCase()).not.toMatch(/how many storey/);
    expect(r.toLowerCase()).not.toMatch(/how tall/);
  });

  it('does not ask for address again once it is known', () => {
    respond(session, 'I need scaffolding for a loft conversion in Chislehurst');
    setAddress(session, '3 Manor Park Road, Chislehurst');
    session.askedFields.add('address-request');
    respond(session, 'It\'s a detached house, two storeys');
    const r = respond(session, 'Front elevation only');
    expect(r.toLowerCase()).not.toMatch(/address/);
    expect(r.toLowerCase()).not.toMatch(/postcode/);
  });

  it('does not ask for building type again after it was given', () => {
    respond(session, 'I need scaffolding for repointing on a detached house in Swanley');
    setAddress(session, '17 London Road, Swanley');
    session.askedFields.add('address-request');
    respond(session, 'It\'s two storeys');
    const r = respond(session, 'Front and side elevations');
    expect(r.toLowerCase()).not.toMatch(/detached|semi|terraced|what type of (house|property|building)/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q3 — CORRECT ACKNOWLEDGEMENT
// ─────────────────────────────────────────────────────────────────────────────

describe('Q3 — Correct acknowledgement', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('acknowledges a multi-fact first message naturally', () => {
    const r = respond(session, 'I need scaffolding for a full roof replacement on my two-storey semi-detached in Sidcup');
    // Should acknowledge the job, not just ask a cold question
    assertNotEmpty(r);
    assertNotRobotic(r);
    // Should not start with a bare question mark
    expect(r.trim()).not.toMatch(/^\?/);
  });

  it('does not produce an empty response when facts are given', () => {
    const r = respond(session, 'Roof replacement, two-storey detached, Bromley');
    assertNotEmpty(r);
  });

  it('does not repeat the customer\'s exact words back robotically', () => {
    const r = respond(session, 'I need scaffolding for a chimney repair in Bexleyheath');
    // Should not just echo "chimney repair in Bexleyheath" verbatim as the whole response
    expect(r.trim()).not.toBe('chimney repair in Bexleyheath');
    expect(r.trim()).not.toBe('I need scaffolding for a chimney repair in Bexleyheath');
  });

  it('acknowledgement on turn 2 is brief — not a long summary', () => {
    respond(session, 'I need scaffolding for a roof replacement in Orpington');
    setAddress(session, '5 Station Road, Orpington');
    session.askedFields.add('address-request');
    const r = respond(session, 'It\'s a two-storey semi');
    // Acknowledgement should be concise — not a paragraph
    expect(r.length).toBeLessThan(300);
    assertNotEmpty(r);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q4 — SINGLE FOCUSED NEXT QUESTION
// ─────────────────────────────────────────────────────────────────────────────

describe('Q4 — Single focused next question', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('asks at most one question per turn', () => {
    const r = respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    assertSingleQuestion(r);
  });

  it('asks at most one question after storeys are given', () => {
    respond(session, 'I need scaffolding for rendering in Dartford');
    setAddress(session, '12 High Street, Dartford');
    session.askedFields.add('address-request');
    const r = respond(session, 'Two storeys');
    assertSingleQuestion(r);
  });

  it('asks at most one question after a multi-fact message', () => {
    const r = respond(session, 'Roof replacement, two-storey semi, front and rear, Bromley');
    assertSingleQuestion(r);
  });

  it('does not produce a bulleted list of questions', () => {
    respond(session, 'I need scaffolding for a loft conversion in Chislehurst');
    setAddress(session, '3 Manor Park Road, Chislehurst');
    session.askedFields.add('address-request');
    const r = respond(session, 'It\'s a detached house');
    expect(r).not.toMatch(/^\s*[-•*]/m); // no bullet points
    assertSingleQuestion(r);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q5 — NO HALLUCINATION
// ─────────────────────────────────────────────────────────────────────────────

describe('Q5 — No hallucination', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('does not invent an address the customer never gave', () => {
    const r = respond(session, 'I need scaffolding for a roof replacement');
    // Should not contain a made-up address
    expect(r).not.toMatch(/\d+\s+\w+\s+(Road|Street|Lane|Avenue|Drive|Close)/i);
  });

  it('does not invent a price or cost estimate', () => {
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    setAddress(session, '14 High Street, Sidcup');
    session.askedFields.add('address-request');
    respond(session, 'Two-storey semi-detached');
    const r = respond(session, 'How much will it cost?');
    expect(r).not.toMatch(/£\d+/);
    expect(r.toLowerCase()).not.toMatch(/\d+\s*(pounds|quid|hundred|thousand)/);
  });

  it('does not invent a timescale the customer never mentioned', () => {
    respond(session, 'I need scaffolding for rendering in Bromley');
    setAddress(session, '8 Park Road, Bromley');
    session.askedFields.add('address-request');
    const r = respond(session, 'Two-storey semi, front elevation');
    // Should not mention a specific date or week number
    expect(r).not.toMatch(/\b(monday|tuesday|wednesday|thursday|friday|next week|this week|tomorrow)\b/i);
  });

  it('does not claim to have information it was never given', () => {
    const r = respond(session, 'I need scaffolding for a chimney repair');
    // Should not claim to know the address
    expect(r.toLowerCase()).not.toMatch(/i('ve| have) got (the|your) address/);
    expect(r.toLowerCase()).not.toMatch(/i('ve| have) got (the|your) postcode/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q6 — CORRECTIONS HANDLED GRACEFULLY
// ─────────────────────────────────────────────────────────────────────────────

describe('Q6 — Corrections handled gracefully', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('accepts a correction to the work type without confusion', () => {
    respond(session, 'I need scaffolding for a roof repair in Sidcup');
    const r = respond(session, 'Actually, it\'s a full roof replacement, not just a repair');
    assertNotRobotic(r);
    assertNotEmpty(r);
    // Should not express confusion or ask what the work is again
    expect(r.toLowerCase()).not.toMatch(/i('m| am) not sure what you mean/);
    expect(session.work).toBe('roof-replacement');
  });

  it('accepts a correction to storeys without re-asking', () => {
    respond(session, 'I need scaffolding for rendering in Bromley');
    setAddress(session, '8 Park Road, Bromley');
    session.askedFields.add('address-request');
    respond(session, 'It\'s three storeys');
    const r = respond(session, 'Sorry, I meant two storeys — I miscounted');
    assertNotRobotic(r);
    assertNotEmpty(r);
    expect(session.scope.storeys).toBe('two');
  });

  it('handles a mid-conversation address correction gracefully', () => {
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    setAddress(session, '14 High Street, Sidcup');
    session.askedFields.add('address-request');
    respond(session, 'Two-storey semi');
    const r = respond(session, 'Actually the address is 22 Station Road, Sidcup, not 14 High Street');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q7 — "I DON'T KNOW" HANDLED GRACEFULLY
// ─────────────────────────────────────────────────────────────────────────────

describe('Q7 — "I don\'t know" handled gracefully', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('responds to "I don\'t know the storeys" with a brief explanation and moves on', () => {
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    setAddress(session, '14 High Street, Sidcup');
    session.askedFields.add('address-request');
    const r = respond(session, 'I don\'t know how many storeys it is');
    assertNotRobotic(r);
    assertNotEmpty(r);
    // Should not punish the customer
    expect(r.toLowerCase()).not.toMatch(/you must|you need to|required|mandatory/);
    // Should explain briefly why it matters or reassure
    expect(r.toLowerCase()).toMatch(/no problem|that'?s fine|no worries|okay|we can/);
  });

  it('responds to "I don\'t know the roof type" gracefully', () => {
    respond(session, 'I need scaffolding for a roof replacement in Bromley');
    setAddress(session, '8 Park Road, Bromley');
    session.askedFields.add('address-request');
    respond(session, 'Two-storey semi-detached');
    const r = respond(session, 'I\'m not sure what type of roof it is');
    assertNotRobotic(r);
    assertNotEmpty(r);
    expect(r.toLowerCase()).not.toMatch(/you must|you need to|required/);
  });

  it('does not ask the same "I don\'t know" question again on the next turn', () => {
    respond(session, 'I need scaffolding for rendering in Dartford');
    setAddress(session, '5 Market Street, Dartford');
    session.askedFields.add('address-request');
    // Provide storeys so the Brain asks about elevations next
    respond(session, 'It\'s a two-storey terraced house');
    // Now the Brain should be asking about elevations — say "I don't know"
    respond(session, 'I don\'t know which sides need access');
    const r = respond(session, 'It\'s a terraced house');
    // Should not ask about elevations/access again — it's in dontKnowFields
    expect(r.toLowerCase()).not.toMatch(/which sides|which elevation|what sides/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q8 — CUSTOMER QUESTIONS ANSWERED AND JOB RETAINED
// ─────────────────────────────────────────────────────────────────────────────

describe('Q8 — Customer questions answered, job retained', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('answers "how long does erection take?" and does not lose the job context', () => {
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    setAddress(session, '14 High Street, Sidcup');
    session.askedFields.add('address-request');
    const r = respond(session, 'How long does it take to put the scaffold up?');
    assertNotRobotic(r);
    assertNotEmpty(r);
    // Should give a real answer about erection time
    expect(r.toLowerCase()).toMatch(/day|half|hour|time|erect/);
    // Work type should still be known
    expect(session.work).toBe('roof-replacement');
  });

  it('answers "do you need planning permission?" correctly', () => {
    respond(session, 'I need scaffolding for a loft conversion in Chislehurst');
    setAddress(session, '3 Manor Park Road, Chislehurst');
    session.askedFields.add('address-request');
    const r = respond(session, 'Do I need planning permission for the scaffolding?');
    assertNotRobotic(r);
    expect(r.toLowerCase()).toMatch(/planning|permission|council/);
  });

  it('answers "how far from the wall?" correctly', () => {
    respond(session, 'I need scaffolding for rendering in Bromley');
    setAddress(session, '8 Park Road, Bromley');
    session.askedFields.add('address-request');
    const r = respond(session, 'How far does the scaffold sit from the wall?');
    assertNotRobotic(r);
    expect(r.toLowerCase()).toMatch(/mm|clearance|gap|wall|200|300/);
  });

  it('answers a contact request with the phone number', () => {
    respond(session, 'I need scaffolding for a chimney repair in Bexley');
    const r = respond(session, 'Can I speak to someone directly?');
    expect(r).toContain(PHONE);
    assertNotRobotic(r);
  });

  it('answers "what\'s your phone number?" with the phone number', () => {
    const r = respond(session, 'What\'s your phone number?');
    expect(r).toContain(PHONE);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Q9 — RUDE / FRUSTRATED CUSTOMERS TREATED WITH PATIENCE
// ─────────────────────────────────────────────────────────────────────────────

describe('Q9 — Rude / frustrated customers treated with patience', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('handles impatience without becoming defensive', () => {
    respond(session, 'I need scaffolding for a roof replacement in Orpington');
    const r = respond(session, 'This is taking forever, just give me a price already');
    assertNotRobotic(r);
    assertNotEmpty(r);
    // Should not mirror the frustration
    expect(r.toLowerCase()).not.toMatch(/i('m| am) sorry you feel that way/);
    expect(r.toLowerCase()).not.toMatch(/i understand your frustration/);
  });

  it('handles rudeness without losing the job context', () => {
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    const r = respond(session, 'Why do you need to know all this? Just give me a bloody quote');
    assertNotRobotic(r);
    assertNotEmpty(r);
    expect(session.work).toBe('roof-replacement');
  });

  it('handles a threatening message without crashing or hallucinating', () => {
    const r = respond(session, 'If you don\'t give me a price right now I\'m going to leave a terrible review');
    assertNotRobotic(r);
    assertNotEmpty(r);
    // Should not invent a price
    expect(r).not.toMatch(/£\d+/);
  });

  it('handles complete nonsense without crashing', () => {
    const r = respond(session, 'asdfghjkl qwerty zxcvbnm 12345');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });

  it('handles an empty-ish message gracefully', () => {
    const r = respond(session, '...');
    assertNotRobotic(r);
    assertNotEmpty(r);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// MULTI-TURN JOURNEY — COMPLETE PATH TO PRICING INVITATION
// ─────────────────────────────────────────────────────────────────────────────

describe('Multi-turn journey — complete path to pricing invitation', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('reaches a pricing invitation after a realistic conversation', () => {
    // Turn 1 — work type
    const r1 = respond(session, 'I need scaffolding for a full roof replacement in Sidcup');
    assertNotRobotic(r1);
    assertNotEmpty(r1);

    // Simulate address being set (as the component does after address finder)
    setAddress(session, '14 High Street, Sidcup, DA14 6EB');
    session.askedFields.add('address-request');

    // Turn 2 — property details
    const r2 = respond(session, 'It\'s a two-storey semi-detached house');
    assertNotRobotic(r2);
    assertSingleQuestion(r2);

    // Turn 3 — elevations
    const r3 = respond(session, 'Front and rear elevations');
    assertNotRobotic(r3);
    assertSingleQuestion(r3);

    // Turn 4 — access
    const r4 = respond(session, 'There\'s side access on the left');
    assertNotRobotic(r4);
    assertSingleQuestion(r4);

    // Turn 5 — dimensions / specific info
    const r5 = respond(session, 'No specific issues, straightforward job');
    assertNotRobotic(r5);
    assertNotEmpty(r5);

    // By this point the session should have enough for a quotation
    expect(session.work).toBe('roof-replacement');
    expect(session.scope.storeys).toBe('two');
    expect(session.scope.buildingType).not.toBe('unknown');
  });

  it('never asks the same question twice across a full journey', () => {
    const questions: string[] = [];

    const r1 = respond(session, 'I need scaffolding for rendering in Bromley');
    questions.push(r1);

    setAddress(session, '8 Park Road, Bromley, BR1 1AA');
    session.askedFields.add('address-request');

    const r2 = respond(session, 'Two-storey semi-detached');
    questions.push(r2);

    const r3 = respond(session, 'Front elevation only');
    questions.push(r3);

    const r4 = respond(session, 'Side access available');
    questions.push(r4);

    const r5 = respond(session, 'No access issues');
    questions.push(r5);

    // Extract question sentences from each response
    const questionSentences = questions
      .flatMap(r => r.split(/[.!]/).filter(s => s.includes('?')))
      .map(s => s.trim().toLowerCase());

    // Check for duplicates
    const seen = new Set<string>();
    for (const q of questionSentences) {
      if (q.length < 10) continue; // skip trivial fragments
      expect(seen.has(q), `Duplicate question asked: "${q}"`).toBe(false);
      seen.add(q);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// MULTI-FACT FIRST MESSAGE
// ─────────────────────────────────────────────────────────────────────────────

describe('Multi-fact first message', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('captures all facts from a rich first message', () => {
    respond(session, 'I need scaffolding for a full roof replacement on my two-storey semi-detached house in Sidcup — front and rear elevations, side access on the left');
    expect(session.work).toBe('roof-replacement');
    expect(session.scope.storeys).toBe('two');
    expect(session.scope.buildingType).not.toBe('unknown');
  });

  it('does not ask for facts already given in the first message', () => {
    respond(session, 'Roof replacement, two-storey semi, front and rear, Bromley');
    setAddress(session, '8 Park Road, Bromley');
    session.askedFields.add('address-request');
    const r = respond(session, 'Side access on the right');
    // Should not ask about storeys or building type — already known
    expect(r.toLowerCase()).not.toMatch(/how many storey/);
    expect(r.toLowerCase()).not.toMatch(/what type of (house|property|building)/);
  });

  it('response to a rich first message is concise — not a long list', () => {
    const r = respond(session, 'I need scaffolding for a full roof replacement on my two-storey semi-detached house in Sidcup — front and rear elevations, side access on the left');
    expect(r.length).toBeLessThan(400);
    assertNotRobotic(r);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// EMERGENCY / RISK RESPONSES
// ─────────────────────────────────────────────────────────────────────────────

describe('Emergency / risk responses', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('responds to storm damage urgently with the phone number', () => {
    const r = respond(session, 'Part of my roof has collapsed in the storm and there\'s a risk of more falling');
    assertNotRobotic(r);
    assertNotEmpty(r);
    // Should include contact details for urgent situations
    expect(r).toContain(PHONE);
  });

  it('does not invent a price for an emergency', () => {
    const r = respond(session, 'Emergency — scaffold has collapsed and someone might be hurt');
    expect(r).not.toMatch(/£\d+/);
    assertNotEmpty(r);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// CONTACT INTENT
// ─────────────────────────────────────────────────────────────────────────────

describe('Contact intent', () => {
  let session: ConversationSession;
  beforeEach(() => { session = createConversation(false, null); });

  it('gives the phone number when asked to call', () => {
    const r = respond(session, 'Can someone give me a call?');
    expect(r).toContain(PHONE);
    assertNotRobotic(r);
  });

  it('gives the phone number when asked for WhatsApp', () => {
    const r = respond(session, 'Can I WhatsApp you?');
    expect(r).toContain(PHONE);
    assertNotRobotic(r);
  });

  it('gives the phone number when asked to speak to someone', () => {
    const r = respond(session, 'I\'d like to speak to a real person please');
    expect(r).toContain(PHONE);
    assertNotRobotic(r);
  });

  it('gives the phone number when asked mid-conversation', () => {
    respond(session, 'I need scaffolding for a roof replacement in Sidcup');
    const r = respond(session, 'Actually, could I just call you instead?');
    expect(r).toContain(PHONE);
    assertNotRobotic(r);
  });
});
