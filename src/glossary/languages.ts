import type { GlossaryLanguage, GlossaryLanguageInfo } from '../types.js';

export const GLOSSARY_LANGUAGES: readonly GlossaryLanguageInfo[] = Object.freeze([
  Object.freeze({ code: 'tr', name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr' }),
  Object.freeze({ code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' }),
  Object.freeze({ code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' }),
  Object.freeze({ code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' }),
  Object.freeze({ code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' }),
  Object.freeze({ code: 'it', name: 'Italian', nativeName: 'Italiano', dir: 'ltr' }),
  Object.freeze({ code: 'nl', name: 'Dutch', nativeName: 'Nederlands', dir: 'ltr' }),
  Object.freeze({ code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' }),
  Object.freeze({ code: 'pl', name: 'Polish', nativeName: 'Polski', dir: 'ltr' }),
  Object.freeze({ code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr' }),
  Object.freeze({ code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr' }),
  Object.freeze({ code: 'ja', name: 'Japanese', nativeName: '日本語', dir: 'ltr' }),
  Object.freeze({ code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr' }),
  Object.freeze({ code: 'sv', name: 'Swedish', nativeName: 'Svenska', dir: 'ltr' }),
  Object.freeze({ code: 'no', name: 'Norwegian', nativeName: 'Norsk', dir: 'ltr' }),
  Object.freeze({ code: 'da', name: 'Danish', nativeName: 'Dansk', dir: 'ltr' }),
  Object.freeze({ code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', dir: 'ltr' })
]);

const SUPPORTED_LANGUAGE_SET = new Set<string>(GLOSSARY_LANGUAGES.map((l) => l.code));

/**
 * Normalizes any BCP-47 / POSIX locale tag (e.g. "en-US", "zh_CN", "nb-NO")
 * to one of the 17 supported KRISTA glossary languages while blocking prototype keys.
 */
export function sanitizeGlossaryLanguage(
  raw: unknown,
  fallback: GlossaryLanguage = 'en'
): GlossaryLanguage {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === '__proto__' || trimmed === 'constructor' || trimmed === 'prototype') {
    return fallback;
  }
  const primary = trimmed.split(/[-_@.]/)[0] ?? '';
  if (primary === 'nb' || primary === 'nn') {
    return 'no';
  }
  if (SUPPORTED_LANGUAGE_SET.has(primary)) {
    return primary as GlossaryLanguage;
  }
  return fallback;
}
