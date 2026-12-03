import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_TR: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24 Saatlik Kilitli Doğrulayıcı Koltuğu',
    oneLiner: '250 KRISTA bakiyenizi kendi cüzdanınızda 24 saat (2.880 blok) kilitleyerek 5 Coin-Lock koltuğu için yarışırsınız.',
    detail: 'Coinleriniz başka bir yere gönderilmez; blokzincir kuralı (CLTV) süresi bitene kadar harcanmasını engeller. Süre dolduğunda ana paranız otomatik olarak tekrar kullanılabilir olur.',
    example: '250 KRISTA kilitleyip 10 koltuklu ADAM komitesinde net ödülün %35+ havuzundan (koltuk başı %3,50+ denge payı) pay alırsınız.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Eski PoW-Lock Girişi (v2.3+ Emekli)',
    oneLiner: 'KTIP-0016 ile kaldırılan ve yerini teminatsız 0 KRISTA Ücretsiz Katılım madenciliğine bırakan eski 10 KRISTA kilididir.',
    detail: 'Yalnızca geçmiş bloklardaki eski işlemleri sınıflandırmak için tanınır; yeni madenciler 0 KRISTA (registerminer pow) veya 250 KRISTA Coin-Lock kullanır.',
    example: 'Artık 10 KRISTA kilitlemek gerekmez; doğrudan 0 KRISTA ile madenciliğe başlayabilirsiniz.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Ücretsiz Başlangıç Madenciliği (0 KRISTA)',
    oneLiner: 'Hiç KRISTA bakiyeniz yokken CPU gücüyle yaklaşık 2 saatlik (240 blok) deneme koltuğuna (150 kişi kapasite) girersiniz.',
    detail: '10 koltuklu ADAM komitesinde 5 kalıcı ücretsiz koltuk ayırarak yeni kullanıcıların borsa veya musluk beklemeden doğrudan ödül kazanmasını sağlar.',
    example: '0 KRISTA (registerminer pow) ile kayıt olup ödül biriktirdikten sonra 250 KRISTA Coin-Lock seviyesine geçebilirsiniz.'
  }),
  pol: Object.freeze({
    plainTitle: 'Vadeli Kilitleme Ödül Çarpanı (3x’e kadar)',
    oneLiner: 'Coinlerinizi kendi adresinizde belirli bir blok yüksekliğine kadar kilitleyerek PoS staking şansınızı 3 katına kadar artırırsınız.',
    detail: 'Kilit boyunca coinleriniz sizdedir ve kilit bozulmadan canlı şekilde staking yapmaya devam edebilir. Süre ne kadar uzunsa (50.000 bloğa kadar) çarpan 1x’ten 3x’e çıkar.',
    example: '1.000 KRISTA’yı 50.000 blok (~17 gün) kilitlemek, normal staking’e göre 3.000 KRISTA ağırlığı sağlar.'
  }),
  pob: Object.freeze({
    plainTitle: 'Kalıcı Yakım Ağırlık Çarpanı (6x’e kadar)',
    oneLiner: 'Geri dönüşsüz yakım adresine gönderilen KRISTA karşılığında staking ağırlığınıza zamanla azalan 6x’e kadar güç kazandırır.',
    detail: 'Yakılan coinler dolaşımdan kalıcı olarak çıkar. Kişisel yakım ağırlığı 500.000 blok (~173 gün) boyunca doğrusal olarak azalır ve mevcut bakiyenizin en fazla 5x’i kadar bonus ekler.',
    example: 'Uzun vadeli staking verimini artırmak isteyen doğrulayıcılar için gelişmiş bir seçenektir; günlük transferlerde gerekmez.'
  }),
  pom: Object.freeze({
    plainTitle: 'Masternode Sadakat Bonusu (1.25x)',
    oneLiner: 'Kesintisiz çalışan 4.200 KRISTA Masternode düğümlerine PoS ağırlığında %25’e kadar ekstra sadakat bonusu verir.',
    detail: 'Eski sürümlerdeki 2x ağırlık yerine Fairness güncellemesiyle 1.25x olarak dengelenmiştir; böylece ağ güvenliği ödüllendirilirken küçük staker’lar ezilmez.',
    example: '100.000 blok boyunca kesintisiz aktif kalan bir Masternode teminatı PoS’ta 1.25x ağırlık alır.'
  }),
  llmq: Object.freeze({
    plainTitle: 'Masternode Onay Kurulu (2/3+1 BFT Kesinliği)',
    oneLiner: 'Seçilen Masternode grubunun her bloğu O(1) 99 bayt kompakt BLS imzasıyla onaylayarak kesinlik sağlamasıdır.',
    detail: 'Aktif Masternode sayısına göre 5 ila 15 üyeden oluşur (4/5’ten 11/15’e BFT çoğunluk). İmzacı üyeler 1-blok gecikmeli olarak net ödülün %35’ine kadarını paylaşır.',
    example: 'Bir blok LLMQ imzası aldığında ağda çifte harcama veya gizli zincir çatalı riski ortadan kalkar.'
  }),
  adam: Object.freeze({
    plainTitle: 'İşbirlikçi Blok Üretimi (KTIP-0016 5+5)',
    oneLiner: 'Rol ayrımıyla 10-koltuklu madenci komitesi (5 Coin-Lock + 5 Ücretsiz) ile Masternode koordinatörünü eşleştiren konsensüs sistemidir.',
    detail: 'Yalnızca seçilen 10 madenci koltuğu hafif 17-algoritmalı bulmaca çözerken, Masternode’lar LLMQ kesinliği ve koordinatörlük görevini ayrı yürütür.',
    example: 'Her 30 saniyede bir yeni VRF tohumuyla 5+5 madenci komitesi yenilenir ve çözülen her koltuk eşit pay alır.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Dengeli Model D Dağılımı (%45/%35/%20)',
    oneLiner: 'Net %93 blok ödülünü Masternode (%45), ADAM madencileri (%35+) ve Blok Üreticisi (%20) arasında KTIP-0015 rewarddb ile paylaştırır.',
    detail: '%7 Geliştirici Hazinesi (240 blok epoch) sonrası net havuzda %10 Pasif MN, %35’e kadar LLMQ (M < 25 iken M/25 kademeli geçiş fazlası ADAM’a aktarılır), %35+ 10 ADAM koltuğu ve %20 Üretici (%17 Staker + %3 Koordinatör) alır.',
    example: 'Sahipsiz koltuk payları OP_RETURN KTBRN ile otomatik %50 Yakım + %50 Hazine’ye aktarılır.'
  }),
  mescal: Object.freeze({
    plainTitle: 'Kodsuz, Güvenli Akıllı Kontratlar',
    oneLiner: 'JSON şablonlarıyla oluşturulan, döngüsüz ve gas ücreti sürprizi olmayan Katman-1 Taproot akıllı kontratlarıdır.',
    detail: 'Emanet (escrow), miras anahtarı, vadeli kilit ve çoklu imza gibi kurallar doğrudan Bitcoin Script / Taproot (kt1p...) adresine derlenir.',
    example: 'Alıcı ve satıcı arasında 2/3 hakemli emanet kontratı tek tıkla kt1p... adresine kilitlenebilir.'
  }),
  taproot: Object.freeze({
    plainTitle: 'Yeni Nesil Gizlilik ve Kontrat Adresi',
    oneLiner: 'kt1p... ile başlayan adresler hem standart transferleri hem gizli MESCAL kontrat dallarını destekleyen modern adres türüdür.',
    detail: 'Normal günlük transferler için KT... adresleri yaygın kullanılır; kt1p... adresleri ise harcanmayan kontrat koşullarını zincir üzerinde gizli tutar.',
    example: 'Bir miras kontratında sahip normalde tek imzayla harcar; bekleme dalı sadece ihtiyaç duyulursa görünür.'
  }),
  masternode: Object.freeze({
    plainTitle: 'Ağ Omurga Sunucusu',
    oneLiner: '4.200 KRISTA teminat göstererek 7/24 çalışan, blok onaylarına ve LLMQ kesinlik imzalarına katılan tam düğümdür.',
    detail: 'Teminat coininiz soğuk cüzdanda kalır (Hot/Cold KTDIP3 ayrımı); VPS sunucusu yalnızca imzalama yetkisine sahiptir ve paranızı harcayamaz.',
    example: 'Tek bir VPS IP adresi üzerinde birden fazla Masternode (Multi-MN) çalıştırılabilir.'
  }),
  ktdip3: Object.freeze({
    plainTitle: 'Zincir İçi Kayıtlı Masternode Standardı',
    oneLiner: 'Masternode kayıtlarının zincir üzerinde (ProRegTx) tutulmasını ve sahip/operatör anahtarlarının ayrılmasını sağlayan protokoldür.',
    detail: 'Tüm düğümler aktif Masternode listesini birebir aynı hesaplar ve operatör BLS anahtarı teminatı harcama yetkisine sahip olmaz.',
    example: 'Soğuk cüzdanınızda Start’a bastığınızda zincir üstü ProRegTx otomatik yayınlanır.'
  }),
  spv: Object.freeze({
    plainTitle: 'Hızlı, Sıfır Senkronizasyonlu Doğrulama',
    oneLiner: 'Tüm blokzinciri (GB’larca veriyi) indirmeden yalnızca Merkle kanıtı ve blok başlıklarıyla işleminizi doğrulayan hafif cüzdan yöntemidir.',
    detail: 'Özel anahtarlarınız asla sunucuya gönderilmez. Cüzdan yalnızca adres özetinizi (scripthash) sorar, işlemleri cihaz içinde imzalar ve çoklu sunucudan ucu kontrol eder.',
    example: 'Hafif masaüstü, tarayıcı eklentisi ve mobil cüzdan 2 saniyede kullanıma hazır olur.'
  }),
  psbt: Object.freeze({
    plainTitle: 'Çoklu / Çevrimdışı İmzalama Standardı',
    oneLiner: 'Bir işlemi internetten izole soğuk cüzdan veya birden fazla ortak arasında güvenle taşıyıp imzalamaya yarayan BIP174 biçimidir.',
    detail: 'Çevrimiçi cüzdan işlemi hazırlar, çevrimdışı cüzdan veya ortaklar imzalar ve son aşamada ağa yayınlanır.',
    example: 'Ortak Masternode fonlaması veya donanım benzeri soğuk imzalama için kullanılır.'
  }),
  cltv: Object.freeze({
    plainTitle: 'Zaman / Blok Kilidi',
    oneLiner: 'Bir bakiyenin belirlenen blok yüksekliğine veya tarihe kadar harcanmasını blokzincir düzeyinde kilitleyen güvenlik kuralıdır.',
    detail: 'Kilit süresi dolmadan hiç kimse (anahtar sahibi dahil) o çıktıyı harcayamaz; süre dolunca otomatik harcanabilir hale gelir.',
    example: 'Coin-Lock (250 KRISTA) ve PoL vadeli kilitlemeler bu kuralı kullanır.'
  }),
  utxo: Object.freeze({
    plainTitle: 'Cüzdandaki Madeni Para Parçaları',
    oneLiner: 'KRISTA bakiyeniz cüzdanınızdaki harcanmamış işlem çıktılarının (UTXO) toplamından oluşur.',
    detail: 'Cüzdandaki her parça bağımsızdır; bazıları kilitli veya yeni kazıldığı için olgunlaşma bekliyor olabilir. Hafif cüzdan transfer sırasında kilitli parçaları otomatik korur.',
    example: '250 KRISTA Coin-Lock parçanız varken gönderim yaptığınızda cüzdan sadece harcanabilir parçaları kullanır.'
  }),
  immature: Object.freeze({
    plainTitle: 'Olgunlaşma Bekleyen Ödül (100 Blok)',
    oneLiner: 'Yeni kazanılan madencilik/staking/Masternode ödüllerinin harcanabilmesi için 100 blok (~50 dk) bekleme kuralıdır.',
    detail: 'Ana ağda 100 blok (Testnet’te 15 blok, Regtest’te 10 blok) onay geçmeden yeni basılan ödüller transfer edilemez veya kilitlenemez.',
    example: 'Az önce kazandığınız blok ödülü 100 onay tamamlandığında otomatik olarak Kullanılabilir bakiyeye geçer.'
  })
});
