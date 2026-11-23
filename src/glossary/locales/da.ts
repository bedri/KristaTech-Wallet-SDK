import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_DA: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-timers Låst Validatorplads',
    oneLiner: 'Lås 250 KRISTA i din egen tegnebog i 24 timer (2.880 blokke) for at kvalificere dig til en dedikeret validatorplads.',
    detail: 'Dine mønter forlader aldrig dine private nøgler; en tidslås på kæden (CLTV) blokerer forbrug indtil målblokhøjden og frigiver automatisk bagefter.',
    example: 'Lås 250 KRISTA for at konkurrere om Coin-Lock-pladsen og dele komitébelønningens 40% ligeligt.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Mining-adgang med Lav Sikkerhedsstillelse',
    oneLiner: 'Lås 10 KRISTA og løs en let CPU-opgave for at deltage i det åbne PoW-validatorspor.',
    detail: 'Designet til at bremse Sybil-spam uden krav om Masternode-kapital. Dine 10 KRISTA forbliver under dine nøgler og frigives efter 2.880 blokke.',
    example: 'Registrer med 10 KRISTA for at dyste om åbne PoW-pladser med ligelig belønning pr. plads.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Gratis Starter-mining (0 KRISTA)',
    oneLiner: 'Deltag i mining med 0 KRISTA udelukkende via CPU-kraft til en ~2-timers (240 blokke) prøveplads.',
    detail: 'Reserverer en fast åben adgangsplads, så nye brugere kan tjene deres første KRISTA direkte fra protokollen uden børs eller faucet.',
    example: 'Start med 0 KRISTA, opspar belønninger og opgrader derefter til en 10 KRISTA PoW-Lock-plads.'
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
    plainTitle: 'Masternode Signeringsråd (Blokfinalitet)',
    oneLiner: 'En roterende gruppe Masternoder medsignerer hver blok med aggregerede BLS-signaturer for uigenkaldelig finalitet.',
    detail: 'Skalerer dynamisk fra 5 til 15 medlemmer (3/5 til 8/15 BFT-flertal) og deler 10% af netto blokbelønningen.',
    example: 'Når en blok er signeret af LLMQ-rådet, kan kæden ikke omorganiseres i det skjulte.'
  }),
  adam: Object.freeze({
    plainTitle: 'Kooperativ Blokproduktion (11+1)',
    oneLiner: 'I stedet for et vinderen-tager-alt-kapløb samarbejder 11 valgte validatorer + 1 koordinator om hver blok.',
    detail: 'Kun de 11 valgte komitépladser løser lette multialgoritme-opgaver, hvilket hindrer ASIC-monopol og holder strømforbruget lavt.',
    example: 'Hvert 30. sekund roterer et nyt VRF-frø komiteen og betaler hver løst plads ligeligt.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Afbalanceret Belønningsfordeling',
    oneLiner: 'Fordeler nettobelønningen mellem Masternode-infrastruktur (45%) og aktive validatorer/producenter (55%).',
    detail: 'Efter 7% Udviklerkasse går 35% til passiv MN, 10% til LLMQ-underskrivere, 15% til blokproducent (12% staker + 3% koordinator i PoS) og 40% ligeligt til 11 pladser.',
    example: 'Uindfriede pladsandele går automatisk 50% til protokolafbrænding og 50% til Udviklerkassen.'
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
    example: 'Driver Coin-Lock, PoW-Lock og PoL-stakingmultiplikatorer.'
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
