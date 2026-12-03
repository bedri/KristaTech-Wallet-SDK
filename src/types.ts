export type NetworkId = 'mainnet' | 'testnet' | 'regtest';

export type AddressType = 'p2pkh' | 'p2sh' | 'p2wpkh' | 'p2wsh' | 'p2tr';

export type ScriptType =
  | 'pubkeyhash'
  | 'scripthash'
  | 'witness_v0_keyhash'
  | 'witness_v0_scripthash'
  | 'witness_v1_taproot'
  | 'cltv_timelock'
  | 'adam_coinlock'
  | 'adam_powlock'
  | 'nulldata'
  | 'nonstandard';

export interface NetworkParams {
  readonly id: NetworkId;
  readonly name: string;
  readonly ticker: string;
  readonly decimals: number;
  readonly pubkeyPrefix: Uint8Array;
  readonly scriptPrefix: Uint8Array;
  readonly wifPrefix: Uint8Array;
  readonly bech32Hrp: string;
  readonly bip32: {
    readonly public: number;
    readonly private: number;
  };
  readonly coinType: number;
  readonly messagePrefix: string;
  readonly p2pPort: number;
  readonly rpcPort: number;
  readonly blockTimeSec: number;
  readonly minRelayFeePerKb: bigint;
  readonly dustThreshold: bigint;
  readonly opReturnFeeMultiplier: bigint;
  readonly maxOpReturnBytes: number;
  readonly coinbaseMaturity: number;
  readonly burnAddresses: readonly string[];
  readonly developerFundAddress: string;
}

export interface DecodedAddress {
  readonly address: string;
  readonly network: NetworkId;
  readonly type: AddressType;
  readonly hash: Uint8Array;
  readonly scriptPubKey: Uint8Array;
  readonly scripthash: string;
}

export interface Utxo {
  readonly txid: string;
  readonly vout: number;
  readonly satoshis: bigint;
  readonly scriptPubKey: Uint8Array;
  readonly scriptType: ScriptType;
  readonly address?: string;
  readonly blockHeight?: number | null;
  readonly confirmations: number;
  readonly lockHeight?: number | null;
  readonly isCoinbase?: boolean;
  readonly isCoinstake?: boolean;
}

export interface TxInput {
  txid: string;
  vout: number;
  scriptSig: Uint8Array;
  sequence: number;
}

export interface TxOutput {
  satoshis: bigint;
  scriptPubKey: Uint8Array;
}

export interface Transaction {
  version: number;
  inputs: TxInput[];
  outputs: TxOutput[];
  locktime: number;
}

export interface SignedTransaction {
  tx: Transaction;
  raw: Uint8Array;
  hex: string;
  txid: string;
  size: number;
  feeSatoshis: bigint;
  inputSumSatoshis: bigint;
  outputSumSatoshis: bigint;
  changeSatoshis: bigint;
  changeAddress?: string;
  hasOpReturn: boolean;
}

export interface FeeEstimate {
  fastSatPerKb: bigint;
  standardSatPerKb: bigint;
  economySatPerKb: bigint;
  minRelaySatPerKb: bigint;
  source: string;
}

export interface BalanceSummary {
  address: string;
  confirmedSatoshis: bigint;
  spendableSatoshis: bigint;
  lockedSatoshis: bigint;
  immatureSatoshis: bigint;
  unconfirmedSatoshis: bigint;
  utxoCount: number;
  currentHeight: number;
}

export interface AddressHistoryItem {
  txid: string;
  height: number | null;
  confirmations: number;
  time?: number | null;
  txType?: string;
  feeSatoshis?: bigint;
  netSatoshis?: bigint;
}

export interface MerkleProof {
  txid: string;
  blockHeight: number;
  blockHash?: string;
  merkleRoot?: string;
  branch: string[];
  pos: number;
}

export interface ServerTip {
  server: string;
  height: number;
  hash: string;
}

export interface EncryptedVault {
  version: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-256-GCM';
  salt: string;
  iv: string;
  ciphertext: string;
  createdAt: string;
}

export interface ScryptEncryptedSecret {
  readonly version: 2;
  readonly kdf: 'scrypt';
  readonly N: number;
  readonly r: number;
  readonly p: number;
  readonly cipher: 'AES-256-GCM';
  readonly salt: string;
  readonly iv: string;
  readonly ciphertext: string;
  readonly createdAt: string;
}

export type GlossaryLanguage =
  | 'tr'
  | 'en'
  | 'de'
  | 'es'
  | 'fr'
  | 'it'
  | 'nl'
  | 'pt'
  | 'pl'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'sv'
  | 'no'
  | 'da'
  | 'hr';

export type GlossaryTermId =
  | 'coin_lock'
  | 'pow_lock'
  | 'zerocoin_pow'
  | 'pol'
  | 'pob'
  | 'pom'
  | 'llmq'
  | 'adam'
  | 'model_d'
  | 'mescal'
  | 'taproot'
  | 'masternode'
  | 'ktdip3'
  | 'spv'
  | 'psbt'
  | 'cltv'
  | 'utxo'
  | 'immature';

export type GlossaryCategory =
  | 'basics'
  | 'consensus'
  | 'mining'
  | 'staking'
  | 'contracts'
  | 'masternodes'
  | 'security';

export interface GlossaryLanguageInfo {
  readonly code: GlossaryLanguage;
  readonly name: string;
  readonly nativeName: string;
  readonly dir: 'ltr';
}

export interface GlossaryTranslation {
  readonly plainTitle: string;
  readonly oneLiner: string;
  readonly detail: string;
  readonly example: string;
}

export interface GlossaryEntry {
  readonly id: GlossaryTermId;
  readonly technicalTerm: string;
  readonly category: GlossaryCategory;
  readonly qtFaqTopic: number;
  readonly tr: GlossaryTranslation;
  readonly en: GlossaryTranslation;
  readonly translations: Readonly<Record<GlossaryLanguage, GlossaryTranslation>>;
}
