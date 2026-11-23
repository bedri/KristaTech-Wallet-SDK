import { secp256k1 } from '@noble/curves/secp256k1.js';
import { scriptPubKeyToAddress } from './address.js';
import { getNetwork } from './networks.js';
import {
  classifyScriptPubKey,
  pushData,
  pushStackItems,
  tapTweakPrivkey
} from './script.js';
import {
  SIGHASH_ALL,
  SIGHASH_DEFAULT,
  deserializeTransaction,
  getTxid,
  serializeTransaction,
  signatureHashBase,
  signatureHashTaproot,
  signInputEcdsaBase,
  signInputTaprootKeyPath
} from './tx.js';
import type { NetworkId, NetworkParams, ScriptType, Transaction, TxOutput } from './types.js';
import {
  ByteReader,
  base64ToBytes,
  bytesToBase64,
  bytesToHex,
  concatBytes,
  encodeVarInt,
  equalBytes,
  hash160,
  hexToBytes,
  readUint32LE,
  readUint64LE,
  satoshisToKrista,
  writeUint32LE,
  writeUint64LE
} from './utils/bytes.js';

const PSBT_MAGIC = new Uint8Array([0x70, 0x73, 0x62, 0x74, 0xff]); // "psbt\xff"

const PSBT_GLOBAL_UNSIGNED_TX = 0x00;
const PSBT_GLOBAL_VERSION = 0xfb;

const PSBT_IN_NON_WITNESS_UTXO = 0x00;
const PSBT_IN_WITNESS_UTXO = 0x01;
const PSBT_IN_PARTIAL_SIG = 0x02;
const PSBT_IN_SIGHASH = 0x03;
const PSBT_IN_REDEEMSCRIPT = 0x04;
const PSBT_IN_BIP32_DERIVATION = 0x06;
const PSBT_IN_SCRIPTSIG = 0x07;
const PSBT_IN_TAP_KEY_SIG = 0x13;
const PSBT_IN_TAP_INTERNAL_KEY = 0x17;

const PSBT_OUT_REDEEMSCRIPT = 0x00;
const PSBT_OUT_BIP32_DERIVATION = 0x02;
const PSBT_OUT_TAP_INTERNAL_KEY = 0x05;

export interface PsbtKeyOrigin {
  pubkey: Uint8Array;
  fingerprint: Uint8Array;
  path: number[];
}

export interface PsbtInputData {
  nonWitnessUtxo?: Uint8Array;
  witnessUtxo?: TxOutput;
  partialSigs: Map<string, { pubkey: Uint8Array; signature: Uint8Array }>;
  sighashType?: number;
  redeemScript?: Uint8Array;
  bip32Derivation: Map<string, PsbtKeyOrigin>;
  finalScriptSig?: Uint8Array;
  tapKeySig?: Uint8Array;
  tapInternalKey?: Uint8Array;
  unknown: Map<string, Uint8Array>;
}

export interface PsbtOutputData {
  redeemScript?: Uint8Array;
  bip32Derivation: Map<string, PsbtKeyOrigin>;
  tapInternalKey?: Uint8Array;
  unknown: Map<string, Uint8Array>;
}

export interface Psbt {
  tx: Transaction;
  version: number;
  inputs: PsbtInputData[];
  outputs: PsbtOutputData[];
  unknown: Map<string, Uint8Array>;
}

function emptyInput(): PsbtInputData {
  return {
    partialSigs: new Map(),
    bip32Derivation: new Map(),
    unknown: new Map()
  };
}

function emptyOutput(): PsbtOutputData {
  return {
    bip32Derivation: new Map(),
    unknown: new Map()
  };
}

function writeKv(type: number, keyData: Uint8Array | null, value: Uint8Array): Uint8Array {
  const key = keyData && keyData.length > 0 ? concatBytes(new Uint8Array([type]), keyData) : new Uint8Array([type]);
  return concatBytes(encodeVarInt(key.length), key, encodeVarInt(value.length), value);
}

function serializeTxOut(out: TxOutput): Uint8Array {
  return concatBytes(
    writeUint64LE(out.satoshis),
    encodeVarInt(out.scriptPubKey.length),
    out.scriptPubKey
  );
}

function deserializeTxOut(bytes: Uint8Array): TxOutput {
  const r = new ByteReader(bytes);
  const satoshis = r.readUInt64LE();
  const scriptPubKey = r.readVarBytes();
  if (r.remaining !== 0) throw new Error('Trailing bytes in PSBT witness_utxo');
  return { satoshis, scriptPubKey };
}

function serializeDerivation(origin: PsbtKeyOrigin): Uint8Array {
  if (origin.fingerprint.length !== 4) {
    throw new Error('BIP32 fingerprint must be 4 bytes');
  }
  const parts: Uint8Array[] = [origin.fingerprint];
  for (const idx of origin.path) {
    parts.push(writeUint32LE(idx));
  }
  return concatBytes(...parts);
}

function deserializeDerivation(pubkey: Uint8Array, value: Uint8Array): PsbtKeyOrigin {
  if (value.length < 4 || value.length % 4 !== 0) {
    throw new Error('Invalid PSBT_BIP32_DERIVATION value length');
  }
  const fingerprint = value.slice(0, 4);
  const path: number[] = [];
  for (let off = 4; off < value.length; off += 4) {
    path.push(readUint32LE(value, off));
  }
  return { pubkey, fingerprint, path };
}

function readMap(reader: ByteReader): Map<string, Uint8Array> {
  const entries = new Map<string, Uint8Array>();
  while (true) {
    const keyLen = reader.readVarInt();
    if (keyLen === 0) break;
    const key = reader.readBytes(keyLen);
    const keyHex = bytesToHex(key);
    if (entries.has(keyHex)) {
      throw new Error(`Duplicate PSBT key: ${keyHex}`);
    }
    const val = reader.readVarBytes();
    entries.set(keyHex, val);
  }
  return entries;
}

export interface CreatePsbtInputMeta {
  nonWitnessUtxo?: Uint8Array;
  witnessUtxo?: TxOutput;
  redeemScript?: Uint8Array;
  sighashType?: number;
  tapInternalKey?: Uint8Array;
  bip32Derivation?: PsbtKeyOrigin[];
}

export function createPsbt(
  unsignedTx: Transaction,
  inputsMeta: ReadonlyArray<CreatePsbtInputMeta> = []
): Psbt {
  const tx: Transaction = {
    version: unsignedTx.version,
    inputs: unsignedTx.inputs.map((inp) => ({
      txid: inp.txid,
      vout: inp.vout,
      scriptSig: new Uint8Array(0),
      sequence: inp.sequence
    })),
    outputs: unsignedTx.outputs.map((out) => ({
      satoshis: out.satoshis,
      scriptPubKey: new Uint8Array(out.scriptPubKey)
    })),
    locktime: unsignedTx.locktime
  };

  const inputs: PsbtInputData[] = tx.inputs.map((_, idx) => {
    const meta = inputsMeta[idx];
    const inp = emptyInput();
    if (meta) {
      if (meta.nonWitnessUtxo && meta.witnessUtxo) {
        throw new Error('KristaTech PSBT input cannot set both nonWitnessUtxo and witnessUtxo');
      }
      inp.nonWitnessUtxo = meta.nonWitnessUtxo ? new Uint8Array(meta.nonWitnessUtxo) : undefined;
      inp.witnessUtxo = meta.witnessUtxo
        ? { satoshis: meta.witnessUtxo.satoshis, scriptPubKey: new Uint8Array(meta.witnessUtxo.scriptPubKey) }
        : undefined;
      inp.redeemScript = meta.redeemScript ? new Uint8Array(meta.redeemScript) : undefined;
      inp.sighashType = meta.sighashType;
      inp.tapInternalKey = meta.tapInternalKey ? new Uint8Array(meta.tapInternalKey) : undefined;
      for (const drv of meta.bip32Derivation ?? []) {
        inp.bip32Derivation.set(bytesToHex(drv.pubkey), drv);
      }
    }
    return inp;
  });

  const outputs: PsbtOutputData[] = tx.outputs.map(() => emptyOutput());
  return {
    tx,
    version: 0,
    inputs,
    outputs,
    unknown: new Map()
  };
}

export function encodePsbt(psbt: Psbt): Uint8Array {
  const parts: Uint8Array[] = [PSBT_MAGIC];

  // Global map
  const cleanTx: Transaction = {
    ...psbt.tx,
    inputs: psbt.tx.inputs.map((inp) => ({ ...inp, scriptSig: new Uint8Array(0) }))
  };
  parts.push(writeKv(PSBT_GLOBAL_UNSIGNED_TX, null, serializeTransaction(cleanTx)));
  if (psbt.version > 0) {
    parts.push(writeKv(PSBT_GLOBAL_VERSION, null, writeUint32LE(psbt.version)));
  }
  for (const [kHex, v] of psbt.unknown.entries()) {
    const k = hexToBytes(kHex);
    parts.push(encodeVarInt(k.length), k, encodeVarInt(v.length), v);
  }
  parts.push(new Uint8Array([0x00]));

  // Inputs (mirrors PSBTInput::Serialize in KristaTech-KRISTA/src/psbt.h)
  for (const inp of psbt.inputs) {
    if (inp.nonWitnessUtxo && inp.witnessUtxo) {
      throw new Error('PSBT input is insane: contains both nonWitnessUtxo and witnessUtxo');
    }
    if (inp.nonWitnessUtxo) {
      parts.push(writeKv(PSBT_IN_NON_WITNESS_UTXO, null, inp.nonWitnessUtxo));
    }
    if (inp.witnessUtxo) {
      parts.push(writeKv(PSBT_IN_WITNESS_UTXO, null, serializeTxOut(inp.witnessUtxo)));
    }
    if (inp.finalScriptSig && inp.finalScriptSig.length > 0) {
      parts.push(writeKv(PSBT_IN_SCRIPTSIG, null, inp.finalScriptSig));
    } else {
      for (const { pubkey, signature } of inp.partialSigs.values()) {
        parts.push(writeKv(PSBT_IN_PARTIAL_SIG, pubkey, signature));
      }
      if (inp.sighashType !== undefined && inp.sighashType > 0) {
        parts.push(writeKv(PSBT_IN_SIGHASH, null, writeUint32LE(inp.sighashType)));
      }
      if (inp.redeemScript && inp.redeemScript.length > 0) {
        parts.push(writeKv(PSBT_IN_REDEEMSCRIPT, null, inp.redeemScript));
      }
      for (const drv of inp.bip32Derivation.values()) {
        parts.push(writeKv(PSBT_IN_BIP32_DERIVATION, drv.pubkey, serializeDerivation(drv)));
      }
      if (inp.tapKeySig && inp.tapKeySig.length > 0) {
        parts.push(writeKv(PSBT_IN_TAP_KEY_SIG, null, inp.tapKeySig));
      }
      if (inp.tapInternalKey && inp.tapInternalKey.length === 32) {
        parts.push(writeKv(PSBT_IN_TAP_INTERNAL_KEY, null, inp.tapInternalKey));
      }
    }
    for (const [kHex, v] of inp.unknown.entries()) {
      const k = hexToBytes(kHex);
      parts.push(encodeVarInt(k.length), k, encodeVarInt(v.length), v);
    }
    parts.push(new Uint8Array([0x00]));
  }

  // Outputs
  for (const out of psbt.outputs) {
    if (out.redeemScript && out.redeemScript.length > 0) {
      parts.push(writeKv(PSBT_OUT_REDEEMSCRIPT, null, out.redeemScript));
    }
    for (const drv of out.bip32Derivation.values()) {
      parts.push(writeKv(PSBT_OUT_BIP32_DERIVATION, drv.pubkey, serializeDerivation(drv)));
    }
    if (out.tapInternalKey && out.tapInternalKey.length === 32) {
      parts.push(writeKv(PSBT_OUT_TAP_INTERNAL_KEY, null, out.tapInternalKey));
    }
    for (const [kHex, v] of out.unknown.entries()) {
      const k = hexToBytes(kHex);
      parts.push(encodeVarInt(k.length), k, encodeVarInt(v.length), v);
    }
    parts.push(new Uint8Array([0x00]));
  }

  return concatBytes(...parts);
}

export function encodePsbtBase64(psbt: Psbt): string {
  return bytesToBase64(encodePsbt(psbt));
}

export function decodePsbt(input: string | Uint8Array): Psbt {
  const bytes = typeof input === 'string' ? base64ToBytes(input) : input;
  const reader = new ByteReader(bytes);
  const magic = reader.readBytes(5);
  if (!equalBytes(magic, PSBT_MAGIC)) {
    throw new Error('Invalid PSBT magic bytes');
  }

  const globalMap = readMap(reader);
  let tx: Transaction | null = null;
  let version = 0;
  const globalUnknown = new Map<string, Uint8Array>();

  for (const [kHex, val] of globalMap.entries()) {
    const key = hexToBytes(kHex);
    const type = key[0]!;
    if (type === PSBT_GLOBAL_UNSIGNED_TX) {
      if (key.length !== 1) throw new Error('Invalid PSBT_GLOBAL_UNSIGNED_TX key');
      tx = deserializeTransaction(val);
      for (const inp of tx.inputs) {
        if (inp.scriptSig.length > 0) {
          throw new Error('PSBT unsigned tx has non-empty scriptSig');
        }
      }
    } else if (type === PSBT_GLOBAL_VERSION) {
      if (key.length !== 1 || val.length !== 4) throw new Error('Invalid PSBT_GLOBAL_VERSION');
      version = readUint32LE(val, 0);
      if (version > 0) throw new Error(`Unsupported PSBT version: ${version}`);
    } else {
      globalUnknown.set(kHex, val);
    }
  }

  if (!tx) throw new Error('PSBT missing global unsigned transaction');

  const inputs: PsbtInputData[] = [];
  for (let i = 0; i < tx.inputs.length; i++) {
    const m = readMap(reader);
    const inp = emptyInput();
    for (const [kHex, val] of m.entries()) {
      const key = hexToBytes(kHex);
      const type = key[0]!;
      switch (type) {
        case PSBT_IN_NON_WITNESS_UTXO:
          if (key.length !== 1) throw new Error('Invalid PSBT_IN_NON_WITNESS_UTXO key');
          inp.nonWitnessUtxo = val;
          break;
        case PSBT_IN_WITNESS_UTXO:
          if (key.length !== 1) throw new Error('Invalid PSBT_IN_WITNESS_UTXO key');
          inp.witnessUtxo = deserializeTxOut(val);
          break;
        case PSBT_IN_PARTIAL_SIG: {
          const pubkey = key.slice(1);
          inp.partialSigs.set(bytesToHex(pubkey), { pubkey, signature: val });
          break;
        }
        case PSBT_IN_SIGHASH:
          if (key.length !== 1 || val.length !== 4) throw new Error('Invalid PSBT_IN_SIGHASH');
          inp.sighashType = readUint32LE(val, 0);
          break;
        case PSBT_IN_REDEEMSCRIPT:
          if (key.length !== 1) throw new Error('Invalid PSBT_IN_REDEEMSCRIPT key');
          inp.redeemScript = val;
          break;
        case PSBT_IN_BIP32_DERIVATION: {
          const pubkey = key.slice(1);
          inp.bip32Derivation.set(bytesToHex(pubkey), deserializeDerivation(pubkey, val));
          break;
        }
        case PSBT_IN_SCRIPTSIG:
          if (key.length !== 1) throw new Error('Invalid PSBT_IN_SCRIPTSIG key');
          inp.finalScriptSig = val;
          break;
        case PSBT_IN_TAP_KEY_SIG:
          if (key.length !== 1) throw new Error('Invalid PSBT_IN_TAP_KEY_SIG key');
          inp.tapKeySig = val;
          break;
        case PSBT_IN_TAP_INTERNAL_KEY:
          if (key.length !== 1 || val.length !== 32) throw new Error('Invalid PSBT_IN_TAP_INTERNAL_KEY');
          inp.tapInternalKey = val;
          break;
        default:
          inp.unknown.set(kHex, val);
          break;
      }
    }
    if (inp.nonWitnessUtxo && inp.witnessUtxo) {
      throw new Error(`PSBT input ${i} is insane: both nonWitnessUtxo and witnessUtxo set`);
    }
    inputs.push(inp);
  }

  const outputs: PsbtOutputData[] = [];
  for (let i = 0; i < tx.outputs.length; i++) {
    const m = readMap(reader);
    const out = emptyOutput();
    for (const [kHex, val] of m.entries()) {
      const key = hexToBytes(kHex);
      const type = key[0]!;
      switch (type) {
        case PSBT_OUT_REDEEMSCRIPT:
          if (key.length !== 1) throw new Error('Invalid PSBT_OUT_REDEEMSCRIPT key');
          out.redeemScript = val;
          break;
        case PSBT_OUT_BIP32_DERIVATION: {
          const pubkey = key.slice(1);
          out.bip32Derivation.set(bytesToHex(pubkey), deserializeDerivation(pubkey, val));
          break;
        }
        case PSBT_OUT_TAP_INTERNAL_KEY:
          if (key.length !== 1 || val.length !== 32) throw new Error('Invalid PSBT_OUT_TAP_INTERNAL_KEY');
          out.tapInternalKey = val;
          break;
        default:
          out.unknown.set(kHex, val);
          break;
      }
    }
    outputs.push(out);
  }

  if (reader.remaining !== 0) {
    throw new Error(`Trailing ${reader.remaining} bytes in PSBT`);
  }

  return { tx, version, inputs, outputs, unknown: globalUnknown };
}

export function getPsbtInputUtxo(psbt: Psbt, index: number): TxOutput {
  const inp = psbt.inputs[index];
  const txIn = psbt.tx.inputs[index];
  if (!inp || !txIn) throw new Error(`PSBT input index ${index} out of bounds`);
  if (inp.witnessUtxo) {
    if (inp.witnessUtxo.satoshis < 0n) {
      throw new Error(`PSBT input ${index} witnessUtxo has negative satoshis`);
    }
    return inp.witnessUtxo;
  }
  if (inp.nonWitnessUtxo) {
    const prevTx = deserializeTransaction(inp.nonWitnessUtxo);
    const prevTxid = getTxid(inp.nonWitnessUtxo);
    if (prevTxid.toLowerCase() !== txIn.txid.toLowerCase()) {
      throw new Error(`PSBT input ${index} nonWitnessUtxo txid mismatch (expected ${txIn.txid}, got ${prevTxid})`);
    }
    const out = prevTx.outputs[txIn.vout];
    if (!out) throw new Error(`Missing output ${txIn.vout} in PSBT nonWitnessUtxo`);
    if (out.satoshis < 0n) {
      throw new Error(`PSBT input ${index} nonWitnessUtxo output has negative satoshis`);
    }
    return out;
  }
  throw new Error(`PSBT input ${index} missing UTXO information`);
}

export function signPsbtInput(
  psbt: Psbt,
  index: number,
  privateKey32: Uint8Array,
  options: {
    sighashType?: number;
    isTweakedKey?: boolean;
    merkleRoot?: Uint8Array;
    allowNonAllSighash?: boolean;
    requireNonWitnessUtxoForLegacy?: boolean;
  } = {}
): void {
  const inp = psbt.inputs[index];
  if (!inp) throw new Error(`PSBT input index ${index} out of bounds`);
  const utxo = getPsbtInputUtxo(psbt, index);
  const classified = classifyScriptPubKey(utxo.scriptPubKey);

  if (classified.type === 'witness_v1_taproot' && classified.xOnlyPubkey) {
    const sighashType = options.sighashType ?? inp.sighashType ?? SIGHASH_DEFAULT;
    if (!options.allowNonAllSighash && sighashType !== SIGHASH_DEFAULT && sighashType !== SIGHASH_ALL) {
      throw new Error(`Refusing to sign Taproot PSBT input ${index} with non-ALL sighashType 0x${sighashType.toString(16)}`);
    }
    const spentOutputs = psbt.tx.inputs.map((_, i) => getPsbtInputUtxo(psbt, i));
    const tweaked = options.isTweakedKey
      ? { outputPubkey: secp256k1.getPublicKey(privateKey32, true).slice(1, 33) }
      : tapTweakPrivkey(privateKey32, options.merkleRoot);
    if (!equalBytes(tweaked.outputPubkey, classified.xOnlyPubkey)) {
      throw new Error('Private key does not match Taproot output key for PSBT input');
    }
    const { schnorrSig } = signInputTaprootKeyPath(psbt.tx, index, spentOutputs, privateKey32, {
      sighashType,
      merkleRoot: options.merkleRoot,
      isTweaked: options.isTweakedKey ?? false
    });
    inp.tapKeySig = schnorrSig;
    return;
  }

  if (options.requireNonWitnessUtxoForLegacy && !inp.nonWitnessUtxo) {
    throw new Error(`Legacy PSBT input ${index} requires verified nonWitnessUtxo`);
  }

  const pubkey = secp256k1.getPublicKey(privateKey32, true);
  const pubkeyHash = hash160(pubkey);

  if (classified.type !== 'scripthash' && inp.redeemScript) {
    throw new Error(`Unexpected redeemScript on non-P2SH PSBT input ${index}`);
  }
  if (classified.type === 'scripthash') {
    if (!inp.redeemScript || !classified.hash || !equalBytes(hash160(inp.redeemScript), classified.hash)) {
      throw new Error(`Invalid or missing P2SH redeemScript for PSBT input ${index}`);
    }
  } else if (classified.hash && !equalBytes(classified.hash, pubkeyHash)) {
    throw new Error('Private key does not match input scriptPubKey hash');
  }

  const sighashType = options.sighashType ?? inp.sighashType ?? SIGHASH_ALL;
  if (!options.allowNonAllSighash && sighashType !== SIGHASH_ALL) {
    throw new Error(`Refusing to sign legacy PSBT input ${index} with non-ALL sighashType 0x${sighashType.toString(16)}`);
  }

  const scriptCode = inp.redeemScript ?? utxo.scriptPubKey;
  const { signatureWithHashType } = signInputEcdsaBase(
    psbt.tx,
    index,
    scriptCode,
    privateKey32,
    sighashType
  );
  inp.partialSigs.set(bytesToHex(pubkey), {
    pubkey,
    signature: signatureWithHashType
  });
}

export function combinePsbts(psbts: ReadonlyArray<Psbt>): Psbt {
  if (psbts.length === 0) throw new Error('Cannot combine empty PSBT list');
  const base = decodePsbt(encodePsbt(psbts[0]!));
  const baseTxHex = bytesToHex(serializeTransaction(base.tx));

  for (let p = 1; p < psbts.length; p++) {
    const other = psbts[p]!;
    if (bytesToHex(serializeTransaction(other.tx)) !== baseTxHex) {
      throw new Error('Cannot combine PSBTs with different underlying unsigned transactions');
    }
    for (let i = 0; i < base.inputs.length; i++) {
      const dst = base.inputs[i]!;
      const src = other.inputs[i]!;
      if (!dst.nonWitnessUtxo && !dst.witnessUtxo) {
        if (src.nonWitnessUtxo) dst.nonWitnessUtxo = src.nonWitnessUtxo;
        else if (src.witnessUtxo) dst.witnessUtxo = src.witnessUtxo;
      }
      for (const [k, v] of src.partialSigs) dst.partialSigs.set(k, v);
      for (const [k, v] of src.bip32Derivation) dst.bip32Derivation.set(k, v);
      for (const [k, v] of src.unknown) dst.unknown.set(k, v);
      if (!dst.redeemScript && src.redeemScript) dst.redeemScript = src.redeemScript;
      if (!dst.finalScriptSig && src.finalScriptSig) dst.finalScriptSig = src.finalScriptSig;
      if (!dst.tapKeySig && src.tapKeySig) dst.tapKeySig = src.tapKeySig;
      if (!dst.tapInternalKey && src.tapInternalKey) dst.tapInternalKey = src.tapInternalKey;
      if (!dst.sighashType && src.sighashType) dst.sighashType = src.sighashType;
    }
    for (let o = 0; o < base.outputs.length; o++) {
      const dst = base.outputs[o]!;
      const src = other.outputs[o]!;
      for (const [k, v] of src.bip32Derivation) dst.bip32Derivation.set(k, v);
      for (const [k, v] of src.unknown) dst.unknown.set(k, v);
      if (!dst.redeemScript && src.redeemScript) dst.redeemScript = src.redeemScript;
      if (!dst.tapInternalKey && src.tapInternalKey) dst.tapInternalKey = src.tapInternalKey;
    }
  }

  return base;
}

export function finalizePsbt(psbt: Psbt): boolean {
  let complete = true;
  for (let i = 0; i < psbt.inputs.length; i++) {
    const inp = psbt.inputs[i]!;
    if (inp.finalScriptSig && inp.finalScriptSig.length > 0) continue;

    const utxo = getPsbtInputUtxo(psbt, i);
    const classified = classifyScriptPubKey(utxo.scriptPubKey);

    if (classified.type === 'witness_v1_taproot' && inp.tapKeySig && inp.tapKeySig.length >= 64) {
      inp.finalScriptSig = pushData(inp.tapKeySig);
      inp.partialSigs.clear();
      inp.redeemScript = undefined;
      inp.bip32Derivation.clear();
      inp.sighashType = undefined;
      continue;
    }

    if (inp.partialSigs.size > 0) {
      const first = inp.partialSigs.values().next().value!;
      if (classified.type === 'scripthash' && inp.redeemScript) {
        inp.finalScriptSig = pushStackItems([first.signature, inp.redeemScript]);
      } else {
        inp.finalScriptSig = pushStackItems([first.signature, first.pubkey]);
      }
      inp.partialSigs.clear();
      inp.redeemScript = undefined;
      inp.bip32Derivation.clear();
      inp.sighashType = undefined;
      continue;
    }

    complete = false;
  }
  return complete;
}

export function extractTransactionFromPsbt(psbt: Psbt): Transaction {
  const tx: Transaction = {
    version: psbt.tx.version,
    inputs: psbt.tx.inputs.map((inp, idx) => {
      const psbtIn = psbt.inputs[idx];
      if (!psbtIn?.finalScriptSig || psbtIn.finalScriptSig.length === 0) {
        throw new Error(`PSBT input ${idx} is not finalized`);
      }
      return {
        txid: inp.txid,
        vout: inp.vout,
        scriptSig: new Uint8Array(psbtIn.finalScriptSig),
        sequence: inp.sequence
      };
    }),
    outputs: psbt.tx.outputs.map((out) => ({
      satoshis: out.satoshis,
      scriptPubKey: new Uint8Array(out.scriptPubKey)
    })),
    locktime: psbt.tx.locktime
  };

  // Sanity-verify signatures locally before extraction if UTXO metadata is present
  for (let i = 0; i < tx.inputs.length; i++) {
    const inp = psbt.inputs[i]!;
    if (inp.witnessUtxo || inp.nonWitnessUtxo) {
      const utxo = getPsbtInputUtxo(psbt, i);
      const classified = classifyScriptPubKey(utxo.scriptPubKey);
      if (classified.type === 'pubkeyhash') {
        const spent = tx.inputs[i]!.scriptSig;
        if (spent.length < 10) throw new Error(`Invalid finalized scriptSig at input ${i}`);
      }
    }
  }

  return tx;
}

export interface PsbtDetailedOutputSummary {
  readonly amountKrista: string;
  readonly satoshis: bigint;
  readonly scriptType: ScriptType;
  readonly address: string | null;
  readonly isOwnChange: boolean;
  readonly lockHeight: number | null;
}

export interface PsbtDetailedSummary {
  readonly inputsCount: number;
  readonly signedInputsCount: number;
  readonly finalizedInputsCount: number;
  readonly hasAllInputsReady: boolean;
  readonly totalInputSatoshis: bigint | null;
  readonly totalOutputSatoshis: bigint;
  readonly feeSatoshis: bigint | null;
  readonly absurdFeeWarning: boolean;
  readonly locktime: number;
  readonly hasNonAllSighash: boolean;
  readonly sighashTypes: number[];
  readonly unverifiedLegacyInputsCount: number;
  readonly hasOpReturn: boolean;
  readonly outputs: PsbtDetailedOutputSummary[];
}

export function inspectPsbtSummary(
  input: Psbt | string | Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet',
  ownAddresses: ReadonlyArray<string> = []
): PsbtDetailedSummary {
  const psbt = typeof input === 'string' || input instanceof Uint8Array ? decodePsbt(input) : input;
  const net = getNetwork(network);
  const ownSet = new Set(ownAddresses.map((a) => a.trim()).filter(Boolean));

  let signedInputsCount = 0;
  let finalizedInputsCount = 0;
  let totalInputSatoshis: bigint | null = 0n;
  let unverifiedLegacyInputsCount = 0;
  let hasNonAllSighash = false;
  const sighashSet = new Set<number>();

  for (let i = 0; i < psbt.inputs.length; i++) {
    const inp = psbt.inputs[i]!;
    if (inp.finalScriptSig) {
      finalizedInputsCount++;
      signedInputsCount++;
    } else if (inp.partialSigs.size > 0 || inp.tapKeySig) {
      signedInputsCount++;
    }

    if (inp.sighashType !== undefined) {
      sighashSet.add(inp.sighashType);
    }

    try {
      const utxo = getPsbtInputUtxo(psbt, i);
      const cls = classifyScriptPubKey(utxo.scriptPubKey);
      if (cls.type === 'witness_v1_taproot') {
        const effSighash = inp.sighashType ?? SIGHASH_DEFAULT;
        if (effSighash !== SIGHASH_DEFAULT && effSighash !== SIGHASH_ALL) {
          hasNonAllSighash = true;
        }
      } else {
        const effSighash = inp.sighashType ?? SIGHASH_ALL;
        if (effSighash !== SIGHASH_ALL) {
          hasNonAllSighash = true;
        }
        if (!inp.nonWitnessUtxo) {
          unverifiedLegacyInputsCount++;
        }
      }
      if (totalInputSatoshis !== null) {
        totalInputSatoshis += utxo.satoshis;
      }
    } catch (err) {
      if (err instanceof Error && /txid mismatch/i.test(err.message)) {
        throw err;
      }
      totalInputSatoshis = null;
      if (!inp.nonWitnessUtxo) {
        unverifiedLegacyInputsCount++;
      }
    }
  }

  let totalOutputSatoshis = 0n;
  let hasOpReturn = false;
  const outputs: PsbtDetailedOutputSummary[] = psbt.tx.outputs.map((out) => {
    totalOutputSatoshis += out.satoshis;
    const cls = classifyScriptPubKey(out.scriptPubKey);
    if (cls.type === 'nulldata') hasOpReturn = true;
    const address = scriptPubKeyToAddress(out.scriptPubKey, net);
    return {
      amountKrista: satoshisToKrista(out.satoshis),
      satoshis: out.satoshis,
      scriptType: cls.type,
      address,
      isOwnChange: Boolean(address && ownSet.has(address)),
      lockHeight: cls.lockHeight ?? null
    };
  });

  const feeSatoshis = totalInputSatoshis !== null ? totalInputSatoshis - totalOutputSatoshis : null;
  if (feeSatoshis !== null && feeSatoshis < 0n) {
    throw new Error('PSBT output sum exceeds verified input sum');
  }

  const absurdFeeWarning =
    feeSatoshis !== null &&
    (hasOpReturn
      ? feeSatoshis > 1_000_000_000n
      : feeSatoshis > 10_000_000n ||
        (totalInputSatoshis !== null && totalInputSatoshis > 0n && feeSatoshis * 10n > totalInputSatoshis));

  return {
    inputsCount: psbt.inputs.length,
    signedInputsCount,
    finalizedInputsCount,
    hasAllInputsReady: finalizedInputsCount === psbt.inputs.length,
    totalInputSatoshis,
    totalOutputSatoshis,
    feeSatoshis,
    absurdFeeWarning,
    locktime: psbt.tx.locktime,
    hasNonAllSighash,
    sighashTypes: [...sighashSet],
    unverifiedLegacyInputsCount,
    hasOpReturn,
    outputs
  };
}

export { signatureHashBase, signatureHashTaproot };
