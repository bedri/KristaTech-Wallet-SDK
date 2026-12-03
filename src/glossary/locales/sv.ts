import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_SV: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-timmars Låst Validatorplats',
    oneLiner: 'Lås 250 KRISTA i din plånbok i 24 timmar (2 880 block) för att tävla om en av 5 Coin-Lock-platser.',
    detail: 'Dina mynt lämnar aldrig dina privata nycklar; ett tidslås på blockkedjan (CLTV) förhindrar uttag till målblocket och låser upp dem automatiskt därefter.',
    example: 'Lås 250 KRISTA för att tävla om 5 Coin-Lock-platser i 10-platskommittén ADAM (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Äldre PoW-Lock-inträde (Avvecklat v2.3+)',
    oneLiner: 'Historisk 10 KRISTA-låsning som ersatts av KTIP-0016 med avgiftsfritt 0 KRISTA-inträde.',
    detail: 'Behålls enbart för indexering av äldre transaktioner; nya miners använder 0 KRISTA (registerminer pow) eller 250 KRISTA Coin-Lock.',
    example: 'Ingen deposition på 10 KRISTA behövs längre — börja direkt med 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Gratis Startmining (0 KRISTA)',
    oneLiner: 'Gå med i mining med 0 KRISTA via CPU-beräkning för en ~2 timmars (240 block, max 150) provplats.',
    detail: 'Reserverar 5 permanenta platser i 10-platskommittén ADAM så att nya användare tjänar KRISTA utan börs eller faucet.',
    example: 'Börja med 0 KRISTA, samla belöningar och gå sedan vidare till 250 KRISTA Coin-Lock.'
  }),
  pol: Object.freeze({
    plainTitle: 'Tidslåst Staking-multiplikator (upp till 3x)',
    oneLiner: 'Lås mynt till en framtida blockhöjd under egna nycklar för att öka din PoS-stakingvikt upp till 3 gånger.',
    detail: 'Låsta mynt förblir självkontrollerade och fortsätter att staka löpande; ju längre låsning (upp till 50 000 block), desto högre multiplikator.',
    example: 'Att låsa 1 000 KRISTA i 50 000 block (~17 dagar) ger 3 000 KRISTA effektiv stakingvikt.'
  }),
  pob: Object.freeze({
    plainTitle: 'Permanent Burn-multiplikator (upp till 6x)',
    oneLiner: 'Att permanent bränna KRISTA till en ospenderbar adress ökar aktiv stakingvikt med upp till 6x över avtagande tid.',
    detail: 'Brända mynt tas permanent ur cirkulation. Bonusen avtar linjärt över 500 000 block (~173 dagar) med rättvisetak per UTXO.',
    example: 'Avancerat val för dedikerade stakers; vardagliga betalningar kräver aldrig bränning.'
  }),
  pom: Object.freeze({
    plainTitle: 'Masternode Lojalitetsbonus (1,25x)',
    oneLiner: 'Belönar kontinuerligt aktiva 4 200 KRISTA Masternoder med upp till +25% extra PoS-stakingvikt.',
    detail: 'Balanserad till 1,25x under Fairness-regler så drifttid belönas utan att överskugga PoL (3x) eller vanliga stakers.',
    example: 'En Masternode aktiv i 100 000 block får en 1,25x viktmultiplikator utöver sina MN-intäkter.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Masternode Signeringsråd (2/3+1 BFT-Finalitet)',
    oneLiner: 'Ett roterande Masternode-quorum medsignerar varje block med kompakt O(1) 99B BLS-signatur.',
    detail: 'Skalar dynamiskt mellan 5 och 15 medlemmar (4/5 till 11/15 BFT-majoritet) och delar upp till 35% av nettovelöningen (lag-1).',
    example: 'När ett block har fått LLMQ-signatur kan en angripare inte omorganisera kedjan i tysthet.'
  }),
  adam: Object.freeze({
    plainTitle: 'Kooperativ Blockproduktion (KTIP-0016 5+5)',
    oneLiner: 'Strikt rollseparation: en 10-plats minerkommitté (5 Coin-Lock + 5 Gratis) samverkar med MN-koordinatorer.',
    detail: 'Endast de 10 miningsplatserna löser 17-algoritmpussel medan Masternoder sköter LLMQ-finalitet och samordning.',
    example: 'Var 30:e sekund roterar ett VRF-frö 5+5-kommittén och betalar lika till varje löst plats.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Balanserad Model D-Fördelning (45/35/20)',
    oneLiner: 'Fördelar 93%-nettopoolen mellan Masternoder (45%), ADAM-miners (35%+) och Producenter (20%) med KTIP-0015.',
    detail: 'Efter 7% Utvecklarkassa (240-block epok): 10% passiv MN, upp till 35% LLMQ (vid M < 25 flyttas M/25-överskott till ADAM), 35%+ till 10 platser och 20% producent (17% staker + 3% coord).',
    example: 'Olösta platsandelar delas via KTBRN 50% till bränning och 50% till Utvecklarkassan.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Deklarativa Smarta Kontrakt utan Gas',
    oneLiner: 'Loopfria JSON-mallar som kompileras direkt till Lager-1 Bitcoin Script och Taproot-utdata (kt1p...).',
    detail: 'Stöder deposition (escrow), arvsväxlar, atomiska byten (HTLC) och tidsvalv utan oförutsägbara gasavgifter.',
    example: 'Lås medel i ett 2-av-3 medlat escrow-kontrakt på kt1p... utan att skriva Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Modern Integritets- och Kontraktsadress',
    oneLiner: 'Adresser som börjar med kt1p... stöder Schnorr-nyckelsignering och dolda MESCAL-kontraktsgrenar.',
    detail: 'Vardagsbetalningar använder KT... (P2PKH), medan kt1p... (BIP-350 Bech32m) håller oanvända kontraktsvillkor dolda på kedjan.',
    example: 'Endast den faktiskt utförda spenderingsgrenen blir synlig i blockkedjan.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Nätverkets Ryggradsserver',
    oneLiner: 'En dygnet-runt-nod med 4 200 KRISTA i säkerhet som deltar i ADAM-validering och LLMQ-finalitet.',
    detail: 'Med KTDIP3 Hot/Cold-separation stannar dina 4 200 KRISTA i din kalla plånbok medan VPS:en endast håller operatörens BLS-nyckel.',
    example: 'Flera Masternoder kan dela samma statiska IPv4-adress.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Deterministisk On-Chain Masternode-Standard',
    oneLiner: 'Lagrar Masternode-status direkt på kedjan (ProRegTx) med tydlig åtskillnad mellan ägare- och operatörsnycklar.',
    detail: 'Varje nod beräknar exakt samma aktiva lista och VPS-operatören kan aldrig spendera din säkerhet.',
    example: 'Ett klick på Start i din kalla plånbok sänder automatiskt ProRegTx-transaktionen.'
  }),
  spv: Object.freeze({
    plainTitle: 'Snabb Lättviktig Merkle-Verifiering',
    oneLiner: 'Verifierar transaktioner via Merkle-bevis och blockhuvuden utan att ladda ned gigabyte av historik.',
    detail: 'Privata nycklar lämnar aldrig enheten: plånboken frågar publika scripthashes, signerar lokalt och jämför flera servrar.',
    example: 'Lätta skrivbords-, webbläsar- och mobilplånböcker synkroniseras på några sekunder.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Format för Offline- & Flerpartssignering',
    oneLiner: 'BIP174-format för att säkert skicka osignerade eller delvis signerade transaktioner mellan online- och offline-enheter.',
    detail: 'Skapa i bevakningsläge, signera offline utan internet, slå ihop signaturer och sänd ut.',
    example: 'Perfekt för air-gapped kallsignering eller gemensam finansiering av Masternoder.'
  }),
  cltv: Object.freeze({
    plainTitle: 'On-Chain Block-/Tidslås',
    oneLiner: 'Protokollregel som hindrar att ett saldo spenderas före vald blockhöjd eller tidpunkt.',
    detail: 'Så snart målblockhöjden nås blir saldot automatiskt spenderbart med din vanliga privata nyckel.',
    example: 'Driver Coin-Lock (250 KRISTA) och PoL-stakingmultiplikatorer.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Individuella Ospenderade Myntdelar',
    oneLiner: 'Ditt saldo är summan av enskilda ospenderade utdata (UTXO) som tillhör dina adresser.',
    detail: 'Varje UTXO är fristående (fri, låst eller mognar). Lättplånboken skyddar automatiskt låsta UTXO vid överföringar.',
    example: 'När du skickar KRISTA hoppar plånboken automatiskt över din låsta 250 KRISTA Coin-Lock-UTXO.'
  }),
  immature: Object.freeze({
    plainTitle: 'Mognadstid för Nya Belöningar (100 Block)',
    oneLiner: 'Nya mining-, staking- eller Masternode-belöningar kräver 100 bekräftelser (~50 min på Mainnet).',
    detail: '100 block på Mainnet (15 på Testnet, 10 på Regtest) förhindrar uttag av belöningar från föräldralösa block.',
    example: 'Efter 100 bekräftelser flyttas beloppet automatiskt till Tillgängligt saldo.'
  })
});
