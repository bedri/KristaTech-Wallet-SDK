import type { NetworkId, NetworkParams } from './types.js';

/**
 * Consensus and wire parameters verified against KristaTech-KRISTA:
 * - src/chainparams.cpp (prefixes, BIP32/44, maturities, burn/treasury)
 * - src/chainparams.h (ports, Bech32 HRP)
 * - src/main.cpp (strMessageMagic, minRelayTxFee, 1000x OP_RETURN multiplier)
 * - src/script/standard.h (MAX_OP_RETURN_RELAY = 1024)
 */
export const KRISTA_MAINNET: NetworkParams = {
  id: 'mainnet',
  name: 'KristaTech Mainnet',
  ticker: 'KRISTA',
  decimals: 8,
  pubkeyPrefix: new Uint8Array([10, 100]),
  scriptPrefix: new Uint8Array([16]),
  wifPrefix: new Uint8Array([43]),
  bech32Hrp: 'kt',
  bip32: {
    public: 0x022d2573,
    private: 0x0221312b
  },
  coinType: 7676,
  messagePrefix: 'DarkNet Signed Message:\n',
  p2pPort: 27999,
  rpcPort: 27979,
  blockTimeSec: 30,
  minRelayFeePerKb: 10_000n,
  dustThreshold: 5_460n,
  opReturnFeeMultiplier: 1000n,
  maxOpReturnBytes: 1024,
  coinbaseMaturity: 100,
  burnAddresses: [
    'KTburnCYcDjF1GsXa5k3tc3eZrVVbqefyWr',
    'KTburnUHdmKMVx4z8BcnZYZCWYKxRgfZp95'
  ],
  developerFundAddress: 'KTeRC2Kj8hXcuzRohxPp2LtYFRJm2BceRoP'
};

export const KRISTA_TESTNET: NetworkParams = {
  id: 'testnet',
  name: 'KristaTech Testnet',
  ticker: 'tKRISTA',
  decimals: 8,
  pubkeyPrefix: new Uint8Array([24, 181]),
  scriptPrefix: new Uint8Array([19]),
  wifPrefix: new Uint8Array([239]),
  bech32Hrp: 'tk',
  bip32: {
    public: 0x3a8061a0,
    private: 0x3a805837
  },
  coinType: 1,
  messagePrefix: 'DarkNet Signed Message:\n',
  p2pPort: 27989,
  rpcPort: 27919,
  blockTimeSec: 30,
  minRelayFeePerKb: 10_000n,
  dustThreshold: 5_460n,
  opReturnFeeMultiplier: 1000n,
  maxOpReturnBytes: 1024,
  coinbaseMaturity: 15,
  burnAddresses: [
    'ktBurn42LtQP2pJ2fS5X2kpRx4Sd86kNgx4',
    'ktBurnKmNRzVXVVVDXxFhhKytkH5x2yqsCG'
  ],
  developerFundAddress: 'ktEooARF3HdV8w59LUc5jaHrS7GBL7974Uy'
};

export const KRISTA_REGTEST: NetworkParams = {
  id: 'regtest',
  name: 'KristaTech Regtest',
  ticker: 'rKRISTA',
  decimals: 8,
  pubkeyPrefix: new Uint8Array([24, 181]),
  scriptPrefix: new Uint8Array([19]),
  wifPrefix: new Uint8Array([239]),
  bech32Hrp: 'ktrt',
  bip32: {
    public: 0x3a8061a0,
    private: 0x3a805837
  },
  coinType: 1,
  messagePrefix: 'DarkNet Signed Message:\n',
  p2pPort: 27939,
  rpcPort: 27929,
  blockTimeSec: 10,
  minRelayFeePerKb: 10_000n,
  dustThreshold: 5_460n,
  opReturnFeeMultiplier: 1000n,
  maxOpReturnBytes: 1024,
  coinbaseMaturity: 10,
  burnAddresses: [
    'ktBurn42LtQP2pJ2fS5X2kpRx4Sd86kNgx4',
    'ktBurnKmNRzVXVVVDXxFhhKytkH5x2yqsCG'
  ],
  developerFundAddress: 'kt5KNitasi4bEHbQQCrpy6445nJD7uSVNux'
};

export const NETWORKS: Readonly<Record<NetworkId, NetworkParams>> = {
  mainnet: KRISTA_MAINNET,
  testnet: KRISTA_TESTNET,
  regtest: KRISTA_REGTEST
};

export function getNetwork(network: NetworkId | NetworkParams): NetworkParams {
  if (typeof network === 'string') {
    const found = NETWORKS[network];
    if (!found) {
      throw new Error(`Unknown network: ${network}`);
    }
    return found;
  }
  return network;
}
