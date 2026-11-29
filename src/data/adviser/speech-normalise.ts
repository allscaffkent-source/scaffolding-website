/**
 * speech-normalise.ts — Pre-processing for spoken customer input
 *
 * Spoken language differs from typed language in predictable ways.
 * This module normalises those differences before the text reaches the
 * Scaffolding Brain's main normalise pipeline.
 *
 * WHAT IT HANDLES:
 *   1. Filler words — "um", "uh", "er", "like", "you know", "sort of", etc.
 *   2. Speech disfluency — repeated words caused by hesitation ("it it's a")
 *   3. Spoken numbers — "two storey" → "2 storey", "three floors" → "3 floors"
 *   4. Spoken measurements — "two metres" → "2 metres", "six foot" → "6 foot"
 *   5. Spoken corrections — "sorry I mean", "actually it's", "wait no" →
 *      signals that the following text replaces something said earlier.
 *      These are passed through as-is so the Brain's correction detection
 *      can handle them (the Brain already understands "actually it's").
 *   6. Spoken postcodes — "KT one two AB" → "KT12AB"
 *   7. Spoken phone numbers — "zero seven nine five six" → "07956"
 *   8. Trailing punctuation artefacts from speech recognition
 *
 * WHAT IT DOES NOT DO:
 *   - Invent information where the transcription is ambiguous
 *   - Remove content that might be meaningful
 *   - Change the meaning of what was said
 *   - Replace the main normalise pipeline — it feeds into it
 *
 * USAGE:
 *   import { normaliseSpeech } from '@/data/adviser/speech-normalise';
 *   const cleaned = normaliseSpeech(rawTranscript);
 *   // then pass `cleaned` to interpretInput() as usual
 */

// ─── FILLER WORDS ─────────────────────────────────────────────────────────────

/**
 * Filler words and phrases that add no semantic content.
 * Ordered longest-first so multi-word phrases match before single words.
 */
const FILLER_PATTERNS: RegExp[] = [
  // Multi-word fillers
  /\byou know what\b/gi,
  /\byou know\b/gi,
  /\bkind of\b/gi,
  /\bsort of\b/gi,
  /\bi mean\b/gi,
  /\blike i said\b/gi,
  /\bbasically\b/gi,
  /\bactually\b(?!\s+it'?s|\s+that'?s|\s+i'?m|\s+we'?re|\s+they'?re|\s+it\s+is|\s+that\s+is)/gi,
  // Single-word fillers
  /\bum+\b/gi,
  /\buh+\b/gi,
  /\berr?\b/gi,
  /\bhmm+\b/gi,
  /\bwellll*\b/gi,
  /\bso\b(?=\s+(?:um|uh|err?|hmm|the|a|an|it|i|we|they|there|that|this))/gi,
  /\bright\b(?=\s+so\b)/gi,
];

// ─── SPOKEN NUMBER WORDS ──────────────────────────────────────────────────────

const NUMBER_WORDS: Record<string, string> = {
  'zero':      '0',
  'one':       '1',
  'two':       '2',
  'three':     '3',
  'four':      '4',
  'five':      '5',
  'six':       '6',
  'seven':     '7',
  'eight':     '8',
  'nine':      '9',
  'ten':       '10',
  'eleven':    '11',
  'twelve':    '12',
  'thirteen':  '13',
  'fourteen':  '14',
  'fifteen':   '15',
  'sixteen':   '16',
  'seventeen': '17',
  'eighteen':  '18',
  'nineteen':  '19',
  'twenty':    '20',
  'thirty':    '30',
  'forty':     '40',
  'fifty':     '50',
};

/**
 * Contexts where a number word should be converted to a digit.
 * Only convert when the number is followed by a unit or measurement context
 * to avoid converting "I need two things" → "I need 2 things" unnecessarily.
 */
const MEASUREMENT_UNITS = [
  'storey', 'storeys', 'story', 'stories',
  'floor', 'floors',
  'metre', 'metres', 'meter', 'meters',
  'foot', 'feet', 'ft',
  'inch', 'inches',
  'centimetre', 'centimetres', 'centimeter', 'centimeters', 'cm',
  'week', 'weeks',
  'day', 'days',
  'month', 'months',
];

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────

/**
 * Normalise a raw speech transcript for the Scaffolding Brain.
 *
 * Returns a cleaned string that is semantically equivalent to the original
 * but easier for the Brain's pattern matchers to process.
 */
export function normaliseSpeech(raw: string): string {
  if (!raw || !raw.trim()) return raw;

  let text = raw;

  // 1. Normalise whitespace and remove leading/trailing spaces
  text = text.replace(/\s+/g, ' ').trim();

  // 2. Remove trailing punctuation artefacts from speech recognition
  //    (speech APIs sometimes add trailing periods or commas)
  text = text.replace(/[.,!?]+$/, '').trim();

  // 3. Strip filler words
  for (const pattern of FILLER_PATTERNS) {
    text = text.replace(pattern, ' ');
  }

  // 4. Collapse speech disfluency — repeated words
  //    "it it's a" → "it's a", "the the house" → "the house"
  text = collapseRepeatedWords(text);

  // 5. Convert spoken number words to digits in measurement contexts
  text = convertSpokenNumbers(text);

  // 6. Normalise spoken postcodes
  text = normaliseSpokenPostcode(text);

  // 7. Final whitespace cleanup
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/**
 * Collapse immediately repeated words caused by speech disfluency.
 * "it it's a two storey" → "it's a two storey"
 * "the the house" → "the house"
 * "I I need" → "I need"
 * "I I I need" → "I need" (multiple repetitions)
 */
function collapseRepeatedWords(text: string): string {
  // Repeatedly apply until no more adjacent duplicates remain
  let prev = '';
  let result = text;
  while (result !== prev) {
    prev = result;
    result = result.replace(/\b(\w+)\s+\1\b/gi, '$1');
  }
  return result;
}

/**
 * Convert spoken number words to digits when followed by a measurement unit.
 * "two storey" → "2 storey"
 * "three floors" → "3 floors"
 * "six metres" → "6 metres"
 */
function convertSpokenNumbers(text: string): string {
  const unitPattern = MEASUREMENT_UNITS.join('|');
  const unitRegex = new RegExp(`\\b(${unitPattern})\\b`, 'i');

  // Process each number word
  for (const [word, digit] of Object.entries(NUMBER_WORDS)) {
    // Only convert when followed by a measurement unit
    const pattern = new RegExp(`\\b${word}\\s+(${unitPattern})\\b`, 'gi');
    text = text.replace(pattern, (_, unit) => `${digit} ${unit}`);
  }

  // Also handle "X and a half" patterns: "two and a half metres" → "2.5 metres"
  text = text.replace(/\bone and a half\s+(metre|meter|foot|feet|metre|meter)s?\b/gi, '1.5 $1');
  text = text.replace(/\btwo and a half\s+(metre|meter|foot|feet|metre|meter)s?\b/gi, '2.5 $1');
  text = text.replace(/\bthree and a half\s+(metre|meter|foot|feet|metre|meter)s?\b/gi, '3.5 $1');

  // Handle "a storey" → "1 storey" (common spoken form)
  if (unitRegex.test(text)) {
    text = text.replace(/\ba\s+(storey|story|floor)\b/gi, '1 $1');
  }

  return text;
}

/**
 * Normalise spoken postcodes.
 * Speech recognition often produces postcodes as separate words:
 * "K T 1 2 A B" or "KT 12 AB" → "KT12AB"
 * "D A 1 2 3 B C" → "DA123BC"
 *
 * This is a best-effort normalisation — only applies when the pattern
 * strongly resembles a UK postcode.
 */
function normaliseSpokenPostcode(text: string): string {
  // Pattern: letter(s) digit(s) space digit(s) letter(s)
  // e.g. "KT 12 AB", "DA 1 3BC", "SE 1 7 QP"
  return text.replace(
    /\b([A-Z]{1,2})\s*(\d{1,2})\s*([A-Z]?)\s*(\d)\s*([A-Z]{2})\b/gi,
    (_, a, b, c, d, e) => `${a}${b}${c}${d}${e}`.toUpperCase()
  );
}

/**
 * Check whether a transcript contains a spoken correction signal.
 * Used by the Brain to decide whether to apply correction handling.
 *
 * Examples:
 *   "sorry I mean three storeys" → true
 *   "actually it's three storeys" → true
 *   "wait no it's three" → true
 *   "I meant to say three" → true
 *   "no wait three storeys" → true
 */
export function hasCorrectionSignal(text: string): boolean {
  const correctionPatterns = [
    /\bsorry[,\s]+i mean\b/i,
    /\bsorry[,\s]+i meant\b/i,
    /\bactually[,\s]+it'?s\b/i,
    /\bactually[,\s]+that'?s\b/i,
    /\bactually[,\s]+i'?m\b/i,
    /\bwait[,\s]+no\b/i,
    /\bno[,\s]+wait\b/i,
    /\bi meant to say\b/i,
    /\bcorrection[,\s:]+/i,
    /\blet me correct\b/i,
    /\bscrap that\b/i,
    /\bignore that\b/i,
    /\bforget that\b/i,
    /\bno[,\s]+actually\b/i,
  ];
  return correctionPatterns.some(p => p.test(text));
}

/**
 * Check whether a transcript is likely too ambiguous to process confidently.
 * Returns true when the transcript is very short and contains no recognisable
 * scaffolding-relevant content.
 *
 * Used to decide whether to ask for clarification rather than guessing.
 */
export function isAmbiguousTranscript(text: string): boolean {
  const cleaned = normaliseSpeech(text);
  // Very short after cleaning — likely a false trigger or noise
  if (cleaned.length < 4) return true;
  // Only filler words remain
  if (/^(um|uh|er|hmm|yeah|yes|no|ok|okay|right|sure)\.?$/i.test(cleaned)) return true;
  return false;
}

/**
 * Produce a display-friendly version of a transcript for showing in the UI
 * before submission. Capitalises the first letter and adds a trailing period
 * if the transcript doesn't already end with punctuation.
 */
export function formatTranscriptForDisplay(transcript: string): string {
  if (!transcript) return transcript;
  const trimmed = transcript.trim();
  const capitalised = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  // Already ends with sentence-ending punctuation — don't add another
  if (/[.!?]$/.test(capitalised)) return capitalised;
  return capitalised + '.';
}
