import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_PT: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: 'Assento de Validador Bloqueado por 24h',
    oneLiner: 'Bloqueie 250 KRISTA na sua carteira por 24 horas (2.880 blocos) para disputar um dos 5 assentos Coin-Lock.',
    detail: 'Suas moedas nunca saem das suas chaves privadas; um bloqueio temporal na cadeia (CLTV) impede o gasto até a altura alvo e depois desbloqueia automaticamente.',
    example: 'Bloqueie 250 KRISTA para disputar os 5 assentos Coin-Lock no comitê ADAM de 10 lugares (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Entrada PoW-Lock Legada (Descontinuada v2.3+)',
    oneLiner: 'Bloqueio histórico de 10 KRISTA substituído pelo KTIP-0016 em favor da mineração gratuita de 0 KRISTA.',
    detail: 'Mantido apenas para indexar transações antigas; novos mineradores usam 0 KRISTA (registerminer pow) ou 250 KRISTA Coin-Lock.',
    example: 'Não é mais preciso depositar 10 KRISTA — comece diretamente com 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Mineração Inicial Gratuita (0 KRISTA)',
    oneLiner: 'Participe com 0 KRISTA via CPU em um turno de ~2 horas (240 blocos, limite de 150 mineradores).',
    detail: 'Reserva 5 vagas permanentes no comitê ADAM de 10 assentos para novos usuários ganharem KRISTA sem corretora ou faucet.',
    example: 'Comece com 0 KRISTA, acumule recompensas e avance para um assento Coin-Lock de 250 KRISTA.'
  }),
  pol: Object.freeze({
    plainTitle: 'Multiplicador de Staking por Prazo (até 3x)',
    oneLiner: 'Bloqueie moedas até uma altura futura sob suas chaves para multiplicar seu peso em PoS em até 3 vezes.',
    detail: 'As moedas ficam sob autocustódia e fazem staking continuamente durante o bloqueio; quanto maior o prazo (até 50.000 blocos), maior o multiplicador.',
    example: 'Bloquear 1.000 KRISTA por 50.000 blocos (~17 dias) gera 3.000 KRISTA de peso efetivo.'
  }),
  pob: Object.freeze({
    plainTitle: 'Multiplicador Permanente de Queima (até 6x)',
    oneLiner: 'Queimar KRISTA para um endereço comprovadamente irrecuperável eleva seu peso ativo de staking em até 6x de forma decrescente.',
    detail: 'Moedas queimadas saem de circulação para sempre. O bônus decai linearmente ao longo de 500.000 blocos (~173 dias) com teto por equidade de UTXO.',
    example: 'Recurso avançado opcional para stakers dedicados; desnecessário em transferências comuns.'
  }),
  pom: Object.freeze({
    plainTitle: 'Bônus de Fidelidade Masternode (1,25x)',
    oneLiner: 'Premia Masternodes de 4.200 KRISTA continuamente ativos com até +25% extras no peso de PoS.',
    detail: 'Calibrado em 1,25x pelas regras de equidade para recompensar disponibilidade sem ofuscar o PoL (3x) ou stakers comuns.',
    example: 'Um Masternode contínuo por 100.000 blocos ganha fator 1,25x junto aos seus rendimentos de MN.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Conselho Assinante de Masternodes (Finalidade BFT 2/3+1)',
    oneLiner: 'Um quórum rotativo de Masternodes coassina cada bloco com assinatura BLS compacta O(1) de 99 bytes.',
    detail: 'Escala de 5 a 15 membros (maioria BFT de 4/5 a 11/15) e divide até 35% da recompensa líquida (lag-1).',
    example: 'Após receber a assinatura LLMQ, um bloco não pode ser reorganizado silenciosamente.'
  }),
  adam: Object.freeze({
    plainTitle: 'Produção Cooperativa de Blocos (KTIP-0016 5+5)',
    oneLiner: 'Separação estrita de papéis: um comitê minerador de 10 assentos (5 Coin-Lock + 5 Gratuitos) coopera com coordenadores MN.',
    detail: 'Apenas os 10 assentos mineradores resolvem desafios de 17 algoritmos enquanto Masternodes cuidam da LLMQ e coordenação.',
    example: 'A cada 30 segundos uma semente VRF alterna o comitê 5+5 e remunera cada assento resolvido igualmente.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Distribuição Equilibrada Model D (45/35/20)',
    oneLiner: 'Divide os 93% líquidos entre Masternodes (45%), mineradores ADAM (35%+) e Produtores (20%) com KTIP-0015.',
    detail: 'Após 7% da Tesouraria (época de 240 blocos): 10% MN passivo, até 35% LLMQ (com M < 25 a sobra M/25 vai ao ADAM), 35%+ aos 10 assentos e 20% ao produtor (17% staker + 3% coord).',
    example: 'Assentos vagos são divididos via KTBRN em 50% queima automática e 50% Tesouraria.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Contratos Inteligentes Declarativos sem Gas',
    oneLiner: 'Modelos JSON sem loops compilados diretamente para Bitcoin Script e saídas Taproot (kt1p...) na Camada 1.',
    detail: 'Suporta custódia (escrow), chaves de herança, trocas atômicas HTLC e cofres temporais com execução previsível sem risco de taxa extra.',
    example: 'Crie um escrow 2-de-3 com árbitro em um endereço kt1p... sem escrever Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Endereço Moderno de Privacidade e Contratos',
    oneLiner: 'Endereços iniciados com kt1p... aceitam assinaturas Schnorr diretas e ramos privados de contratos MESCAL.',
    detail: 'Pagamentos do dia a dia usam KT... (P2PKH), enquanto kt1p... (BIP-350 Bech32m) mantém ocultas na rede as condições não usadas.',
    example: 'Apenas o caminho de gasto realmente executado é revelado na blockchain.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Servidor Pilar da Rede',
    oneLiner: 'Nó completo 24/7 garantido por 4.200 KRISTA que participa da validação ADAM e da finalidade LLMQ.',
    detail: 'Com a separação Hot/Cold KTDIP3, seus 4.200 KRISTA permanecem na carteira fria e o VPS guarda somente a chave operadora BLS.',
    example: 'Vários Masternodes podem compartilhar um mesmo endereço IPv4 estático.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Padrão Determinístico Masternode On-Chain',
    oneLiner: 'Armazena registros de Masternodes na cadeia (ProRegTx) separando chaves de proprietário e operador.',
    detail: 'Todos os nós calculam exatamente a mesma lista ativa e o operador do VPS jamais consegue gastar seu colateral.',
    example: 'Ao clicar em Iniciar na Carteira Fria, a transação ProRegTx é enviada automaticamente.'
  }),
  spv: Object.freeze({
    plainTitle: 'Verificação Leve por Prova Merkle',
    oneLiner: 'Valida transações com provas Merkle e cabeçalhos de blocos sem baixar gigabytes de histórico.',
    detail: 'Suas chaves privadas nunca saem do aparelho: a carteira consulta scripthashes públicos, assina localmente e confere múltiplos servidores.',
    example: 'Carteiras leve, extensão de navegador e celular sincronizam em segundos.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Formato de Assinatura Offline e Multi-Partes',
    oneLiner: 'Padrão BIP174 para trafegar transações não assinadas ou parcialmente assinadas entre dispositivos online e offline.',
    detail: 'Monte em carteira somente-leitura, assine desconectado da internet, combine as assinaturas e transmita à rede.',
    example: 'Ideal para assinatura fria isolada ou financiamento conjunto de Masternodes.'
  }),
  cltv: Object.freeze({
    plainTitle: 'Bloqueio Temporal por Bloco ou Data',
    oneLiner: 'Regra de protocolo que impede o gasto de uma saída antes de uma altura de bloco ou horário definido.',
    detail: 'Quando o bloco alvo é atingido, o saldo volta a ficar disponível automaticamente com sua chave normal.',
    example: 'Dá suporte a Coin-Lock (250 KRISTA) e multiplicadores PoL.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Moedas Individuais Não Gastas',
    oneLiner: 'Seu saldo total resulta da soma das saídas não gastas (UTXOs) vinculadas aos seus endereços.',
    detail: 'Cada UTXO é independente (livre, bloqueado ou em maturação). A carteira leve protege UTXOs bloqueados automaticamente ao enviar.',
    example: 'Ao transferir KRISTA, a carteira ignora automaticamente seu UTXO bloqueado de 250 KRISTA.'
  }),
  immature: Object.freeze({
    plainTitle: 'Maturação de Novas Recompensas (100 Blocos)',
    oneLiner: 'Novas recompensas de mineração, staking ou Masternode exigem 100 confirmações (~50 min na Mainnet).',
    detail: '100 blocos na Mainnet (15 na Testnet, 10 na Regtest) protegem contra gastos de recompensas em blocos órfãos.',
    example: 'Após 100 confirmações, o valor muda automaticamente para Saldo Disponível.'
  })
});
