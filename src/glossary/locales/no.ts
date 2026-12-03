import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_NO: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-timers Låst Validatorplass',
    oneLiner: 'Lås 250 KRISTA i lommeboken din i 24 timer (2 880 blokker) for å konkurrere om én av 5 Coin-Lock-plasser.',
    detail: 'Myntene dine forlater aldri dine private nøkler; en tidsbegrensning på kjeden (CLTV) hindrer bruk før målblokkhøyden og låser opp automatisk etterpå.',
    example: 'Lås 250 KRISTA for å konkurrere om 5 Coin-Lock-plasser i 10-plasskomiteen ADAM (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Tidligere PoW-Lock-Inngang (Utgått v2.3+)',
    oneLiner: 'Historisk 10 KRISTA-lås som ble erstattet av KTIP-0016 til fordel for gratis 0 KRISTA-utvinning.',
    detail: 'Beholdes kun for indeksering av eldre transaksjoner; nye utvinnere bruker 0 KRISTA (registerminer pow) eller 250 KRISTA Coin-Lock.',
    example: 'Ingen 10 KRISTA-sikkerhet kreves lenger — start direkte med 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Gratis Start-utvinning (0 KRISTA)',
    oneLiner: 'Bli med med 0 KRISTA via CPU-kraft i en ~2-timers (240 blokker, maks 150) prøveperiode.',
    detail: 'Reserverer 5 faste plasser i 10-plasskomiteen ADAM slik at nye brukere tjener første KRISTA uten børs eller faucet.',
    example: 'Start med 0 KRISTA, samle belønninger og gå deretter til 250 KRISTA Coin-Lock.'
  }),
  pol: Object.freeze({
    plainTitle: 'Tidslåst Staking-multiplikator (opptil 3x)',
    oneLiner: 'Lås mynter til en fremtidig blokkhøyde under dine egne nøkler for å øke PoS-vekten opptil 3 ganger.',
    detail: 'Låste mynter forblir selveide og staker kontinuerlig mens låsen varer; jo lengre periode (opptil 50 000 blokker), desto høyere faktor.',
    example: 'Å låse 1 000 KRISTA i 50 000 blokker (~17 dager) gir 3 000 KRISTA effektiv stakingvekt.'
  }),
  pob: Object.freeze({
    plainTitle: 'Permanent Brenn-multiplikator (opptil 6x)',
    oneLiner: 'Å brenne KRISTA permanent til en ubrukelig adresse øker aktiv stakingvekt med opptil 6x avtagende over tid.',
    detail: 'Brente mynter fjernes varig fra sirkulasjon. Bonusen avtar lineært over 500 000 blokker (~173 dager) med rettferdighetstak per UTXO.',
    example: 'Avansert valg for dedikerte stakere; trengs aldri til vanlige betalinger.'
  }),
  pom: Object.freeze({
    plainTitle: 'Masternode Lojalitetsbonus (1,25x)',
    oneLiner: 'Belønner sammenhengende aktive 4 200 KRISTA Masternoder med opptil +25% ekstra PoS-vekt.',
    detail: 'Balansert til 1,25x under Fairness-regler slik at oppetid belønnes uten å overskygge PoL (3x) eller mindre stakere.',
    example: 'En Masternode aktiv i 100 000 blokker får en 1,25x vektmultiplikator i tillegg til MN-inntektene.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Masternode Signeringsråd (2/3+1 BFT-Finalitet)',
    oneLiner: 'Et roterende Masternode-quorum medsignerer hver blokk med kompakt O(1) 99B BLS-signatur.',
    detail: 'Skalerer dynamisk fra 5 til 15 medlemmer (4/5 til 11/15 BFT-flertall) og deler opptil 35% av netto belønning (lag-1).',
    example: 'Når en blokk er signert av LLMQ-rådet, kan ikke kjeden reorganiseres i skjul.'
  }),
  adam: Object.freeze({
    plainTitle: 'Kooperativ Blokkproduksjon (KTIP-0016 5+5)',
    oneLiner: 'Streng rolleseparasjon: en 10-plass utvinnerkomité (5 Coin-Lock + 5 Gratis) samarbeider med MN-koordinatorer.',
    detail: 'Kun de 10 utvinnerplassene løser 17-algoritme-oppgaver mens Masternoder håndterer LLMQ-finalitet og koordinering.',
    example: 'Hvert 30. sekund roterer et VRF-frø 5+5-komiteen og betaler hver løste plass likt.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Balansert Model D-Fordeling (45/35/20)',
    oneLiner: 'Fordeler 93%-nettopuljen mellom Masternoder (45%), ADAM-utvinnere (35%+) og Produsenter (20%) via KTIP-0015.',
    detail: 'Etter 7% Utviklerfond (240-blokk epoke): 10% passiv MN, opptil 35% LLMQ (ved M < 25 flyttes M/25-overskudd til ADAM), 35%+ til 10 plasser og 20% produsent (17% staker + 3% coord).',
    example: 'Ubesatte plasser deles via KTBRN 50% til brenning og 50% til Utviklerfondet.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Deklarative Smarte Kontrakter uten Gas',
    oneLiner: 'Løkkefrie JSON-maler som kompileres direkte til Lag-1 Bitcoin Script og Taproot-utganger (kt1p...).',
    detail: 'Støtter deponering (escrow), arvenøkler, atomiske bytter (HTLC) og tidslåste hvelv uten uforutsigbare gebyrer.',
    example: 'Lås midler i en 2-av-3 meglersikret escrow på kt1p... uten å skrive Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Moderne Personvern- & Kontraktadresse',
    oneLiner: 'Adresser som starter med kt1p... støtter både Schnorr-nøkkelbruk og skjulte MESCAL-kontraktgrener.',
    detail: 'Vanlige overføringer bruker KT... (P2PKH), mens kt1p... (BIP-350 Bech32m) holder ubrukte vilkår skjult på kjeden.',
    example: 'Kun den kontraktgrenen som faktisk utføres blir avslørt på blokkjeden.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Nettverkets Ryggradsserver',
    oneLiner: 'En døgnkontinuerlig fullnode med 4 200 KRISTA sikkerhet som deltar i ADAM-validering og LLMQ-finalitet.',
    detail: 'Med KTDIP3 Hot/Cold-deling blir dine 4 200 KRISTA trygt i kaldlommeboken mens VPS-en kun har operatørens BLS-nøkkel.',
    example: 'Flere Masternoder kan dele én og samme statiske IPv4-adresse.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Deterministisk On-Chain Masternode-Standard',
    oneLiner: 'Lagrer Masternode-status på blokkjeden (ProRegTx) med rent skille mellom eier- og operatørnøkler.',
    detail: 'Hver node beregner identisk aktiv liste, og VPS-operatøren kan aldri bruke sikkerheten din.',
    example: 'Et trykk på Start i kaldlommeboken sender automatisk ProRegTx-transaksjonen.'
  }),
  spv: Object.freeze({
    plainTitle: 'Rask Merkle-Verifisering uten Synkronisering',
    oneLiner: 'Verifiserer transaksjoner via Merkle-bevis og blokkhoder uten å laste ned gigabyte med historikk.',
    detail: 'Private nøkler forlater aldri enheten: lommeboken spør offentlige scripthashes, signerer lokalt og sjekker flere servere.',
    example: 'Lette skrivebords-, nettleser- og mobillommebøker er klare på få sekunder.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Format for Offline- & Flerpartssignering',
    oneLiner: 'BIP174-standard for trygg utveksling av usignerte eller delvis signerte transaksjoner mellom enheter.',
    detail: 'Forbered i lesemodus på nett, signer frakoblet fra internett, slå sammen signaturer og kringkast.',
    example: 'Ideelt for air-gapped kaldsignering eller spleiselag på Masternode.'
  }),
  cltv: Object.freeze({
    plainTitle: 'On-Chain Blokk-/Tidslås',
    oneLiner: 'Protokollregel som hindrer at en utgang brukes før en valgt blokkhøyde eller tidspunkt.',
    detail: 'Når målblokkhøyden er nådd blir midlene automatisk tilgjengelige med din vanlige private nøkkel.',
    example: 'Styrer Coin-Lock (250 KRISTA) og PoL-stakingmultiplikatorer.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Ubrukte Myntdeler i Lommeboken',
    oneLiner: 'Saldoen din er summen av individuelle ubrukte transaksjonsutganger (UTXO) på adressene dine.',
    detail: 'Hver UTXO er selvstendig (ledig, låst eller modnes). Lettlommeboken beskytter automatisk låste UTXO-er ved sending.',
    example: 'Når du sender KRISTA hopper lommeboken automatisk over din låste 250 KRISTA Coin-Lock-UTXO.'
  }),
  immature: Object.freeze({
    plainTitle: 'Modning av Nye Belønninger (100 Blokker)',
    oneLiner: 'Nye belønninger fra utvinning, staking eller Masternode krever 100 bekreftelser (~50 min på Mainnet).',
    detail: '100 blokker på Mainnet (15 på Testnet, 10 på Regtest) hindrer bruk av belønninger fra foreldreløse blokker.',
    example: 'Etter 100 bekreftelser flyttes beløpet automatisk til Tilgjengelig saldo.'
  })
});
