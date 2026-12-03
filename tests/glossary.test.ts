import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  GLOSSARY_CATEGORY_LABELS,
  GLOSSARY_LANGUAGES,
  KRISTA_GLOSSARY,
  SIMPLE_SCRIPT_LABELS,
  getCategoryLabel,
  getLocalizedGlossary,
  getLocalizedGlossaryTerm,
  getSimpleScriptLabel,
  sanitizeGlossaryLanguage,
  searchGlossary
} from '../dist/index.js';
import type { GlossaryCategory, ScriptType } from '../dist/index.js';

describe('17-Language KRISTA Plain-Language Glossary', () => {
  it('supports all 17 frozen ecosystem languages', () => {
    assert.equal(GLOSSARY_LANGUAGES.length, 17);
    assert.equal(Object.isFrozen(GLOSSARY_LANGUAGES), true);
    assert.equal(Object.isFrozen(KRISTA_GLOSSARY), true);
    const codes = GLOSSARY_LANGUAGES.map((l) => l.code);
    for (const expected of [
      'tr', 'en', 'de', 'es', 'fr', 'it', 'nl', 'pt', 'pl', 'ru', 'zh', 'ja', 'ko', 'sv', 'no', 'da', 'hr'
    ]) {
      assert.ok(codes.includes(expected as any), `Missing language ${expected}`);
    }
  });

  it('maintains 100% key parity, non-empty strings, and non-English translations across all 18 terms × 17 languages', () => {
    assert.equal(KRISTA_GLOSSARY.length, 18);

    for (const entry of KRISTA_GLOSSARY) {
      assert.equal(Object.isFrozen(entry), true);
      assert.equal(Object.isFrozen(entry.translations), true);
      assert.deepEqual(entry.tr, entry.translations.tr);
      assert.deepEqual(entry.en, entry.translations.en);

      const enTitle = entry.translations.en.plainTitle;
      const enOneLiner = entry.translations.en.oneLiner;

      for (const lang of GLOSSARY_LANGUAGES) {
        const loc = entry.translations[lang.code];
        assert.ok(loc, `Missing ${lang.code} for ${entry.id}`);
        assert.equal(Object.isFrozen(loc), true);
        for (const field of ['plainTitle', 'oneLiner', 'detail', 'example'] as const) {
          assert.equal(typeof loc[field], 'string');
          assert.ok(loc[field].trim().length > 0, `Empty ${lang.code}.${entry.id}.${field}`);
        }
        if (lang.code !== 'en') {
          assert.notEqual(
            loc.oneLiner,
            enOneLiner,
            `${lang.code}.${entry.id}.oneLiner must be genuinely translated (not copied from English)`
          );
          assert.notEqual(
            loc.plainTitle,
            enTitle,
            `${lang.code}.${entry.id}.plainTitle must be translated`
          );
        }
      }
    }
  });

  it('provides localized category and script labels across all 17 languages', () => {
    const categories = Object.keys(GLOSSARY_CATEGORY_LABELS) as GlossaryCategory[];
    const scripts = Object.keys(SIMPLE_SCRIPT_LABELS) as ScriptType[];
    assert.equal(categories.length, 7);
    assert.equal(scripts.length, 10);

    for (const lang of GLOSSARY_LANGUAGES) {
      for (const cat of categories) {
        const label = getCategoryLabel(cat, lang.code);
        assert.ok(label.trim().length > 0, `Empty category label ${cat} for ${lang.code}`);
      }
      for (const script of scripts) {
        const label = getSimpleScriptLabel(script, lang.code);
        assert.ok(label.trim().length > 0, `Empty script label ${script} for ${lang.code}`);
      }
    }
  });

  it('sanitizes locale tags safely and blocks prototype-pollution keys', () => {
    assert.equal(sanitizeGlossaryLanguage('en-US'), 'en');
    assert.equal(sanitizeGlossaryLanguage('zh-CN'), 'zh');
    assert.equal(sanitizeGlossaryLanguage('hr_HR'), 'hr');
    assert.equal(sanitizeGlossaryLanguage('nb-NO'), 'no');
    assert.equal(sanitizeGlossaryLanguage('nn'), 'no');
    assert.equal(sanitizeGlossaryLanguage('pt-BR'), 'pt');
    assert.equal(sanitizeGlossaryLanguage('unknown_locale', 'tr'), 'tr');
    assert.equal(sanitizeGlossaryLanguage(null, 'en'), 'en');
    assert.equal(sanitizeGlossaryLanguage('__proto__', 'en'), 'en');
    assert.equal(sanitizeGlossaryLanguage('constructor', 'en'), 'en');
    assert.equal(sanitizeGlossaryLanguage('toString', 'tr'), 'tr');
    assert.equal(sanitizeGlossaryLanguage('prototype', 'tr'), 'tr');
  });

  it('supports localized lookup and search across German, Japanese, Russian, Turkish, and unknown fallback', () => {
    const deTerm = getLocalizedGlossaryTerm('coin_lock', 'de-DE');
    assert.ok(deTerm);
    assert.equal(deTerm.language, 'de');
    assert.match(deTerm.plainTitle, /Validator/);

    const jaList = getLocalizedGlossary('ja');
    assert.equal(jaList.length, 18);
    assert.equal(jaList[0]!.language, 'ja');

    assert.ok(searchGlossary('Sperre', 'de').length >= 1);
    assert.ok(searchGlossary('ブロック', 'ja').length >= 3);
    assert.ok(searchGlossary('валидатор', 'ru').length >= 1);
    assert.ok(searchGlossary('kilit', 'tr').length >= 3);
    // Unknown locale "ar" safely falls back without throwing
    assert.ok(searchGlossary('Coin-Lock', 'ar').length >= 1);
  });
});
