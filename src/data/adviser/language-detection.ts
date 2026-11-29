/**
 * Language Detection for Ask It — Multilingual Customer Conversation
 *
 * Detects the customer's language from their input using Unicode script analysis
 * and common word patterns. No external API required.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * HONEST CAPABILITY STATEMENT
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Ask It is a RULE-BASED system. There is no AI model, no LLM, no translation
 * API, and no external language service connected to this runtime.
 *
 * WHAT THIS MEANS:
 *   - The Brain (scaffolder-brain.ts) is 100% English regex/keyword logic.
 *   - It cannot understand, translate, or respond in any language other than
 *     English.
 *   - Script detection (Unicode ranges) tells us WHAT script was used, not
 *     WHAT the customer said.
 *   - Latin-script detection (common word patterns) tells us WHICH language
 *     was likely used, not WHAT the customer meant.
 *
 * CAPABILITY TIERS:
 *
 *   TIER 1 — FULL SUPPORT (English only)
 *     The Brain processes English natively. All reasoning, fact extraction,
 *     risk assessment, address intelligence, and question logic work fully.
 *
 *   TIER 2 — PARTIAL EXTRACTION (Latin-script languages: French, German,
 *     Spanish, Italian, Dutch, Portuguese, Polish, Romanian)
 *     The Brain can extract SOME facts from shared vocabulary — numbers,
 *     place names, some cognates (e.g. "chimney" ≈ "cheminée", "roof" ≈
 *     "Dach"). This is unreliable and incomplete. The customer will not
 *     receive a full conversation experience.
 *
 *   TIER 3 — SCRIPT DETECTED, CONTENT OPAQUE (Japanese, Chinese, Korean,
 *     Arabic, Hindi, Punjabi, Bengali, Urdu, Russian, Thai, Hebrew, etc.)
 *     We know the script. We cannot extract any project facts. The Brain
 *     receives nothing useful.
 *
 *   TIER 4 — UNKNOWN
 *     Script and language cannot be determined.
 *
 * GRACEFUL FALLBACK:
 *   For all non-English input, Ask It responds warmly in the detected
 *   language (using canned phrases) with a polite, apologetic explanation
 *   that it works best in English, and offers the phone number and WhatsApp
 *   as alternatives. It does NOT repeatedly ask the customer to switch.
 *   It does NOT blame the customer. It does NOT pretend to understand.
 *
 * WHAT IS NOT SUPPORTED:
 *   - Full conversational understanding in any language other than English
 *   - Translation of customer input into English
 *   - Translation of Ask It responses into other languages
 *   - Genuine multilingual scaffolding conversations
 *   - Voice recognition in non-English languages (Web Speech API is
 *     browser-dependent; the Brain cannot process non-English transcripts)
 *
 * TO ADD GENUINE MULTILINGUAL SUPPORT:
 *   An external translation API (e.g. Google Translate, DeepL, Azure
 *   Translator) would be required to translate customer input to English
 *   before the Brain processes it, and translate Brain responses back.
 *   This is not currently connected.
 *
 * The WhatsApp output is ALWAYS English regardless of customer language.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type LanguageScript =
  | 'latin'
  | 'cjk'           // Chinese, Japanese (kanji), Korean (hanja)
  | 'hiragana'      // Japanese hiragana
  | 'katakana'      // Japanese katakana
  | 'hangul'        // Korean
  | 'arabic'        // Arabic, Urdu, Persian
  | 'devanagari'    // Hindi, Marathi, Nepali
  | 'cyrillic'      // Russian, Ukrainian, Bulgarian
  | 'bengali'       // Bengali
  | 'gurmukhi'      // Punjabi
  | 'thai'
  | 'hebrew'
  | 'georgian'
  | 'armenian'
  | 'unknown';

export type LanguageCode =
  | 'en'   // English
  | 'fr'   // French
  | 'es'   // Spanish
  | 'pt'   // Portuguese
  | 'pl'   // Polish
  | 'ro'   // Romanian
  | 'it'   // Italian
  | 'de'   // German
  | 'nl'   // Dutch
  | 'ja'   // Japanese
  | 'zh'   // Chinese (Mandarin/Cantonese)
  | 'ko'   // Korean
  | 'ar'   // Arabic
  | 'hi'   // Hindi
  | 'pa'   // Punjabi
  | 'ur'   // Urdu
  | 'bn'   // Bengali
  | 'ru'   // Russian
  | 'th'   // Thai
  | 'he'   // Hebrew
  | 'unknown';

export interface LanguageDetectionResult {
  /** ISO 639-1 language code, or 'unknown' */
  code: LanguageCode;
  /** Unicode script family */
  script: LanguageScript;
  /** Human-readable language name in English */
  nameEnglish: string;
  /**
   * Whether the Brain can process this language's input natively.
   * TRUE only for English. The Brain is a rule-based English system.
   */
  brainCanProcess: boolean;
  /**
   * Whether Ask It has canned phrases to respond in this language.
   * FALSE for all languages — Ask It cannot generate responses in other
   * languages. It can only use pre-written canned phrases for the graceful
   * fallback message.
   * @deprecated Use tier instead for capability decisions.
   */
  canRespond: boolean;
  /**
   * Capability tier — the honest assessment of what Ask It can do with
   * this language. See CapabilityTier for definitions.
   */
  tier: CapabilityTier;
  /** Confidence 0–1 */
  confidence: number;
}

// ─── Script detection ─────────────────────────────────────────────────────────

/** Unicode ranges for non-Latin scripts */
const SCRIPT_RANGES: Array<{ range: RegExp; script: LanguageScript }> = [
  { range: /[\u3040-\u309F]/, script: 'hiragana' },       // Hiragana
  { range: /[\u30A0-\u30FF]/, script: 'katakana' },       // Katakana
  { range: /[\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]/, script: 'cjk' }, // CJK Unified
  { range: /[\uAC00-\uD7AF\u1100-\u11FF]/, script: 'hangul' }, // Korean Hangul
  { range: /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/, script: 'arabic' }, // Arabic/Urdu/Persian
  { range: /[\u0900-\u097F]/, script: 'devanagari' },     // Hindi/Marathi
  { range: /[\u0400-\u04FF]/, script: 'cyrillic' },       // Russian/Ukrainian
  { range: /[\u0980-\u09FF]/, script: 'bengali' },        // Bengali
  { range: /[\u0A00-\u0A7F]/, script: 'gurmukhi' },       // Punjabi
  { range: /[\u0E00-\u0E7F]/, script: 'thai' },           // Thai
  { range: /[\u0590-\u05FF]/, script: 'hebrew' },         // Hebrew
  { range: /[\u10A0-\u10FF]/, script: 'georgian' },       // Georgian
  { range: /[\u0530-\u058F]/, script: 'armenian' },       // Armenian
];

function detectScript(text: string): LanguageScript {
  // Count characters per script
  const counts: Partial<Record<LanguageScript, number>> = {};
  for (const char of text) {
    for (const { range, script } of SCRIPT_RANGES) {
      if (range.test(char)) {
        counts[script] = (counts[script] ?? 0) + 1;
        break;
      }
    }
  }

  // Return the dominant non-Latin script if it accounts for >10% of chars
  const total = text.replace(/\s/g, '').length;
  if (total === 0) return 'latin';

  let dominant: LanguageScript = 'latin';
  let maxCount = 0;
  for (const [script, count] of Object.entries(counts) as [LanguageScript, number][]) {
    if (count > maxCount && count / total > 0.1) {
      maxCount = count;
      dominant = script;
    }
  }
  return dominant;
}

// ─── Latin-script language detection ─────────────────────────────────────────

/**
 * Common function words and patterns for Latin-script languages.
 * These are words unlikely to appear in English scaffolding conversations.
 * Ordered by specificity — more specific patterns first.
 */
const LATIN_LANGUAGE_PATTERNS: Array<{
  code: LanguageCode;
  nameEnglish: string;
  patterns: RegExp[];
  weight: number;
}> = [
  {
    code: 'fr',
    nameEnglish: 'French',
    weight: 1,
    patterns: [
      /\b(je|tu|il|elle|nous|vous|ils|elles|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|leur|leurs)\b/i,
      /\b(est|sont|avoir|être|faire|aller|vouloir|pouvoir|devoir|savoir)\b/i,
      /\b(le|la|les|un|une|des|du|de la|au|aux)\b/i,
      /\b(maison|toit|mur|fenêtre|porte|jardin|cheminée|gouttière|échafaudage|rénovation|façade|arrière|avant)\b/i,
      /\b(besoin|problème|dommage|réparation|travaux|devis|prix|environ|mètres|metres)\b/i,
      // Strong French-specific markers
      /\b(j'ai|j'ai besoin|c'est|n'est|qu'il|qu'elle|d'un|d'une|l'arrière|l'avant|l'échafaudage)\b/i,
      /[àâæçéèêëîïôœùûüÿ]/i,
    ],
  },
  {
    code: 'es',
    nameEnglish: 'Spanish',
    weight: 1,
    patterns: [
      /\b(yo|tú|él|ella|nosotros|vosotros|ellos|ellas|mi|tu|su|nuestro|vuestro)\b/i,
      /\b(es|son|estar|ser|tener|hacer|ir|querer|poder|deber|saber)\b/i,
      /\b(el|la|los|las|un|una|unos|unas|del|al)\b/i,
      /\b(casa|techo|pared|ventana|puerta|jardín|chimenea|canalón|andamio|renovación)\b/i,
      /\b(necesito|problema|daño|reparación|obras|presupuesto|precio)\b/i,
      /\b(muy|también|pero|porque|cuando|donde|como|qué|cómo|por qué)\b/i,
    ],
  },
  {
    code: 'pt',
    nameEnglish: 'Portuguese',
    weight: 1,
    patterns: [
      /\b(eu|tu|ele|ela|nós|vós|eles|elas|meu|minha|teu|tua|seu|sua|nosso|nossa)\b/i,
      /\b(é|são|estar|ser|ter|fazer|ir|querer|poder|dever|saber)\b/i,
      /\b(o|a|os|as|um|uma|uns|umas|do|da|dos|das|ao|à)\b/i,
      /\b(casa|telhado|parede|janela|porta|jardim|chaminé|calha|andaime|renovação)\b/i,
      /\b(preciso|problema|dano|reparo|obras|orçamento|preço)\b/i,
      /\b(muito|também|mas|porque|quando|onde|como|que|como|por que)\b/i,
    ],
  },
  {
    code: 'pl',
    nameEnglish: 'Polish',
    weight: 1,
    patterns: [
      /\b(ja|ty|on|ona|my|wy|oni|one|mój|moja|twój|twoja|jego|jej|nasz|wasza)\b/i,
      /\b(jest|są|mieć|być|robić|iść|chcieć|móc|wiedzieć)\b/i,
      /\b(dom|dach|ściana|okno|drzwi|ogród|komin|rynna|rusztowanie|remont)\b/i,
      /\b(potrzebuję|problem|uszkodzenie|naprawa|prace|wycena|cena)\b/i,
      /\b(bardzo|też|ale|bo|kiedy|gdzie|jak|co|dlaczego)\b/i,
      /[ąćęłńóśźż]/i,
    ],
  },
  {
    code: 'ro',
    nameEnglish: 'Romanian',
    weight: 1,
    patterns: [
      /\b(eu|tu|el|ea|noi|voi|ei|ele|meu|mea|tău|ta|său|sa|nostru|noastră)\b/i,
      /\b(este|sunt|a fi|a avea|a face|a merge|a vrea|a putea|a ști)\b/i,
      /\b(casă|acoperiș|perete|fereastră|ușă|grădină|coș|jgheab|schele|renovare)\b/i,
      /\b(am nevoie|problemă|daune|reparație|lucrări|deviz|preț)\b/i,
      /[ăâîșț]/i,
    ],
  },
  {
    code: 'de',
    nameEnglish: 'German',
    weight: 1,
    patterns: [
      /\b(ich|du|er|sie|wir|ihr|sie|mein|meine|dein|deine|sein|ihre|unser|euer)\b/i,
      /\b(ist|sind|haben|sein|machen|gehen|wollen|können|müssen|wissen)\b/i,
      /\b(das|die|der|ein|eine|einem|einer|des|dem|den)\b/i,
      /\b(haus|dach|wand|fenster|tür|garten|schornstein|dachrinne|gerüst|renovierung)\b/i,
      /\b(brauche|problem|schaden|reparatur|arbeiten|angebot|preis)\b/i,
      /[äöüß]/i,
    ],
  },
  {
    code: 'nl',
    nameEnglish: 'Dutch',
    weight: 1,
    patterns: [
      /\b(ik|jij|hij|zij|wij|jullie|zij|mijn|jouw|zijn|haar|ons|onze)\b/i,
      /\b(is|zijn|hebben|zijn|maken|gaan|willen|kunnen|moeten|weten)\b/i,
      /\b(het|de|een|van|voor|met|op|aan|in|bij)\b/i,
      /\b(huis|dak|muur|raam|deur|tuin|schoorsteen|goot|steiger|renovatie)\b/i,
      /\b(nodig|probleem|schade|reparatie|werkzaamheden|offerte|prijs)\b/i,
    ],
  },
  {
    code: 'it',
    nameEnglish: 'Italian',
    weight: 1,
    patterns: [
      /\b(io|tu|lui|lei|noi|voi|loro|mio|mia|tuo|tua|suo|sua|nostro|nostra)\b/i,
      /\b(è|sono|avere|essere|fare|andare|volere|potere|dovere|sapere)\b/i,
      /\b(il|la|i|le|un|una|del|della|dei|delle|al|alla)\b/i,
      /\b(casa|tetto|muro|finestra|porta|giardino|camino|grondaia|ponteggio|ristrutturazione)\b/i,
      /\b(ho bisogno|problema|danno|riparazione|lavori|preventivo|prezzo)\b/i,
      /\b(molto|anche|ma|perché|quando|dove|come|che|come|perché)\b/i,
    ],
  },
];

/**
 * Common English words that, when present in sufficient density, indicate the
 * text is English even if some words match another language's patterns.
 * These are high-frequency English function words and scaffolding vocabulary.
 */
const ENGLISH_SIGNALS = [
  /\b(i|i'm|i've|i'd|i'll|we|we're|we've|we'd|we'll|you|you're|you've|you'd|you'll|he|she|it|they|them|their|there|here|this|that|these|those)\b/i,
  /\b(the|a|an|and|or|but|not|no|yes|is|are|was|were|be|been|being|have|has|had|do|does|did|will|would|could|should|may|might|must|shall|can|need)\b/i,
  /\b(my|your|his|her|its|our|their|mine|yours|his|hers|ours|theirs)\b/i,
  /\b(scaffolding|scaffold|house|roof|wall|chimney|gutter|rendering|painting|repair|access|property|building|storey|floor|side|front|back|rear)\b/i,
  /\b(need|want|require|like|get|have|make|take|give|know|think|see|look|come|go|say|tell|ask|help|please|thank|sorry|okay|yes|no)\b/i,
];

function countEnglishSignals(text: string): number {
  let count = 0;
  for (const pattern of ENGLISH_SIGNALS) {
    const matches = text.match(new RegExp(pattern.source, 'gi'));
    if (matches) count += matches.length;
  }
  return count;
}

function detectLatinLanguage(text: string): { code: LanguageCode; nameEnglish: string; confidence: number } | null {
  const lower = text.toLowerCase();
  const words = Math.max(1, text.trim().split(/\s+/).length);

  // Count English signals first — if English density is high, return null (English)
  const englishScore = countEnglishSignals(lower);
  const englishDensity = englishScore / words;
  if (englishDensity >= 0.4) return null; // Predominantly English

  const scores: Array<{ code: LanguageCode; nameEnglish: string; score: number }> = [];

  for (const lang of LATIN_LANGUAGE_PATTERNS) {
    let score = 0;
    for (const pattern of lang.patterns) {
      const matches = lower.match(new RegExp(pattern.source, 'gi'));
      if (matches) score += matches.length * lang.weight;
    }
    if (score > 0) scores.push({ code: lang.code, nameEnglish: lang.nameEnglish, score });
  }

  if (scores.length === 0) return null;
  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];

  // Require a minimum score of 1 to avoid false positives on very short messages
  if (best.score < 1) return null;

  // Non-English score must exceed English score to avoid false positives
  if (best.score <= englishScore) return null;

  const confidence = Math.min(0.9, best.score / words);
  return { code: best.code, nameEnglish: best.nameEnglish, confidence };
}

// ─── Script → language mapping ────────────────────────────────────────────────

function scriptToLanguage(script: LanguageScript, text: string): { code: LanguageCode; nameEnglish: string } {
  // Japanese: distinguish by presence of hiragana/katakana vs pure kanji
  if (script === 'hiragana' || script === 'katakana') return { code: 'ja', nameEnglish: 'Japanese' };
  if (script === 'cjk') {
    // Check for hiragana/katakana mixed in (Japanese)
    if (/[\u3040-\u30FF]/.test(text)) return { code: 'ja', nameEnglish: 'Japanese' };
    // Korean hanja mixed with hangul
    if (/[\uAC00-\uD7AF]/.test(text)) return { code: 'ko', nameEnglish: 'Korean' };
    return { code: 'zh', nameEnglish: 'Chinese' };
  }
  if (script === 'hangul') return { code: 'ko', nameEnglish: 'Korean' };
  if (script === 'arabic') {
    // Urdu uses Arabic script — hard to distinguish without more context
    return { code: 'ar', nameEnglish: 'Arabic' };
  }
  if (script === 'devanagari') return { code: 'hi', nameEnglish: 'Hindi' };
  if (script === 'cyrillic') return { code: 'ru', nameEnglish: 'Russian' };
  if (script === 'bengali') return { code: 'bn', nameEnglish: 'Bengali' };
  if (script === 'gurmukhi') return { code: 'pa', nameEnglish: 'Punjabi' };
  if (script === 'thai') return { code: 'th', nameEnglish: 'Thai' };
  if (script === 'hebrew') return { code: 'he', nameEnglish: 'Hebrew' };
  return { code: 'unknown', nameEnglish: 'Unknown' };
}

// ─── Main detection function ──────────────────────────────────────────────────

/**
 * Capability tier for a language.
 *
 * FULL         — English only. Brain processes natively. Full conversation.
 * PARTIAL      — Latin-script languages. Brain may extract some facts from
 *                shared vocabulary (numbers, cognates, place names). Unreliable.
 * DETECTED     — Non-Latin script. Script identified. Brain extracts nothing.
 * UNKNOWN      — Language/script cannot be determined.
 */
export type CapabilityTier = 'FULL' | 'PARTIAL' | 'DETECTED' | 'UNKNOWN';

const LANGUAGE_INFO: Record<LanguageCode, { nameEnglish: string; brainCanProcess: boolean; canRespond: boolean; tier: CapabilityTier }> = {
  en:      { nameEnglish: 'English',    brainCanProcess: true,  canRespond: true,  tier: 'FULL'     },
  fr:      { nameEnglish: 'French',     brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  es:      { nameEnglish: 'Spanish',    brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  pt:      { nameEnglish: 'Portuguese', brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  pl:      { nameEnglish: 'Polish',     brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  ro:      { nameEnglish: 'Romanian',   brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  it:      { nameEnglish: 'Italian',    brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  de:      { nameEnglish: 'German',     brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  nl:      { nameEnglish: 'Dutch',      brainCanProcess: false, canRespond: false, tier: 'PARTIAL'  },
  ja:      { nameEnglish: 'Japanese',   brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  zh:      { nameEnglish: 'Chinese',    brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  ko:      { nameEnglish: 'Korean',     brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  ar:      { nameEnglish: 'Arabic',     brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  hi:      { nameEnglish: 'Hindi',      brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  pa:      { nameEnglish: 'Punjabi',    brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  ur:      { nameEnglish: 'Urdu',       brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  bn:      { nameEnglish: 'Bengali',    brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  ru:      { nameEnglish: 'Russian',    brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  th:      { nameEnglish: 'Thai',       brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  he:      { nameEnglish: 'Hebrew',     brainCanProcess: false, canRespond: false, tier: 'DETECTED' },
  unknown: { nameEnglish: 'Unknown',    brainCanProcess: false, canRespond: false, tier: 'UNKNOWN'  },
};

/**
 * Detect the language of a customer message.
 *
 * Returns English with high confidence for English text.
 * Returns the detected language for non-English text where detectable.
 * Returns 'unknown' when detection is not reliable.
 *
 * NOTE: This is a rule-based detector — not an LLM. It is reliable for
 * script-based detection (CJK, Arabic, Devanagari, Cyrillic etc.) and
 * reasonably reliable for common Latin-script languages. It cannot
 * distinguish all languages or handle very short messages reliably.
 *
 * IMPORTANT: Detection does NOT equal understanding. The Brain can only
 * process English. For all other languages, Ask It responds with a
 * graceful fallback and offers the phone/WhatsApp as alternatives.
 */
export function detectLanguage(text: string): LanguageDetectionResult {
  if (!text || text.trim().length === 0) {
    const info = LANGUAGE_INFO.en;
    return { code: 'en', script: 'latin', nameEnglish: 'English', brainCanProcess: true, canRespond: false, tier: info.tier, confidence: 0.5 };
  }

  // Step 1: Check for non-Latin scripts (high confidence)
  const script = detectScript(text);
  if (script !== 'latin') {
    const { code, nameEnglish } = scriptToLanguage(script, text);
    const info = LANGUAGE_INFO[code] ?? LANGUAGE_INFO.unknown;
    return {
      code,
      script,
      nameEnglish,
      brainCanProcess: info.brainCanProcess,
      canRespond: info.canRespond,
      tier: info.tier,
      confidence: 0.95,
    };
  }

  // Step 2: Try Latin-script language detection
  const latinResult = detectLatinLanguage(text);
  if (latinResult) {
    const info = LANGUAGE_INFO[latinResult.code];
    return {
      code: latinResult.code,
      script: 'latin',
      nameEnglish: latinResult.nameEnglish,
      brainCanProcess: info.brainCanProcess,
      canRespond: info.canRespond,
      tier: info.tier,
      confidence: latinResult.confidence,
    };
  }

  // Step 3: Default to English
  return {
    code: 'en',
    script: 'latin',
    nameEnglish: 'English',
    brainCanProcess: true,
    canRespond: false,
    tier: 'FULL',
    confidence: 0.8,
  };
}

/**
 * Determine whether a customer has switched languages between turns.
 * Returns true when the new language is confidently different from the previous.
 */
export function hasLanguageSwitched(
  previous: LanguageCode,
  current: LanguageDetectionResult,
): boolean {
  const minConfidence = current.script === 'latin' ? 0.35 : 0.6;
  if (current.confidence < minConfidence) return false;
  if (previous === 'en' && current.code === 'en') return false;
  return current.code !== previous && current.code !== 'unknown';
}

// ─── Canned phrases for graceful fallback ─────────────────────────────────────

/**
 * Brief acknowledgement phrases in supported languages.
 * Used as the opening of the graceful fallback message.
 * Natural, friendly, non-robotic.
 */
export const LANGUAGE_ACKNOWLEDGEMENTS: Partial<Record<LanguageCode, string[]>> = {
  fr: ['Bonjour.', 'Merci de nous contacter.'],
  es: ['Hola.', 'Gracias por contactarnos.'],
  pt: ['Olá.', 'Obrigado por nos contactar.'],
  pl: ['Dzień dobry.', 'Dziękujemy za kontakt.'],
  ro: ['Bună ziua.', 'Vă mulțumim că ne-ați contactat.'],
  de: ['Guten Tag.', 'Vielen Dank für Ihre Nachricht.'],
  nl: ['Goedendag.', 'Bedankt voor uw bericht.'],
  it: ['Buongiorno.', 'Grazie per averci contattato.'],
  ja: ['こんにちは。', 'お問い合わせありがとうございます。'],
  zh: ['您好。', '感谢您联系我们。'],
  ko: ['안녕하세요.', '문의해 주셔서 감사합니다.'],
  ar: ['مرحباً.', 'شكراً لتواصلك معنا.'],
  hi: ['नमस्ते।', 'हमसे संपर्क करने के लिए धन्यवाद।'],
  pa: ['ਸਤ ਸ੍ਰੀ ਅਕਾਲ।', 'ਸਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਨ ਲਈ ਧੰਨਵਾਦ।'],
  ur: ['السلام علیکم۔', 'ہم سے رابطہ کرنے کا شکریہ۔'],
  bn: ['নমস্কার।', 'আমাদের সাথে যোগাযোগ করার জন্য ধন্যবাদ।'],
  ru: ['Здравствуйте.', 'Спасибо за обращение.'],
  th: ['สวัสดีครับ/ค่ะ', 'ขอบคุณที่ติดต่อเรา'],
  he: ['שלום.', 'תודה שפנית אלינו.'],
};

/**
 * Graceful fallback messages in supported languages.
 *
 * These are used when the customer writes in a non-English language.
 * Ask It cannot understand or respond in other languages — this is an
 * honest, warm explanation that offers alternatives.
 *
 * RULES:
 * - Never blame the customer.
 * - Never say "please continue in English" bluntly.
 * - Always apologise for the limitation.
 * - Always offer the phone number and WhatsApp as alternatives.
 * - Say it ONCE only — do not repeat on subsequent turns.
 * - Keep it short. The customer should not have to read a wall of text.
 *
 * The phone number and WhatsApp link are inserted by the response layer.
 * Use {PHONE} and {WHATSAPP} as placeholders.
 */
export const LANGUAGE_GRACEFUL_FALLBACK: Partial<Record<LanguageCode, string>> = {
  fr: 'Je suis désolé — je ne comprends que l\'anglais pour le moment. Pour obtenir de l\'aide rapidement, vous pouvez nous appeler ou nous envoyer un message WhatsApp au {PHONE}.',
  es: 'Lo siento — por el momento solo entiendo inglés. Para obtener ayuda rápidamente, puede llamarnos o enviarnos un mensaje de WhatsApp al {PHONE}.',
  pt: 'Lamento — de momento só compreendo inglês. Para obter ajuda rapidamente, pode ligar-nos ou enviar-nos uma mensagem WhatsApp para {PHONE}.',
  pl: 'Przepraszam — na razie rozumiem tylko angielski. Aby szybko uzyskać pomoc, możesz do nas zadzwonić lub wysłać wiadomość WhatsApp na numer {PHONE}.',
  ro: 'Îmi pare rău — deocamdată înțeleg doar engleza. Pentru ajutor rapid, ne puteți suna sau trimite un mesaj WhatsApp la {PHONE}.',
  de: 'Es tut mir leid — ich verstehe im Moment nur Englisch. Für schnelle Hilfe können Sie uns anrufen oder eine WhatsApp-Nachricht an {PHONE} senden.',
  nl: 'Het spijt me — ik begrijp momenteel alleen Engels. Voor snelle hulp kunt u ons bellen of een WhatsApp-bericht sturen naar {PHONE}.',
  it: 'Mi dispiace — al momento capisco solo l\'inglese. Per un aiuto rapido, può chiamarci o inviarci un messaggio WhatsApp al {PHONE}.',
  ja: '申し訳ありません — 現在、英語のみ対応しております。お急ぎの場合は、{PHONE} にお電話いただくか、WhatsAppでメッセージをお送りください。',
  zh: '很抱歉 — 目前我只能理解英语。如需快速帮助，请致电 {PHONE} 或发送 WhatsApp 消息。',
  ko: '죄송합니다 — 현재 영어만 이해할 수 있습니다. 빠른 도움을 받으시려면 {PHONE}으로 전화하시거나 WhatsApp 메시지를 보내주세요.',
  ar: 'أعتذر — أفهم الإنجليزية فقط في الوقت الحالي. للحصول على مساعدة سريعة، يمكنك الاتصال بنا أو إرسال رسالة واتساب على {PHONE}.',
  hi: 'मुझे खेद है — मैं अभी केवल अंग्रेजी समझता हूँ। त्वरित सहायता के लिए, आप हमें {PHONE} पर कॉल कर सकते हैं या WhatsApp संदेश भेज सकते हैं।',
  pa: 'ਮੈਨੂੰ ਮਾਫ਼ ਕਰੋ — ਮੈਂ ਹੁਣੇ ਸਿਰਫ਼ ਅੰਗਰੇਜ਼ੀ ਸਮਝਦਾ ਹਾਂ। ਤੁਰੰਤ ਮਦਦ ਲਈ, ਤੁਸੀਂ ਸਾਨੂੰ {PHONE} ਤੇ ਕਾਲ ਕਰ ਸਕਦੇ ਹੋ ਜਾਂ WhatsApp ਸੁਨੇਹਾ ਭੇਜ ਸਕਦੇ ਹੋ।',
  ur: 'معذرت — میں ابھی صرف انگریزی سمجھتا ہوں۔ فوری مدد کے لیے، آپ ہمیں {PHONE} پر کال کر سکتے ہیں یا WhatsApp پیغام بھیج سکتے ہیں۔',
  bn: 'দুঃখিত — আমি এখন শুধু ইংরেজি বুঝি। দ্রুত সাহায্যের জন্য, আপনি আমাদের {PHONE} নম্বরে কল করতে পারেন বা WhatsApp বার্তা পাঠাতে পারেন।',
  ru: 'Извините — я пока понимаю только английский. Для быстрой помощи вы можете позвонить нам или написать в WhatsApp по номеру {PHONE}.',
  th: 'ขออภัย — ตอนนี้ฉันเข้าใจเฉพาะภาษาอังกฤษ หากต้องการความช่วยเหลืออย่างรวดเร็ว คุณสามารถโทรหาเราหรือส่งข้อความ WhatsApp ที่ {PHONE}',
  he: 'אני מצטער — אני מבין רק אנגלית כרגע. לקבלת עזרה מהירה, תוכל להתקשר אלינו או לשלוח הודעת WhatsApp למספר {PHONE}.',
};

/**
 * Pick a random acknowledgement phrase for the given language.
 * Falls back to empty string if the language is not in the list.
 */
export function pickAcknowledgement(code: LanguageCode, index: number): string {
  const phrases = LANGUAGE_ACKNOWLEDGEMENTS[code];
  if (!phrases || phrases.length === 0) return '';
  return phrases[index % phrases.length];
}

/**
 * Build the graceful fallback message for a non-English language.
 * Inserts the phone number in place of {PHONE}.
 * Returns null if no fallback phrase is available for the language.
 */
export function buildGracefulFallback(code: LanguageCode, phone: string, index: number): string | null {
  const ack = pickAcknowledgement(code, index);
  const fallback = LANGUAGE_GRACEFUL_FALLBACK[code];
  if (!fallback) return null;
  const message = fallback.replace('{PHONE}', phone);
  return ack ? `${ack} ${message}` : message;
}

/**
 * Returns the capability tier for a language code.
 * Useful for tests and capability reporting.
 */
export function getCapabilityTier(code: LanguageCode): CapabilityTier {
  return LANGUAGE_INFO[code]?.tier ?? 'UNKNOWN';
}
