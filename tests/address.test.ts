import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  KRISTA_MAINNET,
  KRISTA_REGTEST,
  KRISTA_TESTNET,
  addressToScriptPubKey,
  decodeAddress,
  decodeWif,
  encodeWif,
  formatPaymentUri,
  isValidAddress,
  parsePaymentUri,
  pubkeyHashToAddress,
  pubkeyToP2pkhAddress,
  scriptHashToAddress,
  scriptPubKeyToAddress,
  xOnlyPubkeyToTaprootAddress
} from '../dist/index.js';
import { secp256k1 } from '@noble/curves/secp256k1.js';
import { bytesToHex, hash160, hexToBytes } from '../dist/index.js';

describe('Address, WIF & Payment URI codecs', () => {
  it('decodes canonical KRISTA mainnet burn and treasury addresses', () => {
    for (const addr of [...KRISTA_MAINNET.burnAddresses, KRISTA_MAINNET.developerFundAddress]) {
      assert.equal(isValidAddress(addr, 'mainnet'), true);
      assert.equal(isValidAddress(addr, 'testnet'), false);
      const decoded = decodeAddress(addr);
      assert.equal(decoded.network, 'mainnet');
      assert.equal(decoded.type, 'p2pkh');
      assert.equal(decoded.hash.length, 20);
      assert.equal(decoded.scriptPubKey.length, 25);
      assert.equal(scriptPubKeyToAddress(decoded.scriptPubKey, 'mainnet'), addr);
    }
  });

  it('decodes canonical KRISTA testnet and regtest addresses', () => {
    for (const addr of [...KRISTA_TESTNET.burnAddresses, KRISTA_TESTNET.developerFundAddress]) {
      assert.equal(isValidAddress(addr, 'testnet'), true);
      assert.equal(isValidAddress(addr, 'mainnet'), false);
      const decoded = decodeAddress(addr, 'testnet');
      assert.equal(decoded.type, 'p2pkh');
    }
    assert.equal(isValidAddress(KRISTA_REGTEST.developerFundAddress, 'regtest'), true);
    assert.equal(KRISTA_MAINNET.rpcPort, 27979);
    assert.equal(KRISTA_TESTNET.rpcPort, 27919);
    assert.equal(KRISTA_REGTEST.rpcPort, 27929);
  });

  it('encodes and decodes 2-byte Base58Check P2PKH, P2SH, and BIP-350 Bech32m Taproot addresses', () => {
    const sk = hexToBytes('11'.repeat(32));
    const pk = secp256k1.getPublicKey(sk, true);
    const pkh = hash160(pk);
    const xOnly = pk.slice(1, 33);

    const ktAddr = pubkeyToP2pkhAddress(pk, 'mainnet');
    assert.ok(ktAddr.startsWith('KT'));
    assert.equal(ktAddr.length, 35);
    assert.equal(pubkeyHashToAddress(pkh, 'mainnet'), ktAddr);
    assert.equal(decodeAddress(ktAddr, 'mainnet').type, 'p2pkh');

    const p2shAddr = scriptHashToAddress(pkh, 'mainnet');
    assert.ok(p2shAddr.startsWith('7'));
    assert.equal(decodeAddress(p2shAddr, 'mainnet').type, 'p2sh');

    const ktTap = xOnlyPubkeyToTaprootAddress(xOnly, 'mainnet');
    const tkTap = xOnlyPubkeyToTaprootAddress(xOnly, 'testnet');
    const rtTap = xOnlyPubkeyToTaprootAddress(xOnly, 'regtest');
    assert.ok(ktTap.startsWith('kt1p'));
    assert.ok(tkTap.startsWith('tk1p'));
    assert.ok(rtTap.startsWith('ktrt1p'));
    assert.equal(decodeAddress(ktTap, 'mainnet').type, 'p2tr');
    assert.equal(decodeAddress(tkTap, 'testnet').type, 'p2tr');
    assert.equal(decodeAddress(rtTap, 'regtest').type, 'p2tr');
    assert.equal(bytesToHex(addressToScriptPubKey(ktTap, 'mainnet')), '5120' + bytesToHex(xOnly));
  });

  it('rejects tampered checksums and wrong networks', () => {
    const valid = KRISTA_MAINNET.developerFundAddress;
    const tampered = valid.slice(0, -1) + (valid.endsWith('P') ? 'Q' : 'P');
    assert.equal(isValidAddress(tampered), false);
    assert.throws(() => decodeAddress(tampered));

    const sk = hexToBytes('22'.repeat(32));
    const ktTap = xOnlyPubkeyToTaprootAddress(secp256k1.getPublicKey(sk, true).slice(1, 33), 'mainnet');
    const badTap = ktTap.slice(0, -1) + (ktTap.endsWith('q') ? 'p' : 'q');
    assert.equal(isValidAddress(badTap), false);
    assert.equal(isValidAddress(ktTap, 'testnet'), false);
  });

  it('encodes and decodes compressed and uncompressed WIF keys', () => {
    const sk = hexToBytes('33'.repeat(32));
    const wifMainComp = encodeWif(sk, 'mainnet', true);
    const wifMainUncomp = encodeWif(sk, 'mainnet', false);
    const decComp = decodeWif(wifMainComp, 'mainnet');
    const decUncomp = decodeWif(wifMainUncomp, 'mainnet');
    assert.equal(decComp.compressed, true);
    assert.equal(decUncomp.compressed, false);
    assert.equal(bytesToHex(decComp.privateKey), bytesToHex(sk));
    assert.equal(bytesToHex(decUncomp.privateKey), bytesToHex(sk));
    assert.throws(() => decodeWif(wifMainComp, 'testnet'));
  });

  it('formats and parses kristatech: payment URIs', () => {
    const addr = KRISTA_MAINNET.developerFundAddress;
    const uri = formatPaymentUri({
      address: addr,
      amount: '12.5',
      label: 'Coffee',
      message: 'Order #42'
    });
    assert.ok(uri.startsWith(`kristatech:${addr}?`));
    const parsed = parsePaymentUri(uri, 'mainnet');
    assert.equal(parsed.address, addr);
    assert.equal(parsed.amount, '12.5');
    assert.equal(parsed.label, 'Coffee');
    assert.equal(parsed.message, 'Order #42');
  });
});
