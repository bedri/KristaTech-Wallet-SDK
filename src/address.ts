import { secp256k1 } from '@noble/curves/secp256k1.js';
import { base58, bech32, bech32m } from '@scure/base';
import { NETWORKS, getNetwork } from './networks.js';
import {
  buildP2pkhScript,
  buildP2shScript,
  buildP2wpkhScript,
  buildP2wshScript,
  buildTaprootScript,
  classifyScriptPubKey
} from './script.js';
import type { DecodedAddress, NetworkId, NetworkParams } from './types.js';
import {
  concatBytes,
  equalBytes,
  hash160,
  scriptToScripthash,
  sha256d
} from './utils/bytes.js';

export function encodeBase58Check(payload: Uint8Array): string {
  const checksum = sha256d(payload).slice(0, 4);
  return base58.encode(concatBytes(payload, checksum));
}

export function decodeBase58Check(encoded: string): Uint8Array {
  const raw = base58.decode(encoded);
  if (raw.length < 4) {
    throw new Error('Base58Check payload too short');
  }
  const payload = raw.slice(0, raw.length - 4);
  const checksum = raw.slice(raw.length - 4);
  const expected = sha256d(payload).slice(0, 4);
  if (!equalBytes(checksum, expected)) {
    throw new Error('Invalid Base58Check checksum');
  }
  return payload;
}

export function pubkeyHashToAddress(
  pubkeyHash20: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (pubkeyHash20.length !== 20) {
    throw new Error('Pubkey hash must be 20 bytes');
  }
  const net = getNetwork(network);
  return encodeBase58Check(concatBytes(net.pubkeyPrefix, pubkeyHash20));
}

export function pubkeyToP2pkhAddress(
  pubkey: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (pubkey.length !== 33 && pubkey.length !== 65) {
    throw new Error('ECDSA public key must be 33 or 65 bytes');
  }
  return pubkeyHashToAddress(hash160(pubkey), network);
}

export function scriptHashToAddress(
  scriptHash20: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (scriptHash20.length !== 20) {
    throw new Error('Script hash must be 20 bytes');
  }
  const net = getNetwork(network);
  return encodeBase58Check(concatBytes(net.scriptPrefix, scriptHash20));
}

export function pubkeyHashToSegwitAddress(
  pubkeyHash20: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (pubkeyHash20.length !== 20) {
    throw new Error('P2WPKH hash must be 20 bytes');
  }
  const net = getNetwork(network);
  const words = [0, ...bech32.toWords(pubkeyHash20)];
  return bech32.encode(net.bech32Hrp, words);
}

export function pubkeyToP2wpkhAddress(
  pubkey: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (pubkey.length !== 33 && pubkey.length !== 65) {
    throw new Error('ECDSA public key must be 33 or 65 bytes');
  }
  return pubkeyHashToSegwitAddress(hash160(pubkey), network);
}

export function scriptHashToSegwitAddress(
  scriptHash32: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (scriptHash32.length !== 32) {
    throw new Error('P2WSH script hash must be 32 bytes');
  }
  const net = getNetwork(network);
  const words = [0, ...bech32.toWords(scriptHash32)];
  return bech32.encode(net.bech32Hrp, words);
}

export function xOnlyPubkeyToTaprootAddress(
  xOnlyPubkey32: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (xOnlyPubkey32.length !== 32) {
    throw new Error('Taproot x-only public key must be 32 bytes');
  }
  const net = getNetwork(network);
  const words = [1, ...bech32m.toWords(xOnlyPubkey32)];
  return bech32m.encode(net.bech32Hrp, words);
}

function tryDecodeForNetwork(address: string, net: NetworkParams): DecodedAddress | null {
  // 1. Try Base58Check (P2PKH / P2SH)
  try {
    const payload = decodeBase58Check(address);
    const pPrefix = net.pubkeyPrefix;
    if (
      payload.length === pPrefix.length + 20 &&
      equalBytes(payload.slice(0, pPrefix.length), pPrefix)
    ) {
      const hash = payload.slice(pPrefix.length);
      const scriptPubKey = buildP2pkhScript(hash);
      return {
        address,
        network: net.id,
        type: 'p2pkh',
        hash,
        scriptPubKey,
        scripthash: scriptToScripthash(scriptPubKey)
      };
    }

    const sPrefix = net.scriptPrefix;
    if (
      payload.length === sPrefix.length + 20 &&
      equalBytes(payload.slice(0, sPrefix.length), sPrefix)
    ) {
      const hash = payload.slice(sPrefix.length);
      const scriptPubKey = buildP2shScript(hash);
      return {
        address,
        network: net.id,
        type: 'p2sh',
        hash,
        scriptPubKey,
        scripthash: scriptToScripthash(scriptPubKey)
      };
    }
  } catch {
    // Fall through to Bech32m
  }

  // 2. Try BIP-173 Bech32 Native SegWit v0 (20-byte P2WPKH or 32-byte P2WSH)
  try {
    const decoded = bech32.decode(address as `${string}1${string}`);
    if (decoded.prefix.toLowerCase() === net.bech32Hrp && decoded.words.length > 0 && decoded.words[0] === 0) {
      const program = bech32.fromWords(decoded.words.slice(1));
      if (program.length === 20) {
        const scriptPubKey = buildP2wpkhScript(program);
        return {
          address: address.toLowerCase(),
          network: net.id,
          type: 'p2wpkh',
          hash: program,
          scriptPubKey,
          scripthash: scriptToScripthash(scriptPubKey)
        };
      }
      if (program.length === 32) {
        const scriptPubKey = buildP2wshScript(program);
        return {
          address: address.toLowerCase(),
          network: net.id,
          type: 'p2wsh',
          hash: program,
          scriptPubKey,
          scripthash: scriptToScripthash(scriptPubKey)
        };
      }
    }
  } catch {
    // Fall through to Bech32m
  }

  // 3. Try BIP-350 Bech32m Taproot (witness v1, 32-byte x-only pubkey)
  try {
    const decoded = bech32m.decode(address as `${string}1${string}`);
    if (decoded.prefix.toLowerCase() === net.bech32Hrp && decoded.words.length > 0 && decoded.words[0] === 1) {
      const program = bech32m.fromWords(decoded.words.slice(1));
      if (program.length === 32) {
        const scriptPubKey = buildTaprootScript(program);
        return {
          address: address.toLowerCase(),
          network: net.id,
          type: 'p2tr',
          hash: program,
          scriptPubKey,
          scripthash: scriptToScripthash(scriptPubKey)
        };
      }
    }
  } catch {
    // Invalid Bech32m
  }

  return null;
}

export function decodeAddress(
  address: string,
  expectedNetwork?: NetworkId | NetworkParams
): DecodedAddress {
  const trimmed = address.trim();
  if (!trimmed) {
    throw new Error('Address cannot be empty');
  }

  if (expectedNetwork !== undefined) {
    const net = getNetwork(expectedNetwork);
    const decoded = tryDecodeForNetwork(trimmed, net);
    if (!decoded) {
      throw new Error(`Invalid KristaTech ${net.id} address: ${trimmed}`);
    }
    return decoded;
  }

  for (const net of [NETWORKS.mainnet, NETWORKS.testnet, NETWORKS.regtest]) {
    const decoded = tryDecodeForNetwork(trimmed, net);
    if (decoded) return decoded;
  }

  throw new Error(`Invalid KristaTech address: ${trimmed}`);
}

export function isValidAddress(
  address: string,
  expectedNetwork?: NetworkId | NetworkParams
): boolean {
  try {
    decodeAddress(address, expectedNetwork);
    return true;
  } catch {
    return false;
  }
}

export function addressToScriptPubKey(
  address: string,
  expectedNetwork?: NetworkId | NetworkParams
): Uint8Array {
  return decodeAddress(address, expectedNetwork).scriptPubKey;
}

export function scriptPubKeyToAddress(
  scriptPubKey: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet'
): string | null {
  const net = getNetwork(network);
  const classified = classifyScriptPubKey(scriptPubKey);
  switch (classified.type) {
    case 'pubkeyhash':
    case 'cltv_timelock':
    case 'adam_coinlock':
    case 'adam_powlock':
      return classified.hash ? pubkeyHashToAddress(classified.hash, net) : null;
    case 'scripthash':
      return classified.hash ? scriptHashToAddress(classified.hash, net) : null;
    case 'witness_v0_keyhash':
      return classified.hash ? pubkeyHashToSegwitAddress(classified.hash, net) : null;
    case 'witness_v0_scripthash':
      return classified.hash ? scriptHashToSegwitAddress(classified.hash, net) : null;
    case 'witness_v1_taproot':
      return classified.xOnlyPubkey ? xOnlyPubkeyToTaprootAddress(classified.xOnlyPubkey, net) : null;
    default:
      return null;
  }
}

export function encodeWif(
  privateKey32: Uint8Array,
  network: NetworkId | NetworkParams = 'mainnet',
  compressed = true
): string {
  if (privateKey32.length !== 32 || !secp256k1.utils.isValidSecretKey(privateKey32)) {
    throw new Error('Invalid 32-byte secp256k1 private key');
  }
  const net = getNetwork(network);
  const payload = compressed
    ? concatBytes(net.wifPrefix, privateKey32, new Uint8Array([0x01]))
    : concatBytes(net.wifPrefix, privateKey32);
  return encodeBase58Check(payload);
}

export function decodeWif(
  wif: string,
  expectedNetwork?: NetworkId | NetworkParams
): { privateKey: Uint8Array; compressed: boolean; network: NetworkId } {
  const payload = decodeBase58Check(wif.trim());
  const candidates =
    expectedNetwork !== undefined
      ? [getNetwork(expectedNetwork)]
      : [NETWORKS.mainnet, NETWORKS.testnet];

  for (const net of candidates) {
    const prefix = net.wifPrefix;
    if (
      payload.length >= prefix.length + 32 &&
      equalBytes(payload.slice(0, prefix.length), prefix)
    ) {
      const rest = payload.slice(prefix.length);
      if (rest.length === 32) {
        if (!secp256k1.utils.isValidSecretKey(rest)) {
          throw new Error('WIF contains out-of-range private key');
        }
        return { privateKey: rest, compressed: false, network: net.id };
      }
      if (rest.length === 33 && rest[32] === 0x01) {
        const key = rest.slice(0, 32);
        if (!secp256k1.utils.isValidSecretKey(key)) {
          throw new Error('WIF contains out-of-range private key');
        }
        return { privateKey: key, compressed: true, network: net.id };
      }
    }
  }

  throw new Error('Invalid WIF private key for target network');
}

export interface PaymentUriData {
  address: string;
  amount?: string;
  label?: string;
  message?: string;
}

export function formatPaymentUri(data: PaymentUriData): string {
  const decoded = decodeAddress(data.address);
  const params = new URLSearchParams();
  if (data.amount !== undefined && data.amount !== '') {
    if (!/^\d+(\.\d{1,8})?$/.test(data.amount)) {
      throw new Error(`Invalid URI amount: ${data.amount}`);
    }
    params.set('amount', data.amount);
  }
  if (data.label) params.set('label', data.label);
  if (data.message) params.set('message', data.message);
  const query = params.toString();
  return query ? `kristatech:${decoded.address}?${query}` : `kristatech:${decoded.address}`;
}

export function parsePaymentUri(
  uri: string,
  expectedNetwork?: NetworkId | NetworkParams
): PaymentUriData & { decoded: DecodedAddress } {
  const trimmed = uri.trim();
  const withoutScheme = trimmed.toLowerCase().startsWith('kristatech:')
    ? trimmed.slice('kristatech:'.length)
    : trimmed;

  const qIdx = withoutScheme.indexOf('?');
  const addrPart = qIdx === -1 ? withoutScheme : withoutScheme.slice(0, qIdx);
  const queryPart = qIdx === -1 ? '' : withoutScheme.slice(qIdx + 1);

  const decoded = decodeAddress(addrPart, expectedNetwork);
  const params = new URLSearchParams(queryPart);
  const amount = params.get('amount') ?? undefined;
  if (amount !== undefined && !/^\d+(\.\d{1,8})?$/.test(amount)) {
    throw new Error(`Invalid payment URI amount: ${amount}`);
  }

  return {
    address: decoded.address,
    decoded,
    amount,
    label: params.get('label') ?? undefined,
    message: params.get('message') ?? undefined
  };
}
