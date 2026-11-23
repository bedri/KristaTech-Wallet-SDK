import { scrypt } from '@noble/hashes/scrypt.js';
import type { EncryptedVault, ScryptEncryptedSecret } from './types.js';
import {
  base64ToBytes,
  bytesToBase64,
  bytesToUtf8,
  utf8ToBytes,
  zeroBytes
} from './utils/bytes.js';

export const MIN_PBKDF2_ITERATIONS = 10_000;
export const MAX_PBKDF2_ITERATIONS = 2_000_000;
export const DEFAULT_PBKDF2_ITERATIONS = 600_000;

export const DEFAULT_SCRYPT_N = 32_768;
export const DEFAULT_SCRYPT_R = 8;
export const DEFAULT_SCRYPT_P = 1;
const MIN_SCRYPT_N = 16_384;
const MAX_SCRYPT_N = 262_144;
const MIN_SCRYPT_R = 8;
const MAX_SCRYPT_R = 16;
const MIN_SCRYPT_P = 1;
const MAX_SCRYPT_P = 4;

function getSubtleCrypto(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('WebCrypto SubtleCrypto is unavailable in this environment');
  }
  return subtle;
}

function getRandomBytes(length: number): Uint8Array {
  const out = new Uint8Array(length);
  globalThis.crypto.getRandomValues(out);
  return out;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

async function deriveAesKey(
  password: string,
  salt: Uint8Array,
  iterations: number,
  usage: KeyUsage[]
): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const pwBytes = utf8ToBytes(password);
  try {
    const baseKey = await subtle.importKey(
      'raw',
      toArrayBuffer(pwBytes),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return await subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: toArrayBuffer(salt),
        iterations,
        hash: 'SHA-256'
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      usage
    );
  } finally {
    zeroBytes(pwBytes);
  }
}

export async function encryptVault(
  plaintext: string,
  password: string,
  iterations = DEFAULT_PBKDF2_ITERATIONS
): Promise<EncryptedVault> {
  if (!password || password.length < 8) {
    throw new Error('Vault password must be at least 8 characters');
  }
  if (!Number.isInteger(iterations) || iterations < MIN_PBKDF2_ITERATIONS || iterations > MAX_PBKDF2_ITERATIONS) {
    throw new Error(`PBKDF2 iteration count must be between ${MIN_PBKDF2_ITERATIONS} and ${MAX_PBKDF2_ITERATIONS}`);
  }

  const subtle = getSubtleCrypto();
  const salt = getRandomBytes(16);
  const iv = getRandomBytes(12);
  const data = utf8ToBytes(plaintext);

  try {
    const key = await deriveAesKey(password, salt, iterations, ['encrypt']);
    const encryptedBuf = await subtle.encrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      key,
      toArrayBuffer(data)
    );
    return {
      version: 1,
      kdf: 'PBKDF2-SHA256',
      iterations,
      cipher: 'AES-256-GCM',
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
      createdAt: new Date().toISOString()
    };
  } finally {
    zeroBytes(data);
  }
}

export async function decryptVault(
  vault: EncryptedVault,
  password: string
): Promise<string> {
  if (
    !vault ||
    vault.version !== 1 ||
    vault.kdf !== 'PBKDF2-SHA256' ||
    vault.cipher !== 'AES-256-GCM' ||
    !Number.isInteger(vault.iterations) ||
    vault.iterations < MIN_PBKDF2_ITERATIONS ||
    vault.iterations > MAX_PBKDF2_ITERATIONS
  ) {
    throw new Error('Unsupported or invalid encrypted vault parameters');
  }
  const subtle = getSubtleCrypto();
  const salt = base64ToBytes(vault.salt);
  const iv = base64ToBytes(vault.iv);
  const ciphertext = base64ToBytes(vault.ciphertext);

  if (salt.length < 16 || iv.length !== 12 || ciphertext.length < 16) {
    throw new Error('Invalid encrypted vault cryptographic field lengths');
  }

  const key = await deriveAesKey(password, salt, vault.iterations, ['decrypt']);
  try {
    const plainBuf = await subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      key,
      toArrayBuffer(ciphertext)
    );
    const plainBytes = new Uint8Array(plainBuf);
    try {
      return bytesToUtf8(plainBytes);
    } finally {
      zeroBytes(plainBytes);
    }
  } catch {
    throw new Error('Incorrect vault password or corrupted vault data');
  }
}

function isPowerOfTwo(n: number): boolean {
  return Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
}

function buildScryptAad(N: number, r: number, p: number): ArrayBuffer {
  return toArrayBuffer(utf8ToBytes(`v2:scrypt:${N}:${r}:${p}:AES-256-GCM`));
}

function validateScryptParams(N: number, r: number, p: number): void {
  if (!isPowerOfTwo(N) || N < MIN_SCRYPT_N || N > MAX_SCRYPT_N) {
    throw new Error(`scrypt cost parameter N must be a power of 2 in [${MIN_SCRYPT_N}, ${MAX_SCRYPT_N}]`);
  }
  if (!Number.isInteger(r) || r < MIN_SCRYPT_R || r > MAX_SCRYPT_R) {
    throw new Error(`scrypt block size r must be an integer in [${MIN_SCRYPT_R}, ${MAX_SCRYPT_R}]`);
  }
  if (!Number.isInteger(p) || p < MIN_SCRYPT_P || p > MAX_SCRYPT_P) {
    throw new Error(`scrypt parallelization p must be an integer in [${MIN_SCRYPT_P}, ${MAX_SCRYPT_P}]`);
  }
}

/**
 * Encrypts a secret (such as a Quick PIN envelope) under a memory-hard scrypt KDF
 * and AES-256-GCM with AAD binding KDF parameters to the authentication tag.
 */
export async function encryptSecretScrypt(
  plaintext: string,
  secret: string,
  opts: { N?: number; r?: number; p?: number } = {}
): Promise<ScryptEncryptedSecret> {
  if (!secret) {
    throw new Error('Encryption secret cannot be empty');
  }
  const N = opts.N ?? DEFAULT_SCRYPT_N;
  const r = opts.r ?? DEFAULT_SCRYPT_R;
  const p = opts.p ?? DEFAULT_SCRYPT_P;
  validateScryptParams(N, r, p);

  const subtle = getSubtleCrypto();
  const salt = getRandomBytes(16);
  const iv = getRandomBytes(12);
  const data = utf8ToBytes(plaintext);
  const secretBytes = utf8ToBytes(secret);
  const dk = scrypt(secretBytes, salt, { N, r, p, dkLen: 32 });

  try {
    const aesKey = await subtle.importKey(
      'raw',
      toArrayBuffer(dk),
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    const encryptedBuf = await subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(iv),
        additionalData: buildScryptAad(N, r, p)
      },
      aesKey,
      toArrayBuffer(data)
    );
    return {
      version: 2,
      kdf: 'scrypt',
      N,
      r,
      p,
      cipher: 'AES-256-GCM',
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
      createdAt: new Date().toISOString()
    };
  } finally {
    zeroBytes(dk);
    zeroBytes(secretBytes);
    zeroBytes(data);
  }
}

export async function decryptSecretScrypt(
  record: ScryptEncryptedSecret,
  secret: string
): Promise<string> {
  if (
    !record ||
    record.version !== 2 ||
    record.kdf !== 'scrypt' ||
    record.cipher !== 'AES-256-GCM'
  ) {
    throw new Error('Unsupported or invalid scrypt secret envelope');
  }
  validateScryptParams(record.N, record.r, record.p);

  const subtle = getSubtleCrypto();
  const salt = base64ToBytes(record.salt);
  const iv = base64ToBytes(record.iv);
  const ciphertext = base64ToBytes(record.ciphertext);

  if (salt.length < 16 || iv.length !== 12 || ciphertext.length < 16) {
    throw new Error('Invalid scrypt secret envelope field lengths');
  }

  const secretBytes = utf8ToBytes(secret);
  const dk = scrypt(secretBytes, salt, { N: record.N, r: record.r, p: record.p, dkLen: 32 });

  try {
    const aesKey = await subtle.importKey(
      'raw',
      toArrayBuffer(dk),
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    const plainBuf = await subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(iv),
        additionalData: buildScryptAad(record.N, record.r, record.p)
      },
      aesKey,
      toArrayBuffer(ciphertext)
    );
    const plainBytes = new Uint8Array(plainBuf);
    try {
      return bytesToUtf8(plainBytes);
    } finally {
      zeroBytes(plainBytes);
    }
  } catch {
    throw new Error('Incorrect secret or corrupted scrypt envelope');
  } finally {
    zeroBytes(dk);
    zeroBytes(secretBytes);
  }
}
