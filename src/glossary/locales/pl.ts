import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_PL: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-Godzinne Zablokowane Miejsce Walidatora',
    oneLiner: 'Zablokuj 250 KRISTA we własnym portfelu na 24 godziny (2 880 bloków), aby zakwalifikować się do dedykowanego miejsca w komitecie.',
    detail: 'Twoje monety nigdy nie opuszczają Twoich kluczy prywatnych; blokada czasowa w łańcuchu (CLTV) chroni je do docelowej wysokości bloku i potem zwalnia automatycznie.',
    example: 'Zablokuj 250 KRISTA, aby konkurować o miejsce Coin-Lock z równym udziałem w puli komitetu.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Wejście do Kopania z Niskim Zabezpieczeniem',
    oneLiner: 'Zablokuj 10 KRISTA i rozwiąż krótką zagadkę CPU, aby dołączyć do otwartej ścieżki walidatorów PoW.',
    detail: 'Chroni sieć przed spamem Sybil bez wymogu kapitału Masternode. Twoje 10 KRISTA pozostaje pod Twoimi kluczami i odblokowuje się po 2 880 blokach.',
    example: 'Zarejestruj 10 KRISTA, aby rywalizować o otwarte miejsca PoW z równą nagrodą na miejsce.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Startowe Kopanie bez Salda (0 KRISTA)',
    oneLiner: 'Dołącz do kopania z 0 KRISTA dzięki obliczeniom CPU na ok. 2-godzinną sesję próbną (240 bloków).',
    detail: 'Rezerwuje stałe otwarte miejsca startowe, aby nowi użytkownicy mogli zdobyć pierwsze KRISTA bez giełdy lub kranika.',
    example: 'Zacznij od 0 KRISTA, zbierz pierwsze nagrody i awansuj do poziomu 10 KRISTA PoW-Lock.'
  }),
  pol: Object.freeze({
    plainTitle: 'Terminowy Mnożnik Stakingu (do 3x)',
    oneLiner: 'Zablokuj monety do przyszłego bloku pod własnymi kluczami, aby zwiększyć wagę PoS nawet 3-krotnie.',
    detail: 'Zablokowane monety pozostają pod Twoją kontrolą i stale pracują w stakingu; im dłuższa blokada (do 50 000 bloków), tym wyższy mnożnik.',
    example: 'Zablokowanie 1 000 KRISTA na 50 000 bloków (~17 dni) daje efektywną wagę 3 000 KRISTA.'
  }),
  pob: Object.freeze({
    plainTitle: 'Stały Mnożnik Spalania (do 6x)',
    oneLiner: 'Wysłanie KRISTA na nieodwracalny adres spalenia podnosi aktywną wagę stakingu do 6x ze spadkiem w czasie.',
    detail: 'Spalone monety znikają trwale z obiegu. Bonus maleje liniowo przez 500 000 bloków (~173 dni) z limitem dla sprawiedliwości UTXO.',
    example: 'Zaawansowana opcja dla stałych stakerów; przy zwykłych przelewach nigdy nie trzeba spalać monet.'
  }),
  pom: Object.freeze({
    plainTitle: 'Bonus Lojalnościowy Masternode (1,25x)',
    oneLiner: 'Nagradza stale aktywne Masternody 4 200 KRISTA dodatkowym bonusem do +25% wagi w PoS.',
    detail: 'Zrównoważony na poziomie 1,25x według zasad Fairness, aby doceniać niezawodność bez przytłaczania PoL (3x) i małych stakerów.',
    example: 'Masternode działający bez przerwy przez 100 000 bloków otrzymuje mnożnik 1,25x obok nagród MN.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Rada Podpisująca Masternodów (Finalność)',
    oneLiner: 'Rotująca grupa Masternodów współpodpisuje każdy blok zagregowanymi podpisami BLS, zapewniając nieodwracalną finalność.',
    detail: 'Skaluje się od 5 do 15 członków (większość BFT 3/5 do 8/15) i dzieli 10% nagrody netto bloku.',
    example: 'Blok z podpisem LLMQ eliminuje ryzyko cichych reorganizacji łańcucha lub podwójnego wydatkowania.'
  }),
  adam: Object.freeze({
    plainTitle: 'Współpraca w Produkcji Bloków (11+1)',
    oneLiner: 'Zamiast wyścigu zwycięzca-bierze-wszystko, 11 wybranych walidatorów + 1 koordynator wspólnie tworzy każdy blok.',
    detail: 'Tylko 11 wybranych miejsc rozwiązuje lekkie wieloalgorytmiczne zadania, co zapobiega dominacji ASIC i oszczędza energię.',
    example: 'Co 30 sekund nowe ziarno VRF zmienia skład komitetu i wypłaca równe nagrody za rozwiązane miejsca.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Zrównoważony Podział Nagród za Blok',
    oneLiner: 'Dzieli nagrodę netto między infrastrukturę Masternode (45%) oraz aktywnych walidatorów/producentów (55%).',
    detail: 'Po 7% dla Skarbca Deweloperskiego, 35% trafia do pasywnego MN, 10% do sygnatariuszy LLMQ, 15% do producenta (12% staker + 3% koordynator w PoS) i 40% równo na 11 miejsc.',
    example: 'Nieodebrane udziały pustych miejsc dzielą się w 50% na automatyczne spalanie i 50% na Skarbiec.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Deklaratywne Smart Kontrakty bez Gazu',
    oneLiner: 'Szablony JSON bez pętli kompilowane bezpośrednio do Bitcoin Script i wyjść Taproot (kt1p...) warstwy 1.',
    detail: 'Obsługuje depozyty escrow, klucze dziedziczenia, swapy atomowe HTLC i skarbce czasowe bez niespodzianek w opłatach.',
    example: 'Zablokuj środki w escrow 2-z-3 z arbitrem pod adresem kt1p... bez pisania kodu Solidity.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Nowoczesny Adres Prywatności i Kontraktów',
    oneLiner: 'Adresy zaczynające się od kt1p... obsługują podpisy Schnorr oraz prywatne gałęzie kontraktów MESCAL.',
    detail: 'Zwykłe przelewy używają KT... (P2PKH), natomiast kt1p... (BIP-350 Bech32m) ukrywa w łańcuchu niewykorzystane warunki kontraktu.',
    example: 'Publicznie ujawniana jest tylko ta gałąź wydatku, która faktycznie została użyta.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Węzeł Szkieletowy Sieci',
    oneLiner: 'Całodobowy pełny węzeł zabezpieczony kwotą 4 200 KRISTA uczestniczący w walidacji ADAM i finalności LLMQ.',
    detail: 'Dzięki separacji Hot/Cold KTDIP3 Twoje 4 200 KRISTA zostaje w zimnym portfelu, a VPS ma jedynie klucz operatora BLS.',
    example: 'Na jednym statycznym adresie IPv4 można uruchomić wiele Masternodów.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Deterministyczny Standard Masternode On-Chain',
    oneLiner: 'Zapisuje stan Masternodów bezpośrednio w łańcuchu (ProRegTx) z czystym rozdziałem kluczy właściciela i operatora.',
    detail: 'Każdy węzeł wylicza tę samą listę aktywnych Masternodów, a klucz VPS nigdy nie może wydać Twojego zabezpieczenia.',
    example: 'Kliknięcie Start w zimnym portfelu automatycznie wysyła transakcję ProRegTx.'
  }),
  spv: Object.freeze({
    plainTitle: 'Lekka Weryfikacja Dowodami Merkle',
    oneLiner: 'Weryfikuje transakcje za pomocą dowodów Merkle i nagłówków bloków bez pobierania gigabajtów danych.',
    detail: 'Klucze prywatne nie opuszczają urządzenia: portfel pobiera publiczne scripthashe, podpisuje lokalnie i porównuje wiele serwerów.',
    example: 'Lekki portfel, wtyczka do przeglądarki i aplikacja mobilna synchronizują się w kilka sekund.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Format Podpisu Offline i Wielostronnego',
    oneLiner: 'Standard BIP174 do bezpiecznego przekazywania niepodpisanych lub częściowo podpisanych transakcji między urządzeniami.',
    detail: 'Przygotuj transakcję w trybie tylko do odczytu, podpisz offline, połącz podpisy i wyślij do sieci.',
    example: 'Idealny do zimnego podpisywania bez internetu lub wspólnego finansowania Masternoda.'
  }),
  cltv: Object.freeze({
    plainTitle: 'Blokada Czasowa Wysokości Bloku',
    oneLiner: 'Reguła protokołu uniemożliwiająca wydanie wyjścia przed wybraną wysokością bloku lub czasem.',
    detail: 'Po osiągnięciu docelowego bloku środki automatycznie stają się możliwe do wydania zwykłym kluczem prywatnym.',
    example: 'Napędza mechanizmy Coin-Lock, PoW-Lock oraz mnożniki PoL.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Niewydane Kawałki Monet w Portfelu',
    oneLiner: 'Twoje saldo to suma pojedynczych niewydanych wyjść transakcji (UTXO) należących do Twoich adresów.',
    detail: 'Każdy UTXO jest niezależny (dostępny, zablokowany lub dojrzewający). Lekki portfel automatycznie chroni zablokowane UTXO przy wysyłce.',
    example: 'Podczas zwykłego przelewu portfel automatycznie omija zablokowany UTXO 250 KRISTA Coin-Lock.'
  }),
  immature: Object.freeze({
    plainTitle: 'Dojrzewanie Nowych Nagród (100 Bloków)',
    oneLiner: 'Świeżo zdobyte nagrody z kopania, stakingu lub Masternode wymagają 100 potwierdzeń (~50 min w Mainnet).',
    detail: 'Wymóg 100 bloków w Mainnet (15 w Testnet, 10 w Regtest) chroni przed wydawaniem nagród z osieroconych bloków.',
    example: 'Po 100 potwierdzeniach środki automatycznie przechodzą do salda Dostępnego.'
  })
});
