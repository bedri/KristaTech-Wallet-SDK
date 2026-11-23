import { sha256 as nobleSha256 } from '@noble/hashes/sha2.js';
import { ripemd160 as nobleRipemd160 } from '@noble/hashes/legacy.js';
import { bytesToHex as nobleBytesToHex, hexToBytes as nobleHexToBytes } from '@noble/hashes/utils.js';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export const SATOSHIS_PER_KRISTA = 100_000_000n;
export const MAX_MONEY_KRISTA = 210_000_000n;
export const MAX_MONEY_SATOSHIS = MAX_MONEY_KRISTA * SATOSHIS_PER_KRISTA;

export function utf8ToBytes(str: string): Uint8Array {
  return textEncoder.encode(str);
}

export function bytesToUtf8(bytes: Uint8Array): string {
  return textDecoder.decode(bytes);
}

export function bytesToHex(bytes: Uint8Array): string {
  return nobleBytesToHex(bytes);
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.startsWith('0x') || hex.startsWith('0X') ? hex.slice(2) : hex;
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) {
    throw new Error('Invalid hex string');
  }
  return nobleHexToBytes(clean.toLowerCase());
}

export function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  let totalLen = 0;
  for (const arr of arrays) totalLen += arr.length;
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

export function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

export function reverseBytes(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[bytes.length - 1 - i]!;
  }
  return out;
}

export function zeroBytes(bytes: Uint8Array | null | undefined): void {
  if (bytes) bytes.fill(0);
}

export function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]!);
  }
  return btoa(bin);
}

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.trim();
  if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(clean, 'base64');
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function sha256(data: Uint8Array): Uint8Array {
  return nobleSha256(data);
}

export function sha256d(data: Uint8Array): Uint8Array {
  return nobleSha256(nobleSha256(data));
}

export function hash160(data: Uint8Array): Uint8Array {
  return nobleRipemd160(nobleSha256(data));
}

export function taggedHash(tag: string, ...chunks: Uint8Array[]): Uint8Array {
  const tagDigest = nobleSha256(utf8ToBytes(tag));
  return nobleSha256(concatBytes(tagDigest, tagDigest, ...chunks));
}

export function scriptToScripthash(scriptPubKey: Uint8Array): string {
  return bytesToHex(reverseBytes(nobleSha256(scriptPubKey)));
}

export function writeUint16LE(value: number): Uint8Array {
  const out = new Uint8Array(2);
  new DataView(out.buffer).setUint16(0, value, true);
  return out;
}

export function writeUint32LE(value: number): Uint8Array {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value >>> 0, true);
  return out;
}

export function writeInt32LE(value: number): Uint8Array {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setInt32(0, value | 0, true);
  return out;
}

export function writeUint64LE(value: bigint): Uint8Array {
  if (value < 0n || value > 0xffff_ffff_ffff_ffffn) {
    throw new Error('uint64 out of range');
  }
  const out = new Uint8Array(8);
  new DataView(out.buffer).setBigUint64(0, value, true);
  return out;
}

export function readUint32LE(bytes: Uint8Array, offset: number): number {
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0, true);
}

export function readInt32LE(bytes: Uint8Array, offset: number): number {
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getInt32(0, true);
}

export function readUint64LE(bytes: Uint8Array, offset: number): bigint {
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 8).getBigUint64(0, true);
}

export function encodeVarInt(n: number | bigint): Uint8Array {
  const v = typeof n === 'bigint' ? n : BigInt(n);
  if (v < 0n) throw new Error('CompactSize cannot be negative');
  if (v < 0xfdn) {
    return new Uint8Array([Number(v)]);
  }
  if (v <= 0xffffn) {
    const out = new Uint8Array(3);
    out[0] = 0xfd;
    new DataView(out.buffer).setUint16(1, Number(v), true);
    return out;
  }
  if (v <= 0xffff_ffffn) {
    const out = new Uint8Array(5);
    out[0] = 0xfe;
    new DataView(out.buffer).setUint32(1, Number(v), true);
    return out;
  }
  const out = new Uint8Array(9);
  out[0] = 0xff;
  new DataView(out.buffer).setBigUint64(1, v, true);
  return out;
}

export function decodeVarInt(bytes: Uint8Array, offset = 0): { value: number; length: number } {
  if (offset >= bytes.length) {
    throw new Error('Unexpected EOF reading CompactSize');
  }
  const first = bytes[offset]!;
  if (first < 0xfd) {
    return { value: first, length: 1 };
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset + offset);
  if (first === 0xfd) {
    if (offset + 3 > bytes.length) throw new Error('Truncated CompactSize (0xfd)');
    const val = dv.getUint16(1, true);
    if (val < 0xfd) throw new Error('Non-canonical CompactSize');
    return { value: val, length: 3 };
  }
  if (first === 0xfe) {
    if (offset + 5 > bytes.length) throw new Error('Truncated CompactSize (0xfe)');
    const val = dv.getUint32(1, true);
    if (val <= 0xffff) throw new Error('Non-canonical CompactSize');
    return { value: val, length: 5 };
  }
  if (offset + 9 > bytes.length) throw new Error('Truncated CompactSize (0xff)');
  const big = dv.getBigUint64(1, true);
  if (big <= 0xffff_ffffn || big > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error('Invalid or oversized CompactSize');
  }
  return { value: Number(big), length: 9 };
}

export function kristaToSatoshis(amount: string | number): bigint {
  const str = typeof amount === 'number' ? amount.toFixed(8) : amount.trim();
  if (!/^\d+(\.\d{1,8})?$/.test(str)) {
    throw new Error(`Invalid KRISTA amount: ${amount}`);
  }
  const [wholePart = '0', fracPart = ''] = str.split('.');
  const sats = BigInt(wholePart) * SATOSHIS_PER_KRISTA + BigInt(fracPart.padEnd(8, '0'));
  if (sats > MAX_MONEY_SATOSHIS) {
    throw new Error(`Amount exceeds max KRISTA supply: ${amount}`);
  }
  return sats;
}

export function satoshisToKrista(satoshis: bigint, trimTrailingZeros = false): string {
  const negative = satoshis < 0n;
  const abs = negative ? -satoshis : satoshis;
  const whole = abs / SATOSHIS_PER_KRISTA;
  const frac = (abs % SATOSHIS_PER_KRISTA).toString().padStart(8, '0');
  const formattedFrac = trimTrailingZeros ? frac.replace(/0+$/, '') : frac;
  const sign = negative ? '-' : '';
  return formattedFrac.length > 0 ? `${sign}${whole}.${formattedFrac}` : `${sign}${whole}`;
}

export class ByteReader {
  private offset = 0;

  constructor(private readonly data: Uint8Array) {}

  get position(): number {
    return this.offset;
  }

  get remaining(): number {
    return this.data.length - this.offset;
  }

  readBytes(len: number): Uint8Array {
    if (len < 0 || this.offset + len > this.data.length) {
      throw new Error(`Unexpected EOF: wanted ${len} bytes at ${this.offset}`);
    }
    const slice = this.data.slice(this.offset, this.offset + len);
    this.offset += len;
    return slice;
  }

  readUInt8(): number {
    if (this.offset + 1 > this.data.length) {
      throw new Error('Unexpected EOF reading uint8');
    }
    return this.data[this.offset++]!;
  }

  readUInt32LE(): number {
    if (this.offset + 4 > this.data.length) throw new Error('Unexpected EOF reading uint32');
    const v = readUint32LE(this.data, this.offset);
    this.offset += 4;
    return v;
  }

  readInt32LE(): number {
    if (this.offset + 4 > this.data.length) throw new Error('Unexpected EOF reading int32');
    const v = readInt32LE(this.data, this.offset);
    this.offset += 4;
    return v;
  }

  readUInt64LE(): bigint {
    if (this.offset + 8 > this.data.length) throw new Error('Unexpected EOF reading uint64');
    const v = readUint64LE(this.data, this.offset);
    this.offset += 8;
    return v;
  }

  readVarInt(): number {
    const { value, length } = decodeVarInt(this.data, this.offset);
    this.offset += length;
    return value;
  }

  readVarBytes(): Uint8Array {
    const len = this.readVarInt();
    return this.readBytes(len);
  }
}
