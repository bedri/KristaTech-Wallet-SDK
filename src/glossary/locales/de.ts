import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_DE: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-Stunden-Validator-Sitz (gesperrt)',
    oneLiner: 'Sperren Sie 250 KRISTA für 24 Stunden (2.880 Blöcke) in Ihrer Wallet für einen der 5 Coin-Lock-Sitze.',
    detail: 'Ihre Coins verlassen niemals Ihre privaten Schlüssel; eine Blockchain-Zeitsperre (CLTV) hält sie bis zur Zielblockhöhe gesichert und gibt sie danach automatisch frei.',
    example: 'Mit 250 KRISTA konkurrieren Sie um die 5 Coin-Lock-Sitze im 10-Sitze-ADAM-Komitee (35%+ Anteil).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Historischer PoW-Lock-Einstieg (Abgekündigt v2.3+)',
    oneLiner: 'Frühere 10-KRISTA-Sperre, die durch KTIP-0016 zugunsten des kostenlosen 0-KRISTA-Einstiegs ersetzt wurde.',
    detail: 'Nur noch zur Klassifizierung älterer Transaktionen vorhanden; neue Miner nutzen 0 KRISTA (registerminer pow) oder 250 KRISTA Coin-Lock.',
    example: 'Es sind keine 10 KRISTA mehr nötig — starten Sie direkt mit 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Kostenloses Einstiegs-Mining (0 KRISTA)',
    oneLiner: 'Nehmen Sie mit 0 KRISTA nur per CPU-Leistung für eine ~2-stündige Sitzung (240 Blöcke, max. 150 Miner) teil.',
    detail: 'Reserviert 5 dauerhafte Einstiegsplätze im 10-Sitze-ADAM-Komitee, damit neue Nutzer direkt KRISTA verdienen können.',
    example: 'Mit 0 KRISTA starten, Rewards sammeln und optional auf 250 KRISTA Coin-Lock wechseln.'
  }),
  pol: Object.freeze({
    plainTitle: 'Laufzeit-Staking-Multiplikator (bis 3x)',
    oneLiner: 'Sperren Sie Coins bis zu einer künftigen Blockhöhe unter Ihren Schlüsseln, um Ihr PoS-Staking-Gewicht bis zu 3x zu steigern.',
    detail: 'Gesperrte Coins bleiben in Eigenverwahrung und staken kontinuierlich weiter; je länger die Sperre (bis 50.000 Blöcke), desto höher der Faktor (1x bis 3x).',
    example: '1.000 KRISTA für 50.000 Blöcke (~17 Tage) gesperrt ergeben 3.000 KRISTA effektives Staking-Gewicht.'
  }),
  pob: Object.freeze({
    plainTitle: 'Dauerhafter Burn-Multiplikator (bis 6x)',
    oneLiner: 'Das endgültige Verbrennen von KRISTA erhöht Ihr aktives Staking-Gewicht mit abnehmendem Verlauf um bis zu 6x.',
    detail: 'Verbrannte Coins werden dauerhaft aus dem Umlauf entfernt. Der Bonus nimmt über 500.000 Blöcke (~173 Tage) linear ab und schützt faire UTXO-Aufteilung.',
    example: 'Optionale Profi-Funktion für engagierte Staker; für normale Transfers nie erforderlich.'
  }),
  pom: Object.freeze({
    plainTitle: 'Masternode-Treuebonus (1,25x)',
    oneLiner: 'Belohnt durchgehend aktive 4.200-KRISTA-Masternodes mit bis zu +25% zusätzlichem PoS-Staking-Gewicht.',
    detail: 'Unter den Fairness-Regeln auf 1,25x ausbalanciert, damit Uptime belohnt wird, ohne kleinere Staker zu benachteiligen.',
    example: 'Eine über 100.000 Blöcke aktive Masternode erhält 1,25x Gewicht zusätzlich zu ihren MN-Erträgen.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Masternode-Signaturrat (2/3+1 BFT-Finalität)',
    oneLiner: 'Ein rotierender Masternode-Rat bestätigt jeden Block gemeinsam mit kompakter O(1) 99B BLS-Signatur.',
    detail: 'Skaliert dynamisch von 5 bis 15 Mitgliedern (4/5 bis 11/15 BFT-Mehrheit) und teilt sich bis zu 35% des Netto-Blockrewards (Lag-1).',
    example: 'Sobald ein Block die LLMQ-Signatur trägt, ist ein nachträgliches Zurückrollen praktisch ausgeschlossen.'
  }),
  adam: Object.freeze({
    plainTitle: 'Kooperative Blockproduktion (KTIP-0016 5+5)',
    oneLiner: 'Strikte Rollentrennung: Ein 10-Sitze-Minerkomitee (5 Coin-Lock + 5 Gratis) kooperiert mit MN-Koordinatoren.',
    detail: 'Nur die 10 Miningsitze lösen leichte 17-Algorithmus-Aufgaben, während Masternodes LLMQ-Finalität und Koordination übernehmen.',
    example: 'Alle 30 Sekunden rotiert ein neuer VRF-Seed das 5+5-Komitee und entlohnt gelöste Sitze gleichmäßig.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Ausgewogene Model-D-Verteilung (45/35/20)',
    oneLiner: 'Teilt den 93%-Nettopool zwischen Masternodes (45%), ADAM-Minern (35%+) und Produzenten (20%) via KTIP-0015.',
    detail: 'Nach 7% Treasury (240-Block-Epoche): 10% passive MN, bis zu 35% LLMQ (bei M < 25 wandert der M/25-Überschuss zu ADAM), 35%+ an 10 ADAM-Sitze und 20% an Produzenten (17% Staker + 3% Koordinator).',
    example: 'Ungelöste Sitzanteile fließen via KTBRN je zu 50% in den Burn und die Entwickler-Treasury.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Deklarative Smart Contracts ohne Gas',
    oneLiner: 'Schleifenfreie JSON-Vertragsvorlagen, die direkt in Layer-1-Bitcoin-Script und Taproot (kt1p...) kompiliert werden.',
    detail: 'Unterstützt Treuhand (Escrow), Erbschaftsschalter, HTLC-Atomic-Swaps und Zeitsperren mit deterministischer Ausführung ohne Gas-Überraschungen.',
    example: 'Sperren Sie Beträge per Klick in ein 2-von-3-Treuhandkonto auf einer kt1p...-Adresse.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Moderne Datenschutz- & Vertragsadresse',
    oneLiner: 'Adressen mit Präfix kt1p... ermöglichen Schnorr-Schlüsselsignaturen und private MESCAL-Vertragszweige.',
    detail: 'Alltägliche Zahlungen nutzen KT... (P2PKH), während kt1p... (BIP-350 Bech32m) ungenutzte Vertragszweige auf der Chain verborgen hält.',
    example: 'Bei einem Erbschaftsvertrag wird nur der tatsächlich genutzte Ausgabepfad sichtbar.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Netzwerk-Backbone-Server',
    oneLiner: 'Ein rund um die Uhr aktiver Full-Node mit 4.200 KRISTA Sicherheit für ADAM-Validierung und LLMQ-Finalität.',
    detail: 'Dank KTDIP3 Hot/Cold-Trennung bleiben die 4.200 KRISTA sicher in Ihrer Cold-Wallet; der VPS besitzt nur den Operator-BLS-Schlüssel.',
    example: 'Mehrere Masternodes lassen sich auf einer einzigen statischen IPv4-Adresse betreiben.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'On-Chain deterministischer Masternode-Standard',
    oneLiner: 'Speichert Masternode-Registrierungen (ProRegTx) direkt auf der Blockchain mit strikter Owner/Operator-Trennung.',
    detail: 'Alle Nodes berechnen dieselbe aktive Masternode-Liste, und der VPS-Operator kann Ihr Kapital niemals ausgeben.',
    example: 'Ein Klick auf Start in der Cold-Wallet sendet automatisch die ProRegTx-Transaktion.'
  }),
  spv: Object.freeze({
    plainTitle: 'Schnelle Merkle-Verifizierung',
    oneLiner: 'Prüft Transaktionen mittels Merkle-Beweisen und Blockheadern, ohne Gigabyte an Historie herunterzuladen.',
    detail: 'Private Schlüssel verlassen Ihr Gerät nie. Die Light-Wallet fragt nur öffentliche Scripthashes ab und prüft Tipps über mehrere Server.',
    example: 'Light-, Browser- und Mobile-Wallets sind in Sekunden einsatzbereit.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Offline- & Mehrparteien-Signaturformat',
    oneLiner: 'BIP174-Standard zum sicheren Austausch unsignierter oder teil-signierter Transaktionen zwischen Online- und Offline-Geräten.',
    detail: 'Online im Watch-Only-Modus vorbereiten, offline sicher signieren, zusammenführen und anschließend senden.',
    example: 'Ideal für Air-Gapped-Cold-Signing oder gemeinsame Masternode-Finanzierung.'
  }),
  cltv: Object.freeze({
    plainTitle: 'On-Chain-Block-/Zeitsperre',
    oneLiner: 'Protokoll-Zeitsperre, die ein Ausgeben vor einer gewählten Blockhöhe oder Uhrzeit technisch unmöglich macht.',
    detail: 'Sobald die Zielblockhöhe erreicht ist, wird der Betrag automatisch mit Ihrem normalen Schlüssel ausgabefähig.',
    example: 'Bildet die Basis für Coin-Lock (250 KRISTA) und PoL-Staking-Multiplikatoren.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Unverbrauchte Münzstücke in der Wallet',
    oneLiner: 'Ihr KRISTA-Guthaben besteht aus einzelnen unverbrauchten Transaktionsausgängen (UTXOs).',
    detail: 'Jedes Stück ist eigenständig (frei, gesperrt oder noch in Reifung). Die Light-Wallet schützt gesperrte Stücke bei Standardzahlungen automatisch.',
    example: 'Beim Versenden von KRISTA überspringt die Wallet automatisch gesperrte Coin-Lock-UTXOs.'
  }),
  immature: Object.freeze({
    plainTitle: 'Reifezeit neuer Rewards (100 Blöcke)',
    oneLiner: 'Frische Mining-, Staking- oder Masternode-Erträge benötigen 100 Bestätigungen (~50 Min. im Mainnet) bis zur Freigabe.',
    detail: '100 Blöcke im Mainnet (15 im Testnet, 10 im Regtest) schützen davor, verwaiste Blockbelohnungen vorzeitig auszugeben.',
    example: 'Nach 100 Blöcken wechselt das Guthaben automatisch zu Verfügbar.'
  })
});
