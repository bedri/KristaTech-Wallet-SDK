import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_IT: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: 'Posto Validatore Bloccato 24 Ore',
    oneLiner: 'Blocca 250 KRISTA nel tuo portafoglio per 24 ore (2.880 blocchi) per accedere a un posto dedicato nel comitato.',
    detail: 'Le tue monete restano sotto le tue chiavi private; un timelock su blockchain (CLTV) ne impedisce la spesa fino al blocco obiettivo, sbloccandole poi in automatico.',
    example: 'Blocca 250 KRISTA per concorrere al posto Coin-Lock e ricevere una quota equa del premio di comitato.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Accesso Mining a Basso Collaterale',
    oneLiner: 'Blocca 10 KRISTA e risolvi un breve puzzle CPU per entrare nel circuito aperto dei validatori PoW.',
    detail: 'Progettato per fermare lo spam Sybil senza richiedere il capitale di un Masternode. I tuoi 10 KRISTA restano tuoi e si sbloccano dopo 2.880 blocchi.',
    example: 'Registrati con 10 KRISTA per competere sui posti PoW aperti con ricompense eque.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Mining Iniziale a Saldo Zero (0 KRISTA)',
    oneLiner: 'Partecipa al mining con 0 KRISTA usando la sola CPU per una sessione di circa 2 ore (240 blocchi).',
    detail: 'Riserva uno slot aperto permanente affinché i nuovi utenti ottengano i primi KRISTA direttamente dal protocollo senza exchange o faucet.',
    example: 'Inizia con 0 KRISTA, accumula i primi premi e passa poi al livello PoW-Lock da 10 KRISTA.'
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
    plainTitle: 'Consiglio di Firma Masternode (Finalità)',
    oneLiner: 'Un gruppo rotante di Masternode co-firma ogni blocco tramite firme BLS aggregate per garantire finalità irreversibile.',
    detail: 'Scala dinamicamente da 5 a 15 membri (maggioranza BFT da 3/5 a 8/15) e condivide il 10% della ricompensa netta del blocco.',
    example: 'Quando un blocco ottiene la firma LLMQ, non può più essere riorganizzato di nascosto.'
  }),
  adam: Object.freeze({
    plainTitle: 'Produzione Cooperativa di Blocchi (11+1)',
    oneLiner: 'Invece di una gara in cui vince uno solo, 11 validatori estratti + 1 coordinatore producono insieme ogni blocco.',
    detail: 'Solo gli 11 posti scelti risolvono puzzle multi-algoritmo leggeri, prevenendo monopoli ASIC con consumi minimi.',
    example: 'Ogni 30 secondi un seme VRF ruota il comitato pagando in parti uguali ogni posto risolto.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Distribuzione Equilibrata delle Ricompense',
    oneLiner: 'Suddivide il premio netto tra infrastruttura Masternode (45%) e validatori/produttori attivi (55%).',
    detail: 'Tolto il 7% di Tesoreria Sviluppo, il 35% va al MN passivo, il 10% ai firmatari LLMQ, il 15% al produttore (12% staker + 3% coordinatore in PoS) e il 40% agli 11 posti.',
    example: 'Le quote di eventuali posti vuoti vanno per il 50% al burn automatico e 50% alla Tesoreria.'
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
    example: 'È il meccanismo alla base di Coin-Lock, PoW-Lock e moltiplicatori PoL.'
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
