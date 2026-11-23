import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_ES: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: 'Asiento de Validador Bloqueado 24h',
    oneLiner: 'Bloquea 250 KRISTA en tu propia billetera durante 24 horas (2.880 bloques) para optar a un asiento prioritario de validador.',
    detail: 'Tus monedas nunca salen de tus claves privadas; un bloqueo temporal en cadena (CLTV) impide gastarlas hasta la altura objetivo y luego las libera automáticamente.',
    example: 'Bloquea 250 KRISTA para competir por el asiento Coin-Lock y recibir una parte igualitaria del 40% del comité.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Entrada a Minería con Bajo Colateral',
    oneLiner: 'Bloquea 10 KRISTA y resuelve un breve acertijo de CPU para entrar en la pista abierta de validadores PoW.',
    detail: 'Diseñado para frenar el spam sin exigir el capital de un Masternode. Tus 10 KRISTA permanecen bajo tus claves y se desbloquean tras 2.880 bloques.',
    example: 'Regístrate con 10 KRISTA para competir por asientos PoW abiertos con recompensas iguales por asiento.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Minería Inicial sin Saldo (0 KRISTA)',
    oneLiner: 'Únete a la minería con 0 KRISTA resolviendo un cálculo de CPU para un turno de ~2 horas (240 bloques).',
    detail: 'Reserva un cupo permanente de acceso abierto para que nuevos usuarios ganen sus primeros KRISTA directamente del protocolo sin pasar por un exchange.',
    example: 'Empieza con 0 KRISTA, acumula recompensas y asciende luego a un asiento PoW-Lock de 10 KRISTA.'
  }),
  pol: Object.freeze({
    plainTitle: 'Multiplicador de Staking por Plazo (hasta 3x)',
    oneLiner: 'Bloquea monedas hasta una altura de bloque futura bajo tus claves para aumentar tu peso PoS hasta 3 veces.',
    detail: 'Las monedas siguen bajo tu custodia haciendo staking mientras el bloqueo esté vigente; cuanto mayor sea el plazo (hasta 50.000 bloques), mayor el multiplicador.',
    example: 'Bloquear 1.000 KRISTA durante 50.000 bloques (~17 días) otorga un peso efectivo de 3.000 KRISTA.'
  }),
  pob: Object.freeze({
    plainTitle: 'Multiplicador Permanente por Quema (hasta 6x)',
    oneLiner: 'Quemar KRISTA hacia una dirección verificablemente irrecuperable aumenta tu peso de staking hasta 6x de forma decreciente.',
    detail: 'Las monedas quemadas salen de circulación para siempre. La bonificación decae linealmente en 500.000 bloques (~173 días) con tope por equidad entre UTXOs.',
    example: 'Opción avanzada para stakers dedicados; en transferencias diarias nunca hace falta quemar monedas.'
  }),
  pom: Object.freeze({
    plainTitle: 'Bono de Lealtad Masternode (1.25x)',
    oneLiner: 'Premia a los Masternodes de 4.200 KRISTA activos sin interrupciones con hasta +25% de peso extra en PoS.',
    detail: 'Equilibrado en 1.25x bajo las reglas de equidad para premiar la disponibilidad sin opacar a PoL (3x) ni a stakers comunes.',
    example: 'Un Masternode continuo durante 100.000 bloques recibe un multiplicador 1.25x junto a sus pagos de MN.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Consejo Firmante de Masternodes (Finalidad)',
    oneLiner: 'Un grupo rotatorio de Masternodes firma cada bloque con firmas BLS agregadas para sellar su finalidad irreversible.',
    detail: 'Escala de 5 a 15 miembros (mayoría BFT de 3/5 a 8/15) y comparte el 10% de la recompensa neta de cada bloque.',
    example: 'Cuando un bloque recibe la firma LLMQ, se elimina el riesgo de reorganizaciones silenciosas o doble gasto.'
  }),
  adam: Object.freeze({
    plainTitle: 'Producción Cooperativa de Bloques (11+1)',
    oneLiner: 'En lugar de una carrera donde uno gana todo, 11 validadores elegidos + 1 coordinador cooperan para producir cada bloque.',
    detail: 'Solo los 11 asientos elegidos resuelven acertijos multialgoritmo ligeros, evitando monopolios ASIC con mínimo consumo eléctrico.',
    example: 'Cada 30 segundos una semilla VRF rota el comité y paga por igual a cada asiento resuelto.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Distribución Equilibrada de Recompensas',
    oneLiner: 'Reparte el premio neto entre infraestructura Masternode (45%) y validadores/productores activos (55%).',
    detail: 'Tras el 7% de Tesorería de Desarrollo, 35% va al MN pasivo, 10% a firmantes LLMQ, 15% al productor (12% staker + 3% coordinador en PoS) y 40% entre los 11 asientos.',
    example: 'Las recompensas de asientos vacíos se dividen 50% a quema automática y 50% a la Tesorería.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Contratos Inteligentes sin Gas',
    oneLiner: 'Plantillas JSON sin bucles compiladas directamente a Bitcoin Script y salidas Taproot (kt1p...) de Capa 1.',
    detail: 'Admite custodia (escrow), llaves de herencia, intercambios atómicos HTLC y bóvedas temporales sin riesgo de tarifas impredecibles.',
    example: 'Crea un depósito en garantía 2-de-3 con árbitro en una dirección kt1p... sin escribir Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Dirección Moderna de Privacidad y Contratos',
    oneLiner: 'Las direcciones kt1p... admiten firmas Schnorr por clave única y ramas privadas de contratos MESCAL.',
    detail: 'Para envíos cotidianos se usa KT... (P2PKH), mientras kt1p... (BIP-350 Bech32m) mantiene ocultas en la cadena las ramas no ejecutadas.',
    example: 'Solo se revela públicamente la condición de gasto que realmente se utilizó.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Servidor Troncal de la Red',
    oneLiner: 'Nodo completo 24/7 respaldado por 4.200 KRISTA de colateral que participa en ADAM y en la finalidad LLMQ.',
    detail: 'Con la separación Hot/Cold de KTDIP3, tus 4.200 KRISTA permanecen en tu billetera fría y el VPS solo guarda la clave BLS operadora.',
    example: 'Se pueden ejecutar múltiples Masternodes compartiendo una misma IPv4 estática.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Estándar Determinista de Masternode On-Chain',
    oneLiner: 'Almacena el estado de cada Masternode en la cadena (ProRegTx) separando las claves de dueño y operador.',
    detail: 'Todos los nodos calculan idéntica lista activa y el operador del VPS jamás puede gastar tu colateral de 4.200 KRISTA.',
    example: 'Al pulsar Iniciar en tu billetera fría se emite automáticamente la transacción ProRegTx.'
  }),
  spv: Object.freeze({
    plainTitle: 'Verificación Ligera mediante Pruebas Merkle',
    oneLiner: 'Verifica transacciones con pruebas Merkle y cabeceras sin descargar gigabytes de historia completa.',
    detail: 'Tus claves privadas nunca abandonan el dispositivo: la billetera consulta hashes públicos, firma localmente y contrasta la punta entre varios servidores.',
    example: 'Las billeteras ligeras, de navegador y móviles sincronizan en segundos.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Formato de Firma Offline y Multifirma',
    oneLiner: 'Estándar BIP174 para intercambiar transacciones sin firmar o parcialmente firmadas entre dispositivos en línea y sin conexión.',
    detail: 'Prepara la transacción en modo solo-lectura, fírmala fuera de línea, combina firmas y transmítela a la red.',
    example: 'Ideal para firma fría aislada de internet o financiación compartida de un Masternode.'
  }),
  cltv: Object.freeze({
    plainTitle: 'Bloqueo Temporal por Bloque o Fecha',
    oneLiner: 'Regla del protocolo que impide gastar una salida antes de una altura de bloque o marca de tiempo elegida.',
    detail: 'Cuando la cadena alcanza la altura fijada, la salida vuelve a ser gastable automáticamente con tu clave normal.',
    example: 'Es el mecanismo base detrás de Coin-Lock, PoW-Lock y el staking PoL.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Monedas Individuales sin Gastar',
    oneLiner: 'Tu saldo total equivale a la suma de todas las salidas no gastadas (UTXO) asociadas a tus direcciones.',
    detail: 'Cada UTXO es independiente y puede estar libre, bloqueado o inmaduro. La billetera ligera protege automáticamente los UTXO bloqueados al enviar.',
    example: 'Si envías KRISTA, el selector evita tocar tu pieza bloqueada de 250 KRISTA.'
  }),
  immature: Object.freeze({
    plainTitle: 'Madurez de Recompensas Recientes (100 Bloques)',
    oneLiner: 'Los premios recién generados por minería, staking o Masternode requieren 100 confirmaciones (~50 min en Mainnet).',
    detail: '100 bloques en Mainnet (15 en Testnet, 10 en Regtest) evitan que se gasten premios de bloques huérfanos.',
    example: 'Al completar 100 confirmaciones, pasan automáticamente a Saldo Disponible.'
  })
});
