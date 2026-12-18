import { DEFAULT_ZONES, DEFAULT_BLOCKED } from './geo.js';
// Örnek veri: ilk çalıştırmada veritabanına yazılır. Fiyatlar EUR, örnektir.
const one = (n) => [{ size: 'ONE', stock: n }];
const sz = (s, m, l, xl = 0) => [{ size: 'S', stock: s }, { size: 'M', stock: m }, { size: 'L', stock: l }, ...(xl ? [{ size: 'XL', stock: xl }] : [])];
const T = (en, hr, ro) => ({ en: { name: en[0], mat: en[1], desc: en[2] }, hr: { name: hr[0], mat: hr[1], desc: hr[2] }, ro: { name: ro[0], mat: ro[1], desc: ro[2] } });

export const SEED_PRODUCTS = [
  { id: 'p1', slug: 'siena-mink-coat', salon: 'mink', type: 'coat', texture: 'fur', color: '#6b4a36', price: 4900, sizes: sz(1, 1, 0), tr: ['Siena Vizon Manto', 'Diz altı boy, şal yaka ve gizli kanca kapama. İpek astar.'],
    i18n: T(['Siena Mink Coat', 'Mink, full pelt', 'Below-knee length with shawl collar and hidden hook closure. Silk lining.'], ['Bunda od nerca Siena', 'Nerc, cijela krzna', 'Duljina ispod koljena, šal-ovratnik i skrivene kopče. Svilena podstava.'], ['Palton din nurcă Siena', 'Nurcă, blană integrală', 'Lungime sub genunchi, guler șal și închidere ascunsă cu copci. Căptușeală din mătase.']) },
  { id: 'p2', slug: 'noir-mink-jacket', salon: 'mink', type: 'jacket', texture: 'fur', color: '#231a16', price: 3350, sizes: sz(1, 1, 1), tr: ['Noir Vizon Ceket', 'Kalça boyu, dik yaka. Akşam ve gündüz için tek parça.'],
    i18n: T(['Noir Mink Jacket', 'Black mink', 'Hip length with stand collar. One piece for day and evening.'], ['Jakna od nerca Noir', 'Crni nerc', 'Duljina do bokova, stojeći ovratnik. Jedan komad za dan i večer.'], ['Jachetă din nurcă Noir', 'Nurcă neagră', 'Lungime până la șold, guler drept. O piesă pentru zi și seară.']) },
  { id: 'p3', slug: 'perla-mink-vest', salon: 'mink', type: 'vest', texture: 'fur', color: '#cdb79d', price: 1850, isNew: true, sizes: sz(0, 1, 0), tr: ['Perla Vizon Yelek', 'Kolsuz, hafif ve sıcak. Kaşe paltonun üstüne de giyilir.'],
    i18n: T(['Perla Mink Vest', 'Pearl mink', 'Sleeveless, light and warm. Can be worn over a cashmere coat.'], ['Prsluk od nerca Perla', 'Biserni nerc', 'Bez rukava, lagan i topao. Nosi se i preko kaputa od kašmira.'], ['Vestă din nurcă Perla', 'Nurcă perlată', 'Fără mâneci, ușoară și călduroasă. Se poartă și peste un palton din cașmir.']) },
  { id: 'p4', slug: 'mocha-mink-stole', salon: 'mink', type: 'stole', texture: 'fur', color: '#8a6448', price: 1090, sizes: one(5), tr: ['Mocha Vizon Etol', 'Omuza dökülen geniş etol, saten kurdele bağlama.'],
    i18n: T(['Mocha Mink Stole', 'Mink', 'Wide stole draped over the shoulders, satin ribbon tie.'], ['Etola od nerca Mocha', 'Nerc', 'Široka etola preko ramena, vezanje satenskom vrpcom.'], ['Etolă din nurcă Mocha', 'Nurcă', 'Etolă amplă pe umeri, cu legătură din panglică de satin.']) },
  { id: 'p5', slug: 'milano-lamb-leather-jacket', salon: 'leather', type: 'jacket', texture: 'leather', color: '#3c2b22', price: 770, sizes: sz(2, 2, 1, 1), tr: ['Milano Kuzu Deri Ceket', 'Yumuşak nappa, ince kemer ve metal düğmeler.'],
    i18n: T(['Milano Lamb Leather Jacket', 'Lamb nappa leather', 'Soft nappa, slim belt and metal buttons.'], ['Jakna od janjeće kože Milano', 'Janjeća nappa koža', 'Mekana nappa, tanak remen i metalni gumbi.'], ['Jachetă din piele de miel Milano', 'Piele nappa de miel', 'Nappa moale, curea subțire și nasturi metalici.']) },
  { id: 'p6', slug: 'torino-leather-coat', salon: 'leather', type: 'coat', texture: 'leather', color: '#5c3624', price: 1280, sizes: sz(1, 2, 1), tr: ['Torino Deri Manto', 'Uzun kesim deri manto, çıkarılabilir tilki yaka.'],
    i18n: T(['Torino Leather Coat', 'Lamb leather, fox collar', 'Long leather coat with a removable fox collar.'], ['Kožni kaput Torino', 'Janjeća koža, ovratnik od lisice', 'Dugi kožni kaput s odvojivim ovratnikom od lisice.'], ['Palton din piele Torino', 'Piele de miel, guler din vulpe', 'Palton lung din piele, cu guler detașabil din vulpe.']) },
  { id: 'p7', slug: 'ardesia-leather-vest', salon: 'leather', type: 'vest', texture: 'leather', color: '#2c2c30', price: 490, sizes: sz(2, 3, 2), tr: ['Ardesia Deri Yelek', 'Arduvaz gri, katmanlı kombinler için.'],
    i18n: T(['Ardesia Leather Vest', 'Suede and leather', 'Slate grey, made for layering.'], ['Kožni prsluk Ardesia', 'Brušena i glatka koža', 'Škriljasto siva, za slojevito odijevanje.'], ['Vestă din piele Ardesia', 'Velur și piele', 'Gri ardezie, pentru ținute stratificate.']) },
  { id: 'p8', slug: 'mink-hat', salon: 'accessories', type: 'hat', texture: 'fur', color: '#5e4231', price: 370, sizes: one(8), tr: ['Vizon Kalpak', 'El dikişi kalpak, saten astar.'],
    i18n: T(['Mink Hat', 'Mink', 'Hand-stitched hat with satin lining.'], ['Kapa od nerca', 'Nerc', 'Ručno šivana kapa sa satenskom podstavom.'], ['Căciulă din nurcă', 'Nurcă', 'Căciulă cusută manual, cu căptușeală din satin.']) },
  { id: 'p9', slug: 'fox-trimmed-bag', salon: 'accessories', type: 'bag', texture: 'leather', color: '#7a5a44', price: 540, sizes: one(3), tr: ['Tilki Detaylı Çanta', 'Orta boy el çantası, sökülebilir tilki ponpon.'],
    i18n: T(['Fox-Trimmed Bag', 'Leather, fox trim', 'Medium handbag with a removable fox pompom.'], ['Torba s lisičjim krznom', 'Koža, lisičje krzno', 'Srednja ručna torba s odvojivim pomponom od lisice.'], ['Geantă cu blană de vulpe', 'Piele, blană de vulpe', 'Geantă de mână medie, cu pompon detașabil din vulpe.']) },
  { id: 'p10', slug: 'silver-fox-stole', salon: 'accessories', type: 'stole', texture: 'fur', color: '#bab5ae', price: 920, sizes: one(2), tr: ['Gümüş Tilki Etol', 'Uzun tüylü, gösterişli bir akşam etolü.'],
    i18n: T(['Silver Fox Stole', 'Silver fox', 'A striking long-haired evening stole.'], ['Etola od srebrne lisice', 'Srebrna lisica', 'Upečatljiva večernja etola duge dlake.'], ['Etolă din vulpe argintie', 'Vulpe argintie', 'Etolă de seară spectaculoasă, cu fir lung.']) },
  { id: 'p11', slug: 'aurora-white-mink-coat', salon: 'new', type: 'coat', texture: 'fur', color: '#ebe3d8', price: 5790, isNew: true, sizes: sz(0, 1, 0), tr: ['Aurora Beyaz Vizon Manto', 'Sezonun imza parçası. Kemerli, geniş kol.'],
    i18n: T(['Aurora White Mink Coat', 'White mink', 'The signature piece of the season. Belted, with wide sleeves.'], ['Bunda od bijelog nerca Aurora', 'Bijeli nerc', 'Ključni komad sezone. S remenom i širokim rukavima.'], ['Palton din nurcă albă Aurora', 'Nurcă albă', 'Piesa emblematică a sezonului. Cu cordon și mâneci largi.']) },
  { id: 'p12', slug: 'burgundy-fur-collar-jacket', salon: 'new', type: 'jacket', texture: 'leather', color: '#5c1f26', price: 1440, isNew: true, sizes: sz(1, 1, 0), tr: ['Bordo Kürk Yakalı Ceket', 'Bordo nappa, vizon yaka ve manşet.'],
    i18n: T(['Burgundy Fur-Collar Jacket', 'Lamb leather, mink collar', 'Burgundy nappa with mink collar and cuffs.'], ['Bordo jakna s krznenim ovratnikom', 'Janjeća koža, ovratnik od nerca', 'Bordo nappa s ovratnikom i manšetama od nerca.'], ['Jachetă bordo cu guler de blană', 'Piele de miel, guler din nurcă', 'Nappa bordo, cu guler și manșete din nurcă.']) },
  { id: 'p13', slug: 'caramel-fox-vest', salon: 'new', type: 'vest', texture: 'fur', color: '#b37c4b', price: 1160, isNew: true, sizes: sz(1, 1, 1), tr: ['Karamel Tilki Yelek', 'Karamel tonlarında hacimli yelek.'],
    i18n: T(['Caramel Fox Vest', 'Fox', 'Voluminous vest in caramel tones.'], ['Prsluk od lisice Caramel', 'Lisica', 'Voluminozan prsluk u tonovima karamela.'], ['Vestă din vulpe Caramel', 'Vulpe', 'Vestă voluminoasă în nuanțe de caramel.']) },
];

const C = (name, email, country, city) => ({ name, email, phone: '+00 000 000 000', country, city, address: 'Örnek adres 1', zip: '10000' });
// Türkçe malzeme adları (ürün adı ve açıklaması tr_name / tr_desc alanında).
export const TR_MAT = { p1: 'Vizon, tam post', p2: 'Siyah vizon', p3: 'İnci rengi vizon', p4: 'Vizon', p5: 'Kuzu nappa deri', p6: 'Kuzu deri, tilki yaka', p7: 'Süet ve deri', p8: 'Vizon', p9: 'Deri, tilki aksesuar', p10: 'Gümüş tilki', p11: 'Beyaz vizon', p12: 'Kuzu deri, vizon yaka', p13: 'Tilki' };

export const SEED_ORDERS = [
  { no: 'VP-1046', date: '2026-11-25T10:12:00Z', lang: 'hr', currency: 'EUR', rate: 1, status: 'Ödeme bekliyor', customer: C('Ivana K.', 'ivana@example.com', 'HR', 'Zagreb'), items: [{ id: 'p2', name: 'Noir Vizon Ceket', size: 'M', qty: 1, price_eur: 3350 }] },
  { no: 'VP-1045', date: '2026-11-24T15:40:00Z', lang: 'ro', currency: 'RON', rate: 5.08, status: 'Hazırlanıyor', customer: C('Andreea P.', 'andreea@example.com', 'RO', 'București'), items: [{ id: 'p1', name: 'Siena Vizon Manto', size: 'S', qty: 1, price_eur: 4900 }] },
  { no: 'VP-1044', date: '2026-11-23T09:05:00Z', lang: 'hr', currency: 'EUR', rate: 1, status: 'Kargoda', tracking: 'DHL 1234567890', customer: C('Petra M.', 'petra@example.com', 'HR', 'Split'), items: [{ id: 'p10', name: 'Gümüş Tilki Etol', size: 'ONE', qty: 1, price_eur: 920 }, { id: 'p8', name: 'Vizon Kalpak', size: 'ONE', qty: 1, price_eur: 370 }] },
  { no: 'VP-1043', date: '2026-11-21T18:22:00Z', lang: 'ro', currency: 'RON', rate: 5.08, status: 'Teslim edildi', customer: C('Ioana D.', 'ioana@example.com', 'RO', 'Cluj-Napoca'), items: [{ id: 'p6', name: 'Torino Deri Manto', size: 'M', qty: 1, price_eur: 1280 }] },
  { no: 'VP-1042', date: '2026-11-19T12:00:00Z', lang: 'en', currency: 'EUR', rate: 1, status: 'Teslim edildi', customer: C('Sarah L.', 'sarah@example.com', 'AT', 'Wien'), items: [{ id: 'p5', name: 'Milano Kuzu Deri Ceket', size: 'L', qty: 1, price_eur: 770 }] },
  { no: 'VP-1041', date: '2026-11-17T08:30:00Z', lang: 'ro', currency: 'EUR', rate: 1, status: 'İptal', customer: C('Ana R.', 'ana@example.com', 'RO', 'Timișoara'), items: [{ id: 'p7', name: 'Ardesia Deri Yelek', size: 'M', qty: 1, price_eur: 490 }] },
];

export const DEFAULT_SETTINGS = {
  store: { name: 'Vizyon Pelle', email: 'info@vizyonpelle.example', phone: '+90 545 885 34 72', whatsapp: '+905458853472', instagram: 'vizyonpellefur', tiktok: 'vizyonpellefur', address: 'Ordu Caddesi, Marmara Çarşısı No: 11/45, Beyazıt, İstanbul, Türkiye' },
  company: { legalName: '', taxOffice: '', taxNo: '', mersis: '', kep: '' },
  rates: { RON: 5.08, TRY: 55.5, USD: 1.08 },
  // Dünya geneli kargo: bölgeye göre sabit ücret + ücretsiz kargo eşiği (EUR). TR ve AB'de vergiler dahil, diğer ülkelerde kapıda.
  shipping: { days: '3–6', insured: true, zones: DEFAULT_ZONES, blocked: DEFAULT_BLOCKED },
  // Siparişten sonra otomatik teşekkür kuponu (ödeme alınınca e-postayla gider)
  rewards: { enabled: true, pct: 10, days: 90, min_eur: 0 },
  // Beden tablosu (cm / kg). Admin > Beden tablosu'ndan değişir; beden önerisi bu tabloyla hesaplanır.
  sizechart: { rows: [
    { size: 'XS', eu: '34', tr: '36', bust: [80, 84], waist: [62, 66], hips: [86, 90], height: [155, 165], weight: [45, 52] },
    { size: 'S', eu: '36', tr: '38', bust: [84, 88], waist: [66, 70], hips: [90, 94], height: [157, 167], weight: [52, 58] },
    { size: 'M', eu: '38', tr: '40', bust: [88, 93], waist: [70, 75], hips: [94, 99], height: [159, 170], weight: [58, 65] },
    { size: 'L', eu: '40', tr: '42', bust: [93, 99], waist: [75, 81], hips: [99, 105], height: [161, 172], weight: [65, 73] },
    { size: 'XL', eu: '42', tr: '44', bust: [99, 105], waist: [81, 87], hips: [105, 111], height: [162, 174], weight: [73, 82] },
    { size: '2XL', eu: '44', tr: '46', bust: [105, 112], waist: [87, 95], hips: [111, 118], height: [163, 176], weight: [82, 92] },
  ] },
  payment: { provider: 'demo' },
  // Ana sayfa kampanya alanı. Boş bırakılan metinlerde mağazanın varsayılan metni görünür.
  hero: { image: '', title: { en: '', hr: '', ro: '' }, text: { en: '', hr: '', ro: '' } },
};
