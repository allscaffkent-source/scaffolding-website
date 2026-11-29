/**
 * Universal Adviser — Normalisation & Fuzzy Matching Utilities
 *
 * Deterministic, dependency-free text normalisation.
 * No external AI. No new npm packages.
 *
 * Handles:
 *   - Case folding and punctuation stripping
 *   - Common abbreviations and shorthand
 *   - Singular/plural stemming (suffix rules, not a full stemmer)
 *   - Common scaffolding trade shorthand
 *   - Simple edit-distance tolerance for short tokens (≤8 chars)
 *   - Postcode normalisation (remove spaces, lower-case)
 */

// ─── ABBREVIATION EXPANSION ──────────────────────────────────────────────────

/**
 * Expand common abbreviations and shorthand before matching.
 * Applied to the full normalised string (word-boundary aware).
 * Order matters: longer expansions first to avoid partial replacement.
 */
const EXPANSIONS: [RegExp, string][] = [
  // Scaffolding shorthand
  [/\bscaff\b/g,              'scaffolding'],
  [/\bscaffoldin\b/g,         'scaffolding'],   // common typo
  [/\bscaffolding\b/g,        'scaffolding'],   // already correct — no-op but safe
  [/\bscafold\b/g,            'scaffolding'],   // common misspelling
  [/\bscaffold\b/g,           'scaffolding'],   // normalise scaffold → scaffolding
  [/\bscaffolders\b/g,        'scaffolding'],
  [/\bscaffolder\b/g,         'scaffolding'],

  // Roofing
  [/\breroof\b/g,             'roof replacement'],
  [/\bre roof\b/g,            'roof replacement'],
  [/\breroofing\b/g,          'roofing'],
  [/\broof tiles\b/g,         'roofing'],
  [/\btiling\b/g,             'roofing'],
  [/\bfelting\b/g,            'roofing'],
  [/\bflat roofing\b/g,       'flat roof'],
  [/\bflat roofs\b/g,         'flat roof'],
  [/\bflat-roof\b/g,          'flat roof'],
  [/\bpitched roof\b/g,       'roofing'],
  [/\bslating\b/g,            'roofing'],
  [/\bslate roof\b/g,         'roofing'],
  [/\btile roof\b/g,          'roofing'],
  [/\bleaking roof\b/g,       'roof repair'],
  [/\broof leak\b/g,          'roof repair'],
  [/\broof damage\b/g,        'roof repair'],
  [/\bstorm damage\b/g,       'emergency roof repair'],
  [/\bwind damage\b/g,        'emergency roof repair'],

  // Chimney
  [/\bchimney stack\b/g,      'chimney'],
  [/\bchimney pot\b/g,        'chimney'],
  [/\bchimney breast\b/g,     'chimney'],
  [/\bchimney repair\b/g,     'chimney'],
  [/\bchimney repoint\b/g,    'chimney repointing'],
  [/\bflaunching\b/g,         'chimney'],
  [/\bflashing\b/g,           'chimney roofing'],

  // Repointing / masonry
  [/\brepoint\b/g,            'repointing'],
  [/\brepointing\b/g,         'repointing'],
  [/\bpointing\b/g,           'repointing'],
  [/\bmortar\b/g,             'repointing'],
  [/\bbrickwork\b/g,          'repointing'],
  [/\bbrick work\b/g,         'repointing'],
  [/\bmasonry\b/g,            'repointing'],
  [/\bstone work\b/g,         'repointing'],
  [/\bstonework\b/g,          'repointing'],

  // Rendering
  [/\brender\b/g,             'rendering'],
  [/\brendering\b/g,          'rendering'],
  [/\bmonocouche\b/g,         'rendering'],
  [/\bk rend\b/g,             'rendering'],
  [/\bk-rend\b/g,             'rendering'],
  [/\bpebbledash\b/g,         'rendering'],
  [/\bpebble dash\b/g,        'rendering'],
  [/\bdryvit\b/g,             'rendering'],
  [/\bewi\b/g,                'external wall insulation'],
  [/\bexternal insulation\b/g,'external wall insulation'],
  [/\bwall insulation\b/g,    'external wall insulation'],

  // Extensions
  [/\bextension\b/g,          'extension'],
  [/\bextensions\b/g,         'extension'],
  [/\bhouse extension\b/g,    'extension'],
  [/\brear extension\b/g,     'extension'],
  [/\bside extension\b/g,     'extension'],
  [/\bsingle storey\b/g,      'extension'],
  [/\bdouble storey\b/g,      'extension'],
  [/\bwrap around\b/g,        'extension'],
  [/\bwrap-around\b/g,        'extension'],
  [/\bover-structure\b/g,     'extension'],

  // Loft conversions
  [/\bloft\b/g,               'loft conversion'],
  [/\bloft conversion\b/g,    'loft conversion'],
  [/\bdormer\b/g,             'dormer loft conversion'],
  [/\bhip to gable\b/g,       'loft conversion'],
  [/\bmansard\b/g,            'loft conversion'],
  [/\bvelux\b/g,              'loft conversion'],
  [/\brooflight\b/g,          'loft conversion'],

  // New build / development
  [/\bnew build\b/g,          'new build'],
  [/\bnewbuild\b/g,           'new build'],
  [/\bnew-build\b/g,          'new build'],
  [/\bdevelopment\b/g,        'new build development'],
  [/\bhousing development\b/g,'new build development'],
  [/\bplot\b/g,               'new build'],
  [/\bself build\b/g,         'new build'],
  [/\bself-build\b/g,         'new build'],

  // Solar / energy
  [/\bsolar\b/g,              'solar panels'],
  [/\bpv\b/g,                 'solar panels'],
  [/\bphotovoltaic\b/g,       'solar panels'],
  [/\bsolar pv\b/g,           'solar panels'],
  [/\bsolar panel\b/g,        'solar panels'],
  [/\bair source\b/g,         'heat pump'],
  [/\bground source\b/g,      'heat pump'],
  [/\bheat pump\b/g,          'heat pump'],
  [/\bashp\b/g,               'heat pump'],
  [/\bgshp\b/g,               'heat pump'],

  // Painting / decorating
  [/\bpainting\b/g,           'painting decorating'],
  [/\bdecorating\b/g,         'painting decorating'],
  [/\bexternal paint\b/g,     'painting decorating'],
  [/\bmasonry paint\b/g,      'painting decorating'],
  [/\bspraying\b/g,           'painting decorating'],

  // Windows / glazing
  [/\bwindows\b/g,            'window installation'],
  [/\bwindow replacement\b/g, 'window installation'],
  [/\bdouble glazing\b/g,     'window installation'],
  [/\bupvc\b/g,               'window installation'],
  [/\bglazier\b/g,            'window installation'],
  [/\bglazing\b/g,            'window installation'],
  [/\bsash windows\b/g,       'window installation'],
  [/\bbay window\b/g,         'window installation'],

  // Fascia / soffit / gutters
  [/\bfascia\b/g,             'fascia soffit gutters'],
  [/\bsoffit\b/g,             'fascia soffit gutters'],
  [/\bguttering\b/g,          'fascia soffit gutters'],
  [/\bgutter\b/g,             'fascia soffit gutters'],
  [/\bgutters\b/g,            'fascia soffit gutters'],
  [/\brainwater\b/g,          'fascia soffit gutters'],
  [/\bdownpipe\b/g,           'fascia soffit gutters'],

  // Emergency
  [/\burgent\b/g,             'emergency'],
  [/\basap\b/g,               'emergency'],
  [/\bas soon as possible\b/g,'emergency'],
  [/\bsame day\b/g,           'emergency'],
  [/\bimmediately\b/g,        'emergency'],
  [/\bcrisis\b/g,             'emergency'],
  [/\bcollapsed\b/g,          'emergency'],
  [/\bcollapse\b/g,           'emergency'],
  [/\bunsafe\b/g,             'emergency'],
  [/\bdangerous\b/g,          'emergency'],
  [/\bfallen\b/g,             'emergency'],

  // Temporary roof
  [/\btemp roof\b/g,          'temporary roof'],
  [/\btemporary roof\b/g,     'temporary roof'],
  [/\bweather protection\b/g, 'temporary roof'],
  [/\bweatherproof\b/g,       'temporary roof'],
  [/\bshrink wrap\b/g,        'temporary roof'],
  [/\bshrinkwrap\b/g,         'temporary roof'],
  [/\bmonarflex\b/g,          'temporary roof'],
  [/\bscaffold sheeting\b/g,  'temporary roof'],

  // Cladding / facade
  [/\bcladding\b/g,           'cladding facade'],
  [/\bfacade\b/g,             'cladding facade'],
  [/\bfaçade\b/g,             'cladding facade'],
  [/\bfacing\b/g,             'cladding facade'],
  [/\bpanelling\b/g,          'cladding facade'],
  [/\bpaneling\b/g,           'cladding facade'],

  // Demolition
  [/\bdemolition\b/g,         'demolition'],
  [/\bdemolish\b/g,           'demolition'],
  [/\bknock down\b/g,         'demolition'],
  [/\bknocking down\b/g,      'demolition'],
  [/\bstrip out\b/g,          'demolition'],

  // Heritage / listed
  [/\blisted building\b/g,    'listed building heritage'],
  [/\blisted property\b/g,    'listed building heritage'],
  [/\bgrade i\b/g,            'listed building heritage'],
  [/\bgrade ii\b/g,           'listed building heritage'],
  [/\bgrade 1\b/g,            'listed building heritage'],
  [/\bgrade 2\b/g,            'listed building heritage'],
  [/\bconservation area\b/g,  'listed building heritage'],
  [/\bheritage\b/g,           'heritage restoration'],
  [/\brestoration\b/g,        'heritage restoration'],
  [/\bhistoric\b/g,           'heritage restoration'],
  [/\bchurch\b/g,             'church heritage'],
  [/\bchapel\b/g,             'church heritage'],
  [/\bvictorian\b/g,          'heritage restoration'],
  [/\bedwardian\b/g,          'heritage restoration'],
  [/\bgeorgian\b/g,           'heritage restoration'],

  // Industrial / commercial
  [/\bfactory\b/g,            'industrial'],
  [/\bwarehouse\b/g,          'warehouse industrial'],
  [/\bplant\b/g,              'industrial plant'],
  [/\bpower station\b/g,      'industrial power station'],
  [/\boffice block\b/g,       'commercial office'],
  [/\bretail park\b/g,        'commercial retail'],
  [/\bshopping centre\b/g,    'commercial retail'],
  [/\bshopping center\b/g,    'commercial retail'],
  [/\bsupermarket\b/g,        'commercial retail'],
  [/\bhotel\b/g,              'hotel commercial'],
  [/\bschool\b/g,             'school commercial'],
  [/\bhospital\b/g,           'hospital commercial'],
  [/\bcare home\b/g,          'care home commercial'],
  [/\bnursing home\b/g,       'care home commercial'],

  // Property types
  [/\bterraced\b/g,           'terraced house'],
  [/\bterrace\b/g,            'terraced house'],
  [/\bsemi detached\b/g,      'semi detached house'],
  [/\bsemi-detached\b/g,      'semi detached house'],
  [/\bdetached\b/g,           'detached house'],
  [/\bbungalow\b/g,           'bungalow'],
  [/\bflat\b/g,               'flat'],
  [/\bapartment\b/g,          'flat'],
  [/\bmaisonette\b/g,         'maisonette'],
  [/\bblock of flats\b/g,     'flat'],
  [/\bperiod property\b/g,    'period property heritage'],
  [/\bperiod home\b/g,        'period property heritage'],
  [/\bconverted church\b/g,   'converted church heritage'],
  [/\bbarn conversion\b/g,    'barn conversion'],
  [/\boast house\b/g,         'barn oast agricultural'],
  [/\boast\b/g,               'barn oast agricultural'],
  [/\bbarn\b/g,               'barn oast agricultural'],

  // Hire
  [/\bhire\b/g,               'scaffolding hire'],
  [/\brent\b/g,               'scaffolding hire'],
  [/\brental\b/g,             'scaffolding hire'],

  // Inspection / compliance
  [/\binspection\b/g,         'scaffolding inspection'],
  [/\bhandover\b/g,           'scaffolding inspection'],
  [/\bhand over\b/g,          'scaffolding inspection'],
  [/\bcompliance\b/g,         'scaffolding design compliance'],
  [/\bdesign\b/g,             'scaffolding design'],
  [/\bstructural\b/g,         'structural steel'],
  [/\brsj\b/g,                'structural steel rsj'],
  [/\bsteel beam\b/g,         'structural steel rsj'],
  [/\bi beam\b/g,             'structural steel rsj'],

  // Edge protection
  [/\bedge protection\b/g,    'edge protection'],
  [/\bparapet\b/g,            'edge protection'],
  [/\bguard rail\b/g,         'edge protection'],
  [/\bguardrail\b/g,          'edge protection'],
  [/\bfall protection\b/g,    'edge protection'],
  [/\bfall arrest\b/g,        'edge protection'],

  // Conservatory
  [/\bconservatory\b/g,       'conservatory orangery'],
  [/\borangery\b/g,           'conservatory orangery'],
  [/\bsunroom\b/g,            'conservatory orangery'],

  // Balcony / roof terrace
  [/\bbalcony\b/g,            'balcony roof terrace'],
  [/\broof terrace\b/g,       'balcony roof terrace'],
  [/\broof garden\b/g,        'balcony roof terrace'],

  // Lightwell / basement
  [/\blightwell\b/g,          'lightwell basement'],
  [/\blight well\b/g,         'lightwell basement'],
  [/\bbasement\b/g,           'lightwell basement'],
  [/\bcellar\b/g,             'lightwell basement'],

  // Timber frame
  [/\btimber frame\b/g,       'timber frame'],
  [/\boak frame\b/g,          'timber frame'],
  [/\bsteel frame\b/g,        'structural steel'],

  // Stair tower
  [/\bstair tower\b/g,        'stair tower'],
  [/\bstaircase tower\b/g,    'stair tower'],
  [/\btemporary stairs\b/g,   'stair tower'],
  [/\btemporary staircase\b/g,'stair tower'],

  // Loading bays
  [/\bloading bay\b/g,        'loading bays material access'],
  [/\bmaterial hoist\b/g,     'loading bays material access'],
  [/\bhoist\b/g,              'loading bays material access'],
  [/\bmaterial access\b/g,    'loading bays material access'],

  // Pedestrian protection
  [/\bgantry\b/g,             'pedestrian protection gantry'],
  [/\bpedestrian\b/g,         'pedestrian protection'],
  [/\bfootpath\b/g,           'pedestrian protection'],
  [/\bpavement\b/g,           'pedestrian protection'],
  [/\bpublic protection\b/g,  'pedestrian protection'],

  // Lift shaft
  [/\blift shaft\b/g,         'lift shaft'],
  [/\belevator shaft\b/g,     'lift shaft'],

  // CCTV / bird proofing (specialist)
  [/\bcctv\b/g,               'cctv security access'],
  [/\bbird proofing\b/g,      'bird proofing pest control'],
  [/\bbird proof\b/g,         'bird proofing pest control'],
  [/\bpigeon\b/g,             'bird proofing pest control'],
  [/\bpest control\b/g,       'bird proofing pest control'],

  // Flue / ductwork
  [/\bflue\b/g,               'external flue extraction ductwork'],
  [/\bductwork\b/g,           'external flue extraction ductwork'],
  [/\bextraction\b/g,         'external flue extraction ductwork'],
  [/\bhvac\b/g,               'hvac plant access'],
  [/\bair conditioning\b/g,   'hvac plant access'],
  [/\bair con\b/g,            'hvac plant access'],

  // Postcode normalisation — remove internal spaces
  [/\b([a-z]{1,2}\d{1,2})\s+(\d[a-z]{2})\b/g, '$1$2'],
];

// ─── COMMON TYPO CORRECTIONS ─────────────────────────────────────────────────

/**
 * Direct word-level corrections for very common misspellings.
 * Applied after case-folding, before expansion.
 */
const TYPO_CORRECTIONS: Record<string, string> = {
  'scaffoldin':    'scaffolding',
  'scaffolding':   'scaffolding',
  'scafolding':    'scaffolding',
  'scaffoldig':    'scaffolding',
  'scaffodling':   'scaffolding',
  'scaffolign':    'scaffolding',
  'roofer':        'roofer',
  'roofing':       'roofing',
  'roofng':        'roofing',
  'roofinng':      'roofing',
  'chimeny':       'chimney',
  'chiminey':      'chimney',
  'chimmney':      'chimney',
  'chimnney':      'chimney',
  'repointing':    'repointing',
  'repoining':     'repointing',
  'repoinitng':    'repointing',
  'renderring':    'rendering',
  'rendring':      'rendering',
  'extention':     'extension',
  'extensoin':     'extension',
  'extenshon':     'extension',
  'emergancy':     'emergency',
  'emergeny':      'emergency',
  'emergenci':     'emergency',
  'dartfod':       'dartford',
  'dartfrod':      'dartford',
  'gravesned':     'gravesend',
  'maidston':      'maidstone',
  'sevenoak':      'sevenoaks',
  'tonbrige':      'tonbridge',
  'tunbrige':      'tunbridge wells',
  'cantebury':     'canterbury',
  'canterbery':    'canterbury',
  'folkston':      'folkestone',
  'ashfod':        'ashford',
  'sittingborn':   'sittingbourne',
  'bromely':       'bromley',
  'greenwch':      'greenwich',
  'lewisam':       'lewisham',
  'croydn':        'croydon',
  'woolwch':       'woolwich',
  'eltam':         'eltham',
  'bexely':        'bexley',
  'sidcup':        'sidcup',
  'epsom':         'epsom',
  'leatherhed':    'leatherhead',
  'reigte':        'reigate',
  'caterham':      'caterham',
  'crawely':       'crawley',
  'horsam':        'horsham',
  'worthng':       'worthing',
};

// ─── SIMPLE EDIT DISTANCE ────────────────────────────────────────────────────

/**
 * Levenshtein distance — only used for short tokens (≤8 chars).
 * Returns the edit distance between two strings.
 * Capped at 3 to avoid expensive computation on long strings.
 */
function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 3) return 99;
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      if (dp[i][j] > 3) return 99; // early exit
    }
  }
  return dp[m][n];
}

// ─── PLURAL / SUFFIX NORMALISATION ───────────────────────────────────────────

/**
 * Very lightweight suffix stripping — not a full stemmer.
 * Handles the most common English plural/gerund patterns relevant to
 * scaffolding vocabulary.
 */
function stripSuffix(word: string): string {
  if (word.length < 5) return word;
  if (word.endsWith('ings')) return word.slice(0, -1);   // 'roofings' → 'roofing'
  if (word.endsWith('ing')) return word;                  // keep gerunds as-is
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y'; // 'chimneys' handled below
  if (word.endsWith('es') && word.length > 6) return word.slice(0, -2);
  if (word.endsWith('s') && word.length > 5) return word.slice(0, -1);
  return word;
}

// ─── MAIN NORMALISE FUNCTION ─────────────────────────────────────────────────

/**
 * Full normalisation pipeline:
 * 1. Lower-case
 * 2. Smart quote normalisation
 * 3. Postcode space removal
 * 4. Typo corrections (word-level)
 * 5. Abbreviation expansion
 * 6. Punctuation stripping
 * 7. Whitespace collapse
 */
export function normalise(text: string): string {
  let s = text.toLowerCase();

  // Smart quotes
  s = s.replace(/['']/g, "'").replace(/[""]/g, '"');

  // Postcode: remove internal space (e.g. "DA1 2AB" → "da12ab", "ME14" → "me14")
  s = s.replace(/\b([a-z]{1,2}\d{1,2}[a-z]?)\s*(\d[a-z]{2})\b/g, '$1$2');

  // Word-level typo corrections
  s = s.replace(/\b\w+\b/g, (word) => TYPO_CORRECTIONS[word] ?? word);

  // Abbreviation expansion (regex-based, order-sensitive)
  for (const [pattern, replacement] of EXPANSIONS) {
    s = s.replace(pattern, replacement);
  }

  // Strip remaining punctuation (keep spaces and alphanumerics)
  s = s.replace(/[^a-z0-9\s]/g, ' ');

  // Collapse whitespace
  s = s.replace(/\s+/g, ' ').trim();

  return s;
}

/**
 * Normalise a single term for matching (used for location/phrase terms).
 * Lighter than full normalise — just lower-case + punctuation strip.
 */
export function normaliseTerm(term: string): string {
  return term
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── FUZZY TOKEN MATCH ───────────────────────────────────────────────────────

/**
 * Checks whether a phrase (space-separated tokens) is present in the
 * normalised input, with tolerance for:
 *   - Exact substring match (primary)
 *   - Per-token edit distance ≤1 for tokens ≤8 chars (fuzzy fallback)
 *
 * Returns a score: higher = more confident match.
 *   exact substring: phrase.length + 10 (preferred)
 *   fuzzy token:     phrase.length (accepted)
 *   no match:        0
 */
export function phraseScore(normInput: string, phrase: string): number {
  // Exact substring — highest confidence
  if (normInput.includes(phrase)) {
    return phrase.length + 10;
  }

  // Fuzzy token matching — split both into tokens and check alignment
  const inputTokens  = normInput.split(' ');
  const phraseTokens = phrase.split(' ');

  if (phraseTokens.length === 0) return 0;

  // For each phrase token, find a matching input token
  let matchedCount = 0;
  for (const pt of phraseTokens) {
    const ptStemmed = stripSuffix(pt);
    const found = inputTokens.some((it) => {
      if (it === pt) return true;
      if (stripSuffix(it) === ptStemmed) return true;
      // Edit distance tolerance: only for tokens ≤8 chars
      if (pt.length <= 8 && it.length <= 8) {
        return editDistance(it, pt) <= 1;
      }
      return false;
    });
    if (found) matchedCount++;
  }

  // All phrase tokens matched (possibly fuzzy) — return phrase length as score
  if (matchedCount === phraseTokens.length) {
    return phrase.length;
  }

  // Partial match: only accept if ≥75% of tokens matched and phrase is multi-token
  if (phraseTokens.length >= 2 && matchedCount / phraseTokens.length >= 0.75) {
    return Math.floor(phrase.length * 0.6);
  }

  return 0;
}

/**
 * Checks whether a location term is present in the normalised input.
 * Location terms are short and specific — we use exact match + edit distance
 * for single-token terms only.
 */
export function termScore(normInput: string, term: string): number {
  const normTerm = normaliseTerm(term);

  // Exact substring
  if (normInput.includes(normTerm)) {
    return normTerm.length + 10;
  }

  // For single-token terms ≤8 chars, allow edit distance 1
  if (!normTerm.includes(' ') && normTerm.length <= 8) {
    const inputTokens = normInput.split(' ');
    for (const it of inputTokens) {
      if (editDistance(it, normTerm) <= 1) {
        return normTerm.length;
      }
    }
  }

  return 0;
}
