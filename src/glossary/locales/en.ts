import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_EN: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-Hour Locked Validator Seat',
    oneLiner: 'Lock 250 KRISTA in your own wallet for 24 hours (2,880 blocks) to qualify for a dedicated validator committee seat.',
    detail: 'Your coins never leave your private keys; an on-chain timelock holds them safely until the target block height, after which they unlock automatically.',
    example: 'Lock 250 KRISTA to compete for the dedicated Coin-Lock committee seat earning an equal share of the 40% committee reward.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Low-Collateral Mining Entry',
    oneLiner: 'Lock 10 KRISTA and solve a quick CPU puzzle to enter the Open PoW validator track.',
    detail: 'Designed to prevent Sybil spam without requiring Masternode capital. Your 10 KRISTA remains under your own keys and unlocks after 2,880 blocks.',
    example: 'Register with 10 KRISTA to compete for the Open PoW seats with equal per-seat rewards.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Zero-Balance Starter Mining',
    oneLiner: 'Join mining with 0 KRISTA by solving a CPU puzzle for a ~2-hour (240-block) open-entry lease.',
    detail: 'Reserves a permanent open-entry slot so newcomers can earn their first KRISTA directly from the protocol without an exchange or faucet.',
    example: 'Start with 0 KRISTA, accumulate rewards, and upgrade to a 10 KRISTA PoW-Lock seat.'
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
    plainTitle: 'Masternode Signing Council (Block Finality)',
    oneLiner: 'A rotating group of Masternodes that co-sign each block using aggregated BLS signatures to lock finality.',
    detail: 'Scales dynamically from 5 to 15 members (3-of-5 up to 8-of-15 BFT majority) and shares 10% of the net block reward for active signing.',
    example: 'Once signed by the LLMQ quorum, a block cannot be silently reorganized by an attacker.'
  }),
  adam: Object.freeze({
    plainTitle: 'Cooperative Block Production (11+1)',
    oneLiner: 'Instead of winner-takes-all mining races, 11 elected validators and 1 coordinator cooperate to seal each block.',
    detail: 'Only the 11 selected committee seats solve lightweight multi-algorithm puzzles, preventing ASIC centralization while keeping power usage minimal.',
    example: 'Every 30 seconds a fresh VRF seed rotates the committee and pays every solved seat equally.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Balanced Block Reward Distribution',
    oneLiner: 'Splits net block rewards across Masternode infrastructure (45%) and active block validators/producers (55%).',
    detail: 'After the 7% Developer Treasury, 35% goes to a passive MN, 10% to LLMQ signers, 15% to the producer (12% staker + 3% coordinator in PoS), and 40% equally across all 11 validator seats.',
    example: 'Any unclaimed seat reward is split 50% automatic protocol burn and 50% Developer Treasury.'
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
    example: 'Powers Coin-Lock, PoW-Lock, and PoL staking multipliers.'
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
