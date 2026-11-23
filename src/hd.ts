import { secp256k1 } from '@noble/curves/secp256k1.js';
import { scrypt } from '@noble/hashes/scrypt.js';
import { HDKey } from '@scure/bip32';
import {
  generateMnemonic as scureGenerateMnemonic,
  mnemonicToSeedSync as scureMnemonicToSeedSync,
  validateMnemonic as scureValidateMnemonic
} from '@scure/bip39';
import { wordlist as englishWordlist } from '@scure/bip39/wordlists/english.js';
import {
  decodeBase58Check,
  encodeBase58Check,
  encodeWif,
  pubkeyHashToAddress,
  pubkeyToP2pkhAddress,
  xOnlyPubkeyToTaprootAddress
} from './address.js';
import { getNetwork } from './networks.js';
import {
  buildP2pkhScript,
  buildTaprootScript,
  tapTweakPrivkey
} from './script.js';
import type { NetworkId, NetworkParams } from './types.js';
import { aes256DecryptBlock, aes256EncryptBlock } from './utils/aes.js';
import {
  concatBytes,
  equalBytes,
  hash160,
  scriptToScripthash,
  sha256d,
  utf8ToBytes,
  zeroBytes
} from './utils/bytes.js';

export interface DerivedP2pkhAccountKey {
  readonly path: string;
  readonly index: number;
  readonly change: 0 | 1;
  readonly privateKey: Uint8Array;
  readonly publicKey: Uint8Array;
  readonly xOnlyPubkey: Uint8Array;
  readonly pubkeyHash: Uint8Array;
  readonly address: string;
  readonly scriptPubKey: Uint8Array;
  readonly scripthash: string;
  readonly wif: string;
}

export interface DerivedTaprootAccountKey {
  readonly path: string;
  readonly index: number;
  readonly change: 0 | 1;
  readonly privateKey: Uint8Array;
  readonly tweakedPrivateKey: Uint8Array;
  readonly internalPubkey: Uint8Array;
  readonly outputPubkey: Uint8Array;
  readonly parity: 0 | 1;
  readonly address: string;
  readonly scriptPubKey: Uint8Array;
  readonly scripthash: string;
  readonly wif: string;
}

export interface WatchOnlyDerivedKey {
  readonly index: number;
  readonly change: 0 | 1;
  readonly publicKey: Uint8Array;
  readonly address: string;
  readonly scriptPubKey: Uint8Array;
  readonly scripthash: string;
}

export function generateMnemonic(wordCount: 12 | 24 = 12): string {
  const strength = wordCount === 24 ? 256 : 128;
  return scureGenerateMnemonic(englishWordlist, strength);
}

export function validateMnemonic(mnemonic: string): boolean {
  return scureValidateMnemonic(mnemonic.trim(), englishWordlist);
}

export function mnemonicToSeed(mnemonic: string, passphrase = ''): Uint8Array {
  const normalized = mnemonic.trim().replace(/\s+/g, ' ');
  if (!validateMnemonic(normalized)) {
    throw new Error('Invalid BIP39 mnemonic phrase');
  }
  return scureMnemonicToSeedSync(normalized, passphrase);
}

export class HDWallet {
  readonly network: NetworkParams;
  private readonly root: HDKey;

  private constructor(root: HDKey, network: NetworkId | NetworkParams) {
    this.root = root;
    this.network = getNetwork(network);
  }

  static fromMnemonic(
    mnemonic: string,
    network: NetworkId | NetworkParams = 'mainnet',
    passphrase = ''
  ): HDWallet {
    const seed = mnemonicToSeed(mnemonic, passphrase);
    try {
      return HDWallet.fromSeed(seed, network);
    } finally {
      zeroBytes(seed);
    }
  }

  static fromSeed(seed: Uint8Array, network: NetworkId | NetworkParams = 'mainnet'): HDWallet {
    const net = getNetwork(network);
    const root = HDKey.fromMasterSeed(seed, net.bip32);
    return new HDWallet(root, net);
  }

  static fromExtendedKey(
    extendedKey: string,
    network: NetworkId | NetworkParams = 'mainnet'
  ): HDWallet {
    const net = getNetwork(network);
    const root = HDKey.fromExtendedKey(extendedKey.trim(), net.bip32);
    return new HDWallet(root, net);
  }

  get masterXprv(): string {
    return this.root.privateExtendedKey;
  }

  get masterXpub(): string {
    return this.root.publicExtendedKey;
  }

  getAccountXpub(account = 0, purpose: 44 | 86 = 44): string {
    if (!Number.isInteger(account) || account < 0) throw new Error('Invalid account index');
    const path = `m/${purpose}'/${this.network.coinType}'/${account}'`;
    return this.root.derive(path).publicExtendedKey;
  }

  getAccountXprv(account = 0, purpose: 44 | 86 = 44): string {
    if (!Number.isInteger(account) || account < 0) throw new Error('Invalid account index');
    const path = `m/${purpose}'/${this.network.coinType}'/${account}'`;
    return this.root.derive(path).privateExtendedKey;
  }

  deriveP2pkh(index: number, change: 0 | 1 = 0, account = 0): DerivedP2pkhAccountKey {
    if (!Number.isInteger(index) || index < 0) throw new Error('Invalid address index');
    if (!Number.isInteger(account) || account < 0) throw new Error('Invalid account index');
    const path = `m/44'/${this.network.coinType}'/${account}'/${change}/${index}`;
    const child = this.root.derive(path);
    if (!child.privateKey || !child.publicKey) {
      throw new Error('Cannot derive private key from watch-only key');
    }
    const privateKey = new Uint8Array(child.privateKey);
    const publicKey = new Uint8Array(child.publicKey);
    const xOnlyPubkey = new Uint8Array(child.publicKey.slice(1, 33));
    const pubkeyHash = hash160(child.publicKey);
    const scriptPubKey = buildP2pkhScript(pubkeyHash);
    const net = this.network;
    child.wipePrivateData();

    return {
      path,
      index,
      change,
      privateKey,
      publicKey,
      xOnlyPubkey,
      pubkeyHash,
      address: pubkeyHashToAddress(pubkeyHash, net),
      scriptPubKey,
      scripthash: scriptToScripthash(scriptPubKey),
      get wif(): string {
        return encodeWif(privateKey, net, true);
      }
    };
  }

  deriveTaproot(index: number, change: 0 | 1 = 0, account = 0): DerivedTaprootAccountKey {
    if (!Number.isInteger(index) || index < 0) throw new Error('Invalid address index');
    if (!Number.isInteger(account) || account < 0) throw new Error('Invalid account index');
    const path = `m/86'/${this.network.coinType}'/${account}'/${change}/${index}`;
    const child = this.root.derive(path);
    if (!child.privateKey) {
      throw new Error('Cannot derive private key from watch-only key');
    }
    const privateKey = new Uint8Array(child.privateKey);
    const tweaked = tapTweakPrivkey(privateKey);
    const scriptPubKey = buildTaprootScript(tweaked.outputPubkey);
    const net = this.network;
    child.wipePrivateData();

    return {
      path,
      index,
      change,
      privateKey,
      tweakedPrivateKey: tweaked.tweakedPrivateKey,
      internalPubkey: tweaked.internalPubkey,
      outputPubkey: tweaked.outputPubkey,
      parity: tweaked.parity,
      address: xOnlyPubkeyToTaprootAddress(tweaked.outputPubkey, net),
      scriptPubKey,
      scripthash: scriptToScripthash(scriptPubKey),
      get wif(): string {
        return encodeWif(privateKey, net, true);
      }
    };
  }

  wipe(): void {
    this.root.wipePrivateData();
  }
}

export function deriveP2pkhFromAccountXprv(
  accountXprv: string,
  index: number,
  change: 0 | 1 = 0,
  network: NetworkId | NetworkParams = 'mainnet'
): DerivedP2pkhAccountKey {
  if (!Number.isInteger(index) || index < 0) throw new Error('Invalid address index');
  const net = getNetwork(network);
  const accountKey = HDKey.fromExtendedKey(accountXprv.trim(), net.bip32);
  const child = accountKey.deriveChild(change).deriveChild(index);
  try {
    if (!child.privateKey || !child.publicKey) {
      throw new Error('Account key does not contain private key material');
    }
    const privateKey = new Uint8Array(child.privateKey);
    const publicKey = new Uint8Array(child.publicKey);
    const xOnlyPubkey = new Uint8Array(child.publicKey.slice(1, 33));
    const pubkeyHash = hash160(child.publicKey);
    const scriptPubKey = buildP2pkhScript(pubkeyHash);
    return {
      path: `m/44'/${net.coinType}'/0'/${change}/${index}`,
      index,
      change,
      privateKey,
      publicKey,
      xOnlyPubkey,
      pubkeyHash,
      address: pubkeyHashToAddress(pubkeyHash, net),
      scriptPubKey,
      scripthash: scriptToScripthash(scriptPubKey),
      get wif(): string {
        return encodeWif(privateKey, net, true);
      }
    };
  } finally {
    child.wipePrivateData();
    accountKey.wipePrivateData();
  }
}

export function deriveTaprootFromAccountXprv(
  accountXprv: string,
  index: number,
  change: 0 | 1 = 0,
  network: NetworkId | NetworkParams = 'mainnet'
): DerivedTaprootAccountKey {
  if (!Number.isInteger(index) || index < 0) throw new Error('Invalid address index');
  const net = getNetwork(network);
  const accountKey = HDKey.fromExtendedKey(accountXprv.trim(), net.bip32);
  const child = accountKey.deriveChild(change).deriveChild(index);
  try {
    if (!child.privateKey) {
      throw new Error('Account key does not contain private key material');
    }
    const privateKey = new Uint8Array(child.privateKey);
    const tweaked = tapTweakPrivkey(privateKey);
    const scriptPubKey = buildTaprootScript(tweaked.outputPubkey);
    return {
      path: `m/86'/${net.coinType}'/0'/${change}/${index}`,
      index,
      change,
      privateKey,
      tweakedPrivateKey: tweaked.tweakedPrivateKey,
      internalPubkey: tweaked.internalPubkey,
      outputPubkey: tweaked.outputPubkey,
      parity: tweaked.parity,
      address: xOnlyPubkeyToTaprootAddress(tweaked.outputPubkey, net),
      scriptPubKey,
      scripthash: scriptToScripthash(scriptPubKey),
      get wif(): string {
        return encodeWif(privateKey, net, true);
      }
    };
  } finally {
    child.wipePrivateData();
    accountKey.wipePrivateData();
  }
}

export function deriveWatchOnlyP2pkh(
  accountXpub: string,
  index: number,
  change: 0 | 1 = 0,
  network: NetworkId | NetworkParams = 'mainnet'
): WatchOnlyDerivedKey {
  if (!Number.isInteger(index) || index < 0) throw new Error('Invalid address index');
  const net = getNetwork(network);
  const accountKey = HDKey.fromExtendedKey(accountXpub.trim(), net.bip32);
  const child = accountKey.deriveChild(change).deriveChild(index);
  if (!child.publicKey) {
    throw new Error('Failed to derive public key from xpub');
  }
  const pubkeyHash = hash160(child.publicKey);
  const scriptPubKey = buildP2pkhScript(pubkeyHash);
  return {
    index,
    change,
    publicKey: new Uint8Array(child.publicKey),
    address: pubkeyHashToAddress(pubkeyHash, net),
    scriptPubKey,
    scripthash: scriptToScripthash(scriptPubKey)
  };
}

function bip38AddressHash(address: string): Uint8Array {
  return sha256d(utf8ToBytes(address)).slice(0, 4);
}

function xor16(a: Uint8Array, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(16);
  for (let i = 0; i < 16; i++) {
    out[i] = (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return out;
}

/**
 * Encrypts a 32-byte private key using standard BIP38 (non-EC-multiplied 0x01 0x42),
 * matching KristaTech-KRISTA/src/bip38.cpp (`BIP38_Encrypt`).
 */
export function bip38Encrypt(
  privateKey32: Uint8Array,
  passphrase: string,
  network: NetworkId | NetworkParams = 'mainnet',
  compressed = true
): string {
  if (privateKey32.length !== 32 || !secp256k1.utils.isValidSecretKey(privateKey32)) {
    throw new Error('Invalid 32-byte private key for BIP38 encryption');
  }
  const net = getNetwork(network);
  const pubkey = secp256k1.getPublicKey(privateKey32, compressed);
  const address = pubkeyToP2pkhAddress(pubkey, net);
  const addressHash = bip38AddressHash(address);

  const dk = scrypt(utf8ToBytes(passphrase), addressHash, {
    N: 16384,
    r: 8,
    p: 8,
    dkLen: 64
  });

  try {
    const derivedHalf1 = dk.slice(0, 32);
    const derivedHalf2 = dk.slice(32, 64);
    const enc1 = aes256EncryptBlock(
      xor16(privateKey32.slice(0, 16), derivedHalf1.slice(0, 16)),
      derivedHalf2
    );
    const enc2 = aes256EncryptBlock(
      xor16(privateKey32.slice(16, 32), derivedHalf1.slice(16, 32)),
      derivedHalf2
    );
    const flag = compressed ? 0xe0 : 0xc0;
    const payload = concatBytes(new Uint8Array([0x01, 0x42, flag]), addressHash, enc1, enc2);
    return encodeBase58Check(payload);
  } finally {
    zeroBytes(dk);
  }
}

/**
 * Decrypts a BIP38 encrypted key (supports both 0x42 non-EC-multiplied and 0x43 EC-multiplied).
 * Verifies addressHash checksum against the derived KRISTA P2PKH address.
 */
export function bip38Decrypt(
  encryptedKey: string,
  passphrase: string,
  network: NetworkId | NetworkParams = 'mainnet'
): { privateKey: Uint8Array; compressed: boolean; address: string; wif: string } {
  const payload = decodeBase58Check(encryptedKey.trim());
  if (payload.length !== 39 || payload[0] !== 0x01) {
    throw new Error('Invalid BIP38 payload');
  }

  const net = getNetwork(network);
  const type = payload[1]!;
  const flag = payload[2]!;
  const addressHash = payload.slice(3, 7);
  const compressed = (flag & 0x20) !== 0;

  if (type === 0x42) {
    const enc1 = payload.slice(7, 23);
    const enc2 = payload.slice(23, 39);
    const dk = scrypt(utf8ToBytes(passphrase), addressHash, {
      N: 16384,
      r: 8,
      p: 8,
      dkLen: 64
    });

    try {
      const derivedHalf1 = dk.slice(0, 32);
      const derivedHalf2 = dk.slice(32, 64);
      const dec1 = aes256DecryptBlock(enc1, derivedHalf2);
      const dec2 = aes256DecryptBlock(enc2, derivedHalf2);
      const priv = concatBytes(
        xor16(dec1, derivedHalf1.slice(0, 16)),
        xor16(dec2, derivedHalf1.slice(16, 32))
      );

      if (!secp256k1.utils.isValidSecretKey(priv)) {
        throw new Error('Invalid BIP38 passphrase or corrupted key');
      }

      const pubkey = secp256k1.getPublicKey(priv, compressed);
      const address = pubkeyToP2pkhAddress(pubkey, net);
      if (!equalBytes(bip38AddressHash(address), addressHash)) {
        zeroBytes(priv);
        throw new Error('BIP38 passphrase mismatch (address hash check failed)');
      }

      return {
        privateKey: priv,
        compressed,
        address,
        wif: encodeWif(priv, net, compressed)
      };
    } finally {
      zeroBytes(dk);
    }
  }

  if (type === 0x43) {
    const hasLotSeq = (flag & 0x04) !== 0;
    const ownerEntropy = payload.slice(7, 15);
    const encPart1 = payload.slice(15, 23);
    const encPart2 = payload.slice(23, 39);
    const ownerSalt = hasLotSeq ? ownerEntropy.slice(0, 4) : ownerEntropy;

    const prefactor = scrypt(utf8ToBytes(passphrase), ownerSalt, {
      N: 16384,
      r: 8,
      p: 8,
      dkLen: 32
    });
    const passfactor = hasLotSeq
      ? sha256d(concatBytes(prefactor, ownerEntropy))
      : prefactor;

    if (!secp256k1.utils.isValidSecretKey(passfactor)) {
      throw new Error('Invalid BIP38 EC-multiplied passfactor');
    }

    const passpoint = secp256k1.getPublicKey(passfactor, true);
    const seedBPass = scrypt(passpoint, concatBytes(addressHash, ownerEntropy), {
      N: 1024,
      r: 1,
      p: 1,
      dkLen: 64
    });

    try {
      const dk1 = seedBPass.slice(0, 32);
      const dk2 = seedBPass.slice(32, 64);

      const dec2 = aes256DecryptBlock(encPart2, dk2);
      const x1 = xor16(dec2, dk1.slice(16, 32));
      const seedbPart2 = x1.slice(8, 16);
      const remEncPart1 = x1.slice(0, 8);

      const dec1 = aes256DecryptBlock(concatBytes(encPart1, remEncPart1), dk2);
      const seedbPart1 = xor16(dec1, dk1.slice(0, 16));
      const seedB = concatBytes(seedbPart1, seedbPart2);
      const factorB = sha256d(seedB);

      const order = secp256k1.Point.CURVE().n;
      let f = 0n;
      let p = 0n;
      for (const b of factorB) f = (f << 8n) | BigInt(b);
      for (const b of passfactor) p = (p << 8n) | BigInt(b);
      const privScalar = (f * p) % order;
      if (privScalar === 0n) {
        throw new Error('Derived invalid zero BIP38 scalar');
      }
      const privHex = privScalar.toString(16).padStart(64, '0');
      const priv = new Uint8Array(32);
      for (let i = 0; i < 32; i++) {
        priv[i] = parseInt(privHex.slice(i * 2, i * 2 + 2), 16);
      }

      const pubkey = secp256k1.getPublicKey(priv, compressed);
      const address = pubkeyToP2pkhAddress(pubkey, net);
      if (!equalBytes(bip38AddressHash(address), addressHash)) {
        zeroBytes(priv);
        throw new Error('BIP38 passphrase mismatch (address hash check failed)');
      }

      return {
        privateKey: priv,
        compressed,
        address,
        wif: encodeWif(priv, net, compressed)
      };
    } finally {
      zeroBytes(prefactor);
      zeroBytes(seedBPass);
    }
  }

  throw new Error(`Unsupported BIP38 key type: 0x${type.toString(16)}`);
}
