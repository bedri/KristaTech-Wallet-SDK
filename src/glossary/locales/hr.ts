import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_HR: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24-satno Zaključano Mjesto Validatora',
    oneLiner: 'Zaključajte 250 KRISTA u novčaniku na 24 sata (2.880 blokova) kako biste konkurirali za jedno od 5 Coin-Lock mjesta.',
    detail: 'Vaši novčići nikada ne napuštaju vaše privatne ključeve; vremensko zaključavanje na lancu (CLTV) sprječava trošenje do ciljne visine bloka te se potom automatski otključava.',
    example: 'Zaključajte 250 KRISTA za natjecanje za 5 Coin-Lock mjesta u 10-članom odboru ADAM (35%+).'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Stariji PoW-Lock Ulaz (Ukinut v2.3+)',
    oneLiner: 'Povijesno zaključavanje od 10 KRISTA koje je KTIP-0016 zamijenio besplatnim sudjelovanjem za 0 KRISTA.',
    detail: 'Zadržano samo za indeksiranje starijih transakcija; novi rudari koriste 0 KRISTA (registerminer pow) ili 250 KRISTA Coin-Lock.',
    example: 'Polog od 10 KRISTA više nije potreban — započnite izravno s 0 KRISTA.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Besplatno Početno Rudarenje (0 KRISTA)',
    oneLiner: 'Pridružite se s 0 KRISTA putem CPU snage za probno razdoblje od oko 2 sata (240 blokova, limit 150).',
    detail: 'Rezervira 5 stalnih mjesta u 10-članom ADAM odboru kako bi novi korisnici zaradili KRISTA bez burze ili fauceta.',
    example: 'Krenite s 0 KRISTA, prikupite nagrade i prijeđite na 250 KRISTA Coin-Lock.'
  }),
  pol: Object.freeze({
    plainTitle: 'Oročeni Množitelj Stakinga (do 3x)',
    oneLiner: 'Zaključajte novčiće do buduće visine bloka pod vlastitim ključevima kako biste povećali PoS težinu do 3 puta.',
    detail: 'Zaključani novčići ostaju pod vašom kontrolom i kontinuirano sudjeluju u stakingu; što je dulje zaključavanje (do 50.000 blokova), veći je faktor.',
    example: 'Zaključavanje 1.000 KRISTA na 50.000 blokova (~17 dana) donosi 3.000 KRISTA učinkovite staking težine.'
  }),
  pob: Object.freeze({
    plainTitle: 'Trajni Množitelj Spaljivanja (do 6x)',
    oneLiner: 'Trajno slanje KRISTA na nepotrošivu adresu za spaljivanje podiže aktivnu težinu stakinga do 6x uz postupno opadanje.',
    detail: 'Spaljeni novčići zauvijek izlaze iz opticaja. Osobni bonus linearno opada kroz 500.000 blokova (~173 dana) uz ograničenje radi UTXO pravednosti.',
    example: 'Napredna opcija za predane stakere; kod uobičajenih prijenosa nikada ne treba spaljivati novčiće.'
  }),
  pom: Object.freeze({
    plainTitle: 'Bonus Vjernosti Masternodea (1,25x)',
    oneLiner: 'Nagrađuje neprekidno aktivne Masternodeove od 4.200 KRISTA s do +25% dodatne PoS staking težine.',
    detail: 'Uravnoteženo na 1,25x po Fairness pravilima kako bi se nagradila dostupnost bez zasjenjivanja PoL-a (3x) ili manjih stakera.',
    example: 'Masternode aktivan 100.000 blokova dobiva množitelj 1,25x uz redovite MN nagrade.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Potpisno Vijeće Masternodeova (2/3+1 BFT Konačnost)',
    oneLiner: 'Rotirajući kvorum Masternodeova supotpisuje svaki blok kompaktnim O(1) 99B BLS potpisom.',
    detail: 'Dinamički se skalira od 5 do 15 članova (4/5 do 11/15 BFT većina) i dijeli do 35% neto nagrade (lag-1).',
    example: 'Kada blok dobije LLMQ potpis, napadač ga više ne može potajno poništiti ni reorganizirati.'
  }),
  adam: Object.freeze({
    plainTitle: 'Suradnička Proizvodnja Blokova (KTIP-0016 5+5)',
    oneLiner: 'Odvojene uloge: 10-člani rudarski odbor (5 Coin-Lock + 5 Besplatnih) surađuje s MN koordinatorima.',
    detail: 'Samo 10 rudarskih mjesta rješava zadatke 17 algoritama, dok Masternodeovi upravljaju LLMQ konačnošću i koordinacijom.',
    example: 'Svakih 30 sekundi novo VRF sjeme mijenja odbor 5+5 i jednako plaća svako riješeno mjesto.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Uravnoteženi Model D (45/35/20)',
    oneLiner: 'Dijeli 93% neto fonda između Masternodeova (45%), ADAM rudara (35%+) i Proizvođača (20%) uz KTIP-0015.',
    detail: 'Nakon 7% Riznice (epoha 240 blokova): 10% pasivnom MN-u, do 35% LLMQ (kad je M < 25 višak M/25 ide u ADAM), 35%+ na 10 mjesta i 20% proizvođaču (17% staker + 3% coord).',
    example: 'Nezauzeti udjeli putem KTBRN idu 50% u spaljivanje i 50% u Riznicu.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Deklarativni Pametni Ugovori bez Gasa',
    oneLiner: 'JSON predlošci bez petlji koji se izravno prevode u Bitcoin Script i Taproot izlaze (kt1p...) Prvog sloja.',
    detail: 'Podržava escrow polog, nasljedne ključeve, HTLC atomske zamjene i vremenske trezore bez rizika nepredvidivih naknada.',
    example: 'Zaključajte sredstva u 2-od-3 posrednički escrow na kt1p... adresi bez pisanja Solidity koda.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Moderna Adresa za Privatnost i Ugovore',
    oneLiner: 'Adrese koje počinju s kt1p... podržavaju brze Schnorr potpise i skrivene MESCAL grane pametnih ugovora.',
    detail: 'Svakodnevna plaćanja koriste KT... (P2PKH), dok kt1p... (BIP-350 Bech32m) skriva neiskorištene uvjete ugovora na lancu.',
    example: 'Na blockchainu se otkriva samo ona grana trošenja koja se stvarno izvrši.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Mrežni Okosnički Poslužitelj',
    oneLiner: 'Cjelodnevni puni čvor s pologom od 4.200 KRISTA koji sudjeluje u ADAM validaciji i LLMQ konačnosti.',
    detail: 'Uz KTDIP3 Hot/Cold razdvajanje vaših 4.200 KRISTA ostaje u hladnom novčaniku, a VPS drži samo operaterski BLS ključ.',
    example: 'Više Masternodeova može dijeliti istu statičnu IPv4 adresu.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Deterministički On-Chain Masternode Standard',
    oneLiner: 'Pohranjuje registraciju Masternodeova na blockchain (ProRegTx) uz jasno odvajanje ključa vlasnika i operatera.',
    detail: 'Svaki čvor izračunava identičan popis aktivnih čvorova, a operaterski ključ s VPS-a nikada ne može potrošiti vaš polog.',
    example: 'Pritiskom na Start u hladnom novčaniku automatski se šalje ProRegTx transakcija.'
  }),
  spv: Object.freeze({
    plainTitle: 'Brza Laka Merkle Provjera',
    oneLiner: 'Provjerava transakcije putem Merkle dokaza i zaglavlja blokova bez preuzimanja gigabajta povijesti.',
    detail: 'Privatni ključevi nikada ne napuštaju uređaj: novčanik dohvaća javne scripthasheve, potpisuje lokalno i uspoređuje više poslužitelja.',
    example: 'Laki novčanik, proširenje za preglednik i mobilna aplikacija sinkroniziraju se u nekoliko sekundi.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Format za Izvanmrežno i Višestrano Potpisivanje',
    oneLiner: 'BIP174 format za siguran prijenos nepotpisanih ili djelomično potpisanih transakcija između online i offline uređaja.',
    detail: 'Pripremite transakciju u načinu za gledanje, potpišite bez interneta, spojite potpise i pošaljite u mrežu.',
    example: 'Idealno za hladno potpisivanje izolirano od interneta ili zajedničko financiranje Masternodea.'
  }),
  cltv: Object.freeze({
    plainTitle: 'Vremensko Zaključavanje po Bloku ili Datumu',
    oneLiner: 'Pravilo protokola koje sprječava trošenje izlaza prije određene visine bloka ili vremena.',
    detail: 'Kada lanac dosegne ciljanu visinu bloka, sredstva automatski postaju dostupna uz vaš uobičajeni privatni ključ.',
    example: 'Pokreće Coin-Lock (250 KRISTA) i PoL staking množitelje.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Pojedinačni Nepotrošeni Dijelovi Novca',
    oneLiner: 'Vaše stanje je zbroj pojedinačnih nepotrošenih izlaza transakcija (UTXO) na vašim adresama.',
    detail: 'Svaki UTXO je neovisan (slobodan, zaključan ili sazrijeva). Laki novčanik automatski štiti zaključane UTXO-e pri slanju.',
    example: 'Prilikom slanja KRISTA novčanik automatski preskače zaključani 250 KRISTA Coin-Lock UTXO.'
  }),
  immature: Object.freeze({
    plainTitle: 'Sazrijevanje Novih Nagrada (100 Blokova)',
    oneLiner: 'Nove nagrade od rudarenja, stakinga ili Masternodea zahtijevaju 100 potvrda (~50 min na Mainnetu).',
    detail: '100 blokova na Mainnetu (15 na Testnetu, 10 na Regtestu) sprječava trošenje nagrada iz napuštenih blokova.',
    example: 'Nakon 100 potvrda iznos automatski prelazi u Dostupno stanje.'
  })
});
