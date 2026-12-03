import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_IT: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: 'Posto Validatore Bloccato 24 Ore',
    oneLiner: 'Blocca 250 KRISTA nel tuo portafoglio per 24 ore (2.880 blocchi) per concorrere a uno dei 5 posti Coin-Lock.',
    detail: 'Le tue monete restano sotto le tue chiavi private; un timelock su blockchain (CLTV) ne impedisce la spesa fino al blocco obiettivo, sbloccandole poi in automatico.',
    example: 'Blocca 250 KRISTA per concorrere ai 5 posti Coin-Lock del comitato ADAM a 10 seggi (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Accesso PoW-Lock Storico (Ritirato v2.3+)',
    oneLiner: 'Storico blocco da 10 KRISTA ritirato da KTIP-0016 a favore del mining gratuito a 0 KRISTA.',
    detail: 'Mantenuto solo per indicizzare transazioni passate; i nuovi miner usano 0 KRISTA (registerminer pow) o 250 KRISTA Coin-Lock.',
    example: 'Non serve più depositare 10 KRISTA: inizia subito con 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Mining Iniziale Gratuito (0 KRISTA)',
    oneLiner: 'Partecipa al mining con 0 KRISTA via CPU per una sessione di circa 2 ore (240 blocchi, limite 150 miner).',
    detail: 'Riserva 5 posti permanenti nel comitato ADAM da 10 seggi per ottenere i primi KRISTA senza exchange o faucet.',
    example: 'Inizia con 0 KRISTA, accumula i primi premi e passa poi al Coin-Lock da 250 KRISTA.'
  }),
  pol: Object.freeze({
    plainTitle: 'Moltiplicatore Staking a Termine (fino a 3x)',
    oneLiner: 'Blocca le monete fino a un blocco futuro sotto le tue chiavi per aumentare il peso PoS fino a 3 volte.',
    detail: 'I fondi restano in autocustodia e fanno staking continuo per tutta la durata del blocco; più lunga è la scadenza (fino a 50.000 blocchi), maggiore è il fattore.',
    example: 'Bloccare 1.000 KRISTA per 50.000 blocchi (~17 giorni) offre un peso effettivo di 3.000 KRISTA.'
  }),
  pob: Object.freeze({
    plainTitle: 'Moltiplicatore Permanente Burn (fino a 6x)',
    oneLiner: 'Inviare KRISTA a un indirizzo non spendibile aumenta il peso attivo di staking fino a 6x in modo decrescente.',
    detail: 'Le monete bruciate escono per sempre dalla circolazione. Il bonus decresce linearmente in 500.000 blocchi (~173 giorni) con limite per equità UTXO.',
    example: 'Funzione avanzata per staker dedicati; per gli invii quotidiani non serve bruciare monete.'
  }),
  pom: Object.freeze({
    plainTitle: 'Bonus Fedeltà Masternode (1,25x)',
    oneLiner: 'Premia i Masternode da 4.200 KRISTA attivi senza interruzioni con fino al +25% di peso PoS aggiuntivo.',
    detail: 'Bilanciato a 1,25x dalle regole di equità per valorizzare l’uptime senza oscurare PoL (3x) o piccoli staker.',
    example: 'Un Masternode attivo per 100.000 blocchi ottiene un moltiplicatore 1,25x oltre alle ricompense MN.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Consiglio di Firma Masternode (Finalità BFT 2/3+1)',
    oneLiner: 'Un quorum rotante di Masternode co-firma ogni blocco tramite firme BLS compatte O(1) da 99 byte.',
    detail: 'Scala dinamicamente da 5 a 15 membri (maggioranza BFT da 4/5 a 11/15) e condivide fino al 35% della ricompensa netta (lag-1).',
    example: 'Quando un blocco ottiene la firma LLMQ, non può più essere riorganizzato di nascosto.'
  }),
  adam: Object.freeze({
    plainTitle: 'Produzione Cooperativa di Blocchi (KTIP-0016 5+5)',
    oneLiner: 'Separazione dei ruoli: un comitato minerario a 10 posti (5 Coin-Lock + 5 Gratis) coopera con coordinatori MN.',
    detail: 'Solo i 10 seggi minerari risolvono puzzle a 17 algoritmi mentre i Masternode gestiscono LLMQ e coordinazione.',
    example: 'Ogni 30 secondi un seme VRF ruota il comitato 5+5 pagando in parti uguali ogni posto risolto.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Distribuzione Equilibrata Model D (45/35/20)',
    oneLiner: 'Suddivide il 93% netto tra Masternode (45%), miner ADAM (35%+) e Produttori (20%) tramite KTIP-0015.',
    detail: 'Tolto il 7% di Tesoreria (epoca 240 blocchi): 10% al MN passivo, fino al 35% a LLMQ (con M < 25 il surplus M/25 va ad ADAM), 35%+ ai 10 seggi e 20% al produttore (17% staker + 3% coord).',
    example: 'Le quote vacanti vanno tramite KTBRN al 50% in burn automatico e 50% alla Tesoreria.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Smart Contract Dichiarativi senza Gas',
    oneLiner: 'Modelli JSON privi di cicli compilati direttamente in Bitcoin Script e output Taproot (kt1p...) di Livello 1.',
    detail: 'Supporta escrow, clausole di eredità, swap atomici HTLC e depositi a tempo senza sorprese sulle commissioni.',
    example: 'Blocca fondi in un deposito a garanzia 2-di-3 con arbitro su indirizzo kt1p... senza scrivere Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Indirizzo Moderno per Privacy e Contratti',
    oneLiner: 'Gli indirizzi kt1p... supportano firme Schnorr dirette e rami privati per contratti intelligenti MESCAL.',
    detail: 'I trasferimenti comuni usano KT... (P2PKH), mentre kt1p... (BIP-350 Bech32m) mantiene riservate sulla chain le condizioni non eseguite.',
    example: 'Sulla blockchain viene rivelato soltanto il ramo di spesa effettivamente usato.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Server Dorsale della Rete',
    oneLiner: 'Nodo completo attivo 24/7 con collaterale di 4.200 KRISTA che partecipa alla validazione ADAM e finalità LLMQ.',
    detail: 'Con la separazione Hot/Cold KTDIP3, i tuoi 4.200 KRISTA restano nel portafoglio freddo e il VPS detiene solo la chiave operatore BLS.',
    example: 'Più Masternode possono condividere lo stesso indirizzo IPv4 statico.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Standard Deterministico Masternode On-Chain',
    oneLiner: 'Registra lo stato dei Masternode direttamente su blockchain (ProRegTx) separando chiavi proprietario e operatore.',
    detail: 'Ogni nodo calcola l’identico elenco attivo e la chiave VPS operatore non può mai spendere il tuo collaterale.',
    example: 'Premendo Avvia nel Cold Wallet viene trasmessa automaticamente la transazione ProRegTx.'
  }),
  spv: Object.freeze({
    plainTitle: 'Verifica Leggera tramite Prove Merkle',
    oneLiner: 'Verifica le transazioni con prove Merkle e intestazioni dei blocchi senza scaricare gigabyte di storico.',
    detail: 'Le chiavi private restano sempre sul tuo dispositivo: il wallet interroga scripthash pubblici, firma in locale e incrocia più server.',
    example: 'I wallet leggeri, estensione browser e mobile si sincronizzano in pochi secondi.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Formato di Firma Offline e Multi-Parte',
    oneLiner: 'Standard BIP174 per scambiare in sicurezza transazioni non firmate o parzialmente firmate tra dispositivi.',
    detail: 'Prepara online in modalità watch-only, firma offline in sicurezza, combina le firme e trasmetti in rete.',
    example: 'Ideale per firma a freddo isolata da internet o finanziamenti condivisi.'
  }),
  cltv: Object.freeze({
    plainTitle: 'Blocco Temporale su Blocco o Data',
    oneLiner: 'Regola di protocollo che impedisce di spendere un output prima di un’altezza di blocco o data stabilita.',
    detail: 'Raggiunta l’altezza scelta, i fondi tornano spendibili automaticamente con la tua chiave privata normale.',
    example: 'È il meccanismo alla base di Coin-Lock (250 KRISTA) e moltiplicatori PoL.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Singole Monete Non Spese nel Wallet',
    oneLiner: 'Il tuo saldo corrisponde alla somma degli output non spesi (UTXO) associati ai tuoi indirizzi.',
    detail: 'Ogni UTXO è indipendente (libero, bloccato o in maturazione). Il portafoglio leggero protegge automaticamente gli UTXO bloccati durante gli invii.',
    example: 'Quando invii KRISTA, il selettore evita automaticamente di toccare il tuo UTXO Coin-Lock da 250 KRISTA.'
  }),
  immature: Object.freeze({
    plainTitle: 'Maturazione Nuove Ricompense (100 Blocchi)',
    oneLiner: 'I nuovi premi di mining, staking o Masternode richiedono 100 conferme (~50 min su Mainnet) prima dell’uso.',
    detail: '100 blocchi su Mainnet (15 su Testnet, 10 su Regtest) evitano di spendere premi provenienti da blocchi orfani.',
    example: 'Completate le 100 conferme, l’importo passa automaticamente nel saldo Disponibile.'
  })
});
