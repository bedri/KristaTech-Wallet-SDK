import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_JA: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24時間ロック型バリデーター枠',
    oneLiner: '自分のウォレット内で 250 KRISTA を24時間（2,880ブロック）ロックし、専用の検証委員会枠にエントリーします。',
    detail: 'コインは常にあなたの秘密鍵の下にとどまり、オンチェーンの時間ロック（CLTV）により目標ブロック高まで支出を防いだ後、自動解除されます。',
    example: '250 KRISTA をロックして Coin-Lock 委員会枠に参加し、委員会報酬の40%を均等配分で獲得します。'
  }),
  pow_lock: Object.freeze({
    plainTitle: '少額担保マイニング参加枠',
    oneLiner: '10 KRISTA をロックして軽量な CPU パズルを解くことで、オープン PoW バリデーター枠に参加できます。',
    detail: 'マスターノード級の資本を不要にしつつ Sybil スパムを防ぎます。10 KRISTA はあなたの鍵下に残り、2,880ブロック後に自動解除されます。',
    example: '10 KRISTA で登録すると、均等報酬のオープン PoW 枠を競うことができます。'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: '残高ゼロからのスターター採掘（0 KRISTA）',
    oneLiner: 'KRISTA 残高が 0 でも CPU 計算だけで約2時間（240ブロック）の入門枠に参加できます。',
    detail: '取引所やフォーセットを待たずに、新規ユーザーがプロトコルから直接最初の KRISTA を獲得できる常設のオープン枠です。',
    example: '0 KRISTA から始めて報酬を貯め、10 KRISTA の PoW-Lock 枠へステップアップできます。'
  }),
  pol: Object.freeze({
    plainTitle: '期間ロック・ステーキング倍率（最大 3x）',
    oneLiner: '将来の指定ブロック高まで自身の鍵下でコインをロックし、PoS ステーキング重みを最大3倍に高めます。',
    detail: 'ロック中も自己管理のままで継続ステーキングでき、期間が長いほど（最大50,000ブロック）倍率が 1x から 3x へ上昇します。',
    example: '1,000 KRISTA を 50,000ブロック（約17日）ロックすると、3,000 KRISTA 相当の有効重みになります。'
  }),
  pob: Object.freeze({
    plainTitle: '永久バーン重み倍率（最大 6x）',
    oneLiner: '使用不能なバーンアドレスへ KRISTA を送ることで、時間減衰付きで最大6倍のステーキング重みボーナスを得ます。',
    detail: 'バーンされたコインは供給量から永久に除外されます。ボーナスは500,000ブロック（約173日）かけて線形減衰し、UTXO分割の公平性上限があります。',
    example: '本格的なステーカー向けの高度な選択肢であり、通常の送金ではコインをバーンする必要はありません。'
  }),
  pom: Object.freeze({
    plainTitle: 'マスターノード稼働ロイヤリティ加算（1.25x）',
    oneLiner: '継続稼働している 4,200 KRISTA マスターノードに対し、PoS ステーキング重みを最大 +25% 加算します。',
    detail: '公平性ルールにより従来の2xから1.25xへ調整され、PoL（3x）や一般ステーカーを圧迫せず安定稼働を報奨します。',
    example: '100,000ブロック連続稼働したマスターノードは、MN報酬に加えて1.25xの重み倍率を得ます。'
  }),
  llmq: Object.freeze({
    plainTitle: 'マスターノード署名評議会（ファイナリティ）',
    oneLiner: '輪番制のマスターノード群が集約 BLS 署名で各ブロックに共同署名し、不可逆な確定性（ファイナリティ）を保証します。',
    detail: '稼働 MN 数に応じて5〜15名（3/5〜8/15 の BFT 過半数）で動的に構成され、純ブロック報酬の10%を分配します。',
    example: 'LLMQ クォーラム署名が付いたブロックは、後から密かに巻き戻すことができません。'
  }),
  adam: Object.freeze({
    plainTitle: '11+1 協調型ブロック生成システム',
    oneLiner: '勝者総取りの競争ではなく、毎ブロック選ばれる11名のバリデーターと1名のコーディネーターが協力して生成します。',
    detail: '選ばれた11枠のみが軽量マルチアルゴリズム問題を解くため、ASIC 寡占を防ぎ消費電力を大幅に抑えられます。',
    example: '30秒ごとに新しい VRF シードで委員会が交代し、解答した各枠へ均等に報酬が支払われます。'
  }),
  model_d: Object.freeze({
    plainTitle: '均衡型ブロック報酬配分モデル',
    oneLiner: '純ブロック報酬をマスターノード基盤（45%）と稼働バリデーター・生成者（55%）へバランス良く配分します。',
    detail: '7%の開発者トレジャリー控除後、純報酬の35%がパッシブMN、10%がLLMQ署名者、15%がブロック生成者（PoS時はステーカー12%+コーディネーター3%）、40%が11枠へ均等配分されます。',
    example: '未解決や空席の枠報酬は自動的に50%プロトコルバーン＋50%開発者トレジャリーへ送られます。'
  }),
  mescal: Object.freeze({
    plainTitle: 'ガス代不要の宣言型スマートコントラクト',
    oneLiner: 'ループのない JSON テンプレートを Layer-1 の Bitcoin Script と Taproot（kt1p...）へ直接コンパイルする契約機構です。',
    detail: 'エスクロー、相続スイッチ、HTLC アトミックスワップ、時間ロック金庫などを予測不可能なガス料金リスクなしで実行できます。',
    example: 'Solidity を書かずに、2-of-3 仲裁付きエスクローを kt1p... アドレスへワンクリック設定できます。'
  }),
  taproot: Object.freeze({
    plainTitle: '次世代プライバシー＆コントラクトアドレス',
    oneLiner: 'kt1p... で始まるアドレスは高速な Schnorr 署名と秘匿性の高い MESCAL 契約分岐の両方に対応します。',
    detail: '日常の送金には KT...（P2PKH）が使われ、kt1p...（BIP-350 Bech32m）は未使用の契約条件をチェーン上で非公開に保ちます。',
    example: '実際に実行された支出条件の分岐だけがブロックチェーンに公開されます。'
  }),
  masternode: Object.freeze({
    plainTitle: 'ネットワーク基幹サーバー',
    oneLiner: '4,200 KRISTA を担保に 24時間365日稼働し、ADAM 検証と LLMQ 確定署名に参加するフルノードです。',
    detail: 'KTDIP3 の Hot/Cold 分離により 4,200 KRISTA はコールドウォレットに残したまま、VPS には支出権限のない BLS 運用鍵のみを置きます。',
    example: '1つの固定 IPv4 サーバー上で複数のマスターノード（Multi-MN）を運用できます。'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'オンチェーン決定論的マスターノード標準',
    oneLiner: 'マスターノード登録（ProRegTx）をチェーン上に保持し、所有者鍵と運用者鍵を明確に分離する規格です。',
    detail: '全ノードが完全に同一の有効 MN リストを算出し、VPS の運用鍵から担保の 4,200 KRISTA を動かすことは不可能です。',
    example: 'コールドウォレットで Start を押すと ProRegTx トランザクションが自動配信されます。'
  }),
  spv: Object.freeze({
    plainTitle: '高速・同期不要のライト検証',
    oneLiner: '数GBの全ブロックチェーンをダウンロードせず、Merkle 証明とブロックヘッダーだけで安全に検証する方式です。',
    detail: '秘密鍵は端末から一切出ません。公開スクリプトハッシュのみ照会し、ローカル署名と複数サーバーの先端比較を行います。',
    example: 'ライトウォレット、ブラウザ拡張、モバイルアプリが数秒で起動・利用できます。'
  }),
  psbt: Object.freeze({
    plainTitle: 'オフライン＆複数者署名標準フォーマット',
    oneLiner: 'オンライン端末と隔離されたコールドウォレットや共同保有者間で安全に未署名・部分署名取引を受け渡す BIP174 形式です。',
    detail: '監視ウォレットで取引を作成し、オフライン端末で署名・統合してからネットワークへブロードキャストします。',
    example: 'エアギャップ環境でのコールド署名や共同マスターノード出資に最適です。'
  }),
  cltv: Object.freeze({
    plainTitle: 'ブロック高・日時ロックルール',
    oneLiner: '指定したブロック高または日時に到達するまで出力の使用をプロトコルレベルで禁止する仕組みです。',
    detail: '目標ブロック高に到達すると、特別な操作なしに通常の秘密鍵で自動的に支出可能になります。',
    example: 'Coin-Lock、PoW-Lock、および PoL ステーキング倍率の基盤技術です。'
  }),
  utxo: Object.freeze({
    plainTitle: 'ウォレット内の未使用コイン片',
    oneLiner: 'あなたの残高はアドレスに紐づく個々の未使用トランザクション出力（UTXO）の合計です。',
    detail: '各 UTXO は独立して管理（使用可能・ロック中・成熟待ち）され、ライトウォレットは通常送金時にロック中の UTXO を自動保護します。',
    example: 'KRISTA を送金する際、ロック中の 250 KRISTA Coin-Lock 用 UTXO は自動的にスキップされます。'
  }),
  immature: Object.freeze({
    plainTitle: '新規報酬の成熟待機（100ブロック）',
    oneLiner: '採掘・ステーキング・マスターノードの新規報酬は支出可能になるまで100承認（Mainnetで約50分）が必要です。',
    detail: 'Mainnet では100ブロック（Testnet は15、Regtest は10）待つことで孤立ブロック報酬の誤使用を防ぎます。',
    example: '100承認が完了すると、未成熟残高が自動的に「使用可能」へ移動します。'
  })
});
