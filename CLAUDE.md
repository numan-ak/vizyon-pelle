# Vizyon Pelle: proje notları (Claude için)

Kürk ve deri e-ticaret sitesi. Sahibi Türk, satış Hırvatistan ve Romanya'ya (AB). Kullanıcıyla Türkçe konuş; sorular sorarak ilerle.

## Kararlar
- Mağaza dilleri: Türkçe (ANA DİL, varsayılan /tr/), English, Hrvatski, Română. Sırpça yok. Kök adres / → /tr/; yalnızca hr/ro tarayıcılar kendi diline gider. Yönetim paneli Türkçe.
- Para birimi: fiyatlar EUR girilir; TRY (100'lük) ve RON (10'luk) kurla hesaplanır (Ayarlar'dan). Türkçe → TRY, hr/en → EUR, ro → RON.
- Font: Bodoni Moda (başlık) + Jost (metin). Barlow Condensed denendi, beğenilmedi.
- Açık ve koyu mod zorunlu; varsayılan AÇIK mod. Konsept: canvas atölye showroom'u (salonlar: mink, leather, accessories, new).
- v2 tasarım (Nuha Collection + Manakas'tan ilham): duyuru şeridi, ortada büyük harf aralıklı logo, altında ortalanmış büyük harf menü,
  köşesiz siyah butonlar, taş renkli ürün kartları (hover'da 2. fotoğraf). Ana sayfa: kampanya görseli (admin > Ayarlar'dan yüklenir)
  → güven şeridi → öne çıkan ürünler → showroom (#atelier) → malzemeler (nerc/tilki/deri) → hikaye. Ayrıca /shop (filtre, arama, sıralama).
- Altyapı: özel kod. Şimdilik bağımlılıksız Node 22.13+ (yerleşik node:sqlite), `npm start`. İleride Next.js'e taşınabilir.
- Ödeme demo modunda. Hedef: iyzico veya PayTR (yurt dışı kart + EUR açık olmalı).
- Teslim: yerelde sunulacak, onaylanınca canlıya alınacak.

## Kullanıcı tercihi
- Revizyonlarda zip değil, değişen dosyaların tam kodu gönderilsin; kullanıcı VS Code'da değiştirir.

## Açık sorular (kullanıcıya sorulacak)
1. Gümrük modeli: DDP (vergiler fiyata dahil, önerilen) mi DAP mı?
2. İade kargosunu kim öder? (taslakta müşteri)
3. Ölçüye özel sipariş akışı eklensin mi? (cayma hakkı dışında)
4. Ürün fotoğrafları ve alan adı ne zaman hazır?

## Önemli kurallar
- AB cayma butonu (Directive 2023/2673, 19.06.2026'dan beri) ve "Order with obligation to pay" butonu korunmalı.
- CSP inline script'e izin vermiyor; JS dosyaları /public altında, /assets/ yolundan servis edilir.
- Kullanıcı verisini HTML'e basarken her zaman `esc()`.
- Yasal metinler taslak (public/i18n.js → VP_LEGAL); avukat kontrolü gerekiyor.
- Canlıya geçiş adımları: YOL-HARITASI.md (gizli; herkese açık depoya konmaz).

## Yapı
server.js (API, sayfalar, admin auth, upload) · lib/db.js · lib/seed.js · lib/mailtext.js · public/store.js · public/admin.js · public/i18n.js · public/art.js · public/store.css · public/admin.css
Test: Playwright ile uçtan uca akış (sipariş, demo ödeme, cayma, admin) denendi ve çalışıyor.

## v3 (maison düzeni, Gucci/Valentino/Versace ilhamı)
- Font: Bodoni Moda (logo, başlıklar) + Inter Tight (arayüz/metin). Jost bırakıldı.
- Sabit masthead (duyuru + header); ana sayfada hero üstünde şeffaf, kaydırınca dolar. --mh JS ile ölçülür.
- Tam ekran menü (#menuPanel). Siyah alt bilgi, dev logo.
- Ana sayfa: hero (foto ya da canvas stüdyo spotu) → güven şeridi → karusel → 2x2 salon karoları → atölye showroom → alıntı → malzemeler → randevu → hikaye.
- Showroom ışığı (store.js startRoom): önbellekli oda (sıva, pervaz, zemin, tavan rayı), ray spotu + lens parlaması, duvarda kırpılmış ışık yelpazesi, hacimli koni, zemin havuzu, konide toz, vinyet + gren. Hover'da parça aydınlanır, diğerleri kısılır.
- Çizimler (art.js): silindirik gölge, üst ışık, dikişler, kürkte #fuzz filtresi.

## v4
- İletişim: WhatsApp +90 545 885 34 72, Instagram @vizyonpellefur, adres Ordu Caddesi, Marmara Çarşısı No: 11/45, Beyazıt, İstanbul (Beyazıt tramvay durağı ve Kapalıçarşı yanı). Alt bilgide ve randevu bandında yol tarifi (Google Maps) bağlantısı.
- Showroom tek spot: yalnızca üzerine gelinen parça yanar, diğer spotlar kapalı ve parçalar karanlıkta. Fare yoksa ortadaki parça yanar.
- Kartvizitteki "By Beşir" ve "Rivelino Pelle" ibareleri sitede KULLANILMAYACAK (kullanıcı kararı). Marka yalnızca "Vizyon Pelle".
- Butik haritası: kartvizitteki el haritası sitenin diliyle SVG olarak yeniden çizildi (store.js mapSvg/visitHtml). Ana sayfada randevu bandının altında ve /{dil}/visit sayfasında; menüde bağlantı var. Dar ekranda butiğe odaklanır.

## v5
- Türkçe metinler i18n.js sonundaki TR bloğunda. Ürünün Türkçe adı/açıklaması tr_name/tr_desc, malzemesi i18n.tr.mat.
- Logo: markanın gerçek logosu yazı olarak işlendi: "VİZYON PELLE" (noktalı İ, Cinzel 600) tek başına. "LUXURY" ve "FUR & FOX" yazıları KULLANILMAYACAK (kullanıcı kararı).
- Sağ altta sabit WhatsApp + Instagram butonları (#fWa, #fIg; bilgiler Ayarlar'dan).
- Admin > Ürünler: "Fotoğraflardan ürün oluştur" ile çoklu fotoğraf seçilir, her biri gizli taslak ürün olur (fiyat 0'a izin var, yalnızca taslakta).
- Instagram'dan otomatik görsel çekilemiyor (Instagram engelliyor); fotoğraflar kullanıcıdan gelecek.

## v6 (26 Kasım 2026): denetim + Instagram + sinematik geçişler
- Instagram: resmi "Instagram API with Instagram Login" (graph.instagram.com/v26.0). lib/instagram.js. Anahtar yalnızca sunucuda (settings.instagram), admin verisinde maskelenir. Görseller uploads/ig-*.jpg olarak indirilir; her yeni gönderi GİZLİ TASLAK ürün olur (açıklamadan ad, salon, tür, malzeme, fiyat tahmini). 6 saatte bir otomatik içe aktarma (IG_AUTOSYNC=0 kapatır), 30 günde bir anahtar yenileme. Test için IG_API / IG_REFRESH ortam değişkenleri sahte sunucuya yönlendirilebilir.
- Ana sayfa "Atölyeden kareler" galerisi en az 3 içe aktarılmış gönderi varsa görünür (sahte içerik gösterilmez).
- Sunucu: gerçek 404 durum kodu + markalı 404 sahnesi (boş askı, tek spot, duman); brotli/gzip; ETag/304; sürümlü varlıklar (?v=, 1 yıl önbellek); sitemap.xml; robots.txt'ye Sitemap; <html lang> artık dile göre; SITE_URL ortam değişkeni canonical/hreflang/sitemap için.
- Canvas: ışık konisinde süzülen duman (dikişsiz gürültü dokusu, yarım çözünürlük tampon), zeminde ince sis, ampul ısınma titremesi.
- Geçişler: View Transitions API (sayfa solup yükselir), kart → ürün görseli morph, kaydırınca perde açılışı, hero başlığı maskeden yükselir. prefers-reduced-motion hepsini kapatır.
- Showroom'da fotoğraflı ürünler paspartulu galeri tablosu olarak asılır.
- Admin Ayarlar'a Türkçe kampanya başlığı/metni eklendi (önceden yalnızca EN/HR/RO vardı).

## v7: kürk modelleri (public/fur.js)
- Giriş: tilki kuyruğu (beyaz uç, kızıl gövde) ekranı soldan sağa süpürür, geçtiği yere tüy bırakır; "VİZYON PELLE" kürkten yazılır. Yazı canvas'ta; gerçek metin ekran okuyucu için yerinde ve şeffaf. İmleç yazının üzerinde tüyleri okşar. Altın toz girişi kaldırıldı.
- Ana sayfa "Kürkü okşayın" bölümü: kızıl tilki, gümüş tilki, vizon, samur. Tüyler hücre ızgarasında; yalnızca hareket eden hücreler yeniden çizilir, ilk çizim requestIdleCallback ile, görünmezken döngü durur.
- Hız ölçümü (GPU'suz test ortamı): okşama karesi masaüstü p50 6–9 ms, mobil 3–4 ms; giriş karesi < 1 ms.
- fur.js yüklenemezse site çalışmaya devam eder (window.VPFur kontrolü).

## v8 (26 Kasım 2026): gece atölyesi revizyonu + hız
Kullanıcı kararları (soru-cevap): Cinzel + Inter; gece atölyesi (koyu varsayılan); hero'da tüylerden tilki portresi; giriş ekranı kalır (anında, ~1,5 sn); kaydırmalı hikâye; kürkü okşa kalır ama hafif. Favicon: eski sürüm (beyaz zemin, siyah VP yazısı) kalacak.
- Hız ölçümü (CPU 4x yavaş, GPU'suz test): kilitlenme toplamı 12,4 sn → ~4–5 sn; en uzun donma 0,82 → ~0,3 sn; kaydırma kare p90 217 → ~90 ms. Giriş ekranı 1,2 sn → ilk kare.
- Asıl suçlu sürekli çalışan canvas döngüleriydi. Kural: canvas yalnızca bir şey değişince çizer, iş bitince durur; atmosfer (duman, sis, toz) CSS katmanı (transform animasyonu, ekran kartında).
- Katalog HTML'e gömülü (#vp-data); ayrı /api/catalog isteği beklenmez.
- theme.js: varsayılan koyu; oturumda ilk ana sayfa girişinde html.vp-intro-on → giriş ekranı CSS ile ilk karede görünür.
- Showroom ve tilki portresi gecikmeli kurulur (lazy / ilk çizimden sonra); tilki, giriş açıksa "Butiğe girin"e basılınca büyümeye başlar (vp-intro-done olayı).
- Ürün çizimlerindeki SVG gürültü filtresi (#fuzz) kaldırıldı (rasterleme maliyeti).
- fur.js: introWrite, swatch, foxPortrait (gözler/burun SVG katmanı; göz kırpma ve bakış CSS), story (tamamen kaydırmaya bağlı, ≤30 kare/sn).

## v9: hero gece ormanı, yazıdan tilkiye dönüşüm, Google Haritalar
- Hero: fur.js heroScene → gece ormanı (uzak dağ, karlı çam katmanları, ay, kar zemini; boyut değişince bir kez çizilir, fareyle CSS translate derinlik kayması) + süzülen kürk tutamları ve kar (%60 çözünürlük, ~24 kare/sn, imleçten kaçar, görünmezken/sekme gizliyken durur).
- Giriş: "Butiğe girin" → #intro.morph; tilki "bekle" modunda kurulur (VPFur._fox, vp-fox-ready), yazının telleri targets() hedeflerine kıvrımlı yolla uçar, release() ile tilki hızlı büyür, giriş tuvali söner.
- Butiğimizi bulun: "Yol tarifi çizimi" | "Google Haritalar" sekmeleri. Google çerçevesi sekmeye dokunulunca yüklenir (KVKK/GDPR: dokunuş onay, localStorage vp-gmaps hatırlar). CSP frame-src google.com. Koyu modda harita filtreyle koyulaşır.
- Açık iş: gizlilik politikasına Google Haritalar paragrafı eklenmeli.

## v10: header, mod geçişi, açık mod hero, altın footer, mobil
Kullanıcı kararları: footer = altın varak + ışık; açık mod hero = karlı sabah ormanı; dil/para = tek zarif panel; Google harita = tek dokunuşla yükle (onay hatırlanır), ilk sekme Google.
- Showroom okları: spotu bir sonraki/önceki parçaya taşır; salon sonunda bir sonraki salona geçer (opts.onEdge).
- Mod geçişi: View Transitions + kürk kenarlı daire maskesi (@property --r), düğmeden yayılır; masthead/floats geçiş sırasında köke dahil.
- Hero açık/koyu paletleri fur.js heroScene FP; vp-mode olayında orman anında yeniden çizilir. Tilkinin arkasında hale.
- Footer: fur.js goldLogo (varak dokusu bir kez; ışık imleçle + 7 sn'de bir çapraz süzme + parıltılar).
- Scroll-snap (proximity) yalnızca ana sayfada ve çizimden sonra (html.snap). DİKKAT: footer snap noktası olmamalı; boş sayfada tarayıcı footer'a kilitlenip içerik gelince sayfayı en alta atıyordu. Mobilde snap kapalı.
- Mobil: dil/para menüde (aynı panel), header'da gizli; duyuru tek satır; ödeme/sipariş/cayma sayfalarında sabit WhatsApp/Instagram düğmeleri gizli; bildirim altta.

## v11: iki hero (satış odağı)
- 1. hero "Vitrin": 360° dönen askı (store.js turntable). Ürünler admin > ürün > "Ana vitrinde (360° dönen askı)" (products.featured; db.js göçü ilk kez 6 parça işaretler; parseRow'a eklendi). 5'ten azsa yeni/diğer parçalarla tamamlanır, en fazla 10. Ön parça büyür + spot + bilgi paneli; arkadakiler küçülüp saydamlaşır. 4,5 sn'de bir döner (fare üstündeyken durur), sürükle + atalet + oturma, oklar, klavye. Yalnız transform/opacity. Altta tüm koleksiyon + salon kısayolları (adetleriyle). Arka planda süzülen tüyler (heroScene forest:false).
- 2. hero "Tilki": ekrana gelince (lazy, -25%) tilki kuyruğu "VİZYON PELLE"yi yazar → teller tilkiye uçar (introWrite.morph; koordinatlar el'e göre). Gözler büyümenin %42'sinde açılır; bebekler imleci sayfanın her yerinde izler; hero düğmelerine gelince güler (foxPortrait.happy: göz kısma + gülen ağız).
- Giriş ekranı: "Butiğe girin" → teller savrulur, perde açılır (tilki artık ilk ekranda değil).
- Mobil: vitrin ekrandayken sabit WhatsApp/Instagram gizli.

## v12: açık mod, yan yana hero'lar, gerçek 3B askı, deri footer, ekrana sığan bölümler
- Varsayılan mod açık (theme.js); kullanıcının seçimi localStorage'da kalır.
- Hero'lar yan yana (.heroes > .htrack, translateX). Sağ/sol düğmeler + sayaç + sıradaki adı (.hpager); görünmeyen slayt inert. Mobilde pager altta ortada, vitrin altında 66px boşluk.
- Askı gerçek 3B: preserve-3d sahne; her parça rayın teğetine göre rotateY (ön bize, yanlar yana, arkalar arkaya). Ray aynı 3B uzayda (rotateX 90°), perspektif noktası rayın üstünde → elips görünür. Tek sürükleme/kaydırma = tam bir parça (eşik 36px veya hızlı fırlatma), az sürüklemede geri oturur.
- Işık: öndeki parça sıcak (~3000K) tepe spotunun konisinde + zeminde yumuşak ışık havuzu; diğerleri brightness(.5) (açık modda .82) gölgede.
- Footer: fur.js leatherLogo — koyu deri üzerinde "kör baskı" (ton üstüne ton gömme yazı: üst iç kenar gölgesi, alt iç kenar sıcak ışık), imleçle yumuşak ışık + 11 sn'de bir yavaş süzme. goldLogo kodda duruyor ama kullanılmıyor. Yazı boyu clamp(34px,7.2vw,136px) (1440'ta taşıyordu).
- Ekrana sığdırma: --vh = 100svh − masthead; tilesec/atelier/furlab/visit/appt/story/mats en az --vh, içerik dikeyde ortalı; .tile yüksekliği --vh; malzeme görselleri min(44svh,520px). Mobilde (≤600) min-height kaldırılır, kutucuklar 2 sütun sade başlık.
- PERF DİKKAT: yan yana slaytta ekran dışındaki slayt viewport kenarına "değer"; IntersectionObserver bunu isIntersecting=true sayar. Bu yüzden lazy(), heroScene, foxPortrait ve turntable gözlemcileri intersectionRatio > 0 ve threshold [0, 0.01] kullanır. Bunsuz gizli tilki hero'su arka planda çalışıyordu (boşta %35–45 → %14).

## v13: dünya geneli satış, kampanya/kupon, stok bildirimi, beden önerisi, avize, ses
Kullanıcı kararları: kargo = bölgeye göre sabit + ücretsiz kargo eşiği; gümrük = TR ve AB dahil (DDP), diğer ülkeler kapıda (DAP); ses = kapalı başlar, düğmeyle açılır (tercih hatırlanır); para birimi = TRY, EUR, RON + USD.
- Sunucu tek doğruluk kaynağı: lib/commerce.js fiyat (kampanya), kupon, kargo ve toplamı hesaplar. Tarayıcı fiyat/indirim göndermez; ödeme sayfası /api/quote'tan özet alır, /api/orders aynı hesabı transaction içinde yeniden yapar.
- lib/geo.js: ISO ülke listesi, AB-27, AB dışı Avrupa, varsayılan bölge ücretleri ve engelli ülkeler (KP, IR, SY, CU). Ülke adları tarayıcıda Intl.DisplayNames ile.
- Kampanya: tarih aralığı, kapsam (tümü / salon / tür / ürün), en yüksek oran geçer, birleşmez. Katalogda price_eur = indirimli fiyat, was_eur = eski. Duyuru bandında başlık (4 dil).
- Kupon: percent / amount (EUR) / ship. Kurallar: tarih, toplam sınır, kişi başı 1 (coupon_uses), ilk sipariş, belirli e-posta, alt sınır, salon kapsamı, kampanyalı ürünlerde geçer mi (varsayılan hayır). Hata kodları coupon_* → i18n. Kupon denemesi IP başına 25/10 dk.
- Teşekkür kuponu: ödeme alınınca (demo ödeme ya da admin "ödendi") issueReward → VP-XXXX-XXXX, tek kullanım, yalnız o e-posta. Ayar: settings.rewards.
- Stok bildirimi: tükenen beden artık seçilebilir (chip.out) → "Gelince haber ver" formu. Ürün PUT veya iptal ile stok 0'dan çıkınca notifyRestock kendi dilinde e-posta atar; bildirilenler 30 gün sonra silinir. Beden tükenince yöneticiye e-posta.
- Beden tablosu settings.sizechart (XS–2XL; göğüs, bel, kalça, boy, kilo). recommend(): ölçüler beden merkezleri arasında doğrusal konumlanır, ağırlıklı ortalama (göğüs .45, bel .25, kilo .25/.8, boy .05/.2), kalıp tercihi kaydırır, manto/ceket +.12. Ölçüler localStorage 'vp-fit'. Önerilen chip .rec ışıldar.
- E-posta: lib/mailer.js (Resend/Postmark/Brevo, fetch) + markalı şablon; MAIL_* yoksa yalnız outbox. outbox.status.
- Görseller: admin tarayıcıda 1600 px + 640 px WEBP üretir, sunucu -s sürümünü saklar (magic byte kontrolü). Katalogda thumbs[]; art(p,i,alt,big) küçük sürümü srcset ile kullanır.
- Ön yüz: avize (statik SVG + opaklıkla oynayan hale/parıltı; ışık konisi --hy'den çıkar), askı okları kaldırıldı, hero okları hero'nun sağında/solunda (.hside), dil seçimi para birimiyle aynı 4'lü düğme ızgarası, sepete uçuş (WAAPI, sepet hemen kaydedilir), sound.js (Web Audio; kürk hışırtısı, çan, askı kayması, kristal, tilki hero'sunda rüzgâr).
- SEO: sayfa başına başlık (salon/shop/visit/legal; i18n.js sunucuda vm ile okunur), Product JSON-LD'de kargo (OfferShippingDetails) ve iade politikası, BreadcrumbList, WebSite SearchAction, og:url/og:locale, arama sonuçlarında noindex,follow, sitemap'te lastmod + x-default + görseller.
- Güvenlik: istek sınırları (sipariş, quote, kupon, bildirim, cayma), COOP, HSTS + Secure çerez (SITE_URL https ise), sipariş erişim anahtarı timingSafeEqual, CSV formül enjeksiyonu koruması.
- DİKKAT: kaydırma kabı (carousel) içindeki position:absolute .vh öğeleri kabın dışına taşıyıp mobilde sayfayı 4 kat genişletiyordu (.card ve .was position:relative ile çözüldü).

## v14: tam ekran bölümler, nakış footer, gizlenen header, yukarı çık, mobil avize
- Masaüstünde (≥861 px genişlik, ≥620 px yükseklik) ana sayfa bölümleri tam olarak --vh (ekran − header) yüksekliğinde ve içerik dikeyde ortalı: featsec (Seçili parçalar), tilesec, atelier, quote, furlab, mats, appt, visit, story. Görsel yükseklikleri --vh'den türetilir (kartlar vh−290, malzeme vh−380, harita vh−170).
- Snap: html.snap'te scroll-padding-top = --mh (eskiden +20 px vardı; üstte önceki bölümden şerit kalıyordu, "Özel randevu üstünde beyaz boşluk" buydu).
- Salon kutucukları: başlık + açıklama + bağlantı her zaman alt alta (tcap sütun), açıklama 2 satır yer tutar; başlıklar aynı hizada.
- Footer min-height 100svh, içerik ortalı (sütun metinleri de ortalı). Footer %40 görünür olunca body.foot-in → header yukarı kayar; sayfa sonu tam olarak footer'dır, üstte boşluk kalmaz.
- Yukarı çık: yüzen düğmelerin en üstünde (#toTop, 1,2 ekran aşağıdan sonra görünür) + footer'da (#toTop2).
- Footer logosu: fur.js stitchLogo — altın ipek saten nakış. Harf maskesi 64° eğik çizgilerle taranır, iğneler tuğla düzeninde bölünür, soldan sağa ~3,2 sn'de işlenir (iğne parıltısı + çekilen iplik), sonra koyu altın sırma kenar. Parlaklık 10 tona ayrılır (Path2D başına bir ton), ışık imleci izler; boşta çizim yok. leatherLogo/goldLogo kodda duruyor, kullanılmıyor.
- Mobil avize: zincir header'daki VİZYON PELLE yazısının ortasından iner (--chain, turntable fit() içinde logonun altından avizenin tepesine), üstte küçük altın kanca.

## v15: atölye başlık satırı, header yalnızca sayfa sonunda gizlenir, kürk harfli footer
- Atölye: başlık, salon sekmeleri ve sağ/sol oklar tek satırda (.athrow); oklar sahnenin içinde değil başlık satırında (startRoom opts.arrowsIn), yüzen düğmelerle çakışmaz. Sahne kalan yüksekliği doldurur, askıdaki parçalar büyüdü (.piece 150–250 px).
- Header gizleme: IntersectionObserver kaldırıldı; updateMast'te yalnızca sayfanın en sonunda (scrollY + innerHeight ≥ scrollHeight − 6) body.foot-in. Mobilde sayfa sonunda yüzen düğmeler de gizlenir (footer'da "Yukarı çık" var).
- Footer logosu: fur.js furLogo — kürkten harfler. Kullanıcı altın varak, kör deri baskı ve altın nakışı "cıyak / beğenmedim" diye reddetti → altın YOK. İki katman tüy (koyu alt tüy + krem uçlu örtü tüyü), vizon-krem tonları, ton üstüne ton. Footer görününce soldan sağa uzar (2 sn); imleç geçince tüyler hareket yönüne yatar, tersine yatan tüy bir ton açılır, sonra yavaşça döner. Boşta çizim yok. stitchLogo/leatherLogo/goldLogo kodda duruyor, kullanılmıyor.
- v15.1: footer'daki "Yukarı çık" yazılı düğme kaldırıldı (yalnız yüzen düğme). Kürkü okşayın: eski scroll-margin-top:-20px oturmayı 20 px kaydırıyordu → 0; furlab da tam --vh. Tüm bölümler oturunca üst kenar = header altı (test: /tmp/snap.js). Mobilde sayfa sonunda yalnız yüzen "yukarı çık" görünür.

## v16: salon kutucukları ve atölye
- DİKKAT: Test tarayıcısında Cinzel yok (Google Fonts kapalı); kullanıcıda Cinzel büyük harf ve geniş. Başlıkları test ederken /tmp/v16.js gibi "DejaVu Serif + uppercase" ile benzet.
- Salon kutucukları: görsel üstte (inset 5% 14% 34%), yazı altta ayrı alanda; h3 kutucuk genişliğine göre (container query, 8cqi, tek satır) — başlık görselin üstüne binmez.
- Atölye: oklar artık ürün değil SALON değiştirir (startRoom opts.noArrows; home setSalon). Başlık = salon adı, yön duyarlı kayarak değişir; üstünde "Atölyeye adım atın 01 / 04", altında salon notu. Parçalar her salonda sırayla asılır (hangIn) ve hepsi ekrana sığacak genişlikte (--pw, 118–270 px; sığmazsa kaydırılır).

## v17: ana sayfa sırası, salon sayfası, ortalama, footer
- Ana sayfa sırası bir satış hikâyesi izler: 1) Keşfet: vitrin + tilki hero, güven bandı → 2) Alışveriş: salonlar, seçili parçalar, atölye showroom → 3) Zanaat: bir manto nasıl doğar, alıntı, kürkü okşayın, malzemeler, (Instagram) → 4) Hizmet: ölçüye dikim/bakım/tadilat, özel randevu, butiğimizi bulun → footer. Koyu/açık bölümler sırayla değişir.
- Salon sayfası: başlık + sahne tek ekran (.sfull); oklar başlığın iki yanında önceki/sonraki SALON sayfasına gider, sahnede ürün okları yok (noArrows). Üstte "Salonlar 02 / 04".
- .phead p kuralı üst yazıyı (eyebrow) 56ch kutuda sola itiyordu → .phead .eb margin auto; tüm sayfa başlıkları ortalı.
- Footer sütunları yeniden sola hizalı (kullanıcı ortalamayı beğenmedi). E-posta adresi mailto bağlantısı.

## v18: gerçek ürün fotoğrafları
- Kullanıcının mağaza fotoğraflarından 9 ürün: 4:5 kırpma, hafif kontrast/renk + kenar karartma, WEBP 1200×1500 (q82) + 512×640 "-s" küçük sürüm (q78). Dosyalar uploads/vp-<slug>.webp. Veritabanına scripts/urunleri-ekle.mjs ile eklenir (slug kontrolü, tekrar çalıştırılabilir; --ornekleri-gizle çizimli örnekleri pasif yapar). Fiyat/beden/stok TAHMİNİ (S/M/L, 1'er adet) — kullanıcı admin'den düzeltecek.
- Salon dağılımı: tam kürk ceketler (6) → mink salonu; kürk yakalı kaban/mont/yün kaban (3) → Yeni Sezon. Deri ürün fotoğrafı gelmedi; Deri Galerisi hâlâ çizim.
- "Vizon Salonu" adı → "Kürk Salonu" (Fur Salon / Salon krzna / Salonul de blănuri); adres aynı (/salon/mink).
- Fotoğraf gösterimi: dosya adı "-cut" ile bitmiyorsa (dekupe değil) kartta ve salon kutucuğunda tam doldurur (img.full, cover); askı ve sahnede çerçeveli baskı gibi asılır (.photo). Salon kutucuğu salonun fotoğraflı ürününü öncelikli seçer. Sahnede fotoğraflar en az 175 px (sığmazsa raf kaydırılır).

## v19: dekupe hattı, salon tonları, mobil düzeltmeler
- Kullanıcı mağaza arka planlı fotoğrafları REDDETTİ ("mekândan tertemiz kırpıp entegre et"). v18'in uploads/vp-*.webp dosyaları ve scripts/urunleri-ekle.mjs KULLANILMAZ (kullanıcıya sildirildi); ürünleri kullanıcı dekupe hattı bitince kendisi ekleyecek.
- Dekupe hattı: lib/cutout.js (Photoroom; PHOTOROOM_API_KEY, PHOTOROOM_MANNEQUIN=1) → POST /api/admin/cutout (rate limit 40/saat, PNG döner, kaydetmez). Admin (admin.js processPhoto): yöntem seçimi auto | autom | flat (tarayıcıda düz fon taşma dolgusu, kenar yumuşatma) | ready (şeffaf PNG) | none. normalizeCut: saydam kenarlar kırpılır, 1200×1500 tuval, üst 180 px askı payı, yan 66, alt 36; WEBP alfa + 512×640 küçük. /api/admin/upload {cut:true} → dosya adı "-cut". Tercih localStorage vp-cutmode. Ayarlar ve Özet'te bağlantı durumu (data.cutout).
- Gösterim: art.js art() dekupe dosyada <span class="cutfig"> + CUT_HOOK (askı ürünün ARKASINDA, yalnız kanca görünür) + img döner; kartlarda, salon kutusunda, askı vitrininde (.tti.cut), atölye/salon sahnesinde (.piece.cut), ürün sayfasında aynı. Çerçeve (.photo) yalnız dekupe olmayan fotoğrafta. isCut/HANGER/CUT_HOOK art.js'den dışa açık.
- Askı rengi CSS değişkeni: .hg1{stroke:var(--hg1)} .hg2{stroke:var(--hg2)} (çizim askısı, dekupe kancası, ghost). Salon tonları [data-salon=mink|leather|accessories|new]: altın / koyu bronz / gümüş / pembe altın; ray (.rail) da aynı metal. startRoom TONE: salon başına duvar, zemin, ışık rengi (açık ve koyu mod); salon değişince oda 0,9 sn çapraz geçişle yeni tona döner (prevBg). Atölye başlık bandı ve salon sayfası başlığı --at-bg ile salonun tonunda.
- Atölye başlık animasyonu: eski yazının "in up" sınıfı (animation fill both) çıkış transform'unu eziyordu → çıkışta sınıf tamamen değişir, çıkış da animasyon (atOutU2/atOutD2, kutudan tamamen çıkar), hızlı tıklamada eski çıkışlar hemen silinir.
- Footer logosu: fur.js furLogo fit() — font-size, metin genişliği footer içeriği genişliğine eşit olacak şekilde hesaplanır (harf biçimi bozulmaz, yalnız boyut); text-indent .1em ile son harf aralığı dengelenir, tam ortalı. Yeniden boyutlanınca tekrar hesaplanır. .fbig overflow:clip.
- "Butiğimizi bulun": sınıf adı .vtxt vitrin hero'suyla ÇAKIŞIYORDU (mobilde eyebrow/başlık gizleniyor, metin haritanın altına düşüyordu) → .vstxt. Masaüstünde sabit --vh yerine min-height (uzun dillerde taşmaz), düğme/sekme metinleri sarılabilir.
- Mobil 2. hero (tilki) görünmüyordu: .heroes height:auto iken .htrack>.hero height:100% → 0. Mobilde hero'lar min-height 100svh, flex stretch. Mobilde parmakla sağa/sola kaydırma hero değiştirir.
- Mobil atölye: eyebrow görünür (.attl p kuralı onu da gizliyordu), oklar başlığın yanında, salon sekmeleri tek satır kaydırılır, seçili sekme görünür alana kayar. Mobil salon kutusu başlıkları sarılabilir (EN "Leather Gallery" taşıyordu). Mobil footer yasal bağlantılar iki sütun.

## v20: dokunmatik okşama, görsel düzenleyici, her platform
- Mobilde okşanan yerler kaydırmaz: .flc canvas, .foxbox, footer logosu touch-action:none; fur.js'te pointerdown/up/cancel (parmak kalkınca bırakır). Footer logosu okşanırken bağlantı açılmaz (10 px sürükleme tıklamayı yutar). Hero kaydırması .foxbox'ta başlamaz. Askı vitrini pan-y (yatay çevirir, dikey sayfa kayar).
- Ses düğmesi mobilde header'da, menü düğmesinin yanında (matchMedia ile .hl'ye taşınır); menüdeki kopyası gizli.
- "Bir manto nasıl doğar": #tSkip "Hikâyeyi atla" (yapışkan panelde; sonraki bölüme iner).
- Yol tarifi çizimi: her ekranda tamamı görünür (viewBox sabit 0 0 1400 800, min-width yok); mobilde yazılar büyük; "Haritayı büyüt" tam ekran (#zoom.zmap, telefonda dik tutuşta 90° döner).
- Mobil avize: avize ≤100 px ve tamamen header'ın altında; kısa zincir header alt kenarından iner (logoyla kesişmez).
- "Sürükleyerek çevirin" (.tthint) artık vitrinin metin sütununda (ürünlerle kesişmez); mobilde askının altında ortalı.
- Footer: 100svh ve dikey ortalama kaldırıldı; logo footer'ın en üstünde, az boşlukla.
- Görsel düzenleyici: public/editor.js (window.VPEditor: open, build, output, flatMask, reedge, hasAlpha, toWork). Çalışma çözünürlüğü 2000 px; çıktı 1600×2000 WEBP q.93 + 512×640 q.88. Durum: orig (opak), base (servis renkleri, servis silmiş yerde özgün), mask (ham alfa), edge (kenar işlemli), rgb (ışık/renk). Dönüşüm T(st): params.fit kutusu tuvale sığdırılır × scale, dx/dy, rot, flip. Yeniden açma: /api/admin/src/<base>-o|m.(webp|jpg|png), -e.json.
- Admin processPhoto (Akıllı otomatik): şeffafsa hazır → servis bağlıysa /api/admin/cutout → yoksa düz fon → olmazsa çerçeveli + uyarı. Hepsi VPEditor.output ile aynı standarda. Upload {cut, src:{orig, master, edit}} → uploads/src/ (yayınlanmaz; /uploads/src/ 404). Gövde sınırı 48 MB.
- lib/cutout.js: Photoroom (segment / v2 edit ghost mannequin) ve remove.bg (type=product, size=full); CUTOUT_PROVIDER.
- Platform: viewport-fit=cover + safe-area paddingleri, -webkit-text-size-adjust, tap-highlight, overscroll-behavior:contain (menü, sepet, tablo, büyütme), -webkit-backdrop-filter, color-mix/svh/overflow:clip için @supports yedekleri, forced-colors (Windows yüksek karşıtlık), iOS audioSession=playback (ses açıksa sessiz düğmesinde de duyulur).
- Temizlik: fur.js goldLogo/leatherLogo/stitchLogo silindi; eski footer "yukarı çık" (totop2), goldfx ve eski atölye başlık animasyonları CSS'ten silindi; scripts/urunleri-ekle.mjs ve uploads/vp-*.webp silindi.

## v21: otomatik çeviri, güncel kur, mobil admin
- lib/translate.js: Claude (ANTHROPIC_API_KEY, TRANSLATE_MODEL varsayılan claude-sonnet-5-5, sistem isteminde kürk terim sözlüğü, yalnız JSON yanıt) ya da DeepL (DEEPL_API_KEY, :fx → api-free; EN-GB, HR, RO). POST /api/admin/translate {fields, kind} → {en, hr, ro}. Saatte 300 istek sınırı.
- Admin ürün formu: tek "Çeviriler" kutusu (dil başına açılır details). "Türkçeden çevir" hepsinin üzerine yazar; "Kaydederken otomatik güncelle" (vp-txauto) Türkçe değiştiyse ya da çeviri eksikse kaydetmeden önce çevirir, bu oturumda elle düzeltilen alanlara (txManual) dokunmaz. Ürün listesinde "Eksik çevirileri tamamla (n ürün)". Kampanya duyurusu ve hero için "Türkçeden çevir (EN · HR · RO)".
- lib/rates.js: TCMB today.xml (döviz satış, Unit'e bölünür) ve ECB eurofxref-daily.xml; mix = TL TCMB, USD/RON ECB, biri düşerse öteki. server.js refreshFx: açılıştan 4 sn sonra ve 3 saatte bir; settings.fx {auto, source, markup %, last{date, at, src, raw}, error}; rates = raw × (1 + markup/100). Önceki kura göre %30'dan büyük sıçrama otomatik uygulanmaz; POST /api/admin/fx/refresh (zorla). Ayarlar kaydında kaynak/pay değişirse hemen çekilir; otomatik açıkken elle kur alanları salt okunur. catalog() her istekte settings okur: fiyatlar anında güncellenir; siparişler kendi kurunu saklar.
- Mobil admin (≤760): header sıkı (logo solda, küçük araçlar), menü yatay kaydırmalı hap düğmeler (yapışkan, seçili ortalanır), düzenlerken liste gizli (.amain.editing), formun Kaydet satırı altta yapışkan, tablolar ya kart (stack: kargo dahil) ya da kutu içinde kaydırma (beden tablosu, ilk sütun sabit). Form içi grid çocuklarına min-width:0 (taşma buydu). SALON_TR mink → "Kürk Salonu".

## v22: iOS tarzı mobil admin, footer, ipucu, açık mod avize
- Mobil admin (≤760) iOS kabuğu: buzlu cam gezinme çubuğu (derin sayfada solda "‹ Bölüm" geri), büyük başlık, gruplu kartlar, iOS anahtarları (onay kutuları), alttaki sekme çubuğu (Özet, Siparişler, Ürünler, Kampanyalar, Diğer + rozetler), "Diğer" alttan açılan sayfa (aşağı çekince kapanır; mağaza, koyu mod, çıkış da burada), geçişler: sekme = yumuşak, düzenleme = sağdan itme, geri = sola dönüş; sol kenardan kaydırınca geri. admin.js iosChrome/openMore/edgeSwipe/goBack. DİKKAT: admin.html'de eski, işlevsiz bir #tabbar ve #moreSheet vardı (JS'i olmayan kalıntı) → silindi; yeni çubuk JS ile oluşturulur.
- Footer yeniden 100svh: satırlar auto / 1fr / auto (logo üstte, sütunlar ortada, not altta) — üstte boşluk yok, sayfa sonunda ekranı kaplar.
- "Hikâyeyi atla" her ekranda sağ üstte.
- "Sürükleyerek çevirin" yine askı sahnesinde (.tt), konumu fit()'te öndeki parçanın alt kenarı (perspektif büyümesi dahil) + 16 px (--hinty); ilk çevirişten sonra kaybolur.
- Açık mod avize: hale, ışık konisi ve zemin havuzu sıcak altın (beyaz ışık krem zeminde görünmüyordu), avizeye altın parıltı gölgesi.

## v23: sade ürün düzenleme
- productForm yeniden: üstte yapışkan .pbar (‹ Ürünler = Vazgeç, ad + Yayında/Gizli, Mağazada aç, Sil [ikinci basış onay: delArm], Kaydet; hata satırı #pe), sekmeler .ptabs (Genel · Fotoğraflar · Bedenler · Çeviriler; ptab, ok tuşlarıyla gezilir). Gizli sekmelerdeki alanlar DOM'da kalır (readForm). Kaydetme hatasında ilgili sekmeye geçer. Ctrl/Cmd+S kaydeder. Açıklama kutuları yazdıkça uzar (textarea.grow).
- Fotoğraflar: .pgal ızgara, her kartta Düzenle / Kapak yap / ← → / Sil; karta dokunmak düzenleyiciyi açar; "Fotoğraf ekle" kutusu ve galeriye sürükle-bırak (addFiles). İşleme seçimi tek satır #cutsel + "Yükleyince düzenleyicide aç" (#cutopen).
- Bedenler: − stok + adımlayıcı (.stp, data-sd), satır sonunda sil.
- Düzenlerken liste ve sayfa başlığı her ekranda gizli (.amain.editing). Mobilde geri iOS çubuğunda, .pback ve "Mağazada aç" gizli. --hdr-h: masaüstünde çubuk header'ın altında yapışır.

## v24: profesyonel admin + ürün listesinde hızlı işlemler
- admin.html header yeniden: logo + "YÖNETİM" rozeti; .tbtn simgeli düğmeler (Mağazayı aç ↗, Koyu/Açık mod: ay/güneş simgesi modeLbl ile değişir, Çıkış: kırmızı hover). Eski işlevsiz #navbar kalıntısı silindi (header'ı iki satıra bölüyordu).
- Yan menü gruplu ve simgeli (SIDE / SICO): Özet · Satış (Siparişler, Müşteriler, Cayma) · Katalog (Ürünler, Vitrin, Beden, Stok bildirimleri) · Pazarlama (Kampanyalar, Instagram, E-posta) · Mağaza (Kargo, Ayarlar). Masaüstünde yapışkan, seçili öğede altın çizgi.
- Masaüstü görünüm (≥761): beyaz kartlar (kpi, sec, form, box, tablo kutuları) 14 px köşe, tablo başlıkları küçük büyük harf, düğmeler cümle düzeninde 14 px (büyük harf aralıklı yazı kalktı), vitrin düzeni kartları geniş ve ad tek satır.
- Ürün listesi (.plist): satırda fiyat (Enter/odak çıkınca kaydeder), beden başına stok kutuları (0 kırmızı), Yayında anahtarı (fiyatsız ürün yayına alınamaz), Vitrin yıldızı, Düzenle, Sil (ikinci basış "Emin misiniz?", 4 sn sonra geri döner). Toplu seçim + yapışkan çubuk: Yayına al / Gizle / Sil (onaylı). quickSave(id, mutate, msg, revert, redraw) tüm ürünü PUT eder. Kontrollere tıklamak satırı açmaz. Mobilde kart düzeni (ad; fiyat + anahtar + yıldız; stok; işlemler), toplu seçim gizli.

## v27: kartlarda askı yok, renk seçenekleri, birden fazla salon
- Ürün kartları (.card): dekupe görselde kanca gizli, ürün ortada ve büyük; üzerine gelince hafifçe yukarı kalkar. Askı sahne yerlerinde kalır (dönen askı, atölye/salon rayı, salon kutuları, ürün sayfası).
- products tablosuna iki sütun (db.js göçü): also (JSON dizi: ek salonlar) ve vgroup (renk grubu). cleanProduct: also ana salonu içermez; vgroup /^[a-z0-9-]{1,40}$/. i18n[l].color (renk adı, 4 dil). publicProduct also/vgroup gönderir. Kampanya hedefi ve kupon kapsamı ek salonları da sayar (commerce.js).
- store.js: inSalon(p, id) her salon listesinde (sayımlar, salon sayfası, mağaza filtresi, atölye, temsilci ürün, ilgili ürünler); variantsOf(p) aynı vgroup; ürün sayfasında "Renk: X" + diğer renklerin küçük görselli kutuları (tıklayınca o ürüne gider); kartta renk noktaları + "n renk". Arama renk adını da tarar. i18n: colorL, nColors.
- Admin ürün formu (Genel): "Ayrıca şu salonlarda da göster" çipleri; Renk kutusu (renk adı → i18n.tr.color, renk örneği = color), "Aynı modelin diğer renkleri" listesi + "Renk olarak bağla" (linkVariant: grupları birleştirir, anında PUT), × ile bağ çözme (unlinkVariant; tek kalan ürünün de bağı çözülür). Çeviri renk adını da çevirir. Ürün listesinde ek salonlar "Kürk Salonu + Yeni Sezon" ve renk sayısı.

## v28: askı yalnız sahnelerde, vitrin bilgi kartı ürüne yakın, salon kutusunda saten parıltı
- Askı kancası (.cutfig .hook) her yerde gizli; yalnız dönen vitrin (.tti) ve atölye/salon rayı (.piece) gösterir. Ürün sayfası, salon kutuları, Malzemelerimiz, kartlar, sepet askısız.
- Vitrin (masaüstü ≥901): #vinfo JS ile .tt içine taşınır, öndeki ürünün görünen alt kenarının hemen altında cam kart (ad, fiyat, İncele); "sürükleyerek çevirin" kartın altında. placeInfo(): dekupede görsel 4:5 üstte yaslı → alt kenar = top + min(h, w·1.25)·0.97; çizimde svg %92. Telefonda bilgi sahnenin altındaki satırda kalır, ipucu ürünün hemen altında.
- Salon kutuları: askısız, 4:5 figür container query ile ortalı; sayfa açılırken kutular sırayla alttan perde gibi açılır (.tiles.reveal.in, --i gecikmesi; reveal() içinde işaretlenir); üzerine gelince ürünün kendi şekliyle maskelenmiş ipek parıltısı süzülür (art.js cutfig'e --m:url(görsel) ve .sheen; mask-image), ürün hafifçe öne gelir. Azaltılmış harekette kapalı.

## v29: vitrin ışığı, Satın al + Ürünü incele, ortalama, renk ekleme
- Dönen askı: sürüklerken ve dönüş animasyonunda .tt.spin (spin()) → avize halesi, ışık konisi, zemin ışığı kısılır, öndeki parça hafif kararır; parça öne oturunca yumuşakça yanar. "Ürünü incele" hapı (#ttLook) öndeki ürünün hemen altında (placeInfo → --hinty), dönerken gizli; ipucu altında.
- Seçkimiz metin sütunu eski haline döndü (#vinfo sol sütunda); düğme "Satın al" → quickBuy(p): #sheet içinde görsel, fiyat, beden çipleri, Sepete ekle (addCart), "Tüm ayrıntılar". i18n: buyNow, inspect, fullDetails.
- Askısız yerlerde dekupe ortalama: store.js MutationObserver her yeni .cutfig için (tti/piece hariç) görselin alfa kutusunu 40×50 tuvalde ölçer (önbellek), --cx/--cy (ortalama) ve --cs (kısa/geniş ürünü 1.3'e kadar büyütme) yazar; tek CSS kuralı transform: translate(--cx, --cy + --lift) scale(--cs·--zoom). Hover'lar --lift/--zoom ile.
- Admin renk: "Yeni renk ekle" (newColor: ürünün kopyası, fotoğraf/stok/renk adı boş, gizli taslak, aynı vgroup; otomatik açılır) + arama kutusu (#vq → vSearch: ad/renk/malzeme/salon, en çok 8 sonuç, "Bağla"). Eski açılır liste kaldırıldı.
- "Kürk + Yeni Sezon" yerelde doğrulandı (admin → catalog → /tr/salon/new). Kullanıcıda görünmüyorsa: lib/db.js ve server.js güncel mi, sunucu yeniden başlatıldı mı (also/vgroup sütunları açılışta eklenir).

## v30: avize anında söner/yanar, "Ürünü incele" yerinde belirir, mobil gözden geçirme
- spin(on): sürükleme/dönüş başlar başlamaz .tt.spin → hale, koni, zemin ışığı, kıvılcımlar ve mum alevleri (.chfl) 0.12 sn'de söner, avize gövdesi kararır (.chalo'nun chflick animasyonu opaklığı eziyordu, spin'de animation:none). Oturunca (raf ve drag yokken, 60 ms sonra) önce placeInfo() hesaplanır, sonra .spin kalkar ve .ignite (0.75 sn titreşerek yanma, chignite/chsvg) eklenir.
- placeInfo artık dönüş sırasında çağrılmaz (paintInfo yalnız durgunken); görsel yüklenmemişse yükseklik 4:5 varsayılır (eskiden H·0.45'e düşüp sonra aşağı kayıyordu); alt sınır H·0.3. Ön görsel yüklenince yeniden hesaplanır.
- Mobil (≤760): Instagram sabit düğmesi gizli (footer'da var), düğmeler 44px, aşağı kaydırırken kenara çekilir (body.fl-away, updateMast), duraksayınca/yukarı kayınca döner. Dokunma alanları ≥40px (menü, sekmeler, çipler, ulink, footer linkleri, 404 salon linkleri). input 16px (iOS yakınlaştırma yok), touch-action:manipulation.
- #sheet mobilde alt sayfa (yuvarlak üst köşe, tutamaç, safe-area); en üstteyken aşağı çekince kapanır. Beden tablosu mobilde sığar. Hızlı satın al / galeri / sepet: çizim ürünlerin askısı (.hg1/.hg2) da gizli.

## v31: özel gün temaları + avize tek seferde yanar
- Avize: ignite animasyonu artık tek, yumuşak 0→1 (titreşim yok); .ignite sırasında eski opacity geçişleri kapalı (animasyon bitince ikinci kez yanıyormuş gibi görünüyordu).
- Ayar `occasions` = { list: { xmas|valentine|mother|bf: { on, from, to, banner{tr,en,hr,ro}, campaign, sound } }, gift: { enabled } }. occasionsOf()/occasionNow() server.js'te: elle açık (on) tema öncelikli, yoksa from ≤ şimdi < to. Aynı anda tek tema elle açık (PUT /api/admin/occasions yeni açılanı tutar).
- Bağlı kampanya: campaigns() etkin listede (mağaza, fiyat, sipariş) tema açıkken o kampanyayı active sayar; admin campaignsRaw() + `occ` alanı görür (admin kaydı kampanyanın kendi active değerini bozmaz).
- catalog.settings.occasion {id, banner, ends, sound} ve gift. Önizleme: /tr/?occ=xmas (yalnız SSR verisi, fiyat etkilenmez).
- Mağaza (store.js "Özel günler" bölümü): html[data-occ]; avizeye 5 süs (.orn, tema SVG'si, sallanır, spin'de kararır); tek canvas .occfx (xmas kar+kristal, valentine kalp, mother yaprak, bf altın pul; ~30 fps, masaüstü 22 / mobil 12 parça; RM'de yok); vitrindeki süzülen tüyler tema açıkken başlamaz. Duyuru bandında ilk mesaj tema metni (p.om, ✦♥✿◆), efsane cumada bitiş tarihi varsa geri sayım. Header altında xmas çam çelengi (data-URI SVG), diğerlerinde ince ışıltılı çizgi. Ses açık + ziyaretçi çevirdiyse avize yanarken VPSound occ_<id>.
- Hediye paketi (ücretsiz): ödeme sayfasında #gwrap + #gnote; orders.gift (JSON) sütunu; sipariş e-postalarında satır; admin sipariş detayında kutu; tema açıkken ürün sayfasında .ghint.
- Admin: Pazarlama → "Özel günler" (ozelgun): tema kartları (anında aç/kapat düğmesi, başlangıç/bitiş, 4 dil bant metni + çeviri, bağlı kampanya, ses), hediye paketi ayarı, Önizle bağlantısı. Kampanya listesinde "X ile açık" etiketi.

## v32: "Ürünü incele" kesişmesi, mobil kürk seçenekleri, sade sesler
- placeInfo(): ürünün GERÇEK alt kenarı ölçülür. Dekupe: measureCut artık `by` (saydam olmayan son satır oranı) döndürür → img kutusu (4:5, üste yaslı) × by. Çizim: svg getBBox + viewBox/preserveAspectRatio ölçeği. Boşluk 14px, üst sınır H−64.
- fit(): iw = min(iw, (H − hy − 122) / 1.32) → kısa ekranlarda (iPhone SE 375×667, alçak dizüstü) en uzun manto ile hap asla kesişmez; R iw'den sonra hesaplanır.
- Mobil .flb (Kürkü okşayın): 4 sütunlu ızgara, tek satır; uzun adlar buton içinde iki satıra iner.
- sound.js baştan: yalnız sinüs/üçgen, 400 Hz–2 kHz temel tonlar, alçak geçiren 5.2 kHz + kompresör, aynı ses 120 ms içinde tekrar çalmaz. Sesler: tick (ahşap tok), bell (Mi–Si çan), slide (kumaş hışırtısı + alçak tık), crystal (iki yumuşak cam notası), fur (yumuşak hışırtı), occ_* (müzik kutusu / arp). İşletim sistemi uyumu: bağlam ilk etkileşimde kurulur (pointerup/touchend/click/keydown, iOS için sessiz tampon), iOS "interrupted" ve bfcache/pageshow/focus dönüşünde resume, pagehide/gizli sekmede suspend, webkitAudioContext, Web Audio yoksa ses düğmesi gizli (VPSound.supported).

## v33: temalar daha belirgin
- occasions.list[id] yeni alanlar: heroTitle{4 dil}, heroText{4 dil} (varsayılanlar OCC_HERO, server.js), picks (ürün id'leri, en çok 24). catalog.settings.occasion bunları taşır.
- Hero: tema açıkken vitrin göz başlığı = occName_<id> + küçük süs, h1/lead = heroTitle/heroText, başlık altında tema renginde ince çizgi.
- Ray ışık zinciri: .ttring içinde .ringfx (28 öğe, halkanın düzleminde, rotateX(-90deg) ile kameraya döner): xmas yanıp sönen sıcak ışıklar, valentine kalpler, mother çiçekler, bf altın boncuklar; spin'de söner.
- Tema renkleri (--occ, --occh, --occt, --occg): ana düğmeler, #view .caps.eb, ulink çizgisi, indirim etiketi, halka rengi. Koyu mod ayrı tonlar.
- Footer üst kenarından sarkan tema süsü (.foot::before, data-URI SVG, 160×48 tekrar).
- Hediye seçkisi şeridi (.occsec, #ocar) tile'lardan sonra: picks (stokta olanlar) yoksa bf'de indirimliler, diğerlerinde featured + yeni. Bu ürünlerin kartlarında .occrib kurdelesi ("Hediye önerisi" / bf'de indirimli tüm kartlarda "Efsane fiyat").
- İlk giriş karşılaması (.occwel): temanın günü başına bir kez (localStorage vp-occw-<id>-<tarih>), 1.9 sn, dokununca geçer, giriş perdesi açıksa ve hareketi azalt'ta gösterilmez; içinde 2.2× parçacık.
- Parçacık yoğunluğu: masaüstü 34, mobil 18; %15'i yakın/iri (derinlik).
- Admin Özel günler kartı: ana sayfa başlık/metin (TR + diğer diller, çeviri düğmesi üç alanı birlikte çevirir), hediye seçkisi ürün seçici (arama + işaretleme).

## v34: Vitrin düzeninde ek salon ürünleri
- Admin Vitrin düzeni artık her salonda asıl salonu orası olanlarla birlikte `also` ile eklenen ürünleri de listeler (mağazadaki salon görünümüyle aynı). Ek salon ürünleri "Ek salon · asıl: …" etiketli, "Çıkar" düğmesiyle yalnız o salondan kaldırılır; asıl salon ürünlerinde salon seçimi durur.
- Oklar salon içinde (inS: salon || also) komşu ürünle yer değiştirir (data-sid). Her salonun altında "+ Bu salona ürün ekle…" listesi (also'ya ekler).
- /api/admin/reorder öğeleri isteğe bağlı `also` dizisi alır (SALONS ile süzülür, asıl salon çıkarılır).

## v35: salon başına sıra, 404 yeniden
- Ayar `salonOrder` = { salonId: [ürün id] }. PUT /api/admin/salon-order {salon, ids}. catalog.settings.salonOrder ve admin data.salonOrder. Mağaza: salonSort/salonList (salon sayfası, sahne rafı, mağaza salon filtresi); sırada olmayanlar genel sırayla sona. Admin Vitrin düzeni okları yalnız o salonun sırasını değiştirir (iki salondaki ürünün diğer salondaki yeri etkilenmez); salona eklenen ürün sona gelir.
- Vitrin düzeni: ekle/çıkar/asıl salon değişince veri sunucudan yeniden yüklenir (kaydedilmediyse görünür); gizli ürün eklenirse uyarı, ekleme listesinde "— gizli".
- 404 (notFound): koyu salon, ipe asılı sallanan boş altın askı, altında fur.js furLogo ile kürkten "404" canvas (okşanınca tüyler yatar), "Kürkü okşayın" ipucu ilk okşamada kaybolur. furLogo(wrap, {max, fill}) ve stop() eklendi.

## v36: 404 altın tozu
- notFound() artık furLogo kullanmaz: goldDust(stage, box) — "404" serif yazısı canvas'ta örneklenir (adım fs/64, masaüstü ≤5000, mobil ≤2200 tane), her tane yay-sönüm fiziğiyle yerine çekilir; imleç/parmak yarıçapı fs·0.42 içinde iter (hıza göre güçlü), dokunuşta küçük patlama. Açılışta taneler yukarıdan soldan sağa dökülür. Renk kovası başına tek fill ('lighter' karışım), seyrek parıltı. Durulunca ~9 fps parıltı döngüsü; IO/visibility ile durur; RM'de sabit. Android'de deviceorientation ile hafif kayma (iOS izin istemediği sürece). i18n: nfHint.

## v37: 404 açık mod, koyu modda üst bant
- goldDust: açık modda COL_L (koyu altın/bronz/kürk kahvesi) + normal karışım, koyu modda COL_D + 'lighter'; vp-mode olayında yeniden çizer. CSS: açık modda krem salon zemini, bronz askı, koyu metin/düğme.
- Koyu modda .announce (tema bandı değilse) header'dan ayrışır: sıcak bronz gradyan #261b12→#3a2a1b, altın yazı #e6cc9c, alt kenarda ince altın çizgi.

## v38: giriş yükleme ekranı (askıda örülen manto)
- fur.js hangLoader(el): tam ekran canvas; altın askı (gradyan çizgi), altında manto silueti (SH yolu: V yaka, kollar, genişleyen etek). Tüy kökleri siluetten örneklenir (masaüstü 6000, mobil 3200), Y'ye göre sıralı; ilerleme p kadar yukarıdan aşağı örülür (kenarda uzayarak belirir, altın dolum çizgisi, koyu alt kat dolgusu). Dolunca #intro.ready: sıcak ışık yanar, parlaklık mantodan aşağı süzülür, yazılar (logo, metin, dil, Butiğe girin) yükselerek gelir. İmleçle tüyler yatar. leave(): tüyler düşer. Askı+manto+yazılar dikeyde ortalı (--ct).
- store.js showIntro: ilerleme = 0.08 + yazı tipleri 0.25 + o anki görseller 0.55 + window load 0.12; en az ~1,6 sn (yapay tavan), en çok 7 sn. introWrite artık girişte kullanılmıyor (tilki hero'sunda duruyor). Oturumda bir kez (vp-intro), Butiğe girin düğmesi ve dil seçimi duruyor.
- CSS: #intro.ld (içerik --ct'de, ready'ye kadar gizli; JS gelmezse 8 sn sonra yine görünür).

## v39: header ve giriş
- Menü: #burger aç/kapat (header menü açıkken z-index 75, panelin üstünde; .mtop gizli, panel padding-top var(--mh)). İki <line> (.b1/.b2) aria-expanded=true iken çarpıya döner; .mlbl içinde "Menü"/"Kapat" kayarak yer değiştirir.
- Dil/para: .loc içinde iki ayrı kutu. #lgBtn yuvarlak çerçeveli, kod + hover/focus/açıkken genişleyen bayrak (FLAG SVG: tr, en=GB, hr, ro); #lgPanel bayraklı liste. #cuBtn köşeli dolgulu (sembol + kod + ok); #cuPanel 2×2. Mobilde (≤600) ikisi de menünün içinde (#menuLoc). Eski #locBtn/#locPanel kaldırıldı.
- Sepet: çanta ikonu + #badge sayı rozeti (.bcount, 0'da gizli, 99+), eklemede çanta sallanır (bagbump); masaüstünde "Sepet" yazısı.
- Giriş: hangLoader kaldırıldı; introWrite(el, {loading:true, onReady}) — kuyruğun yazışı (sanal saat tv) gerçek yükleme ilerlemesiyle sınırlanır; altında altın ince çizgi + yüzde (.iprog); hazır olunca metin, diller, "Butiğe girin" yükselir.

## v40: elmas footer logosu, avize ışığı ürünü aydınlatır
- fur.js furLogo kaldırıldı → diamondLogo(wrap): statik katman bir kez (gümüş-beyaz degrade + titreşimli ızgaradan üçgen fasetler 'source-atop' + parlak kenar), her karede yalnız drawImage + 7 sn'de bir çapraz ışık bandı ('source-atop') + 46 dört köşeli yıldız ışıltısı ('lighter'); bant/imleç varken 30 fps, yoksa ~10 fps, görünmezken durur, RM'de tek kare.
- Avize askının üstünde boşlukla (--chgap: masaüstü chw·0.32, mobil 18px; mobil zincir hesabı buna göre).
- Işık: .tt.spin'de tüm parçalar brightness(.56) saturate(.78) (öndekinin düşen gölgesi kalkar), .tt.ignite'da tilight ile avizeyle aynı eğride aydınlanır. Öndeki dekupe parçaya drop-shadow. .ttshade: öndeki ürünün gerçek alt kenarında (--shy/--shw, placeInfo) temas gölgesi; spin'de söner, ignite'da yanar.

## v41: dil + para tek düğme, tek panel
- Header: #locBtn (.locbtn2) tek yuvarlak düğme: [bayrak (hover/odak/açıkken açılır)] TR | ₺ TRY ⌄ → #locPanel (.lp2): üstte bayraklı diller 2×2 (.lgrid), altta para birimleri 4'lü (.cgrid). #lgBtn/#cuBtn kaldırıldı.
- Menü (#menuLoc) aynı içerik sıkışık: diller tek sırada bayrak + kod, para tek sırada. Mobilde (≤760) #menuLoc salon bağlantılarının hemen altına alınır (order:-1), sol çizgi yok; ilk ekrana sığar.

## v42: lüks mod geçişi, sistem rengi
- theme.js: kayıtlı tercih yoksa prefers-color-scheme ile açılır, html[data-mode-auto] işaretlenir, meta theme-color moda göre. store.js setMode(m, save): kullanıcı seçince vp-mode kaydedilir ve data-mode-auto kalkar; seçmemiş ziyaretçide sistem ayarı değişirse site yumuşak çapraz geçişle uyar.
- #mode: View Transition; yeni görünüm radial-gradient maskeyle düğmeden açılır (yumuşak 70px kenar, --vr @property inherits, yarıçap JS'ten easeInOutCubic 1,25 sn); eski görünüm hafif kararıp küçülür. .modefx canvas (view-transition-name vp-modefx, canlı) kenarda altın halka (hale + ince çizgi) ve dökülen altın tozu çizer. Ses: crystal. Kürk maskeli eski geçiş (furMaskUrl) kaldırıldı.
- Giriş: kürk yazı hazır olana kadar (#intro:not(.fx)) düz .lw yazısı şeffaf (yedek yazı tipiyle "VİZYON PELLE" görünmesin); betik çalışmazsa 9 sn sonra görünür. .iprog yükleme çizgisi index.html'de, ilk karede %0 ile görünür.

## v43: baştan sona denetim (güvenlik, SEO, hız, cihazlar, ölü kod)
- Denetim: 20 rota × 4 dil masaüstü + mobil (konsol/JS hatası 0, 4xx yalnız beklenen 404, taşma 0, ham metin 0, her sayfada tek h1, alt'sız görsel 0, iç kırık link 0); 320/375/390/768/1024/1440/1920 genişlik taraması; /tmp/reg.js temiz.
- Güvenlik doğrulandı: CSP/XFO/nosniff/COOP/HSTS, x-vp CSRF, scrypt+timingSafeEqual, giriş ve form hız sınırları, gövde boyut sınırı (413), yol aşımı/.env/data 404, admin API 401, /admin noindex, hazır SQL ifadeleri.
- Ölü kod: store.js (shipFee, star, onEdge, furMaskUrl vb.), fur.js (logo, settledAt, N) kullanılmayan değişkenler; store.css ve admin.css'ten kullanılmayan sınıflar ayıklandı (store.css 151,9→146,4 KB).
- SEO: varsayılan paylaşım görseli public/og.jpg (1200×630; hero görseli yoksa og:image + summary_large_image). site.webmanifest, apple-touch-icon.png, icon-192/512.png (eski VP favicon'u ile aynı). <noscript> uyarısı. sunucu MIME: .webmanifest.
- Mobil: ≤400px logo clamp(14.5–18px), ikon düğmeleri 36px (320px'de logo ses/mod ikonlarıyla çakışıyordu, ses düğmesi 9px'e eziliyordu). Dokunmatikte breadcrumb, filtre çipleri ve salon sekmeleri ≥40px.
- Kalan (kod dışı): gerçek e-posta (Admin > Ayarlar, seed'de info@vizyonpelle.example), MAIL_FROM/SMTP, SITE_URL + HTTPS, ödeme entegrasyonu, yazı tiplerini kendi sunucuda barındırma, hukuk metinlerinin avukat onayı, şirket bilgileri, yedekleme, gerçek ürün fotoğrafları. İsteğe bağlı: VP_LEGAL'i ayrı dosyaya bölmek (~5 KB br kazanç).

## v44: mobil sabit düğmeler, atölyede iki dokunuş
- Mobilde WhatsApp + Instagram + yukarı çık her zaman görünür: #fIg gizleme, fl-away (aşağı kaydırınca kaçma), vitrin görünürken no-floats ve footer'da yalnız "yukarı çık" kuralları kaldırıldı. ≤600px düğmeler 42px. "Yukarı çık" 0,6 ekran kaydırınca belirir. Ödeme/sipariş/cayma formlarında (no-floats) gizli kalır.
- Atölye/salon rafı (room): dokunmatikte ilk dokunuş parçayı spotun altına alır (tick sesi, gezinme yok), ışık altındaki parçaya dokununca ürün açılır. Fare davranışı aynı (üzerine gelince yanar, tıklayınca açılır). Dokunmatikte pointerover/pointerleave yok sayılır; seçili parça kaydırılıp ekrandan çıkınca ortadaki yanar.

## v45: mobil ses, mobil header, mobil sepete ekle
- sound.js: dokunmatik cihazlarda (hover:none + pointer:coarse) ses her ziyarette KAPALI başlar, açılırsa yalnız oturum boyunca (sessionStorage) hatırlanır; eski kalıcı "açık" kaydı silinir. Masaüstü tercihi kalıcı. iOS audioSession 'ambient' (müziği durdurmaz, sessiz moda uyar). VPSound.touch.
- Mobil header (≤600px): menü · logo · mod + sepet. Ses düğmesi header'dan kalktı; menüde role=switch "Ses" anahtarı (.msnd .sw). Aşağı kaydırınca body.hdr-hide ile gizlenir, yukarı kaydırınca döner (menü/sepet açıkken, sayfa başında, .tstick bölümlerinde ve uçuş sırasında gizlenmez). Kaydırılmış header yarı saydam + blur.
- Mobil sepete ekle: flyToBagMobile — düğmeden çıkan altın halkalı madalyon (.orb) + altın tozu (.odust) sepete kavisle uçar, varışta halka dalgası (.bagring), ikon esneme, sayı o an artar, bell + navigator.vibrate(14). Ardından alttan onay kartı (.addcard: görsel, ad, beden·fiyat, "Sepete git"/"Alışverişe devam", 5 sn çubuk, aşağı kaydırınca kapanır). Mobilde çekmece otomatik açılmaz. i18n: sound, addedH, goBag, keepShop.

## v46: ürün sayfası satın alma alanı, mobil hero
- .buybox: stok satırı renkli nokta (son adetlerde nabız), "Sepete ekle" (çanta ikonlu, eklenince ✓ Sepette) + "Satın al" (#buyNow: sepette yoksa ekler, doğrudan /checkout), altında 3 güven maddesi (.perks: teslimat, 14 gün iade, vergiler dahil/güvenli ödeme).
- WhatsApp satırı (.wask): yeşil WhatsApp logosu, açıklama + numara, ok; mesaj ürün adıyla başlar (wa.me ?text=).
- Akordeonlar (.pacc) hepsi kapalı başlar; açılınca başlık altın, içerik süzülerek gelir.
- Mobil: asıl satın alma alanı ekrandan çıkınca altta .sbuy çubuğu (görsel, ad, beden · fiyat, Sepete ekle); tükenen bedende pasif. Sabit düğmeler çubuğun üstüne çıkar. Breadcrumb'da ürün adı mobilde gizli, öğeler ortalı.
- Mobil hero: "Ürünü incele" (.ttlook) ≤760px gizli; ürüne dokunmak ürünü açar, "sürükleyerek çevirin" ipucu ürünün hemen altında.

## v47: sepet rakamları, iOS sesi, renk geçişi, mobil ince işler
- Sepet satırı: tek parça hap adet seçici (.step − çıktı +, SVG işaretler), "KALDIR" küçük bağlantı, sabit genişlik (.qty>* flex:none), rakamlar tabular-nums, serif ürün adı, yuvarlatılmış görsel; son satır çizgisiz (çift çizgi yok).
- iOS ses: audioSession 'playback' geri (sessiz modda da duyulur); audioSession olmayan eski iOS'ta dokunuşla başlayan döngülü public/silence.wav (<audio>, iosTag) Web Audio'yu sessiz düğmesinden kurtarır; ses kapanınca/arka planda durur. server MIME .wav.
- Renkler (vgroup): .pvsw renk noktasına dokununca sayfa yerinde kalır (replaceState, kaydırma korunur, varSwitch), görsel bulanıklaşarak yeni renge erir (vp-var), seçim halkası kayar (vp-sw), seçili beden yeni renkte stok varsa korunur, slide sesi. Admin: Ürün düzenle → Renk → "Aynı modelin diğer renkleri" / "Yeni renk ekle".
- Breadcrumb ayırıcı: "/" yerine ince eğik çizgi (1×11px), harf aralığı kuyruğu dengelendi.
- Mobil: mağaza filtre çipleri tek satır kaydırmalı (kenarları solan), ziyaret sayfası harita sekmeleri 2 eşit sütun, sarılan düğme yazısı line-height 1.45, yasal sayfada kargo ücretleri satır satır liste (.zlist/.zrow).

## v48: site içi arama, sık arananlar, sepet çekmecesi
- Arama paneli (#srch, store.js searchPanel/openSearch): header'da büyüteç (#srchBtn; mobilde menünün yanında), "/" ve Ctrl/Cmd+K kısayolu, Esc kapatır, ↑↓ + Enter ile gezinme. Tam ekran, arkada fur.js searchDust canvas (ışık huzmesinde altın toz; yazdıkça imleçten halka + savrulma, sonuç sayısı ışığı ayarlar; hareketi azalt'ta tek kare).
- Akıllı eşleşme (searchAll): harf sadeleştirme (ş→s, ı→i, č→c, ă→a…), 4 dilde eş anlamlı grupları (SYN: vizon=mink=nerc=nurcă, manto=coat=bunda=palton, renkler, yeni, indirim…), Damerau–Levenshtein yazım toleransı (4+ harf 1, 7+ harf 2), önek eşleşmesi; ad 10 > eş anlamlı 8 > malzeme/tür/salon 6 > açıklama 3; güçlü eşleşme varken yalnız açıklamadaki zayıf eşleşmeler elenir. Sonuç yoksa "Bunu mu demek istediniz". Kategori kısayolları (salon/tür). Mağaza sayfasındaki arama kutusu da aynı motoru kullanır.
- Sık arananlar: sunucu searches tablosu (term, lang, n, zero, hits, hidden). POST /api/search-log (IP+kelime saatte 1, hız sınırı); catalog().popular = dil başına en çok aranan 8 (sonuç veren, n≥2, gizli değil, son 120 gün). Yetmezse dil başına varsayılan liste (yalnız sonuç verenler). Son aramalar localStorage vp-recent. Admin Özet: "Sık aranan kelimeler" + "Sonuç bulunamayan aramalar" (Gizle/Göster/Sil, PUT /api/admin/search-term).
- Sepet çekmecesi: başlıkta parça sayısı, ürün adı/görseli ürüne bağlantı, Kaldır/− ile çıkarılan ürün 6 sn "Geri al", alt kısım (ara toplam, kargo çubuğu, gümrük notu, Ödemeye geç, güvenli ödeme · 14 gün iade) çekmecenin dibine yapışık; boş sepette ikon + Tüm koleksiyon + 3 öneri.
- Ürün sayfası masaüstü: galeri sticky (görsel viewport'a sığar), akordeon satırları sıkılaştı.

## v49: test yayını hazırlığı
- server.js: ADMIN_PASSWORD (≥10 karakter, admin yoksa açılışta kurulur; açık adreste ilk gelen şifre koyamaz). TRUST_PROXY=1 → ipOf(req) gerçek IP'yi cf-connecting-ip / x-forwarded-for'dan okur (hız sınırı, giriş kilidi, arama sayımı). NOINDEX=1 → robots.txt "Disallow: /" ve her sayfada noindex,nofollow. .env.example'a SITE_URL, TRUST_PROXY, NOINDEX, DATA_DIR, UPLOAD_DIR eklendi.
- Önerilen ücretsiz test: Railway Free (0,5 GB kalıcı volume; DATA_DIR=/data/db, UPLOAD_DIR=/data/uploads) veya Cloudflare Quick Tunnel (bilgisayardan geçici adres).

## v50: sepet sayısı, sade hero, mobil header düzeni
- Header sepet sayısı: köşedeki altın rozet yerine sepet doluyken çanta içi dolar (.bagbtn.has .bb), rakam çantanın ortasında (9+ üstü "9+"); boşken sade çanta.
- Mobil header: menü · logo · ara + sepet. Koyu mod header'dan kalktı; menüde "Koyu mod" anahtarı (#menuMode, role=switch) — geçiş efekti basılan anahtardan yayılır (toggleMode(src)). Ses anahtarı altında.
- Arama: mobilde klavye otomatik açılsın diye input dokunuşun içinde senkron odaklanıyor (openSearch).
- Hero sadeleştirme: mobilde yan oklar, salon şeridi (.vcats), tür ve malzeme satırı gizli; hero noktaları altta, kaydırma ile geçiş; ipucu arka plansız; "Satın al" sabit düğmelere çarpmasın diye sağda boşluk. Masaüstü: salon şeridi kutusuz ince yazı (sayı üst simge), yan oklar sakin. Süzülen tüy yoğunluğu mobil 0.22 / masaüstü 0.38.
- v51: header yalnız ikon: "Menü"/"Kapat" ve "Sepet" yazıları gizli; #burger her zaman aria-label (Menü/Kapat), sepet aria-label "Sepet: n".
- v52: header dil/para düğmesi yalnız bayrak + para simgesi (TR/TRY yazıları gizli, aria-label tam adı okur).
- v53: açılış/yenilemede dev "VİZYON PELLE": içerik gelmeden footer (fbig) sayfanın tepesinde çiziliyordu → #view:empty~.foot gizli, sabit düğmeler de; footer logosu canvas hazır olana dek şeffaf (2,5 sn yedek).
- v54: mobil header sağda: arama + sepet bitişik, sepet en sağda (CSS order ile sabit).
- v55: dil düğmesi: bayrak artık ters dönmüyor (ok döndürme kuralı yalnız .locbtn2>svg). Açılınca bayrak hafif büyür + üzerinden ışık geçer; dil/para değişince yeni bayrak ve simge aşağıdan kayarak gelir (locPaint swap).
- v56: mobil hero geçişi: altta iki sekmeli seçici (.htabs, kayan dolgu, ad: Vitrin / 2. hero başlığı), parmağı takip eden kaydırma (yatay kilit, uçlarda lastik direnç, mesafe %22 veya hız ile geçiş), arkadaki hero derinlikte küçülüp söner ([inert] scale .94). Arama düğmesi JS ile taşınmıyor; HTML sırası + CSS order ile sepetin solunda, bitişik.
- v57: avize bir tık aşağıda (chLow: mobil 10px, masaüstü chw*0.08); ürün konumu ve mobil zincir uzunluğu buna göre.
- v58: sepet ikonu büyüdü (27px masaüstü, 28px mobil), rakam 10.5–11px.
- v59: mobil vitrin bilgisi ortada alt alta (ad, fiyat, Satın al 180px+); 2. hero tilkisi boyu yazının üstündeki alana göre (min(94vw,58svh,100svh-mh-350px), en az 170px) — kısa ekranlarda yazıyla kesişmez.

## v60: özel randevu canvas'ı, giriş ekranı dil seçimi
- Özel randevu (.appt .ap): fur.js apptScene — kadife karanlıkta spot ışığı, altın çerçeveli boy aynası (manto aynanın içinde, clip-path elips, hafif sallanma), aynanın çevresinde 60 çizgili kadran ve üzerinde ilerleyen altın "randevu dilimi" yayı, camdan geçen parıltı, spotta toz; fare ışığı kaydırır; görünürken 30 fps, hareketi azalt'ta tek kare. Sol üstte "Canlı görüntülü prova" rozeti (kırmızı nabız). i18n apptLive.
- Giriş ekranı dil seçimi: 4 kutu yerine tek satır hap seçici (bayrak + TR/EN/HR/RO, kayan dolgu .ilbar), altında seçili dil adı · para birimi (#ilname). Düğmelerde lang= ile "ENGLİSH/HRVATSKİ" büyük-İ hatası da yok.
- v61: özel randevu aynasında manto yerine terzi mankeni (keten dokulu gövde, dikiş çizgileri, toplu iğneler, altın ayak) ve boynundan sarkan altın mezura (hafif salınım) — inline SVG .apform.

## v62: kod tarafı kapanış — CSS temizliği, şifre değiştirme, ölçüye özel üretim
- store.css: /tmp/cs/dedupe.py ile 210 ölü bildirim silindi (aynı seçici + aynı ya da daha geniş bağlamda sonradan ezilen; !important ve yeni sözdizimi yedekleri korunur), ~7 KB. Doğrulama: 12 sayfa/durum × 390/768/1440 × açık/koyu tüm öğelerin (ve ::before/::after) hesaplanmış stilleri önce/sonra birebir aynı (0 fark). Kalan v-blokları (farklı seçicilerle ezmeler) bilinçli bırakıldı.
- Admin şifre değiştirme: Ayarlar altında form; PUT /api/admin/password (mevcut şifre doğrulanır, aynı deneme sınırı, yeni ≥10 karakter, tüm diğer oturumlar kapanır, bu cihaza yeni oturum).
- Ölçüye özel üretim: ürün custom + lead_days (admin: "Ölçüye özel üretim" + "Üretim süresi … gün"); ürün sayfasında makas ikonlu not, kart etiketinde "Ölçüye özel"; ödeme sayfasında ölçü/not alanı + zorunlu cayma istisnası onayı (Mesafeli Sözleşmeler Yön. md. 15 / AB 2011/83 md. 16-c); sunucu onaysız siparişi reddeder (custom_ack_required); orders.custom {ack_at, measure, lead_days}; e-postalarda ve admin sipariş detayında görünür. server ui() artık {değişken} destekler.
- Çeviri: arayüz metinleri i18n.js'te hazır (API gerekmez). Ürün açıklamalarının otomatik çevirisi için admin "Çevir" düğmesi ANTHROPIC_API_KEY veya DEEPL_API_KEY ister; yoksa alanlar elle doldurulur.
