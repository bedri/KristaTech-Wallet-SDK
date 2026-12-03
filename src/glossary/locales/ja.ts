import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_JA: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24時間ロック型バリデーター枠',
    oneLiner: '自分のウォレット内で 250 KRISTA を24時間（2,880ブロック）ロックし、5つの Coin-Lock 枠を競います。',
    detail: 'コインは常にあなたの秘密鍵の下にとどまり、オンチェーンの時間ロック（CLTV）により目標ブロック高まで支出を防いだ後、自動解除されます。',
    example: '250 KRISTA をロックして10枠 ADAM 委員会の 5 Coin-Lock 枠に参加し、純報酬35%+を分け合います。'
  }),
  pow_lock: Object.freeze({
    plainTitle: '旧 PoW-Lock 枠（v2.3+ で廃止）',
    oneLiner: 'KTIP-0016 により無担保の 0 KRISTA 無料エントリーへ置き換えられた旧 10 KRISTA ロック方式です。',
    detail: '過去ブロックの取引識別のみに残されており、新規マイナーは 0 KRISTA（registerminer pow）または 250 KRISTA Coin-Lock を使用します。',
    example: '10 KRISTA の預託は不要です。そのまま 0 KRISTA から始められます。'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: '無料スターター採掘（0 KRISTA）',
    oneLiner: 'KRISTA 残高 0 のまま CPU 計算のみで約2時間（240ブロック・上限150人）のエントリー枠に参加できます。',
    detail: '10枠 ADAM 委員会に5つの常設無料枠を確保し、新規ユーザーが取引所なしで報酬を得られるようにします。',
    example: '0 KRISTA から報酬を貯め、250 KRISTA の Coin-Lock 枠へステップアップできます。'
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
    plainTitle: 'マスターノード署名評議会（2/3+1 BFT確定性）',
    oneLiner: '輪番制マスターノード評議会が O(1) 99バイトのコンパクト BLS 署名で各ブロックにファイナリティを与えます。',
    detail: '稼働 MN 数に応じて5〜15名（4/5〜11/15 BFT 過半数）で動的構成され、1ブロック遅延で純報酬の最大35%を分配します。',
    example: 'LLMQ クォーラム署名が付いたブロックは、後から密かに巻き戻すことができません。'
  }),
  adam: Object.freeze({
    plainTitle: 'KTIP-0016 5+5 協調ブロック生成',
    oneLiner: '役割分離により10枠マイナー委員会（5 Coin-Lock + 5 無料）と MN コーディネーターが協調します。',
    detail: '選ばれた10採掘枠のみが17アルゴリズム問題を解き、MN は LLMQ 確定性と調整に専念します。',
    example: '30秒ごとに VRF シードで5+5委員会が交代し、解答した各枠へ均等に支払われます。'
  }),
  model_d: Object.freeze({
    plainTitle: '均衡型 Model D 報酬配分（45/35/20）',
    oneLiner: 'KTIP-0015 により純報酬93%をマスターノード（45%）・ADAM（35%+）・生成者（20%）へ配分します。',
    detail: '7%トレジャリー（240ブロック周期）後、パッシブMN 10%、LLMQ最大35%（M<25時はM/25余剰をADAMへ）、10採掘枠35%+、生成者20%（PoSは17%+3%）。',
    example: '空席の報酬枠は KTBRN により50%バーン＋50%トレジャリーへ送られます。'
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
    example: 'Coin-Lock (250 KRISTA) および PoL ステーキング倍率の基盤技術です。'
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
