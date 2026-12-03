import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_KO: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24시간 잠금 검증자 좌석',
    oneLiner: '내 지갑에 250 KRISTA를 24시간(2,880블록) 잠가 5개 Coin-Lock 좌석에 참여합니다.',
    detail: '코인은 개인키를 절대 벗어나지 않으며, 온체인 시간잠금(CLTV)이 목표 블록 높이까지 지출을 막은 뒤 만료 시 자동 해제합니다.',
    example: '250 KRISTA를 잠가 10좌석 ADAM 위원회 내 5개 Coin-Lock 좌석(순보상 35%+)에 참여합니다.'
  }),
  pow_lock: Object.freeze({
    plainTitle: '구형 PoW-Lock 트랙 (v2.3+ 종료)',
    oneLiner: 'KTIP-0016에서 무담보 0 KRISTA 무료 참여로 대체되어 종료된 과거 10 KRISTA 잠금 방식입니다.',
    detail: '과거 트랜잭션 분류용으로만 유지되며, 신규 채굴자는 0 KRISTA(registerminer pow) 또는 250 KRISTA Coin-Lock을 사용합니다.',
    example: '더 이상 10 KRISTA 예치가 필요 없으며 바로 0 KRISTA로 시작할 수 있습니다.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: '무료 스타터 채굴 (0 KRISTA)',
    oneLiner: 'KRISTA 없이 CPU 연산만으로 약 2시간(240블록·상한 150명) 무료 좌석에 참여할 수 있습니다.',
    detail: '10좌석 ADAM 위원회에 상시 5개 무료 좌석을 배정해 신규 사용자가 거래소 없이 첫 보상을 얻도록 돕습니다.',
    example: '0 KRISTA로 시작해 보상을 모은 뒤 250 KRISTA Coin-Lock 좌석으로 올라갈 수 있습니다.'
  }),
  pol: Object.freeze({
    plainTitle: '기간 잠금 스테이킹 배수 (최대 3x)',
    oneLiner: '미래 특정 블록 높이까지 본인 키 아래 코인을 잠가 PoS 스테이킹 가중치를 최대 3배까지 높입니다.',
    detail: '잠긴 코인도 자가 보관 상태로 계속 스테이킹되며, 기간이 길수록(최대 50,000블록) 배수가 1x에서 3x로 증가합니다.',
    example: '1,000 KRISTA를 50,000블록(약 17일) 동안 잠그면 3,000 KRISTA 상당의 유효 가중치를 얻습니다.'
  }),
  pob: Object.freeze({
    plainTitle: '영구 소각 가중치 배수 (최대 6x)',
    oneLiner: '사용 불가능한 소각 주소로 KRISTA를 보내 시간에 따라 감소하는 최대 6배의 활성 스테이킹 가중치를 얻습니다.',
    detail: '소각된 코인은 유통량에서 영구 제거됩니다. 개인 보너스는 500,000블록(약 173일) 동안 선형 감소하며 UTXO 분할 공정성 상한이 적용됩니다.',
    example: '장기 스테이커를 위한 고급 옵션이며, 일반 송금 사용자는 코인을 소각할 필요가 없습니다.'
  }),
  pom: Object.freeze({
    plainTitle: '마스터노드 가동 충성도 보너스 (1.25x)',
    oneLiner: '중단 없이 가동 중인 4,200 KRISTA 마스터노드에 PoS 가중치 최대 +25% 추가 보너스를 부여합니다.',
    detail: 'Fairness 규칙에 따라 기존 2x에서 1.25x로 균형을 맞춰 PoL(3x)이나 소규모 스테이커를 압도하지 않고 가동률을 보상합니다.',
    example: '100,000블록 연속 가동한 마스터노드는 MN 보상과 함께 1.25x 스테이킹 배수를 받습니다.'
  }),
  llmq: Object.freeze({
    plainTitle: '마스터노드 서명 위원회 (2/3+1 BFT 확정성)',
    oneLiner: '순환 마스터노드 정족수가 O(1) 99바이트 압축 BLS 서명으로 각 블록에 최종 확정성을 부여합니다.',
    detail: '활성 MN 수에 따라 5~15명(4/5~11/15 BFT 다수결)으로 확장되며 1블록 지연으로 순 보상의 최대 35%를 나눕니다.',
    example: '블록이 LLMQ 쿼럼 서명을 받으면 공격자가 은밀히 체인을 재구성하거나 이중 지불할 수 없습니다.'
  }),
  adam: Object.freeze({
    plainTitle: 'KTIP-0016 5+5 협력 블록 생성',
    oneLiner: '역할 분리를 통해 10좌석 채굴 위원회(5 Coin-Lock + 5 무료)와 MN 코디네이터가 협력합니다.',
    detail: '선정된 10개 채굴 좌석만 17개 알고리즘 퍼즐을 풀고, 마스터노드는 LLMQ 확정성과 조정을 전담합니다.',
    example: '30초마다 새 VRF 시드로 5+5 위원회가 교체되며 해결한 모든 좌석이 균등 보상을 받습니다.'
  }),
  model_d: Object.freeze({
    plainTitle: '균형 Model D 보상 분배 (45/35/20)',
    oneLiner: 'KTIP-0015로 순 보상 93%를 마스터노드(45%), ADAM 채굴자(35%+), 생성자(20%)에 분배합니다.',
    detail: '7% 재무부(240블록 주기) 후 패시브 MN 10%, LLMQ 최대 35%(M<25 시 M/25 잉여분은 ADAM 귀속), 10좌석 35%+, 생성자 20%(PoS 17%+3%).',
    example: '빈 좌석 보상은 KTBRN을 통해 자동으로 50% 소각 + 50% 재무부로 배분됩니다.'
  }),
  mescal: Object.freeze({
    plainTitle: '가스비 없는 선언형 스마트 컨트랙트',
    oneLiner: '반복문 없는 JSON 템플릿을 레이어1 Bitcoin Script 및 Taproot(kt1p...) 출력으로 직접 컴파일하는 계약 체계입니다.',
    detail: '에스크로, 상속 스위치, HTLC 아토믹 스왑, 시간잠금 금고를 가스비 예측 위험 없이 결정론적으로 실행합니다.',
    example: 'Solidity 작성 없이 클릭 한 번으로 2-of-3 중재 에스크로를 kt1p... 주소에 잠글 수 있습니다.'
  }),
  taproot: Object.freeze({
    plainTitle: '차세대 프라이버시 및 컨트랙트 주소',
    oneLiner: 'kt1p... 주소는 Schnorr 단일 서명 지출과 비공개 MESCAL 스마트 컨트랙트 분기를 모두 지원합니다.',
    detail: '일상 송금에는 KT...(P2PKH)를 사용하며, kt1p...(BIP-350 Bech32m)는 미사용 계약 조건을 체인 위에서 숨겨줍니다.',
    example: '블록체인에는 실제로 실행된 지출 분기만 공개됩니다.'
  }),
  masternode: Object.freeze({
    plainTitle: '네트워크 백본 서버',
    oneLiner: '4,200 KRISTA 담보로 24시간 운영되며 ADAM 검증과 LLMQ 확정 서명에 참여하는 풀 노드입니다.',
    detail: 'KTDIP3 핫/콜드 분리 구조 덕분에 4,200 KRISTA는 콜드 지갑에 남고 VPS에는 출금 권한이 없는 운영자 BLS 키만 둡니다.',
    example: '하나의 고정 IPv4 서버에서 여러 마스터노드(Multi-MN)를 함께 운영할 수 있습니다.'
  }),
  ktdip3: Object.freeze({
    plainTitle: '온체인 결정론적 마스터노드 표준',
    oneLiner: '마스터노드 등록 상태(ProRegTx)를 블록체인에 저장하고 소유자/운영자 키를 분리하는 프로토콜 표준입니다.',
    detail: '모든 노드가 동일한 활성 MN 목록을 계산하며 VPS 운영자 키는 담보를 지출할 수 없습니다.',
    example: '콜드 지갑에서 Start를 누르면 온체인 ProRegTx 트랜잭션이 자동 전파됩니다.'
  }),
  spv: Object.freeze({
    plainTitle: '동기화 대기 없는 빠른 경량 검증',
    oneLiner: '수 GB의 전체 블록체인을 받지 않고 Merkle 증명과 블록 헤더만으로 거래를 검증하는 경량 지갑 방식입니다.',
    detail: '개인키는 절대 서버로 전송되지 않습니다. 공개 scripthash만 조회해 기기 내부에서 서명하고 다수 서버의 체인 팁을 교차 검증합니다.',
    example: '라이트, 브라우저 확장, 모바일 지갑 모두 수초 만에 사용할 수 있습니다.'
  }),
  psbt: Object.freeze({
    plainTitle: '오프라인 및 다자간 서명 표준 형식',
    oneLiner: '온라인 지갑과 인터넷이 차단된 콜드 지갑 또는 다수 참여자 간에 미서명/부분서명 거래를 안전하게 주고받는 BIP174 형식입니다.',
    detail: '온라인 관찰 지갑에서 거래를 만든 뒤 오프라인에서 서명·결합하여 네트워크에 최종 전파합니다.',
    example: '에어갭 콜드 서명이나 공동 마스터노드 자금 조달에 이상적입니다.'
  }),
  cltv: Object.freeze({
    plainTitle: '온체인 블록/시간 잠금 규칙',
    oneLiner: '지정된 블록 높이 또는 시각 전까지 출력 지출을 프로토콜 차원에서 막는 보안 규칙입니다.',
    detail: '목표 블록 높이에 도달하면 별도 절차 없이 기존 개인키로 자동 지출 가능해집니다.',
    example: 'Coin-Lock(250 KRISTA) 및 PoL 스테이킹 배수의 핵심 기반입니다.'
  }),
  utxo: Object.freeze({
    plainTitle: '지갑 속 미사용 코인 조각',
    oneLiner: '보유 잔액은 주소에 속한 개별 미사용 거래 출력(UTXO)들의 합계입니다.',
    detail: '각 UTXO는 독립적이며(사용 가능/잠김/성숙 대기), 라이트 지갑은 일반 전송 시 잠긴 UTXO를 자동으로 보호합니다.',
    example: 'KRISTA를 보낼 때 잠긴 250 KRISTA Coin-Lock UTXO는 자동으로 건너뜁니다.'
  }),
  immature: Object.freeze({
    plainTitle: '신규 보상 성숙 대기 (100블록)',
    oneLiner: '새로 얻은 채굴·스테이킹·마스터노드 보상은 지출 전 100컨펌(Mainnet 약 50분)을 기다려야 합니다.',
    detail: 'Mainnet 100블록(Testnet 15블록, Regtest 10블록) 대기를 통해 고아 블록 보상의 조기 지출을 방지합니다.',
    example: '100컨펌이 완료되면 미성숙 잔액이 자동으로 사용 가능 잔액으로 이동합니다.'
  })
});
