import { secp256k1 } from '@noble/curves/secp256k1.js';
import { decodeAddress, pubkeyToP2pkhAddress } from './address.js';
import { getNetwork } from './networks.js';
import type { NetworkId, NetworkParams } from './types.js';
import {
  base64ToBytes,
  bytesToBase64,
  concatBytes,
  encodeVarInt,
  sha256d,
  utf8ToBytes
} from './utils/bytes.js';

export function computeMessageHash(
  message: string,
  network: NetworkId | NetworkParams = 'mainnet'
): Uint8Array {
  const net = getNetwork(network);
  const magicBytes = utf8ToBytes(net.messagePrefix);
  const msgBytes = utf8ToBytes(message);
  const serialized = concatBytes(
    encodeVarInt(magicBytes.length),
    magicBytes,
    encodeVarInt(msgBytes.length),
    msgBytes
  );
  return sha256d(serialized);
}

/**
 * Signs a text message in Bitcoin/PIVX/KRISTA compact Base64 format
 * compatible with `kristatech-cli verifymessage`.
 */
export function signMessage(
  message: string,
  privateKey32: Uint8Array,
  compressed = true,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (privateKey32.length !== 32 || !secp256k1.utils.isValidSecretKey(privateKey32)) {
    throw new Error('Invalid 32-byte private key');
  }
  const digest = computeMessageHash(message, network);
  const sigRec = secp256k1.sign(digest, privateKey32, {
    prehash: false,
    lowS: true,
    format: 'recovered'
  });
  const recoveryId = sigRec[0]!;
  if (recoveryId < 0 || recoveryId > 3) {
    throw new Error(`Unexpected ECDSA recovery ID: ${recoveryId}`);
  }
  const headerByte = 27 + recoveryId + (compressed ? 4 : 0);
  const compact = new Uint8Array(65);
  compact[0] = headerByte;
  compact.set(sigRec.slice(1, 65), 1);
  return bytesToBase64(compact);
}

/**
 * Verifies a compact Base64 message signature against an expected KRISTA P2PKH address.
 */
export function verifyMessage(
  message: string,
  signatureBase64: string,
  expectedAddress: string,
  network?: NetworkId | NetworkParams
): boolean {
  try {
    const decoded = decodeAddress(expectedAddress, network);
    if (decoded.type !== 'p2pkh') {
      return false;
    }
    const net = getNetwork(decoded.network);
    const sigBytes = base64ToBytes(signatureBase64);
    if (sigBytes.length !== 65) return false;

    const header = sigBytes[0]!;
    if (header < 27 || header > 34) return false;
    const compressed = header >= 31;
    const recoveryId = (header - 27) & 3;

    const sigRec = new Uint8Array(65);
    sigRec[0] = recoveryId;
    sigRec.set(sigBytes.slice(1, 65), 1);

    const digest = computeMessageHash(message, net);
    const compressedPubkey = secp256k1.recoverPublicKey(sigRec, digest, { prehash: false });
    const point = secp256k1.Point.fromBytes(compressedPubkey);
    const pubkey = point.toBytes(compressed);
    const recoveredAddr = pubkeyToP2pkhAddress(pubkey, net);
    return recoveredAddr === decoded.address;
  } catch {
    return false;
  }
}
