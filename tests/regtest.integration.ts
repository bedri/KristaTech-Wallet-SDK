import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import {
  HDWallet,
  bip38Decrypt,
  bip38Encrypt,
  buildAndSignTransaction,
  buildCltvTimelockScript,
  bytesToHex,
  createPsbt,
  decodePsbt,
  encodePsbtBase64,
  extractTransactionFromPsbt,
  finalizePsbt,
  kristaToSatoshis,
  serializeTransaction,
  signMessage,
  signPsbtInput,
  utf8ToBytes,
  verifyMessage
} from '../dist/index.js';
import type { SignableUtxo, Transaction } from '../dist/index.js';

const KRISTATECHD_BIN =
  process.env.KRISTATECHD_BIN ?? '/home/bedri/Coin-Projects/KristaTech-KRISTA/src/kristatechd';
const RPC_USER = 'sdktest';
const RPC_PASS = 'sdkpass';
const TEST_MNEMONIC =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

interface RpcVout {
  value: number;
  n: number;
  scriptPubKey: {
    hex: string;
    type?: string;
    addresses?: string[];
  };
}

interface RpcRawTx {
  txid: string;
  hex: string;
  confirmations?: number;
  vout: RpcVout[];
}

function allocatePort(host = '127.0.0.1'): Promise<{ port: number; server: net.Server }> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, host, () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('Failed to bind ephemeral TCP port'));
        return;
      }
      resolve({ port: addr.port, server });
    });
  });
}

async function allocateTwoFreePorts(): Promise<[number, number]> {
  const first = await allocatePort();
  const second = await allocatePort();
  await Promise.all([
    new Promise<void>((res) => first.server.close(() => res())),
    new Promise<void>((res) => second.server.close(() => res()))
  ]);
  return [first.port, second.port];
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function rpcCall<T = unknown>(
  rpcPort: number,
  method: string,
  params: unknown[] = []
): Promise<T> {
  const auth = Buffer.from(`${RPC_USER}:${RPC_PASS}`, 'utf8').toString('base64');
  const res = await fetch(`http://127.0.0.1:${rpcPort}/`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      jsonrpc: '1.0',
      id: `${method}-${Date.now()}`,
      method,
      params
    })
  });
  const body = (await res.json()) as {
    result?: T;
    error?: { code: number; message: string } | null;
  };
  if (body.error) {
    throw new Error(`RPC ${method} error (${body.error.code}): ${body.error.message}`);
  }
  if (!res.ok) {
    throw new Error(`RPC ${method} HTTP ${res.status}`);
  }
  return body.result as T;
}

describe('KRISTA Regtest Live Integration (@kristatech/sdk <-> kristatechd)', () => {
  let dataDir = '';
  let rpcPort = 0;
  let daemon: ChildProcess | null = null;
  let stderrLog = '';

  const rpc = <T = unknown>(method: string, params: unknown[] = []): Promise<T> =>
    rpcCall<T>(rpcPort, method, params);

  const findVoutForAddress = (tx: RpcRawTx, address: string): RpcVout => {
    const match = tx.vout.find((v) => v.scriptPubKey.addresses?.includes(address));
    assert.ok(match, `Output for address ${address} not found in tx ${tx.txid}`);
    return match;
  };

  const cleanupSync = () => {
    if (daemon && daemon.exitCode === null) {
      try {
        daemon.kill('SIGKILL');
      } catch {
        // ignore
      }
    }
    if (dataDir && fs.existsSync(dataDir)) {
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
  };

  before(async () => {
    assert.ok(fs.existsSync(KRISTATECHD_BIN), `Missing daemon binary at ${KRISTATECHD_BIN}`);

    const [p2pPort, allocatedRpcPort] = await allocateTwoFreePorts();
    rpcPort = allocatedRpcPort;
    dataDir = fs.mkdtempSync(path.join('/tmp', 'krista-sdk-regtest-'));
    // Empty local conf inside ephemeral dataDir prevents accidental reads from ~/.kristatech
    fs.writeFileSync(path.join(dataDir, 'kristatech.conf'), '', 'utf8');

    process.on('exit', cleanupSync);

    daemon = spawn(
      KRISTATECHD_BIN,
      [
        '-regtest',
        `-datadir=${dataDir}`,
        '-server=1',
        '-listen=0',
        '-txindex=1',
        `-port=${p2pPort}`,
        `-rpcport=${rpcPort}`,
        '-rpcbind=127.0.0.1',
        '-rpcallowip=127.0.0.1',
        `-rpcuser=${RPC_USER}`,
        `-rpcpassword=${RPC_PASS}`,
        '-fallbackfee=0.0001',
        '-printtoconsole=0'
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    );

    daemon.stderr?.on('data', (chunk: Buffer) => {
      stderrLog += chunk.toString('utf8');
    });

    const deadline = Date.now() + 30_000;
    let ready = false;
    while (Date.now() < deadline) {
      if (daemon.exitCode !== null) {
        throw new Error(
          `kristatechd exited early with code ${daemon.exitCode}: ${stderrLog.slice(0, 500)}`
        );
      }
      try {
        const info = await rpc<{ chain: string; blocks: number }>('getblockchaininfo');
        if (info.chain === 'regtest') {
          ready = true;
          break;
        }
      } catch {
        // Still booting / loading index
      }
      await sleep(200);
    }
    assert.ok(ready, `Timed out waiting for regtest kristatechd RPC (${stderrLog.slice(0, 500)})`);

    // Generate 110 classic PoW blocks (< UPGRADE_ADAM=200 on regtest, maturity=10)
    await rpc<string[]>('generate', [110]);
    const height = await rpc<number>('getblockcount');
    assert.ok(height >= 110);
  });

  after(async () => {
    process.removeListener('exit', cleanupSync);
    if (daemon && daemon.exitCode === null) {
      try {
        await rpc('stop');
      } catch {
        // ignore if already closing
      }
      const stopDeadline = Date.now() + 10_000;
      while (daemon.exitCode === null && Date.now() < stopDeadline) {
        await sleep(100);
      }
      if (daemon.exitCode === null) {
        daemon.kill('SIGTERM');
        await sleep(500);
      }
      if (daemon.exitCode === null) {
        daemon.kill('SIGKILL');
      }
    }
    if (dataDir && fs.existsSync(dataDir)) {
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
  });

  it('A: validates addresses & cross-verifies message signing with kristatechd', async () => {
    const wallet = HDWallet.fromMnemonic(TEST_MNEMONIC, 'regtest');
    const kP2pkh = wallet.deriveP2pkh(0);
    const kTap = wallet.deriveTaproot(0);

    const valP2pkh = await rpc<{ isvalid: boolean }>('validateaddress', [kP2pkh.address]);
    const valTap = await rpc<{ isvalid: boolean }>('validateaddress', [kTap.address]);
    assert.equal(valP2pkh.isvalid, true);
    assert.equal(valTap.isvalid, true);

    const msg = 'KRISTA Light SDK Regtest Message #1';
    const sdkSig = signMessage(msg, kP2pkh.privateKey, true, 'regtest');
    const coreVerified = await rpc<boolean>('verifymessage', [kP2pkh.address, sdkSig, msg]);
    assert.equal(coreVerified, true);

    const coreAddr = await rpc<string>('getnewaddress');
    const coreSig = await rpc<string>('signmessage', [coreAddr, 'Core Daemon Signed Message']);
    assert.equal(verifyMessage('Core Daemon Signed Message', coreSig, coreAddr, 'regtest'), true);
    assert.equal(verifyMessage('Tampered Message', coreSig, coreAddr, 'regtest'), false);
  });

  it('B: funds BIP44 P2PKH address, builds/signs TX in SDK, broadcasts & confirms', async () => {
    const wallet = HDWallet.fromMnemonic(TEST_MNEMONIC, 'regtest');
    const src = wallet.deriveP2pkh(1);
    const dest = wallet.deriveP2pkh(2);
    const change = wallet.deriveP2pkh(3);

    const fundTxid = await rpc<string>('sendtoaddress', [src.address, 50]);
    await rpc('generate', [1]);

    const rawFund = await rpc<RpcRawTx>('getrawtransaction', [fundTxid, true]);
    const vout = findVoutForAddress(rawFund, src.address);
    const height = await rpc<number>('getblockcount');

    const utxo: SignableUtxo = {
      txid: fundTxid,
      vout: vout.n,
      satoshis: kristaToSatoshis(vout.value.toFixed(8)),
      scriptPubKey: Uint8Array.from(Buffer.from(vout.scriptPubKey.hex, 'hex')),
      scriptType: 'pubkeyhash',
      confirmations: rawFund.confirmations ?? 1,
      privateKey: src.privateKey
    };

    const signed = buildAndSignTransaction({
      network: 'regtest',
      utxos: [utxo],
      destinations: [{ address: dest.address, satoshis: kristaToSatoshis('15') }],
      changeAddress: change.address,
      currentHeight: height
    });

    const sentTxid = await rpc<string>('sendrawtransaction', [signed.hex]);
    assert.equal(sentTxid, signed.txid);

    await rpc('generate', [1]);
    const confirmed = await rpc<RpcRawTx>('getrawtransaction', [sentTxid, true]);
    assert.ok((confirmed.confirmations ?? 0) >= 1);
    const destOut = findVoutForAddress(confirmed, dest.address);
    assert.equal(kristaToSatoshis(destOut.value.toFixed(8)), kristaToSatoshis('15'));
  });

  it('C: enforces PoL TX_CLTV_TIMELOCK before lockHeight and spends cleanly after lockHeight', async () => {
    const wallet = HDWallet.fromMnemonic(TEST_MNEMONIC, 'regtest');
    const funder = wallet.deriveP2pkh(4);
    const lockedOwner = wallet.deriveP2pkh(5);
    const dest = wallet.deriveP2pkh(6);

    const fundTxid = await rpc<string>('sendtoaddress', [funder.address, 40]);
    await rpc('generate', [1]);

    const rawFund = await rpc<RpcRawTx>('getrawtransaction', [fundTxid, true]);
    const fundVout = findVoutForAddress(rawFund, funder.address);
    const startHeight = await rpc<number>('getblockcount');
    const lockHeight = startHeight + 5;

    const cltvScript = buildCltvTimelockScript(lockHeight, lockedOwner.pubkeyHash);
    const createCltvTx = buildAndSignTransaction({
      network: 'regtest',
      utxos: [
        {
          txid: fundTxid,
          vout: fundVout.n,
          satoshis: kristaToSatoshis(fundVout.value.toFixed(8)),
          scriptPubKey: funder.scriptPubKey,
          scriptType: 'pubkeyhash',
          confirmations: 1,
          privateKey: funder.privateKey
        }
      ],
      destinations: [{ scriptPubKey: cltvScript, satoshis: kristaToSatoshis('25') }],
      changeAddress: funder.address,
      currentHeight: startHeight
    });

    const cltvTxid = await rpc<string>('sendrawtransaction', [createCltvTx.hex]);
    await rpc('generate', [1]);

    const tipBeforeUnlock = await rpc<number>('getblockcount');
    assert.ok(tipBeforeUnlock < lockHeight);

    const cltvRaw = await rpc<RpcRawTx>('getrawtransaction', [cltvTxid, true]);
    const cltvVout = cltvRaw.vout[0]!;
    assert.equal(cltvVout.scriptPubKey.type, 'cltv_timelock');

    const cltvUtxo: SignableUtxo = {
      txid: cltvTxid,
      vout: cltvVout.n,
      satoshis: kristaToSatoshis(cltvVout.value.toFixed(8)),
      scriptPubKey: Uint8Array.from(Buffer.from(cltvVout.scriptPubKey.hex, 'hex')),
      scriptType: 'cltv_timelock',
      lockHeight,
      confirmations: 1,
      privateKey: lockedOwner.privateKey
    };

    // 1) SDK guard refuses spending locked UTXO locally
    assert.throws(
      () =>
        buildAndSignTransaction({
          network: 'regtest',
          utxos: [cltvUtxo],
          destinations: [{ address: dest.address, satoshis: kristaToSatoshis('10') }],
          changeAddress: dest.address,
          currentHeight: tipBeforeUnlock
        }),
      /No spendable UTXOs available/
    );

    // 2) Forcing lock bypass locally still gets rejected by node consensus before lockHeight
    const prematureTx = buildAndSignTransaction({
      network: 'regtest',
      utxos: [cltvUtxo],
      destinations: [{ address: dest.address, satoshis: kristaToSatoshis('10') }],
      changeAddress: dest.address,
      currentHeight: tipBeforeUnlock,
      ignoreLockCheck: true
    });
    await assert.rejects(() => rpc('sendrawtransaction', [prematureTx.hex]));

    // 3) Advance chain past lockHeight and spend cleanly
    const blocksNeeded = lockHeight - tipBeforeUnlock + 1;
    await rpc('generate', [blocksNeeded]);
    const tipUnlocked = await rpc<number>('getblockcount');
    assert.ok(tipUnlocked >= lockHeight);

    const unlockedSpend = buildAndSignTransaction({
      network: 'regtest',
      utxos: [{ ...cltvUtxo, confirmations: 1 + blocksNeeded }],
      destinations: [{ address: dest.address, satoshis: kristaToSatoshis('10') }],
      changeAddress: dest.address,
      currentHeight: tipUnlocked
    });
    const spendTxid = await rpc<string>('sendrawtransaction', [unlockedSpend.hex]);
    await rpc('generate', [1]);

    const confirmedSpend = await rpc<RpcRawTx>('getrawtransaction', [spendTxid, true]);
    assert.ok((confirmedSpend.confirmations ?? 0) >= 1);
  });

  it('D: funds Bech32m Taproot (ktrt1p...) output and spends via BIP341 Schnorr key-path', async () => {
    const wallet = HDWallet.fromMnemonic(TEST_MNEMONIC, 'regtest');
    const tapSrc = wallet.deriveTaproot(0);
    const dest = wallet.deriveTaproot(1);

    const fundTxid = await rpc<string>('sendtoaddress', [tapSrc.address, 30]);
    await rpc('generate', [1]);

    const rawFund = await rpc<RpcRawTx>('getrawtransaction', [fundTxid, true]);
    const vout = findVoutForAddress(rawFund, tapSrc.address);
    assert.equal(vout.scriptPubKey.type, 'witness_v1_taproot');
    const height = await rpc<number>('getblockcount');

    const signed = buildAndSignTransaction({
      network: 'regtest',
      utxos: [
        {
          txid: fundTxid,
          vout: vout.n,
          satoshis: kristaToSatoshis(vout.value.toFixed(8)),
          scriptPubKey: Uint8Array.from(Buffer.from(vout.scriptPubKey.hex, 'hex')),
          scriptType: 'witness_v1_taproot',
          confirmations: 1,
          privateKey: tapSrc.privateKey,
          isTweakedKey: false
        }
      ],
      destinations: [{ address: dest.address, satoshis: kristaToSatoshis('12.5') }],
      changeAddress: tapSrc.address,
      currentHeight: height
    });

    const sentTxid = await rpc<string>('sendrawtransaction', [signed.hex]);
    await rpc('generate', [1]);

    const confirmed = await rpc<RpcRawTx>('getrawtransaction', [sentTxid, true]);
    assert.ok((confirmed.confirmations ?? 0) >= 1);
    const out = findVoutForAddress(confirmed, dest.address);
    assert.equal(kristaToSatoshis(out.value.toFixed(8)), kristaToSatoshis('12.5'));
  });

  it('E: creates BIP174 PSBT decodable by kristatechd decodepsbt, signs, finalizes & confirms', async () => {
    const wallet = HDWallet.fromMnemonic(TEST_MNEMONIC, 'regtest');
    const signer = wallet.deriveP2pkh(7);
    const recipient = wallet.deriveP2pkh(8);

    const fundTxid = await rpc<string>('sendtoaddress', [signer.address, 25]);
    await rpc('generate', [1]);
    const rawFund = await rpc<RpcRawTx>('getrawtransaction', [fundTxid, true]);
    const fundVout = findVoutForAddress(rawFund, signer.address);
    const inputSats = kristaToSatoshis(fundVout.value.toFixed(8));
    const feeSats = 100_000n;
    const sendSats = inputSats - feeSats;

    const unsignedTx: Transaction = {
      version: 1,
      inputs: [
        {
          txid: fundTxid,
          vout: fundVout.n,
          scriptSig: new Uint8Array(0),
          sequence: 0xffffffff
        }
      ],
      outputs: [
        {
          satoshis: sendSats,
          scriptPubKey: recipient.scriptPubKey
        }
      ],
      locktime: 0
    };

    const psbt = createPsbt(unsignedTx, [
      {
        witnessUtxo: {
          satoshis: inputSats,
          scriptPubKey: signer.scriptPubKey
        }
      }
    ]);
    const psbtB64 = encodePsbtBase64(psbt);

    // Core daemon must decode SDK PSBT cleanly
    const decodedCore = await rpc<{ tx: { vout: Array<{ value: number }> } }>('decodepsbt', [psbtB64]);
    assert.equal(decodedCore.tx.vout.length, 1);

    const decodedSdk = decodePsbt(psbtB64);
    signPsbtInput(decodedSdk, 0, signer.privateKey);
    finalizePsbt(decodedSdk);

    const finalTx = extractTransactionFromPsbt(decodedSdk);
    const hex = bytesToHex(serializeTransaction(finalTx));
    const sentTxid = await rpc<string>('sendrawtransaction', [hex]);
    await rpc('generate', [1]);

    const confirmed = await rpc<RpcRawTx>('getrawtransaction', [sentTxid, true]);
    assert.ok((confirmed.confirmations ?? 0) >= 1);
  });

  it('F: broadcasts OP_RETURN transaction meeting KRISTA MAX_OP_RETURN_RELAY policy & confirms', async () => {
    const wallet = HDWallet.fromMnemonic(TEST_MNEMONIC, 'regtest');
    const sender = wallet.deriveP2pkh(9);
    const change = wallet.deriveP2pkh(10);

    const fundTxid = await rpc<string>('sendtoaddress', [sender.address, 20]);
    await rpc('generate', [1]);
    const rawFund = await rpc<RpcRawTx>('getrawtransaction', [fundTxid, true]);
    const fundVout = findVoutForAddress(rawFund, sender.address);
    const height = await rpc<number>('getblockcount');

    const signed = buildAndSignTransaction({
      network: 'regtest',
      utxos: [
        {
          txid: fundTxid,
          vout: fundVout.n,
          satoshis: kristaToSatoshis(fundVout.value.toFixed(8)),
          scriptPubKey: sender.scriptPubKey,
          scriptType: 'pubkeyhash',
          confirmations: 1,
          privateKey: sender.privateKey
        }
      ],
      destinations: [{ address: change.address, satoshis: kristaToSatoshis('5') }],
      changeAddress: change.address,
      opReturnData: utf8ToBytes('KRISTA-SDK-REGTEST'),
      currentHeight: height
    });

    assert.equal(signed.hasOpReturn, true);
    const sentTxid = await rpc<string>('sendrawtransaction', [signed.hex]);
    await rpc('generate', [1]);

    const confirmed = await rpc<RpcRawTx>('getrawtransaction', [sentTxid, true]);
    assert.ok((confirmed.confirmations ?? 0) >= 1);
    assert.ok(confirmed.vout.some((o) => o.scriptPubKey.type === 'nulldata'));
  });

  it('G: round-trips BIP38 encryption/decryption between SDK and kristatechd RPC', async () => {
    // 1) Daemon encrypts -> SDK decrypts
    const coreAddr = await rpc<string>('getnewaddress');
    const coreWif = await rpc<string>('dumpprivkey', [coreAddr]);
    const coreEnc = await rpc<{ Addess?: string; Address?: string; 'Encrypted Key': string }>(
      'bip38encrypt',
      [coreAddr, 'core-bip38-pass']
    );
    const encKeyFromCore = coreEnc['Encrypted Key'];
    assert.ok(encKeyFromCore.startsWith('6P'));

    const sdkDecrypted = bip38Decrypt(encKeyFromCore, 'core-bip38-pass', 'regtest');
    assert.equal(sdkDecrypted.address, coreAddr);
    assert.equal(sdkDecrypted.wif, coreWif);

    // 2) SDK encrypts -> Daemon decrypts
    const wallet = HDWallet.fromMnemonic(TEST_MNEMONIC, 'regtest');
    const sdkKey = wallet.deriveP2pkh(11);
    const sdkEnc = bip38Encrypt(sdkKey.privateKey, 'sdk-bip38-pass', 'regtest', true);
    assert.ok(sdkEnc.startsWith('6P'));

    const coreDec = await rpc<{ privatekey: string; Address: string }>('bip38decrypt', [
      sdkEnc,
      'sdk-bip38-pass'
    ]);
    assert.equal(coreDec.Address, sdkKey.address);
    assert.equal(coreDec.privatekey, bytesToHex(sdkKey.privateKey));
  });
});
