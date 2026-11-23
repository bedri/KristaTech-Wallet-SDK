import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HDWallet,
  aes256DecryptBlock,
  aes256EncryptBlock,
  bip38Decrypt,
  bip38Encrypt,
  bytesToHex,
  decryptSecretScrypt,
  decryptVault,
  deriveP2pkhFromAccountXprv,
  deriveTaprootFromAccountXprv,
  deriveWatchOnlyP2pkh,
  encryptSecretScrypt,
  encryptVault,
  generateMnemonic,
  hexToBytes,
  signMessage,
  validateMnemonic,
  verifyMessage
} from '../dist/index.js';

describe('AES-256, HDWallet, BIP38, Message Signing & Vault', () => {
  it('matches NIST FIPS-197 AES-256 test vector', () => {
    const key = hexToBytes('000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f');
    const pt = hexToBytes('00112233445566778899aabbccddeeff');
    const ct = aes256EncryptBlock(pt, key);
    assert.equal(bytesToHex(ct), '8ea2b7ca516745bfeafc49904b496089');
    const back = aes256DecryptBlock(ct, key);
    assert.equal(bytesToHex(back), bytesToHex(pt));
  });

  it('generates valid BIP39 mnemonics and deterministic BIP44 / BIP86 KRISTA keys', () => {
    const m12 = generateMnemonic(12);
    const m24 = generateMnemonic(24);
    assert.equal(m12.split(' ').length, 12);
    assert.equal(m24.split(' ').length, 24);
    assert.equal(validateMnemonic(m12), true);
    assert.equal(validateMnemonic(m24), true);
    assert.equal(validateMnemonic('invalid words here not a mnemonic'), false);

    const fixedMnemonic =
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
    const mainWallet = HDWallet.fromMnemonic(fixedMnemonic, 'mainnet');
    const k0 = mainWallet.deriveP2pkh(0, 0, 0);
    const k0Again = mainWallet.deriveP2pkh(0, 0, 0);
    assert.equal(k0.path, "m/44'/7676'/0'/0/0");
    assert.equal(k0.address, k0Again.address);
    assert.ok(k0.address.startsWith('KT'));

    const xpub = mainWallet.getAccountXpub(0, 44);
    const watch0 = deriveWatchOnlyP2pkh(xpub, 0, 0, 'mainnet');
    assert.equal(watch0.address, k0.address);
    assert.equal(watch0.scripthash, k0.scripthash);

    const tap0 = mainWallet.deriveTaproot(0, 0, 0);
    assert.equal(tap0.path, "m/86'/7676'/0'/0/0");
    assert.ok(tap0.address.startsWith('kt1p'));

    const testWallet = HDWallet.fromMnemonic(fixedMnemonic, 'testnet');
    const tk0 = testWallet.deriveP2pkh(0, 0, 0);
    const ttap0 = testWallet.deriveTaproot(0, 0, 0);
    assert.equal(tk0.path, "m/44'/1'/0'/0/0");
    assert.ok(tk0.address.startsWith('kt'));
    assert.ok(ttap0.address.startsWith('tk1p'));
  });

  it('encrypts and decrypts BIP38 keys on KRISTA mainnet and rejects wrong passphrases', () => {
    const sk = hexToBytes('44'.repeat(32));
    const enc = bip38Encrypt(sk, 'SuperSecretPass!2026', 'mainnet', true);
    assert.ok(enc.startsWith('6P'));
    const dec = bip38Decrypt(enc, 'SuperSecretPass!2026', 'mainnet');
    assert.equal(bytesToHex(dec.privateKey), bytesToHex(sk));
    assert.equal(dec.compressed, true);
    assert.ok(dec.address.startsWith('KT'));
    assert.throws(() => bip38Decrypt(enc, 'WrongPassword', 'mainnet'));
  });

  it('signs and verifies compact KRISTA text messages', () => {
    const wallet = HDWallet.fromMnemonic(
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
      'mainnet'
    );
    const key = wallet.deriveP2pkh(1);
    const msg = 'KristaTech Light Wallet Ownership Proof #1';
    const sig = signMessage(msg, key.privateKey, true, 'mainnet');
    assert.equal(verifyMessage(msg, sig, key.address, 'mainnet'), true);
    assert.equal(verifyMessage(msg + '!', sig, key.address, 'mainnet'), false);
    assert.equal(verifyMessage(msg, sig, wallet.deriveP2pkh(2).address, 'mainnet'), false);
  });

  it('encrypts and decrypts wallet vaults using PBKDF2 + AES-256-GCM', async () => {
    const payload = JSON.stringify({ mnemonic: 'test seed phrase', network: 'mainnet' });
    await assert.rejects(() => encryptVault(payload, 'short', 20_000));
    const vault = await encryptVault(payload, 'StrongVaultPwd#99', 20_000);
    assert.equal(vault.version, 1);
    assert.equal(vault.cipher, 'AES-256-GCM');
    const plain = await decryptVault(vault, 'StrongVaultPwd#99');
    assert.equal(plain, payload);
    await assert.rejects(() => decryptVault(vault, 'WrongVaultPwd'));
    await assert.rejects(() => decryptVault({ ...vault, iterations: 100 }, 'StrongVaultPwd#99'));
    await assert.rejects(() =>
      decryptVault({ ...vault, iv: Buffer.from([1, 2, 3]).toString('base64') }, 'StrongVaultPwd#99')
    );
  });

  it('encrypts and decrypts scrypt v2 secret envelopes with AAD binding and supports account-level xprv derivation', async () => {
    const env = await encryptSecretScrypt('MasterVaultPass#1', '482913');
    assert.equal(env.version, 2);
    assert.equal(env.kdf, 'scrypt');
    assert.equal(await decryptSecretScrypt(env, '482913'), 'MasterVaultPass#1');
    await assert.rejects(() => decryptSecretScrypt(env, '000000'));
    await assert.rejects(() => decryptSecretScrypt({ ...env, N: 16384 }, '482913'));

    const fixedMnemonic =
      'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
    const hd = HDWallet.fromMnemonic(fixedMnemonic, 'mainnet');
    const p2pkhXprv = hd.getAccountXprv(0, 44);
    const tapXprv = hd.getAccountXprv(0, 86);
    const expectedP0 = hd.deriveP2pkh(0, 0, 0);
    const expectedT0 = hd.deriveTaproot(0, 0, 0);
    hd.wipe();

    const fromXprvP0 = deriveP2pkhFromAccountXprv(p2pkhXprv, 0, 0, 'mainnet');
    const fromXprvT0 = deriveTaprootFromAccountXprv(tapXprv, 0, 0, 'mainnet');
    assert.equal(fromXprvP0.address, expectedP0.address);
    assert.equal(fromXprvT0.address, expectedT0.address);
  });
});
