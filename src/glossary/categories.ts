import type { GlossaryCategory, GlossaryLanguage } from '../types.js';
import { sanitizeGlossaryLanguage } from './languages.js';

export const GLOSSARY_CATEGORY_LABELS: Readonly<
  Record<GlossaryCategory, Readonly<Record<GlossaryLanguage, string>>>
> = Object.freeze({
  basics: Object.freeze({
    tr: 'Temel Kavramlar',
    en: 'Basics',
    de: 'Grundlagen',
    es: 'Conceptos Básicos',
    fr: 'Bases',
    it: 'Concetti di Base',
    nl: 'Basisbegrippen',
    pt: 'Básico',
    pl: 'Podstawy',
    ru: 'Основы',
    zh: '基础概念',
    ja: '基本',
    ko: '기본 개념',
    sv: 'Grunder',
    no: 'Grunnleggende',
    da: 'Grundlæggende',
    hr: 'Osnove'
  }),
  consensus: Object.freeze({
    tr: 'Konsensüs & Ekonomi',
    en: 'Consensus & Economics',
    de: 'Konsens & Ökonomie',
    es: 'Consenso y Economía',
    fr: 'Consensus et Économie',
    it: 'Consenso ed Economia',
    nl: 'Consensus & Economie',
    pt: 'Consenso e Economia',
    pl: 'Konsensus i Ekonomia',
    ru: 'Консенсус и экономика',
    zh: '共识与经济模型',
    ja: 'コンセンサス・経済設計',
    ko: '합의 및 경제 모델',
    sv: 'Konsensus & Ekonomi',
    no: 'Konsensus og økonomi',
    da: 'Konsensus & Økonomi',
    hr: 'Konsenzus i ekonomija'
  }),
  mining: Object.freeze({
    tr: 'Madencilik (ADAM)',
    en: 'Mining (ADAM)',
    de: 'Mining (ADAM)',
    es: 'Minería (ADAM)',
    fr: 'Minage (ADAM)',
    it: 'Mining (ADAM)',
    nl: 'Mining (ADAM)',
    pt: 'Mineração (ADAM)',
    pl: 'Kopanie (ADAM)',
    ru: 'Майнинг (ADAM)',
    zh: '挖矿 (ADAM)',
    ja: 'マイニング (ADAM)',
    ko: '채굴 (ADAM)',
    sv: 'Mining (ADAM)',
    no: 'Utvinning (ADAM)',
    da: 'Mining (ADAM)',
    hr: 'Rudarenje (ADAM)'
  }),
  staking: Object.freeze({
    tr: 'Staking & Çarpanlar',
    en: 'Staking & Multipliers',
    de: 'Staking & Multiplikatoren',
    es: 'Staking y Multiplicadores',
    fr: 'Staking et Multiplicateurs',
    it: 'Staking e Moltiplicatori',
    nl: 'Staking & Vermenigvuldigers',
    pt: 'Staking e Multiplicadores',
    pl: 'Staking i Mnożniki',
    ru: 'Стейкинг и множители',
    zh: '质押与权重倍数',
    ja: 'ステーキング・倍率',
    ko: '스테이킹 및 배수',
    sv: 'Staking & Multiplikatorer',
    no: 'Staking og multiplikatorer',
    da: 'Staking & Multiplikatorer',
    hr: 'Staking i množitelji'
  }),
  contracts: Object.freeze({
    tr: 'Akıllı Kontratlar (MESCAL)',
    en: 'Smart Contracts (MESCAL)',
    de: 'Smart Contracts (MESCAL)',
    es: 'Contratos Inteligentes (MESCAL)',
    fr: 'Contrats Intelligents (MESCAL)',
    it: 'Smart Contract (MESCAL)',
    nl: 'Smart Contracts (MESCAL)',
    pt: 'Contratos Inteligentes (MESCAL)',
    pl: 'Inteligentne Kontrakty (MESCAL)',
    ru: 'Смарт-контракты (MESCAL)',
    zh: '智能合约 (MESCAL)',
    ja: 'スマートコントラクト (MESCAL)',
    ko: '스마트 컨트랙트 (MESCAL)',
    sv: 'Smarta Kontrakt (MESCAL)',
    no: 'Smarte Kontrakter (MESCAL)',
    da: 'Smarte Kontrakter (MESCAL)',
    hr: 'Pametni ugovori (MESCAL)'
  }),
  masternodes: Object.freeze({
    tr: 'Masternode & KTDIP3',
    en: 'Masternodes & KTDIP3',
    de: 'Masternodes & KTDIP3',
    es: 'Masternodos y KTDIP3',
    fr: 'Masternodes et KTDIP3',
    it: 'Masternode e KTDIP3',
    nl: 'Masternodes & KTDIP3',
    pt: 'Masternodes e KTDIP3',
    pl: 'Masternody i KTDIP3',
    ru: 'Мастерноды и KTDIP3',
    zh: '主节点与 KTDIP3',
    ja: 'マスターノード & KTDIP3',
    ko: '마스터노드 및 KTDIP3',
    sv: 'Masternoder & KTDIP3',
    no: 'Masternoder og KTDIP3',
    da: 'Masternoder & KTDIP3',
    hr: 'Masternodeovi i KTDIP3'
  }),
  security: Object.freeze({
    tr: 'Güvenlik & Hafif Cüzdan',
    en: 'Security & Light Wallet',
    de: 'Sicherheit & Light Wallet',
    es: 'Seguridad y Billetera Ligera',
    fr: 'Sécurité et Portefeuille Léger',
    it: 'Sicurezza e Light Wallet',
    nl: 'Beveiliging & Light Wallet',
    pt: 'Segurança e Carteira Leve',
    pl: 'Bezpieczeństwo i Lekki Portfel',
    ru: 'Безопасность и лёгкий кошелёк',
    zh: '安全与轻钱包',
    ja: 'セキュリティ・ライトウォレット',
    ko: '보안 및 라이트 월렛',
    sv: 'Säkerhet & Lätt Plånbok',
    no: 'Sikkerhet og lett lommebok',
    da: 'Sikkerhed & Let Tegnebog',
    hr: 'Sigurnost i laki novčanik'
  })
});

export function getCategoryLabel(category: GlossaryCategory, lang: string = 'tr'): string {
  const safeLang = sanitizeGlossaryLanguage(lang, 'tr');
  const map = Object.hasOwn(GLOSSARY_CATEGORY_LABELS, category)
    ? GLOSSARY_CATEGORY_LABELS[category]
    : undefined;
  return map ? map[safeLang] : String(category);
}
