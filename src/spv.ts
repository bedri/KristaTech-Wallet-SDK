import type { MerkleProof, ServerTip } from './types.js';
import { bytesToHex, concatBytes, hexToBytes, reverseBytes, sha256d } from './utils/bytes.js';

/**
 * Computes the Bitcoin/KRISTA Merkle root from a transaction's Merkle branch proof
 * and verifies whether it matches `expectedMerkleRootHex`.
 * Electrum `blockchain.transaction.get_merkle` returns big-endian display hex hashes.
 */
export function computeMerkleRootFromBranch(
  txidHex: string,
  branchHexList: ReadonlyArray<string>,
  pos: number
): string {
  if (!Number.isInteger(pos) || pos < 0) {
    throw new Error(`Invalid merkle branch position: ${pos}`);
  }
  let current = reverseBytes(hexToBytes(txidHex));
  if (current.length !== 32) throw new Error('Invalid txid length for Merkle verification');

  let index = pos;
  for (const siblingHex of branchHexList) {
    const sibling = reverseBytes(hexToBytes(siblingHex));
    if (sibling.length !== 32) throw new Error('Invalid Merkle sibling hash length');

    const pair = (index & 1) === 1
      ? concatBytes(sibling, current)
      : concatBytes(current, sibling);
    current = sha256d(pair);
    index >>>= 1;
  }

  if (index !== 0) {
    throw new Error(`Merkle position ${pos} exceeds branch depth ${branchHexList.length}`);
  }

  return bytesToHex(reverseBytes(current));
}

export function verifyMerkleProof(
  proof: MerkleProof,
  expectedMerkleRootHex: string,
  options?: { rawTxHex?: string }
): boolean {
  try {
    const cleanExpected = expectedMerkleRootHex.trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(cleanExpected)) {
      return false;
    }
    if (options?.rawTxHex) {
      const rawBytes = hexToBytes(options.rawTxHex);
      // CVE-2012-2459 guard: reject 64-byte leaf preimages matching internal Merkle node pairs
      if (rawBytes.length === 64) {
        return false;
      }
      const computedTxid = bytesToHex(reverseBytes(sha256d(rawBytes)));
      if (computedTxid !== proof.txid.trim().toLowerCase()) {
        return false;
      }
    }
    const computed = computeMerkleRootFromBranch(proof.txid, proof.branch, proof.pos);
    return computed.toLowerCase() === cleanExpected;
  } catch {
    return false;
  }
}

/**
 * Computes the Merkle root for an arbitrary ordered list of transaction IDs (display hex).
 * Useful for verifying full blocks or Explorer Merkle proof endpoints.
 */
export function computeBlockMerkleRoot(txidsHex: ReadonlyArray<string>): string {
  if (txidsHex.length === 0) {
    throw new Error('Cannot compute Merkle root of empty transaction list');
  }
  let level = txidsHex.map((h) => {
    const b = reverseBytes(hexToBytes(h));
    if (b.length !== 32) throw new Error(`Invalid txid in Merkle tree: ${h}`);
    return b;
  });

  while (level.length > 1) {
    const nextLevel: Uint8Array[] = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i]!;
      const right = level[i + 1] ?? left;
      nextLevel.push(sha256d(concatBytes(left, right)));
    }
    level = nextLevel;
  }

  return bytesToHex(reverseBytes(level[0]!));
}

export interface TipConsensusReport {
  agreed: boolean;
  majorityHeight: number | null;
  majorityHash: string | null;
  matchingServers: string[];
  divergingServers: ServerTip[];
}

/**
 * Cross-checks chain tips reported by multiple independent Electrum/Explorer servers
 * to detect eclipse/spoofing attacks against a single light-wallet server.
 */
export function evaluateTipConsensus(
  tips: ReadonlyArray<ServerTip>,
  minAgreement = 2
): TipConsensusReport {
  if (tips.length === 0) {
    return {
      agreed: false,
      majorityHeight: null,
      majorityHash: null,
      matchingServers: [],
      divergingServers: []
    };
  }

  const buckets = new Map<string, ServerTip[]>();
  for (const tip of tips) {
    const key = `${tip.height}:${tip.hash.toLowerCase()}`;
    const list = buckets.get(key) ?? [];
    list.push(tip);
    buckets.set(key, list);
  }

  let bestGroup: ServerTip[] = [];
  for (const group of buckets.values()) {
    if (
      group.length > bestGroup.length ||
      (group.length === bestGroup.length && (group[0]?.height ?? 0) > (bestGroup[0]?.height ?? 0))
    ) {
      bestGroup = group;
    }
  }

  const head = bestGroup[0]!;
  const requiredAgreement = Math.max(1, minAgreement);
  const agreed = bestGroup.length >= requiredAgreement;
  const matchingSet = new Set(bestGroup.map((t) => t.server));

  return {
    agreed,
    majorityHeight: head.height,
    majorityHash: head.hash.toLowerCase(),
    matchingServers: bestGroup.map((t) => t.server),
    divergingServers: tips.filter((t) => !matchingSet.has(t.server))
  };
}
