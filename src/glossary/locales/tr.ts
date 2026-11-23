import type { GlossaryTermId, GlossaryTranslation } from '../../types.js';

export const LOCALE_TR: Readonly<Record<GlossaryTermId, GlossaryTranslation>> = Object.freeze({
  coin_lock: Object.freeze({
    plainTitle: '24 Saatlik Kilitli Doğrulayıcı Koltuğu',
    oneLiner: '250 KRISTA bakiyenizi kendi cüzdanınızda 24 saat (2.880 blok) kilitleyerek madenci komitesinde öncelikli koltuk hakkı kazanırsınız.',
    detail: 'Coinleriniz başka bir yere gönderilmez; blokzincir kuralı (CLTV) süresi bitene kadar harcanmasını engeller. Süre dolduğunda ana paranız otomatik olarak tekrar kullanılabilir olur.',
    example: '250 KRISTA kilitleyip komitede çözülen her koltuk için net blok ödülünün %3,636 payına ortak olursunuz.'
  }),
  pow_lock: Object.freeze({
    plainTitle: 'Düşük Teminatlı Madencilik Girişi',
    oneLiner: '10 KRISTA kilitleyerek ve kısa bir CPU bulmacası çözerek açık madencilik havuzuna katılmanızı sağlar.',
    detail: 'Büyük teminat gerektirmeden spam engelli madencilik yapmak için tasarlanmıştır. Kilit süresi (2.880 blok) sonunda 10 KRISTA tamamen serbest kalır.',
    example: 'Cüzdanınızda 10 KRISTA varsa madenci havuzunda öncelikli açık koltuklara girebilirsiniz.'
  }),
  zerocoin_pow: Object.freeze({
    plainTitle: 'Ücretsiz Başlangıç Madenciliği',
    oneLiner: 'Hiç KRISTA bakiyeniz yokken sadece işlemci gücüyle yaklaşık 2 saatlik (240 blok) deneme koltuğuna girmenizi sağlar.',
    detail: 'Yeni gelen kullanıcıların borsa veya musluk beklemeden ağa katılıp ilk KRISTA ödüllerini kazanması için ayrılmış kalıcı açık giriş koltuğudur.',
    example: '0 KRISTA ile kayıt olup ilk ödüllerinizi biriktirdikten sonra 10 KRISTA PoW-Lock seviyesine çıkabilirsiniz.'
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
    plainTitle: 'Masternode Onay Kurulu (Blok Kesinliği)',
    oneLiner: 'Seçilen bir grup Masternode’un her bloğu topluca BLS imzasıyla onaylayarak geri döndürülemez kesinlik sağlamasıdır.',
    detail: 'Ağdaki aktif Masternode sayısına göre 5 ila 15 üyeden oluşur (3/5, 5/9, 6/11 veya 8/15 çoğunluk). İmzacı üyeler net blok ödülünün %10’unu paylaşır.',
    example: 'Bir blok LLMQ imzası aldığında ağda çifte harcama veya gizli zincir çatalı riski ortadan kalkar.'
  }),
  adam: Object.freeze({
    plainTitle: 'İşbirlikçi Blok Üretim Sistemi (11+1)',
    oneLiner: 'Tek bir madencinin yarışı kazanması yerine, her blokta rastgele seçilen 11 doğrulayıcı + 1 koordinatörün birlikte blok üretmesidir.',
    detail: 'Herkesin elektrik yarıştırması yerine sadece seçilen 11 koltuk hafif çok-algoritmalı bulmaca çözer; bu sayede hem ASIC tekelleşmesi önlenir hem enerji tüketimi çok düşük kalır.',
    example: 'Her 30 saniyede bir yeni komite seçilir ve çözen her koltuk eşit pay alır.'
  }),
  model_d: Object.freeze({
    plainTitle: 'Adil Blok Ödülü Paylaşım Modeli',
    oneLiner: 'Blok ödülünü Masternode (%45) ve aktif doğrulayıcı/üreticiler (%55) arasında dengeli biçimde paylaştıran ekonomi kuralıdır.',
    detail: '%7 Geliştirici Hazinesi düşüldükten sonra net ödülün %35’i Pasif MN’ye, %10’u LLMQ imzacılarına, %15’i Blok Üreticisine (PoS’ta %12 Staker + %3 Koordinatör) ve %40’ı 11 komite koltuğuna eşit bölünür.',
    example: 'Çözülemeyen veya boş kalan koltuk payları otomatik olarak %50 Yakım + %50 Hazine’ye aktarılır.'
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
    example: 'Coin-Lock (250 KRISTA), PoW-Lock (10 KRISTA) ve PoL vadeli kilitlemeler bu kuralı kullanır.'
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
