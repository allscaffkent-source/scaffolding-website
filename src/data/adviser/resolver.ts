/**
 * Universal Adviser — Resolver
 *
 * Deterministic, dependency-free resolution engine.
 * No external AI. No new npm packages. No new routes.
 *
 * Resolution pipeline:
 *   1. Normalise input (full pipeline: typo correction, abbreviation expansion,
 *      punctuation stripping, whitespace collapse)
 *   2. Detect context signals (who the customer is / what their project is)
 *   3. Match location terms → AdviserLocation (fuzzy, length-ranked)
 *   4. Match intent phrases → Intent (fuzzy, score-ranked)
 *   5. Merge context signals with intent contextTags
 *   6. Build trade/sector page suggestions from context signals
 *   7. Determine status and return AdviserResult
 *
 * Fuzzy matching handles:
 *   - Common misspellings and typos
 *   - Abbreviations and shorthand (scaff, EWI, PV, RSJ, HVAC, etc.)
 *   - Singular/plural differences
 *   - Edit distance ≤1 for short tokens (≤8 chars)
 *   - Natural customer phrasing via expansion rules
 */

import { intents } from './intents';
import { allAdviserLocations } from './locations';
import { clarifications } from './clarifications';
import { contextSignalRules } from './context-signals';
import { normalise, phraseScore, termScore } from './normalise';
import type {
  AdviserResult,
  AdviserLocation,
  Intent,
  ContextSignal,
  TradeRef,
  ServiceRef,
} from './types';

// ─── LOCATION MATCH ──────────────────────────────────────────────────────────

/**
 * Returns the best-matching location for the input, or null.
 * Uses fuzzy term scoring — prefers longer/more-specific matches.
 * Town entries are preferred over region hub entries: hub scores are
 * penalised by 5 points so a town name always beats a region name of
 * equal or slightly greater raw length.
 */
export function matchLocation(input: string): AdviserLocation | null {
  // Strip any location name that is explicitly negated — "not Dartford",
  // "not in Maidstone" — so the negated town doesn't win the scoring race
  // against the affirmed one. We do this on the raw input before normalising
  // so that multi-word town names (e.g. "Tunbridge Wells") are also stripped.
  // eslint-disable-next-line security/detect-unsafe-regex
  const stripped = input.replace(/\bnot\s+(?:in\s+)?([A-Z][a-zA-Z\s,]+?)(?=[.,!?]|$|\s+(?:not|and|but|or|I|we|the|it|my|our))/g, ' ');

  const norm = normalise(stripped);
  let best: AdviserLocation | null = null;
  let bestScore = 0;

  for (const loc of allAdviserLocations) {
    // Region hubs: url === hubUrl (they are their own hub)
    const isHub = loc.url === loc.hubUrl;
    // Penalise hub entries so specific towns win on tie or near-tie
    const hubPenalty = isHub ? 5 : 0;

    for (const term of loc.terms) {
      const raw = termScore(norm, term);
      if (raw === 0) continue;
      const score = raw - hubPenalty;
      if (score > bestScore) {
        best = loc;
        bestScore = score;
      }
    }
  }
  return best;
}

// ─── INTENT MATCH ────────────────────────────────────────────────────────────

/**
 * Returns the best-matching intent for the input, or null.
 * Uses fuzzy phrase scoring — prefers longer/more-specific matches.
 */
export function matchIntent(input: string): Intent | null {
  const norm = normalise(input);
  let best: Intent | null = null;
  let bestScore = 0;

  // Minimum score gate: the matched phrase must be substantial relative to
  // the ORIGINAL input (before normalisation). The normaliser expands synonyms
  // which inflates the token count artificially — using the normalised count
  // would make the threshold too aggressive for legitimate short inputs like
  // "fascia soffit gutters" (which expands to 17 tokens after normalisation).
  //
  // Use the ORIGINAL input token count as the basis for the threshold.
  // For inputs longer than 4 original tokens, require score >= inputTokenCount * 2.
  // This means:
  //   - 5-token input: score >= 10 (roughly a 2-word exact phrase)
  //   - 8-token input: score >= 16 (roughly a 3-word exact phrase)
  //   - 12-token input: score >= 24 (roughly a 4-word exact phrase)
  //
  // Short inputs (<=4 original tokens) keep the existing threshold of 4
  // so normal short messages like "roof repair" still match.
  //
  // This prevents short phrases matching long nonsense strings via fuzzy
  // edit-distance while allowing legitimate technical inputs to match.
  const originalTokenCount = input.trim().split(/\s+/).filter(Boolean).length;
  const minScore = originalTokenCount > 4 ? Math.max(4, originalTokenCount * 2) : 4;

  for (const intent of intents) {
    for (const phrase of intent.phrases) {
      const score = phraseScore(norm, phrase);
      if (score > bestScore) {
        best = intent;
        bestScore = score;
      }
    }
  }

  // Reject the match if it doesn't clear the minimum threshold
  if (bestScore < minScore) return null;

  return best;
}

// ─── CONTEXT SIGNAL DETECTION ────────────────────────────────────────────────

/**
 * Detects all customer/trade context signals from the normalised input.
 * Returns signals in confidence order (high first).
 */
function detectContextSignals(normInput: string): ContextSignal[] {
  const detected: ContextSignal[] = [];
  const seenTags = new Set<string>();

  for (const rule of contextSignalRules) {
    if (seenTags.has(rule.tag)) continue;
    for (const phrase of rule.phrases) {
      if (normInput.includes(phrase)) {
        detected.push({ tag: rule.tag, confidence: rule.confidence });
        seenTags.add(rule.tag);
        break;
      }
    }
  }

  // Sort: high confidence first
  return detected.sort((a, b) =>
    a.confidence === b.confidence ? 0 : a.confidence === 'high' ? -1 : 1
  );
}

/**
 * Builds trade/sector page suggestions from detected context signals.
 * Deduplicates by URL. Limits to 4 suggestions to avoid overwhelming the UI.
 */
function buildTradeUrls(signals: ContextSignal[]): TradeRef[] {
  const seen = new Set<string>();
  const result: TradeRef[] = [];

  for (const signal of signals) {
    const rule = contextSignalRules.find(r => r.tag === signal.tag);
    if (!rule) continue;
    for (const page of rule.tradePages) {
      if (!seen.has(page.url) && result.length < 4) {
        seen.add(page.url);
        result.push({ ...page, reason: signal.tag });
      }
    }
  }
  return result;
}

/**
 * Merges intent contextTags with detected signals.
 * Intent tags that aren't already detected are added as medium-confidence signals.
 * This ensures intent-implied context (e.g. 'roofer' on a roofing intent) is
 * surfaced even when the customer didn't explicitly identify themselves.
 */
function mergeIntentContext(
  signals: ContextSignal[],
  intent: Intent | null
): ContextSignal[] {
  if (!intent) return signals;

  const seenTags = new Set(signals.map(s => s.tag));
  const merged = [...signals];

  for (const tag of intent.contextTags) {
    if (!seenTags.has(tag)) {
      merged.push({ tag, confidence: 'medium' });
      seenTags.add(tag);
    }
  }
  return merged;
}

// ─── LOCATION-SPECIFIC SERVICE OVERRIDES ─────────────────────────────────────

/**
 * For certain high-value intent+location combinations, a dedicated
 * location-specific service page exists (e.g. /emergency-scaffolding-kent).
 *
 * Format: `${intentId}:${region}` → url
 * All URLs must be existing routes.
 */
const locationServiceOverrides: Record<string, string> = {
  'emergency:Kent':                      '/emergency-scaffolding-kent',
  'emergency:South East London':         '/emergency-scaffolding-south-east-london',
  'emergency:Surrey':                    '/emergency-scaffolding-surrey',
  'emergency:Essex & Thurrock':          '/emergency-scaffolding-essex',
  'chimney:Kent':                        '/chimney-scaffolding-kent',
  'chimney:Surrey':                      '/chimney-scaffolding-surrey',
  'chimney:Essex & Thurrock':            '/chimney-scaffolding-essex',
  'domestic-general:Kent':              '/domestic-scaffolding-kent',
  'domestic-general:South East London': '/domestic-scaffolding-south-east-london',
  'domestic-general:Surrey':            '/domestic-scaffolding-surrey',
  'domestic-general:Essex & Thurrock':  '/domestic-scaffolding-essex',
  'commercial-general:Kent':            '/commercial-scaffolding',
  'commercial-general:Surrey':          '/commercial-scaffolding-surrey',
  'commercial-general:Essex & Thurrock':'/commercial-scaffolding-essex',
  'scaffolding-hire:Kent':              '/scaffolding-hire-kent',
  'scaffolding-hire:Surrey':            '/scaffolding-hire-surrey',
  'scaffolding-hire:Essex & Thurrock':  '/scaffolding-hire-essex',
  'temporary-roof:Kent':                '/temporary-roof-systems-kent',
  'temporary-roof:Surrey':              '/temporary-roof-surrey',
  'temporary-roof:Essex & Thurrock':    '/temporary-roof-essex',
};

function getLocationServiceUrl(intentId: string, region: string): string | null {
  return locationServiceOverrides[`${intentId}:${region}`] ?? null;
}

// ─── EMPTY RESULT HELPERS ─────────────────────────────────────────────────────

function emptyResult(
  signals: ContextSignal[],
  tradeUrls: TradeRef[]
): AdviserResult {
  return {
    status: 'no-match',
    intent: null,
    location: null,
    primaryUrls: [],
    relatedUrls: [],
    locationUrl: null,
    clarification: null,
    locationPrompt: null,
    contextSignals: signals,
    tradeUrls,
  };
}

// ─── MAIN RESOLVE FUNCTION ────────────────────────────────────────────────────

/**
 * Main resolution function.
 * Call with raw customer input text.
 *
 * Returns a fully populated AdviserResult including:
 *   - Resolved intent and location
 *   - Primary and related service URLs
 *   - Location-specific service URL where available
 *   - Detected context signals (who the customer is)
 *   - Trade/sector page suggestions from context
 *   - Clarification question if intent is ambiguous
 *   - Location prompt if intent is known but location is not
 */
export function resolve(rawInput: string): AdviserResult {
  const norm = normalise(rawInput);

  // Detect context signals first — they inform everything else
  const rawSignals = detectContextSignals(norm);

  const location = matchLocation(rawInput);
  const intent   = matchIntent(rawInput);

  // Merge intent-implied context with explicitly detected signals
  const signals  = mergeIntentContext(rawSignals, intent);
  const tradeUrls = buildTradeUrls(signals);

  // ── No match at all ──────────────────────────────────────────────────────
  if (!intent && !location) {
    // Even with no intent/location, we may have context signals
    // (e.g. "I'm a roofer" with no location or specific work type)
    if (signals.length > 0 && tradeUrls.length > 0) {
      return {
        status: 'needs-clarification',
        intent: null,
        location: null,
        primaryUrls: tradeUrls.slice(0, 2).map<ServiceRef>(t => ({ label: t.label, url: t.url })),
        relatedUrls: [],
        locationUrl: null,
        clarification: {
          intentId: '__context-only__',
          question: 'What type of work do you need scaffolding for?',
          options: [
            { label: 'Roofing',      services: [{ label: 'Roofing Scaffolding',    url: '/roofing-scaffolding'    }] },
            { label: 'Chimney',      services: [{ label: 'Chimney Scaffolding',     url: '/chimney-scaffolding'    }] },
            { label: 'Extension',    services: [{ label: 'Extension Scaffolding',   url: '/extension-scaffolding'  }] },
            { label: 'Commercial',   services: [{ label: 'Commercial Scaffolding',  url: '/commercial-scaffolding' }] },
            { label: 'Emergency',    services: [{ label: 'Emergency Scaffolding',   url: '/emergency-scaffolding'  }] },
          ],
        },
        locationPrompt: null,
        contextSignals: signals,
        tradeUrls,
      };
    }
    return emptyResult(signals, tradeUrls);
  }

  // ── Intent needs clarification ───────────────────────────────────────────
  if (intent?.requiresClarification) {
    const clarification = clarifications.find(c => c.intentId === intent.id) ?? null;
    return {
      status: 'needs-clarification',
      intent,
      location,
      primaryUrls: intent.primaryServices,
      relatedUrls: intent.relatedServices,
      locationUrl: null,
      clarification,
      locationPrompt: null,
      contextSignals: signals,
      tradeUrls,
    };
  }

  // ── Intent found, no location ────────────────────────────────────────────
  if (intent && !location) {
    return {
      status: 'needs-location',
      intent,
      location: null,
      primaryUrls: intent.primaryServices,
      relatedUrls: intent.relatedServices,
      locationUrl: null,
      clarification: null,
      locationPrompt: 'Where is the project? We cover Kent, South East London, Central London, Essex & Thurrock, Surrey and West Sussex.',
      contextSignals: signals,
      tradeUrls,
    };
  }

  // ── Location only, no intent ─────────────────────────────────────────────
  if (!intent && location) {
    return {
      status: 'needs-clarification',
      intent: null,
      location,
      primaryUrls: [{ label: `Scaffolding in ${location.name}`, url: location.url }],
      relatedUrls: [],
      locationUrl: location.url,
      clarification: {
        intentId: '__location-only__',
        question: `What type of scaffolding do you need in ${location.name}?`,
        options: [
          { label: 'Domestic / house',  services: [{ label: 'Domestic Scaffolding',   url: '/domestic-scaffolding'   }] },
          { label: 'Roofing',           services: [{ label: 'Roofing Scaffolding',     url: '/roofing-scaffolding'    }] },
          { label: 'Commercial',        services: [{ label: 'Commercial Scaffolding',  url: '/commercial-scaffolding' }] },
          { label: 'Emergency',         services: [{ label: 'Emergency Scaffolding',   url: '/emergency-scaffolding'  }] },
        ],
      },
      locationPrompt: null,
      contextSignals: signals,
      tradeUrls,
    };
  }

  // ── Both intent and location resolved ────────────────────────────────────
  const locationServiceUrl = intent
    ? getLocationServiceUrl(intent.id, location!.region)
    : null;

  return {
    status: 'resolved',
    intent: intent!,
    location: location!,
    primaryUrls: intent!.primaryServices,
    relatedUrls: intent!.relatedServices,
    locationUrl: locationServiceUrl ?? location!.url,
    clarification: null,
    locationPrompt: null,
    contextSignals: signals,
    tradeUrls,
  };
}
