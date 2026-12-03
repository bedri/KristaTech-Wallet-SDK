import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_EN: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-Hour Locked Validator Seat',
    oneLiner: 'Lock 250 KRISTA in your own wallet for 24 hours (2,880 blocks) to compete for one of 5 dedicated Coin-Lock seats.',
    detail: 'Your coins never leave your private keys; an on-chain timelock holds them safely until the target block height, after which they unlock automatically.',
    example: 'Lock 250 KRISTA to compete for the 5 Coin-Lock seats inside the 10-seat ADAM committee sharing 35%+ of net rewards.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Legacy PoW-Lock Entry (Retired in v2.3+)',
    oneLiner: 'Historical 10 KRISTA mining lock retired by KTIP-0016 in favor of collateral-free Free Entry mining.',
    detail: 'Kept only for indexing legacy transactions; new miners use 0 KRISTA Free Entry (registerminer pow) or 250 KRISTA Coin-Lock.',
    example: 'No 10 KRISTA deposit is needed anymore—start mining directly with 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Free Entry Starter Mining (0 KRISTA)',
    oneLiner: 'Join mining with 0 KRISTA by solving a CPU puzzle for a ~2-hour (240-block) open-entry lease (150-miner cap).',
    detail: 'Reserves 5 permanent seats in the 10-seat ADAM committee so newcomers can earn KRISTA directly from the protocol without an exchange or faucet.',
    example: 'Start with 0 KRISTA via registerminer pow, accumulate rewards, and step up to a 250 KRISTA Coin-Lock seat.'
  }),
  pol: Object.freeze({
    plainTitle: 'Time-Locked Staking Multiplier (Up to 3x)',
    oneLiner: 'Lock coins to a future block height under your own keys to boost Proof-of-Stake weight up to 3x.',
    detail: 'Locked coins remain self-custodied and can stake continuously while renewing the timelock until expiration (max multiplier at 50,000 blocks).',
    example: 'Locking 1,000 KRISTA for 50,000 blocks (~17 days) gives 3,000 KRISTA effective staking weight.'
  }),
  pob: Object.freeze({
    plainTitle: 'Permanent Burn Weight Multiplier (Up to 6x)',
    oneLiner: 'Voluntarily burning coins to a provably unspendable address boosts active staking weight up to 6x.',
    detail: 'Burned coins are permanently removed from supply. The personal weight bonus decays linearly over 500,000 blocks (~173 days) and is capped for UTXO-split fairness.',
    example: 'Optional advanced commitment for dedicated stakers; everyday wallet users never need to burn coins.'
  }),
  pom: Object.freeze({
    plainTitle: 'Masternode Uptime Loyalty Bonus (1.25x)',
    oneLiner: 'Rewards continuously active 4,200 KRISTA Masternodes with up to a +25% staking weight bonus.',
    detail: 'Balanced at 1.25x under Fairness rules so Masternode uptime is rewarded without overshadowing PoL (3x) or regular stakers.',
    example: 'A Masternode active for 100,000 blocks earns a 1.25x weight multiplier alongside its MN rewards.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Masternode Signing Council (2/3+1 BFT Finality)',
    oneLiner: 'A rotating Masternode quorum co-signs each block with O(1) 99-byte compact BLS signatures for irreversible finality.',
    detail: 'Scales dynamically from 5 to 15 members (4/5 up to 11/15 BFT majority) and shares up to 35% of the net block reward via lag-1 signing.',
    example: 'Once signed by the LLMQ quorum, a block cannot be silently reorganized by an attacker.'
  }),
  adam: Object.freeze({
    plainTitle: 'Cooperative Block Production (KTIP-0016 5+5)',
    oneLiner: 'Role-separated cooperative consensus pairing a 10-seat miner committee (5 Coin-Lock + 5 Free Entry) with MN coordinators.',
    detail: 'Only the 10 selected miner seats solve lightweight 17-algorithm puzzles while Masternodes handle LLMQ finality and block coordination separately.',
    example: 'Every 30 seconds a fresh VRF seed rotates the 5+5 miner committee and pays all solved seats equally.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Balanced Model D Distribution (45/35/20)',
    oneLiner: 'Splits the 93% net pool across Masternodes (45%), ADAM miners (35%+), and Block Producers (20%) with KTIP-0015 rewarddb.',
    detail: 'After 7% Developer Treasury (240-block epoch), 10% goes to a passive MN, up to 35% to LLMQ signers (M < 25 M/25 ramp-in shifting surplus to ADAM), 35%+ to 10 ADAM seats, and 20% to the producer (17% staker + 3% coordinator in PoS).',
    example: 'Unclaimed seat shares split 50% automatic protocol burn (KTBRN) and 50% Developer Treasury.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Declarative, Gasless Smart Contracts',
    oneLiner: 'Loop-free JSON contract templates compiled directly into Layer-1 Bitcoin Script and Taproot (kt1p...) outputs.',
    detail: 'Supports escrow, inheritance switches, HTLC atomic swaps, and timelock vaults with deterministic execution and zero gas-estimation risks.',
    example: 'Lock funds into a 2-of-3 mediated escrow Taproot address without writing Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Modern Privacy & Contract Address',
    oneLiner: 'Addresses starting with kt1p... support Schnorr key-path spends and private MESCAL Tapscript branches.',
    detail: 'Everyday transfers use KT... (P2PKH), while kt1p... (BIP-350 Bech32m) keeps unused smart contract spending conditions hidden on-chain.',
    example: 'Only the executed spending branch is revealed on the blockchain.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Backbone Validator Server',
    oneLiner: 'A 24/7 full node backed by 4,200 KRISTA collateral participating in ADAM validation and LLMQ finality.',
    detail: 'Under KTDIP3 Hot/Cold separation, your 4,200 KRISTA stays in your cold controller wallet while the VPS holds only the operator BLS key.',
    example: 'Multiple Masternodes can share one static IPv4 server.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'On-Chain Deterministic Masternode Standard',
    oneLiner: 'Stores Masternode state deterministically on-chain (ProRegTx) with clean Hot/Cold BLS key separation.',
    detail: 'Every node computes the exact same active Masternode set, and VPS operator keys cannot spend your 4,200 KRISTA collateral.',
    example: 'Clicking Start in the Cold Wallet broadcasts a ProRegTx transaction on-chain.'
  }),
  spv: Object.freeze({
    plainTitle: 'Lightweight Merkle Verification',
    oneLiner: 'Verifies transactions via Merkle proofs without downloading gigabytes of blockchain history.',
    detail: 'Your private keys never leave your device. The wallet queries public scripthashes, signs locally, and cross-checks chain tips across multiple servers.',
    example: 'Light, browser, and mobile wallets sync in seconds instead of hours.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Offline & Multi-Party Signing Format',
    oneLiner: 'BIP174 format for passing unsigned or partially signed transactions safely between online and offline devices.',
    detail: 'Create transactions on an online watch-only wallet, sign offline, combine signatures, and broadcast.',
    example: 'Ideal for air-gapped cold signing or multi-party shared funding.'
  }),
  cltv: Object.freeze({
    plainTitle: 'On-Chain Block/Time Lock',
    oneLiner: 'Protocol-enforced timelock preventing an output from being spent before a chosen block height or timestamp.',
    detail: 'Once the target block height is reached, the output becomes spendable automatically using your normal private key.',
    example: 'Powers Coin-Lock (250 KRISTA) and PoL staking multipliers.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Unspent Coin Pieces in Your Wallet',
    oneLiner: 'Your balance is the sum of individual unspent outputs (UTXOs) owned by your addresses.',
    detail: 'Each UTXO can be normal, timelocked, or awaiting block maturity. Light wallets automatically protect locked UTXOs during regular sends.',
    example: 'When sending KRISTA, the wallet skips locked or immature UTXOs automatically.'
  }),
  immature: Object.freeze({
    plainTitle: 'Newly Minted Reward Maturity (100 Blocks)',
    oneLiner: 'Fresh mining, staking, or Masternode rewards require 100 confirmations (~50 min on Mainnet) before spending.',
    detail: '100 blocks on Mainnet (15 on Testnet, 10 on Regtest) protect the network against spending rewards from orphaned blocks.',
    example: 'Once 100 confirmations pass, immature coins move to Spendable automatically.'
  })
});
