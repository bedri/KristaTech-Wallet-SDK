import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_NL: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-Uurs Vergrendelde Validatorzetel',
    oneLiner: 'Vergrendel 250 KRISTA 24 uur lang (2.880 blokken) in uw wallet voor een van de 5 Coin-Lock-zetels.',
    detail: 'Uw munten verlaten nooit uw privésleutels; een on-chain tijdslot (CLTV) voorkomt uitgaven tot de doelblokhoogte en ontgrendelt ze daarna automatisch.',
    example: 'Vergrendel 250 KRISTA om mee te dingen naar 5 Coin-Lock-zetels in het 10-zetel ADAM-comité (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Oude PoW-Lock-toegang (Uitgefaseerd v2.3+)',
    oneLiner: 'Historische vergrendeling van 10 KRISTA die onder KTIP-0016 is vervangen door gratis 0 KRISTA-deelname.',
    detail: 'Alleen behouden voor het indexeren van oudere transacties; nieuwe miners gebruiken 0 KRISTA (registerminer pow) of 250 KRISTA Coin-Lock.',
    example: 'Geen 10 KRISTA-borg meer nodig — begin direct met 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Gratis Starters-Mining (0 KRISTA)',
    oneLiner: 'Doe mee aan mining met 0 KRISTA via CPU-rekenkracht voor een proefperiode van ca. 2 uur (240 blokken, cap 150).',
    detail: 'Reserveert 5 blijvende zetels in het 10-zetel ADAM-comité zodat nieuwe gebruikers direct KRISTA verdienen zonder beurs of faucet.',
    example: 'Begin met 0 KRISTA, spaar beloningen op en stap optioneel over naar 250 KRISTA Coin-Lock.'
  }),
  pol: Object.freeze({
    plainTitle: 'Looptijd-Stakingvermenigvuldiger (tot 3x)',
    oneLiner: 'Vergrendel munten tot een toekomstige blokhoogte onder eigen sleutels om uw PoS-gewicht tot 3x te verhogen.',
    detail: 'Vergrendelde munten blijven in eigen beheer en blijven doorstaken tijdens de looptijd; hoe langer de vergrendeling (tot 50.000 blokken), hoe hoger de factor.',
    example: '1.000 KRISTA voor 50.000 blokken (~17 dagen) vergrendelen geeft 3.000 KRISTA effectief staking-gewicht.'
  }),
  pob: Object.freeze({
    plainTitle: 'Permanente Burn-Vermenigvuldiger (tot 6x)',
    oneLiner: 'Munten definitief verbranden naar een onbesteedbaar adres verhoogt uw actieve staking-gewicht aflopend tot 6x.',
    detail: 'Verbrande munten verdwijnen blijvend uit omloop. De persoonlijke bonus neemt lineair af over 500.000 blokken (~173 dagen) met eerlijkheidslimiet per UTXO.',
    example: 'Geavanceerde optie voor toegewijde stakers; voor dagelijks betalingsverkeer nooit nodig.'
  }),
  pom: Object.freeze({
    plainTitle: 'Masternode Loyaliteitsbonus (1,25x)',
    oneLiner: 'Beloon onafgebroken actieve 4.200-KRISTA-Masternodes met tot +25% extra PoS-stakinggewicht.',
    detail: 'Afgestemd op 1,25x volgens Fairness-regels zodat uptime beloond wordt zonder PoL (3x) of gewone stakers te overheersen.',
    example: 'Een Masternode die 100.000 blokken actief is ontvangt een 1,25x-factor naast zijn MN-beloningen.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Masternode Ondertekeningsraad (2/3+1 BFT-Finaliteit)',
    oneLiner: 'Een roulerend Masternode-quorum ondertekent elk blok met een compacte O(1) 99B BLS-handtekening.',
    detail: 'Schaalt dynamisch van 5 tot 15 leden (4/5 tot 11/15 BFT-meerderheid) en deelt tot 35% van de netto beloning (lag-1).',
    example: 'Zodra een blok de LLMQ-handtekening draagt, kan het niet ongemerkt worden teruggedraaid.'
  }),
  adam: Object.freeze({
    plainTitle: 'Coöperatieve Blokproductie (KTIP-0016 5+5)',
    oneLiner: 'Strikte rolscheiding: een 10-zetel mijnwerkerscomité (5 Coin-Lock + 5 Gratis) werkt samen met MN-coördinatoren.',
    detail: 'Alleen de 10 geselecteerde mijnzetels lossen 17-algoritme-puzzels op terwijl Masternodes LLMQ-finaliteit en coördinatie verzorgen.',
    example: 'Elke 30 seconden rouleert een VRF-seed het 5+5-comité en betaalt opgeloste zetels gelijk uit.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Evenwichtige Model D Verdeling (45/35/20)',
    oneLiner: 'Verdeelt de 93% nettopoule tussen Masternodes (45%), ADAM-miners (35%+) en Producenten (20%) via KTIP-0015.',
    detail: 'Na 7% Treasury (240-blok tijdvak): 10% passieve MN, tot 35% LLMQ (bij M < 25 schuift het M/25-overschot naar ADAM), 35%+ voor 10 zetels en 20% voor de producent (17% staker + 3% coord).',
    example: 'Onopgeëiste zetelbeloningen gaan via KTBRN voor 50% naar Burn en 50% naar de Treasury.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Declaratieve Smart Contracts zonder Gas',
    oneLiner: 'Lusvrije JSON-contract­sjablonen die direct worden gecompileerd naar Laag-1 Bitcoin Script en Taproot (kt1p...).',
    detail: 'Ondersteunt escrow, erfenisschakelaars, HTLC-atomic-swaps en tijdsloten met voorspelbare uitvoering zonder gas-verrassingen.',
    example: 'Zet bedragen vast in een 2-van-3 escrow op een kt1p...-adres zonder Solidity te schrijven.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Modern Privacy- en Contractadres',
    oneLiner: 'Adressen beginnend met kt1p... ondersteunen Schnorr-sleutelbetalingen en verborgen MESCAL-contracttakken.',
    detail: 'Gewone transacties gebruiken KT... (P2PKH), terwijl kt1p... (BIP-350 Bech32m) ongebruikte contractvoorwaarden op de blockchain verborgen houdt.',
    example: 'Alleen het daadwerkelijk uitgevoerde uitgavenpad wordt zichtbaar op de keten.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Netwerk-Backbone Server',
    oneLiner: 'Een 24/7 volledige node met 4.200 KRISTA onderpand die deelneemt aan ADAM-validatie en LLMQ-finaliteit.',
    detail: 'Met KTDIP3 Hot/Cold-scheiding blijven uw 4.200 KRISTA veilig in uw cold wallet; de VPS heeft alleen de operator-BLS-sleutel.',
    example: 'Meerdere Masternodes kunnen hetzelfde statische IPv4-adres delen.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'On-Chain Deterministische Masternode-Standaard',
    oneLiner: 'Slaat Masternode-registraties (ProRegTx) op de keten op met strikte scheiding tussen eigenaar en operator.',
    detail: 'Elke node berekent exact dezelfde actieve lijst en de VPS-operator kan uw 4.200 KRISTA nooit uitgeven.',
    example: 'Klikken op Start in de Cold Wallet verzendt automatisch een ProRegTx-transactie.'
  }),
  spv: Object.freeze({
    plainTitle: 'Lichte Merkle-Verificatie',
    oneLiner: 'Verifieert transacties met Merkle-bewijzen en blokheaders zonder gigabytes aan geschiedenis te downloaden.',
    detail: 'Privésleutels verlaten nooit uw apparaat. De wallet vraagt publieke scripthashes op, tekent lokaal en controleert meerdere servers.',
    example: 'Light-, browser- en mobiele wallets zijn binnen seconden gesynchroniseerd.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Offline- & Multiparty-Ondertekenformaat',
    oneLiner: 'BIP174-formaat om ongetekende of deels getekende transacties veilig tussen online en offline apparaten te delen.',
    detail: 'Bereid voor in watch-only modus, onderteken veilig offline, voeg handtekeningen samen en verzend naar het netwerk.',
    example: 'Ideaal voor air-gapped cold signing of gezamenlijke Masternode-financiering.'
  }),
  cltv: Object.freeze({
    plainTitle: 'On-Chain Blok-/Tijdslot',
    oneLiner: 'Protocolregel die voorkomt dat een uitvoer vóór een gekozen blokhoogte of tijdstip wordt besteed.',
    detail: 'Zodra de ingestelde blokhoogte is bereikt, wordt het saldo automatisch weer besteedbaar met uw gewone privésleutel.',
    example: 'Vormt de technische basis voor Coin-Lock (250 KRISTA) en PoL-staking.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Losse Onbestede Muntstukken',
    oneLiner: 'Uw saldo is de optelsom van afzonderlijke onbestede transactie-uitvoeren (UTXO’s) op uw adressen.',
    detail: 'Elke UTXO is zelfstandig (vrij, vergrendeld of in rijping). De lichte wallet beschermt vergrendelde UTXO’s automatisch bij betalingen.',
    example: 'Bij een gewone overschrijving slaat de wallet automatisch uw 250 KRISTA Coin-Lock-UTXO over.'
  }),
  immature: Object.freeze({
    plainTitle: 'Rijping van Nieuwe Beloningen (100 Blokken)',
    oneLiner: 'Verse mining-, staking- of Masternode-beloningen vereisen 100 bevestigingen (~50 min op Mainnet).',
    detail: '100 blokken op Mainnet (15 op Testnet, 10 op Regtest) voorkomen het uitgeven van beloningen uit verweesde blokken.',
    example: 'Na 100 bevestigingen verhuist het bedrag automatisch naar Beschikbaar saldo.'
  })
});
