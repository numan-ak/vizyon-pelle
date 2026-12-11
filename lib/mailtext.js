// Müşteriye giden e-postaların metinleri (EN / HR / RO). Yerelde gönderilmez, admin'deki "E-posta kutusu"na yazılır.
const T = {
  orderSubject: { tr: 'Vizyon Pelle siparişiniz: {no}', en: 'Your order {no} at Vizyon Pelle', hr: 'Vaša narudžba {no} u Vizyon Pelle', ro: 'Comanda dumneavoastră {no} la Vizyon Pelle' },
  orderBody: {
    tr: 'Sayın {name},<br><br><b>{no}</b> numaralı siparişiniz için teşekkür ederiz. Ödemeniz onaylanır onaylanmaz parçalarınızı hazırlamaya başlıyoruz.<br><br>{items}<br>Toplam: <b>{total}</b><br><br>Siparişinizi buradan takip edebilirsiniz: {link}<br><br>Teslimden itibaren 14 gün içinde, her sayfanın altındaki "Sözleşmeden buradan cayın" bağlantısıyla gerekçe göstermeden cayabilirsiniz.',
    en: 'Dear {name},<br><br>thank you for your order <b>{no}</b>. We will prepare your pieces as soon as payment is confirmed.<br><br>{items}<br>Total: <b>{total}</b><br><br>You can follow your order here: {link}<br><br>You may withdraw from this purchase within 14 days of delivery without giving a reason, using the "Withdraw from contract" link at the bottom of every page.',
    hr: 'Poštovana/i {name},<br><br>hvala vam na narudžbi <b>{no}</b>. Vaše komade pripremamo čim plaćanje bude potvrđeno.<br><br>{items}<br>Ukupno: <b>{total}</b><br><br>Narudžbu možete pratiti ovdje: {link}<br><br>Od kupnje možete odustati u roku od 14 dana od isporuke bez navođenja razloga, putem poveznice „Odustanak od ugovora” na dnu svake stranice.',
    ro: 'Stimată/Stimate {name},<br><br>vă mulțumim pentru comanda <b>{no}</b>. Pregătim piesele imediat ce plata este confirmată.<br><br>{items}<br>Total: <b>{total}</b><br><br>Puteți urmări comanda aici: {link}<br><br>Vă puteți retrage din această achiziție în termen de 14 zile de la livrare, fără a indica motivul, folosind linkul „Retragere din contract” din partea de jos a fiecărei pagini.',
  },
  paidSubject: { tr: '{no} numaralı siparişinizin ödemesi alındı', en: 'Payment received for order {no}', hr: 'Plaćanje za narudžbu {no} je primljeno', ro: 'Plata pentru comanda {no} a fost primită' },
  paidBody: {
    tr: 'Sayın {name},<br><br><b>{no}</b> numaralı siparişinizin ödemesini aldık. Parçalarınız atölyemizde son kontrolden geçiyor ve {days} iş günü içinde sigortalı olarak kargoya verilecek.',
    en: 'Dear {name},<br><br>we have received your payment for order <b>{no}</b>. Your pieces now get their final check in our atelier and will ship insured within {days} business days.',
    hr: 'Poštovana/i {name},<br><br>primili smo vaše plaćanje za narudžbu <b>{no}</b>. Komadi sada prolaze završnu provjeru u atelijeru i šalju se osiguranom dostavom u roku od {days} radnih dana.',
    ro: 'Stimată/Stimate {name},<br><br>am primit plata pentru comanda <b>{no}</b>. Piesele trec acum prin controlul final în atelier și vor fi expediate asigurat în {days} zile lucrătoare.',
  },
  shippedSubject: { tr: '{no} numaralı siparişiniz yolda', en: 'Order {no} is on its way', hr: 'Narudžba {no} je na putu', ro: 'Comanda {no} este pe drum' },
  shippedBody: {
    tr: 'Sayın {name},<br><br><b>{no}</b> numaralı siparişiniz sigortalı olarak kargoya verildi.<br>Takip: <b>{tracking}</b>',
    en: 'Dear {name},<br><br>your order <b>{no}</b> has been shipped insured.<br>Tracking: <b>{tracking}</b>',
    hr: 'Poštovana/i {name},<br><br>vaša narudžba <b>{no}</b> poslana je osiguranom dostavom.<br>Praćenje pošiljke: <b>{tracking}</b>',
    ro: 'Stimată/Stimate {name},<br><br>comanda <b>{no}</b> a fost expediată asigurat.<br>Urmărire: <b>{tracking}</b>',
  },
  wdSubject: { tr: 'Cayma bildiriminizin onayı, sipariş {no}', en: 'Confirmation of your withdrawal, order {no}', hr: 'Potvrda vašeg odustanka, narudžba {no}', ro: 'Confirmarea retragerii, comanda {no}' },
  wdBody: {
    tr: 'Sayın {name},<br><br><b>{no}</b> numaralı siparişe ilişkin cayma bildiriminizi <b>{when}</b> (UTC) tarihinde aldığımızı onaylarız.<br><br>Bildiriminiz:<br>{content}<br><br>Lütfen ürünleri 10 gün içinde geri gönderin. Ödemenizi, cayma bildiriminiz bize ulaştıktan sonra 14 gün içinde aynı ödeme yöntemiyle iade edeceğiz.',
    en: 'Dear {name},<br><br>we confirm that we received your withdrawal from the contract for order <b>{no}</b> on <b>{when}</b> (UTC).<br><br>Your statement:<br>{content}<br><br>Please send the items back within 14 days. We will refund your payment within 14 days of receiving your withdrawal, using the same payment method.',
    hr: 'Poštovana/i {name},<br><br>potvrđujemo da smo <b>{when}</b> (UTC) zaprimili vaš odustanak od ugovora za narudžbu <b>{no}</b>.<br><br>Vaša izjava:<br>{content}<br><br>Molimo vratite artikle u roku od 14 dana. Uplatu ćemo vam vratiti u roku od 14 dana od primitka odustanka, istim načinom plaćanja.',
    ro: 'Stimată/Stimate {name},<br><br>confirmăm că am primit pe <b>{when}</b> (UTC) retragerea dumneavoastră din contractul pentru comanda <b>{no}</b>.<br><br>Declarația dumneavoastră:<br>{content}<br><br>Vă rugăm să returnați produsele în termen de 14 zile. Vă vom rambursa plata în termen de 14 zile de la primirea retragerii, prin aceeași metodă de plată.',
  },
  rewardSubject: { tr: 'Size özel teşekkür kuponunuz: %{pct} indirim', en: 'A thank-you from our atelier: {pct}% off', hr: 'Zahvala iz našeg atelijera: {pct}% popusta', ro: 'Un mulțumesc din atelierul nostru: {pct}% reducere' },
  rewardBody: {
    tr: 'Sayın {name},<br><br>{no} numaralı siparişiniz için teşekkür ederiz. Bir sonraki parçanız için size özel bir kupon hazırladık:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>%{pct} indirim, {until} tarihine kadar ve yalnızca bu e-posta adresiyle bir kez kullanılabilir.{min}',
    en: 'Dear {name},<br><br>thank you for your order {no}. For your next piece we have prepared a personal coupon:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>{pct}% off, valid until {until}, once, with this email address only.{min}',
    hr: 'Poštovana/i {name},<br><br>hvala vam na narudžbi {no}. Za vaš sljedeći komad pripremili smo osobni kupon:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>{pct}% popusta, vrijedi do {until}, jednom i samo s ovom adresom e-pošte.{min}',
    ro: 'Stimată/Stimate {name},<br><br>vă mulțumim pentru comanda {no}. Pentru următoarea piesă v-am pregătit un cupon personal:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>{pct}% reducere, valabil până la {until}, o singură dată și doar cu această adresă de e-mail.{min}',
  },
  rewardMin: { tr: ' En az {min} tutarındaki siparişlerde geçerlidir.', en: ' Valid on orders of at least {min}.', hr: ' Vrijedi za narudžbe od najmanje {min}.', ro: ' Valabil pentru comenzi de minimum {min}.' },
  couponSubject: { tr: 'Vizyon Pelle: size özel kupon', en: 'Vizyon Pelle: a coupon for you', hr: 'Vizyon Pelle: kupon za vas', ro: 'Vizyon Pelle: un cupon pentru dumneavoastră' },
  couponBody: {
    tr: 'Sayın {name},<br><br>size özel bir kupon tanımladık:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>{what}{until}<br><br>Kodu ödeme sayfasındaki "İndirim kodu" alanına yazmanız yeterli.',
    en: 'Dear {name},<br><br>we have created a personal coupon for you:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>{what}{until}<br><br>Simply enter it in the "Discount code" field at checkout.',
    hr: 'Poštovana/i {name},<br><br>pripremili smo osobni kupon za vas:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>{what}{until}<br><br>Upišite ga u polje „Kod za popust” pri plaćanju.',
    ro: 'Stimată/Stimate {name},<br><br>am creat un cupon personal pentru dumneavoastră:<br><br><span style="display:inline-block;border:1px solid #8a6a3c;padding:12px 22px;font-size:20px;letter-spacing:.18em">{code}</span><br><br>{what}{until}<br><br>Introduceți-l în câmpul „Cod de reducere” la finalizarea comenzii.',
  },
  restockSubject: { tr: '{name} yeniden stokta', en: '{name} is back in stock', hr: '{name} ponovno je dostupan', ro: '{name} este din nou în stoc' },
  restockBody: {
    tr: 'Merhaba,<br><br>haber vermemizi istediğiniz <b>{name}</b> ({size}) yeniden stokta. Parçalarımız tek tek üretildiği için adet sınırlıdır.<br><br><a href="{link}" style="display:inline-block;background:#1a120d;color:#fbf8f3;padding:13px 26px;text-decoration:none;letter-spacing:.14em;font-size:12px">PARÇAYI GÖRÜN</a><br><br><small>Bu e-postayı, ürün sayfasında "Gelince haber ver" talebiniz üzerine bir kez gönderdik. Adresiniz başka bir amaçla kullanılmaz ve bildirimden sonra silinir.</small>',
    en: 'Hello,<br><br><b>{name}</b> ({size}), which you asked us about, is back in stock. Each piece is made individually, so numbers are limited.<br><br><a href="{link}" style="display:inline-block;background:#1a120d;color:#fbf8f3;padding:13px 26px;text-decoration:none;letter-spacing:.14em;font-size:12px">VIEW THE PIECE</a><br><br><small>We sent this one email because you asked to be notified on the product page. Your address is not used for anything else and is deleted after this notice.</small>',
    hr: 'Pozdrav,<br><br><b>{name}</b> ({size}), za koji ste nas pitali, ponovno je dostupan. Svaki komad izrađuje se pojedinačno, pa je broj ograničen.<br><br><a href="{link}" style="display:inline-block;background:#1a120d;color:#fbf8f3;padding:13px 26px;text-decoration:none;letter-spacing:.14em;font-size:12px">POGLEDAJTE KOMAD</a><br><br><small>Ovu jednu poruku poslali smo jer ste na stranici proizvoda zatražili obavijest. Vaša adresa ne koristi se ni za što drugo i briše se nakon ove obavijesti.</small>',
    ro: 'Bună ziua,<br><br><b>{name}</b> ({size}), despre care ne-ați întrebat, este din nou în stoc. Fiecare piesă este lucrată individual, deci numărul este limitat.<br><br><a href="{link}" style="display:inline-block;background:#1a120d;color:#fbf8f3;padding:13px 26px;text-decoration:none;letter-spacing:.14em;font-size:12px">VEDEȚI PIESA</a><br><br><small>V-am trimis acest singur e-mail pentru că ați cerut o notificare pe pagina produsului. Adresa nu este folosită în alt scop și este ștearsă după această notificare.</small>',
  },
  welcomeSubject: { tr: 'Vizyon Pelle hesabınız açıldı', en: 'Your Vizyon Pelle account is ready', hr: 'Vaš Vizyon Pelle račun je otvoren', ro: 'Contul dumneavoastră Vizyon Pelle a fost creat' },
  welcomeBody: {
    tr: 'Merhaba {name},<br><br>Vizyon Pelle hesabınız açıldı. Beğendiğiniz parçaları kalp simgesiyle favorilerinize ekleyebilir, her cihazdan görebilirsiniz.<br><br><a href="{link}">Favorilerim</a><br><br>Sorularınız için WhatsApp\'tan bize yazabilirsiniz.',
    en: 'Hello {name},<br><br>Your Vizyon Pelle account is ready. Save the pieces you love with the heart icon and see them on any device.<br><br><a href="{link}">My favourites</a><br><br>For any question, message us on WhatsApp.',
    hr: 'Pozdrav {name},<br><br>Vaš Vizyon Pelle račun je otvoren. Spremite komade koji vam se sviđaju ikonom srca i pogledajte ih na bilo kojem uređaju.<br><br><a href="{link}">Moji favoriti</a><br><br>Za pitanja pišite nam na WhatsApp.',
    ro: 'Bună ziua {name},<br><br>Contul dumneavoastră Vizyon Pelle a fost creat. Salvați piesele preferate cu pictograma inimă și vedeți-le de pe orice dispozitiv.<br><br><a href="{link}">Favoritele mele</a><br><br>Pentru întrebări, scrieți-ne pe WhatsApp.',
  },
  resetSubject: { tr: 'Vizyon Pelle şifre yenileme', en: 'Reset your Vizyon Pelle password', hr: 'Promjena lozinke za Vizyon Pelle', ro: 'Resetarea parolei Vizyon Pelle' },
  resetBody: {
    tr: 'Merhaba {name},<br><br>Şifrenizi yenilemek için aşağıdaki bağlantıyı açın. Bağlantı 1 saat geçerlidir:<br>{link}<br><br>Bu isteği siz yapmadıysanız bu e-postayı dikkate almayın; şifreniz değişmez.',
    en: 'Hello {name},<br><br>Open the link below to set a new password. It is valid for 1 hour:<br>{link}<br><br>If you did not ask for this, ignore this email; your password stays the same.',
    hr: 'Pozdrav {name},<br><br>Otvorite poveznicu u nastavku za novu lozinku. Vrijedi 1 sat:<br>{link}<br><br>Ako to niste zatražili, zanemarite ovu poruku; lozinka ostaje ista.',
    ro: 'Bună ziua {name},<br><br>Deschideți linkul de mai jos pentru a seta o parolă nouă. Este valabil 1 oră:<br>{link}<br><br>Dacă nu ați cerut acest lucru, ignorați acest e-mail; parola rămâne aceeași.',
  },
  footer: { tr: 'Vizyon Pelle · Kürk ve deri atölyesi · İstanbul', en: 'Vizyon Pelle · Fur and leather atelier · Istanbul', hr: 'Vizyon Pelle · Atelijer krzna i kože · Istanbul', ro: 'Vizyon Pelle · Atelier de blănuri și piele · Istanbul' },
};

export function mt(key, lang, vars = {}) {
  const s = (T[key] && (T[key][lang] || T[key].en)) || key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
