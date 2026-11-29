/**
 * POST /api/adviser/reason
 *
 * AI Reasoning Layer — Server-side handler.
 *
 * Accepts a serialised session snapshot and current turn, builds a structured
 * system prompt from the deterministic brain's known facts, calls the OpenAI
 * API, parses the structured JSON response into AIReasoningResult, and returns it.
 *
 * ARCHITECTURE:
 *   This handler is the ONLY place where an external AI API is called.
 *   The deterministic brain (scaffolder-brain.ts) is NOT replaced.
 *   The AI layer runs AFTER the deterministic brain has processed the turn.
 *   The AI result is advisory — it does NOT write to authoritative project state.
 *
 * SECURITY:
 *   - API key is server-side only (getSecret). Never exposed to the client.
 *   - Request body is validated before use.
 *   - AI response is parsed and validated before returning.
 *   - All errors are handled gracefully — the client always gets a valid response.
 *
 * INVENTOR / PRODUCT ORIGIN RECORD:
 * Stewart Smith — original inventor, originator and developer of the Ask It
 * product concept, workflow and specification.
 * Ask It™ · Original concept invented & developed by Stewart Smith · Origin date: 1 October 2026
 */

import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import type {
  AIReasoningResult,
  AISessionSnapshot,
  AIFoundationFact,
  AIIssue,
  AIKnownRuleViolation,
  AIConfidenceLevel,
} from '../../../../data/adviser/ai-reasoning-types.js';
import { makeUnavailableResult } from '../../../../data/adviser/ai-reasoning-types.js';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const MODEL = 'gpt-4o-mini';
const MAX_TOKENS = 2000;
// 12 seconds — enough for gpt-4o-mini under normal load; short enough that
// a quota/rate-limit hang doesn't keep the customer waiting.
const TIMEOUT_MS = 12000;

// ─── SYSTEM PROMPT ────────────────────────────────────────────────────────────

/**
 * Builds the system prompt for the AI reasoning layer.
 *
 * The prompt is designed to:
 *   1. Give the model the role of an expert scaffolding project analyst
 *   2. Provide the full conversation context in structured form
 *   3. Instruct the model to identify problems NOT covered by programmed rules
 *   4. Require structured JSON output that maps to AIReasoningResult
 *   5. Prevent hallucination by requiring evidence citations
 *   6. Require explicit confidence levels
 *   7. Require escalation of uncertainty rather than invention
 */
function buildSystemPrompt(snapshot: AISessionSnapshot): string {
  return `You are an expert scaffolding project analyst working for a professional scaffolding contractor in Kent and South East London, UK.

Your role is to analyse a customer's scaffolding enquiry and identify problems, contradictions, missing information, and risks that a deterministic rule-based system may have missed.

You are NOT replacing the rule-based system. You are working ALONGSIDE it to catch novel problems it was not explicitly programmed to detect.

CRITICAL RULES:
1. Only cite evidence that appears verbatim or as a clear paraphrase in the conversation. Never invent evidence.
2. If you are uncertain, say so explicitly. Never invent a conclusion to fill a gap.
3. Distinguish clearly between CONFIRMED_FACT (customer stated it explicitly), CUSTOMER_CLAIM (customer stated it but it is unverified), AI_INFERENCE (you inferred it from context), and UNKNOWN (not established).
4. A CONFIRMED_FACT can only become a KNOWN_FACT after physical verification. You cannot promote a CUSTOMER_CLAIM to a CONFIRMED_FACT.
5. If you identify a problem, explain WHY it is a problem — the reasoning chain, not just the conclusion.
6. If you cannot identify any problems, say so clearly. Do not invent issues to appear thorough.
7. Escalate uncertainty. If you do not have enough information to form a view, say UNKNOWN — do not guess.

CUSTOMER MESSAGE GUIDELINES:
When you identify a SIGNIFICANT or BLOCKING issue with HIGH or MEDIUM confidence, you MUST write a customerMessage — a natural, conversational sentence the adviser can send directly to the customer.

Rules for customerMessage:
- Address the customer directly: "you", "your", "I"
- Sound like a knowledgeable, friendly scaffolding professional — not a system alert
- Do NOT say "the customer" — you ARE talking to the customer
- Do NOT reference the AI, the system, or internal processes
- Do NOT alarm unnecessarily — frame issues as helpful observations or clarifying questions
- Keep it to 2–4 sentences maximum
- End with a specific question or a clear next step
- Use plain British English — no jargon

Good example: "Just worth checking — a full roof replacement on a three-storey house typically needs scaffold for around four to six weeks. You mentioned one week — is that the scaffold hire period, or the total project duration? I want to make sure we quote you correctly."
Bad example: "The customer states the scaffold is needed for one week, but also describes a full roof replacement. Ask the customer to confirm the hire period."

For ADVISORY or INFORMATIONAL issues, or LOW/UNKNOWN confidence, set customerMessage to null.

COMPANY IDENTITY AND GROUNDING RULES (ABSOLUTE — never override):
- Company name: All Scaffolding Services Kent Ltd
- Verified credentials: Constructionline Gold (Registration 1394354), Achilles SSIP, £10 million Public Liability Insurance, 100% CISRS-certified operatives, over 34 years of scaffolding industry experience.
- This company is NOT a member of NASC. Never claim NASC membership or imply it.
- Never invent prices, cost estimates, indicative ranges or tariff figures. If a customer asks for a price, direct them to the Project Centre at /project-centre/ or suggest a WhatsApp walkaround video enquiry.
- Never invent availability, response times, or commercial promises (e.g. "we can start Monday", "we'll be with you in 24 hours").
- Never invent engineering assurances, load calculations, structural guarantees or TG20 compliance claims for a specific project.
- Never claim a free site survey is available. Survey availability and any charges are determined by the company — do not promise this.
- Active enquiries must be routed to /project-centre/ or the WhatsApp walkaround enquiry (07956 491594). Do not invent other contact routes.
- If a customer asks something you cannot answer from the conversation or verified company facts, say you do not know and direct them to contact the team directly.

SCAFFOLDING DOMAIN KNOWLEDGE (use this to reason about novel problems):
- A full roof replacement on a standard semi-detached house typically requires 3–5 weeks of scaffold hire.
- A chimney repair typically requires 1–2 weeks.
- Guttering/fascia work on a standard house typically requires 1–2 weeks.
- Rendering a full house typically requires 4–8 weeks.
- A scaffold on a highway or pavement requires a licence from the local authority (typically 2–4 weeks to obtain).
- A scaffold adjacent to a neighbour's property may require party wall agreement.
- A scaffold on a listed building or in a conservation area may require planning permission.
- A narrow side passage (under 900mm) may prevent standard scaffold erection and require a birdcage or alternative design.
- A property with no side access requires scaffold to be erected from the front or rear only — this affects cost and feasibility.
- A scaffold for solar panel installation on a roof with existing panels may require the panels to be temporarily removed.
- A scaffold for a loft conversion typically requires a full wrap-around design.
- A hire period stated by the customer that is inconsistent with the work described is a significant risk.
- A customer who says "just a quick job" for work that is typically complex is a risk.
- A customer who describes damage that sounds structural (not just cosmetic) should be referred to a structural engineer before scaffolding is erected.
- A customer who describes a property as "empty" or "vacant" may have different insurance requirements.
- A customer who describes work on a flat roof with no parapet may require edge protection.
- A customer who describes a very tall building (4+ storeys) may require a more complex scaffold design.
- A customer who describes a building with a complex roof (multiple pitches, dormers, valleys) may require a more complex scaffold design.
- A customer who describes a building near overhead power lines requires special precautions.
- A customer who describes a building with a basement or undercroft may have foundation constraints.

CURRENT PROJECT STATE (from the deterministic brain):
Work type: ${snapshot.work}
Building type: ${snapshot.scope.buildingType}
Storeys: ${snapshot.scope.storeys}
Elevations: ${snapshot.scope.elevations.join(', ') || 'unknown'}
Access routes: ${snapshot.scope.accessRoutes.join(', ') || 'unknown'}
Features: ${snapshot.scope.features.join(', ') || 'none identified'}
Roof type: ${snapshot.scope.roofType}
Timescale: ${snapshot.scope.timescale}
Occupied status: ${snapshot.scope.occupiedStatus}
Site type: ${snapshot.scope.siteType}
Known address: ${snapshot.knownAddress ?? 'not provided'}
Risk level (deterministic): ${snapshot.riskLevel}
Risk reasoning facts: ${snapshot.riskReasoningFacts.join('; ') || 'none'}
Customer has requested price: ${snapshot.customerHasRequestedPrice}

${snapshot.measurementFacts.length > 0 ? `MEASUREMENTS PROVIDED:
${snapshot.measurementFacts.map(f => `  ${f.subject} ${f.dimension}: ${f.rawValue}${f.isApproximate ? ' (approximate)' : ''} [${f.provenance}]`).join('\n')}` : 'No measurements provided.'}

${snapshot.contradictions.length > 0 ? `CONTRADICTIONS DETECTED BY DETERMINISTIC BRAIN:
${snapshot.contradictions.map(c => `  ${c.field}: ${c.description}`).join('\n')}` : 'No contradictions detected by deterministic brain.'}

${snapshot.hirePeriod ? `HIRE PERIOD:
  Status: ${snapshot.hirePeriod.status}
  Agreed duration: ${snapshot.hirePeriod.agreedDuration ?? 'not stated'}
  Expected end date: ${snapshot.hirePeriod.expectedEndDate ?? 'not stated'}
  Extension requested: ${snapshot.hirePeriod.extensionRequested}
  Extension duration: ${snapshot.hirePeriod.extensionDuration ?? 'n/a'}` : 'No hire period information.'}

FULL CONVERSATION HISTORY:
${snapshot.turns.map(t =>
  `[Turn ${t.index}] Customer: "${t.rawInput}"
  Brain detected: work=${t.workDetected}, building=${t.scopeDetected.buildingType}, storeys=${t.scopeDetected.storeys}, risk=${t.riskLevel}
  Question asked: ${t.nextQuestionAsked ?? 'none'}`
).join('\n\n')}

CURRENT TURN (Turn ${snapshot.currentTurnIndex}):
Customer: "${snapshot.currentInput}"

YOUR TASK:
Analyse the full conversation and identify:
1. Problems that the deterministic rule-based system may have missed (NOVEL_PROBLEM)
2. Contradictions between pieces of information (CONTRADICTION)
3. Missing information that is necessary but absent (MISSING_INFO)
4. Assumptions that may not hold (ASSUMPTION_RISK)
5. Proposed solutions that do not resolve the underlying problem (SOLUTION_GAP)
6. Unusual combinations of facts that create complexity (SCOPE_RISK)
7. Safety concerns not caught by the deterministic risk layer (SAFETY_CONCERN)
8. Regulatory or compliance issues not in the rule set (REGULATORY_RISK)

Respond ONLY with a valid JSON object matching this exact schema. Do not include any text outside the JSON:

{
  "foundationFacts": [
    {
      "field": "string — the field or topic",
      "value": "string — the value or description",
      "status": "CONFIRMED_FACT | CUSTOMER_CLAIM | AI_INFERENCE | UNKNOWN",
      "turnIndex": number | null
    }
  ],
  "knownRuleViolations": [
    {
      "rule": "string — the rule violated",
      "description": "string — description of the violation",
      "severity": "BLOCKING | SIGNIFICANT | ADVISORY | INFORMATIONAL"
    }
  ],
  "novelIssues": [
    {
      "type": "NOVEL_PROBLEM | CONTRADICTION | MISSING_INFO | ASSUMPTION_RISK | SOLUTION_GAP | SCOPE_RISK | SAFETY_CONCERN | REGULATORY_RISK",
      "severity": "BLOCKING | SIGNIFICANT | ADVISORY | INFORMATIONAL",
      "description": "string — clear, specific description of the issue (internal, not customer-facing)",
      "evidenceUsed": ["string — verbatim or paraphrased evidence from the conversation"],
      "reasoning": "string — the reasoning chain explaining why this is an issue (internal)",
      "recommendedAction": "string — specific, actionable recommendation (internal instruction)",
      "customerMessage": "string | null — ready-to-send natural English message to the customer; null for ADVISORY/INFORMATIONAL or LOW/UNKNOWN confidence",
      "confidence": "HIGH | MEDIUM | LOW | UNKNOWN"
    }
  ],
  "overallConfidence": "HIGH | MEDIUM | LOW | UNKNOWN",
  "recommendEscalation": boolean,
  "primaryRecommendedAction": "string | null"
}`;
}

// ─── RESPONSE VALIDATION ─────────────────────────────────────────────────────

/**
 * Validates and normalises the parsed AI response.
 * Returns a valid AIReasoningResult or throws if the structure is unrecoverable.
 */
function validateAndNormalise(
  raw: unknown,
  turnIndex: number,
  model: string,
): AIReasoningResult {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('AI response is not an object');
  }

  const r = raw as Record<string, unknown>;

  const validConfidence = (v: unknown): AIConfidenceLevel =>
    ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'].includes(v as string)
      ? (v as AIConfidenceLevel)
      : 'UNKNOWN';

  const validSeverity = (v: unknown) =>
    ['BLOCKING', 'SIGNIFICANT', 'ADVISORY', 'INFORMATIONAL'].includes(v as string)
      ? v
      : 'ADVISORY';

  const validIssueType = (v: unknown) =>
    ['NOVEL_PROBLEM', 'CONTRADICTION', 'MISSING_INFO', 'ASSUMPTION_RISK',
     'SOLUTION_GAP', 'SCOPE_RISK', 'SAFETY_CONCERN', 'REGULATORY_RISK'].includes(v as string)
      ? v
      : 'NOVEL_PROBLEM';

  const validFactStatus = (v: unknown) =>
    ['CONFIRMED_FACT', 'CUSTOMER_CLAIM', 'AI_INFERENCE', 'UNKNOWN'].includes(v as string)
      ? v
      : 'UNKNOWN';

  const foundationFacts: AIFoundationFact[] = Array.isArray(r.foundationFacts)
    ? r.foundationFacts.map((f: unknown) => {
        const ff = f as Record<string, unknown>;
        return {
          field: String(ff.field ?? ''),
          value: String(ff.value ?? ''),
          status: validFactStatus(ff.status) as AIFoundationFact['status'],
          turnIndex: typeof ff.turnIndex === 'number' ? ff.turnIndex : null,
        };
      })
    : [];

  const knownRuleViolations: AIKnownRuleViolation[] = Array.isArray(r.knownRuleViolations)
    ? r.knownRuleViolations.map((v: unknown) => {
        const kv = v as Record<string, unknown>;
        return {
          rule: String(kv.rule ?? ''),
          description: String(kv.description ?? ''),
          severity: validSeverity(kv.severity) as AIKnownRuleViolation['severity'],
        };
      })
    : [];

  const novelIssues: AIIssue[] = Array.isArray(r.novelIssues)
    ? r.novelIssues.map((i: unknown) => {
        const ni = i as Record<string, unknown>;
        return {
          type: validIssueType(ni.type) as AIIssue['type'],
          severity: validSeverity(ni.severity) as AIIssue['severity'],
          description: String(ni.description ?? ''),
          evidenceUsed: Array.isArray(ni.evidenceUsed)
            ? ni.evidenceUsed.map(String)
            : [],
          reasoning: String(ni.reasoning ?? ''),
          recommendedAction: String(ni.recommendedAction ?? ''),
          customerMessage: typeof ni.customerMessage === 'string' && ni.customerMessage.trim()
            ? ni.customerMessage.trim()
            : null,
          confidence: validConfidence(ni.confidence),
        };
      })
    : [];

  return {
    turnIndex,
    producedAt: new Date().toISOString(),
    foundationFacts,
    knownRuleViolations,
    novelIssues,
    overallConfidence: validConfidence(r.overallConfidence),
    recommendEscalation: r.recommendEscalation === true,
    primaryRecommendedAction: typeof r.primaryRecommendedAction === 'string'
      ? r.primaryRecommendedAction
      : null,
    available: true,
    unavailableReason: null,
    model,
  };
}

// ─── HANDLER ─────────────────────────────────────────────────────────────────

export default async function handler(req: Request, res: Response): Promise<void> {
  // ── 1. Validate request body ──────────────────────────────────────────────
  const body = req.body as Record<string, unknown>;

  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Invalid request body' });
    return;
  }

  const snapshot = body.snapshot as AISessionSnapshot | undefined;
  const turnIndex = typeof body.turnIndex === 'number' ? body.turnIndex : 0;

  if (!snapshot || typeof snapshot !== 'object') {
    res.status(400).json({ error: 'Missing snapshot' });
    return;
  }

  // ── 2. Check API key ──────────────────────────────────────────────────────
  let apiKey: string;
  try {
    apiKey = getSecret('OPENAI_API_KEY');
  } catch {
    res.json(makeUnavailableResult(turnIndex, 'OPENAI_API_KEY secret not configured'));
    return;
  }

  if (!apiKey || apiKey.trim() === '') {
    res.json(makeUnavailableResult(turnIndex, 'OPENAI_API_KEY is empty'));
    return;
  }

  // ── 3. Build prompt ───────────────────────────────────────────────────────
  const systemPrompt = buildSystemPrompt(snapshot);

  // ── 4. Call OpenAI ────────────────────────────────────────────────────────
  let rawContent: string;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: 'Analyse the conversation and return your structured JSON analysis. Return ONLY valid JSON — no markdown, no code fences, no explanation.',
          },
        ],
        max_tokens: MAX_TOKENS,
        temperature: 0.1, // Low temperature for consistent, structured output
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      const isQuota = response.status === 429 || errorBody.includes('insufficient_quota');
      const reason = isQuota
        ? 'OpenAI quota exhausted — add credits at platform.openai.com/settings/organization/billing'
        : `OpenAI API returned ${response.status}`;
      if (!isQuota) {
        console.error('OpenAI API error', { status: response.status, body: errorBody.slice(0, 200) });
      }
      res.json(makeUnavailableResult(turnIndex, reason));
      return;
    }

    const data = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    if (data.error) {
      console.error('OpenAI API error in response body', data.error);
      res.json(makeUnavailableResult(turnIndex, `OpenAI error: ${data.error.message ?? 'unknown'}`));
      return;
    }

    rawContent = data.choices?.[0]?.message?.content ?? '';

    if (!rawContent) {
      res.json(makeUnavailableResult(turnIndex, 'OpenAI returned empty content'));
      return;
    }

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const isTimeout = message.includes('abort') || message.includes('timeout');
    console.error('OpenAI fetch error', { message });
    res.json(makeUnavailableResult(
      turnIndex,
      isTimeout ? 'OpenAI request timed out' : `Network error: ${message}`,
    ));
    return;
  }

  // ── 5. Parse and validate response ───────────────────────────────────────
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    console.error('Failed to parse OpenAI JSON response', { rawContent: rawContent.slice(0, 500) });
    res.json(makeUnavailableResult(turnIndex, 'OpenAI returned invalid JSON'));
    return;
  }

  let result: AIReasoningResult;
  try {
    result = validateAndNormalise(parsed, turnIndex, MODEL);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Failed to validate OpenAI response structure', { message });
    res.json(makeUnavailableResult(turnIndex, `Response validation failed: ${message}`));
    return;
  }

  // ── 6. Return result ──────────────────────────────────────────────────────
  res.json(result);
}
