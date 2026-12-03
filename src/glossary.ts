import type {
  GlossaryCategory,
  GlossaryEntry,
  GlossaryLanguage,
  GlossaryTermId,
  GlossaryTranslation,
  ScriptType
} from './types.js';
import { GLOSSARY_LANGUAGES, sanitizeGlossaryLanguage } from './glossary/languages.js';
import { GLOSSARY_CATEGORY_LABELS, getCategoryLabel } from './glossary/categories.js';
import { SIMPLE_SCRIPT_LABELS, getSimpleScriptLabel } from './glossary/scripts.js';
import { LOCALE_TR } from './glossary/locales/tr.js';
import { LOCALE_EN } from './glossary/locales/en.js';
import { LOCALE_DE } from './glossary/locales/de.js';
import { LOCALE_ES } from './glossary/locales/es.js';
import { LOCALE_FR } from './glossary/locales/fr.js';
import { LOCALE_IT } from './glossary/locales/it.js';
import { LOCALE_NL } from './glossary/locales/nl.js';
import { LOCALE_PT } from './glossary/locales/pt.js';
import { LOCALE_PL } from './glossary/locales/pl.js';
import { LOCALE_RU } from './glossary/locales/ru.js';
import { LOCALE_ZH } from './glossary/locales/zh.js';
import { LOCALE_JA } from './glossary/locales/ja.js';
import { LOCALE_KO } from './glossary/locales/ko.js';
import { LOCALE_SV } from './glossary/locales/sv.js';
import { LOCALE_NO } from './glossary/locales/no.js';
import { LOCALE_DA } from './glossary/locales/da.js';
import { LOCALE_HR } from './glossary/locales/hr.js';

export {
  GLOSSARY_LANGUAGES,
  GLOSSARY_CATEGORY_LABELS,
  SIMPLE_SCRIPT_LABELS,
  sanitizeGlossaryLanguage,
  getCategoryLabel,
  getSimpleScriptLabel
};

const LOCALE_MAPS: Readonly<
  Record<GlossaryLanguage, Readonly<Record<GlossaryTermId, GlossaryTranslation>>>
> = Object.freeze({
  tr: LOCALE_TR,
  en: LOCALE_EN,
  de: LOCALE_DE,
  es: LOCALE_ES,
  fr: LOCALE_FR,
  it: LOCALE_IT,
  nl: LOCALE_NL,
  pt: LOCALE_PT,
  pl: LOCALE_PL,
  ru: LOCALE_RU,
  zh: LOCALE_ZH,
  ja: LOCALE_JA,
  ko: LOCALE_KO,
  sv: LOCALE_SV,
  no: LOCALE_NO,
  da: LOCALE_DA,
  hr: LOCALE_HR
});

interface GlossaryTermMeta {
  readonly id: GlossaryTermId;
  readonly technicalTerm: string;
  readonly category: GlossaryCategory;
  readonly qtFaqTopic: number;
}

const TERM_METADATA: readonly GlossaryTermMeta[] = [
  { id: 'coin_lock', technicalTerm: 'Coin-Lock (250 KRISTA)', category: 'mining', qtFaqTopic: 5 },
  { id: 'pow_lock', technicalTerm: 'PoW-Lock (10 KRISTA • Retired v2.3+)', category: 'mining', qtFaqTopic: 5 },
  { id: 'zerocoin_pow', technicalTerm: 'Free Entry PoW (0 KRISTA • 150 Cap)', category: 'mining', qtFaqTopic: 5 },
  { id: 'pol', technicalTerm: 'PoL (Proof of Lock)', category: 'staking', qtFaqTopic: 6 },
  { id: 'pob', technicalTerm: 'PoB (Proof of Burn)', category: 'staking', qtFaqTopic: 6 },
  { id: 'pom', technicalTerm: 'PoM (Proof of Masternode)', category: 'masternodes', qtFaqTopic: 6 },
  { id: 'llmq', technicalTerm: 'LLMQ (2/3+1 BFT Quorum • O(1) BLS)', category: 'consensus', qtFaqTopic: 8 },
  { id: 'adam', technicalTerm: 'ADAM (KTIP-0016 5+5 Consensus)', category: 'consensus', qtFaqTopic: 1 },
  { id: 'model_d', technicalTerm: 'Model D (45/35/20 + KTIP-0015)', category: 'consensus', qtFaqTopic: 4 },
  { id: 'mescal', technicalTerm: 'MESCAL Smart Contracts', category: 'contracts', qtFaqTopic: 11 },
  { id: 'taproot', technicalTerm: 'Taproot / Bech32m (kt1p...)', category: 'contracts', qtFaqTopic: 2 },
  { id: 'masternode', technicalTerm: 'Masternode (4,200 KRISTA)', category: 'masternodes', qtFaqTopic: 8 },
  { id: 'ktdip3', technicalTerm: 'KTDIP3 (Deterministic Masternode)', category: 'masternodes', qtFaqTopic: 9 },
  { id: 'spv', technicalTerm: 'SPV (Simplified Payment Verification)', category: 'security', qtFaqTopic: 14 },
  { id: 'psbt', technicalTerm: 'PSBT (Partially Signed Transaction)', category: 'security', qtFaqTopic: 12 },
  { id: 'cltv', technicalTerm: 'CLTV (CheckLockTimeVerify)', category: 'basics', qtFaqTopic: 3 },
  { id: 'utxo', technicalTerm: 'UTXO (Unspent Transaction Output)', category: 'basics', qtFaqTopic: 3 },
  { id: 'immature', technicalTerm: 'Immature Reward (100 Blocks)', category: 'basics', qtFaqTopic: 3 }
];

function buildEntry(meta: GlossaryTermMeta): GlossaryEntry {
  const translations = {} as Record<GlossaryLanguage, GlossaryTranslation>;
  for (const langInfo of GLOSSARY_LANGUAGES) {
    translations[langInfo.code] = LOCALE_MAPS[langInfo.code][meta.id];
  }
  const frozenTranslations = Object.freeze(translations) as Readonly<
    Record<GlossaryLanguage, GlossaryTranslation>
  >;

  return Object.freeze({
    id: meta.id,
    technicalTerm: meta.technicalTerm,
    category: meta.category,
    qtFaqTopic: meta.qtFaqTopic,
    tr: LOCALE_TR[meta.id],
    en: LOCALE_EN[meta.id],
    translations: frozenTranslations
  });
}

/**
 * 17-language plain-language glossary shared across KRISTA Lite,
 * Browser Extension, Mobile Wallet, Explorer, MESCAL Web, Website, and Qt tooltips.
 * `qtFaqTopic` maps directly to the 14-topic guide in `settingsfaqwidget.cpp`.
 */
export const KRISTA_GLOSSARY: ReadonlyArray<GlossaryEntry> = Object.freeze(
  TERM_METADATA.map(buildEntry)
);

export interface LocalizedGlossaryItem extends GlossaryTranslation {
  readonly id: GlossaryTermId;
  readonly technicalTerm: string;
  readonly category: GlossaryCategory;
  readonly categoryLabel: string;
  readonly qtFaqTopic: number;
  readonly language: GlossaryLanguage;
}

export function getGlossaryTerm(id: string): GlossaryEntry | undefined {
  return KRISTA_GLOSSARY.find((item) => item.id === id);
}

export function getLocalizedGlossaryTerm(
  id: string,
  lang: string = 'tr'
): LocalizedGlossaryItem | undefined {
  const entry = getGlossaryTerm(id);
  if (!entry) return undefined;
  const safeLang = sanitizeGlossaryLanguage(lang, 'tr');
  const loc = entry.translations[safeLang];
  return {
    id: entry.id,
    technicalTerm: entry.technicalTerm,
    category: entry.category,
    categoryLabel: getCategoryLabel(entry.category, safeLang),
    qtFaqTopic: entry.qtFaqTopic,
    language: safeLang,
    plainTitle: loc.plainTitle,
    oneLiner: loc.oneLiner,
    detail: loc.detail,
    example: loc.example
  };
}

export function getLocalizedGlossary(lang: string = 'tr'): LocalizedGlossaryItem[] {
  const safeLang = sanitizeGlossaryLanguage(lang, 'tr');
  return KRISTA_GLOSSARY.map((entry) => {
    const loc = entry.translations[safeLang];
    return {
      id: entry.id,
      technicalTerm: entry.technicalTerm,
      category: entry.category,
      categoryLabel: getCategoryLabel(entry.category, safeLang),
      qtFaqTopic: entry.qtFaqTopic,
      language: safeLang,
      plainTitle: loc.plainTitle,
      oneLiner: loc.oneLiner,
      detail: loc.detail,
      example: loc.example
    };
  });
}

export function getGlossaryByCategory(category: GlossaryCategory): GlossaryEntry[] {
  return KRISTA_GLOSSARY.filter((item) => item.category === category);
}

export function searchGlossary(query: string, lang: string = 'tr'): GlossaryEntry[] {
  const safeLang = sanitizeGlossaryLanguage(lang, 'tr');
  const q = query.trim().toLowerCase();
  if (!q) return [...KRISTA_GLOSSARY];
  return KRISTA_GLOSSARY.filter((item) => {
    const loc = item.translations[safeLang];
    const enLoc = item.translations.en;
    return (
      item.id.toLowerCase().includes(q) ||
      item.technicalTerm.toLowerCase().includes(q) ||
      loc.plainTitle.toLowerCase().includes(q) ||
      loc.oneLiner.toLowerCase().includes(q) ||
      loc.detail.toLowerCase().includes(q) ||
      enLoc.plainTitle.toLowerCase().includes(q) ||
      enLoc.oneLiner.toLowerCase().includes(q)
    );
  });
}

export type { ScriptType };
