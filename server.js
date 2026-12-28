// Vizyon Pelle — yerel sunucu. Harici paket yok: yalnızca Node.js 22.13+ gerekir.
// Çalıştırma: node server.js  →  http://localhost:3000
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { openDb, parseRow, parseOrder, parseCoupon, parseCampaign, getSettings, cryptoToken } from './lib/db.js';
import { mt } from './lib/mailtext.js';
import { instagram } from './lib/instagram.js';
import { ALL as COUNTRIES, EU, EUROPE, VAT, ZONES, DEFAULT_ZONES, zoneOf } from './lib/geo.js';
import { CURS, rateOf, conv, saleFor, isLive, quote, couponCode, zonesOf } from './lib/commerce.js';
import { layout, deliver, mailLive, mailInfo } from './lib/mailer.js';
import { cutout, cutoutInfo } from './lib/cutout.js';
import { translate, translateInfo } from './lib/translate.js';
import { fetchRates } from './lib/rates.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DATA = path.resolve(ROOT, process.env.DATA_DIR || 'data');
const UPLOADS = path.resolve(ROOT, process.env.UPLOAD_DIR || 'uploads');
const PUB = path.join(ROOT, 'public');
// Canlıda alan adını verin (ör. SITE_URL=https://vizyonpelle.com): canonical, hreflang ve sitemap bunu kullanır.
const SITE_URL = (() => { const v = (process.env.SITE_URL || '').trim().replace(/\/+$/, ''); return v && !/^https?:\/\//.test(v) ? `https://${v}` : v; })(); // "vizyonpelle.com" yazılsa da https:// eklenir
const SITE_HOST = (() => { try { return SITE_URL ? new URL(SITE_URL).host : ''; } catch { return ''; } })();
const HTTPS = SITE_URL.startsWith('https://');
// Site bir ara sunucunun (Railway, Render, nginx, Cloudflare) arkasındaysa TRUST_PROXY=1: ziyaretçinin gerçek IP'si başlıktan okunur.
// Aksi halde herkes aynı IP'den geliyormuş gibi görünür; giriş denemesi ve hız sınırları tüm ziyaretçileri birlikte kilitler.
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const ipOf = (req) => {
  if (TRUST_PROXY) { const cf = String(req.headers['cf-connecting-ip'] || '').trim(); if (cf) return cf.slice(0, 64); const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); if (xf) return xf.slice(0, 64); }
  return req.socket.remoteAddress || 'x';
};
// Test yayını: NOINDEX=1 → arama motorlarına kapalı (robots.txt her şeyi engeller, sayfalarda noindex).
const NOINDEX = process.env.NOINDEX === '1';
fs.mkdirSync(UPLOADS, { recursive: true });
// görsel düzenleyicinin kaynakları (özgün fotoğraf, dekupe maskesi, düzenleme ayarları): yalnız admin görür, sitede yayınlanmaz
const SRC = path.join(UPLOADS, 'src'); fs.mkdirSync(SRC, { recursive: true });

const db = openDb(DATA);
const LANGS = ['tr', 'en', 'hr', 'ro'];
// iletişim sayfasının adresi her dilde kendi dilinde (ör. /tr/bize-ulasin); içeride sayfa kimliği 'contact-us' kalır
const CSLUG = { tr: 'bize-ulasin', en: 'contact-us', hr: 'kontakt', ro: 'contact' }, CSLUGS = new Set(Object.values(CSLUG));
const locRest = (l, rest) => (rest === 'contact-us' ? CSLUG[l] || rest : rest);
const STATUSES = ['Ödeme bekliyor', 'Hazırlanıyor', 'Kargoda', 'Teslim edildi', 'İade sürecinde', 'İptal'];
const SALONS = ['mink', 'leather', 'accessories', 'new'];
const TYPES = ['coat', 'jacket', 'vest', 'stole', 'hat', 'bag'];

/* ---------------- helpers ---------------- */
const MIME = { '.woff': 'font/woff', '.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.wav': 'audio/wav', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  ...(HTTPS ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {}),
  'Content-Security-Policy': "default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; frame-src https://www.google.com https://maps.google.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => new Date().toISOString();

function send(res, code, body, headers = {}) {
  res.writeHead(code, { ...SEC, ...headers });
  res.end(body);
}
const json = (res, code, obj, headers = {}) => send(res, code, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
const fail = (res, code, msg) => json(res, code, { error: msg });

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(Object.assign(new Error('too_large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(Object.assign(new Error('bad_json'), { code: 400 })); } });
    req.on('error', reject);
  });
}
function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) { const i = part.indexOf('='); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}
/* Sıkıştırma (brotli/gzip) + ETag: metin dosyaları bir kez sıkıştırılır ve bellekte tutulur. */
const ZCACHE = new Map();
const COMPRESSIBLE = /^(text\/|application\/(json|xml|javascript)|image\/svg)/;
function encodingOf(req) { const ae = String(req?.headers['accept-encoding'] || ''); return /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : ''; }
function compress(buf, enc) {
  return enc === 'br' ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : zlib.gzipSync(buf, { level: 9 });
}
function sendText(req, res, code, body, headers = {}) {
  let buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body)), enc = encodingOf(req);
  const h = { ...SEC, ...headers, Vary: 'Accept-Encoding' };
  if (enc && buf.length > 1024) { buf = compress(buf, enc); h['Content-Encoding'] = enc; }
  h['Content-Length'] = buf.length;
  res.writeHead(code, h); res.end(req.method === 'HEAD' ? undefined : buf);
}
function serveFile(res, file, cache = 'no-cache', req = null) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return notFoundPage(req, res);
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const etag = `W/"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
    const base = { ...SEC, 'Content-Type': type, 'Cache-Control': cache, ETag: etag };
    if (req && req.headers['if-none-match'] === etag) { res.writeHead(304, base); return res.end(); }
    const enc = COMPRESSIBLE.test(type) ? encodingOf(req) : '';
    if (enc && st.size > 1024) {
      const key = `${file}|${etag}|${enc}`;
      let buf = ZCACHE.get(key);
      if (!buf) { buf = compress(fs.readFileSync(file), enc); ZCACHE.set(key, buf); }
      res.writeHead(200, { ...base, 'Content-Encoding': enc, Vary: 'Accept-Encoding', 'Content-Length': buf.length });
      return res.end(req.method === 'HEAD' ? undefined : buf);
    }
    res.writeHead(200, { ...base, 'Content-Length': st.size });
    if (req?.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
// Varlık sürümleri: dosya değişince adres değişir, tarayıcı 1 yıl önbelleğe alabilir.
const assetVer = (name) => { try { const st = fs.statSync(path.join(PUB, name)); return (st.size.toString(36) + Math.floor(st.mtimeMs).toString(36)).slice(-10); } catch { return '0'; } };
const versionAssets = (html) => html.replace(/(["'])\/assets\/([a-z0-9.-]+\.(?:js|css|svg))\1/g, (_, q, f) => `${q}/assets/${f}?v=${assetVer(f)}${q}`);
const safeJoin = (base, rel) => { const p = path.resolve(base, '.' + path.sep + rel); return p.startsWith(base + path.sep) ? p : null; };
const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const settings = () => getSettings(db);
// Çalışma saatleri: "08:00-20:00" biçiminde; boş = kapalı. Kayıt yoksa butiğin Google profilindeki saatler kullanılır.
const HOURS_DEFAULT = { wk: '08:00-20:00', we: '10:00-17:00' };
const normHours = (v) => { const m = /^\s*([01]?\d|2[0-3])[:.]([0-5]\d)\s*[-–]\s*([01]?\d|2[0-3])[:.]([0-5]\d)\s*$/.exec(String(v || '')); return m ? `${m[1].padStart(2, '0')}:${m[2]}-${m[3].padStart(2, '0')}:${m[4]}` : ''; };
const hoursOf = (s) => ({ ...HOURS_DEFAULT, ...(s.store?.hours || {}) });
/* Güncel kur: açıksa açılışta ve her 3 saatte bir TCMB/ECB'den çekilir. Fiyatlar EUR; TL, USD ve RON bu kurla hesaplanır (isteğe bağlı güvenlik payı %).
   Önceki kura göre %30'dan büyük sıçrama otomatik uygulanmaz (hatalı veri koruması); panelden "Şimdi güncelle" ile onaylanır. */
const fxOf = () => ({ auto: true, source: 'mix', markup: 0, last: null, error: '', ...(settings().fx || {}) });
async function refreshFx(force = false) {
  const fx = fxOf(); if (!fx.auto && !force) return fx;
  try {
    const r = await fetchRates(fx.source), cur = settings().rates || {}, k = 1 + (Number(fx.markup) || 0) / 100;
    const next = { TRY: +(r.TRY * k).toFixed(4), USD: +(r.USD * k).toFixed(4), RON: +(r.RON * k).toFixed(4) };
    if (!force && fx.last && ['TRY', 'USD', 'RON'].some((c) => cur[c] > 0 && Math.abs(next[c] / cur[c] - 1) > 0.3)) throw new Error("Kur %30'dan fazla değişti; kontrol edip panelden \"Şimdi güncelle\" ile onaylayın.");
    saveSetting('rates', next);
    saveSetting('fx', { ...fx, last: { date: r.date || '', at: now(), src: r.src, raw: { TRY: r.TRY, USD: r.USD, RON: r.RON }, note: r.note || '' }, error: '' });
  } catch (e) { saveSetting('fx', { ...fx, error: String(e.message || e).slice(0, 240), tried: now() }); }
  return fxOf();
}
setTimeout(() => refreshFx(), 4000).unref?.();
setInterval(() => refreshFx(), 3 * 3600_000).unref?.();
const dtIso = (v) => { const d = v ? new Date(v) : null; return d && !isNaN(d) ? d.toISOString() : ''; };
// Yüklenen dosyanın gerçekten görsel olduğunu ilk baytlarından doğrular (uzantıya güvenilmez).
const imageOk = (b, t) => (t === 'png' ? b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) : t === 'jpeg' ? b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP');
const rmUpload = (f) => { fs.rm(path.join(UPLOADS, f), { force: true }, () => {}); fs.rm(path.join(UPLOADS, f.replace(/\.(webp|jpg|png)$/, '-s.$1')), { force: true }, () => {}); const b = f.replace(/\.(webp|jpg|png)$/, ''); for (const x of ['-o.webp', '-o.png', '-o.jpg', '-m.webp', '-m.png', '-e.json']) fs.rm(path.join(SRC, b + x), { force: true }, () => {}); };
const saveSetting = (k, v) => db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(k, JSON.stringify(v));
// Mağaza metinleri (public/i18n.js) sunucuda da okunur: sayfa başlıkları ve e-postalar aynı çeviriyi kullanır.
const I18N = (() => { const ctx = { window: {} }; vm.createContext(ctx); try { vm.runInContext(fs.readFileSync(path.join(PUB, 'i18n.js'), 'utf8'), ctx); } catch (e) { console.error('i18n okunamadı', e.message); } return ctx.window; })();
const ui = (k, lang, v = {}) => String((I18N.VP_UI?.[k] || {})[lang] || (I18N.VP_UI?.[k] || {}).en || '').replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
/* İstek sınırı: aynı IP'den kısa sürede çok fazla sipariş, kupon denemesi veya bildirim talebi gelirse durdurur. */
const HITS = new Map();
function limitedKey(k, max, ms) { const t = Date.now(), recent = (HITS.get(k) || []).filter((x) => t - x < ms); recent.push(t); HITS.set(k, recent); return recent.length > max; }
function limited(req, key, max, ms) {
  const k = `${key}|${ipOf(req)}`, t = Date.now(), h = HITS.get(k) || [];
  const recent = h.filter((x) => t - x < ms); recent.push(t); HITS.set(k, recent);
  if (HITS.size > 5000) for (const [kk, v] of HITS) if (!v.some((x) => t - x < 3_600_000)) HITS.delete(kk);
  return recent.length > max;
}
/* Satış modu: "store" = e-ticaret (sepet ve ödeme açık), "showcase" = sergi (ürünler, fiyat ve bilgi; satın alma WhatsApp'tan sorulur).
   Sergi modunda fiyatlar isteğe bağlı gizlenebilir; sipariş uç noktası kapanır. */
const saleOf = (s = settings()) => ({ mode: s.sale?.mode === 'showcase' ? 'showcase' : 'store', prices: s.sale?.prices !== false });
const campaignsRaw = () => db.prepare('SELECT * FROM campaigns').all().map(parseCampaign);
/* Özel günler (yılbaşı, sevgililer günü, anneler günü, efsane cuma): mağazayı temaya özel süsler.
   Elle açık olan tema önceliklidir; değilse başlangıç–bitiş tarihi içinde olan tema kendiliğinden açılır.
   Temaya bağlanan kampanya, tema açık olduğu sürece (kendi ayarından bağımsız) geçerli sayılır. */
const OCC_IDS = ['xmas', 'valentine', 'mother', 'bf'];
const OCC_BANNER = {
  xmas: { tr: 'Yılbaşına özel: ücretsiz hediye paketi ve el yazısı kart', en: 'For the holidays: complimentary gift wrapping and a handwritten card', hr: 'Za blagdane: besplatno poklon-pakiranje i rukom pisana čestitka', ro: 'De sărbători: ambalaj cadou gratuit și felicitare scrisă de mână' },
  valentine: { tr: 'Sevgililer Günü\'ne özel: ücretsiz hediye paketi', en: 'For Valentine\'s Day: complimentary gift wrapping', hr: 'Za Valentinovo: besplatno poklon-pakiranje', ro: 'De Ziua Îndrăgostiților: ambalaj cadou gratuit' },
  mother: { tr: 'Anneler Günü\'ne özel: ücretsiz hediye paketi ve not kartı', en: 'For Mother\'s Day: complimentary gift wrapping and a note card', hr: 'Za Majčin dan: besplatno poklon-pakiranje i čestitka', ro: 'De Ziua Mamei: ambalaj cadou gratuit și felicitare' },
  bf: { tr: 'Efsane Cuma başladı', en: 'Black Friday is on', hr: 'Black Friday je počeo', ro: 'Black Friday a început' },
};
const OCC_HERO = {
  xmas: [{ tr: 'Yılbaşı Seçkisi', en: 'The Holiday Edit', hr: 'Blagdanski izbor', ro: 'Selecția de sărbători' }, { tr: 'Sevdiklerinize ömürlük bir hediye: atölyemizden yılbaşına özel seçtiğimiz parçalar, ücretsiz hediye paketiyle.', en: 'A gift for a lifetime: pieces from our atelier chosen for the holidays, with complimentary gift wrapping.', hr: 'Poklon za cijeli život: komadi iz našeg atelijera odabrani za blagdane, uz besplatno poklon-pakiranje.', ro: 'Un cadou pentru o viață: piese din atelierul nostru alese pentru sărbători, cu ambalaj cadou gratuit.' }],
  valentine: [{ tr: 'Sevgililer Günü İçin', en: 'For Valentine\'s Day', hr: 'Za Valentinovo', ro: 'De Ziua Îndrăgostiților' }, { tr: 'Kalbinizden geçeni söyleyen parçalar; el yazısı kartınızla, ücretsiz hediye paketinde.', en: 'Pieces that say what your heart means, in complimentary gift wrapping with your handwritten card.', hr: 'Komadi koji govore ono što srce misli, u besplatnom poklon-pakiranju s vašom čestitkom.', ro: 'Piese care spun ce simte inima, în ambalaj cadou gratuit, cu felicitarea dumneavoastră.' }],
  mother: [{ tr: 'Anneler Günü İçin', en: 'For Mother\'s Day', hr: 'Za Majčin dan', ro: 'De Ziua Mamei' }, { tr: 'Bir ömürlük emeğe, bir ömür sürecek bir teşekkür: annenize özel seçtiğimiz parçalar.', en: 'A lifetime of thanks for a lifetime of care: pieces chosen for your mother.', hr: 'Zahvala za cijeli život brige: komadi odabrani za vašu majku.', ro: 'O mulțumire pe viață pentru o viață de grijă: piese alese pentru mama dumneavoastră.' }],
  bf: [{ tr: 'Efsane Cuma', en: 'Black Friday', hr: 'Black Friday', ro: 'Black Friday' }, { tr: 'Yılda bir kez: atölye parçalarında sınırlı süreli özel fiyatlar.', en: 'Once a year: limited-time prices on atelier pieces.', hr: 'Jednom godišnje: posebne cijene komada iz atelijera, ograničeno vrijeme.', ro: 'O dată pe an: prețuri speciale, pe timp limitat, la piesele din atelier.' }],
};
const fill = (def, cur) => ({ ...def, ...Object.fromEntries(Object.entries(cur || {}).filter(([, v]) => v)) });
function occasionsOf(s = settings()) {
  const o = s.occasions || {}, list = {};
  for (const id of OCC_IDS) { const x = (o.list || {})[id] || {}; list[id] = { on: !!x.on, auto: x.auto !== false, from: x.from || '', to: x.to || '', banner: { ...OCC_BANNER[id], ...Object.fromEntries(Object.entries(x.banner || {}).filter(([, v]) => v)) }, campaign: x.campaign ? String(x.campaign) : '', sound: x.sound !== false, heroTitle: fill(OCC_HERO[id][0], x.heroTitle), heroText: fill(OCC_HERO[id][1], x.heroText), picks: Array.isArray(x.picks) ? x.picks.map(String) : [] }; }
  return { list, gift: { enabled: o.gift?.enabled !== false } };
}
/* Her yıl kendiliğinden: tarih girilmese de özel günler takvime göre açılıp kapanır (İstanbul saati, UTC+3).
   Yılbaşı 1 Ara – 1 Oca dahil · Sevgililer 1–14 Şub · Anneler Günü Mayıs'ın 2. pazarından 14 gün önce – o gün dahil ·
   Efsane Cuma: Kasım'ın 4. perşembesinden sonraki cuma; o haftanın pazartesisi – Siber Pazartesi dahil. */
const TRT = 3 * 3600_000;
const trDay = (y, m, d) => new Date(Date.UTC(y, m, d) - TRT); // İstanbul'da o günün 00:00'ı
function occWindow(id, y) {
  if (id === 'xmas') return [trDay(y, 11, 1), trDay(y + 1, 0, 2)];
  if (id === 'valentine') return [trDay(y, 1, 1), trDay(y, 1, 15)];
  if (id === 'mother') { const first = new Date(Date.UTC(y, 4, 1)).getUTCDay(), sun = 1 + ((7 - first) % 7) + 7; return [trDay(y, 4, sun - 14), trDay(y, 4, sun + 1)]; }
  if (id === 'bf') { const first = new Date(Date.UTC(y, 10, 1)).getUTCDay(), thu = 1 + ((4 - first + 7) % 7) + 21, fri = thu + 1; return [trDay(y, 10, fri - 4), trDay(y, 10, fri + 4)]; }
  return null;
}
// şu an açıksa o pencere; değilse sıradaki (yönetim panelinde "sıradaki: …" gösterilir)
function occAutoRange(id, at = now()) {
  const t = new Date(at).getTime(), y = new Date(t + TRT).getUTCFullYear();
  for (const yy of [y - 1, y, y + 1]) { const w = occWindow(id, yy); if (w && w[1].getTime() > t) return { from: w[0].toISOString(), to: w[1].toISOString(), live: w[0].getTime() <= t }; }
  return null;
}
function occasionNow(s = settings(), at = now()) {
  const { list } = occasionsOf(s);
  // öncelik: elle açık > panelde girilen tarih > her yılki otomatik takvim (kapatılmadıysa)
  let id = OCC_IDS.find((k) => list[k].on), auto = null;
  if (!id) id = OCC_IDS.find((k) => list[k].from && list[k].from <= at && (!list[k].to || list[k].to > at));
  if (!id) id = OCC_IDS.find((k) => { if (!list[k].auto) return false; const own = list[k].from && list[k].to; if (own) return false; const r = occAutoRange(k, at); if (r?.live) { auto = r; return true; } return false; });
  return id ? { id, ...list[id], ...(auto ? { from: auto.from, to: auto.to } : {}), manual: list[id].on, auto: !!auto } : null;
}
const campaigns = () => {
  const occ = occasionNow(), raw = campaignsRaw();
  if (!occ?.campaign) return raw;
  return raw.map((c) => (String(c.id) === occ.campaign ? { ...c, active: true, starts: '', ends: occ.manual ? c.ends && c.ends > now() ? c.ends : '' : occ.to || c.ends } : c));
};

/* ---------------- mail (yerel kutu) ---------------- */
// Her e-posta önce admin > E-posta kutusu'na yazılır; e-posta servisi bağlıysa (MAIL_PROVIDER) ayrıca gönderilir.
function mail(to, subject, html, lang = 'tr') {
  if (!to || !EMAIL_OK.test(to)) return;
  const full = layout(html, { site: SITE_URL, footer: mt('footer', lang), lang, store: settings().store || {} });
  const id = db.prepare('INSERT INTO outbox (created_at, to_addr, subject, body, status) VALUES (?, ?, ?, ?, ?)').run(now(), to, subject, html, mailLive ? 'gönderiliyor' : 'yerel').lastInsertRowid;
  console.log(`[e-posta] ${to} — ${subject}`);
  if (mailLive) deliver(to, subject, full).then((st) => db.prepare('UPDATE outbox SET status = ? WHERE id = ?').run(st, id));
}
const money = (n, cur) => new Intl.NumberFormat(cur === 'RON' ? 'ro-RO' : cur === 'TRY' ? 'tr-TR' : cur === 'USD' ? 'en-US' : 'en-IE', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);

/* ---------------- yedekleme ----------------
   1) Her gün veritabanının anlık kopyası DATA_DIR/backups içine alınır (son 14 gün tutulur). Yanlış silme ya da bozulmaya karşı.
   2) Admin > Ayarlar > Yedekleme: veritabanı (.db) ya da tam yedek (veritabanı + görseller, .tar.gz) indirilebilir.
   3) E-posta servisi bağlıysa ve BACKUP_EMAIL ayarlıysa her pazartesi veritabanı yedeği o adrese ek olarak gönderilir (sunucu dışı kopya). */
const BACKUPS = path.join(DATA, 'backups');
const dayTR = () => new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
function snapshot(file) { try { fs.rmSync(file, { force: true }); } catch {} db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`); return file; }
function dailyBackup() {
  try {
    fs.mkdirSync(BACKUPS, { recursive: true });
    const f = path.join(BACKUPS, `vizyon-${dayTR()}.db`);
    if (!fs.existsSync(f)) snapshot(f);
    const all = fs.readdirSync(BACKUPS).filter((x) => /^vizyon-\d{4}-\d{2}-\d{2}\.db$/.test(x)).sort();
    all.slice(0, Math.max(0, all.length - 14)).forEach((x) => fs.rmSync(path.join(BACKUPS, x), { force: true }));
    const to = (process.env.BACKUP_EMAIL || '').trim(), marker = path.join(BACKUPS, '.mailed');
    const week = `${dayTR().slice(0, 4)}-W${Math.ceil(((Date.now() + 3 * 3600_000) / 864e5 + 4) / 7)}`;
    if (mailLive && EMAIL_OK.test(to) && new Date(Date.now() + 3 * 3600_000).getUTCDay() === 1 && (fs.existsSync(marker) ? fs.readFileSync(marker, 'utf8') : '') !== week) {
      const gz = zlib.gzipSync(fs.readFileSync(f));
      if (gz.length < 9 * 1024 * 1024) deliver(to, `Vizyon Pelle haftalık yedek ${dayTR()}`, layout(`Haftalık veritabanı yedeği ekte (${(gz.length / 1024).toFixed(0)} KB). Görseller bu e-postada yoktur; tam yedeği Admin > Ayarlar > Yedekleme'den indirebilirsiniz.`), [{ name: `vizyon-${dayTR()}.db.gz`, content: gz.toString('base64'), type: 'application/gzip' }]).then((r) => { if (r === 'gönderildi') fs.writeFileSync(marker, week); console.log('[yedek] e-posta:', r); });
    }
  } catch (e) { console.error('[yedek]', e.message); }
}
setTimeout(dailyBackup, 30_000).unref?.(); setInterval(dailyBackup, 3 * 3600_000).unref?.();
// Basit tar yazıcı (ustar): harici paket olmadan dosyaları tek arşivde akıtır
function tarHeader(name, size, mtime) {
  const h = Buffer.alloc(512), w = (s, off, len) => h.write(String(s).slice(0, len), off, len, 'utf8'), o = (n, len) => n.toString(8).padStart(len - 1, '0') + '\0';
  w(name, 0, 100); w(o(0o644, 8), 100, 8); w(o(0, 8), 108, 8); w(o(0, 8), 116, 8); w(o(size, 12), 124, 12); w(o(Math.floor(mtime / 1000), 12), 136, 12);
  h.fill(' ', 148, 156); w('0', 156, 1); w('ustar\0', 257, 6); w('00', 263, 2);
  let sum = 0; for (const b of h) sum += b; w(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8);
  return h;
}
function sendBackup(res, full) {
  const tmp = path.join(os.tmpdir(), `vp-${Date.now()}.db`); snapshot(tmp);
  const stamp = dayTR();
  if (!full) { res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="vizyon-${stamp}.db"`, 'Cache-Control': 'no-store' }); return fs.createReadStream(tmp).on('close', () => fs.rmSync(tmp, { force: true })).pipe(res); }
  res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Disposition': `attachment; filename="vizyon-yedek-${stamp}.tar.gz"`, 'Cache-Control': 'no-store' });
  const gz = zlib.createGzip({ level: 6 }); gz.pipe(res);
  const add = (name, file) => { const st = fs.statSync(file); gz.write(tarHeader(name, st.size, st.mtimeMs)); gz.write(fs.readFileSync(file)); const pad = (512 - (st.size % 512)) % 512; if (pad) gz.write(Buffer.alloc(pad)); };
  add('vizyon.db', tmp); fs.rmSync(tmp, { force: true });
  for (const f of fs.existsSync(UPLOADS) ? fs.readdirSync(UPLOADS) : []) { const fp = path.join(UPLOADS, f); if (fs.statSync(fp).isFile()) add('uploads/' + f, fp); }
  gz.end(Buffer.alloc(1024));
}
const backupList = () => (fs.existsSync(BACKUPS) ? fs.readdirSync(BACKUPS).filter((x) => x.endsWith('.db')).sort().reverse().map((x) => ({ name: x, size: fs.statSync(path.join(BACKUPS, x)).size })) : []);

/* ---------------- auth ---------------- */
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
// Herkese açık bir adreste ilk açan kişi admin şifresini belirlemesin: ADMIN_PASSWORD verilirse (en az 10 karakter)
// ve henüz admin yoksa, şifre sunucu açılışında bununla kurulur; kurulum ekranı hiç görünmez.
if (!db.prepare('SELECT id FROM admin WHERE id = 1').get() && String(process.env.ADMIN_PASSWORD || '').length >= 10) {
  const salt = crypto.randomBytes(16).toString('hex');
  db.prepare('INSERT INTO admin (id, salt, hash) VALUES (1, ?, ?)').run(salt, hashPw(process.env.ADMIN_PASSWORD, salt));
  console.log('  Admin şifresi ADMIN_PASSWORD ile kuruldu.');
}
// Şifre unutulursa: ADMIN_PASSWORD'a yeni şifre ve ADMIN_PASSWORD_RESET=1 yazılıp sunucu yeniden başlatılır; tüm oturumlar kapanır.
// Veriler silinmez. Giriş yaptıktan sonra ADMIN_PASSWORD_RESET kaldırılmalı (yoksa her açılışta şifre yeniden yazılır).
else if (process.env.ADMIN_PASSWORD_RESET === '1' && String(process.env.ADMIN_PASSWORD || '').length >= 10) {
  const salt = crypto.randomBytes(16).toString('hex');
  db.prepare('INSERT OR REPLACE INTO admin (id, salt, hash) VALUES (1, ?, ?)').run(salt, hashPw(process.env.ADMIN_PASSWORD, salt));
  db.prepare('DELETE FROM sessions').run();
  console.log('  Admin şifresi ADMIN_PASSWORD ile yenilendi. ADMIN_PASSWORD_RESET değişkenini şimdi kaldırın.');
}
const attempts = new Map();
function authed(req) {
  const t = cookies(req).vp_admin;
  if (!t) return false;
  const row = db.prepare('SELECT expires FROM sessions WHERE token = ?').get(t);
  if (!row || row.expires < Date.now()) return false;
  return true;
}
function newSession(res) {
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, expires) VALUES (?, ?)').run(token, Date.now() + 1000 * 60 * 60 * 12);
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
  return `vp_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200${HTTPS ? '; Secure' : ''}`;
}

/* ---------------- müşteri hesapları ----------------
   E-posta + şifre (scrypt, kullanıcıya özel tuz). Oturum çerezi vp_u: HttpOnly, SameSite=Lax, 30 gün; veritabanında yalnız
   jetonun SHA-256 özeti tutulur (veritabanı sızsa bile oturum çalınamaz). Favoriler hesapta saklanır. */
const tokHash = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
const USER_DAYS = 30;
function userOf(req) {
  const t = cookies(req).vp_u; if (!t || t.length !== 64) return null;
  const s = db.prepare('SELECT user_id, expires FROM user_sessions WHERE token = ?').get(tokHash(t));
  if (!s || s.expires < Date.now()) return null;
  return db.prepare('SELECT id, email, name, lang, favs, created_at, phone, pw_set FROM users WHERE id = ?').get(s.user_id) || null;
}
function userSession(uid) {
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO user_sessions (token, user_id, expires) VALUES (?, ?, ?)').run(tokHash(token), uid, Date.now() + USER_DAYS * 86_400_000);
  db.prepare('DELETE FROM user_sessions WHERE expires < ?').run(Date.now());
  db.prepare('UPDATE users SET last_at = ? WHERE id = ?').run(now(), uid);
  return `vp_u=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${USER_DAYS * 86400}${HTTPS ? '; Secure' : ''}`;
}
const USER_OUT = `vp_u=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${HTTPS ? '; Secure' : ''}`;
// yalnız var olan ürün kimlikleri, tekrarsız, en çok 200
const cleanFavs = (a) => { const ids = new Set(db.prepare('SELECT id FROM products').all().map((r) => String(r.id))); return [...new Set((Array.isArray(a) ? a : []).map(String).filter((x) => ids.has(x)))].slice(0, 200); };
const realMail = (e) => (EMAIL_OK.test(e || '') ? e : '');
const meOut = (u) => (u ? { user: { name: u.name, email: realMail(u.email), phone: u.phone || '', pw: u.pw_set !== 0, since: u.created_at.slice(0, 10) }, favs: JSON.parse(u.favs || '[]') } : { user: null, favs: [] });

/* ---------------- Google, Apple ve telefonla (SMS kodu) giriş ----------------
   Anahtarlar Railway değişkenlerinden okunur; eksik olan sağlayıcının düğmesi mağazada hiç görünmez.
   Google: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (yönlendirme adresi: <SITE_URL>/auth/google/callback)
   Apple:  APPLE_CLIENT_ID (Services ID), APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY (.p8 içeriği) (dönüş: <SITE_URL>/auth/apple/callback)
   SMS:    SMS_PROVIDER=netgsm (NETGSM_USER, NETGSM_PASS, NETGSM_HEADER) ya da twilio (TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM) */
const ENV = process.env;
function smsProvider() {
  const pv = (ENV.SMS_PROVIDER || '').toLowerCase();
  if (pv === 'netgsm' && ENV.NETGSM_USER && ENV.NETGSM_PASS && ENV.NETGSM_HEADER) return 'netgsm';
  if (pv === 'twilio' && ENV.TWILIO_SID && ENV.TWILIO_TOKEN && ENV.TWILIO_FROM) return 'twilio';
  return '';
}
const AUTH = { google: !!(ENV.GOOGLE_CLIENT_ID && ENV.GOOGLE_CLIENT_SECRET), apple: !!(ENV.APPLE_CLIENT_ID && ENV.APPLE_TEAM_ID && ENV.APPLE_KEY_ID && ENV.APPLE_PRIVATE_KEY), phone: !!smsProvider() };
const jwtBody = (t) => { try { return JSON.parse(Buffer.from(String(t).split('.')[1], 'base64url').toString('utf8')); } catch { return null; } };
const normPhone = (v) => { let d = String(v || '').replace(/[^\d+]/g, ''); if (d.startsWith('+')) d = d.slice(1); else if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0') && d.length === 11) d = '90' + d.slice(1); else if (d.length === 10 && d.startsWith('5')) d = '90' + d; return /^[1-9]\d{9,14}$/.test(d) ? '+' + d : ''; };
function newUserRow({ email, name, lang, phone = null, google = null, apple = null }) {
  const salt = crypto.randomBytes(16).toString('hex');
  return db.prepare('INSERT INTO users (email, name, salt, hash, lang, favs, created_at, phone, google_sub, apple_sub, pw_set) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)').run(email, name, salt, hashPw(crypto.randomBytes(24).toString('hex'), salt), lang, '[]', now(), phone, google, apple).lastInsertRowid;
}
// sağlayıcı kimliğiyle bulunur; yoksa doğrulanmış e-postayla mevcut hesaba bağlanır; o da yoksa yeni hesap açılır
function socialUser(kind, { sub, email, verified, name, lang }) {
  const col = kind === 'google' ? 'google_sub' : 'apple_sub';
  let u = db.prepare(`SELECT id FROM users WHERE ${col} = ?`).get(sub);
  if (u) return u.id;
  email = String(email || '').toLowerCase().trim();
  if (email && verified && EMAIL_OK.test(email)) { u = db.prepare('SELECT id FROM users WHERE email = ?').get(email); if (u) { db.prepare(`UPDATE users SET ${col} = ? WHERE id = ?`).run(sub, u.id); return u.id; } }
  const id = newUserRow({ email: email && EMAIL_OK.test(email) ? email : `${kind}:${sub}`, name: String(name || '').slice(0, 80) || (email ? email.split('@')[0] : 'Vizyon Pelle'), lang, [kind]: sub });
  if (email && EMAIL_OK.test(email)) mail(email, mt('welcomeSubject', lang), mt('welcomeBody', lang, { name: name ? `, ${esc(String(name).split(' ')[0])}` : '', link: esc(`${SITE_URL}/${lang}/favorites`), shop: esc(`${SITE_URL}/${lang}/collection`) }), lang);
  return id;
}
async function sendSms(to, text) {
  const pv = smsProvider();
  if (pv === 'netgsm') {
    const q = new URLSearchParams({ usercode: ENV.NETGSM_USER, password: ENV.NETGSM_PASS, gsmno: to.replace(/^\+/, ''), message: text, msgheader: ENV.NETGSM_HEADER, dil: 'TR' });
    const r = await fetch('https://api.netgsm.com.tr/sms/send/get/?' + q, { signal: AbortSignal.timeout(10000) }); const t = (await r.text()).trim();
    if (!/^(00|01|02)/.test(t)) throw new Error('netgsm ' + t.slice(0, 40));
    return;
  }
  if (pv === 'twilio') {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${ENV.TWILIO_SID}/Messages.json`, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { Authorization: 'Basic ' + Buffer.from(`${ENV.TWILIO_SID}:${ENV.TWILIO_TOKEN}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ To: to, From: ENV.TWILIO_FROM, Body: text }) });
    if (!r.ok) throw new Error('twilio ' + r.status);
    return;
  }
  throw new Error('no_sms');
}
const SMS_TEXT = { tr: 'Vizyon Pelle giriş kodunuz: {c}. Kod 10 dakika geçerlidir.', en: 'Your Vizyon Pelle sign-in code: {c}. Valid for 10 minutes.', hr: 'Vaš Vizyon Pelle kod za prijavu: {c}. Vrijedi 10 minuta.', ro: 'Codul dvs. Vizyon Pelle: {c}. Valabil 10 minute.' };
function rawBody(req, limit) { return new Promise((resolve, reject) => { let size = 0; const ch = []; req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too_large')); req.destroy(); } else ch.push(c); }); req.on('end', () => resolve(Buffer.concat(ch).toString('utf8'))); req.on('error', reject); }); }
function appleSecret() {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), iat = Math.floor(Date.now() / 1000);
  const data = `${enc({ alg: 'ES256', kid: ENV.APPLE_KEY_ID })}.${enc({ iss: ENV.APPLE_TEAM_ID, iat, exp: iat + 300, aud: 'https://appleid.apple.com', sub: ENV.APPLE_CLIENT_ID })}`;
  const sig = crypto.sign('sha256', Buffer.from(data), { key: ENV.APPLE_PRIVATE_KEY.replace(/\\n/g, '\n'), dsaEncoding: 'ieee-p1363' });
  return `${data}.${sig.toString('base64url')}`;
}
async function socialAuth(req, res, url) {
  const p = url.pathname, base = SITE_URL || `https://${req.headers.host}`;
  const go = (loc, cookie) => { res.writeHead(302, { Location: loc, 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) }); res.end(); };
  const [, , kind, step] = p.split('/');
  if (!['google', 'apple'].includes(kind) || !AUTH[kind]) return go('/');
  if (!step) { // başlat: rastgele durum çerezi (CSRF), dil
    if (limited(req, 'oauth', 30, 900_000)) return go('/');
    const lang = LANGS.includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'tr', st = crypto.randomBytes(16).toString('hex');
    const ck = `vp_oa=${st}.${lang}; HttpOnly; Path=/auth/; Max-Age=600${HTTPS ? '; Secure; SameSite=None' : '; SameSite=Lax'}`;
    if (kind === 'google') return go('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: ENV.GOOGLE_CLIENT_ID, redirect_uri: `${base}/auth/google/callback`, response_type: 'code', scope: 'openid email profile', state: st, prompt: 'select_account' }), ck);
    return go('https://appleid.apple.com/auth/authorize?' + new URLSearchParams({ client_id: ENV.APPLE_CLIENT_ID, redirect_uri: `${base}/auth/apple/callback`, response_type: 'code', response_mode: 'form_post', scope: 'name email', state: st }), ck);
  }
  if (step !== 'callback') return go('/');
  const [st0, lang0] = String(cookies(req).vp_oa || '').split('.'), lang = LANGS.includes(lang0) ? lang0 : 'tr';
  const clear = `vp_oa=; HttpOnly; Path=/auth/; Max-Age=0${HTTPS ? '; Secure; SameSite=None' : '; SameSite=Lax'}`;
  const fail2 = () => go(`/${lang}/account?err=social`, clear);
  try {
    let q = url.searchParams;
    if (req.method === 'POST') q = new URLSearchParams(await rawBody(req, 20_000));
    if (!st0 || q.get('state') !== st0 || !q.get('code')) return fail2();
    let info;
    if (kind === 'google') {
      const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: q.get('code'), client_id: ENV.GOOGLE_CLIENT_ID, client_secret: ENV.GOOGLE_CLIENT_SECRET, redirect_uri: `${base}/auth/google/callback`, grant_type: 'authorization_code' }) });
      const j = await r.json(), b = j.id_token && jwtBody(j.id_token);
      if (!b || b.aud !== ENV.GOOGLE_CLIENT_ID || !/accounts\.google\.com$/.test(b.iss || '') || !b.sub) return fail2();
      info = { sub: String(b.sub), email: b.email, verified: b.email_verified === true || b.email_verified === 'true', name: b.name || b.given_name };
    } else {
      const r = await fetch('https://appleid.apple.com/auth/token', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: q.get('code'), client_id: ENV.APPLE_CLIENT_ID, client_secret: appleSecret(), redirect_uri: `${base}/auth/apple/callback`, grant_type: 'authorization_code' }) });
      const j = await r.json(), b = j.id_token && jwtBody(j.id_token);
      if (!b || b.aud !== ENV.APPLE_CLIENT_ID || b.iss !== 'https://appleid.apple.com' || !b.sub) return fail2();
      let nm = ''; try { const u0 = JSON.parse(q.get('user') || '{}'); nm = [u0.name?.firstName, u0.name?.lastName].filter(Boolean).join(' '); } catch {}
      info = { sub: String(b.sub), email: b.email, verified: b.email_verified === true || b.email_verified === 'true', name: nm };
    }
    const id = socialUser(kind, { ...info, lang });
    res.writeHead(302, { Location: `/${lang}/account?welcome=1`, 'Cache-Control': 'no-store', 'Set-Cookie': [userSession(id), clear] }); res.end();
  } catch (e) { console.error('oauth', kind, e.message); return fail2(); }
}
const DUMMY_SALT = crypto.randomBytes(16).toString('hex'), DUMMY_HASH = hashPw('x', DUMMY_SALT);
const pwOk = (u, pw) => { const h = Buffer.from(hashPw(String(pw || ''), u ? u.salt : DUMMY_SALT), 'hex'); return crypto.timingSafeEqual(h, Buffer.from(u ? u.hash : DUMMY_HASH, 'hex')) && !!u; };
const pwValid = (pw) => typeof pw === 'string' && pw.length >= 8 && pw.length <= 200;

/* ---------------- public data ---------------- */
// Küçük görsel (…-s.webp) varsa kartlarda o kullanılır; eski yüklemelerde büyük görsele düşer.
const THUMB = new Map();
const thumbOf = (f) => { if (!THUMB.has(f)) { const s = f.replace(/\.(webp|jpg|png)$/, '-s.$1'); THUMB.set(f, fs.existsSync(path.join(UPLOADS, s)) ? s : f); } return THUMB.get(f); };
function publicProduct(p, camps = campaigns(), at = now()) {
  const i18n = { ...p.i18n, tr: { name: p.tr_name, desc: p.tr_desc, mat: p.i18n.tr?.mat || '', color: p.i18n.tr?.color || '' } };
  const sale = saleFor(p, camps, at);
  return { id: p.id, slug: p.slug, salon: p.salon, type: p.type, texture: p.texture, color: p.color, price_eur: sale ? sale.price : p.price_eur, ...(sale ? { was_eur: p.price_eur, sale_pct: sale.pct, sale_ends: sale.ends } : {}), sizes: p.sizes, is_new: p.is_new, featured: !!p.featured, i18n, images: p.images, thumbs: p.images.map(thumbOf), origin: p.origin, also: p.also || [], vgroup: p.vgroup || '', ...(p.custom ? { custom: true, lead_days: p.lead_days || 0 } : {}) };
}
/* Site içi arama istatistiği: kelime + dil başına sayım. Aynı IP aynı kelimeyi saatte bir kez sayar.
   Sık arananlar yalnızca sonuç veren ve en az 2 kez aranan, gizlenmemiş kelimelerden çıkar (son 120 gün). */
const SEEN = new Map();
const VSALT = { day: '', salt: '', seen: new Set() };
const normTerm = (q) => String(q || '').normalize('NFC').toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}' -]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
function popular() {
  const since = new Date(Date.now() - 120 * 864e5).toISOString(), out = {};
  for (const l of LANGS) out[l] = db.prepare('SELECT term FROM searches WHERE lang = ? AND hidden = 0 AND hits > 0 AND n >= 2 AND last_at > ? ORDER BY n DESC, last_at DESC LIMIT 8').all(l, since).map((r) => r.term);
  return out;
}
// Vitrin görselleri (stok fotoğraf ya da yükleme): salon kutuları, malzeme kartları, atölye arka planı. Değer = uploads içindeki dosya adı.
const DECOR_KEYS = { hero: ['vit', 'a', 'b', 'c'], salon: ['mink', 'leather', 'accessories', 'new'], mat: ['mink', 'fox', 'leather'], ed: ['step1', 'step2', 'step3', 'step4', 'duo1', 'duo2', 'svc1', 'svc2', 'svc3', 'craft1', 'craft2', 'quote', 'story', 'appt'], page: ['shop', 'visit', 'account', 'faq', 'favorites', 'imprint', 'privacy', 'cookies', 'accessibility', 'terms', 'withdrawal', 'shipping'], atelier: ['bg'], occ: ['xmas', 'valentine', 'mother', 'bf'] };
const decorOf = (s = settings()) => { const d = s.decor || {}, ok = (f) => typeof f === 'string' && /^[a-z0-9-]+\.(webp|jpg|png)$/.test(f) && fs.existsSync(path.join(UPLOADS, f)); const out = {}; for (const [g, ks] of Object.entries(DECOR_KEYS)) { out[g] = {}; for (const k of ks) if (ok(d[g]?.[k])) out[g][k] = d[g][k]; } return out; };
function catalog(preview = null) {
  const s = settings(), at = now(), show = saleOf(s).mode === 'showcase', camps = show ? [] : campaigns(); // sergide indirim/kampanya yok: liste fiyatı
  const products = db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY sort, created_at').all().map(parseRow).map((p) => publicProduct(p, camps, at));
  const banners = camps.filter((c) => isLive(c, at) && c.banner).map((c) => ({ pct: c.pct, title: c.title, ends: c.ends }));
  const sh = s.shipping || {};
  return { products, popular: popular(), instagram: IG.feed(8), settings: { decor: decorOf(s), sale: saleOf(s), ga: /^G-[A-Z0-9]{4,14}$/.test(s.analytics?.ga || '') ? s.analytics.ga : '', store: { ...s.store, hours: hoursOf(s) }, company: s.company, rates: s.rates, shipping: { days: sh.days, insured: true, zones: zonesOf(s), blocked: sh.blocked || [] }, geo: { eu: EU, europe: EUROPE, vat: VAT, all: COUNTRIES.filter((c) => !(sh.blocked || []).includes(c)) }, campaigns: banners, sizechart: s.sizechart, hero: s.hero, payment: { provider: s.payment?.provider || 'demo' }, salonOrder: s.salonOrder || {}, occasion: (() => { const o = preview ? { id: preview, ...occasionsOf(s).list[preview] } : occasionNow(s, at); return o ? { id: o.id, banner: o.banner, ends: o.to || '', sound: o.sound, heroTitle: o.heroTitle, heroText: o.heroText, picks: o.picks } : null; })(), gift: occasionsOf(s).gift.enabled } };
}

/* ---------------- SEO head ---------------- */
const indexTpl = () => fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
const SEO = {
  // ana sayfa: marka + aranan kelimeler (kürk, tilki, vizon, İstanbul); başlık ~60, açıklama ~155 karakter
  tr: ['Vizyon Pelle | İstanbul Kürk Mağazası — Tilki ve Vizon Kürk', 'Beyazıt, İstanbul\'daki Vizyon Pelle\'de tilki kürkü, vizon kürk mont ve ceketler, deri modeller. Butikte deneyin ya da Türkiye ve Avrupa\'ya sigortalı kargo.'],
  en: ['Vizyon Pelle | Fur Coats in Istanbul — Fox & Mink Fur', 'Fox fur and mink coats, fur jackets and leather from Vizyon Pelle in Istanbul, by the Grand Bazaar. Visit the boutique or order with insured shipping to Europe.'],
  hr: ['Vizyon Pelle | Krznene bunde iz Istanbula — lisica i nerc', 'Bunde i jakne od krzna lisice i nerca te kožni modeli iz butika Vizyon Pelle u Istanbulu, uz Veliki bazar. Osigurana dostava u Hrvatsku i Europu.'],
  ro: ['Vizyon Pelle | Haine de blană din Istanbul — vulpe și nurcă', 'Haine și jachete din blană de vulpe și nurcă și modele din piele de la Vizyon Pelle, Istanbul, lângă Marele Bazar. Livrare asigurată în România și Europa.'],
};
const LEGAL_PAGES = ['imprint', 'terms', 'privacy', 'withdrawal', 'shipping', 'accessibility', 'cookies'];
// İstemcideki yönlendirmenin aynısı: bilinmeyen adres gerçek 404 durum kodu alır (arama motoru "soft 404" görmez).
function knownRoute(rest) {
  rest = rest.replace(/\/$/, '');
  if (['', 'shop', 'contact-us', 'faq', 'services', 'checkout', 'withdraw', 'favorites', 'account'].includes(rest)) return true;
  let m;
  if ((m = rest.match(/^salon\/([a-z]+)$/))) return SALONS.includes(m[1]);
  if ((m = rest.match(/^legal\/([a-z]+)$/))) return LEGAL_PAGES.includes(m[1]);
  if (/^order\/VP-\d+$/.test(rest)) return true;
  if ((m = rest.match(/^p\/([a-z0-9-]+)$/))) return !!db.prepare('SELECT 1 FROM products WHERE slug = ? AND active = 1').get(m[1]);
  return false;
}
const siteBase = (req) => SITE_URL || `http://${req.headers.host || 'localhost:' + PORT}`;
const LOCALE = { tr: 'tr_TR', en: 'en_GB', hr: 'hr_HR', ro: 'ro_RO' };
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
// arama sonucu açıklaması ~155 karakter: uzunsa kelime sınırında kesilir
const clipDesc = (s, n = 156) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const cut = s.slice(0, n); return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s—-]+$/, '') + '…'; };
function renderStore(req, res, lang, rest, forceStatus) {
  rest = String(rest || '').replace(/\/+$/, ''); // /tr/shop/ ile /tr/shop aynı sayfa: canonical ve hreflang tek adres gösterir
  let [title, desc] = SEO[lang];
  let extra = '';
  const host = siteBase(req);
  const ok = !forceStatus && knownRoute(rest);
  const m = rest.match(/^p\/([a-z0-9-]+)\/?$/), sm = rest.match(/^salon\/([a-z]+)$/), lm = rest.match(/^legal\/([a-z]+)$/);
  const hasQuery = new URL(req.url, 'http://x').search.length > 1;
  let ogImage = `${host}/assets/og-${LANGS.includes(lang) ? lang : 'tr'}.jpg?v=4`; // dile göre paylaşım görseli (1200×630)
  const crumbs = [[ui('shopAll', lang) || 'Shop', `${host}/${lang}/shop`]];
  // her sayfanın kendi başlığı ve açıklaması olur (aynı başlık her yerde = arama motorunda "yinelenen başlık")
  if (ok && sm) { const n = (I18N.VP_SALONS?.[sm[1]]?.[lang] || [])[0]; if (n) { title = `${n} — Vizyon Pelle`; desc = (I18N.VP_SALONS[sm[1]][lang][1] || desc) + ' ' + SEO[lang][1].split('. ').slice(-1)[0]; crumbs.push([n, `${host}/${lang}/${locRest(lang, rest)}`]); } }
  if (ok && rest === 'shop') { title = `${ui('allPieces', lang)} — Vizyon Pelle`; /* sayfadaki başlıkla (h1) aynı */ const sd = SALONS.map((k) => I18N.VP_SALONS?.[k]?.[lang]).filter((x) => x && x[0] && x[1]).map((x) => `${x[0]}: ${x[1]}`).join(' '); if (sd) desc = clipDesc(sd); }
  if (ok && rest === 'contact-us') { title = `${ui('contactUs', lang)} — Vizyon Pelle`; const ad = (settings().store || {}).address; desc = clipDesc(`${ui('visitP', lang)}${ad ? ' ' + ad + '.' : ''} ${SEO[lang][1].split('. ').slice(-1)[0]}`) || desc; }
  if (ok && rest === 'services') { title = `${ui('storyH', lang)} — Vizyon Pelle`; desc = ui('svcLead', lang); }
  if (ok && rest === 'favorites') title = `${ui('favH', lang)} — Vizyon Pelle`;
  if (ok && rest === 'account') title = `${ui('accH', lang)} — Vizyon Pelle`;
  if (ok && rest === 'faq') { // SSS: Google'da soru-cevap olarak görünebilir (FAQPage)
    const show = saleOf().mode === 'showcase', days = settings().shipping?.days || '3–6';
    const list = (I18N.VP_FAQ?.[lang] || I18N.VP_FAQ?.en || []).filter((x) => !x.shop || !show);
    title = `${ui('faqH', lang)} — Vizyon Pelle`; desc = ui('faqP', lang);
    extra += ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a.replace('{days}', days) } })) });
  }
  if (ok && lm) { title = `${ui('l_' + lm[1], lang)} — Vizyon Pelle`; const hs = (I18N.VP_LEGAL?.[lm[1]]?.[lang] || []).map((x) => x[0]).filter(Boolean); if (hs.length) desc = clipDesc(`${ui('l_' + lm[1], lang)} — ${hs.join(', ')}. Vizyon Pelle, İstanbul.`); }
  if (m && ok) {
    const p = parseRow(db.prepare('SELECT * FROM products WHERE slug = ? AND active = 1').get(m[1]));
    if (p) {
      const pp = publicProduct(p, saleOf().mode === 'showcase' ? [] : campaigns());
      const t = lang === 'tr' ? { name: p.tr_name, desc: p.tr_desc, mat: p.i18n.tr?.mat } : { ...p.i18n.tr, ...Object.fromEntries(Object.entries(p.i18n[lang] || {}).filter(([, v]) => v)) };
      { const nm = t.name || p.tr_name; title = nm.length + 15 <= 60 ? `${nm} — Vizyon Pelle` : nm.length <= 60 ? nm : nm.slice(0, 58).replace(/[\s,]+\S*$/, '') + '…'; } // Google ~60 karakterden sonrasını kısaltır
      desc = clipDesc(t.desc) || desc;
      const avail = p.sizes.some((x) => x.stock > 0) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
      const zs = zonesOf(settings());
      // Google ürün kartı: fiyat, stok, kargo ücreti/süresi ve iade politikası
      const shipTo = ['TR', 'DE', 'FR', 'IT', 'HR', 'RO', 'GB', 'CH', 'US', 'AE'].map((cc) => { const z = zs[zoneOf(cc)], d = String(z.days || '3–6').split(/[–-]/).map(Number); return { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: z.free && pp.price_eur >= z.free ? 0 : Number(z.fee) || 0, currency: 'EUR' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: cc }, deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: Number(String(settings().shipping?.days || '3–6').split(/[–-]/).pop()) || 6, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: d[0] || 2, maxValue: d[1] || d[0] || 8, unitCode: 'DAY' } } }; });
      const offer = { '@type': 'Offer', priceCurrency: 'EUR', price: pp.price_eur, availability: avail, itemCondition: 'https://schema.org/NewCondition', url: `${host}/${lang}/p/${p.slug}`, seller: { '@type': 'Organization', name: 'Vizyon Pelle' }, shippingDetails: shipTo,
        hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: [...EU, 'TR'], returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility' } };
      if (pp.sale_ends) offer.priceValidUntil = pp.sale_ends.slice(0, 10);
      const sale = saleOf(), sellable = sale.mode === 'store';
      if (!sellable) { delete offer.shippingDetails; delete offer.hasMerchantReturnPolicy; }
      const showPrice = sellable || sale.prices;
      extra += ld({ '@context': 'https://schema.org', '@type': 'Product', name: t.name, description: t.desc, sku: p.id, brand: { '@type': 'Brand', name: 'Vizyon Pelle' }, material: t.mat, countryOfOrigin: 'TR', image: p.images.map((f) => `${host}/uploads/${f}`), ...(showPrice ? { offers: offer } : {}) });
      crumbs.push([(I18N.VP_SALONS?.[p.salon]?.[lang] || [''])[0], `${host}/${lang}/salon/${p.salon}`], [t.name, `${host}/${lang}/${locRest(lang, rest)}`]);
      if (showPrice) extra += `<meta property="product:price:amount" content="${pp.price_eur}"><meta property="product:price:currency" content="EUR">`;
      if (p.images[0]) ogImage = `${host}/uploads/${p.images[0]}`;
    }
  }
  if (ok && crumbs.length > 1) extra += ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.filter((c) => c[0]).map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  if (rest === '' && ok) {
    const st = settings().store || {};
    extra += ld({ '@context': 'https://schema.org', '@type': 'ClothingStore', '@id': `${host}/#store`, name: 'Vizyon Pelle', url: `${host}/${lang}/`, logo: `${host}/assets/icon-512.png`, sameAs: (() => { const so = st; return [so.instagram && `https://www.instagram.com/${so.instagram}/`, `https://www.tiktok.com/@${so.tiktok || 'vizyonpellefur'}`, so.facebook && `https://www.facebook.com/${so.facebook}`, so.youtube && `https://www.youtube.com/@${so.youtube}`, so.pinterest && `https://www.pinterest.com/${so.pinterest}/`, so.x && `https://x.com/${so.x}`, 'https://maps.google.com/?cid=4906388446834195062', 'https://yandex.com.tr/maps/org/vizyon_pelle/91386942622/'].filter(Boolean); })(), alternateName: ['Vizyon Pelle Fur', 'VizyonPelle', 'Vizyon Pelle İstanbul'], hasMap: 'https://maps.google.com/?cid=4906388446834195062', image: ogImage || undefined, telephone: st.phone, email: st.email, priceRange: '€€€', address: { '@type': 'PostalAddress', streetAddress: 'Ordu Caddesi, Marmara Çarşısı No: 11/45', addressLocality: 'Beyazıt, Fatih', addressRegion: 'İstanbul', postalCode: '34126', addressCountry: 'TR' }, geo: { '@type': 'GeoCoordinates', latitude: 41.0106, longitude: 28.9645 }, areaServed: 'Worldwide', openingHoursSpecification: (() => { const h = hoursOf(settings()), sp = (days, v) => (v ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens: v.slice(0, 5), closes: v.slice(6) }] : []); return [...sp(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], h.wk), ...sp(['Saturday', 'Sunday'], h.we)]; })() });
    extra += ld({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Vizyon Pelle', alternateName: ['Vizyon Pelle Fur', 'VizyonPelle'], url: `${host}/${lang}/`, inLanguage: lang, potentialAction: { '@type': 'SearchAction', target: `${host}/${lang}/shop?q={search_term_string}`, 'query-input': 'required name=search_term_string' } });
  }
  let head;
  if (ok) {
    const alt = LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(`${host}/${l}/${locRest(l, rest)}`)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${esc(`${host}/tr/${locRest('tr', rest)}`)}">`;
    head = `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="${m ? 'product' : 'website'}"><meta property="og:url" content="${esc(`${host}/${lang}/${locRest(lang, rest)}`)}"><meta property="og:locale" content="${LOCALE[lang]}"><meta property="og:site_name" content="Vizyon Pelle"><meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}">${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">${ogImage.includes('/assets/og-') ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Vizyon Pelle">' : ''}<meta name="twitter:image" content="${esc(ogImage)}">` : ''}<link rel="canonical" href="${esc(`${host}/${lang}/${locRest(lang, rest)}`)}">${alt}${extra}`;
    // ödeme/sipariş/cayma ve arama sonuçları dizine girmez (bağlantılar yine izlenir)
    if (/^(checkout|order\/|withdraw|favorites|account)/.test(rest)) head += '<meta name="robots" content="noindex">';
    else if (hasQuery) head += '<meta name="robots" content="noindex, follow">';
  } else {
    head = `<title>404 — Vizyon Pelle</title><meta name="robots" content="noindex">`;
  }
  const prev = (() => { try { return new URL(req.url, 'http://x').searchParams.get('occ'); } catch { return null; } })();
  if (NOINDEX) head += '<meta name="robots" content="noindex, nofollow">';
  const cat = catalog(OCC_IDS.includes(prev) ? prev : null);
  // ana sayfa: döner askının öndeki parçasının görseli sayfanın en büyük öğesi (LCP); tarayıcı onu JavaScript'i beklemeden indirmeye başlasın
  if (ok && rest.replace(/\/$/, '') === '') {
    const cutOk = (p) => /-cut(-s)?\.(webp|png)$/i.test(p.images?.[0] || ''); // mağazadaki dönen vitrinle aynı seçim: yalnız dekupe parçalar
    let vit = cat.products.filter((p) => p.featured && cutOk(p));
    if (vit.length < 5) vit = [...vit, ...cat.products.filter((p) => !p.featured && cutOk(p))];
    if (!vit.length) { vit = cat.products.filter((p) => p.featured); if (vit.length < 5) vit = [...vit, ...cat.products.filter((p) => !p.featured && p.is_new), ...cat.products.filter((p) => !p.featured && !p.is_new)]; }
    const hz = cat.settings.decor?.hero?.vit || cat.settings.decor?.hero?.a; // açılış fotoğrafı varsa sayfanın en büyük öğesi odur
    if (hz) head += `<link rel="preload" as="image" href="/uploads/${esc(hz)}" imagesrcset="/uploads/${esc(hz.replace(/\.(webp|jpg|png)$/, '-s.$1'))} 640w, /uploads/${esc(hz)} 1800w" imagesizes="100vw" fetchpriority="high">`;
    const p0 = hz && !cat.settings.decor?.hero?.vit ? null : vit[0], f = p0?.images?.[0], t0 = p0?.thumbs?.[0];
    if (f) head += t0 && t0 !== f
      ? `<link rel="preload" as="image" href="/uploads/${esc(t0)}" imagesrcset="/uploads/${esc(t0)} 640w, /uploads/${esc(f)} 1600w" imagesizes="(max-width: 700px) 50vw, 26vw" fetchpriority="high">`
      : `<link rel="preload" as="image" href="/uploads/${esc(f)}" fetchpriority="high">`;
  }
  head += `<script type="application/json" id="vp-data">${JSON.stringify(cat).replace(/</g, '\\u003c')}</script>`; // ilk çizim için ayrı istek gerekmez
  let tpl = indexTpl().replace('<!--HEAD-->', head).replace(/<html lang="[a-z]+">/, `<html lang="${lang}">`);
  // JavaScript'ten önce de (ve arama motoru için) üst menüdeki bağlantılar sayfanın dilinde ve yönlendirmesiz adreste olsun
  tpl = tpl.replace('href="/tr/contact-us"', `href="/${lang}/${CSLUG[lang]}"`).replace('href="/tr/favorites" aria-label="Favoriler"', `href="/${lang}/favorites" aria-label="${esc(ui('favH', lang))}"`).replace('href="/tr/account" aria-label="Hesap"', `href="/${lang}/account" aria-label="${esc(ui('accLogin', lang))}"`).replace(/href="\/" data-home/g, `href="/${lang}/" data-home`);
  if (ok) { try {
    // ana sayfada hero üst menünün altına girer (#view.under); sınıf ilk HTML'de olursa JavaScript sonrası sayfa yukarı kaymaz (düzen kayması/CLS)
    const home = rest === '';
    tpl = tpl.replace('<main id="view" tabindex="-1"></main>', `<main id="view"${home ? ' class="under"' : ''} tabindex="-1">${ssrBody(lang, rest, cat, title, desc).replace(home ? '<div class="ssr">' : '\u0000', '<div class="ssr" style="padding-top:calc(var(--mh, 110px) + 32px)">')}</main>`);
  } catch (e) { console.error('ssr', e); } }
  const html = versionAssets(tpl);
  sendText(req, res, ok ? 200 : 404, html, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
}
// Sunucu tarafı içerik özeti: sayfanın ana içeriği (başlık, açıklama, ürün adları ve bağlantıları, fiyat, SSS, adres, saatler)
// ilk HTML'de bulunur. Arama motorları JavaScript'i beklemeden okur; JavaScript açık ziyaretçide mağaza kodu bu alanı kendi
// tasarımıyla değiştirir (CSS ile o ana kadar görünmez tutulur, titreşim olmaz).
function ssrBody(lang, rest, cat, title, desc) {
  rest = rest.replace(/\/$/, '');
  const sale = saleOf(), showPrice = sale.mode === 'store' || sale.prices;
  const P = cat.products, L = (p, k) => p.i18n?.[lang]?.[k] || p.i18n?.tr?.[k] || '';
  const sal = (k) => I18N.VP_SALONS?.[k]?.[lang] || [];
  const url = (r) => `/${lang}/${r}`;
  const price = (p) => (showPrice && p.price_eur ? ` <span>€${Number(p.price_eur).toLocaleString('de-DE')}</span>` : '');
  const list = (ps) => (ps.length ? `<ul>${ps.map((p) => `<li><a href="${url('p/' + p.slug)}">${esc(L(p, 'name'))}</a>${price(p)}${L(p, 'desc') ? ` — ${esc(L(p, 'desc').split(/(?<=[.!?])\s/)[0])}` : ''}</li>`).join('')}</ul>` : '');
  const st = settings().store || {}, h = hoursOf(settings());
  const hrs = `${esc(ui('hWk', lang))} ${h.wk ? esc(h.wk.replace('-', '–')) : esc(ui('hClosed', lang))} · ${esc(ui('hWe', lang))} ${h.we ? esc(h.we.replace('-', '–')) : esc(ui('hClosed', lang))}`;
  const nav = `<nav><ul><li><a href="${url('shop')}">${esc(ui('shopAll', lang))}</a></li>${SALONS.map((k) => (sal(k)[0] ? `<li><a href="${url('salon/' + k)}">${esc(sal(k)[0])}</a></li>` : '')).join('')}<li><a href="${url(locRest(lang, 'contact-us'))}">${esc(ui('contactUs', lang))}</a></li><li><a href="${url('faq')}">${esc(ui('faqH', lang))}</a></li></ul></nav>`;
  const foot = `<footer><p>Vizyon Pelle — ${esc(st.address || '')}</p><p>${hrs}</p>${st.phone ? `<p>${esc(st.phone)}</p>` : ''}</footer>`;
  let main = '', m;
  if (rest === '') main = `<h1>${esc(ui('homeH1', lang))}</h1><p>${esc(desc)}</p><h2>${esc(ui('shopAll', lang))}</h2>${list(P)}`;
  else if (rest === 'shop') main = `<h1>${esc(ui('allPieces', lang))}</h1>${list(P)}`;
  else if ((m = rest.match(/^salon\/([a-z]+)$/))) main = `<h1>${esc(sal(m[1])[0] || '')}</h1><p>${esc(sal(m[1])[1] || '')}</p>${list(m[1] === 'new' ? P.filter((p) => p.is_new) : P.filter((p) => p.salon === m[1]))}`;
  else if ((m = rest.match(/^p\/([a-z0-9-]+)$/))) {
    const p = P.find((x) => x.slug === m[1]);
    if (p) {
      const img = p.thumbs?.[0] || p.images?.[0];
      main = `<p><a href="${url('salon/' + p.salon)}">${esc(sal(p.salon)[0] || '')}</a></p><h1>${esc(L(p, 'name'))}</h1>${img ? `<img src="/uploads/${esc(img)}" alt="${esc(L(p, 'name'))}" width="320" height="400">` : ''}<p>${esc(L(p, 'desc'))}</p><ul>${L(p, 'mat') ? `<li>${esc(L(p, 'mat'))}</li>` : ''}${L(p, 'color') ? `<li>${esc(L(p, 'color'))}</li>` : ''}${showPrice ? `<li>€${Number(p.price_eur).toLocaleString('de-DE')}</li>` : ''}</ul>`;
    }
  } else if (rest === 'faq') {
    const show = sale.mode === 'showcase', days = settings().shipping?.days || '3–6';
    const qa = (I18N.VP_FAQ?.[lang] || I18N.VP_FAQ?.en || []).filter((x) => !x.shop || !show);
    main = `<h1>${esc(ui('faqH', lang))}</h1>${qa.map((x) => `<h2>${esc(x.q)}</h2><p>${esc(x.a.replace('{days}', days))}</p>`).join('')}`;
  } else if (rest === 'services') main = `<h1>${esc(ui('storyH', lang))}</h1><p>${esc(ui('svcLead', lang))}</p>${[['appt', 'apptH'], ['s1', 's1t'], ['s2', 's2t'], ['s3', 's3t']].map(([k, h]) => `<h2>${esc(ui(h, lang))}</h2><p>${esc(ui('svcL_' + k, lang))}</p>`).join('')}`;
  else if (rest === 'contact-us') main = `<h1>${esc(ui('contactUs', lang))}</h1><p>${esc(ui('visitP', lang))}</p><p>${esc(st.address || '')}</p><p>${hrs}</p>`;
  else main = `<h1>${esc(title.split(' — ')[0])}</h1>`;
  return `<div class="ssr">${main}${nav}${foot}</div>`;
}
// Tarayıcı dilinden site dili: Türkçe öncelikli; Balkanlar (Sırp, Boşnak, Karadağ, Sloven) Hırvatçaya, Moldova Romenceye; Bulgar, Makedon, Arnavut, Yunan İngilizceye (EUR); diğerleri Türkçe ana sayfaya.
function pickLang(req) {
  const tags = String(req.headers['accept-language'] || '').toLowerCase().split(',').map((x) => x.split(';')[0].trim().split('-')[0]).filter(Boolean);
  if (tags.includes('tr')) return 'tr';
  for (const b of tags) {
    if (['hr', 'sr', 'bs', 'sh', 'cnr', 'sl'].includes(b)) return 'hr';
    if (['ro', 'mo'].includes(b)) return 'ro';
    if (['bg', 'mk', 'sq', 'el'].includes(b)) return 'en';
  }
  return 'tr';
}
// Dil öneki olmayan bilinmeyen adresler de markalı 404 sayfasını görür.
function notFoundPage(req, res) {
  if (!req || req.method !== 'GET' || /^\/(api|assets|uploads)\//.test(new URL(req.url, 'http://x').pathname)) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
  return renderStore(req, res, pickLang(req), '', 404);
}
// Site haritası: her sayfa 4 dilde, dil karşılıkları (hreflang + x-default), son değişiklik tarihi ve ürün görselleri.
function sitemap(req) {
  const host = siteBase(req);
  const prods = db.prepare('SELECT slug, images, tr_name, updated_at FROM products WHERE active = 1 ORDER BY sort').all();
  const latest = prods.reduce((a, r) => (r.updated_at > a ? r.updated_at : a), '2026-01-01');
  const rows = [['', latest, []], ['shop', latest, []], ['contact-us', '', []], ['faq', '', []], ['services', '', []], ...SALONS.map((x) => ['salon/' + x, latest, []]), ...LEGAL_PAGES.map((x) => ['legal/' + x, '', []]), ...prods.map((r) => ['p/' + r.slug, r.updated_at, JSON.parse(r.images).map((f) => [f, r.tr_name])])];
  const urls = rows.flatMap(([r, mod, imgs]) => LANGS.map((l) => `<url><loc>${esc(`${host}/${l}/${locRest(l, r)}`)}</loc>${mod ? `<lastmod>${mod.slice(0, 10)}</lastmod>` : ''}${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${esc(`${host}/${x}/${locRest(x, r)}`)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${esc(`${host}/tr/${locRest('tr', r)}`)}"/>${imgs.map(([f]) => `<image:image><image:loc>${esc(`${host}/uploads/${f}`)}</image:loc></image:image>`).join('')}</url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.join('')}</urlset>`;
}

/* Ürün beslemesi (Google RSS 2.0): Merchant Center bu adresi her gün çeker. */
function productFeed(req) {
  const host = siteBase(req), sale = saleOf(), showPrice = sale.mode === 'store' || sale.prices;
  const camps = sale.mode === 'showcase' ? [] : campaigns(), at = now();
  const rows = db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY sort').all().map(parseRow).filter((p) => p && p.images?.length);
  const zs = zonesOf(settings());
  const ship = (price) => ['TR', 'HR', 'RO'].map((cc) => { const z = zs[zoneOf(cc)], d = String(z.days || '3–6').split(/[–-]/).map(Number), fee = z.free && price >= z.free ? 0 : Number(z.fee) || 0;
    return `<g:shipping><g:country>${cc}</g:country><g:service>Sigortali kurye</g:service><g:price>${fee.toFixed(2)} EUR</g:price><g:min_handling_time>1</g:min_handling_time><g:max_handling_time>3</g:max_handling_time><g:min_transit_time>${d[0] || 1}</g:min_transit_time><g:max_transit_time>${d[1] || d[0] || 3}</g:max_transit_time></g:shipping>`; }).join('');
  const items = showPrice ? rows.map((p) => {
    const pp = publicProduct(p, camps, at), tr = pp.i18n.tr || {};
    const inStock = p.sizes.some((x) => x.stock > 0);
    const price = (pp.was_eur || pp.price_eur);
    const t = (k, v) => (v === '' || v == null ? '' : `<g:${k}>${esc(v)}</g:${k}>`);
    return `<item>${t('id', p.id)}<title>${esc(String(tr.name || p.tr_name).slice(0, 150))}</title><description>${esc(String(tr.desc || tr.name || p.tr_name).replace(/\s+/g, ' ').trim().slice(0, 5000))}</description><link>${esc(`${host}/tr/p/${p.slug}`)}</link>${t('image_link', `${host}/uploads/${p.images[0]}`)}${p.images.slice(1, 10).map((f) => t('additional_image_link', `${host}/uploads/${f}`)).join('')}${t('availability', inStock ? 'in_stock' : 'out_of_stock')}${t('price', `${Number(price).toFixed(2)} EUR`)}${pp.was_eur ? t('sale_price', `${Number(pp.price_eur).toFixed(2)} EUR`) : ''}${t('brand', 'Vizyon Pelle')}${t('condition', 'new')}${t('identifier_exists', 'no')}${t('google_product_category', '5598')}${t('age_group', 'adult')}${t('color', tr.color || '')}${t('material', tr.mat || '')}${t('item_group_id', p.vgroup || '')}${ship(pp.price_eur)}</item>`;
  }) : [];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Vizyon Pelle</title><link>${esc(host)}</link><description>Vizyon Pelle</description>${items.join('')}</channel></rss>`;
}

/* ---------------- orders ---------------- */
function nextOrderNo() {
  const rows = db.prepare('SELECT no FROM orders').all();
  const max = rows.reduce((a, r) => Math.max(a, Number(r.no.split('-')[1]) || 0), 1040);
  return 'VP-' + (max + 1);
}
const COUNTRY_OK = /^[A-Z]{2}$/;
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ordersByEmail = (email) => db.prepare("SELECT COUNT(*) AS n FROM orders WHERE json_extract(customer, '$.email') = ? AND status != 'İptal'").get(email).n;
const usedByEmail = (code, email) => !!db.prepare('SELECT 1 FROM coupon_uses WHERE code = ? AND email = ?').get(code, email);
const findCoupon = (code) => parseCoupon(db.prepare('SELECT * FROM coupons WHERE code = ?').get(String(code || '').trim().toUpperCase().slice(0, 40)));
const servedCountry = (cc, s = settings()) => COUNTRY_OK.test(cc) && COUNTRIES.includes(cc) && !(s.shipping?.blocked || []).includes(cc);

/* Sepeti fiyatlar: ürünler veritabanından, kampanya fiyatı sunucuda; tarayıcıdan gelen fiyat kullanılmaz. */
function priceLines(items, currency, rate, { lock = false } = {}) {
  const camps = campaigns(), at = now(), lines = [];
  for (const l of (Array.isArray(items) ? items : []).slice(0, 30)) {
    const p = parseRow(db.prepare('SELECT * FROM products WHERE id = ? AND active = 1').get(String(l.id)));
    const qty = Math.max(1, Math.min(10, Math.floor(Number(l.qty) || 1)));
    if (!p) throw Object.assign(new Error('gone'), { client: 'product_gone' });
    const sz = p.sizes.find((x) => x.size === l.size);
    if (!sz || sz.stock < qty) throw Object.assign(new Error('stock'), { client: 'out_of_stock', id: p.id, size: l.size });
    if (lock) { sz.stock -= qty; db.prepare('UPDATE products SET sizes = ?, updated_at = ? WHERE id = ?').run(JSON.stringify(p.sizes), now(), p.id); }
    const sale = saleFor(p, camps, at), unit_eur = sale ? sale.price : p.price_eur;
    lines.push({ p, size: sz.size, qty, unit_eur, unit_cur: conv(unit_eur, currency, rate), sale: !!sale, sale_pct: sale?.pct || 0, list_eur: p.price_eur, left: sz.stock });
  }
  return lines;
}
function quoteFor(body, lines, currency, rate, s) {
  const email = str(body.customer?.email ?? body.email, 160).toLowerCase();
  const code = str(body.coupon, 40).toUpperCase();
  const c = code ? findCoupon(code) : null;
  const q = quote({ lines, country: str(body.customer?.country ?? body.country, 2).toUpperCase(), currency, rate, settings: s, coupon: code ? c || { active: false } : null,
    couponCtx: { now: now(), email: EMAIL_OK.test(email) ? email : '', usedByEmail: c && EMAIL_OK.test(email) ? usedByEmail(c.code, email) : false, ordersByEmail: EMAIL_OK.test(email) ? ordersByEmail(email) : 0 } });
  return q;
}
const curOf = (c) => (CURS.includes(c) ? c : 'EUR');

function createOrder(body) {
  const s = settings();
  const lang = LANGS.includes(body.lang) ? body.lang : 'tr';
  const currency = curOf(body.currency);
  const rate = rateOf(currency, s);
  const c = body.customer || {};
  const customer = { name: str(c.name, 120), email: str(c.email, 160).toLowerCase(), phone: str(c.phone, 40), country: str(c.country, 2).toUpperCase(), city: str(c.city, 80), address: str(c.address, 300), zip: str(c.zip, 20) };
  if (!customer.name || !EMAIL_OK.test(customer.email) || !customer.phone || !COUNTRY_OK.test(customer.country) || !customer.city || !customer.address) return { error: 'invalid_customer' };
  if (!servedCountry(customer.country, s)) return { error: 'country_not_served' };
  if (!body.acceptTerms) return { error: 'terms_required' };
  if (!Array.isArray(body.items) || !body.items.length) return { error: 'empty' };
  db.exec('BEGIN IMMEDIATE');
  try {
    const lines = priceLines(body.items, currency, rate, { lock: true });
    const q = quoteFor({ ...body, customer }, lines, currency, rate, s);
    if (body.coupon && q.couponError) throw Object.assign(new Error('coupon'), { client: q.couponError.error, min_eur: q.couponError.min_eur });
    // ölçüye özel üretilen parça varsa müşterinin cayma istisnasını onaylaması zorunlu (Mesafeli Sözleşmeler Yön. md. 15/1-ç; AB 2011/83 md. 16/c)
    const customLines = lines.filter((l) => l.p.custom);
    if (customLines.length && !body.customAck) throw Object.assign(new Error('custom'), { client: 'custom_ack_required' });
    const items = lines.map((l) => ({ ...(l.p.custom ? { custom: true } : {}), id: l.p.id, name: l.p.tr_name, display: lang === 'tr' ? l.p.tr_name : (l.p.i18n[lang] || l.p.i18n.en || {}).name || l.p.tr_name, size: l.size, qty: l.qty, price_eur: l.unit_eur, price_cur: l.unit_cur, list_eur: l.list_eur, sale_pct: l.sale_pct }));
    const no = nextOrderNo();
    const access = cryptoToken();
    db.prepare(`INSERT INTO orders (no, created_at, lang, currency, rate, customer, items, total_eur, total_cur, status, paid_at, tracking, notes, access, subtotal_eur, subtotal_cur, discount_eur, discount_cur, shipping_eur, shipping_cur, coupon, duty)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Ödeme bekliyor', NULL, '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(no, now(), lang, currency, rate, JSON.stringify(customer), JSON.stringify(items), q.total_eur, q.total_cur, str(body.note, 500), access, q.subtotal_eur, q.subtotal_cur, q.discount_eur, q.discount_cur, q.shipping_eur, q.shipping_cur, q.coupon?.code || '', q.duty);
    const gift = body.gift?.wrap && occasionsOf(s).gift.enabled ? { wrap: true, note: str(body.gift.note, 300) } : null;
    if (gift) db.prepare('UPDATE orders SET gift = ? WHERE no = ?').run(JSON.stringify(gift), no);
    const custom = customLines.length ? { ack_at: now(), measure: str(body.measure, 800), lead_days: Math.max(...customLines.map((l) => l.p.lead_days || 0)) } : null;
    if (custom) db.prepare('UPDATE orders SET custom = ? WHERE no = ?').run(JSON.stringify(custom), no);
    if (q.coupon) { db.prepare('UPDATE coupons SET uses = uses + 1 WHERE code = ?').run(q.coupon.code); db.prepare('INSERT INTO coupon_uses (code, email, order_no, at) VALUES (?, ?, ?, ?)').run(q.coupon.code, customer.email, no, now()); }
    db.exec('COMMIT');
    const link = `${SITE_URL}/${lang}/order/${no}?k=${access}`;
    const m = (n) => money(n, currency);
    const list = items.map((i) => `${esc(i.display)} (${esc(i.size === 'ONE' ? '—' : i.size)}) × ${i.qty} — ${m(i.price_cur * i.qty)}`).join('<br>')
      + (q.discount_cur ? `<br>${esc(ui('discount', lang))} (${esc(q.coupon.code)}): −${m(q.discount_cur)}` : '')
      + `<br>${esc(ui('shippingFree', lang))}: ${q.shipping_cur ? m(q.shipping_cur) : esc(ui('free', lang))}`
      + (gift ? `<br>${esc(ui('giftWrap', lang))}: ${esc(ui('free', lang))}${gift.note ? ` — “${esc(gift.note)}”` : ''}` : '')
      + (custom ? `<br>${esc(ui('customH', lang))}${custom.lead_days ? ` — ${esc(ui('leadDays', lang, { d: custom.lead_days }))}` : ''}${custom.measure ? `<br>${esc(ui('measureH', lang))}: ${esc(custom.measure)}` : ''}` : '');
    mail(customer.email, mt('orderSubject', lang, { no }), mt('orderBody', lang, { name: esc(customer.name), no, items: list, total: m(q.total_cur), link: `<a href="${esc(link)}">${esc(link)}</a>` }), lang);
    mail(s.store.email, `Yeni sipariş ${no}`, `${esc(customer.name)}, ${esc(customer.city)} (${customer.country})<br>${list}<br>Toplam: ${money(q.total_eur, 'EUR')}${q.coupon ? `<br>Kupon: ${esc(q.coupon.code)}` : ''}`);
    // bir bedenin stoğu bittiyse yöneticiye haber ver
    const out = lines.filter((l) => l.left === 0);
    if (out.length) mail(s.store.email, `Stok bitti: ${out.map((l) => l.p.tr_name).join(', ')}`, out.map((l) => `${esc(l.p.tr_name)} — ${esc(l.size === 'ONE' ? 'tek beden' : l.size)} bedeni ${no} siparişiyle tükendi. Ürün sayfasında müşteriler "Gelince haber ver" talebi bırakabilir; stoğu artırdığınızda hepsine otomatik e-posta gider.`).join('<br>'));
    return { no, access };
  } catch (e) {
    db.exec('ROLLBACK');
    if (e.client) return { error: e.client, id: e.id, size: e.size, min_eur: e.min_eur };
    throw e;
  }
}
function restock(order) {
  for (const it of order.items) {
    const p = parseRow(db.prepare('SELECT * FROM products WHERE id = ?').get(it.id));
    if (!p) continue;
    const before = JSON.parse(JSON.stringify(p.sizes));
    const sz = p.sizes.find((x) => x.size === it.size);
    if (sz) sz.stock += it.qty; else p.sizes.push({ size: it.size, stock: it.qty });
    db.prepare('UPDATE products SET sizes = ?, updated_at = ? WHERE id = ?').run(JSON.stringify(p.sizes), now(), p.id);
    notifyRestock(p, before);
  }
  if (order.coupon) db.prepare('UPDATE coupons SET uses = MAX(0, uses - 1) WHERE code = ?').run(order.coupon), db.prepare('DELETE FROM coupon_uses WHERE code = ? AND order_no = ?').run(order.coupon, order.no);
}
/* "Gelince haber ver": bir beden 0'dan stoğa dönünce bekleyen herkese kendi dilinde bir kez e-posta gider. */
function notifyRestock(p, beforeSizes) {
  const was = Object.fromEntries((beforeSizes || []).map((x) => [x.size, x.stock]));
  for (const sz of p.sizes) {
    if (sz.stock <= 0 || (was[sz.size] ?? 0) > 0) continue;
    const subs = db.prepare('SELECT * FROM stock_alerts WHERE product_id = ? AND size = ? AND notified_at IS NULL').all(p.id, sz.size);
    for (const a of subs) {
      const name = a.lang === 'tr' ? p.tr_name : p.i18n[a.lang]?.name || p.tr_name;
      mail(a.email, mt('restockSubject', a.lang, { name }), mt('restockBody', a.lang, { name: esc(name), size: esc(sz.size === 'ONE' ? '—' : sz.size), link: esc(`${SITE_URL}/${a.lang}/p/${p.slug}`) }), a.lang);
      db.prepare('UPDATE stock_alerts SET notified_at = ? WHERE id = ?').run(now(), a.id);
    }
  }
  // bildirim gönderilen adresler 30 gün sonra silinir (veri en aza indirme)
  db.prepare("DELETE FROM stock_alerts WHERE notified_at IS NOT NULL AND notified_at < ?").run(new Date(Date.now() - 30 * 864e5).toISOString());
}
/* Ödeme alınınca: ayarlarda açıksa müşteriye kişiye özel teşekkür kuponu (tek kullanım, yalnız kendi e-postası). */
function issueReward(no) {
  const s = settings(), r = s.rewards || {};
  const o = parseOrder(db.prepare('SELECT * FROM orders WHERE no = ?').get(no));
  if (!o || !r.enabled || !(r.pct > 0) || o.reward) return;
  let code; do code = couponCode('VP'); while (db.prepare('SELECT 1 FROM coupons WHERE code = ?').get(code));
  const ends = new Date(Date.now() + (Number(r.days) || 90) * 864e5).toISOString();
  db.prepare(`INSERT INTO coupons (code, kind, value, min_eur, starts, ends, max_uses, per_email, first_order, on_sale, email, scope, note, source, active, created_at) VALUES (?, 'percent', ?, ?, '', ?, 1, 1, 0, 0, ?, '[]', ?, 'reward', 1, ?)`)
    .run(code, Math.round(r.pct), Math.max(0, Math.round(r.min_eur || 0)), ends, o.customer.email, `${no} siparişi teşekkürü`, now());
  db.prepare('UPDATE orders SET reward = ? WHERE no = ?').run(code, no);
  const until = new Date(ends).toLocaleDateString({ tr: 'tr-TR', en: 'en-GB', hr: 'hr-HR', ro: 'ro-RO' }[o.lang] || 'en-GB', { dateStyle: 'long' });
  mail(o.customer.email, mt('rewardSubject', o.lang, { pct: Math.round(r.pct) }), mt('rewardBody', o.lang, { name: esc(o.customer.name), no, code, pct: Math.round(r.pct), until, min: r.min_eur > 0 ? mt('rewardMin', o.lang, { min: money(conv(r.min_eur, o.currency, rateOf(o.currency, s)), o.currency) }) : '' }), o.lang);
}

/* ---------------- product validation (admin) ---------------- */
const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const IG = instagram({ db, UPLOADS, settings, saveSetting, now, slugify, str });
function cleanProduct(b, existing) {
  const i18n = {};
  for (const l of LANGS) { const x = (b.i18n || {})[l] || {}; i18n[l] = { name: str(x.name, 120), mat: str(x.mat, 120), desc: str(x.desc, 2000), color: str(x.color, 40) }; }
  const sizes = (Array.isArray(b.sizes) ? b.sizes : []).slice(0, 12).map((x) => ({ size: str(x.size, 10).toUpperCase() || 'ONE', stock: Math.max(0, Math.floor(Number(x.stock) || 0)) }));
  const out = {
    tr_name: str(b.tr_name, 120), tr_desc: str(b.tr_desc, 2000),
    salon: SALONS.includes(b.salon) ? b.salon : 'mink', type: TYPES.includes(b.type) ? b.type : 'coat',
    texture: b.texture === 'leather' ? 'leather' : 'fur', color: /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#6b4a36',
    price_eur: Math.max(0, Math.round(Number(b.price_eur) || 0)), sizes: sizes.length ? sizes : [{ size: 'ONE', stock: 0 }],
    is_new: b.is_new ? 1 : 0, featured: b.featured ? 1 : 0, active: b.active === false ? 0 : 1, i18n,
    images: (Array.isArray(b.images) ? b.images : []).filter((f) => /^[a-z0-9-]+\.(webp|jpg|png)$/.test(f)).slice(0, 10),
    origin: str(b.origin, 60) || 'Türkiye',
    vgroup: /^[a-z0-9-]{1,40}$/.test(String(b.vgroup || '')) ? String(b.vgroup) : '',
    custom: b.custom ? 1 : 0, lead_days: Math.max(0, Math.min(180, Math.round(Number(b.lead_days) || 0))),
  };
  out.also = [...new Set((Array.isArray(b.also) ? b.also : []).filter((x) => SALONS.includes(x) && x !== out.salon))];
  out.i18n.tr = { name: out.tr_name, mat: str((b.i18n || {}).tr?.mat, 120), desc: out.tr_desc, color: str((b.i18n || {}).tr?.color, 40) };
  if (!out.tr_name) return { error: 'Ürün adı gerekli.' };
  if (!out.price_eur && out.active) return { error: 'Yayındaki ürün için fiyat gerekli. Taslak olarak kaydetmek için "Mağazada yayında" işaretini kaldırın.' };
  let slug = slugify(b.slug || i18n.en.name || out.tr_name);
  if (!slug) slug = 'urun';
  let base = slug, n = 2;
  while (db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, existing || '')) slug = `${base}-${n++}`;
  out.slug = slug;
  return { product: out };
}

/* ---------------- router ---------------- */
async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  const isAdmin = p.startsWith('/api/admin/');
  if (m !== 'GET' && req.headers['x-vp'] !== '1') return fail(res, 403, 'csrf');

  // public
  if (p === '/api/catalog' && m === 'GET') return json(res, 200, catalog());
  if (p === '/api/orders' && m === 'POST') {
    if (saleOf().mode === 'showcase') return fail(res, 403, 'showcase');
    if (limited(req, 'order', 12, 3_600_000)) return fail(res, 429, 'rate_limited');
    const r = createOrder(await readBody(req, 100_000));
    return r.error ? json(res, 400, r) : json(res, 201, r);
  }
  // Sepet özeti (ödeme sayfası): kargo, kupon ve toplam sunucuda hesaplanır
  if (p === '/api/quote' && m === 'POST') {
    if (limited(req, 'quote', 120, 600_000)) return fail(res, 429, 'rate_limited');
    const b = await readBody(req, 50_000), s = settings(), currency = curOf(b.currency), rate = rateOf(currency, s);
    const cc = str(b.country, 2).toUpperCase();
    if (!servedCountry(cc, s)) return fail(res, 400, 'country_not_served');
    if (b.coupon && limited(req, 'coupon', 25, 600_000)) return fail(res, 429, 'rate_limited'); // kupon kodu tahminini zorlaştırır
    try {
      const lines = priceLines(b.items, currency, rate);
      const q = quoteFor(b, lines, currency, rate, s);
      return json(res, 200, { ...q, couponError: q.couponError ? { error: q.couponError.error, min_cur: q.couponError.min_eur ? conv(q.couponError.min_eur, currency, rate) : 0 } : null, lines: lines.map((l) => ({ id: l.p.id, size: l.size, unit_cur: l.unit_cur })) });
    } catch (e) { if (e.client) return json(res, 400, { error: e.client, id: e.id, size: e.size }); throw e; }
  }
  /* Müşteri hesabı ve favoriler */
  if (p === '/api/me' && m === 'GET') return json(res, 200, { ...meOut(userOf(req)), auth: AUTH }, { 'Cache-Control': 'no-store' });
  if (p === '/api/account/phone/start' && m === 'POST') {
    if (!AUTH.phone) return fail(res, 404, 'not_found');
    const b = await readBody(req, 5_000), phone = normPhone(b.phone), lang = LANGS.includes(b.lang) ? b.lang : 'tr';
    if (!phone) return fail(res, 400, 'invalid_phone');
    if (limited(req, 'sms', 6, 3_600_000) || limitedKey('sms|' + phone, 3, 900_000)) return fail(res, 429, 'rate_limited'); // SMS kötüye kullanımına karşı
    const code = String(crypto.randomInt(100000, 1000000));
    db.prepare('INSERT OR REPLACE INTO phone_codes (phone, hash, expires, tries) VALUES (?, ?, ?, 0)').run(phone, tokHash(phone + '|' + code), Date.now() + 600_000);
    try { await sendSms(phone, SMS_TEXT[lang].replace('{c}', code)); } catch (e) { console.error('sms', e.message); return fail(res, 502, 'sms_failed'); }
    return json(res, 200, { ok: true, phone, isNew: !db.prepare('SELECT id FROM users WHERE phone = ?').get(phone) });
  }
  if (p === '/api/account/phone/verify' && m === 'POST') {
    if (!AUTH.phone) return fail(res, 404, 'not_found');
    const b = await readBody(req, 20_000), phone = normPhone(b.phone), code = String(b.code || '').replace(/\D/g, ''), lang = LANGS.includes(b.lang) ? b.lang : 'tr';
    if (limited(req, 'smsv', 20, 900_000)) return fail(res, 429, 'rate_limited');
    const row = phone && db.prepare('SELECT * FROM phone_codes WHERE phone = ?').get(phone);
    if (!row || row.expires < Date.now() || row.tries >= 5) { if (row) db.prepare('DELETE FROM phone_codes WHERE phone = ?').run(phone); return fail(res, 400, 'code_expired'); }
    const ok = code.length === 6 && crypto.timingSafeEqual(Buffer.from(tokHash(phone + '|' + code), 'hex'), Buffer.from(row.hash, 'hex'));
    if (!ok) { db.prepare('UPDATE phone_codes SET tries = tries + 1 WHERE phone = ?').run(phone); return fail(res, 400, 'bad_code'); }
    let u = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
    if (!u) { const name = str(b.name, 80).trim(); if (!name) return fail(res, 400, 'name_required'); u = db.prepare('SELECT * FROM users WHERE id = ?').get(newUserRow({ email: 'tel:' + phone, name, lang, phone })); }
    db.prepare('DELETE FROM phone_codes WHERE phone = ?').run(phone);
    const favs = cleanFavs([...JSON.parse(u.favs || '[]'), ...(Array.isArray(b.favs) ? b.favs : [])]);
    db.prepare('UPDATE users SET favs = ? WHERE id = ?').run(JSON.stringify(favs), u.id);
    return json(res, 200, meOut({ ...u, favs: JSON.stringify(favs) }), { 'Set-Cookie': userSession(u.id) });
  }
  if (p === '/api/account/register' && m === 'POST') {
    if (limited(req, 'reg', 8, 3_600_000)) return fail(res, 429, 'rate_limited');
    const b = await readBody(req, 20_000), email = str(b.email, 160).toLowerCase().trim(), name = str(b.name, 80).trim();
    if (!EMAIL_OK.test(email)) return fail(res, 400, 'invalid_email');
    if (!name) return fail(res, 400, 'name_required');
    if (!pwValid(b.password)) return fail(res, 400, 'weak_password');
    if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) return fail(res, 409, 'email_taken');
    const salt = crypto.randomBytes(16).toString('hex'), lang = LANGS.includes(b.lang) ? b.lang : 'tr';
    const id = db.prepare('INSERT INTO users (email, name, salt, hash, lang, favs, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(email, name, salt, hashPw(b.password, salt), lang, JSON.stringify(cleanFavs(b.favs)), now()).lastInsertRowid;
    mail(email, mt('welcomeSubject', lang), mt('welcomeBody', lang, { name: name ? `, ${esc(String(name).split(' ')[0])}` : '', link: esc(`${SITE_URL}/${lang}/favorites`), shop: esc(`${SITE_URL}/${lang}/collection`) }), lang);
    return json(res, 201, meOut(db.prepare('SELECT * FROM users WHERE id = ?').get(id)), { 'Set-Cookie': userSession(id) });
  }
  if (p === '/api/account/login' && m === 'POST') {
    const b = await readBody(req, 20_000), email = str(b.email, 160).toLowerCase().trim();
    if (limited(req, 'ulogin', 12, 900_000) || limitedKey('uloginE|' + email, 8, 900_000)) return fail(res, 429, 'rate_limited'); // IP başına ve hesap başına deneme sınırı
    const u = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!pwOk(u, b.password)) return fail(res, 401, 'bad_login');
    const favs = cleanFavs([...JSON.parse(u.favs || '[]'), ...(Array.isArray(b.favs) ? b.favs : [])]); // bu cihazdaki favoriler hesaba katılır
    db.prepare('UPDATE users SET favs = ? WHERE id = ?').run(JSON.stringify(favs), u.id);
    return json(res, 200, meOut({ ...u, favs: JSON.stringify(favs) }), { 'Set-Cookie': userSession(u.id) });
  }
  if (p === '/api/account/logout' && m === 'POST') {
    const t = cookies(req).vp_u; if (t) db.prepare('DELETE FROM user_sessions WHERE token = ?').run(tokHash(t));
    return json(res, 200, { ok: true }, { 'Set-Cookie': USER_OUT });
  }
  if (p === '/api/account/forgot' && m === 'POST') {
    if (limited(req, 'forgot', 5, 3_600_000)) return fail(res, 429, 'rate_limited');
    const b = await readBody(req, 5_000), email = str(b.email, 160).toLowerCase().trim(), lang = LANGS.includes(b.lang) ? b.lang : 'tr';
    const u = EMAIL_OK.test(email) && db.prepare('SELECT id, name FROM users WHERE email = ?').get(email);
    if (u) {
      const tok = crypto.randomBytes(32).toString('hex');
      db.prepare('DELETE FROM pw_resets WHERE user_id = ? OR expires < ?').run(u.id, Date.now());
      db.prepare('INSERT INTO pw_resets (token, user_id, expires) VALUES (?, ?, ?)').run(tokHash(tok), u.id, Date.now() + 3_600_000);
      const link = `${SITE_URL}/${lang}/account?reset=${tok}`;
      mail(email, mt('resetSubject', lang), mt('resetBody', lang, { name: esc(u.name), link: `<a href="${esc(link)}">${esc(link)}</a>` }), lang);
    }
    return json(res, 200, { ok: true, mail: mailLive }); // hesap var mı yok mu belli edilmez; e-posta servisi kapalıysa müşteri WhatsApp'a yönlendirilir
  }
  if (p === '/api/account/reset' && m === 'POST') {
    if (limited(req, 'reset', 10, 3_600_000)) return fail(res, 429, 'rate_limited');
    const b = await readBody(req, 5_000), r = db.prepare('SELECT user_id, expires FROM pw_resets WHERE token = ?').get(tokHash(str(b.token, 100)));
    if (!r || r.expires < Date.now()) return fail(res, 400, 'reset_expired');
    if (!pwValid(b.password)) return fail(res, 400, 'weak_password');
    const salt = crypto.randomBytes(16).toString('hex');
    db.prepare('UPDATE users SET salt = ?, hash = ? WHERE id = ?').run(salt, hashPw(b.password, salt), r.user_id);
    db.prepare('DELETE FROM pw_resets WHERE user_id = ?').run(r.user_id); db.prepare('DELETE FROM user_sessions WHERE user_id = ?').run(r.user_id);
    return json(res, 200, meOut(db.prepare('SELECT * FROM users WHERE id = ?').get(r.user_id)), { 'Set-Cookie': userSession(r.user_id) });
  }
  if (p.startsWith('/api/account/')) {
    const u = userOf(req); if (!u) return fail(res, 401, 'login_required');
    if (p === '/api/account/favs' && m === 'PUT') { const b = await readBody(req, 20_000), favs = cleanFavs(b.favs); db.prepare('UPDATE users SET favs = ? WHERE id = ?').run(JSON.stringify(favs), u.id); return json(res, 200, { favs }); }
    if (p === '/api/account/profile' && m === 'PUT') { const b = await readBody(req, 5_000), name = str(b.name, 80).trim(); if (!name) return fail(res, 400, 'name_required'); db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, u.id); return json(res, 200, meOut({ ...u, name })); }
    if (p === '/api/account/password' && m === 'PUT') {
      if (limited(req, 'upw', 8, 900_000)) return fail(res, 429, 'rate_limited');
      const b = await readBody(req, 5_000), full = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);
      if (full.pw_set !== 0 && !pwOk(full, b.current)) return fail(res, 401, 'bad_password'); // Google/Apple/telefonla açılan hesap ilk şifresini mevcut şifre sormadan belirler
      if (!pwValid(b.next)) return fail(res, 400, 'weak_password');
      const salt = crypto.randomBytes(16).toString('hex'); db.prepare('UPDATE users SET salt = ?, hash = ?, pw_set = 1 WHERE id = ?').run(salt, hashPw(b.next, salt), u.id);
      db.prepare('DELETE FROM user_sessions WHERE user_id = ?').run(u.id); // diğer cihazlardaki oturumlar kapanır
      return json(res, 200, { ok: true }, { 'Set-Cookie': userSession(u.id) });
    }
    if (p === '/api/account/delete' && m === 'POST') { // KVKK / GDPR: hesap ve favoriler kalıcı silinir
      const b = await readBody(req, 5_000), full = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);
      if (full.pw_set !== 0 ? !pwOk(full, b.password) : b.confirm !== true) return fail(res, 401, 'bad_password');
      db.prepare('DELETE FROM user_sessions WHERE user_id = ?').run(u.id); db.prepare('DELETE FROM pw_resets WHERE user_id = ?').run(u.id); db.prepare('DELETE FROM users WHERE id = ?').run(u.id);
      return json(res, 200, { ok: true }, { 'Set-Cookie': USER_OUT });
    }
    return fail(res, 404, 'not_found');
  }
  // Gelince haber ver
  /* Çerezsiz ziyaret sayacı: kimlik, çerez ya da IP saklanmaz. Günlük sayfa görüntüleme (yol başına), günlük ziyaretçi
     (aynı IP+tarayıcı o gün bir kez; yalnız bellekte, tuzlu özet olarak, gün değişince silinir) ve gelinen site (yalnız alan adı). */
  if (p === '/api/hit' && m === 'POST') {
    if (limited(req, 'hit', 300, 600_000)) return send(res, 204, '');
    const b = await readBody(req, 2_000).catch(() => ({})), day = new Date(Date.now() + TRT).toISOString().slice(0, 10); // İstanbul günü
    const path0 = String(b.p || '').slice(0, 120).replace(/[?#].*$/, '').replace(/^\/(tr|en|hr|ro)(?=\/|$)/, '') || '/';
    if (!/^\/[a-z0-9\/-]*$/.test(path0) || /^\/(checkout|order\/|withdraw)/.test(path0)) return send(res, 204, '');
    db.prepare('INSERT INTO visits (day, path, n) VALUES (?, ?, 1) ON CONFLICT(day, path) DO UPDATE SET n = n + 1').run(day, path0);
    if (VSALT.day !== day) { VSALT.day = day; VSALT.salt = crypto.randomBytes(16).toString('hex'); VSALT.seen = new Set(); }
    const vk = crypto.createHash('sha256').update(VSALT.salt + ipOf(req) + (req.headers['user-agent'] || '')).digest('base64').slice(0, 16);
    if (!VSALT.seen.has(vk)) {
      VSALT.seen.add(vk); const mob = /Mobi|Android|iPhone/i.test(req.headers['user-agent'] || '') ? 1 : 0;
      db.prepare('INSERT INTO visitors (day, n, mobile) VALUES (?, 1, ?) ON CONFLICT(day) DO UPDATE SET n = n + 1, mobile = mobile + excluded.mobile').run(day, mob);
      let host = ''; try { host = b.r ? new URL(String(b.r)).hostname.replace(/^www\./, '').slice(0, 80) : ''; } catch {}
      const own = (() => { try { return new URL(SITE_URL || 'http://x').hostname.replace(/^www\./, ''); } catch { return ''; } })();
      if (host && host !== own && host !== String(req.headers.host || '').split(':')[0]) db.prepare('INSERT INTO referrers (day, host, n) VALUES (?, ?, 1) ON CONFLICT(day, host) DO UPDATE SET n = n + 1').run(day, host);
    }
    return send(res, 204, '');
  }
  if (p === '/api/search-log' && m === 'POST') {
    if (limited(req, 'srch', 40, 600_000)) return json(res, 200, { ok: true }); // sessizce yok say
    const b = await readBody(req, 2_000), term = normTerm(b.q), lang = LANGS.includes(b.lang) ? b.lang : 'tr', hits = Math.max(0, Math.min(999, Number(b.hits) || 0));
    if (term.length < 2 || term.split(' ').length > 5) return json(res, 200, { ok: true });
    const k = `${ipOf(req)}|${lang}|${term}`, t0 = Date.now();
    if (SEEN.get(k) > t0 - 3_600_000) return json(res, 200, { ok: true });
    SEEN.set(k, t0); if (SEEN.size > 20000) for (const [kk, v] of SEEN) if (v < t0 - 3_600_000) SEEN.delete(kk);
    db.prepare('INSERT INTO searches (term, lang, n, zero, hits, last_at) VALUES (?, ?, 1, ?, ?, ?) ON CONFLICT(term, lang) DO UPDATE SET n = n + 1, zero = zero + excluded.zero, hits = excluded.hits, last_at = excluded.last_at').run(term, lang, hits ? 0 : 1, hits, now());
    return json(res, 200, { ok: true });
  }
  if (p === '/api/stock-alerts' && m === 'POST') {
    if (limited(req, 'alert', 10, 3_600_000)) return fail(res, 429, 'rate_limited');
    const b = await readBody(req, 5_000), email = str(b.email, 160).toLowerCase(), lang = LANGS.includes(b.lang) ? b.lang : 'tr';
    if (!EMAIL_OK.test(email)) return fail(res, 400, 'invalid_email');
    const pr = parseRow(db.prepare('SELECT * FROM products WHERE id = ? AND active = 1').get(str(b.id, 40)));
    const sz = pr && pr.sizes.find((x) => x.size === str(b.size, 10));
    if (!sz) return fail(res, 404, 'not_found');
    if (sz.stock > 0) return fail(res, 400, 'in_stock');
    if (!db.prepare('SELECT 1 FROM stock_alerts WHERE product_id = ? AND size = ? AND email = ? AND notified_at IS NULL').get(pr.id, sz.size, email))
      db.prepare('INSERT INTO stock_alerts (product_id, size, email, lang, created_at) VALUES (?, ?, ?, ?, ?)').run(pr.id, sz.size, email, lang, now());
    return json(res, 201, { ok: true });
  }
  let mm;
  if ((mm = p.match(/^\/api\/orders\/(VP-\d+)$/)) && m === 'GET') {
    const row = db.prepare('SELECT * FROM orders WHERE no = ?').get(mm[1]);
    const k = url.searchParams.get('k') || '';
    if (!row || !k || k.length !== row.access.length || !crypto.timingSafeEqual(Buffer.from(k), Buffer.from(row.access))) return fail(res, 404, 'not_found');
    const o = parseOrder(row);
    return json(res, 200, { no: o.no, created_at: o.created_at, currency: o.currency, items: o.items.map(({ id, display, size, qty, price_cur }) => ({ id, display, size, qty, price_cur })), subtotal_cur: o.subtotal_cur, discount_cur: o.discount_cur, shipping_cur: o.shipping_cur, coupon: o.coupon, duty: o.duty, total_cur: o.total_cur, status: o.status, paid: !!o.paid_at, tracking: o.tracking, customer: { name: o.customer.name, city: o.customer.city, country: o.customer.country } });
  }
  if ((mm = p.match(/^\/api\/orders\/(VP-\d+)\/pay$/)) && m === 'POST') {
    const b = await readBody(req, 10_000);
    const row = db.prepare('SELECT * FROM orders WHERE no = ?').get(mm[1]);
    if (!row || row.access !== b.k) return fail(res, 404, 'not_found');
    if ((settings().payment?.provider || 'demo') !== 'demo') return fail(res, 400, 'provider_not_configured');
    if (row.paid_at) return json(res, 200, { ok: true });
    if (row.status === 'İptal') return fail(res, 400, 'cancelled');
    db.prepare("UPDATE orders SET paid_at = ?, status = 'Hazırlanıyor' WHERE no = ?").run(now(), row.no);
    const o = parseOrder(row);
    mail(o.customer.email, mt('paidSubject', o.lang, { no: o.no }), mt('paidBody', o.lang, { name: esc(o.customer.name), no: o.no, days: settings().shipping?.days || '3–6' }), o.lang);
    issueReward(o.no);
    return json(res, 200, { ok: true });
  }
  if (p === '/api/withdrawals' && m === 'POST') {
    if (limited(req, 'wd', 10, 3_600_000)) return fail(res, 429, 'rate_limited');
    const b = await readBody(req, 20_000);
    const no = str(b.order_no, 20).toUpperCase(), email = str(b.email, 160).toLowerCase(), name = str(b.name, 120);
    if (!/^VP-\d+$/.test(no) || !EMAIL_OK.test(email) || !name) return fail(res, 400, 'invalid');
    const row = db.prepare('SELECT * FROM orders WHERE no = ?').get(no);
    if (!row || JSON.parse(row.customer).email !== email) return fail(res, 404, 'order_not_found');
    const created = now();
    const info = db.prepare('INSERT INTO withdrawals (order_no, email, name, items, message, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(no, email, name, str(b.items, 1000), str(b.message, 2000), created);
    const o = parseOrder(row);
    const content = `${esc(name)}<br>${esc(no)}<br>${esc(str(b.items, 1000) || '—')}<br>${esc(str(b.message, 2000))}`;
    mail(email, mt('wdSubject', o.lang, { no }), mt('wdBody', o.lang, { name: esc(name), no, when: created.replace('T', ' ').slice(0, 19), content }), o.lang);
    mail(settings().store.email, `Cayma talebi: ${no}`, content);
    return json(res, 201, { id: Number(info.lastInsertRowid), created_at: created });
  }

  if (!isAdmin) return fail(res, 404, 'not_found');

  // admin auth
  const hasAdmin = !!db.prepare('SELECT id FROM admin WHERE id = 1').get();
  if (p === '/api/admin/state' && m === 'GET') return json(res, 200, { setup: !hasAdmin, authed: authed(req) });
  if (p === '/api/admin/setup' && m === 'POST') {
    if (hasAdmin) return fail(res, 400, 'already_setup');
    const b = await readBody(req, 10_000);
    const pw = String(b.password || '');
    if (pw.length < 10) return fail(res, 400, 'Şifre en az 10 karakter olmalı.');
    const salt = crypto.randomBytes(16).toString('hex');
    db.prepare('INSERT INTO admin (id, salt, hash) VALUES (1, ?, ?)').run(salt, hashPw(pw, salt));
    return json(res, 200, { ok: true }, { 'Set-Cookie': newSession(res) });
  }
  if (p === '/api/admin/login' && m === 'POST') {
    const ip = ipOf(req);
    const a = attempts.get(ip) || { n: 0, t: Date.now() };
    if (Date.now() - a.t > 10 * 60_000) { a.n = 0; a.t = Date.now(); }
    if (a.n >= 6) return fail(res, 429, 'Çok fazla deneme. 10 dakika sonra tekrar deneyin.');
    const b = await readBody(req, 10_000);
    const row = db.prepare('SELECT salt, hash FROM admin WHERE id = 1').get();
    const ok = row && crypto.timingSafeEqual(Buffer.from(hashPw(String(b.password || ''), row.salt), 'hex'), Buffer.from(row.hash, 'hex'));
    if (!ok) { a.n++; attempts.set(ip, a); return fail(res, 401, 'Şifre hatalı.'); }
    attempts.delete(ip);
    return json(res, 200, { ok: true }, { 'Set-Cookie': newSession(res) });
  }
  if (p === '/api/admin/logout' && m === 'POST') {
    const t = cookies(req).vp_admin; if (t) db.prepare('DELETE FROM sessions WHERE token = ?').run(t);
    return json(res, 200, { ok: true }, { 'Set-Cookie': 'vp_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
  }
  if (!authed(req)) return fail(res, 401, 'auth');

  // şifre değiştirme: mevcut şifre doğrulanır (aynı deneme sınırıyla), yeni şifre en az 10 karakter; diğer tüm oturumlar kapanır
  if (p === '/api/admin/password' && m === 'PUT') {
    const ip = ipOf(req), a = attempts.get(ip) || { n: 0, t: Date.now() };
    if (Date.now() - a.t > 10 * 60_000) { a.n = 0; a.t = Date.now(); }
    if (a.n >= 6) return fail(res, 429, 'Çok fazla deneme. 10 dakika sonra tekrar deneyin.');
    const b = await readBody(req, 10_000), cur = String(b.current || ''), nx = String(b.next || '');
    const row = db.prepare('SELECT salt, hash FROM admin WHERE id = 1').get();
    const ok = row && crypto.timingSafeEqual(Buffer.from(hashPw(cur, row.salt), 'hex'), Buffer.from(row.hash, 'hex'));
    if (!ok) { a.n++; attempts.set(ip, a); return fail(res, 400, 'Mevcut şifre hatalı.'); }
    if (nx.length < 10) return fail(res, 400, 'Yeni şifre en az 10 karakter olmalı.');
    if (nx.length > 200) return fail(res, 400, 'Yeni şifre çok uzun.');
    if (nx === cur) return fail(res, 400, 'Yeni şifre mevcut şifreyle aynı olamaz.');
    const salt = crypto.randomBytes(16).toString('hex');
    db.prepare('UPDATE admin SET salt = ?, hash = ? WHERE id = 1').run(salt, hashPw(nx, salt));
    db.prepare('DELETE FROM sessions').run(); // diğer cihazlardaki oturumlar da kapanır
    return json(res, 200, { ok: true }, { 'Set-Cookie': newSession(res) });
  }
  if (p === '/api/admin/search-term' && m === 'PUT') {
    const b = await readBody(req, 2_000), term = normTerm(b.term), lang = LANGS.includes(b.lang) ? b.lang : 'tr';
    if (b.remove) db.prepare('DELETE FROM searches WHERE term = ? AND lang = ?').run(term, lang);
    else db.prepare('UPDATE searches SET hidden = ? WHERE term = ? AND lang = ?').run(b.hidden ? 1 : 0, term, lang);
    return json(res, 200, { ok: true });
  }
  if (p === '/api/admin/data' && m === 'GET') {
    return json(res, 200, {
      products: db.prepare('SELECT * FROM products ORDER BY sort, created_at').all().map(parseRow),
      orders: db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all().map(parseOrder),
      withdrawals: db.prepare('SELECT * FROM withdrawals ORDER BY created_at DESC').all(),
      outbox: db.prepare('SELECT * FROM outbox ORDER BY id DESC LIMIT 200').all(),
      campaigns: (() => { const o = occasionNow(); return campaignsRaw().map((c) => ({ ...c, occ: o?.campaign === String(c.id) ? o.id : '' })); })(),
      occasions: { ...occasionsOf(), now: occasionNow()?.id || '', next: Object.fromEntries(OCC_IDS.map((k) => [k, occAutoRange(k)])) },
      salonOrder: settings().salonOrder || {},
      backups: { list: backupList(), mail: !!(mailLive && EMAIL_OK.test((process.env.BACKUP_EMAIL || '').trim())), to: (process.env.BACKUP_EMAIL || '').trim() },
      stats: (() => {
        const since = new Date(Date.now() + TRT - 29 * 864e5).toISOString().slice(0, 10), prev = new Date(Date.now() + TRT - 59 * 864e5).toISOString().slice(0, 10);
        const days = db.prepare('SELECT day, n, mobile FROM visitors WHERE day >= ? ORDER BY day').all(since);
        const pv = db.prepare('SELECT SUM(n) AS n FROM visits WHERE day >= ?').get(since)?.n || 0;
        const prevV = db.prepare('SELECT SUM(n) AS n FROM visitors WHERE day >= ? AND day < ?').get(prev, since)?.n || 0;
        const top = db.prepare("SELECT path, SUM(n) AS n FROM visits WHERE day >= ? AND path LIKE '/p/%' GROUP BY path ORDER BY n DESC LIMIT 6").all(since);
        const refs = db.prepare('SELECT host, SUM(n) AS n FROM referrers WHERE day >= ? GROUP BY host ORDER BY n DESC LIMIT 6').all(since);
        return { days, pv, prevV, top, refs };
      })(),
      coupons: db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all().map(parseCoupon),
      alerts: db.prepare('SELECT * FROM stock_alerts ORDER BY created_at DESC').all(),
      searches: db.prepare('SELECT * FROM searches ORDER BY n DESC, last_at DESC LIMIT 60').all(),
      accounts: (() => { // üyeler (şifre/tuz gönderilmez) ve en çok favorilenen ürünler
        const rows = db.prepare('SELECT name, email, favs, created_at FROM users ORDER BY id DESC').all(), cnt = new Map();
        rows.forEach((u) => JSON.parse(u.favs || '[]').forEach((id) => cnt.set(id, (cnt.get(id) || 0) + 1)));
        return { n: rows.length, users: rows.slice(0, 50).map((u) => ({ name: u.name, email: u.email, created_at: u.created_at, favs: JSON.parse(u.favs || '[]').length })), favTop: [...cnt].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, n]) => ({ id, n })) };
      })(),
      mail: mailInfo(),
      cutout: cutoutInfo(),
      translate: translateInfo(),
      fx: fxOf(),
      geo: { all: COUNTRIES, eu: EU, europe: EUROPE },
      settings: IG.maskSettings(settings()),
    });
  }
  /* Kampanyalar: belirli tarihlerde otomatik indirimli fiyat (tüm ürünler / salon / tür / seçili ürünler) */
  const cleanCampaign = (b) => {
    const tg = b.target || {}, type = ['all', 'salon', 'type', 'products'].includes(tg.type) ? tg.type : 'all';
    const x = { name: str(b.name, 80), pct: Math.max(1, Math.min(90, Math.round(Number(b.pct) || 0))), target: JSON.stringify({ type, salons: (tg.salons || []).filter((v) => SALONS.includes(v)), types: (tg.types || []).filter((v) => TYPES.includes(v)), ids: (tg.ids || []).map((v) => str(v, 40)).slice(0, 200) }), title: JSON.stringify(Object.fromEntries(LANGS.map((l) => [l, str((b.title || {})[l], 80)]))), starts: dtIso(b.starts), ends: dtIso(b.ends), active: b.active === false ? 0 : 1, banner: b.banner === false ? 0 : 1 };
    if (!x.name) return { error: 'Kampanya adı gerekli.' };
    if (!(Number(b.pct) >= 1 && Number(b.pct) <= 90)) return { error: 'İndirim oranı 1 ile 90 arasında olmalı.' };
    if (x.starts && x.ends && x.ends <= x.starts) return { error: 'Bitiş tarihi başlangıçtan sonra olmalı.' };
    return { x };
  };
  if (p === '/api/admin/campaigns' && m === 'POST') {
    const r = cleanCampaign(await readBody(req, 50_000)); if (r.error) return fail(res, 400, r.error);
    const x = r.x; db.prepare('INSERT INTO campaigns (name, pct, target, title, starts, ends, active, banner, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(x.name, x.pct, x.target, x.title, x.starts, x.ends, x.active, x.banner, now());
    return json(res, 201, { ok: true });
  }
  if ((mm = p.match(/^\/api\/admin\/campaigns\/(\d+)$/))) {
    if (m === 'DELETE') { db.prepare('DELETE FROM campaigns WHERE id = ?').run(Number(mm[1])); return json(res, 200, { ok: true }); }
    if (m === 'PUT') { const r = cleanCampaign(await readBody(req, 50_000)); if (r.error) return fail(res, 400, r.error); const x = r.x; db.prepare('UPDATE campaigns SET name=?, pct=?, target=?, title=?, starts=?, ends=?, active=?, banner=? WHERE id=?').run(x.name, x.pct, x.target, x.title, x.starts, x.ends, x.active, x.banner, Number(mm[1])); return json(res, 200, { ok: true }); }
  }
  /* Kuponlar: kod, yüzde / tutar / ücretsiz kargo, tarih, kullanım sınırı, kişiye özel */
  const cleanCoupon = (b) => {
    const kind = ['percent', 'amount', 'ship'].includes(b.kind) ? b.kind : 'percent';
    const code = str(b.code, 40).toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const x = { code, kind, value: kind === 'ship' ? 0 : Math.max(0, Math.round(Number(b.value) || 0)), min_eur: Math.max(0, Math.round(Number(b.min_eur) || 0)), starts: dtIso(b.starts), ends: dtIso(b.ends), max_uses: Math.max(0, Math.round(Number(b.max_uses) || 0)), per_email: b.per_email === false ? 0 : 1, first_order: b.first_order ? 1 : 0, on_sale: b.on_sale ? 1 : 0, email: str(b.email, 160).toLowerCase(), scope: JSON.stringify((b.scope || []).filter((v) => SALONS.includes(v))), note: str(b.note, 200), active: b.active === false ? 0 : 1 };
    if (x.code && x.code.length < 4) return { error: 'Kod en az 4 karakter olmalı (harf, rakam, tire).' };
    if (kind === 'percent' && !(x.value >= 1 && x.value <= 90)) return { error: 'Yüzde 1 ile 90 arasında olmalı.' };
    if (kind === 'amount' && !(x.value >= 1)) return { error: 'İndirim tutarı (EUR) gerekli.' };
    if (x.email && !EMAIL_OK.test(x.email)) return { error: 'E-posta adresi geçersiz.' };
    return { x };
  };
  if (p === '/api/admin/coupons' && m === 'POST') {
    const b = await readBody(req, 20_000), r = cleanCoupon(b); if (r.error) return fail(res, 400, r.error);
    const x = r.x; if (!x.code) do x.code = couponCode('VP'); while (db.prepare('SELECT 1 FROM coupons WHERE code = ?').get(x.code));
    if (db.prepare('SELECT 1 FROM coupons WHERE code = ?').get(x.code)) return fail(res, 400, 'Bu kod zaten var.');
    db.prepare('INSERT INTO coupons (code, kind, value, min_eur, starts, ends, max_uses, per_email, first_order, on_sale, email, scope, note, source, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(x.code, x.kind, x.value, x.min_eur, x.starts, x.ends, x.max_uses, x.per_email, x.first_order, x.on_sale, x.email, x.scope, x.note, b.order ? 'order' : 'admin', x.active, now());
    // kişiye özel kupon: istenirse müşteriye kendi dilinde e-posta
    if (b.send && x.email) {
      const last = db.prepare("SELECT * FROM orders WHERE json_extract(customer, '$.email') = ? ORDER BY created_at DESC LIMIT 1").get(x.email);
      const o = last && parseOrder(last), lg = o?.lang || 'tr', cur = o?.currency || 'EUR', rt = rateOf(cur, settings());
      const what = x.kind === 'percent' ? `%${x.value}`.replace(/^%(\d+)$/, lg === 'tr' ? '%$1' : '$1%') : x.kind === 'amount' ? money(conv(x.value, cur, rt), cur) : ui('freeShip', lg);
      const until = x.ends ? ` · ${ui('until', lg)} ${new Date(x.ends).toLocaleDateString(LOCALE[lg].replace('_', '-'), { dateStyle: 'long' })}` : '';
      mail(x.email, mt('couponSubject', lg), mt('couponBody', lg, { name: esc(o?.customer.name || ''), code: x.code, what: esc(`${ui('discount', lg)}: ${what}`), until: esc(until) }), lg);
    }
    return json(res, 201, { code: x.code });
  }
  if ((mm = p.match(/^\/api\/admin\/coupons\/([A-Z0-9-]+)$/))) {
    if (m === 'DELETE') { db.prepare('DELETE FROM coupons WHERE code = ?').run(mm[1]); return json(res, 200, { ok: true }); }
    if (m === 'PUT') { const b = await readBody(req, 5_000); db.prepare('UPDATE coupons SET active = ? WHERE code = ?').run(b.active ? 1 : 0, mm[1]); return json(res, 200, { ok: true }); }
  }
  if ((mm = p.match(/^\/api\/admin\/stock-alerts\/(\d+)$/)) && m === 'DELETE') { db.prepare('DELETE FROM stock_alerts WHERE id = ?').run(Number(mm[1])); return json(res, 200, { ok: true }); }
  // Siparişleri Excel / muhasebe için CSV olarak indir (Türkçe Excel ';' ayırıcı kullanır)
  if (p === '/api/admin/orders.csv' && m === 'GET') {
    const q = (v) => { let x = String(v ?? ''); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return `"${x.replace(/"/g, '""')}"`; }; // Excel formül enjeksiyonuna karşı
    const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all().map(parseOrder).map((o) => [o.no, o.created_at.slice(0, 16).replace('T', ' '), o.status, o.paid_at ? o.paid_at.slice(0, 16).replace('T', ' ') : '', o.customer.name, o.customer.email, o.customer.phone, o.customer.country, o.customer.city, o.customer.zip, o.customer.address, o.items.map((i) => `${i.name} (${i.size}) x${i.qty}`).join(' | '), o.currency, o.subtotal_cur, o.discount_cur, o.shipping_cur, o.total_cur, o.total_eur, o.coupon, o.duty, o.tracking].map(q).join(';'));
    const head = ['Sipariş', 'Tarih', 'Durum', 'Ödeme', 'Ad', 'E-posta', 'Telefon', 'Ülke', 'Şehir', 'Posta kodu', 'Adres', 'Ürünler', 'Para', 'Ara toplam', 'İndirim', 'Kargo', 'Toplam', 'Toplam EUR', 'Kupon', 'Vergi', 'Takip'].map(q).join(';');
    return send(res, 200, '\uFEFF' + [head, ...rows].join('\r\n'), { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="vizyon-pelle-siparisler-${now().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' });
  }
  if (p === '/api/admin/products' && m === 'POST') {
    const r = cleanProduct(await readBody(req, 200_000));
    if (r.error) return fail(res, 400, r.error);
    const id = 'p' + crypto.randomBytes(5).toString('hex'), x = r.product, t = now();
    const sort = (db.prepare('SELECT MIN(sort) AS s FROM products').get().s ?? 0) - 1;
    db.prepare(`INSERT INTO products (id, slug, salon, type, texture, color, price_eur, sizes, is_new, featured, active, sort, tr_name, tr_desc, i18n, images, care, origin, created_at, updated_at, also, vgroup, custom, lead_days)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', ?, ?, ?, ?, ?, ?, ?)`).run(id, x.slug, x.salon, x.type, x.texture, x.color, x.price_eur, JSON.stringify(x.sizes), x.is_new, x.featured, x.active, sort, x.tr_name, x.tr_desc, JSON.stringify(x.i18n), JSON.stringify(x.images), x.origin, t, t, JSON.stringify(x.also), x.vgroup, x.custom, x.lead_days);
    return json(res, 201, { id });
  }
  if ((mm = p.match(/^\/api\/admin\/products\/([a-z0-9]+)$/))) {
    const ex = db.prepare('SELECT * FROM products WHERE id = ?').get(mm[1]);
    if (!ex) return fail(res, 404, 'not_found');
    if (m === 'PUT') {
      const r = cleanProduct(await readBody(req, 200_000), mm[1]);
      if (r.error) return fail(res, 400, r.error);
      const x = r.product;
      const removed = JSON.parse(ex.images).filter((f) => !x.images.includes(f)), before = JSON.parse(ex.sizes);
      // adres değiştiyse eski adres kaydedilir: eski bağlantılar ve Google'daki kayıt yeni sayfaya kalıcı yönlenir
      if (ex.slug !== x.slug) { db.prepare('INSERT OR REPLACE INTO slug_history (slug, product_id, at) VALUES (?, ?, ?)').run(ex.slug, mm[1], now()); db.prepare('DELETE FROM slug_history WHERE slug = ?').run(x.slug); }
      db.prepare(`UPDATE products SET slug=?, salon=?, type=?, texture=?, color=?, price_eur=?, sizes=?, is_new=?, featured=?, active=?, tr_name=?, tr_desc=?, i18n=?, images=?, origin=?, also=?, vgroup=?, custom=?, lead_days=?, updated_at=? WHERE id=?`)
        .run(x.slug, x.salon, x.type, x.texture, x.color, x.price_eur, JSON.stringify(x.sizes), x.is_new, x.featured, x.active, x.tr_name, x.tr_desc, JSON.stringify(x.i18n), JSON.stringify(x.images), x.origin, JSON.stringify(x.also), x.vgroup, x.custom, x.lead_days, now(), mm[1]);
      removed.forEach(rmUpload);
      if (x.active) notifyRestock({ ...parseRow(db.prepare('SELECT * FROM products WHERE id = ?').get(mm[1])) }, before);
      return json(res, 200, { ok: true });
    }
    if (m === 'DELETE') {
      db.prepare('DELETE FROM products WHERE id = ?').run(mm[1]);
      JSON.parse(ex.images).forEach(rmUpload);
      db.prepare('DELETE FROM stock_alerts WHERE product_id = ?').run(mm[1]);
      return json(res, 200, { ok: true });
    }
  }
  // salon içi sıra: her salonun kendi sırası (bir ürün iki salondaysa birindeki sıra diğerini etkilemez)
  // üyenin şifresini unutması (e-posta servisi yokken): mağaza sahibi 1 saatlik yenileme bağlantısı üretip WhatsApp'tan gönderir
  if (p === '/api/admin/user-reset' && m === 'POST') {
    const b = await readBody(req, 5_000), u = db.prepare('SELECT id, lang FROM users WHERE email = ?').get(str(b.email, 160).toLowerCase().trim());
    if (!u) return fail(res, 404, 'Üye bulunamadı.');
    const tok = crypto.randomBytes(32).toString('hex');
    db.prepare('DELETE FROM pw_resets WHERE user_id = ? OR expires < ?').run(u.id, Date.now());
    db.prepare('INSERT INTO pw_resets (token, user_id, expires) VALUES (?, ?, ?)').run(tokHash(tok), u.id, Date.now() + 3_600_000);
    return json(res, 200, { link: `${SITE_URL || siteBase(req)}/${u.lang || 'tr'}/account?reset=${tok}` });
  }
  // Stok fotoğraf içe aktarma: yalnız Unsplash görsel sunucusundan (Unsplash Lisansı: ticari kullanım serbest). Sunucu indirir, WEBP büyük + küçük sürüm yazar.
  if (p === '/api/admin/import-image' && m === 'POST') {
    if (limited(req, 'import', 40, 3_600_000)) return fail(res, 429, 'Çok fazla istek.');
    const b = await readBody(req, 5_000), mu = /^https:\/\/images\.unsplash\.com\/(photo-[a-z0-9-]{6,80})(?:\?.*)?$/i.exec(str(b.url, 600));
    if (!mu) return fail(res, 400, 'Yalnız images.unsplash.com/photo-… adresleri kabul edilir.');
    const get = async (w, q) => { const r = await fetch(`https://images.unsplash.com/${mu[1]}?w=${w}&q=${q}&fm=webp&fit=max`, { redirect: 'follow' }); if (!r.ok || !/^image\/webp/.test(r.headers.get('content-type') || '')) throw new Error('indirilemedi'); const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 6_000_000 || !imageOk(buf, 'webp')) throw new Error('geçersiz'); return buf; };
    try {
      const big = await get(1800, 80), small = await get(640, 72), base = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
      fs.writeFileSync(path.join(UPLOADS, base + '.webp'), big); fs.writeFileSync(path.join(UPLOADS, base + '-s.webp'), small);
      return json(res, 201, { file: base + '.webp' });
    } catch (e) { return fail(res, 502, 'Görsel indirilemedi: ' + e.message); }
  }
  if (p === '/api/admin/decor' && m === 'PUT') {
    const b = await readBody(req, 10_000), cur = settings().decor || {}, next = {};
    for (const [g, ks] of Object.entries(DECOR_KEYS)) { next[g] = { ...(cur[g] || {}) }; for (const k of ks) { const v = b?.[g]?.[k]; if (v === null || v === '') delete next[g][k]; else if (typeof v === 'string' && /^[a-z0-9-]+\.(webp|jpg|png)$/.test(v) && fs.existsSync(path.join(UPLOADS, v))) next[g][k] = v; } }
    saveSetting('decor', next);
    return json(res, 200, { decor: decorOf() });
  }
  if (p === '/api/admin/salon-order' && m === 'PUT') {
    const b = await readBody(req, 50_000);
    if (!SALONS.includes(b.salon)) return fail(res, 400, 'Salon geçersiz.');
    const ids = new Set(db.prepare('SELECT id FROM products').all().map((r) => String(r.id)));
    const cur = settings().salonOrder || {};
    cur[b.salon] = [...new Set((Array.isArray(b.ids) ? b.ids : []).map(String).filter((k) => ids.has(k)))];
    saveSetting('salonOrder', cur);
    return json(res, 200, { ok: true });
  }
  if (p === '/api/admin/reorder' && m === 'POST') {
    const b = await readBody(req, 50_000);
    const upd = db.prepare('UPDATE products SET sort = ?, salon = COALESCE(?, salon) WHERE id = ?');
    const updAlso = db.prepare('UPDATE products SET also = ? WHERE id = ?');
    (Array.isArray(b.items) ? b.items : []).forEach((it, i) => {
      const sal = SALONS.includes(it.salon) ? it.salon : null;
      upd.run(i, sal, String(it.id));
      // ek salonlar (ürün asıl salonundan başka salonlarda da görünür); asıl salon listede tutulmaz
      if (Array.isArray(it.also)) { const prim = sal || db.prepare('SELECT salon FROM products WHERE id = ?').get(String(it.id))?.salon; updAlso.run(JSON.stringify([...new Set(it.also.filter((x) => SALONS.includes(x) && x !== prim))]), String(it.id)); }
    });
    return json(res, 200, { ok: true });
  }
  if (p === '/api/admin/upload' && m === 'POST') {
    const b = await readBody(req, 48_000_000);
    const mt2 = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.dataUrl || ''));
    if (!mt2) return fail(res, 400, 'Desteklenmeyen görsel. WEBP, JPG veya PNG yükleyin.');
    const buf = Buffer.from(mt2[2], 'base64');
    if (buf.length > 8_000_000) return fail(res, 413, 'Görsel çok büyük.');
    if (!imageOk(buf, mt2[1])) return fail(res, 400, 'Dosya içeriği bir görsel değil.');
    const ext = mt2[1] === 'jpeg' ? 'jpg' : mt2[1];
    // cut: arka planı temizlenmiş ve standart tuvale oturtulmuş görsel (şeffaf WEBP/PNG) → adı "-cut" ile biter, sitede askıyla gösterilir
    const cut = b.cut === true && (ext === 'webp' || ext === 'png');
    const base = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}${cut ? '-cut' : ''}`, name = `${base}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS, name), buf);
    // tarayıcıda hazırlanan küçük sürüm (kartlar ve askı için, ~640 px): sayfalar daha hızlı açılır
    const sm = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.small || ''));
    if (sm) { const sb = Buffer.from(sm[2], 'base64'); if (sb.length < 2_000_000 && imageOk(sb, sm[1]) && sm[1] === mt2[1]) fs.writeFileSync(path.join(UPLOADS, `${base}-s.${ext}`), sb); }
    // düzenleyici kaynakları: özgün fotoğraf (o), maske taşıyan dekupe (m), ayarlar (e) — sonradan yeniden düzenlemek için
    const srcOf = (v, tag) => { const r = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(v || '')); if (!r) return; const sb = Buffer.from(r[2], 'base64'); if (sb.length > 16_000_000 || !imageOk(sb, r[1])) return; fs.writeFileSync(path.join(SRC, `${base}-${tag}.${r[1] === 'jpeg' ? 'jpg' : r[1]}`), sb); };
    if (b.src && typeof b.src === 'object') {
      srcOf(b.src.orig, 'o'); srcOf(b.src.master, 'm');
      if (b.src.edit && typeof b.src.edit === 'object') { const e = JSON.stringify(b.src.edit); if (e.length < 4000) fs.writeFileSync(path.join(SRC, `${base}-e.json`), e); }
    }
    return json(res, 201, { file: name });
  }
  // Çeviri: Türkçe alanlar → EN, HR, RO (ürün, duyuru bandı, hero)
  if (p === '/api/admin/translate' && m === 'POST') {
    if (limited(req, 'translate', 300, 3_600_000)) return fail(res, 429, 'Çok fazla çeviri isteği. Bir süre sonra yeniden deneyin.');
    const b = await readBody(req, 60_000), f = b.fields && typeof b.fields === 'object' ? b.fields : {};
    const fields = Object.fromEntries(Object.entries(f).slice(0, 12).map(([k, v]) => [str(k, 30), String(v ?? '').slice(0, 3000)]));
    const to = (Array.isArray(b.to) ? b.to : ['en', 'hr', 'ro']).filter((l) => ['en', 'hr', 'ro'].includes(l));
    try { return json(res, 200, await translate(fields, to, str(b.kind, 40) || 'product')); }
    catch (e) { return fail(res, e.status === 503 ? 503 : 502, e.message || 'Çeviri yapılamadı.'); }
  }
  // Kur: hemen güncelle (sıçrama kontrolü olmadan)
  if (p === '/api/admin/fx/refresh' && m === 'POST') { const fx = await refreshFx(true); return json(res, fx.error ? 502 : 200, { fx, rates: settings().rates, error: fx.error }); }
  // Düzenleyici kaynakları (yalnız admin): /api/admin/src/<dosya>-o|m.(webp|png|jpg) ya da -e.json
  if ((mm = p.match(/^\/api\/admin\/src\/([a-z0-9-]+-(?:o|m)\.(?:webp|png|jpg)|[a-z0-9-]+-e\.json)$/)) && m === 'GET') {
    const f = path.join(SRC, mm[1]); if (!fs.existsSync(f)) return fail(res, 404, 'not_found');
    return serveFile(res, f, 'private, max-age=86400', req);
  }
  // Dekupe: fotoğraf Photoroom'a gider, şeffaf PNG döner (kaydedilmez; admin tarayıcıda tuvale oturtup /upload ile yükler)
  if (p === '/api/admin/cutout' && m === 'POST') {
    if (limited(req, 'cutout', 40, 3_600_000)) return fail(res, 429, 'Çok fazla dekupe isteği. Bir saat sonra yeniden deneyin.');
    const b = await readBody(req, 16_000_000);
    const mt2 = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.dataUrl || ''));
    if (!mt2) return fail(res, 400, 'Desteklenmeyen görsel. WEBP, JPG veya PNG yükleyin.');
    const buf = Buffer.from(mt2[2], 'base64');
    if (buf.length > 12_000_000 || !imageOk(buf, mt2[1])) return fail(res, 400, 'Dosya içeriği bir görsel değil.');
    try {
      const r = await cutout(buf, `image/${mt2[1]}`, { mannequin: b.mannequin === true });
      if (!imageOk(r.png, 'png')) return fail(res, 502, 'Dekupe servisi geçersiz yanıt verdi.');
      return json(res, 200, { dataUrl: 'data:image/png;base64,' + r.png.toString('base64'), mannequin: r.mannequin, note: r.note });
    } catch (e) { return fail(res, e.status === 503 ? 503 : 502, e.message || 'Dekupe yapılamadı.'); }
  }
  if ((mm = p.match(/^\/api\/admin\/orders\/(VP-\d+)$/)) && m === 'PUT') {
    const row = db.prepare('SELECT * FROM orders WHERE no = ?').get(mm[1]);
    if (!row) return fail(res, 404, 'not_found');
    const b = await readBody(req, 20_000), o = parseOrder(row);
    const status = STATUSES.includes(b.status) ? b.status : o.status;
    const tracking = b.tracking !== undefined ? str(b.tracking, 120) : o.tracking;
    const notes = b.notes !== undefined ? str(b.notes, 2000) : o.notes;
    if (status === 'İptal' && o.status !== 'İptal') restock(o);
    if (o.status === 'İptal' && status !== 'İptal') return fail(res, 400, 'İptal edilen sipariş yeniden açılamaz; yeni sipariş oluşturun.');
    db.prepare('UPDATE orders SET status = ?, tracking = ?, notes = ?, paid_at = CASE WHEN ? = 1 AND paid_at IS NULL THEN ? ELSE paid_at END WHERE no = ?')
      .run(status, tracking, notes, b.markPaid ? 1 : 0, now(), o.no);
    if (status === 'Kargoda' && o.status !== 'Kargoda') mail(o.customer.email, mt('shippedSubject', o.lang, { no: o.no }), mt('shippedBody', o.lang, { name: esc(o.customer.name), no: o.no, tracking: esc(tracking || '—') }), o.lang);
    if (b.markPaid && !o.paid_at) issueReward(o.no);
    return json(res, 200, { ok: true });
  }
  if ((mm = p.match(/^\/api\/admin\/withdrawals\/(\d+)$/)) && m === 'PUT') {
    const b = await readBody(req, 5_000);
    db.prepare('UPDATE withdrawals SET status = ? WHERE id = ?').run(['Yeni', 'İade bekleniyor', 'Ürün geldi', 'Para iadesi yapıldı', 'Reddedildi'].includes(b.status) ? b.status : 'Yeni', Number(mm[1]));
    return json(res, 200, { ok: true });
  }
  /* Instagram (resmi API) */
  if (p === '/api/admin/instagram' && m === 'GET') return json(res, 200, IG.status());
  if (p === '/api/admin/instagram' && m === 'PUT') {
    const b = await readBody(req, 10_000);
    try { return json(res, 200, await IG.connect(b.token)); } catch (e) { return fail(res, 400, e.message); }
  }
  if (p === '/api/admin/instagram' && m === 'DELETE') { IG.disconnect(); return json(res, 200, { ok: true }); }
  if (p === '/api/admin/instagram/sync' && m === 'POST') {
    const b = await readBody(req, 5_000);
    try { return json(res, 200, await IG.sync({ limit: Math.max(1, Math.min(200, Number(b.limit) || 60)), drafts: b.drafts !== false })); } catch (e) { return fail(res, 400, e.message); }
  }
  if ((mm = p.match(/^\/api\/admin\/instagram\/media\/(\d+)$/)) && m === 'PUT') {
    const b = await readBody(req, 2_000); IG.setShow(mm[1], !!b.show); return json(res, 200, { ok: true });
  }
  if (p === '/api/admin/occasions' && m === 'PUT') {
    const b = await readBody(req, 30_000), cur = occasionsOf(), list = {};
    const ids = new Set(campaignsRaw().map((c) => String(c.id)));
    for (const id of OCC_IDS) {
      const x = (b.list || {})[id] || cur.list[id], tx = Object.fromEntries(LANGS.map((l) => [l, str((x.banner || {})[l], 140)]));
      const from = dtIso(x.from), to = dtIso(x.to);
      if (from && to && to <= from) return fail(res, 400, 'Bitiş tarihi başlangıçtan sonra olmalı.');
      const txl = (o, max) => Object.fromEntries(LANGS.map((l) => [l, str((o || {})[l], max)]));
      const pids = new Set(db.prepare('SELECT id FROM products').all().map((r) => String(r.id)));
      list[id] = { on: !!x.on, auto: x.auto !== false, from, to, banner: tx, campaign: ids.has(String(x.campaign || '')) ? String(x.campaign) : '', sound: x.sound !== false, heroTitle: txl(x.heroTitle, 60), heroText: txl(x.heroText, 220), picks: (Array.isArray(x.picks) ? x.picks : []).map(String).filter((k) => pids.has(k)).slice(0, 24) };
    }
    // aynı anda tek tema elle açık olabilir: yeni açılan kalır
    const onIds = OCC_IDS.filter((k) => list[k].on);
    if (onIds.length > 1) { const keep = onIds.find((k) => !cur.list[k].on) || onIds[0]; onIds.forEach((k) => { if (k !== keep) list[k].on = false; }); }
    saveSetting('occasions', { list, gift: { enabled: b.gift ? b.gift.enabled !== false : cur.gift.enabled } });
    return json(res, 200, { ok: true, now: occasionNow()?.id || '' });
  }
  if (p === '/api/admin/backup' && m === 'GET') return sendBackup(res, url.searchParams.get('full') === '1');
  if (p === '/api/admin/mail-test' && m === 'POST') {
    const to = settings().store.email; if (!EMAIL_OK.test(to || '')) return fail(res, 400, 'Önce Ayarlar\'a geçerli bir mağaza e-postası girin.');
    if (!mailLive) return fail(res, 400, 'E-posta servisi bağlı değil (MAIL_PROVIDER ve MAIL_API_KEY).');
    const r = await deliver(to, `${mt('welcomeSubject', 'tr')} · test`, layout(mt('welcomeBody', 'tr', { name: '', link: esc(`${SITE_URL}/tr/favorites`), shop: esc(`${SITE_URL}/tr/collection`) }), { site: SITE_URL, footer: mt('footer', 'tr'), lang: 'tr', store: settings().store || {} }));
    return r === 'gönderildi' ? json(res, 200, { ok: true, to }) : fail(res, 400, `Gönderilemedi (${r}). Anahtarı ve gönderen adresinin serviste doğrulandığını kontrol edin.`);
  }
  if (p === '/api/admin/analytics' && m === 'PUT') {
    const b = await readBody(req, 1_000), ga = String(b.ga || '').trim().toUpperCase();
    if (ga && !/^G-[A-Z0-9]{4,14}$/.test(ga)) return fail(res, 400, 'Ölçüm kimliği "G-" ile başlamalı (ör. G-AB12CD34EF).');
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('analytics', JSON.stringify({ ga }));
    return json(res, 200, { ok: true, ga });
  }
  if (p === '/api/admin/sale' && m === 'PUT') {
    const b = await readBody(req, 2_000);
    const next = { mode: b.mode === 'showcase' ? 'showcase' : 'store', prices: b.prices !== false };
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('sale', JSON.stringify(next));
    return json(res, 200, { ok: true, sale: next });
  }
  if (p === '/api/admin/settings' && m === 'PUT') {
    const b = await readBody(req, 50_000), cur = settings();
    const st = b.store || {}, co = b.company || {}, sh = b.shipping || {}, rw = b.rewards || {};
    const zones = Object.fromEntries(ZONES.map((z) => { const v = (sh.zones || {})[z] || cur.shipping?.zones?.[z] || DEFAULT_ZONES[z]; return [z, { fee: Math.max(0, Math.round(Number(v.fee) || 0)), free: Math.max(0, Math.round(Number(v.free) || 0)), days: str(v.days, 12) || DEFAULT_ZONES[z].days }]; }));
    const rng = (a) => (Array.isArray(a) && a.length === 2 ? a.map((n) => Math.max(0, Math.min(400, Number(n) || 0))) : [0, 0]);
    const chart = Array.isArray(b.sizechart?.rows) ? b.sizechart.rows.slice(0, 12).map((r) => ({ size: str(r.size, 8).toUpperCase(), eu: str(r.eu, 8), tr: str(r.tr, 8), bust: rng(r.bust), waist: rng(r.waist), hips: rng(r.hips), height: rng(r.height), weight: rng(r.weight) })).filter((r) => r.size) : cur.sizechart?.rows || [];
    const next = {
      store: { name: str(st.name, 80) || 'Vizyon Pelle', email: str(st.email, 160), phone: str(st.phone, 40), whatsapp: str(st.whatsapp, 40).replace(/[^\d+]/g, ''), viber: str(st.viber, 40).replace(/[^\d+]/g, ''), instagram: str(st.instagram, 60).replace(/^@/, ''), ...Object.fromEntries(['tiktok', 'facebook', 'youtube', 'pinterest', 'x'].map((k) => [k, str(st[k], 80).trim().replace(/^https?:\/\/(www\.)?[^/]+\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '')])), address: str(st.address, 300), hours: st.hours && typeof st.hours === 'object' ? { wk: normHours(st.hours.wk), we: normHours(st.hours.we) } : cur.store?.hours || HOURS_DEFAULT },
      company: { legalName: str(co.legalName, 200), taxOffice: str(co.taxOffice, 100), taxNo: str(co.taxNo, 40), mersis: str(co.mersis, 40), kep: str(co.kep, 160) },
      rates: { RON: Math.max(0.01, Number(b.rates?.RON) || cur.rates.RON), TRY: Math.max(0.01, Number(b.rates?.TRY) || cur.rates.TRY || 55), USD: Math.max(0.01, Number(b.rates?.USD) || cur.rates.USD || 1.08) },
      shipping: { days: str(sh.days, 20) || '3–6', insured: true, zones, blocked: (Array.isArray(sh.blocked) ? sh.blocked : cur.shipping?.blocked || []).map((c) => str(c, 2).toUpperCase()).filter((c) => COUNTRIES.includes(c)) },
      rewards: { enabled: !!rw.enabled, pct: Math.max(0, Math.min(50, Math.round(Number(rw.pct) || 0))), days: Math.max(7, Math.min(730, Math.round(Number(rw.days) || 90))), min_eur: Math.max(0, Math.round(Number(rw.min_eur) || 0)) },
      sizechart: { rows: chart },
      payment: cur.payment,
      hero: (() => {
        const h = b.hero || {}, tx = (o, max) => Object.fromEntries(LANGS.map((l) => [l, str((o || {})[l], max)]));
        return { image: /^[a-z0-9-]+\.(webp|jpg|png)$/.test(h.image || '') ? h.image : '', title: tx(h.title, 120), text: tx(h.text, 300) };
      })(),
    };
    // kur ayarları: otomatikte elle girilen kurlar yok sayılır (son çekilen kur kalır)
    const fx0 = fxOf(), fxb = b.fx || {};
    next.fx = { ...fx0, auto: fxb.auto === undefined ? fx0.auto : !!fxb.auto, source: ['mix', 'tcmb', 'ecb'].includes(fxb.source) ? fxb.source : fx0.source, markup: Math.max(0, Math.min(15, Number(fxb.markup ?? fx0.markup) || 0)) };
    const fxChanged = next.fx.auto && (!fx0.auto || next.fx.source !== fx0.source || next.fx.markup !== fx0.markup);
    if (next.fx.auto) next.rates = cur.rates;
    const oldHero = cur.hero?.image;
    if (oldHero && oldHero !== next.hero.image) rmUpload(oldHero);
    const up = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
    for (const [k, v] of Object.entries(next)) up.run(k, JSON.stringify(v));
    if (fxChanged) await refreshFx(true);
    return json(res, 200, { ok: true });
  }
  return fail(res, 404, 'not_found');
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const p = decodeURIComponent(url.pathname);
    // tek adres: www.alanadi ve *.up.railway.app istekleri kalıcı olarak asıl alan adına yönlendirilir (Google aynı sayfayı iki kez görmesin)
    const host = String(req.headers.host || '').toLowerCase();
    if (SITE_HOST && host && host !== SITE_HOST && (host === 'www.' + SITE_HOST || host.endsWith('.up.railway.app')) && (req.method === 'GET' || req.method === 'HEAD')) {
      res.writeHead(301, { Location: SITE_URL + req.url, 'Cache-Control': 'public, max-age=3600' }); return res.end();
    }
    if (p.startsWith('/auth/')) return await socialAuth(req, res, url);
    if (p.startsWith('/api/')) return await api(req, res, url);
    if (p.startsWith('/assets/')) { const f = safeJoin(PUB, p.slice(8)); return f ? serveFile(res, f, url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'no-cache', req) : notFoundPage(req, res); }
    if (p.startsWith('/uploads/src/')) return notFoundPage(req, res); // özgün fotoğraflar yayınlanmaz
    if (p.startsWith('/uploads/')) { const f = safeJoin(UPLOADS, p.slice(9)); return f ? serveFile(res, f, 'public, max-age=31536000, immutable', req) : notFoundPage(req, res); }
    if (p === '/robots.txt' && NOINDEX) return send(res, 200, 'User-agent: *\nDisallow: /\n', { 'Content-Type': 'text/plain; charset=utf-8' });
    if (p === '/robots.txt') return send(res, 200, `User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /*/checkout\nDisallow: /*/order/\nDisallow: /*/account\nDisallow: /*/favorites\n\nSitemap: ${siteBase(req)}/sitemap.xml\n`, { 'Content-Type': 'text/plain; charset=utf-8' });
    if (p === '/feed/google.xml') return sendText(req, res, 200, productFeed(req), { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
    if (p === '/sitemap.xml') return sendText(req, res, 200, sitemap(req), { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
    if (p === '/favicon.ico') return serveFile(res, path.join(PUB, 'favicon.ico'), 'public, max-age=86400', req); // 16/32/48 px gerçek ICO (Google arama sonuçlarındaki simge)
    if (p === '/admin' || p.startsWith('/admin/')) return sendText(req, res, 200, versionAssets(fs.readFileSync(path.join(PUB, 'admin.html'), 'utf8')), { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex' });
    const lm = p.match(/^\/(tr|en|hr|ro)(?:\/(.*))?$/);
    if (lm) {
      if (/^visit\/?$/.test(lm[2] || '')) { const L = pickLang(req); return send(res, 302, '', { Location: `/${L}/${CSLUG[L]}${url.search}`, 'Cache-Control': 'no-store', Vary: 'Accept-Language' }); } // QR kodu: ziyaretçinin tarayıcı diline göre iletişim sayfası
      { const cr = (lm[2] || '').replace(/\/$/, ''); if (CSLUGS.has(cr)) { if (cr !== CSLUG[lm[1]]) return send(res, 301, '', { Location: `/${lm[1]}/${CSLUG[lm[1]]}${url.search}`, 'Cache-Control': 'public, max-age=86400' }); return renderStore(req, res, lm[1], 'contact-us'); } }
      const om = /^p\/([a-z0-9-]+)\/?$/.exec(lm[2] || '');
      if (om && (req.method === 'GET' || req.method === 'HEAD') && !db.prepare('SELECT 1 FROM products WHERE slug = ? AND active = 1').get(om[1])) {
        const nx = db.prepare('SELECT p.slug FROM slug_history h JOIN products p ON p.id = h.product_id WHERE h.slug = ? AND p.active = 1').get(om[1]);
        if (nx) return send(res, 301, '', { Location: `/${lm[1]}/p/${nx.slug}${url.search}`, 'Cache-Control': 'public, max-age=86400' });
      }
      return renderStore(req, res, lm[1], lm[2] || '');
    }
    if (/^\/(visit|qr|contact|contact-us|iletisim|bize-ulasin)\/?$/.test(p)) { const L = pickLang(req); return send(res, 302, '', { Location: `/${L}/${CSLUG[L]}${url.search}`, 'Cache-Control': 'no-store', Vary: 'Accept-Language' }); } // dilsiz QR adresi → tarayıcı diline göre iletişim
    if (p === '/') {
      const lang = pickLang(req); // Balkan ve diğer dillere göre yönlendirme
      return send(res, 302, '', { Location: `/${lang}/` });
    }
    notFoundPage(req, res);
  } catch (e) {
    if (e.code === 413) return fail(res, 413, 'too_large');
    if (e.code === 400) return fail(res, 400, 'bad_request');
    console.error(e);
    fail(res, 500, 'server_error');
  }
});

server.listen(PORT, () => {
  console.log(`\n  Vizyon Pelle çalışıyor:\n  Mağaza:  http://localhost:${PORT}/\n  Admin:   http://localhost:${PORT}/admin\n`);
});
