import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HDWallet,
  KRISTA_GLOSSARY,
  KRISTA_MAINNET,
  OP,
  SATOSHIS_PER_KRISTA,
  SIGHASH_NONE,
  buildAndSignTransaction,
  buildCltvTimelockScript,
  buildP2pkhScript,
  bytesToHex,
  classifyScriptPubKey,
  combinePsbts,
  computeBlockMerkleRoot,
  computeMerkleRootFromBranch,
  concatBytes,
  createPsbt,
  decodePsbt,
  deserializeTransaction,
  encodePsbtBase64,
  estimateMinRelayFee,
  evaluateTipConsensus,
  extractTransactionFromPsbt,
  finalizePsbt,
  getGlossaryTerm,
  getPsbtInputUtxo,
  getSimpleScriptLabel,
  getTxid,
  hash160,
  inspectPsbtSummary,
  kristaToSatoshis,
  partitionUtxos,
  pushData,
  sanitizeExplorerBrowserUrl,
  satoshisToKrista,
  searchGlossary,
  serializeTransaction,
  signPsbtInput,
  utf8ToBytes,
  validateElectrumUrl,
  validateExplorerApiUrl,
  verifyMerkleProof,
  verifyUtxoAgainstRawTx
} from '../dist/index.js';
import type { SignableUtxo, Utxo } from '../dist/index.js';

describe('Transactions, Locked UTXO Guard, PSBT, SPV & Glossary', () => {
  it('protects locked (Coin-Lock, PoW-Lock, PoL CLTV) and immature UTXOs during spendable partitioning', () => {
    const wallet = HDWallet.fromMnemonic(
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'mainnet'
    );
    const k0 = wallet.deriveP2pkh(0);
    const pkh = hash160(k0.publicKey);
    const cltvLocked = buildCltvTimelockScript(6000, pkh);
    const p2pkh = buildP2pkhScript(pkh);

    const utxos: Utxo[] = [
      {
        txid: 'aa'.repeat(32),
        vout: 0,
        satoshis: 100n * SATOSHIS_PER_KRISTA,
        scriptPubKey: p2pkh,
        scriptType: 'pubkeyhash',
        confirmations: 10
      },
      {
        txid: 'bb'.repeat(32),
        vout: 0,
        satoshis: 250n * SATOSHIS_PER_KRISTA,
        scriptPubKey: p2pkh,
        scriptType: 'adam_coinlock',
        lockHeight: 7000,
        confirmations: 500
      },
      {
        txid: 'cc'.repeat(32),
        vout: 0,
        satoshis: 10n * SATOSHIS_PER_KRISTA,
        scriptPubKey: p2pkh,
        scriptType: 'adam_powlock',
        lockHeight: 7000,
        confirmations: 500
      },
      {
        txid: 'dd'.repeat(32),
        vout: 0,
        satoshis: 50n * SATOSHIS_PER_KRISTA,
        scriptPubKey: cltvLocked,
        scriptType: 'cltv_timelock',
        lockHeight: 6000,
        confirmations: 200
      },
      {
        txid: 'ee'.repeat(32),
        vout: 0,
        satoshis: 17n * SATOSHIS_PER_KRISTA,
        scriptPubKey: p2pkh,
        scriptType: 'pubkeyhash',
        confirmations: 50,
        isCoinbase: true
      }
    ];

    const at5500 = partitionUtxos(utxos, 5500, 'mainnet');
    assert.equal(at5500.spendable.length, 1);
    assert.equal(at5500.locked.length, 3);
    assert.equal(at5500.immature.length, 1);

    const at6000 = partitionUtxos(utxos, 6000, 'mainnet');
    assert.equal(at6000.spendable.length, 2); // CLTV unlocked at 6000!
    assert.equal(at6000.locked.length, 2);

    assert.equal(classifyScriptPubKey(cltvLocked).type, 'cltv_timelock');
    assert.equal(classifyScriptPubKey(cltvLocked).lockHeight, 6000);
  });

  it('classifies Core V4 BLS-pinned (13/17-token) and legacy (10/14-token) adam_coinlock / adam_powlock scripts and rejects malformed prefixes', () => {
    assert.equal(OP.OP_2DROP, 0x6d);

    const wallet = HDWallet.fromMnemonic(
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'mainnet'
    );
    const k0 = wallet.deriveP2pkh(0);
    const ownerHash = hash160(k0.publicKey);
    const lockHeight = 7000;
    const cltvTail = buildCltvTimelockScript(lockHeight, ownerHash);

    const legacyCoinlock = concatBytes(
      pushData(k0.publicKey),
      new Uint8Array([OP.OP_DROP]),
      cltvTail
    );
    const legacyPowlock = concatBytes(
      pushData(new Uint8Array(8).fill(0x01)),
      pushData(new Uint8Array(32).fill(0x22)),
      pushData(k0.publicKey),
      new Uint8Array([OP.OP_DROP, OP.OP_DROP, OP.OP_DROP]),
      cltvTail
    );

    const blsPubKey48 = new Uint8Array(48).fill(0xab);
    const blsPoP96 = new Uint8Array(96).fill(0xcd);
    const v4Prefix = concatBytes(
      pushData(blsPubKey48),
      pushData(blsPoP96),
      new Uint8Array([OP.OP_2DROP])
    );

    const v4Coinlock = concatBytes(v4Prefix, legacyCoinlock);
    const v4Powlock = concatBytes(v4Prefix, legacyPowlock);

    const clsLegacyCoin = classifyScriptPubKey(legacyCoinlock);
    assert.equal(clsLegacyCoin.type, 'adam_coinlock');
    assert.equal(clsLegacyCoin.lockHeight, lockHeight);
    assert.equal(bytesToHex(clsLegacyCoin.hash!), bytesToHex(ownerHash));

    const clsV4Coin = classifyScriptPubKey(v4Coinlock);
    assert.equal(clsV4Coin.type, 'adam_coinlock');
    assert.equal(clsV4Coin.lockHeight, lockHeight);
    assert.equal(bytesToHex(clsV4Coin.hash!), bytesToHex(ownerHash));

    const clsLegacyPow = classifyScriptPubKey(legacyPowlock);
    assert.equal(clsLegacyPow.type, 'adam_powlock');
    assert.equal(clsLegacyPow.lockHeight, lockHeight);
    assert.equal(bytesToHex(clsLegacyPow.hash!), bytesToHex(ownerHash));

    const clsV4Pow = classifyScriptPubKey(v4Powlock);
    assert.equal(clsV4Pow.type, 'adam_powlock');
    assert.equal(clsV4Pow.lockHeight, lockHeight);
    assert.equal(bytesToHex(clsV4Pow.hash!), bytesToHex(ownerHash));

    // Malformed BLS prefix lengths (47B pubkey or 95B PoP) or wrong drop opcode must stay nonstandard
    const badPkPrefix = concatBytes(
      pushData(new Uint8Array(47).fill(0xab)),
      pushData(blsPoP96),
      new Uint8Array([OP.OP_2DROP])
    );
    const badPopPrefix = concatBytes(
      pushData(blsPubKey48),
      pushData(new Uint8Array(95).fill(0xcd)),
      new Uint8Array([OP.OP_2DROP])
    );
    const badOpPrefix = concatBytes(
      pushData(blsPubKey48),
      pushData(blsPoP96),
      new Uint8Array([OP.OP_DROP])
    );

    assert.equal(classifyScriptPubKey(concatBytes(badPkPrefix, legacyCoinlock)).type, 'nonstandard');
    assert.equal(classifyScriptPubKey(concatBytes(badPopPrefix, legacyCoinlock)).type, 'nonstandard');
    assert.equal(classifyScriptPubKey(concatBytes(badPkPrefix, legacyPowlock)).type, 'nonstandard');
    assert.equal(classifyScriptPubKey(concatBytes(badPopPrefix, legacyPowlock)).type, 'nonstandard');
    assert.equal(classifyScriptPubKey(concatBytes(badOpPrefix, legacyCoinlock)).type, 'nonstandard');
    assert.equal(classifyScriptPubKey(concatBytes(v4Prefix, cltvTail)).type, 'nonstandard');

    // Also verify partitionUtxos detects V4 BLS-pinned lock height directly from scriptPubKey
    const v4Utxos: Utxo[] = [
      {
        txid: 'f1'.repeat(32),
        vout: 0,
        satoshis: 100n * SATOSHIS_PER_KRISTA,
        scriptPubKey: v4Coinlock,
        confirmations: 50
      },
      {
        txid: 'f2'.repeat(32),
        vout: 0,
        satoshis: 10n * SATOSHIS_PER_KRISTA,
        scriptPubKey: v4Powlock,
        confirmations: 50
      }
    ];
    assert.equal(partitionUtxos(v4Utxos, 6999, 'mainnet').locked.length, 2);
    assert.equal(partitionUtxos(v4Utxos, 7000, 'mainnet').spendable.length, 2);

    wallet.wipe();
  });

  it('builds & signs P2PKH TX, enforces 80B OP_RETURN limit / standard fee, and refuses locked-only sends', () => {
    const wallet = HDWallet.fromMnemonic(
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'mainnet'
    );
    const k0 = wallet.deriveP2pkh(0);
    const k1 = wallet.deriveP2pkh(1);
    const k2 = wallet.deriveP2pkh(2);

    const utxos: SignableUtxo[] = [
      {
        txid: '11'.repeat(32),
        vout: 0,
        satoshis: kristaToSatoshis('50'),
        scriptPubKey: k0.scriptPubKey,
        scriptType: 'pubkeyhash',
        confirmations: 120,
        privateKey: k0.privateKey
      },
      {
        txid: '22'.repeat(32),
        vout: 1,
        satoshis: kristaToSatoshis('250'),
        scriptPubKey: buildCltvTimelockScript(99999, hash160(k0.publicKey)),
        scriptType: 'cltv_timelock',
        lockHeight: 99999,
        confirmations: 500,
        privateKey: k0.privateKey
      }
    ];

    const signed = buildAndSignTransaction({
      network: 'mainnet',
      utxos,
      destinations: [{ address: k1.address, satoshis: kristaToSatoshis('12.5') }],
      changeAddress: k2.address,
      currentHeight: 5000
    });

    assert.equal(signed.tx.inputs.length, 1);
    assert.equal(signed.tx.inputs[0]!.txid, '11'.repeat(32)); // locked UTXO skipped
    assert.ok(signed.feeSatoshis >= estimateMinRelayFee(signed.size, false, 'mainnet'));
    assert.equal(satoshisToKrista(signed.inputSumSatoshis - signed.outputSumSatoshis), satoshisToKrista(signed.feeSatoshis));

    const roundTrip = deserializeTransaction(signed.raw);
    assert.equal(getTxid(roundTrip), signed.txid);
    assert.equal(bytesToHex(serializeTransaction(roundTrip)), signed.hex);

    // OP_RETURN transaction applies standard 1x fee multiplier and enforces 80-byte payload limit
    const opRetTx = buildAndSignTransaction({
      network: 'mainnet',
      utxos,
      destinations: [{ address: k1.address, satoshis: kristaToSatoshis('5') }],
      changeAddress: k2.address,
      currentHeight: 5000,
      opReturnData: utf8ToBytes('KRISTA-NOTE-1')
    });
    assert.equal(opRetTx.hasOpReturn, true);
    assert.equal(KRISTA_MAINNET.opReturnFeeMultiplier, 1n);
    assert.equal(KRISTA_MAINNET.maxOpReturnBytes, 80);
    assert.ok(opRetTx.feeSatoshis >= estimateMinRelayFee(opRetTx.size, true, 'mainnet'));
    assert.ok(opRetTx.feeSatoshis < KRISTA_MAINNET.minRelayFeePerKb * 10n);
    assert.throws(() =>
      buildAndSignTransaction({
        network: 'mainnet',
        utxos,
        destinations: [{ address: k1.address, satoshis: kristaToSatoshis('5') }],
        changeAddress: k2.address,
        currentHeight: 5000,
        opReturnData: new Uint8Array(81)
      })
    );

    // Locked-only UTXO pool fails cleanly
    assert.throws(() =>
      buildAndSignTransaction({
        network: 'mainnet',
        utxos: [utxos[1]!],
        destinations: [{ address: k1.address, satoshis: kristaToSatoshis('1') }],
        changeAddress: k2.address,
        currentHeight: 5000
      })
    );
  });

  it('creates, encodes, signs, combines, finalizes and extracts BIP174 PSBT (P2PKH + Taproot)', () => {
    const wallet = HDWallet.fromMnemonic(
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'mainnet'
    );
    const p2pkhKey = wallet.deriveP2pkh(0);
    const tapKey = wallet.deriveTaproot(0);
    const dest = wallet.deriveP2pkh(5);

    const unsignedTx = {
      version: 1,
      inputs: [
        { txid: 'aa'.repeat(32), vout: 0, scriptSig: new Uint8Array(0), sequence: 0xffff_ffff },
        { txid: 'bb'.repeat(32), vout: 1, scriptSig: new Uint8Array(0), sequence: 0xffff_ffff }
      ],
      outputs: [{ satoshis: kristaToSatoshis('19.99'), scriptPubKey: dest.scriptPubKey }],
      locktime: 0
    };

    const psbt = createPsbt(unsignedTx, [
      { witnessUtxo: { satoshis: kristaToSatoshis('10'), scriptPubKey: p2pkhKey.scriptPubKey } },
      {
        witnessUtxo: { satoshis: kristaToSatoshis('10'), scriptPubKey: tapKey.scriptPubKey },
        tapInternalKey: tapKey.internalPubkey
      }
    ]);

    const b64 = encodePsbtBase64(psbt);
    const psbtA = decodePsbt(b64);
    const psbtB = decodePsbt(b64);

    signPsbtInput(psbtA, 0, p2pkhKey.privateKey);
    signPsbtInput(psbtB, 1, tapKey.privateKey);

    const combined = combinePsbts([psbtA, psbtB]);
    assert.equal(finalizePsbt(combined), true);
    const extracted = extractTransactionFromPsbt(combined);
    assert.ok(extracted.inputs[0]!.scriptSig.length > 90);
    assert.equal(extracted.inputs[1]!.scriptSig.length, 65); // push 0x40 + 64B Schnorr sig
  });

  it('verifies SPV Merkle branches and multi-server tip consensus', () => {
    const txids = ['11'.repeat(32), '22'.repeat(32), '33'.repeat(32)];
    const root = computeBlockMerkleRoot(txids);
    // For 3 txs: level0 = [h1, h2, h3] -> pair(h1, h2), pair(h3, h3) -> root = hash(h12, h33)
    const h12 = computeBlockMerkleRoot([txids[0]!, txids[1]!]);
    const h33 = computeBlockMerkleRoot([txids[2]!, txids[2]!]);
    assert.equal(
      verifyMerkleProof({ txid: txids[0]!, blockHeight: 100, branch: [txids[1]!, h33], pos: 0 }, root),
      true
    );
    assert.equal(
      verifyMerkleProof({ txid: txids[2]!, blockHeight: 100, branch: [txids[2]!, h12], pos: 2 }, root),
      true
    );
    assert.equal(
      verifyMerkleProof({ txid: txids[0]!, blockHeight: 100, branch: [txids[2]!, h33], pos: 0 }, root),
      false
    );

    const consensusOk = evaluateTipConsensus([
      { server: 'electrum1', height: 5200, hash: 'ab'.repeat(32) },
      { server: 'electrum2', height: 5200, hash: 'ab'.repeat(32) },
      { server: 'explorer', height: 5198, hash: 'cd'.repeat(32) }
    ]);
    assert.equal(consensusOk.agreed, true);
    assert.equal(consensusOk.majorityHeight, 5200);
    assert.deepEqual(consensusOk.matchingServers, ['electrum1', 'electrum2']);
    assert.equal(consensusOk.divergingServers.length, 1);

    const consensusSplit = evaluateTipConsensus([
      { server: 'electrum1', height: 5200, hash: 'ab'.repeat(32) },
      { server: 'electrum2', height: 5200, hash: 'ff'.repeat(32) }
    ]);
    assert.equal(consensusSplit.agreed, false);
  });

  it('provides complete TR/EN plain-language glossary entries', () => {
    assert.ok(KRISTA_GLOSSARY.length >= 16);
    for (const term of KRISTA_GLOSSARY) {
      assert.ok(term.tr.plainTitle.length > 0 && term.tr.oneLiner.length > 0);
      assert.ok(term.en.plainTitle.length > 0 && term.en.oneLiner.length > 0);
      assert.ok(term.qtFaqTopic >= 1 && term.qtFaqTopic <= 14);
    }
    assert.equal(getGlossaryTerm('llmq')?.qtFaqTopic, 8);
    assert.ok(searchGlossary('kilit', 'tr').length >= 3);
    assert.equal(getSimpleScriptLabel('adam_coinlock', 'en'), '24h Validator Lock (Coin-Lock)');
  });

  it('enforces PSBT nonWitnessUtxo txid verification, sighash guards, PoL dust checks, Merkle pos bounds, and strict URL validation', () => {
    const wallet = HDWallet.fromMnemonic(
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'mainnet'
    );
    const k0 = wallet.deriveP2pkh(0);
    const k1 = wallet.deriveP2pkh(1);
    const prevTx = {
      version: 1,
      inputs: [{ txid: 'aa'.repeat(32), vout: 0, scriptSig: new Uint8Array(0), sequence: 0xffffffff }],
      outputs: [{ satoshis: kristaToSatoshis('10'), scriptPubKey: k0.scriptPubKey }],
      locktime: 0
    };
    const prevRaw = serializeTransaction(prevTx);
    const prevTxid = getTxid(prevRaw);

    const spendTx = {
      version: 1,
      inputs: [{ txid: prevTxid, vout: 0, scriptSig: new Uint8Array(0), sequence: 0xffffffff }],
      outputs: [{ satoshis: kristaToSatoshis('9.9'), scriptPubKey: k1.scriptPubKey }],
      locktime: 0
    };

    const validPsbt = createPsbt(spendTx, [{ nonWitnessUtxo: prevRaw }]);
    const summary = inspectPsbtSummary(validPsbt, 'mainnet', [k0.address]);
    assert.equal(summary.unverifiedLegacyInputsCount, 0);
    assert.equal(summary.hasNonAllSighash, false);
    assert.equal(summary.outputs[0]!.address, k1.address);
    assert.equal(summary.feeSatoshis, kristaToSatoshis('0.1'));

    // Mismatched nonWitnessUtxo txid must throw
    const badTx = {
      version: 1,
      inputs: [{ txid: 'bb'.repeat(32), vout: 0, scriptSig: new Uint8Array(0), sequence: 0xffffffff }],
      outputs: [{ satoshis: kristaToSatoshis('10'), scriptPubKey: k0.scriptPubKey }],
      locktime: 0
    };
    const badPsbt = createPsbt(badTx, [{ nonWitnessUtxo: prevRaw }]);
    assert.throws(() => getPsbtInputUtxo(badPsbt, 0), /txid mismatch/i);
    assert.throws(() => inspectPsbtSummary(badPsbt, 'mainnet'), /txid mismatch/i);

    // Non-ALL sighash must be refused unless explicitly opted in
    const sighashNonePsbt = createPsbt(spendTx, [{ nonWitnessUtxo: prevRaw, sighashType: SIGHASH_NONE }]);
    assert.equal(inspectPsbtSummary(sighashNonePsbt, 'mainnet').hasNonAllSighash, true);
    assert.throws(() => signPsbtInput(sighashNonePsbt, 0, k0.privateKey), /non-ALL sighashType/i);

    // Witness-only legacy PSBT must fail when requireNonWitnessUtxoForLegacy is true
    const legacyWitPsbt = createPsbt(spendTx, [
      { witnessUtxo: { satoshis: kristaToSatoshis('10'), scriptPubKey: k0.scriptPubKey } }
    ]);
    assert.equal(inspectPsbtSummary(legacyWitPsbt, 'mainnet').unverifiedLegacyInputsCount, 1);
    assert.throws(
      () => signPsbtInput(legacyWitPsbt, 0, k0.privateKey, { requireNonWitnessUtxoForLegacy: true }),
      /requires verified nonWitnessUtxo/i
    );

    // Unexpected redeemScript on P2PKH input must throw
    const sneakyPsbt = createPsbt(spendTx, [{ nonWitnessUtxo: prevRaw, redeemScript: k0.scriptPubKey }]);
    assert.throws(() => signPsbtInput(sneakyPsbt, 0, k0.privateKey), /Unexpected redeemScript/i);

    // verifyUtxoAgainstRawTx rejects mismatched value
    verifyUtxoAgainstRawTx(
      {
        txid: prevTxid,
        vout: 0,
        satoshis: kristaToSatoshis('10'),
        scriptPubKey: k0.scriptPubKey,
        scriptType: 'pubkeyhash',
        confirmations: 5
      },
      bytesToHex(prevRaw)
    );
    assert.throws(() =>
      verifyUtxoAgainstRawTx(
        {
          txid: prevTxid,
          vout: 0,
          satoshis: kristaToSatoshis('1'),
          scriptPubKey: k0.scriptPubKey,
          scriptType: 'pubkeyhash',
          confirmations: 5
        },
        bytesToHex(prevRaw)
      )
    );

    // Merkle pos excess bits & 64-byte leaf forgery rejection
    const txids = ['11'.repeat(32), '22'.repeat(32)];
    const root = computeBlockMerkleRoot(txids);
    assert.throws(() => computeMerkleRootFromBranch(txids[0]!, [txids[1]!], 2), /exceeds branch depth/i);
    assert.equal(
      verifyMerkleProof({ txid: txids[0]!, blockHeight: 1, branch: [txids[1]!], pos: 0 }, root, {
        rawTxHex: 'aa'.repeat(64)
      }),
      false
    );

    // Single-server tip consensus must never claim agreed: true with minAgreement=2
    assert.equal(
      evaluateTipConsensus([{ server: 'single', height: 5000, hash: 'aa'.repeat(32) }]).agreed,
      false
    );

    // PoL CLTV output below dust threshold must throw
    assert.throws(
      () =>
        buildAndSignTransaction({
          network: 'mainnet',
          utxos: [
            {
              txid: prevTxid,
              vout: 0,
              satoshis: kristaToSatoshis('10'),
              scriptPubKey: k0.scriptPubKey,
              scriptType: 'pubkeyhash',
              confirmations: 10,
              privateKey: k0.privateKey
            }
          ],
          destinations: [
            {
              scriptPubKey: buildCltvTimelockScript(9000, hash160(k0.publicKey)),
              satoshis: 100n
            }
          ],
          changeAddress: k0.address,
          currentHeight: 5000
        }),
      /dust threshold/i
    );

    // Endpoint protocol & explorer URI sanitization checks
    assert.throws(() => validateElectrumUrl('ws://electrum.example.com:50003', 'mainnet'), /Insecure/i);
    assert.equal(validateElectrumUrl('wss://electrum.kristalteknoloji.com/', 'mainnet'), 'wss://electrum.kristalteknoloji.com');
    assert.equal(validateElectrumUrl('ws://127.0.0.1:50003', 'regtest'), 'ws://127.0.0.1:50003');
    assert.throws(() => validateExplorerApiUrl('http://explorer.example.com', 'mainnet'), /Insecure/i);
    assert.equal(sanitizeExplorerBrowserUrl('javascript:alert(1)', 'mainnet'), '');
    assert.equal(sanitizeExplorerBrowserUrl('https://explorer.kristalteknoloji.com/', 'mainnet'), 'https://explorer.kristalteknoloji.com');

    wallet.wipe();
  });
});
