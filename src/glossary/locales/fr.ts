import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_FR: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: 'Siège de Validateur Verrouillé 24h',
    oneLiner: 'Verrouillez 250 KRISTA dans votre portefeuille pendant 24h (2 880 blocs) pour briguer l’un des 5 sièges Coin-Lock.',
    detail: 'Vos fonds ne quittent jamais vos clés privées : un verrou temporel on-chain (CLTV) empêche toute dépense avant la hauteur cible puis débloque automatiquement.',
    example: 'Verrouillez 250 KRISTA pour concourir aux 5 sièges Coin-Lock du comité ADAM de 10 places (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Ancienne Entrée PoW-Lock (Retirée v2.3+)',
    oneLiner: 'Ancien verrouillage de 10 KRISTA retiré par KTIP-0016 au profit du minage gratuit à 0 KRISTA.',
    detail: 'Conservé uniquement pour indexer les transactions historiques ; les mineurs utilisent 0 KRISTA (registerminer pow) ou 250 KRISTA Coin-Lock.',
    example: 'Aucun dépôt de 10 KRISTA n’est requis : démarrez directement avec 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Minage de Départ Gratuit (0 KRISTA)',
    oneLiner: 'Rejoignez le minage avec 0 KRISTA via un calcul CPU pour une session d’essai d’environ 2h (240 blocs, plafond 150).',
    detail: 'Réserve 5 places permanentes dans le comité ADAM de 10 sièges pour permettre aux nouveaux utilisateurs de gagner leurs premiers KRISTA.',
    example: 'Démarrez à 0 KRISTA, cumulez vos récompenses puis passez au palier Coin-Lock à 250 KRISTA.'
  }),
  pol: Object.freeze({
    plainTitle: 'Multiplicateur de Staking à Terme (jusqu’à 3x)',
    oneLiner: 'Verrouillez vos pièces jusqu’à un bloc futur sous vos clés pour multiplier votre poids PoS jusqu’à 3 fois.',
    detail: 'Les fonds restent auto-hébergés et continuent de staker pendant toute la durée du verrou ; plus l’échéance est longue (jusqu’à 50 000 blocs), plus le facteur augmente.',
    example: 'Verrouiller 1 000 KRISTA sur 50 000 blocs (~17 jours) procure 3 000 KRISTA de poids effectif.'
  }),
  pob: Object.freeze({
    plainTitle: 'Multiplicateur Permanent de Destruction (jusqu’à 6x)',
    oneLiner: 'Brûler des KRISTA vers une adresse prouvablement irrécupérable augmente votre poids de staking actif jusqu’à 6x.',
    detail: 'Les pièces brûlées sortent définitivement de la masse monétaire. Le bonus décroît linéairement sur 500 000 blocs (~173 jours) avec plafond d’équité UTXO.',
    example: 'Option avancée réservée aux validateurs assidus ; inutile pour les transferts courants.'
  }),
  pom: Object.freeze({
    plainTitle: 'Bonus de Fidélité Masternode (1,25x)',
    oneLiner: 'Récompense les Masternodes de 4 200 KRISTA continuellement en ligne par un bonus de poids PoS jusqu’à +25%.',
    detail: 'Équilibré à 1,25x selon les règles d’équité afin de valoriser la disponibilité sans écraser PoL (3x) ni les petits stakers.',
    example: 'Un Masternode actif sur 100 000 blocs reçoit un multiplicateur de 1,25x en plus de ses revenus MN.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Conseil de Signature Masternode (Finalité BFT 2/3+1)',
    oneLiner: 'Un quorum tournant de Masternodes cosigne chaque bloc via signature BLS compacte O(1) de 99 octets.',
    detail: 'S’ajuste de 5 à 15 membres (majorité BFT de 4/5 à 11/15) et partage jusqu’à 35% de la récompense nette (lag-1).',
    example: 'Une fois signé par le quorum LLMQ, un bloc ne peut plus être réorganisé silencieusement.'
  }),
  adam: Object.freeze({
    plainTitle: 'Production Coopérative de Blocs (KTIP-0016 5+5)',
    oneLiner: 'Séparation stricte des rôles : un comité minier de 10 sièges (5 Coin-Lock + 5 Gratuits) coopère avec les MN coordinateurs.',
    detail: 'Seuls les 10 sièges miniers résolvent des énigmes à 17 algorithmes pendant que les Masternodes assurent LLMQ et coordination.',
    example: 'Toutes les 30 secondes, une graine VRF renouvelle le comité 5+5 et paie chaque siège résolu à parts égales.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Répartition Équilibrée Model D (45/35/20)',
    oneLiner: 'Partage les 93% nets entre Masternodes (45%), mineurs ADAM (35%+) et Producteurs (20%) via KTIP-0015.',
    detail: 'Après 7% de Trésorerie (époque 240 blocs) : 10% MN passif, jusqu’à 35% LLMQ (si M < 25 le surplus M/25 va à ADAM), 35%+ aux 10 sièges et 20% au producteur (17% staker + 3% coord).',
    example: 'Les sièges vacants sont répartis via KTBRN à 50% en destruction automatique et 50% en Trésorerie.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Contrats Intelligents Déclaratifs sans Gas',
    oneLiner: 'Modèles JSON sans boucle compilés directement en Bitcoin Script et sorties Taproot (kt1p...) de couche 1.',
    detail: 'Prend en charge séquestre (escrow), clauses d’héritage, échanges atomiques HTLC et coffres temporisés sans imprévu de frais.',
    example: 'Verrouillez des fonds dans un séquestre 2-sur-3 avec arbitre sur kt1p... sans coder en Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Adresse Moderne de Confidentialité et Contrats',
    oneLiner: 'Les adresses kt1p... gèrent les signatures Schnorr directes et les branches privées des contrats MESCAL.',
    detail: 'Les paiements simples utilisent KT... (P2PKH), tandis que kt1p... (BIP-350 Bech32m) garde secrètes les conditions de contrat inutilisées.',
    example: 'Seule la branche de dépense effectivement exécutée est dévoilée sur la blockchain.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Serveur Pilier du Réseau',
    oneLiner: 'Un nœud complet 24/7 adossé à 4 200 KRISTA participant à la validation ADAM et à la finalité LLMQ.',
    detail: 'Grâce à la séparation Chaud/Froid KTDIP3, vos 4 200 KRISTA restent dans votre portefeuille froid ; le VPS ne détient que la clé opérateur BLS.',
    example: 'Plusieurs Masternodes peuvent partager une même adresse IPv4 fixe.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Standard Déterministe Masternode On-Chain',
    oneLiner: 'Enregistre l’état des Masternodes sur la chaîne (ProRegTx) en séparant clés propriétaire et opérateur.',
    detail: 'Chaque nœud calcule la même liste active et la clé VPS de l’opérateur ne peut jamais dépenser votre collatéral.',
    example: 'Cliquer sur Démarrer dans le Cold Wallet diffuse automatiquement la transaction ProRegTx.'
  }),
  spv: Object.freeze({
    plainTitle: 'Vérification Légère par Preuve Merkle',
    oneLiner: 'Vérifie vos transactions via preuves Merkle et en-têtes sans télécharger des gigaoctets de blocs.',
    detail: 'Vos clés privées restent sur votre appareil : le portefeuille interroge des scripthashes publics, signe localement et croise plusieurs serveurs.',
    example: 'Les portefeuilles léger, extension navigateur et mobile se synchronisent en quelques secondes.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Format de Signature Hors-Ligne et Multi-Acteurs',
    oneLiner: 'Norme BIP174 pour échanger en toute sécurité des transactions non signées ou partiellement signées entre appareils.',
    detail: 'Préparez sur un portefeuille en lecture seule, signez hors connexion, combinez les signatures puis diffusez.',
    example: 'Parfait pour la signature à froid isolée d’internet ou le financement partagé.'
  }),
  cltv: Object.freeze({
    plainTitle: 'Verrou Temporel par Bloc ou Date',
    oneLiner: 'Règle de protocole bloquant la dépense d’une sortie avant une hauteur de bloc ou une date donnée.',
    detail: 'À l’échéance fixée, la sortie redevient automatiquement dépensable avec votre clé privée habituelle.',
    example: 'Sert de socle technique à Coin-Lock (250 KRISTA) et aux multiplicateurs PoL.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Pièces Individuelles Non Dépensées',
    oneLiner: 'Votre solde est la somme des sorties de transaction non dépensées (UTXO) liées à vos adresses.',
    detail: 'Chaque UTXO est distinct (disponible, verrouillé ou en maturation). Le portefeuille léger protège automatiquement vos UTXO verrouillés lors des envois.',
    example: 'Lors d’un transfert classique, le sélecteur ignore automatiquement votre UTXO Coin-Lock de 250 KRISTA.'
  }),
  immature: Object.freeze({
    plainTitle: 'Maturation des Récompenses (100 Blocs)',
    oneLiner: 'Les nouvelles récompenses de minage, staking ou Masternode exigent 100 confirmations (~50 min sur Mainnet).',
    detail: 'Ce délai de 100 blocs sur Mainnet (15 sur Testnet, 10 sur Regtest) empêche de dépenser des récompenses issues de blocs orphelins.',
    example: 'Après 100 confirmations, le montant passe automatiquement dans le solde Disponible.'
  })
});
