import { secp256k1, schnorr } from '@noble/curves/secp256k1.js';
import { addressToScriptPubKey, pubkeyHashToAddress } from './address.js';
import { getNetwork } from './networks.js';
import {
  buildCltvTimelockScript,
  buildOpReturnScript,
  classifyScriptPubKey,
  pushData,
  pushStackItems,
  stripCodeSeparators,
  tapTweakPrivkey
} from './script.js';
import type {
  NetworkId,
  NetworkParams,
  SignedTransaction,
  Transaction,
  TxInput,
  TxOutput,
  Utxo
} from './types.js';
import {
  ByteReader,
  bytesToHex,
  concatBytes,
  encodeVarInt,
  hash160,
  hexToBytes,
  reverseBytes,
  sha256,
  sha256d,
  taggedHash,
  writeInt32LE,
  writeUint32LE,
  writeUint64LE
} from './utils/bytes.js';

export const SIGHASH_DEFAULT = 0x00;
export const SIGHASH_ALL = 0x01;
export const SIGHASH_NONE = 0x02;
export const SIGHASH_SINGLE = 0x03;
export const SIGHASH_ANYONECANPAY = 0x80;

export const SEQUENCE_FINAL = 0xffff_ffff;
export const SEQUENCE_CLTV_ENABLED = 0xffff_fffe;

function cloneTransaction(tx: Transaction): Transaction {
  return {
    version: tx.version,
    inputs: tx.inputs.map((inp) => ({
      txid: inp.txid,
      vout: inp.vout,
      scriptSig: new Uint8Array(inp.scriptSig),
      sequence: inp.sequence
    })),
    outputs: tx.outputs.map((out) => ({
      satoshis: out.satoshis,
      scriptPubKey: new Uint8Array(out.scriptPubKey)
    })),
    locktime: tx.locktime
  };
}

export function serializeTransaction(tx: Transaction): Uint8Array {
  const parts: Uint8Array[] = [
    writeInt32LE(tx.version),
    encodeVarInt(tx.inputs.length)
  ];

  for (const inp of tx.inputs) {
    const txidBytes = hexToBytes(inp.txid);
    if (txidBytes.length !== 32) {
      throw new Error(`Invalid input txid length: ${inp.txid}`);
    }
    parts.push(
      reverseBytes(txidBytes),
      writeUint32LE(inp.vout),
      encodeVarInt(inp.scriptSig.length),
      inp.scriptSig,
      writeUint32LE(inp.sequence)
    );
  }

  parts.push(encodeVarInt(tx.outputs.length));
  for (const out of tx.outputs) {
    parts.push(
      writeUint64LE(out.satoshis),
      encodeVarInt(out.scriptPubKey.length),
      out.scriptPubKey
    );
  }

  parts.push(writeUint32LE(tx.locktime));
  return concatBytes(...parts);
}

export function deserializeTransaction(raw: Uint8Array | string): Transaction {
  const bytes = typeof raw === 'string' ? hexToBytes(raw) : raw;
  const reader = new ByteReader(bytes);

  const version = reader.readInt32LE();
  const inCount = reader.readVarInt();
  const inputs: TxInput[] = [];
  for (let i = 0; i < inCount; i++) {
    const prevHashLE = reader.readBytes(32);
    const vout = reader.readUInt32LE();
    const scriptSig = reader.readVarBytes();
    const sequence = reader.readUInt32LE();
    inputs.push({
      txid: bytesToHex(reverseBytes(prevHashLE)),
      vout,
      scriptSig,
      sequence
    });
  }

  const outCount = reader.readVarInt();
  const outputs: TxOutput[] = [];
  for (let i = 0; i < outCount; i++) {
    const satoshis = reader.readUInt64LE();
    const scriptPubKey = reader.readVarBytes();
    outputs.push({ satoshis, scriptPubKey });
  }

  const locktime = reader.readUInt32LE();
  if (reader.remaining !== 0) {
    throw new Error(`Trailing ${reader.remaining} bytes in raw transaction`);
  }

  return { version, inputs, outputs, locktime };
}

export function getTxid(txOrRaw: Transaction | Uint8Array): string {
  const raw = txOrRaw instanceof Uint8Array ? txOrRaw : serializeTransaction(txOrRaw);
  return bytesToHex(reverseBytes(sha256d(raw)));
}

/**
 * Legacy / Base script signature hash (SIGVERSION_BASE) for P2PKH, P2SH, and CLTV.
 */
export function signatureHashBase(
  tx: Transaction,
  inputIndex: number,
  scriptCode: Uint8Array,
  sighashType = SIGHASH_ALL
): Uint8Array {
  if (inputIndex < 0 || inputIndex >= tx.inputs.length) {
    throw new Error(`Input index ${inputIndex} out of bounds`);
  }
  const baseType = sighashType & 0x1f;
  if (baseType === SIGHASH_SINGLE && inputIndex >= tx.outputs.length) {
    // Classic Bitcoin SIGHASH_SINGLE bug value: 0x0100...00 (little-endian uint256 = 1)
    const one = new Uint8Array(32);
    one[0] = 1;
    return one;
  }

  const txCopy = cloneTransaction(tx);
  const cleanedScript = stripCodeSeparators(scriptCode);

  for (let i = 0; i < txCopy.inputs.length; i++) {
    txCopy.inputs[i]!.scriptSig = i === inputIndex ? cleanedScript : new Uint8Array(0);
  }

  if (baseType === SIGHASH_NONE) {
    txCopy.outputs = [];
    for (let i = 0; i < txCopy.inputs.length; i++) {
      if (i !== inputIndex) txCopy.inputs[i]!.sequence = 0;
    }
  } else if (baseType === SIGHASH_SINGLE) {
    txCopy.outputs = txCopy.outputs.slice(0, inputIndex + 1);
    for (let i = 0; i < inputIndex; i++) {
      txCopy.outputs[i] = {
        satoshis: 0xffff_ffff_ffff_ffffn,
        scriptPubKey: new Uint8Array(0)
      };
    }
    for (let i = 0; i < txCopy.inputs.length; i++) {
      if (i !== inputIndex) txCopy.inputs[i]!.sequence = 0;
    }
  }

  if ((sighashType & SIGHASH_ANYONECANPAY) !== 0) {
    txCopy.inputs = [txCopy.inputs[inputIndex]!];
  }

  const serialized = concatBytes(serializeTransaction(txCopy), writeInt32LE(sighashType));
  return sha256d(serialized);
}

/**
 * Taproot signature hash matching KristaTech-KRISTA/src/script/interpreter.cpp (`SignatureHashTaproot`).
 * Note: epoch = 0, and SIGHASH_DEFAULT (0) maps to SIGHASH_ALL (1) inside the sighash preimage.
 */
export function signatureHashTaproot(
  tx: Transaction,
  inputIndex: number,
  spentOutputs: ReadonlyArray<Pick<TxOutput, 'satoshis' | 'scriptPubKey'>>,
  sighashType = SIGHASH_DEFAULT,
  sigVersion: 'taproot' | 'tapscript' = 'taproot',
  tapleafHash?: Uint8Array,
  codeSepPos = 0xffff_ffff
): Uint8Array {
  if (inputIndex < 0 || inputIndex >= tx.inputs.length) {
    throw new Error(`Input index ${inputIndex} out of bounds`);
  }
  if (spentOutputs.length !== tx.inputs.length) {
    throw new Error('Taproot sighash requires spentOutputs for every input');
  }

  const effectiveHashType = sighashType === 0 ? SIGHASH_ALL : sighashType & 0xff;
  const anyoneCanPay = (effectiveHashType & SIGHASH_ANYONECANPAY) !== 0;
  const mode = effectiveHashType & 0x1f;

  const chunks: Uint8Array[] = [
    new Uint8Array([0x00]), // epoch
    new Uint8Array([effectiveHashType]),
    writeInt32LE(tx.version),
    writeUint32LE(tx.locktime)
  ];

  if (!anyoneCanPay) {
    const prevoutParts: Uint8Array[] = [];
    const seqParts: Uint8Array[] = [];
    for (const inp of tx.inputs) {
      prevoutParts.push(reverseBytes(hexToBytes(inp.txid)), writeUint32LE(inp.vout));
      seqParts.push(writeUint32LE(inp.sequence));
    }
    const amtParts: Uint8Array[] = [];
    const spkParts: Uint8Array[] = [];
    for (const prev of spentOutputs) {
      amtParts.push(writeUint64LE(prev.satoshis));
      spkParts.push(encodeVarInt(prev.scriptPubKey.length), prev.scriptPubKey);
    }
    chunks.push(
      sha256(concatBytes(...prevoutParts)),
      sha256(concatBytes(...amtParts)),
      sha256(concatBytes(...spkParts)),
      sha256(concatBytes(...seqParts))
    );
  }

  if (mode !== SIGHASH_NONE && mode !== SIGHASH_SINGLE) {
    const outParts: Uint8Array[] = [];
    for (const out of tx.outputs) {
      outParts.push(
        writeUint64LE(out.satoshis),
        encodeVarInt(out.scriptPubKey.length),
        out.scriptPubKey
      );
    }
    chunks.push(sha256(concatBytes(...outParts)));
  }

  const spendType = sigVersion === 'tapscript' ? 2 : 0;
  chunks.push(new Uint8Array([spendType]), writeUint32LE(inputIndex));

  if (anyoneCanPay) {
    const inp = tx.inputs[inputIndex]!;
    const prev = spentOutputs[inputIndex]!;
    chunks.push(
      reverseBytes(hexToBytes(inp.txid)),
      writeUint32LE(inp.vout),
      writeUint64LE(prev.satoshis),
      encodeVarInt(prev.scriptPubKey.length),
      prev.scriptPubKey,
      writeUint32LE(inp.sequence)
    );
  }

  if (mode === SIGHASH_SINGLE) {
    if (inputIndex >= tx.outputs.length) {
      throw new Error('SIGHASH_SINGLE output index out of bounds');
    }
    const out = tx.outputs[inputIndex]!;
    chunks.push(
      sha256(
        concatBytes(
          writeUint64LE(out.satoshis),
          encodeVarInt(out.scriptPubKey.length),
          out.scriptPubKey
        )
      )
    );
  }

  if (sigVersion === 'tapscript') {
    if (!tapleafHash || tapleafHash.length !== 32) {
      throw new Error('Tapscript sighash requires 32-byte tapleafHash');
    }
    chunks.push(tapleafHash, new Uint8Array([0x00]), writeUint32LE(codeSepPos));
  }

  return taggedHash('TapSighash', ...chunks);
}

export function signInputEcdsaBase(
  tx: Transaction,
  inputIndex: number,
  scriptCode: Uint8Array,
  privateKey32: Uint8Array,
  sighashType = SIGHASH_ALL
): { signatureWithHashType: Uint8Array; publicKey: Uint8Array; scriptSig: Uint8Array } {
  const sighash = signatureHashBase(tx, inputIndex, scriptCode, sighashType);
  const derSig = secp256k1.sign(sighash, privateKey32, {
    prehash: false,
    lowS: true,
    format: 'der'
  });
  const sigWithType = concatBytes(derSig, new Uint8Array([sighashType & 0xff]));
  const pubkey = secp256k1.getPublicKey(privateKey32, true);
  const scriptSig = pushStackItems([sigWithType, pubkey]);
  return {
    signatureWithHashType: sigWithType,
    publicKey: pubkey,
    scriptSig
  };
}

/**
 * Signs a Witness v1 Taproot key-path input for KristaTech.
 * Supply either the internal private key (`isTweaked: false`, default) or an already-tweaked key (`isTweaked: true`).
 */
export function signInputTaprootKeyPath(
  tx: Transaction,
  inputIndex: number,
  spentOutputs: ReadonlyArray<Pick<TxOutput, 'satoshis' | 'scriptPubKey'>>,
  privateKey32: Uint8Array,
  options: { sighashType?: number; merkleRoot?: Uint8Array; isTweaked?: boolean; auxRand?: Uint8Array } = {}
): { schnorrSig: Uint8Array; scriptSig: Uint8Array } {
  const sighashType = options.sighashType ?? SIGHASH_DEFAULT;
  const signingKey = options.isTweaked
    ? privateKey32
    : tapTweakPrivkey(privateKey32, options.merkleRoot).tweakedPrivateKey;

  const sighash = signatureHashTaproot(tx, inputIndex, spentOutputs, sighashType, 'taproot');
  const sig64 = schnorr.sign(sighash, signingKey, options.auxRand);
  const fullSig =
    sighashType === SIGHASH_DEFAULT
      ? sig64
      : concatBytes(sig64, new Uint8Array([sighashType & 0xff]));

  return {
    schnorrSig: fullSig,
    scriptSig: pushData(fullSig)
  };
}

export function buildTaprootScriptPathSig(
  witnessItems: Uint8Array[],
  leafScript: Uint8Array,
  controlBlock: Uint8Array
): Uint8Array {
  return pushStackItems([...witnessItems, leafScript, controlBlock]);
}

export interface UtxoAvailability {
  spendable: Utxo[];
  locked: Utxo[];
  immature: Utxo[];
}

export function isUtxoSpendable(
  utxo: Utxo,
  currentHeight: number,
  network: NetworkId | NetworkParams = 'mainnet'
): { spendable: boolean; reason?: 'locked' | 'immature' } {
  const net = getNetwork(network);
  if (
    (utxo.isCoinbase || utxo.isCoinstake) &&
    utxo.confirmations < net.coinbaseMaturity
  ) {
    return { spendable: false, reason: 'immature' };
  }

  const classified = classifyScriptPubKey(utxo.scriptPubKey);
  const isLockedScript =
    classified.type === 'adam_coinlock' ||
    classified.type === 'adam_powlock' ||
    classified.type === 'cltv_timelock';
  const isTaggedLocked =
    utxo.scriptType === 'adam_coinlock' ||
    utxo.scriptType === 'adam_powlock' ||
    utxo.scriptType === 'cltv_timelock';
  const effectiveLockHeight = classified.lockHeight ?? utxo.lockHeight ?? null;

  if (isLockedScript || isTaggedLocked) {
    if (effectiveLockHeight === null || currentHeight < effectiveLockHeight) {
      return { spendable: false, reason: 'locked' };
    }
  }

  return { spendable: true };
}

export function partitionUtxos(
  utxos: ReadonlyArray<Utxo>,
  currentHeight: number,
  network: NetworkId | NetworkParams = 'mainnet'
): UtxoAvailability {
  const spendable: Utxo[] = [];
  const locked: Utxo[] = [];
  const immature: Utxo[] = [];

  for (const utxo of utxos) {
    if (utxo.satoshis <= 0n) continue;
    const status = isUtxoSpendable(utxo, currentHeight, network);
    if (status.spendable) spendable.push(utxo);
    else if (status.reason === 'locked') locked.push(utxo);
    else immature.push(utxo);
  }

  return { spendable, locked, immature };
}

export function estimateMinRelayFee(
  txBytes: number,
  hasOpReturn: boolean,
  network: NetworkId | NetworkParams = 'mainnet',
  feeRatePerKb?: bigint
): bigint {
  const net = getNetwork(network);
  const rate = feeRatePerKb !== undefined && feeRatePerKb > net.minRelayFeePerKb
    ? feeRatePerKb
    : net.minRelayFeePerKb;

  let fee = (rate * BigInt(txBytes) + 999n) / 1000n;
  if (fee === 0n && rate > 0n) {
    fee = rate;
  }
  if (hasOpReturn) {
    // Matches GetMinRelayFee in KristaTech-KRISTA/src/main.cpp:553 (standard relay fee, multiplier = 1n)
    fee *= net.opReturnFeeMultiplier;
  }
  return fee;
}

export function selectUtxosLargestFirst<T extends Utxo>(
  candidates: ReadonlyArray<T>,
  targetSatoshis: bigint
): T[] {
  const sorted = [...candidates].sort((a, b) => {
    if (a.satoshis === b.satoshis) return 0;
    return a.satoshis > b.satoshis ? -1 : 1;
  });

  const selected: T[] = [];
  let accumulated = 0n;
  for (const utxo of sorted) {
    selected.push(utxo);
    accumulated += utxo.satoshis;
    if (accumulated >= targetSatoshis) {
      return selected;
    }
  }
  return selected;
}

export interface SignableUtxo extends Utxo {
  privateKey: Uint8Array;
  taprootInternalKey?: Uint8Array;
  taprootMerkleRoot?: Uint8Array;
  isTweakedKey?: boolean;
}

export interface TransactionDestination {
  address?: string;
  scriptPubKey?: Uint8Array;
  satoshis: bigint;
  lockHeight?: number;
}

export interface BuildTxParams {
  network?: NetworkId | NetworkParams;
  utxos: ReadonlyArray<SignableUtxo>;
  destinations: ReadonlyArray<TransactionDestination>;
  changeAddress: string;
  currentHeight: number;
  opReturnData?: Uint8Array;
  feeRatePerKb?: bigint;
  subtractFeeFromOutputIndex?: number;
  ignoreLockCheck?: boolean;
}

function buildDestinationOutput(
  dest: TransactionDestination,
  net: NetworkParams
): TxOutput {
  if (dest.satoshis <= 0n) {
    throw new Error('Destination output amount must be positive');
  }
  if (dest.scriptPubKey) {
    const classified = classifyScriptPubKey(dest.scriptPubKey);
    if (classified.type !== 'nulldata' && dest.satoshis < net.dustThreshold) {
      throw new Error(`Output amount ${dest.satoshis} satoshis is below dust threshold (${net.dustThreshold})`);
    }
    return { satoshis: dest.satoshis, scriptPubKey: dest.scriptPubKey };
  }
  if (!dest.address) {
    throw new Error('Destination requires either address or scriptPubKey');
  }

  if (dest.lockHeight !== undefined) {
    const p2pkhScript = addressToScriptPubKey(dest.address, net);
    const classified = classifyScriptPubKey(p2pkhScript);
    if (classified.type !== 'pubkeyhash' || !classified.hash) {
      throw new Error('PoL timelock output requires a standard P2PKH (KT.../kt...) recipient address');
    }
    return {
      satoshis: dest.satoshis,
      scriptPubKey: buildCltvTimelockScript(dest.lockHeight, classified.hash)
    };
  }

  const scriptPubKey = addressToScriptPubKey(dest.address, net);
  if (dest.satoshis < net.dustThreshold) {
    throw new Error(`Output amount ${dest.satoshis} satoshis is below dust threshold (${net.dustThreshold})`);
  }
  return { satoshis: dest.satoshis, scriptPubKey };
}

function signTransactionInPlace(
  tx: Transaction,
  selected: ReadonlyArray<SignableUtxo>
): void {
  const spentOutputs = selected.map((u) => ({
    satoshis: u.satoshis,
    scriptPubKey: u.scriptPubKey
  }));

  for (let i = 0; i < selected.length; i++) {
    const utxo = selected[i]!;
    const classified = classifyScriptPubKey(utxo.scriptPubKey);
    const effectiveType = classified.type !== 'nonstandard' ? classified.type : utxo.scriptType;

    if (effectiveType === 'witness_v1_taproot') {
      const signed = signInputTaprootKeyPath(tx, i, spentOutputs, utxo.privateKey, {
        sighashType: SIGHASH_DEFAULT,
        merkleRoot: utxo.taprootMerkleRoot,
        isTweaked: utxo.isTweakedKey ?? false
      });
      tx.inputs[i]!.scriptSig = signed.scriptSig;
    } else if (
      effectiveType === 'pubkeyhash' ||
      effectiveType === 'cltv_timelock' ||
      effectiveType === 'adam_coinlock' ||
      effectiveType === 'adam_powlock'
    ) {
      const signed = signInputEcdsaBase(tx, i, utxo.scriptPubKey, utxo.privateKey, SIGHASH_ALL);
      tx.inputs[i]!.scriptSig = signed.scriptSig;
    } else {
      throw new Error(`Unsupported UTXO script type for automatic signing: ${effectiveType}`);
    }
  }
}

export function buildAndSignTransaction(params: BuildTxParams): SignedTransaction {
  const net = getNetwork(params.network ?? 'mainnet');
  if (params.destinations.length === 0 && !params.opReturnData) {
    throw new Error('Transaction requires at least one destination or OP_RETURN output');
  }

  const baseOutputs: TxOutput[] = params.destinations.map((d) => buildDestinationOutput(d, net));
  const hasOpReturn = params.opReturnData !== undefined;
  if (params.opReturnData !== undefined) {
    baseOutputs.push({
      satoshis: 0n,
      scriptPubKey: buildOpReturnScript(params.opReturnData, net.maxOpReturnBytes)
    });
  }

  const candidatePool = params.ignoreLockCheck
    ? params.utxos.filter((u) => u.satoshis > 0n)
    : (partitionUtxos(params.utxos, params.currentHeight, net).spendable as SignableUtxo[]);

  if (candidatePool.length === 0) {
    throw new Error('No spendable UTXOs available (remaining UTXOs may be locked or immature)');
  }

  const changeScript = addressToScriptPubKey(params.changeAddress, net);
  const totalDestSatoshis = baseOutputs.reduce((sum, out) => sum + out.satoshis, 0n);

  // Conservative initial fee estimate so coin selection iterates cleanly to exact byte length
  let feeGuess = estimateMinRelayFee(250 + baseOutputs.length * 40, hasOpReturn, net, params.feeRatePerKb);
  let selected: SignableUtxo[] = [];
  let finalTx: Transaction | null = null;
  let finalFee = 0n;
  let finalChange = 0n;
  let finalInSum = 0n;
  let finalOutSum = 0n;

  for (let attempt = 0; attempt < 8; attempt++) {
    const targetInput =
      params.subtractFeeFromOutputIndex !== undefined ? totalDestSatoshis : totalDestSatoshis + feeGuess;

    selected = selectUtxosLargestFirst(candidatePool, targetInput);
    finalInSum = selected.reduce((sum, u) => sum + u.satoshis, 0n);
    if (finalInSum < targetInput) {
      throw new Error(
        `Insufficient spendable balance: need ${targetInput} satoshis, have ${finalInSum} satoshis`
      );
    }

    const outputs: TxOutput[] = baseOutputs.map((o) => ({
      satoshis: o.satoshis,
      scriptPubKey: new Uint8Array(o.scriptPubKey)
    }));

    if (params.subtractFeeFromOutputIndex !== undefined) {
      const idx = params.subtractFeeFromOutputIndex;
      const targetOut = outputs[idx];
      if (!targetOut) {
        throw new Error(`Invalid subtractFeeFromOutputIndex: ${idx}`);
      }
      if (targetOut.satoshis - feeGuess < net.dustThreshold) {
        throw new Error('Output amount after subtracting fee is below dust threshold');
      }
      targetOut.satoshis -= feeGuess;
    }

    const destAfterSub = outputs.reduce((sum, o) => sum + o.satoshis, 0n);
    const potentialChange = finalInSum - destAfterSub - feeGuess;
    let includeChange = potentialChange >= net.dustThreshold;
    if (includeChange) {
      outputs.push({ satoshis: potentialChange, scriptPubKey: changeScript });
    }

    let maxLockTime = 0;
    for (const u of selected) {
      const classified = classifyScriptPubKey(u.scriptPubKey);
      const lockH = classified.lockHeight ?? u.lockHeight ?? null;
      if (
        lockH !== null &&
        (classified.type === 'cltv_timelock' ||
          classified.type === 'adam_coinlock' ||
          classified.type === 'adam_powlock')
      ) {
        if (lockH > maxLockTime) maxLockTime = lockH;
      }
    }

    const tx: Transaction = {
      version: 1,
      inputs: selected.map((u) => ({
        txid: u.txid,
        vout: u.vout,
        scriptSig: new Uint8Array(0),
        sequence: maxLockTime > 0 ? SEQUENCE_CLTV_ENABLED : SEQUENCE_FINAL
      })),
      outputs,
      locktime: maxLockTime
    };

    signTransactionInPlace(tx, selected);
    const raw = serializeTransaction(tx);
    const exactFee = estimateMinRelayFee(raw.length, hasOpReturn, net, params.feeRatePerKb);

    // Check absurd-fee guard from src/main.cpp:942 (10,000 * minRelayFee)
    const maxSafeFee = ((net.minRelayFeePerKb * BigInt(raw.length)) / 1000n || net.minRelayFeePerKb) * 10000n;
    if (exactFee > maxSafeFee) {
      throw new Error(`Computed fee ${exactFee} exceeds node absurd-fee limit (${maxSafeFee})`);
    }

    if (exactFee > feeGuess) {
      feeGuess = exactFee;
      continue;
    }

    // Converge downward when initial OP_RETURN fee estimate exceeds exact serialized fee
    if (feeGuess > exactFee && feeGuess - exactFee > 500n && attempt < 6) {
      feeGuess = exactFee;
      continue;
    }

    // Recompute change cleanly if exactFee < feeGuess or dust folded into fee
    const remaining = finalInSum - destAfterSub - exactFee;
    if (remaining >= net.dustThreshold && !includeChange) {
      feeGuess = exactFee;
      continue;
    }

    finalChange = includeChange ? potentialChange : 0n;
    finalOutSum = tx.outputs.reduce((sum, o) => sum + o.satoshis, 0n);
    finalFee = finalInSum - finalOutSum;
    if (finalFee < exactFee) {
      feeGuess = exactFee;
      continue;
    }
    if (finalFee > maxSafeFee) {
      throw new Error(`Final transaction fee ${finalFee} exceeds node absurd-fee limit (${maxSafeFee})`);
    }

    finalTx = tx;
    break;
  }

  if (!finalTx) {
    throw new Error('Failed to converge transaction fee & change calculation');
  }

  const raw = serializeTransaction(finalTx);
  return {
    tx: finalTx,
    raw,
    hex: bytesToHex(raw),
    txid: getTxid(raw),
    size: raw.length,
    feeSatoshis: finalFee,
    inputSumSatoshis: finalInSum,
    outputSumSatoshis: finalOutSum,
    changeSatoshis: finalChange,
    changeAddress: finalChange > 0n ? params.changeAddress : undefined,
    hasOpReturn
  };
}

/**
 * Convenience helper to compute recipient address summary for an arbitrary scriptPubKey if needed.
 */
export function inferOutputAddress(
  scriptPubKey: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string | null {
  const c = classifyScriptPubKey(scriptPubKey);
  if (
    c.hash &&
    (c.type === 'pubkeyhash' ||
      c.type === 'cltv_timelock' ||
      c.type === 'adam_coinlock' ||
      c.type === 'adam_powlock')
  ) {
    return pubkeyHashToAddress(c.hash, network);
  }
  return null;
}

export function derivePubkeyHash(privateKey32: Uint8Array): Uint8Array {
  return hash160(secp256k1.getPublicKey(privateKey32, true));
}
