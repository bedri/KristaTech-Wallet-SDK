import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_FR: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: 'Siège de Validateur Verrouillé 24h',
    oneLiner: 'Verrouillez 250 KRISTA dans votre propre portefeuille pendant 24h (2 880 blocs) pour accéder à un siège dédié du comité.',
    detail: 'Vos fonds ne quittent jamais vos clés privées : un verrou temporel on-chain (CLTV) empêche toute dépense avant la hauteur cible puis débloque automatiquement.',
    example: 'Verrouillez 250 KRISTA pour concourir au siège Coin-Lock et partager équitablement la prime du comité.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Entrée de Minage à Faible Collatéral',
    oneLiner: 'Verrouillez 10 KRISTA et résolvez un léger défi CPU pour entrer dans la file ouverte de validation PoW.',
    detail: 'Conçu pour bloquer le spam Sybil sans exiger un capital de Masternode. Vos 10 KRISTA restent sous votre contrôle et se libèrent après 2 880 blocs.',
    example: 'Inscrivez-vous avec 10 KRISTA pour concourir aux sièges ouverts à récompense égale.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Minage de Départ sans Solde (0 KRISTA)',
    oneLiner: 'Rejoignez le minage avec 0 KRISTA via un calcul CPU pour une session d’essai d’environ 2 heures (240 blocs).',
    detail: 'Réserve un créneau d’entrée permanent afin que les nouveaux utilisateurs gagnent leurs premiers KRISTA directement sans passer par une bourse.',
    example: 'Démarrez à 0 KRISTA, cumulez vos récompenses puis passez au palier 10 KRISTA PoW-Lock.'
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
    plainTitle: 'Conseil de Signature Masternode (Finalité)',
    oneLiner: 'Un quorum tournant de Masternodes cosigne chaque bloc via signatures BLS agrégées pour sceller sa finalité.',
    detail: 'S’ajuste de 5 à 15 membres (majorité BFT de 3/5 à 8/15) et partage 10% de la récompense nette du bloc.',
    example: 'Une fois signé par le quorum LLMQ, un bloc ne peut plus être réorganisé silencieusement.'
  }),
  adam: Object.freeze({
    plainTitle: 'Production Coopérative de Blocs (11+1)',
    oneLiner: 'Au lieu d’une course où le gagnant prend tout, 11 validateurs élus et 1 coordinateur scellent ensemble chaque bloc.',
    detail: 'Seuls les 11 sièges choisis résolvent des énigmes multi-algorithmes légères, freinant la centralisation ASIC tout en réduisant l’énergie.',
    example: 'Toutes les 30 secondes, une graine VRF renouvelle le comité et paie chaque siège résolu à parts égales.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Répartition Équitable des Récompenses',
    oneLiner: 'Partage la prime nette entre l’infrastructure Masternode (45%) et les validateurs/producteurs actifs (55%).',
    detail: 'Après 7% de Trésorerie Développeur, 35% vont au MN passif, 10% aux signataires LLMQ, 15% au producteur (12% staker + 3% coordinateur en PoS) et 40% à parts égales aux 11 sièges.',
    example: 'Tout siège non résolu est réparti à 50% en destruction automatique et 50% en Trésorerie.'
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
    example: 'Sert de socle technique à Coin-Lock, PoW-Lock et aux multiplicateurs PoL.'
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
