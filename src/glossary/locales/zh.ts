import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_ZH: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24小时锁仓验证者席位',
    oneLiner: '在自己钱包中锁定 250 KRISTA 持续 24 小时（2,880 个区块），竞争 5 个专属 Coin-Lock 席位之一。',
    detail: '您的币始终留在个人私钥控制下；链上时间锁（CLTV）会在达到目标区块高度前禁止花费，到期后自动解锁。',
    example: '锁定 250 KRISTA 参与 10 席位 ADAM 委员会中的 5 个 Coin-Lock 席位竞争，共享 35%+ 净奖励。'
  }),
  pow_lock: Object.freeze({
    plainTitle: '历史 PoW-Lock 入口（v2.3+ 已退役）',
    oneLiner: '曾用于抵押 10 KRISTA 挖矿的旧机制，现已被 KTIP-0016 的 0 KRISTA 免费参与取代。',
    detail: '仅保留用于解析历史链上交易；新矿工使用 0 KRISTA（registerminer pow）或 250 KRISTA Coin-Lock。',
    example: '无需再抵押 10 KRISTA —— 直接从 0 KRISTA 开始挖矿。'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: '零余额新手起步挖矿（0 KRISTA）',
    oneLiner: '无需持有 KRISTA，仅靠 CPU 算力即可注册约 2 小时（240 区块、容量上限 150 人）的新手席位。',
    detail: '在 10 席位 ADAM 委员会中保留 5 个永久免费席位，让新用户无需交易所或水龙头即可获取收益。',
    example: '从 0 KRISTA 起步累积出块收益后，可进阶至 250 KRISTA Coin-Lock 席位。'
  }),
  pol: Object.freeze({
    plainTitle: '定期锁仓质押倍增器（最高 3x）',
    oneLiner: '将币锁定至未来指定区块高度，最高可将您的 PoS 质押权重提升至 3 倍。',
    detail: '锁仓期间资产完全自托管且可持续进行活期质押；锁定期越长（最高 50,000 区块），权重系数从 1x 升至 3x。',
    example: '将 1,000 KRISTA 锁定 50,000 个区块（约 17 天），可获得等同于 3,000 KRISTA 的质押权重。'
  }),
  pob: Object.freeze({
    plainTitle: '永久销毁权重倍增器（最高 6x）',
    oneLiner: '向不可花费的销毁地址永久销毁 KRISTA，可为您带来随时间线性衰减、最高 6 倍的质押权重加成。',
    detail: '销毁后的币永久退出流通。个人加成在 500,000 个区块（约 173 天）内线性衰减，并受公平上限保护以防分拆作弊。',
    example: '适合长期专注质押者的高级选项；日常转账用户完全不需要销毁任何代币。'
  }),
  pom: Object.freeze({
    plainTitle: '主节点在线忠诚奖励（1.25x）',
    oneLiner: '持续稳定运行的 4,200 KRISTA 主节点可在 PoS 中获得最高 +25% 的额外权重加成。',
    detail: '依据公平性规则从早期的 2x 调整为 1.25x，既鼓励主节点高可用，又不挤压 PoL（3x）或普通质押者空间。',
    example: '连续稳定在线 100,000 个区块的主节点可在 MN 收益之外享有 1.25x 质押权重。'
  }),
  llmq: Object.freeze({
    plainTitle: '主节点签名委员会（2/3+1 BFT 终局性）',
    oneLiner: '由轮值主节点法定人数通过 O(1) 99字节紧凑 BLS 签名为每个区块背书终局性。',
    detail: '随全网活跃主节点数量动态扩展为 5 至 15 名成员（4/5 至 11/15 BFT 多数），按滞后1块共享最高 35% 净区块奖励。',
    example: '一旦区块获得 LLMQ 群体签名，攻击者便无法暗中进行双花或分叉重组。'
  }),
  adam: Object.freeze({
    plainTitle: 'KTIP-0016 5+5 协作式区块生产',
    oneLiner: '严格角色分离：10 席位矿工委员会（5 锁仓 + 5 免费）与主节点协调者协同出块。',
    detail: '仅被选中的 10 个矿工席位求解 17 种轻量算法，主节点专注 LLMQ 终局性与协调。',
    example: '每 30 秒 VRF 种子轮换 5+5 矿工委员会，所有解出答案的席位平分对应奖励。'
  }),
  model_d: Object.freeze({
    plainTitle: '均衡 Model D 分配模型（45/35/20）',
    oneLiner: '通过 KTIP-0015 将 93% 净奖励在主节点（45%）、ADAM 矿工（35%+）与出块者（20%）间分配。',
    detail: '扣除 7% 开发者国库（240 区块周期）后：10% 归被动 MN，最高 35% 归 LLMQ（当 M < 25 时剩余 M/25 份额划归 ADAM），35%+ 归 10 席位，20% 归出块者（PoS 为 17% 质押 + 3% 协调）。',
    example: '空缺席位奖励通过 KTBRN 自动按 50% 销毁 + 50% 国库处理。'
  }),
  mescal: Object.freeze({
    plainTitle: '无 Gas 声明式智能合约',
    oneLiner: '基于无循环 JSON 模板直接编译为比特币脚本与 Taproot（kt1p...）输出的一层智能合约。',
    detail: '原生支持担保托管（Escrow）、继承开关、HTLC 原子跨链与时间锁金库，执行结果确定且无 Gas 波动风险。',
    example: '无需编写 Solidity，一键即可生成 2/3 仲裁托管的 kt1p... 合约地址。'
  }),
  taproot: Object.freeze({
    plainTitle: '新一代隐私与合约地址',
    oneLiner: 'kt1p... 地址同时支持 Schnorr 单签名快速花费和隐私化的 MESCAL 合约脚本分支。',
    detail: '日常转账常用 KT...（P2PKH），而 kt1p...（BIP-350 Bech32m）可将未触发的合约条件隐藏在链下。',
    example: '只有实际被触发的花费分支才会在区块链上公开。'
  }),
  masternode: Object.freeze({
    plainTitle: '网络骨干服务器',
    oneLiner: '以 4,200 KRISTA 作抵押的 24/7 全节点，参与 ADAM 区块验证与 LLMQ 终局签名。',
    detail: '在 KTDIP3 热冷分离架构下，4,200 KRISTA 始终留在冷钱包中，VPS 仅保存没有资金花费权限的 BLS 运营密钥。',
    example: '单台静态 IPv4 服务器支持同时托管多个主节点（Multi-MN）。'
  }),
  ktdip3: Object.freeze({
    plainTitle: '链上确定性主节点标准',
    oneLiner: '将主节点注册信息保存在链上（ProRegTx），严格分离所有者密钥与运营者密钥的协议标准。',
    detail: '全网节点对活跃主节点集合计算结果完全一致，VPS 运营方永远无法动用您的抵押金。',
    example: '在冷钱包中点击启动即可自动广播链上 ProRegTx 注册交易。'
  }),
  spv: Object.freeze({
    plainTitle: '极速免同步轻节点验证',
    oneLiner: '无需下载数 GB 完整区块链，仅凭 Merkle 证明与区块头即可安全核验交易。',
    detail: '私钥永不离开您的设备；轻钱包仅查询公开脚本哈希、在本地签名并交叉比对多个服务器的区块高度。',
    example: '轻钱包、浏览器插件和手机钱包数秒内即可就绪。'
  }),
  psbt: Object.freeze({
    plainTitle: '离线与多方签名标准格式',
    oneLiner: 'BIP174 标准格式，用于在联网设备与离线冷钱包或多方之间安全传递部分签名交易。',
    detail: '在线观察钱包生成交易，离线设备完成签名后汇总并最终广播上链。',
    example: '非常适合气隙冷签名或多人合资主节点场景。'
  }),
  cltv: Object.freeze({
    plainTitle: '链上区块 / 时间锁',
    oneLiner: '协议级规则，规定某笔输出在指定区块高度或时间到达前绝对不可被花费。',
    detail: '一旦链上达到目标区块高度，该笔资金自动可用，您仍用原本私钥即可花费。',
    example: '为 Coin-Lock (250 KRISTA) 与 PoL 定期质押提供底层保障。'
  }),
  utxo: Object.freeze({
    plainTitle: '钱包中的独立未花费币块',
    oneLiner: '您的 KRISTA 余额由地址下所有未花费交易输出（UTXO）汇总而成。',
    detail: '每个 UTXO 相互独立（可用、已锁仓或未成熟）。轻钱包转账时会自动避开并保护已锁仓的币块。',
    example: '日常发送 KRISTA 时，钱包会自动跳过您锁定的 250 KRISTA Coin-Lock UTXO。'
  }),
  immature: Object.freeze({
    plainTitle: '新奖励成熟期（100 区块）',
    oneLiner: '新产出的挖矿、质押或主节点奖励需等待 100 个区块确认（主网约 50 分钟）方可使用。',
    detail: '主网 100 区块（测试网 15 区块、回归测试网 10 区块）可防止孤块奖励被提前花费。',
    example: '满 100 次确认后，未成熟余额将自动转入“可用余额”。'
  })
});
