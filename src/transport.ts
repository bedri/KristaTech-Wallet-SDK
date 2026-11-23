import { addressToScriptPubKey, decodeAddress } from './address.js';
import { getNetwork } from './networks.js';
import { classifyScriptPubKey } from './script.js';
import { evaluateTipConsensus, type TipConsensusReport } from './spv.js';
import { deserializeTransaction, getTxid, isUtxoSpendable } from './tx.js';
import type {
  AddressHistoryItem,
  BalanceSummary,
  FeeEstimate,
  MerkleProof,
  NetworkId,
  NetworkParams,
  ScriptType,
  ServerTip,
  Utxo
} from './types.js';
import { equalBytes, hexToBytes, kristaToSatoshis, scriptToScripthash } from './utils/bytes.js';

const MAX_WS_MESSAGE_CHARS = 8 * 1024 * 1024;
const MAX_FEE_RATE_SAT_PER_KB = 10_000_000n; // 0.1 KRISTA/kB hard cap against fee inflation

export function isLoopbackHost(hostname: string): boolean {
  const clean = hostname.trim().toLowerCase();
  return clean === '127.0.0.1' || clean === 'localhost' || clean === '[::1]' || clean === '::1';
}

export function validateElectrumUrl(
  rawUrl: string,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  const net = getNetwork(network);
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid Electrum WebSocket URL: ${rawUrl}`);
  }
  if (!parsed.hostname) {
    throw new Error(`Invalid Electrum host in URL: ${rawUrl}`);
  }
  if (parsed.protocol === 'wss:') {
    return parsed.toString().replace(/\/+$/, '');
  }
  if (parsed.protocol === 'ws:' && net.id === 'regtest' && isLoopbackHost(parsed.hostname)) {
    return parsed.toString().replace(/\/+$/, '');
  }
  throw new Error(
    `Insecure Electrum URL rejected (${parsed.protocol}) on ${net.id}: require wss://${net.id === 'regtest' ? ' or loopback ws://' : ''}`
  );
}

export function validateExplorerApiUrl(
  rawUrl: string,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  const net = getNetwork(network);
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid Explorer API URL: ${rawUrl}`);
  }
  if (!parsed.hostname) {
    throw new Error(`Invalid Explorer API host in URL: ${rawUrl}`);
  }
  const allowed =
    parsed.protocol === 'https:' ||
    (parsed.protocol === 'http:' && net.id === 'regtest' && isLoopbackHost(parsed.hostname));
  if (!allowed) {
    throw new Error(
      `Insecure Explorer API URL rejected (${parsed.protocol}) on ${net.id}: require https://`
    );
  }
  return parsed.toString().replace(/\/+$/, '').replace(/\/api$/i, '');
}

export function sanitizeExplorerBrowserUrl(
  rawUrl: string | undefined | null,
  network: NetworkId | NetworkParams = 'mainnet'
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const net = getNetwork(network);
  try {
    const parsed = new URL(trimmed);
    if (!parsed.hostname) return '';
    if (parsed.protocol === 'https:') {
      return parsed.toString().replace(/\/+$/, '');
    }
    if (parsed.protocol === 'http:' && net.id === 'regtest' && isLoopbackHost(parsed.hostname)) {
      return parsed.toString().replace(/\/+$/, '');
    }
    return '';
  } catch {
    return '';
  }
}

export function verifyUtxoAgainstRawTx(utxo: Utxo, rawTxHex: string): void {
  const rawBytes = hexToBytes(rawTxHex);
  const actualTxid = getTxid(rawBytes);
  if (actualTxid.toLowerCase() !== utxo.txid.toLowerCase()) {
    throw new Error(`UTXO funding txid mismatch: expected ${utxo.txid}, got ${actualTxid}`);
  }
  const tx = deserializeTransaction(rawBytes);
  const out = tx.outputs[utxo.vout];
  if (!out) {
    throw new Error(`UTXO vout ${utxo.vout} missing from funding transaction ${utxo.txid}`);
  }
  if (out.satoshis !== utxo.satoshis) {
    throw new Error(`UTXO value mismatch on ${utxo.txid}:${utxo.vout}`);
  }
  if (!equalBytes(out.scriptPubKey, utxo.scriptPubKey)) {
    throw new Error(`UTXO scriptPubKey mismatch on ${utxo.txid}:${utxo.vout}`);
  }
}

function clampFeeRate(satPerKb: bigint, minRelay: bigint): bigint {
  if (satPerKb < minRelay) return minRelay;
  if (satPerKb > MAX_FEE_RATE_SAT_PER_KB) return MAX_FEE_RATE_SAT_PER_KB;
  return satPerKb;
}

export interface LightWalletTransport {
  readonly name: string;
  getTip(): Promise<ServerTip>;
  getBalance(address: string): Promise<BalanceSummary>;
  listUnspent(address: string): Promise<Utxo[]>;
  getHistory(address: string): Promise<AddressHistoryItem[]>;
  getRawTransaction(txid: string): Promise<string>;
  getMerkleProof(txid: string, blockHeight?: number): Promise<MerkleProof>;
  broadcastTransaction(rawTxHex: string): Promise<string>;
  estimateFee(): Promise<FeeEstimate>;
  close?(): Promise<void>;
}

interface PendingRpcCall {
  resolve: (value: any) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

export interface ElectrumWsOptions {
  url: string;
  network?: NetworkId | NetworkParams;
  clientName?: string;
  protocolVersion?: string;
  timeoutMs?: number;
}

/**
 * Electrum 1.4 JSON-RPC 2.0 WebSocket client (`wss://` / `ws://`) compatible with
 * Node.js 22+ (`globalThis.WebSocket`), Browsers, Chrome MV3, Tauri, and Capacitor.
 */
export class ElectrumWsTransport implements LightWalletTransport {
  readonly name: string;
  readonly network: NetworkParams;
  private readonly url: string;
  private readonly clientName: string;
  private readonly protocolVersion: string;
  private readonly timeoutMs: number;
  private ws: WebSocket | null = null;
  private connectPromise: Promise<void> | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingRpcCall>();
  private headerListeners = new Set<(tip: ServerTip) => void>();
  private scripthashListeners = new Map<string, Set<(statusHash: string | null) => void>>();
  private inFlightListUnspent = new Map<string, Promise<Utxo[]>>();
  private cachedHeight = 0;

  constructor(options: ElectrumWsOptions) {
    this.network = getNetwork(options.network ?? 'mainnet');
    this.url = validateElectrumUrl(options.url, this.network);
    this.name = `electrum:${this.url}`;
    this.clientName = options.clientName ?? 'kristatech-sdk/0.1.0';
    this.protocolVersion = options.protocolVersion ?? '1.4';
    this.timeoutMs = options.timeoutMs ?? 25_000;
  }

  private async ensureConnected(): Promise<void> {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return;
    if (this.connectPromise) return this.connectPromise;

    if (typeof WebSocket === 'undefined') {
      throw new Error('Global WebSocket API is not available in this runtime');
    }

    this.connectPromise = new Promise<void>((resolve, reject) => {
      const socket = new WebSocket(this.url);
      let settled = false;

      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            socket.close();
          } catch {}
          reject(new Error(`Electrum WebSocket connect timeout (${this.url})`));
        }
      }, this.timeoutMs);

      socket.onopen = async () => {
        clearTimeout(timer);
        this.ws = socket;
        try {
          await this.rawCall('server.version', [this.clientName, this.protocolVersion]);
          if (!settled) {
            settled = true;
            resolve();
          }
        } catch (err: any) {
          if (!settled) {
            settled = true;
            reject(err instanceof Error ? err : new Error(String(err)));
          }
        }
      };

      socket.onerror = () => {
        if (!settled) {
          clearTimeout(timer);
          settled = true;
          reject(new Error(`Electrum WebSocket error connecting to ${this.url}`));
        }
      };

      socket.onclose = () => {
        clearTimeout(timer);
        this.ws = null;
        this.connectPromise = null;
        this.inFlightListUnspent.clear();
        for (const [id, entry] of this.pending.entries()) {
          clearTimeout(entry.timer);
          entry.reject(new Error(`Electrum connection closed (${this.url})`));
          this.pending.delete(id);
        }
        if (!settled) {
          settled = true;
          reject(new Error(`Electrum WebSocket closed before handshake (${this.url})`));
        }
      };

      socket.onmessage = (evt) => {
        this.handleMessage(typeof evt.data === 'string' ? evt.data : String(evt.data));
      };
    }).finally(() => {
      this.connectPromise = null;
    });

    return this.connectPromise;
  }

  private handleMessage(raw: string): void {
    if (raw.length > MAX_WS_MESSAGE_CHARS) {
      return;
    }
    const lines = raw.split('\n').map((s) => s.trim()).filter(Boolean);
    for (const line of lines) {
      let msg: any;
      try {
        msg = JSON.parse(line);
      } catch {
        continue;
      }

      if (msg.id !== undefined && msg.id !== null) {
        const entry = this.pending.get(Number(msg.id));
        if (!entry) continue;
        this.pending.delete(Number(msg.id));
        clearTimeout(entry.timer);
        if (msg.error) {
          const errMsg = typeof msg.error === 'string' ? msg.error : msg.error.message ?? JSON.stringify(msg.error);
          entry.reject(new Error(`Electrum RPC error: ${errMsg}`));
        } else {
          entry.resolve(msg.result);
        }
      } else if (msg.method === 'blockchain.headers.subscribe' && Array.isArray(msg.params)) {
        const header = msg.params[0];
        if (header && typeof header.height === 'number') {
          this.cachedHeight = header.height;
          const tip: ServerTip = {
            server: this.url,
            height: header.height,
            hash: String(header.hash ?? '')
          };
          for (const cb of this.headerListeners) cb(tip);
        }
      } else if (msg.method === 'blockchain.scripthash.subscribe' && Array.isArray(msg.params)) {
        const [sh, status] = msg.params as [string, string | null];
        const listeners = this.scripthashListeners.get(sh);
        if (listeners) {
          for (const cb of listeners) cb(status ?? null);
        }
      }
    }
  }

  private rawCall<T = any>(method: string, params: unknown[] = []): Promise<T> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('Electrum WebSocket is not connected'));
    }
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Electrum RPC timeout for ${method}`));
      }, this.timeoutMs);

      this.pending.set(id, { resolve, reject, timer });
      this.ws!.send(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }

  async call<T = any>(method: string, params: unknown[] = []): Promise<T> {
    await this.ensureConnected();
    return this.rawCall<T>(method, params);
  }

  async getTip(): Promise<ServerTip> {
    const res = await this.call<{ height: number; hash?: string; hex?: string }>(
      'blockchain.headers.subscribe'
    );
    this.cachedHeight = res.height;
    return {
      server: this.url,
      height: res.height,
      hash: String(res.hash ?? '')
    };
  }

  async subscribeHeaders(listener: (tip: ServerTip) => void): Promise<() => void> {
    this.headerListeners.add(listener);
    const current = await this.getTip();
    listener(current);
    return () => {
      this.headerListeners.delete(listener);
    };
  }

  async subscribeAddress(
    address: string,
    listener: (statusHash: string | null) => void
  ): Promise<() => void> {
    const sh = decodeAddress(address, this.network).scripthash;
    let set = this.scripthashListeners.get(sh);
    if (!set) {
      set = new Set();
      this.scripthashListeners.set(sh, set);
    }
    set.add(listener);
    const initial = await this.call<string | null>('blockchain.scripthash.subscribe', [sh]);
    listener(initial);
    return () => {
      set?.delete(listener);
    };
  }

  async listUnspent(address: string): Promise<Utxo[]> {
    const decoded = decodeAddress(address, this.network);
    const cacheKey = `${decoded.scripthash}:${decoded.address}`;
    const existing = this.inFlightListUnspent.get(cacheKey);
    if (existing) {
      return existing;
    }

    const promise = (async (): Promise<Utxo[]> => {
      if (this.cachedHeight === 0) {
        await this.getTip().catch(() => {});
      }
      const items = await this.call<
        Array<{
          tx_hash: string;
          tx_pos: number;
          height: number;
          value: number | string;
          script_hex?: string;
          script_type?: ScriptType;
          lock_height?: number | null;
          is_coinbase?: boolean;
          is_coinstake?: boolean;
        }>
      >('blockchain.scripthash.listunspent', [decoded.scripthash]);

      return items.map((item) => {
        const scriptPubKey = item.script_hex ? hexToBytes(item.script_hex) : decoded.scriptPubKey;
        const classified = classifyScriptPubKey(scriptPubKey);
        const confirmations =
          item.height > 0 && this.cachedHeight >= item.height
            ? this.cachedHeight - item.height + 1
            : 0;
        return {
          txid: item.tx_hash,
          vout: item.tx_pos,
          satoshis: BigInt(item.value),
          scriptPubKey,
          scriptType: classified.type !== 'nonstandard' ? classified.type : (item.script_type ?? 'pubkeyhash'),
          address: decoded.address,
          blockHeight: item.height > 0 ? item.height : null,
          confirmations,
          lockHeight: classified.lockHeight ?? item.lock_height ?? null,
          isCoinbase: item.is_coinbase,
          isCoinstake: item.is_coinstake
        };
      });
    })().finally(() => {
      this.inFlightListUnspent.delete(cacheKey);
    });

    this.inFlightListUnspent.set(cacheKey, promise);
    return promise;
  }

  async getBalance(address: string): Promise<BalanceSummary> {
    const decoded = decodeAddress(address, this.network);
    const [tip, rawBal, utxos] = await Promise.all([
      this.getTip(),
      this.call<{ confirmed: number | string; unconfirmed: number | string }>(
        'blockchain.scripthash.get_balance',
        [decoded.scripthash]
      ),
      this.listUnspent(address)
    ]);

    let spendable = 0n;
    let locked = 0n;
    let immature = 0n;
    for (const u of utxos) {
      const st = isUtxoSpendable(u, tip.height, this.network);
      if (st.spendable) spendable += u.satoshis;
      else if (st.reason === 'locked') locked += u.satoshis;
      else immature += u.satoshis;
    }

    return {
      address: decoded.address,
      confirmedSatoshis: BigInt(rawBal.confirmed),
      spendableSatoshis: spendable,
      lockedSatoshis: locked,
      immatureSatoshis: immature,
      unconfirmedSatoshis: BigInt(rawBal.unconfirmed),
      utxoCount: utxos.length,
      currentHeight: tip.height
    };
  }

  async getHistory(address: string): Promise<AddressHistoryItem[]> {
    const decoded = decodeAddress(address, this.network);
    if (this.cachedHeight === 0) {
      await this.getTip().catch(() => {});
    }
    const rows = await this.call<Array<{ tx_hash: string; height: number; fee?: number }>>(
      'blockchain.scripthash.get_history',
      [decoded.scripthash]
    );
    return rows.map((row) => ({
      txid: row.tx_hash,
      height: row.height > 0 ? row.height : null,
      confirmations:
        row.height > 0 && this.cachedHeight >= row.height ? this.cachedHeight - row.height + 1 : 0,
      feeSatoshis: row.fee !== undefined ? BigInt(row.fee) : undefined
    }));
  }

  async getRawTransaction(txid: string): Promise<string> {
    return this.call<string>('blockchain.transaction.get', [txid, false]);
  }

  async getMerkleProof(txid: string, blockHeight?: number): Promise<MerkleProof> {
    const args: unknown[] = blockHeight !== undefined ? [txid, blockHeight] : [txid];
    const res = await this.call<{ block_height: number; merkle: string[]; pos: number }>(
      'blockchain.transaction.get_merkle',
      args
    );
    return {
      txid,
      blockHeight: res.block_height,
      branch: res.merkle,
      pos: res.pos
    };
  }

  async broadcastTransaction(rawTxHex: string): Promise<string> {
    return this.call<string>('blockchain.transaction.broadcast', [rawTxHex]);
  }

  async estimateFee(): Promise<FeeEstimate> {
    const [fastK, stdK, ecoK, relayK] = await Promise.all([
      this.call<number>('blockchain.estimatefee', [1]).catch(() => -1),
      this.call<number>('blockchain.estimatefee', [3]).catch(() => -1),
      this.call<number>('blockchain.estimatefee', [6]).catch(() => -1),
      this.call<number>('blockchain.relayfee').catch(() => 0.0001)
    ]);
    const minRelay =
      typeof relayK === 'number' && Number.isFinite(relayK) && relayK > 0
        ? clampFeeRate(kristaToSatoshis(relayK.toFixed(8)), this.network.minRelayFeePerKb)
        : this.network.minRelayFeePerKb;
    const toSat = (v: number, mult: bigint) =>
      typeof v === 'number' && Number.isFinite(v) && v > 0
        ? clampFeeRate(kristaToSatoshis(v.toFixed(8)), minRelay)
        : clampFeeRate(minRelay * mult, minRelay);

    return {
      fastSatPerKb: toSat(fastK, 2n),
      standardSatPerKb: toSat(stdK, 1n),
      economySatPerKb: toSat(ecoK, 1n),
      minRelaySatPerKb: minRelay,
      source: typeof fastK === 'number' && Number.isFinite(fastK) && fastK > 0 ? 'electrum' : 'relayfee_fallback'
    };
  }

  async close(): Promise<void> {
    this.inFlightListUnspent.clear();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

/**
 * Fallback REST client speaking directly to the KristaTech Explorer API (`/api/...`).
 */
export class ExplorerRestTransport implements LightWalletTransport {
  readonly name: string;
  readonly network: NetworkParams;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;

  constructor(options: {
    baseUrl: string;
    network?: NetworkId | NetworkParams;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  }) {
    this.network = getNetwork(options.network ?? 'mainnet');
    this.baseUrl = validateExplorerApiUrl(options.baseUrl, this.network);
    this.name = `explorer:${this.baseUrl}`;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.timeoutMs = options.timeoutMs ?? 15_000;
  }

  private async requestJson<T>(path: string, init?: RequestInit): Promise<T> {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), this.timeoutMs);
    try {
      const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
        ...init,
        signal: init?.signal ?? ac.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers ?? {})
        }
      });
      const data: any = await res.json().catch(() => null);
      if (!res.ok || !data || data.success === false) {
        const msg =
          (typeof data?.error === 'string' && data.error) ||
          (typeof data?.statusMessage === 'string' && data.statusMessage) ||
          (typeof data?.message === 'string' && data.message) ||
          `HTTP ${res.status} calling ${path}`;
        throw new Error(msg);
      }
      return data as T;
    } finally {
      clearTimeout(timer);
    }
  }

  async getTip(): Promise<ServerTip> {
    const data = await this.requestJson<{
      height: number;
      latestBlocks?: Array<{ height: number; hash: string }>;
    }>('/api/status');
    const latest = data.latestBlocks?.[0];
    return {
      server: this.baseUrl,
      height: data.height ?? latest?.height ?? 0,
      hash: latest?.hash ?? ''
    };
  }

  async getBalance(address: string): Promise<BalanceSummary> {
    const decoded = decodeAddress(address, this.network);
    const [bal, utxos] = await Promise.all([
      this.requestJson<{
        currentHeight: number;
        balanceSatoshis: number;
        spendableSatoshis: number;
        lockedSatoshis: number;
        utxoCount: number;
        unconfirmed?: { delta?: number } | null;
      }>(`/api/address/${encodeURIComponent(decoded.address)}/balance`),
      this.listUnspent(decoded.address)
    ]);

    let immature = 0n;
    for (const u of utxos) {
      const st = isUtxoSpendable(u, bal.currentHeight, this.network);
      if (!st.spendable && st.reason === 'immature') immature += u.satoshis;
    }

    const spendable = BigInt(bal.spendableSatoshis) > immature
      ? BigInt(bal.spendableSatoshis) - immature
      : 0n;

    return {
      address: decoded.address,
      confirmedSatoshis: BigInt(bal.balanceSatoshis),
      spendableSatoshis: spendable,
      lockedSatoshis: BigInt(bal.lockedSatoshis),
      immatureSatoshis: immature,
      unconfirmedSatoshis: kristaToSatoshis(Number(bal.unconfirmed?.delta ?? 0).toFixed(8)),
      utxoCount: bal.utxoCount,
      currentHeight: bal.currentHeight
    };
  }

  async listUnspent(address: string): Promise<Utxo[]> {
    const decoded = decodeAddress(address, this.network);
    const spk = addressToScriptPubKey(decoded.address, this.network);
    const data = await this.requestJson<{
      currentHeight: number;
      utxos: Array<{
        txid: string;
        vout: number;
        satoshis: number;
        scriptType?: ScriptType;
        scriptHex?: string | null;
        lockHeight?: number | null;
        blockHeight?: number | null;
        confirmations?: number;
        isCoinbase?: boolean;
        isCoinstake?: boolean;
      }>;
    }>(`/api/address/${encodeURIComponent(decoded.address)}/utxos?limit=200`);

    return (data.utxos ?? []).map((u) => {
      const scriptPubKey = u.scriptHex ? hexToBytes(u.scriptHex) : spk;
      const classified = classifyScriptPubKey(scriptPubKey);
      return {
        txid: u.txid,
        vout: u.vout,
        satoshis: BigInt(u.satoshis),
        scriptPubKey,
        scriptType: classified.type !== 'nonstandard' ? classified.type : (u.scriptType ?? 'pubkeyhash'),
        address: decoded.address,
        blockHeight: u.blockHeight ?? null,
        confirmations: u.confirmations ?? 0,
        lockHeight: classified.lockHeight ?? u.lockHeight ?? null,
        isCoinbase: u.isCoinbase,
        isCoinstake: u.isCoinstake
      };
    });
  }

  async getHistory(address: string): Promise<AddressHistoryItem[]> {
    const decoded = decodeAddress(address, this.network);
    const data = await this.requestJson<{
      transactions: Array<{
        txid: string;
        blockHeight: number | null;
        confirmations: number;
        time?: number | null;
        txType?: string;
        fee?: number;
        net?: number;
      }>;
    }>(`/api/address/${encodeURIComponent(decoded.address)}/txs?limit=50`);

    return (data.transactions ?? []).map((t) => ({
      txid: t.txid,
      height: t.blockHeight,
      confirmations: t.confirmations,
      time: t.time,
      txType: t.txType,
      feeSatoshis: typeof t.fee === 'number' && Number.isFinite(t.fee) ? BigInt(Math.round(t.fee * 1e8)) : undefined,
      netSatoshis: typeof t.net === 'number' && Number.isFinite(t.net) ? BigInt(Math.round(t.net * 1e8)) : undefined
    }));
  }

  async getRawTransaction(txid: string): Promise<string> {
    const data = await this.requestJson<{ hex?: string | null }>(`/api/tx/${encodeURIComponent(txid)}`);
    if (!data.hex) throw new Error(`Raw transaction hex unavailable for ${txid}`);
    return data.hex;
  }

  async getMerkleProof(txid: string): Promise<MerkleProof> {
    const data = await this.requestJson<{
      txid: string;
      blockHeight: number;
      blockHash?: string;
      merkleRoot?: string;
      branch: string[];
      pos: number;
    }>(`/api/tx/${encodeURIComponent(txid)}/merkle`);
    return {
      txid: data.txid,
      blockHeight: data.blockHeight,
      blockHash: data.blockHash,
      merkleRoot: data.merkleRoot,
      branch: data.branch,
      pos: data.pos
    };
  }

  async broadcastTransaction(rawTxHex: string): Promise<string> {
    const data = await this.requestJson<{ txid: string }>('/api/tx/broadcast', {
      method: 'POST',
      body: JSON.stringify({ hex: rawTxHex })
    });
    return data.txid;
  }

  async estimateFee(): Promise<FeeEstimate> {
    const data = await this.requestJson<{
      source: string;
      minRelay: { kristaPerKb: number };
      tiers: {
        fast: { kristaPerKb: number };
        standard: { kristaPerKb: number };
        economy: { kristaPerKb: number };
      };
    }>('/api/fees');

    const rawMin = data.minRelay?.kristaPerKb;
    const minRelay =
      typeof rawMin === 'number' && Number.isFinite(rawMin) && rawMin > 0
        ? clampFeeRate(kristaToSatoshis(rawMin.toFixed(8)), this.network.minRelayFeePerKb)
        : this.network.minRelayFeePerKb;
    const toSat = (v: unknown, mult: bigint) =>
      typeof v === 'number' && Number.isFinite(v) && v > 0
        ? clampFeeRate(kristaToSatoshis(v.toFixed(8)), minRelay)
        : clampFeeRate(minRelay * mult, minRelay);

    return {
      fastSatPerKb: toSat(data.tiers?.fast?.kristaPerKb, 2n),
      standardSatPerKb: toSat(data.tiers?.standard?.kristaPerKb, 1n),
      economySatPerKb: toSat(data.tiers?.economy?.kristaPerKb, 1n),
      minRelaySatPerKb: minRelay,
      source: data.source
    };
  }
}

/**
 * Coordinates multiple Electrum/Explorer transports with automatic failover and SPV tip consensus checks.
 */
export class FailoverTransport implements LightWalletTransport {
  readonly name = 'failover';

  constructor(private readonly transports: ReadonlyArray<LightWalletTransport>) {
    if (transports.length === 0) {
      throw new Error('FailoverTransport requires at least one transport');
    }
  }

  private async runWithFailover<T>(fn: (t: LightWalletTransport) => Promise<T>): Promise<T> {
    let lastError: unknown = null;
    for (const transport of this.transports) {
      try {
        return await fn(transport);
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError instanceof Error ? lastError : new Error('All transports failed');
  }

  async checkTipConsensus(minAgreement = 2): Promise<TipConsensusReport> {
    const results = await Promise.allSettled(this.transports.map((t) => t.getTip()));
    const tips: ServerTip[] = [];
    for (const r of results) {
      if (r.status === 'fulfilled') tips.push(r.value);
    }
    return evaluateTipConsensus(tips, minAgreement);
  }

  getTip(): Promise<ServerTip> {
    return this.runWithFailover((t) => t.getTip());
  }

  getBalance(address: string): Promise<BalanceSummary> {
    return this.runWithFailover((t) => t.getBalance(address));
  }

  listUnspent(address: string): Promise<Utxo[]> {
    return this.runWithFailover((t) => t.listUnspent(address));
  }

  getHistory(address: string): Promise<AddressHistoryItem[]> {
    return this.runWithFailover((t) => t.getHistory(address));
  }

  getRawTransaction(txid: string): Promise<string> {
    return this.runWithFailover((t) => t.getRawTransaction(txid));
  }

  getMerkleProof(txid: string, blockHeight?: number): Promise<MerkleProof> {
    return this.runWithFailover((t) => t.getMerkleProof(txid, blockHeight));
  }

  broadcastTransaction(rawTxHex: string): Promise<string> {
    return this.runWithFailover((t) => t.broadcastTransaction(rawTxHex));
  }

  estimateFee(): Promise<FeeEstimate> {
    return this.runWithFailover((t) => t.estimateFee());
  }

  async close(): Promise<void> {
    await Promise.allSettled(this.transports.map((t) => t.close?.()));
  }
}

export function deriveAddressScripthash(
  address: string,
  network?: NetworkId | NetworkParams
): string {
  return scriptToScripthash(addressToScriptPubKey(address, network));
}
