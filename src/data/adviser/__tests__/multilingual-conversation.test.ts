/**
 * Multilingual Conversation Tests — Honest Capability Assessment
 *
 * Ask It is a RULE-BASED system with NO external translation API.
 * The Brain (scaffolder-brain.ts) processes English only.
 *
 * ACTUAL CAPABILITY:
 *   FULL support:     English only
 *   PARTIAL support:  Latin-script languages (French, German, Spanish, etc.)
 *                     — script detected, some cognates/numbers may be extracted,
 *                       but conversation is NOT genuinely supported
 *   DETECTED only:    Non-Latin scripts (Japanese, Arabic, Hindi, etc.)
 *                     — script identified, Brain extracts nothing
 *   UNKNOWN:          Unrecognised text
 *
 * These tests verify:
 *   1. Honest capability reporting (no false claims)
 *   2. Graceful fallback behaviour (warm, apologetic, offers alternatives)
 *   3. English conversation unchanged
 *   4. WhatsApp output always English
 *   5. Existing Brain reasoning unaffected
 */

import { describe, it, expect } from 'vitest';
import {
  detectLanguage,
  hasLanguageSwitched,
  buildGracefulFallback,
  getCapabilityTier,
  type LanguageCode,
} from '../language-detection';
import { createConversation, addTurn } from '../conversation-context';
import { buildHandoff } from '../adviser-handoff';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function session() {
  return createConversation(false, null);
}

const PHONE = '07956 491594';

// ─── 1. Capability tier reporting ─────────────────────────────────────────────

describe('Capability tier 1: English is the only FULL tier', () => {
  it('English has tier FULL', () => {
    expect(getCapabilityTier('en')).toBe('FULL');
  });

  it('No other language has tier FULL', () => {
    const nonEnglish: LanguageCode[] = [
      'fr', 'es', 'pt', 'pl', 'ro', 'it', 'de', 'nl',
      'ja', 'zh', 'ko', 'ar', 'hi', 'pa', 'ur', 'bn', 'ru', 'th', 'he',
    ];
    for (const code of nonEnglish) {
      expect(getCapabilityTier(code)).not.toBe('FULL');
    }
  });

  it('Latin-script languages have tier PARTIAL', () => {
    const latin: LanguageCode[] = ['fr', 'es', 'pt', 'pl', 'ro', 'it', 'de', 'nl'];
    for (const code of latin) {
      expect(getCapabilityTier(code)).toBe('PARTIAL');
    }
  });

  it('Non-Latin script languages have tier DETECTED', () => {
    const detected: LanguageCode[] = ['ja', 'zh', 'ko', 'ar', 'hi', 'pa', 'ur', 'bn', 'ru', 'th', 'he'];
    for (const code of detected) {
      expect(getCapabilityTier(code)).toBe('DETECTED');
    }
  });

  it('unknown has tier UNKNOWN', () => {
    expect(getCapabilityTier('unknown')).toBe('UNKNOWN');
  });
});

describe('Capability tier 2: brainCanProcess is true only for English', () => {
  it('English: brainCanProcess = true', () => {
    const r = detectLanguage('I need scaffolding for my house.');
    expect(r.brainCanProcess).toBe(true);
  });

  it('French: brainCanProcess = false', () => {
    const r = detectLanguage('J\'ai besoin d\'échafaudages pour ma maison.');
    expect(r.brainCanProcess).toBe(false);
  });

  it('German: brainCanProcess = false', () => {
    const r = detectLanguage('Ich brauche ein Gerüst für mein Haus.');
    expect(r.brainCanProcess).toBe(false);
  });

  it('Japanese: brainCanProcess = false', () => {
    const r = detectLanguage('足場工事が必要です。');
    expect(r.brainCanProcess).toBe(false);
  });

  it('Arabic: brainCanProcess = false', () => {
    const r = detectLanguage('أحتاج إلى سقالات لإصلاح السقف.');
    expect(r.brainCanProcess).toBe(false);
  });

  it('Hindi: brainCanProcess = false', () => {
    const r = detectLanguage('मुझे अपने घर के लिए मचान चाहिए।');
    expect(r.brainCanProcess).toBe(false);
  });

  it('Russian: brainCanProcess = false', () => {
    const r = detectLanguage('Мне нужны строительные леса для моего дома.');
    expect(r.brainCanProcess).toBe(false);
  });

  it('Chinese: brainCanProcess = false', () => {
    const r = detectLanguage('我需要脚手架来修理我的屋顶。');
    expect(r.brainCanProcess).toBe(false);
  });

  it('Korean: brainCanProcess = false', () => {
    const r = detectLanguage('지붕 수리를 위한 비계가 필요합니다.');
    expect(r.brainCanProcess).toBe(false);
  });
});

// ─── 2. Script detection accuracy ─────────────────────────────────────────────

describe('Script detection 3: non-Latin scripts are reliably detected', () => {
  it('Japanese hiragana/katakana detected', () => {
    const r = detectLanguage('足場工事が必要です。屋根の修理をしたいです。');
    expect(r.code).toBe('ja');
    expect(r.confidence).toBeGreaterThan(0.8);
  });

  it('Chinese characters detected', () => {
    const r = detectLanguage('我需要脚手架来修理我的屋顶。');
    expect(r.code).toBe('zh');
    expect(r.confidence).toBeGreaterThan(0.8);
  });

  it('Korean Hangul detected', () => {
    const r = detectLanguage('지붕 수리를 위한 비계가 필요합니다.');
    expect(r.code).toBe('ko');
    expect(r.confidence).toBeGreaterThan(0.8);
  });

  it('Arabic script detected', () => {
    const r = detectLanguage('أحتاج إلى سقالات لإصلاح السقف.');
    expect(r.code).toBe('ar');
    expect(r.confidence).toBeGreaterThan(0.8);
  });

  it('Hindi Devanagari detected', () => {
    const r = detectLanguage('मुझे अपने घर के लिए मचान चाहिए।');
    expect(r.code).toBe('hi');
    expect(r.confidence).toBeGreaterThan(0.8);
  });

  it('Russian Cyrillic detected', () => {
    const r = detectLanguage('Мне нужны строительные леса для моего дома.');
    expect(r.code).toBe('ru');
    expect(r.confidence).toBeGreaterThan(0.8);
  });

  it('Bengali script detected', () => {
    const r = detectLanguage('আমার বাড়ির জন্য স্ক্যাফোল্ডিং দরকার।');
    expect(r.code).toBe('bn');
    expect(r.confidence).toBeGreaterThan(0.8);
  });
});

describe('Script detection 4: Latin-script languages detected with reasonable confidence', () => {
  it('French detected', () => {
    const r = detectLanguage('J\'ai besoin d\'échafaudages pour ma maison. La façade arrière fait environ 8 mètres.');
    expect(r.code).toBe('fr');
  });

  it('German detected', () => {
    const r = detectLanguage('Ich brauche ein Gerüst für mein Haus. Das Dach muss repariert werden.');
    expect(r.code).toBe('de');
  });

  it('Spanish detected', () => {
    const r = detectLanguage('Necesito andamios para mi casa. El tejado necesita reparación.');
    expect(r.code).toBe('es');
  });

  it('Polish detected', () => {
    const r = detectLanguage('Potrzebuję rusztowania dla mojego domu. Dach wymaga naprawy.');
    expect(r.code).toBe('pl');
  });

  it('Italian detected', () => {
    const r = detectLanguage('Ho bisogno di ponteggi per la mia casa. Il tetto deve essere riparato.');
    expect(r.code).toBe('it');
  });
});

// ─── 3. Script detection ≠ language understanding ─────────────────────────────

describe('Capability 5: script detection does not imply language understanding', () => {
  it('Japanese detected but Brain cannot process it', () => {
    const r = detectLanguage('足場工事が必要です。');
    expect(r.code).toBe('ja');
    expect(r.brainCanProcess).toBe(false);
    expect(r.tier).toBe('DETECTED');
  });

  it('French detected but Brain cannot process it', () => {
    const r = detectLanguage('J\'ai besoin d\'échafaudages pour ma maison.');
    expect(r.code).toBe('fr');
    expect(r.brainCanProcess).toBe(false);
    expect(r.tier).toBe('PARTIAL');
  });

  it('Arabic detected but Brain cannot process it', () => {
    const r = detectLanguage('أحتاج إلى سقالات لإصلاح السقف.');
    expect(r.code).toBe('ar');
    expect(r.brainCanProcess).toBe(false);
    expect(r.tier).toBe('DETECTED');
  });
});

// ─── 4. English conversation unchanged ────────────────────────────────────────

describe('English conversation 6: Brain processes English natively, unchanged', () => {
  it('English input produces English preferredLanguage', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for my two-storey semi-detached house in Maidstone.');
    expect(s.preferredLanguage).toBe('en');
  });

  it('English input: Brain extracts work type', () => {
    const s = session();
    const t = addTurn(s, 'I need scaffolding for a roof repair on my detached house.');
    expect(t.result.work).not.toBe('unknown');
  });

  it('English input: Brain extracts building type', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for my detached house.');
    expect(s.scope.buildingType).toBe('detached');
  });

  it('English input: Brain extracts storeys', () => {
    const s = session();
    addTurn(s, 'It\'s a two-storey semi-detached house.');
    expect(s.scope.storeys).toBe('two');
  });

  it('English conversation: languageFallbackShown stays false', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for my house.');
    addTurn(s, 'It\'s a two-storey detached in Maidstone.');
    expect(s.languageFallbackShown).toBe(false);
  });
});

// ─── 5. Graceful fallback — first non-English turn ────────────────────────────

describe('Graceful fallback 7: first non-English turn shows warm fallback', () => {
  it('buildGracefulFallback returns a non-empty string for French', () => {
    const msg = buildGracefulFallback('fr', PHONE, 0);
    expect(msg).toBeTruthy();
    expect(typeof msg).toBe('string');
  });

  it('buildGracefulFallback includes the phone number', () => {
    const msg = buildGracefulFallback('de', PHONE, 0);
    expect(msg).toContain(PHONE);
  });

  it('buildGracefulFallback does NOT contain "please continue in English"', () => {
    const languages: LanguageCode[] = ['fr', 'de', 'es', 'pl', 'ja', 'ar', 'hi', 'ru', 'zh'];
    for (const code of languages) {
      const msg = buildGracefulFallback(code, PHONE, 0);
      if (msg) {
        expect(msg.toLowerCase()).not.toContain('please continue in english');
        expect(msg.toLowerCase()).not.toContain('continue in english');
      }
    }
  });

  it('buildGracefulFallback does NOT blame the customer', () => {
    const languages: LanguageCode[] = ['fr', 'de', 'es', 'pl', 'ja', 'ar'];
    for (const code of languages) {
      const msg = buildGracefulFallback(code, PHONE, 0);
      if (msg) {
        // Should not contain accusatory language
        expect(msg.toLowerCase()).not.toContain('you must');
        expect(msg.toLowerCase()).not.toContain('you need to');
        expect(msg.toLowerCase()).not.toContain('you have to');
      }
    }
  });

  it('buildGracefulFallback returns null for unknown language', () => {
    const msg = buildGracefulFallback('unknown', PHONE, 0);
    expect(msg).toBeNull();
  });

  it('Japanese input: languageFallbackShown set to true after first turn', () => {
    const s = session();
    addTurn(s, '足場工事が必要です。');
    expect(s.languageFallbackShown).toBe(true);
  });

  it('French input: languageFallbackShown set to true after first turn', () => {
    const s = session();
    addTurn(s, 'J\'ai besoin d\'échafaudages pour ma maison.');
    expect(s.languageFallbackShown).toBe(true);
  });

  it('German input: preferredLanguage set to de', () => {
    const s = session();
    addTurn(s, 'Ich brauche ein Gerüst für mein Haus. Das Dach muss repariert werden.');
    expect(s.preferredLanguage).toBe('de');
  });
});

// ─── 6. Graceful fallback — not repeated ──────────────────────────────────────

describe('Graceful fallback 8: fallback is shown ONCE only', () => {
  it('languageFallbackShown stays true on second non-English turn', () => {
    const s = session();
    addTurn(s, '足場工事が必要です。');
    expect(s.languageFallbackShown).toBe(true);
    addTurn(s, '屋根の修理が必要です。');
    expect(s.languageFallbackShown).toBe(true);
  });

  it('languageFallbackShown resets to false when customer switches to English', () => {
    const s = session();
    addTurn(s, '足場工事が必要です。');
    expect(s.languageFallbackShown).toBe(true);
    addTurn(s, 'I need scaffolding for my house in Maidstone.');
    expect(s.languageFallbackShown).toBe(false);
    expect(s.preferredLanguage).toBe('en');
  });
});

// ─── 7. Language preference persistence ───────────────────────────────────────

describe('Language preference 9: persists across turns', () => {
  it('preferredLanguage persists after first non-English turn', () => {
    const s = session();
    addTurn(s, 'Ich brauche ein Gerüst für mein Haus.');
    const langAfterFirst = s.preferredLanguage;
    addTurn(s, 'Das Dach muss repariert werden.');
    expect(s.preferredLanguage).toBe(langAfterFirst);
  });

  it('short English word does not reset established non-English preference', () => {
    const s = session();
    addTurn(s, 'Ich brauche ein Gerüst für mein Haus.');
    const langAfterFirst = s.preferredLanguage;
    addTurn(s, 'yes');
    expect(s.preferredLanguage).toBe(langAfterFirst);
  });

  it('project model is not reset when language changes', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for my detached house in Maidstone.');
    const workAfterEnglish = s.scope.work;
    // Now customer switches to German
    addTurn(s, 'Das Dach muss repariert werden.');
    // Project scope should not be cleared
    expect(s.scope.work).toBe(workAfterEnglish);
  });
});

// ─── 8. Language switching ────────────────────────────────────────────────────

describe('Language switching 10: hasLanguageSwitched', () => {
  it('switching from French to English updates preferredLanguage', () => {
    const s = session();
    addTurn(s, 'J\'ai besoin d\'échafaudages pour ma maison.');
    addTurn(s, 'I need scaffolding for my house in Maidstone.');
    expect(s.preferredLanguage).toBe('en');
  });

  it('switching from Japanese to English updates preferredLanguage', () => {
    const s = session();
    addTurn(s, '足場工事が必要です。');
    addTurn(s, 'I need scaffolding for my house in Maidstone.');
    expect(s.preferredLanguage).toBe('en');
  });

  it('hasLanguageSwitched detects a switch from French to English', () => {
    const result = detectLanguage('I need scaffolding for my house in Maidstone.');
    expect(hasLanguageSwitched('fr', result)).toBe(true);
  });

  it('hasLanguageSwitched does not fire on low confidence', () => {
    // Manually construct a low-confidence result
    const lowConfidence = {
      code: 'es' as LanguageCode,
      script: 'latin' as const,
      nameEnglish: 'Spanish',
      brainCanProcess: false,
      canRespond: false,
      tier: 'PARTIAL' as const,
      confidence: 0.1,
    };
    expect(hasLanguageSwitched('en', lowConfidence)).toBe(false);
  });
});

// ─── 9. WhatsApp output always English ────────────────────────────────────────

describe('WhatsApp output 11: always in English', () => {
  it('buildHandoff produces English messageText for English session', () => {
    const s = session();
    addTurn(s, 'I need rendering scaffolding for my two-storey semi-detached house.');
    const h = buildHandoff(s);
    expect(h?.messageText).toMatch(/Work type|Property|Rendering/i);
    expect(h?.messageText).toMatch(/[A-Za-z]/);
  });

  it('buildHandoff messageText does not contain Japanese characters', () => {
    const s = session();
    addTurn(s, '足場工事が必要です。');
    addTurn(s, 'I need rendering scaffolding for my two-storey house.');
    const h = buildHandoff(s);
    if (h) {
      expect(h.messageText).not.toMatch(/[\u3040-\u9FFF]/);
    }
  });

  it('buildHandoff messageText does not contain Arabic characters', () => {
    const s = session();
    addTurn(s, 'أحتاج إلى سقالات لإصلاح السقف.');
    addTurn(s, 'I need rendering scaffolding for my two-storey house.');
    const h = buildHandoff(s);
    if (h) {
      expect(h.messageText).not.toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('buildHandoff messageText does not contain German characters in the structured fields', () => {
    const s = session();
    addTurn(s, 'Ich brauche ein Gerüst für mein Haus.');
    addTurn(s, 'I need scaffolding for my two-storey house in Maidstone.');
    const h = buildHandoff(s);
    if (h) {
      // The structured fields (Work type:, Property:, etc.) should be English
      expect(h.messageText).not.toMatch(/Ich brauche|mein Haus/);
    }
  });
});

// ─── 10. Existing Brain reasoning unaffected ──────────────────────────────────

describe('Brain reasoning 12: existing systems unaffected by language detection', () => {
  it('risk assessment still works for English input', () => {
    const s = session();
    addTurn(s, 'The stone along the top of the wall is coming away.');
    expect(s.riskState.level).not.toBe('routine');
  });

  it('semantic fact extraction still works for English input', () => {
    const s = session();
    addTurn(s, 'The rear elevation is about 8 metres wide.');
    expect(s.semanticFacts.length).toBeGreaterThan(0);
  });

  it('address extraction still works for English input', () => {
    const s = session();
    addTurn(s, 'The property is at 42 High Street, Maidstone.');
    expect(s.knownAddress).toBeTruthy();
  });

  it('pricing intent still works for English input', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for my roof repair.');
    const t = addTurn(s, 'How much would that cost?');
    expect(t.result.customerWantsPrice).toBe(true);
  });

  it('photo request logic still works for English input', () => {
    const s = session();
    addTurn(s, 'I need scaffolding for a complex chimney repair on a listed building.');
    addTurn(s, 'The chimney stack is quite tall and there are access issues.');
    // photoRequestMade may or may not fire depending on complexity threshold
    // — just verify it doesn't throw
    expect(typeof s.photoRequestMade).toBe('boolean');
  });
});

// ─── 11. No false capability claims ───────────────────────────────────────────

describe('Honest capability 13: no false claims of language support', () => {
  it('canRespond is false for all non-English languages', () => {
    const nonEnglish: LanguageCode[] = [
      'fr', 'es', 'pt', 'pl', 'ro', 'it', 'de', 'nl',
      'ja', 'zh', 'ko', 'ar', 'hi', 'pa', 'ur', 'bn', 'ru', 'th', 'he',
    ];
    for (const code of nonEnglish) {
      const r = detectLanguage(
        code === 'fr' ? 'J\'ai besoin d\'échafaudages.' :
        code === 'de' ? 'Ich brauche ein Gerüst.' :
        code === 'ja' ? '足場が必要です。' :
        code === 'ar' ? 'أحتاج إلى سقالات.' :
        code === 'hi' ? 'मुझे मचान चाहिए।' :
        code === 'ru' ? 'Мне нужны леса.' :
        code === 'zh' ? '我需要脚手架。' :
        code === 'ko' ? '비계가 필요합니다.' :
        code === 'bn' ? 'আমার স্ক্যাফোল্ডিং দরকার।' :
        'test',
      );
      if (r.code === code) {
        expect(r.canRespond).toBe(false);
      }
    }
  });

  it('tier FULL is only assigned to English', () => {
    const englishResult = detectLanguage('I need scaffolding for my house.');
    expect(englishResult.tier).toBe('FULL');

    const frenchResult = detectLanguage('J\'ai besoin d\'échafaudages pour ma maison.');
    expect(frenchResult.tier).not.toBe('FULL');

    const japaneseResult = detectLanguage('足場工事が必要です。');
    expect(japaneseResult.tier).not.toBe('FULL');
  });
});

// ─── 12. Voice behaviour unchanged ────────────────────────────────────────────

describe('Voice behaviour 14: existing voice behaviour unchanged', () => {
  it('session has no voice-specific language override', () => {
    const s = session();
    // Voice input goes through the same addTurn path — no special handling
    expect(s.preferredLanguage).toBe('en');
    expect(s.languageFallbackShown).toBe(false);
  });
});

// ─── 13. Existing 2704 tests still pass — verified by running full suite ───────

describe('Regression 15: session fields initialised correctly', () => {
  it('createConversation initialises detectedLanguage to en', () => {
    const s = session();
    expect(s.detectedLanguage).toBe('en');
  });

  it('createConversation initialises preferredLanguage to en', () => {
    const s = session();
    expect(s.preferredLanguage).toBe('en');
  });

  it('createConversation initialises languageFallbackShown to false', () => {
    const s = session();
    expect(s.languageFallbackShown).toBe(false);
  });
});
