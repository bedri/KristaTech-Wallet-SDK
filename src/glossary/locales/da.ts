import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_DA: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-timers Låst Validatorplads',
    oneLiner: 'Lås 250 KRISTA i din tegnebog i 24 timer (2.880 blokke) for at dyste om én af 5 Coin-Lock-pladser.',
    detail: 'Dine mønter forlader aldrig dine private nøgler; en tidslås på kæden (CLTV) blokerer forbrug indtil målblokhøjden og frigiver automatisk bagefter.',
    example: 'Lås 250 KRISTA for at konkurrere om 5 Coin-Lock-pladser i 10-pladskomitéen ADAM (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Tidligere PoW-Lock-Adgang (Udfaset v2.3+)',
    oneLiner: 'Historisk 10 KRISTA-låsning der i KTIP-0016 er erstattet af gratis 0 KRISTA-adgang.',
    detail: 'Bevares kun til indeksering af ældre transaktioner; nye minere bruger 0 KRISTA (registerminer pow) eller 250 KRISTA Coin-Lock.',
    example: 'Der kræves ikke længere 10 KRISTA — begynd direkte med 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Gratis Starter-mining (0 KRISTA)',
    oneLiner: 'Deltag med 0 KRISTA via CPU-kraft til en ~2-timers (240 blokke, loft 150) prøveplads.',
    detail: 'Reserverer 5 faste pladser i 10-pladskomitéen ADAM så nye brugere kan optjene KRISTA uden børs eller faucet.',
    example: 'Start med 0 KRISTA, opspar belønninger og skift til en 250 KRISTA Coin-Lock-plads.'
  }),
  pol: Object.freeze({
    plainTitle: 'Tidslåst Staking-multiplikator (op til 3x)',
    oneLiner: 'Lås mønter frem til en valgt blokhøjde under egne nøgler for at øge din PoS-stakingvægt op til 3 gange.',
    detail: 'Låste mønter forbliver i egen varetægt og staker løbende under låsningen; jo længere varighed (op til 50.000 blokke), desto højere faktor.',
    example: 'At låse 1.000 KRISTA i 50.000 blokke (~17 dage) giver 3.000 KRISTA effektiv stakingvægt.'
  }),
  pob: Object.freeze({
    plainTitle: 'Permanent Afbrændings-multiplikator (op til 6x)',
    oneLiner: 'Permanent afbrænding af KRISTA til en uforbrugelig adresse øger din aktive stakingvægt op til 6x faldende over tid.',
    detail: 'Afbrændte mønter fjernes permanent fra omløbet. Bonussen aftager lineært over 500.000 blokke (~173 dage) med UTXO-retfærdighedsloft.',
    example: 'Avanceret tilvalg for dedikerede stakere; helt unødvendigt ved almindelige overførsler.'
  }),
  pom: Object.freeze({
    plainTitle: 'Masternode Loyalitetsbonus (1,25x)',
    oneLiner: 'Belønner uafbrudt aktive 4.200 KRISTA Masternoder med op til +25% ekstra PoS-stakingvægt.',
    detail: 'Afbalanceret til 1,25x under Fairness-regler så oppetid belønnes uden at overskygge PoL (3x) eller mindre stakere.',
    example: 'En Masternode aktiv gennem 100.000 blokke opnår en 1,25x vægtmultiplikator oven i sine MN-belønninger.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Masternode Signeringsråd (2/3+1 BFT-Finalitet)',
    oneLiner: 'Et roterende Masternode-quorum medsignerer hver blok med kompakt O(1) 99B BLS-signatur.',
    detail: 'Skalerer dynamisk fra 5 til 15 medlemmer (4/5 til 11/15 BFT-flertal) og deler op til 35% af netto belønning (lag-1).',
    example: 'Når en blok er signeret af LLMQ-rådet, kan kæden ikke omorganiseres i det skjulte.'
  }),
  adam: Object.freeze({
    plainTitle: 'Kooperativ Blokproduktion (KTIP-0016 5+5)',
    oneLiner: 'Skarp rolleopdeling: en 10-plads minerkomité (5 Coin-Lock + 5 Gratis) arbejder sammen med MN-koordinatorer.',
    detail: 'Kun de 10 minepladser løser 17-algoritme-opgaver mens Masternoder varetager LLMQ-finalitet og koordinering.',
    example: 'Hvert 30. sekund roterer et VRF-frø 5+5-komitéen og betaler hver løst plads ligeligt.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Afbalanceret Model D-Fordeling (45/35/20)',
    oneLiner: 'Fordeler 93%-nettopuljen mellem Masternoder (45%), ADAM-minere (35%+) og Producenter (20%) via KTIP-0015.',
    detail: 'Efter 7% Udviklerkasse (240-blok epoke): 10% passiv MN, op til 35% LLMQ (ved M < 25 skydes M/25-overskud til ADAM), 35%+ til 10 pladser og 20% producent (17% staker + 3% coord).',
    example: 'Ubesatte pladser fordeles via KTBRN 50% til afbrænding og 50% til Udviklerkassen.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Deklarative Småkontrakter uden Gas',
    oneLiner: 'Løkkefrie JSON-skabeloner kompileret direkte til Lag-1 Bitcoin Script og Taproot-uddata (kt1p...).',
    detail: 'Understøtter deponering (escrow), arvenøgler, atomiske swaps (HTLC) og tidsbokse uden uforudsigelige gasgebyrer.',
    example: 'Lås beløb i en 2-af-3 mæglersikret escrow på kt1p... uden at skrive Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Moderne Privatlivs- og Kontraktadresse',
    oneLiner: 'Adresser der starter med kt1p... understøtter Schnorr-nøglesignaturer og private MESCAL-kontraktgrene.',
    detail: 'Hverdagsbetalinger bruger KT... (P2PKH), mens kt1p... (BIP-350 Bech32m) skjuler ubrugte kontraktbetingelser på kæden.',
    example: 'Kun den faktisk benyttede forbrugsgren afsløres på blokkæden.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Netværkets Rygradsserver',
    oneLiner: 'En døgnaktiv fuld node med 4.200 KRISTA sikkerhed der deltager i ADAM-validering og LLMQ-finalitet.',
    detail: 'Med KTDIP3 Hot/Cold-adskillelse bliver dine 4.200 KRISTA i din kolde tegnebog, mens VPS-en kun har operatørens BLS-nøgle.',
    example: 'Flere Masternoder kan dele én statisk IPv4-adresse.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Deterministisk On-Chain Masternode-Standard',
    oneLiner: 'Gemmer Masternode-registrering på kæden (ProRegTx) med klar adskillelse af ejer- og operatørnøgler.',
    detail: 'Alle noder beregner nøjagtig den samme aktive liste, og VPS-operatøren kan aldrig bruge din sikkerhed.',
    example: 'Et klik på Start i den kolde tegnebog udsender automatisk ProRegTx-transaktionen.'
  }),
  spv: Object.freeze({
    plainTitle: 'Hurtig Letvægts Merkle-Verifikation',
    oneLiner: 'Verificerer transaktioner med Merkle-beviser og blokheadere uden at hente gigabyte af historik.',
    detail: 'Private nøgler forlader aldrig din enhed: tegnebogen forespørger offentlige scripthashes, signerer lokalt og tjekker flere servere.',
    example: 'Lette skrivebords-, browser- og mobiltegnebøger synkroniserer på få sekunder.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Format til Offline- & Flerpartssignering',
    oneLiner: 'BIP174-standard til sikker udveksling af usignerede eller delvist signerede transaktioner mellem enheder.',
    detail: 'Forbered i læsetilstand online, signer frakoblet fra internettet, flet signaturer sammen og udsend.',
    example: 'Ideelt til air-gapped kold signering eller fælles Masternode-finansiering.'
  }),
  cltv: Object.freeze({
    plainTitle: 'On-Chain Blok-/Tidslås',
    oneLiner: 'Protokolregel der forhindrer at et output bruges før en valgt blokhøjde eller tidspunkt.',
    detail: 'Når målblokhøjden er nået, frigives midlerne automatisk til brug med din normale private nøgle.',
    example: 'Driver Coin-Lock (250 KRISTA) og PoL-stakingmultiplikatorer.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Uforbrugte Møntstykker i Tegnebogen',
    oneLiner: 'Din saldo er summen af individuelle uforbrugte transaktionsoutputs (UTXO) knyttet til dine adresser.',
    detail: 'Hver UTXO er uafhængig (fri, låst eller modnes). Den lette tegnebog beskytter automatisk låste UTXO ved afsendelse.',
    example: 'Når du sender KRISTA springer tegnebogen automatisk din låste 250 KRISTA Coin-Lock-UTXO over.'
  }),
  immature: Object.freeze({
    plainTitle: 'Modning af Nye Belønninger (100 Blokke)',
    oneLiner: 'Friske mining-, staking- eller Masternode-belønninger kræver 100 bekræftelser (~50 min på Mainnet).',
    detail: '100 blokke på Mainnet (15 på Testnet, 10 på Regtest) beskytter mod at bruge belønninger fra forældreløse blokke.',
    example: 'Efter 100 bekræftelser flyttes beløbet automatisk til Tilgængelig saldo.'
  })
});
