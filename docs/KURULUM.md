# Vizyon Pelle: kurulum ve kullanım kılavuzu

Kürk ve deri e-ticaret sitesinin bilgisayarınızda çalışan ilk sürümü. Mağaza İngilizce, Hırvatça ve Romence; yönetim paneli Türkçe. Harici paket kurmanız gerekmez, yalnızca Node.js yeterli.

## 1. Kurulum (bir kez)

1. **Node.js 24 LTS** kurun: https://nodejs.org (en az 22.13 olmalı). Kurulumdan sonra terminalde `node -v` yazınca sürüm görünmeli.
2. Zip dosyasını açın; içinden `vizyon-pelle-site` klasörü çıkar. Örneğin `Belgeler` klasörüne koyun.

## 2. Çalıştırma

Terminali (Windows'ta "Komut İstemi" veya "PowerShell", Mac'te "Terminal") açın:

```
cd Belgeler/vizyon-pelle-site
npm start
```

Ekranda şu yazar:

```
Mağaza:  http://localhost:3000/
Admin:   http://localhost:3000/admin
```

- **Mağaza:** http://localhost:3000. Varsayılan Türkçe; Hırvatça ve Romence tarayıcılar kendi dillerine yönlenir.
- **Yönetim:** http://localhost:3000/admin. İlk girişte bir şifre belirlersiniz (en az 10 karakter).
- Durdurmak için terminalde `Ctrl + C`.
- 3000 portu doluysa: `PORT=4000 npm start` (Windows PowerShell: `$env:PORT=4000; npm start`).
- Canlıda alan adını verin: `SITE_URL=https://alanadiniz.com npm start` (canonical, hreflang, sitemap.xml ve e-postalardaki bağlantılar bunu kullanır; `https://` ile başlarsa HSTS ve güvenli çerez de açılır).
- Otomatik çeviri (canlıda): `ANTHROPIC_API_KEY=...` (Claude; lüks kürk üslubu ve kürk terimleri sözlüğüyle, önerilen; model `TRANSLATE_MODEL`, varsayılan claude-sonnet-5-5) ya da `DEEPL_API_KEY=...` (":fx" ile biten ücretsiz plan anahtarı da olur). İkisi de varsa `TRANSLATE_PROVIDER=claude|deepl`. Admin'de yalnız Türkçe yazılır; İngilizce, Hırvatça ve Romence kaydederken kendiliğinden çevrilir (elle düzeltilen çeviri korunur).
- Kurlar anahtar gerektirmez: TL için TCMB, USD ve RON için Avrupa Merkez Bankası her 3 saatte bir çekilir (Ayarlar > Para birimi ve kur: kaynak, güvenlik payı %, "Şimdi güncelle"). Sunucunun tcmb.gov.tr ve ecb.europa.eu adreslerine erişebilmesi yeterli.
- Dekupe (canlıda): `PHOTOROOM_API_KEY=...` ya da `REMOVEBG_API_KEY=...` (otomatik arka plan temizleme), `PHOTOROOM_MANNEQUIN=1` (manken kaldırma; Photoroom Plus), ikisi birden varsa `CUTOUT_PROVIDER`.
- E-posta gönderimi (canlıda): `MAIL_PROVIDER=resend` (ya da `postmark`, `brevo`), `MAIL_API_KEY=...`, `MAIL_FROM="Vizyon Pelle <siparis@alanadiniz.com>"`. Ayarlanmazsa e-postalar yalnızca admin > E-posta kutusu'na yazılır. Alan adınızın SPF ve DKIM kayıtlarını servisin panelinden doğrulayın.

## Anahtarlar (.env)
`.env.example` dosyasını kopyalayıp adını `.env` yapın, anahtarları yazın, sunucuyu yeniden başlatın. Açılışta ".env okundu" yazar. `.env` paylaşılmaz (.gitignore'da).

## Ürün fotoğrafları (otomatik dekupe + görsel düzenleyici)
Sitedeki askı, kart, salon kutusu ve ürün sayfası **arka planı temizlenmiş (dekupe)** fotoğraf için tasarlandı: ürün askıya asılmış gibi görünür, askı ve oda rengi salona göre değişir.
- Admin > Ürünler'de fotoğraf yüklemek yeterli; varsayılan **Akıllı otomatik** her fotoğrafı kendiliğinden işler:
  1. Fotoğraf zaten şeffaf PNG ise olduğu gibi alınır.
  2. Dekupe servisi bağlıysa arka plan (seçiliyse manken de) silinir. Servisler kürk tüylerini tek tek ayıran saç/tüy maskesi verir.
  3. Servis yoksa beyaz/gri düz fon tarayıcıda temizlenir. Mekân fotoğrafı temizlenemezse çerçeveli eklenir ve panel uyarır.
- Sonuç her zaman **WEBP**: 1600×2000 şeffaf tuval (ürün ortada, üstte askı payı) + 512×640 küçük sürüm. Safari WEBP üretemediği için orada PNG kaydedilir; Chrome, Edge ya da Firefox önerilir.
- Her fotoğrafın altındaki **Düzenle** profesyonel düzenleyiciyi açar: sil / geri getir fırçası (boyut, sertlik), kementle alan silme / geri getirme, yerleşim (ölçek, konum, döndürme, yatay çevirme), ışık ve renk (pozlama, kontrast, gölgeler, doygunluk, sıcaklık), kenar (daralt/genişlet, yumuşat), servisle yeniden dekupe, düz fon temizleme, önce/sonra, geri al / yinele, yakınlaştırma (tekerlek, iki parmak). Kısayollar: V taşı, E sil, R geri getir, L kement, H kaydır, [ ] fırça, Ctrl+Z.
- Özgün fotoğraf, maske ve ayarlar sunucuda `uploads/src/` içinde saklanır (sitede yayınlanmaz, yalnız admin açar): bir görseli istediğiniz zaman baştan düzenleyebilirsiniz.
- Servis anahtarları (sunucu ortam değişkeni):
  - `PHOTOROOM_API_KEY` (photoroom.com → API, "Remove Background", görsel başına ~0,02 $; `sandbox_` anahtarı ücretsiz ama filigranlı). Manken kaldırma için Plus plan + `PHOTOROOM_MANNEQUIN=1`.
  - ya da `REMOVEBG_API_KEY` (remove.bg, tam çözünürlük kredisi). İkisi de varsa `CUTOUT_PROVIDER=photoroom|removebg`.
- İyi sonuç için çekim: ürün tek başına, kadraj ürünü tamamen içersin, en az 2000 px, düz ve aydınlık ışık.

## Instagram'dan ürün çekme
Admin > Instagram sekmesindeki 4 adımı izleyin (profesyonel hesap, Meta geliştirici uygulaması, erişim anahtarı). Anahtarı kaydedince "Yeni gönderileri içe aktar"a basın: her gönderi fotoğraflarıyla birlikte gizli taslak ürün olur. Fiyat ve bedenleri kontrol edip "Mağazada yayında" işaretleyin.
- Aynı ağdaki telefondan bakmak için: bilgisayarın yerel IP'si ile `http://192.168.x.x:3000`.

## 3. Sunum için önerilen akış (5 dakika)

1. Mağazayı açın, giriş ekranından **Hrvatski** seçip butiğe girin. Salonlar arasında gezin, açık/koyu mod düğmesini gösterin.
2. Bir ürüne tıklayın: beden seçimi, stok uyarısı, bakım, beden tablosu, gümrük bilgisi.
3. Sepete ekleyip **Na plaćanje** ile ödeme sayfasına geçin, formu doldurun, sözleşme kutusunu işaretleyip siparişi verin.
4. Sipariş sayfasında **Sigurno plaćanje** (demo ödeme) butonuna basın.
5. Yönetim panelinde siparişin geldiğini, ciro ve ülke grafiğini gösterin. Siparişi "Kargoda" yapıp takip no girin.
6. **E-posta kutusu**nda müşteriye kendi dilinde giden e-postaları gösterin.
7. **Ürünler**den bir ürüne gerçek fotoğraf yükleyin. Showroom'da çizimin yerini fotoğraf alır.
8. Sayfa altındaki **Odustanite od ugovora ovdje** ile AB'nin zorunlu cayma akışını gösterin.

Demoyu sıfırlamak için sunucuyu durdurup `npm run reset` çalıştırın. Bu komut tüm siparişleri, yüklenen fotoğrafları ve admin şifresini siler.

## 4. Neler hazır

**Mağaza**
- Canvas ile çizilen showroom: dört salon, spot ışıkları, imleci takip eden ışık, havada süzülen toz. Hareket azaltma ayarı açık cihazlarda animasyon durur.
- Açık ve koyu mod (cihaz ayarına göre başlar, seçim hatırlanır).
- Diller: Türkçe, English, Hrvatski, Română. Para birimleri: TRY, EUR, USD, RON (dil ve para aynı panelde, aynı düğme düzeniyle seçilir).
- Dünya geneli satış: kargo ücreti bölgeye göre (Türkiye / AB / Avrupa AB dışı / dünya) ve ücretsiz kargo eşiğiyle hesaplanır. TR ve AB'de vergiler dahil, diğer ülkelerde kapıda (her yerde açıkça yazar).
- Kampanyalar (otomatik indirimli fiyat, eski fiyat üstü çizili, duyuru bandı) ve indirim kodları (ödeme sayfasında).
- Beden tablosu (XS–2XL; göğüs, bel, kalça, boy, kilo) ve "Bedenimi bul": ölçülere göre beden önerisi; önerilen beden düğmesi ışıldar. Ölçüler yalnızca tarayıcıda kalır.
- Tükenen bedende "Gelince haber ver": stok gelince müşteriye kendi dilinde bir kez e-posta.
- Sepete ekle animasyonu (parça sepete uçar) ve isteğe bağlı sesler (varsayılan kapalı; header'daki hoparlör).
- Ürün sayfası: fotoğraf galerisi ve büyütme, beden bazlı stok, bakım, beden tablosu, gümrük ve iade bilgisi, benzer ürünler, WhatsApp bağlantısı.
- Sepet, ödeme formu, AB'nin şart koştuğu "Order with obligation to pay" butonu, sözleşme onayı.
- Sipariş takip sayfası (gizli bağlantıyla) ve demo ödeme.
- AB'nin 19 Haziran 2026'dan beri zorunlu tuttuğu **cayma butonu**: iki adımlı form ve içerik ile saati gösteren otomatik onay e-postası.
- Yasal sayfalar (taslak): impresum, satış koşulları, gizlilik, cayma hakkı, kargo ve gümrük, erişilebilirlik, çerezler.
- SEO: her dil için ayrı adres, hreflang, ürün sayfalarında Google ürün verisi (fiyat, stok, marka).
- Takip ve reklam çerezi yok. Yalnızca sepet, dil ve mod tarayıcıda saklanır.

**Yönetim paneli**
- Şifreli giriş (şifre özetlenerek saklanır; 12 saatlik oturum; deneme sınırı).
- Özet: tahsil edilen ciro, ödeme bekleyenler, hazırlanacaklar, stok uyarıları, ülkelere göre ciro, **canlıya geçiş listesi**.
- Ürünler: ekleme, düzenleme, silme; çoklu fotoğraf yükleme ve sıralama; beden bazlı stok; üç dilde ad, malzeme, açıklama; eksik çeviri uyarısı.
- Siparişler: müşteri ve adres, durum, kargo takip no, notlar. "Kargoda" seçilince müşteriye kendi dilinde e-posta gider. İptal edilen siparişin ürünleri stoğa geri eklenir.
- Cayma talepleri ve durumları.
- Vitrin düzeni: askıdaki sıra ve salon değişikliği.
- E-posta kutusu: yerelde gönderilmeyen tüm e-postalar burada görünür.
- İndirim ve kampanyalar: tarihli kampanyalar (tüm ürünler / salon / tür / seçili ürünler), kuponlar (yüzde, tutar, ücretsiz kargo; alt sınır, kullanım sınırı, kişi başı bir kez, ilk sipariş, kişiye özel e-posta) ve ödemeden sonra otomatik teşekkür kuponu.
- Stok bildirimleri: hangi parça ve bedeni kaç kişinin beklediği; stok girilince otomatik e-posta. Bir beden tükenince yöneticiye e-posta.
- Müşteriler: sipariş ve harcama özeti, tek tıkla kişiye özel kupon.
- Siparişler: arama, durum filtresi, Excel'e (CSV) aktarma, sevk fişi yazdırma; ara toplam, indirim, kargo ve gümrük türü.
- Kargo ve gümrük: bölge ücretleri, ücretsiz kargo eşikleri, teslim süreleri, gönderim yapılmayan ülkeler.
- Beden tablosu: tablo ve öneri hesabı buradan düzenlenir.
- Ayarlar: mağaza ve iletişim bilgileri, şirket bilgileri (yasal sayfalara otomatik yansır), TL / USD / RON kurları, e-posta servisi durumu.

## 5. Bilerek demo bırakılanlar

| Konu | Şu an | Canlıda |
|---|---|---|
| Ödeme | Demo butonu siparişi "ödendi" yapar | iyzico veya PayTR, 3D Secure, yurt dışı kart ve EUR tahsilat |
| E-posta | Panelde "E-posta kutusu"na yazılır | `MAIL_PROVIDER` / `MAIL_API_KEY` / `MAIL_FROM` ile Resend, Postmark veya Brevo (kod hazır) |
| Fontlar | Google Fonts'tan yüklenir | Sunucudan verilecek (AB'de Google Fonts kullanımı gizlilik açısından riskli bulunuyor) |
| Şirket bilgileri | "Şirket bilgileri eklenecek" yazar | Ayarlar'a unvan, vergi no ve MERSİS girilecek |
| Yasal metinler | Taslak | Avukat kontrolü |
| Ürün görselleri | Çizim; panelden fotoğraf yüklenebilir | Gerçek ürün fotoğrafları |
| Kur | 1 EUR = 5,08 RON (örnek) | Güncel kur ya da sabit RON fiyat |

## 6. Klasör yapısı

```
server.js          sunucu: sayfalar, API, giriş, yükleme, güvenlik başlıkları
lib/db.js          veritabanı şeması (Node'un yerleşik SQLite'ı)
lib/seed.js        örnek ürünler, siparişler, varsayılan ayarlar
lib/mailtext.js    müşteri e-postaları (TR / EN / HR / RO)
lib/mailer.js      e-posta şablonu ve gönderim (Resend / Postmark / Brevo)
lib/commerce.js    kampanya, kupon, kargo ve toplam hesabı (sunucu her siparişte yeniden hesaplar)
lib/geo.js         ülke listesi, AB ve Avrupa bölgeleri, varsayılan kargo ücretleri
public/            mağaza ve panelin arayüz dosyaları
  i18n.js          tüm mağaza metinleri ve yasal taslaklar
  sound.js         sesler (Web Audio ile üretilir, dosya yok)
data/              veritabanı (ilk çalıştırmada oluşur)
uploads/           yüklenen fotoğraflar
```

## 7. Yedekleme

Tüm veriler `data/` ve `uploads/` klasörlerindedir. Bu iki klasörü kopyalamanız yedek almak için yeterli.


## Özel gün temaları (v31)
Admin → Pazarlama → **Özel günler**: Yılbaşı, Sevgililer Günü, Anneler Günü, Efsane Cuma. Düğmeyle hemen açın ya da başlangıç/bitiş tarihi verin. Temaya bir kampanya bağlarsanız tema açıkken o indirim de geçerli olur. "Önizle" ile mağazayı tema açıkmış gibi görebilirsiniz (kimse etkilenmez). Ödeme sayfasındaki ücretsiz hediye paketi seçeneği aynı sayfadan açılıp kapatılır.
