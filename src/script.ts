import { secp256k1, schnorr } from '@noble/curves/secp256k1.js';
import type { ScriptType } from './types.js';
import {
  bytesToHex,
  concatBytes,
  encodeVarInt,
  hexToBytes,
  taggedHash,
  writeUint16LE,
  writeUint32LE
} from './utils/bytes.js';

export const OP = {
  OP_0: 0x00,
  OP_FALSE: 0x00,
  OP_PUSHDATA1: 0x4c,
  OP_PUSHDATA2: 0x4d,
  OP_PUSHDATA4: 0x4e,
  OP_1NEGATE: 0x4f,
  OP_1: 0x51,
  OP_TRUE: 0x51,
  OP_16: 0x60,
  OP_RETURN: 0x6a,
  OP_2DROP: 0x6d,
  OP_DROP: 0x75,
  OP_DUP: 0x76,
  OP_EQUAL: 0x87,
  OP_EQUALVERIFY: 0x88,
  OP_HASH160: 0xa9,
  OP_CODESEPARATOR: 0xab,
  OP_CHECKSIG: 0xac,
  OP_CHECKSIGVERIFY: 0xad,
  OP_CHECKMULTISIG: 0xae,
  OP_CHECKLOCKTIMEVERIFY: 0xb1,
  OP_CHECKSEQUENCEVERIFY: 0xb2
} as const;

export interface ScriptToken {
  op: number;
  data?: Uint8Array;
}

const SECP256K1_ORDER = schnorr.Point.CURVE().n;

function bytesToBigIntBE(bytes: Uint8Array): bigint {
  let n = 0n;
  for (const b of bytes) {
    n = (n << 8n) | BigInt(b);
  }
  return n;
}

function bigIntToBytes32BE(value: bigint): Uint8Array {
  const hex = value.toString(16).padStart(64, '0');
  return hexToBytes(hex);
}

function mod(a: bigint, m: bigint): bigint {
  const r = a % m;
  return r >= 0n ? r : r + m;
}

export function encodeScriptNum(num: bigint | number): Uint8Array {
  let value = typeof num === 'bigint' ? num : BigInt(num);
  if (value === 0n) return new Uint8Array(0);

  const negative = value < 0n;
  let abs = negative ? -value : value;
  const result: number[] = [];

  while (abs > 0n) {
    result.push(Number(abs & 0xffn));
    abs >>= 8n;
  }

  const last = result[result.length - 1]!;
  if (last & 0x80) {
    result.push(negative ? 0x80 : 0x00);
  } else if (negative) {
    result[result.length - 1] = last | 0x80;
  }

  return new Uint8Array(result);
}

export function decodeScriptNum(bytes: Uint8Array, maxLen = 5): bigint {
  if (bytes.length === 0) return 0n;
  if (bytes.length > maxLen) {
    throw new Error(`ScriptNum overflow: ${bytes.length} > ${maxLen}`);
  }
  let result = 0n;
  for (let i = 0; i < bytes.length; i++) {
    result |= BigInt(bytes[i]!) << BigInt(8 * i);
  }
  const last = bytes[bytes.length - 1]!;
  if (last & 0x80) {
    const mask = ~(0x80n << BigInt(8 * (bytes.length - 1)));
    return -(result & mask);
  }
  return result;
}

export function pushScriptNum(num: bigint | number): Uint8Array {
  const value = typeof num === 'bigint' ? num : BigInt(num);
  if (value === 0n) return new Uint8Array([OP.OP_0]);
  if (value === -1n) return new Uint8Array([OP.OP_1NEGATE]);
  if (value >= 1n && value <= 16n) return new Uint8Array([OP.OP_1 + Number(value) - 1]);
  return pushData(encodeScriptNum(value));
}

export function pushData(data: Uint8Array): Uint8Array {
  const len = data.length;
  if (len <= 0x4b) {
    return concatBytes(new Uint8Array([len]), data);
  }
  if (len <= 0xff) {
    return concatBytes(new Uint8Array([OP.OP_PUSHDATA1, len]), data);
  }
  if (len <= 0xffff) {
    return concatBytes(new Uint8Array([OP.OP_PUSHDATA2]), writeUint16LE(len), data);
  }
  return concatBytes(new Uint8Array([OP.OP_PUSHDATA4]), writeUint32LE(len), data);
}

/**
 * Mirrors CScript PushAll in KristaTech-KRISTA/src/script/sign.cpp:132-145.
 */
export function pushStackItems(items: Uint8Array[]): Uint8Array {
  const parts: Uint8Array[] = [];
  for (const item of items) {
    if (item.length === 0) {
      parts.push(new Uint8Array([OP.OP_0]));
    } else if (item.length === 1 && item[0]! >= 1 && item[0]! <= 16) {
      parts.push(new Uint8Array([OP.OP_1 + item[0]! - 1]));
    } else {
      parts.push(pushData(item));
    }
  }
  return concatBytes(...parts);
}

export function parseScript(script: Uint8Array): ScriptToken[] {
  const tokens: ScriptToken[] = [];
  let i = 0;

  while (i < script.length) {
    const op = script[i++]!;
    if (op > 0 && op < OP.OP_PUSHDATA1) {
      if (i + op > script.length) throw new Error('Truncated script data push');
      tokens.push({ op, data: script.slice(i, i + op) });
      i += op;
    } else if (op === OP.OP_PUSHDATA1) {
      if (i + 1 > script.length) throw new Error('Truncated OP_PUSHDATA1 length');
      const len = script[i++]!;
      if (i + len > script.length) throw new Error('Truncated OP_PUSHDATA1 payload');
      tokens.push({ op, data: script.slice(i, i + len) });
      i += len;
    } else if (op === OP.OP_PUSHDATA2) {
      if (i + 2 > script.length) throw new Error('Truncated OP_PUSHDATA2 length');
      const len = new DataView(script.buffer, script.byteOffset + i, 2).getUint16(0, true);
      i += 2;
      if (i + len > script.length) throw new Error('Truncated OP_PUSHDATA2 payload');
      tokens.push({ op, data: script.slice(i, i + len) });
      i += len;
    } else if (op === OP.OP_PUSHDATA4) {
      if (i + 4 > script.length) throw new Error('Truncated OP_PUSHDATA4 length');
      const len = new DataView(script.buffer, script.byteOffset + i, 4).getUint32(0, true);
      i += 4;
      if (i + len > script.length) throw new Error('Truncated OP_PUSHDATA4 payload');
      tokens.push({ op, data: script.slice(i, i + len) });
      i += len;
    } else {
      tokens.push({ op });
    }
  }

  return tokens;
}

export function evalPushOnlyScript(scriptSig: Uint8Array): Uint8Array[] {
  const tokens = parseScript(scriptSig);
  const stack: Uint8Array[] = [];
  for (const tok of tokens) {
    if (tok.data !== undefined) {
      stack.push(tok.data);
    } else if (tok.op === OP.OP_0) {
      stack.push(new Uint8Array(0));
    } else if (tok.op === OP.OP_1NEGATE) {
      stack.push(new Uint8Array([0x81]));
    } else if (tok.op >= OP.OP_1 && tok.op <= OP.OP_16) {
      stack.push(new Uint8Array([tok.op - OP.OP_1 + 1]));
    } else {
      throw new Error(`Non-push opcode 0x${tok.op.toString(16)} in scriptSig`);
    }
  }
  return stack;
}

export function stripCodeSeparators(script: Uint8Array): Uint8Array {
  const tokens = parseScript(script);
  const parts: Uint8Array[] = [];
  for (const tok of tokens) {
    if (tok.op === OP.OP_CODESEPARATOR) continue;
    if (tok.data !== undefined) {
      parts.push(pushData(tok.data));
    } else {
      parts.push(new Uint8Array([tok.op]));
    }
  }
  return concatBytes(...parts);
}

export function buildP2pkhScript(pubkeyHash20: Uint8Array): Uint8Array {
  if (pubkeyHash20.length !== 20) {
    throw new Error('P2PKH hash must be 20 bytes');
  }
  return concatBytes(
    new Uint8Array([OP.OP_DUP, OP.OP_HASH160, 0x14]),
    pubkeyHash20,
    new Uint8Array([OP.OP_EQUALVERIFY, OP.OP_CHECKSIG])
  );
}

export function buildP2shScript(scriptHash20: Uint8Array): Uint8Array {
  if (scriptHash20.length !== 20) {
    throw new Error('P2SH hash must be 20 bytes');
  }
  return concatBytes(
    new Uint8Array([OP.OP_HASH160, 0x14]),
    scriptHash20,
    new Uint8Array([OP.OP_EQUAL])
  );
}

export function buildP2wpkhScript(pubkeyHash20: Uint8Array): Uint8Array {
  if (pubkeyHash20.length !== 20) {
    throw new Error('P2WPKH hash must be 20 bytes');
  }
  return concatBytes(new Uint8Array([OP.OP_0, 0x14]), pubkeyHash20);
}

export function buildP2wshScript(scriptHash32: Uint8Array): Uint8Array {
  if (scriptHash32.length !== 32) {
    throw new Error('P2WSH hash must be 32 bytes');
  }
  return concatBytes(new Uint8Array([OP.OP_0, 0x20]), scriptHash32);
}

export function buildTaprootScript(xOnlyPubkey32: Uint8Array): Uint8Array {
  if (xOnlyPubkey32.length !== 32) {
    throw new Error('Taproot x-only pubkey must be 32 bytes');
  }
  return concatBytes(new Uint8Array([OP.OP_1, 0x20]), xOnlyPubkey32);
}

export function buildOpReturnScript(data: Uint8Array, maxBytes = 80): Uint8Array {
  if (data.length > maxBytes) {
    throw new Error(`OP_RETURN payload ${data.length} bytes exceeds limit (${maxBytes})`);
  }
  const script = concatBytes(new Uint8Array([OP.OP_RETURN]), pushData(data));
  const maxScriptBytes = maxBytes + 3;
  if (script.length > maxScriptBytes) {
    throw new Error(`OP_RETURN script ${script.length} bytes exceeds relay limit (${maxScriptBytes})`);
  }
  return script;
}

/**
 * Builds canonical KRISTA TX_CLTV_TIMELOCK (Proof-of-Lock) script:
 * <lockHeight> OP_CHECKLOCKTIMEVERIFY OP_DROP OP_DUP OP_HASH160 <20B pubkeyHash> OP_EQUALVERIFY OP_CHECKSIG
 */
export function buildCltvTimelockScript(lockHeight: number, pubkeyHash20: Uint8Array): Uint8Array {
  if (!Number.isInteger(lockHeight) || lockHeight <= 0 || lockHeight >= 500_000_000) {
    throw new Error('PoL block-height lock must be in range 1..499999999');
  }
  if (pubkeyHash20.length !== 20) {
    throw new Error('CLTV recipient pubkeyHash must be 20 bytes');
  }
  return concatBytes(
    pushScriptNum(lockHeight),
    new Uint8Array([OP.OP_CHECKLOCKTIMEVERIFY, OP.OP_DROP]),
    buildP2pkhScript(pubkeyHash20)
  );
}

function readTokenLockHeight(tok: ScriptToken): number | null {
  if (tok.op === OP.OP_0) return 0;
  if (tok.op >= OP.OP_1 && tok.op <= OP.OP_16) return tok.op - OP.OP_1 + 1;
  if (tok.data !== undefined && tok.data.length <= 5) {
    const val = decodeScriptNum(tok.data, 5);
    if (val < 0n || val > BigInt(Number.MAX_SAFE_INTEGER)) return null;
    return Number(val);
  }
  return null;
}

export interface ClassifiedScript {
  type: ScriptType;
  hash?: Uint8Array;
  xOnlyPubkey?: Uint8Array;
  lockHeight?: number;
}

export function classifyScriptPubKey(script: Uint8Array): ClassifiedScript {
  // P2PKH: OP_DUP OP_HASH160 0x14 <20B> OP_EQUALVERIFY OP_CHECKSIG
  if (
    script.length === 25 &&
    script[0] === OP.OP_DUP &&
    script[1] === OP.OP_HASH160 &&
    script[2] === 0x14 &&
    script[23] === OP.OP_EQUALVERIFY &&
    script[24] === OP.OP_CHECKSIG
  ) {
    return { type: 'pubkeyhash', hash: script.slice(3, 23) };
  }

  // P2SH: OP_HASH160 0x14 <20B> OP_EQUAL
  if (
    script.length === 23 &&
    script[0] === OP.OP_HASH160 &&
    script[1] === 0x14 &&
    script[22] === OP.OP_EQUAL
  ) {
    return { type: 'scripthash', hash: script.slice(2, 22) };
  }

  // Witness v0 P2WPKH: OP_0 0x14 <20B>
  if (script.length === 22 && script[0] === OP.OP_0 && script[1] === 0x14) {
    return { type: 'witness_v0_keyhash', hash: script.slice(2, 22) };
  }

  // Witness v0 P2WSH: OP_0 0x20 <32B>
  if (script.length === 34 && script[0] === OP.OP_0 && script[1] === 0x20) {
    return { type: 'witness_v0_scripthash', hash: script.slice(2, 34) };
  }

  // Witness v1 Taproot: OP_1 0x20 <32B>
  if (script.length === 34 && script[0] === OP.OP_1 && script[1] === 0x20) {
    return { type: 'witness_v1_taproot', xOnlyPubkey: script.slice(2, 34) };
  }

  // OP_RETURN nulldata
  if (script.length >= 1 && script[0] === OP.OP_RETURN) {
    return { type: 'nulldata' };
  }

  try {
    const tokens = parseScript(script);

    // TX_CLTV_TIMELOCK: <lock> OP_CLTV OP_DROP OP_DUP OP_HASH160 <20B> OP_EQUALVERIFY OP_CHECKSIG
    if (
      tokens.length === 8 &&
      tokens[1]!.op === OP.OP_CHECKLOCKTIMEVERIFY &&
      tokens[2]!.op === OP.OP_DROP &&
      tokens[3]!.op === OP.OP_DUP &&
      tokens[4]!.op === OP.OP_HASH160 &&
      tokens[5]!.data?.length === 20 &&
      tokens[6]!.op === OP.OP_EQUALVERIFY &&
      tokens[7]!.op === OP.OP_CHECKSIG
    ) {
      const lockHeight = readTokenLockHeight(tokens[0]!);
      if (lockHeight !== null) {
        return { type: 'cltv_timelock', hash: tokens[5]!.data, lockHeight };
      }
    }

    const hasV4BlsPrefix =
      tokens.length >= 3 &&
      tokens[0]!.data?.length === 48 &&
      tokens[1]!.data?.length === 96 &&
      tokens[2]!.op === OP.OP_2DROP;
    const minerTokens = hasV4BlsPrefix ? tokens.slice(3) : tokens;

    // TX_ADAM_COINLOCK: [<48B blsPubKey> <96B blsPoP> OP_2DROP] <33B pubkey> OP_DROP <lock> OP_CLTV OP_DROP OP_DUP OP_HASH160 <20B> OP_EQUALVERIFY OP_CHECKSIG
    if (
      minerTokens.length === 10 &&
      minerTokens[0]!.data?.length === 33 &&
      minerTokens[1]!.op === OP.OP_DROP &&
      minerTokens[3]!.op === OP.OP_CHECKLOCKTIMEVERIFY &&
      minerTokens[4]!.op === OP.OP_DROP &&
      minerTokens[5]!.op === OP.OP_DUP &&
      minerTokens[6]!.op === OP.OP_HASH160 &&
      minerTokens[7]!.data?.length === 20 &&
      minerTokens[8]!.op === OP.OP_EQUALVERIFY &&
      minerTokens[9]!.op === OP.OP_CHECKSIG
    ) {
      const lockHeight = readTokenLockHeight(minerTokens[2]!);
      if (lockHeight !== null) {
        return { type: 'adam_coinlock', hash: minerTokens[7]!.data, lockHeight };
      }
    }

    // TX_ADAM_POWLOCK: [<48B blsPubKey> <96B blsPoP> OP_2DROP] <nonce> <32B challenge> <33B pubkey> OP_DROP OP_DROP OP_DROP <lock> OP_CLTV OP_DROP OP_DUP OP_HASH160 <20B> OP_EQUALVERIFY OP_CHECKSIG
    if (
      minerTokens.length === 14 &&
      minerTokens[0]!.data !== undefined &&
      minerTokens[1]!.data?.length === 32 &&
      minerTokens[2]!.data?.length === 33 &&
      minerTokens[3]!.op === OP.OP_DROP &&
      minerTokens[4]!.op === OP.OP_DROP &&
      minerTokens[5]!.op === OP.OP_DROP &&
      minerTokens[7]!.op === OP.OP_CHECKLOCKTIMEVERIFY &&
      minerTokens[8]!.op === OP.OP_DROP &&
      minerTokens[9]!.op === OP.OP_DUP &&
      minerTokens[10]!.op === OP.OP_HASH160 &&
      minerTokens[11]!.data?.length === 20 &&
      minerTokens[12]!.op === OP.OP_EQUALVERIFY &&
      minerTokens[13]!.op === OP.OP_CHECKSIG
    ) {
      const lockHeight = readTokenLockHeight(minerTokens[6]!);
      if (lockHeight !== null) {
        return { type: 'adam_powlock', hash: minerTokens[11]!.data, lockHeight };
      }
    }
  } catch {
    // Malformed script falls through to nonstandard
  }

  return { type: 'nonstandard' };
}

export function computeTapLeafHash(leafScript: Uint8Array, leafVersion = 0xc0): Uint8Array {
  return taggedHash(
    'TapLeaf',
    new Uint8Array([leafVersion & 0xfe]),
    encodeVarInt(leafScript.length),
    leafScript
  );
}

export function computeTapBranchHash(left: Uint8Array, right: Uint8Array): Uint8Array {
  const cmp = bytesToHex(left) < bytesToHex(right);
  return taggedHash('TapBranch', cmp ? left : right, cmp ? right : left);
}

export function computeTapTweak(
  xOnlyInternalPubkey32: Uint8Array,
  merkleRoot32?: Uint8Array
): Uint8Array {
  if (xOnlyInternalPubkey32.length !== 32) {
    throw new Error('Internal x-only public key must be 32 bytes');
  }
  if (merkleRoot32 !== undefined && merkleRoot32.length !== 32) {
    throw new Error('Taproot merkle root must be 32 bytes');
  }
  return merkleRoot32
    ? taggedHash('TapTweak', xOnlyInternalPubkey32, merkleRoot32)
    : taggedHash('TapTweak', xOnlyInternalPubkey32);
}

export function tapTweakPubkey(
  xOnlyInternalPubkey32: Uint8Array,
  merkleRoot32?: Uint8Array
): { outputKey: Uint8Array; parity: 0 | 1 } {
  const internalX = bytesToBigIntBE(xOnlyInternalPubkey32);
  const P = schnorr.utils.lift_x(internalX);
  const tweakScalar = mod(bytesToBigIntBE(computeTapTweak(xOnlyInternalPubkey32, merkleRoot32)), SECP256K1_ORDER);
  if (tweakScalar === 0n) {
    throw new Error('Invalid zero Taproot tweak');
  }
  const Q = P.add(schnorr.Point.BASE.multiply(tweakScalar));
  const parity: 0 | 1 = (Q.y & 1n) === 1n ? 1 : 0;
  return {
    outputKey: bigIntToBytes32BE(Q.x),
    parity
  };
}

export function tapTweakPrivkey(
  privateKey32: Uint8Array,
  merkleRoot32?: Uint8Array
): { tweakedPrivateKey: Uint8Array; internalPubkey: Uint8Array; outputPubkey: Uint8Array; parity: 0 | 1 } {
  if (privateKey32.length !== 32) {
    throw new Error('Private key must be 32 bytes');
  }
  const compressed = secp256k1.getPublicKey(privateKey32, true);
  const P = schnorr.Point.fromBytes(compressed);
  let d = mod(bytesToBigIntBE(privateKey32), SECP256K1_ORDER);
  if ((P.y & 1n) === 1n) {
    d = SECP256K1_ORDER - d;
  }
  const internalPubkey = bigIntToBytes32BE(P.x);
  const tweak = mod(bytesToBigIntBE(computeTapTweak(internalPubkey, merkleRoot32)), SECP256K1_ORDER);
  const qScalar = mod(d + tweak, SECP256K1_ORDER);
  if (qScalar === 0n) {
    throw new Error('Tweaked private key is zero');
  }
  const tweakedPrivateKey = bigIntToBytes32BE(qScalar);
  const Q = schnorr.Point.BASE.multiply(qScalar);
  const parity: 0 | 1 = (Q.y & 1n) === 1n ? 1 : 0;
  return {
    tweakedPrivateKey,
    internalPubkey,
    outputPubkey: bigIntToBytes32BE(Q.x),
    parity
  };
}

export function buildTaprootControlBlock(
  internalXOnlyPubkey32: Uint8Array,
  outputParity: 0 | 1,
  merklePath: Uint8Array[] = [],
  leafVersion = 0xc0
): Uint8Array {
  const header = new Uint8Array([(leafVersion & 0xfe) | (outputParity & 1)]);
  return concatBytes(header, internalXOnlyPubkey32, ...merklePath);
}
