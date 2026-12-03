# KristaTech Wallet SDK (`@kristatech/sdk`)

Zero-native-dependency TypeScript SDK powering KristaTech (`KRISTA`) light wallets:
- **KRISTA Lite** (Desktop + Web PWA)
- **Browser Extension Wallet** (Manifest V3)
- **Mobile Wallet** (Capacitor + Vue + PWA)

## Key Capabilities

- **Exact KRISTA Address & Script Support**:
  - 2-byte Base58Check P2PKH (`KT...` Mainnet, `kt...` Testnet/Regtest) and P2SH (`7...` / `8...`)
  - BIP-173 Bech32 Native SegWit v0 (`kt1q...` / `tk1q...` / `ktrt1q...`, P2WPKH & P2WSH)
  - BIP-350 Bech32m Taproot (`kt1p...` / `tk1p...` / `ktrt1p...`, checksum constant `0x2bc830a3`)
  - `kristatech:` payment URI formatter & parser
- **HD Wallets & Cold Imports**:
  - BIP39 (12/24-word mnemonics), BIP44 (`m/44'/7676'/0'/0/i`), BIP86 Taproot (`m/86'/7676'/0'/0/i`), watch-only `xpub`
  - WIF & BIP38 (`0x01 0x42` encrypt/decrypt + `0x01 0x43` decrypt) compatible with `kristatechd`
  - WebCrypto `PBKDF2-SHA256` + `AES-256-GCM` encrypted wallet vault
- **KRISTA Transaction Builder & Signer**:
  - Classic non-SegWit wire serialization
  - Automatic protection for locked (`adam_coinlock`, `adam_powlock`, `cltv_timelock`) and immature (`<100` conf on Mainnet) UTXOs
  - `SIGVERSION_BASE` ECDSA signing (P2PKH, P2SH, CLTV PoL unlock)
  - KRISTA BIP-341 Taproot (`SignatureHashTaproot`) Schnorr key-path & MESCAL script-path `scriptSig` signing
  - Enforces the Core `80`-byte `OP_RETURN` data limit (`MAX_OP_RETURN_RELAY = 83` bytes total scriptPubKey) with standard relay fee and absurd-fee guard
  - BIP174 PSBT creation, signing, combining, finalization (`PSBT_IN_SCRIPTSIG`), and extraction
- **SPV & Light Transports**:
  - `verifyMerkleProof` + multi-server `evaluateTipConsensus`
  - `ElectrumWsTransport` (Electrum 1.4 JSON-RPC over WebSocket), `ExplorerRestTransport`, and `FailoverTransport`
- **17-Language Plain-Language Glossary (`tr`, `en`, `de`, `es`, `fr`, `it`, `nl`, `pt`, `pl`, `ru`, `zh`, `ja`, `ko`, `sv`, `no`, `da`, `hr`)**:
  - Localized user-friendly explanations for `Coin-Lock`, `PoW-Lock`, `Zero-Coin PoW`, `PoL`, `PoB`, `PoM`, `LLMQ`, `ADAM`, `Model D`, `MESCAL`, `Taproot`, `Masternode`, `KTDIP3`, `SPV`, `PSBT`, `CLTV`, `UTXO`, `Immature Reward`, plus category and script labels.

## Commands

```bash
npm run typecheck
npm run build
npm test
npm run test:regtest   # runs against isolated local kristatechd -regtest
```
