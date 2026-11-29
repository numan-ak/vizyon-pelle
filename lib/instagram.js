// Instagram entegrasyonu: Meta'nın resmi "Instagram API with Instagram Login" uç noktaları.
// Ne yapar: @vizyonpellefur gönderilerini çeker, fotoğrafları sunucuya indirir (Instagram'a canlı bağlantı yok,
// site hızlı ve KVKK/GDPR açısından temiz kalır), her yeni gönderiden GİZLİ TASLAK ürün oluşturur.
// Gerekli: Instagram profesyonel (işletme/içerik üreticisi) hesabı + Meta geliştirici uygulamasından alınan erişim anahtarı.
// Anahtar 60 gün geçerli; sunucu 30 günde bir kendiliğinden yeniler.
import fs from 'node:fs';
import path from 'node:path';

const API = (process.env.IG_API || 'https://graph.instagram.com/v26.0').replace(/\/$/, '');
const REFRESH = process.env.IG_REFRESH || 'https://graph.instagram.com/refresh_access_token';
const IMG_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export function instagram({ db, UPLOADS, settings, saveSetting, now, slugify, str }) {
  db.exec(`CREATE TABLE IF NOT EXISTS ig_media (
    id TEXT PRIMARY KEY, permalink TEXT NOT NULL DEFAULT '', caption TEXT NOT NULL DEFAULT '', media_type TEXT NOT NULL DEFAULT '',
    ts TEXT NOT NULL DEFAULT '', images TEXT NOT NULL DEFAULT '[]', product_id TEXT, show INTEGER NOT NULL DEFAULT 1, imported_at TEXT NOT NULL)`);

  const cfg = () => settings().instagram || {};
  let busy = false;

  async function get(url, token) {
    const u = new URL(url.startsWith('http') ? url : API + url);
    if (token && !u.searchParams.has('access_token')) u.searchParams.set('access_token', token);
    const r = await fetch(u, { signal: AbortSignal.timeout(20_000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) {
      const msg = j.error?.message || `HTTP ${r.status}`;
      throw new Error(/expired|session|OAuth|invalid/i.test(msg) ? `Instagram anahtarı geçersiz ya da süresi dolmuş (${msg}). Admin > Instagram'dan yeni anahtar girin.` : `Instagram yanıtı: ${msg}`);
    }
    return j;
  }

  async function connect(token) {
    token = String(token || '').trim();
    if (token.length < 20) throw new Error('Erişim anahtarı çok kısa görünüyor.');
    const me = await get('/me?fields=user_id,username', token);
    const t = now();
    saveSetting('instagram', { token, user_id: String(me.user_id || me.id || ''), username: str(me.username, 60), saved_at: t, refreshed_at: t, last_sync: cfg().last_sync || '', last_error: '' });
    return { username: me.username };
  }

  async function refreshIfOld() {
    const c = cfg(); if (!c.token) return;
    if (Date.now() - Date.parse(c.refreshed_at || 0) < 30 * 864e5) return;
    try {
      const j = await get(`${REFRESH}?grant_type=ig_refresh_token`, c.token);
      if (j.access_token) saveSetting('instagram', { ...cfg(), token: j.access_token, refreshed_at: now() });
    } catch (e) { console.warn('[instagram] anahtar yenilenemedi:', e.message); }
  }

  async function download(url, id, n) {
    const r = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    const type = String(r.headers.get('content-type') || '').split(';')[0].trim();
    if (!r.ok || !IMG_TYPES[type]) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 12_000_000 || buf.length < 500) return null;
    const name = `ig-${String(id).replace(/\D/g, '').slice(-18)}-${n}.${IMG_TYPES[type]}`;
    fs.writeFileSync(path.join(UPLOADS, name), buf);
    return name;
  }

  // Gönderinin görsellerini topla: fotoğraf, albüm (karusel) çocukları, videoların kapak karesi.
  function urlsOf(m) {
    const one = (x) => (x.media_type === 'VIDEO' ? x.thumbnail_url : x.media_url) || x.thumbnail_url || null;
    if (m.media_type === 'CAROUSEL_ALBUM' && m.children?.data?.length) return m.children.data.map(one).filter(Boolean).slice(0, 6);
    const u = one(m); return u ? [u] : [];
  }

  async function sync({ limit = 60, drafts = true } = {}) {
    if (busy) throw new Error('İçe aktarma zaten sürüyor.');
    const c = cfg(); if (!c.token) throw new Error('Önce Instagram erişim anahtarını kaydedin.');
    busy = true;
    const out = { seen: 0, added: 0, drafts: 0, skipped: 0 };
    try {
      await refreshIfOld();
      const token = cfg().token;
      let next = `/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}&limit=25`;
      const have = db.prepare('SELECT 1 FROM ig_media WHERE id = ?');
      while (next && out.seen < limit) {
        const page = await get(next, token);
        for (const m of page.data || []) {
          if (out.seen >= limit) break;
          out.seen++;
          if (have.get(String(m.id))) { out.skipped++; continue; }
          const files = [];
          for (const [i, u] of urlsOf(m).entries()) { try { const f = await download(u, m.id, i); if (f) files.push(f); } catch { /* tek görsel hatası gönderiyi durdurmaz */ } }
          if (!files.length) { out.skipped++; continue; }
          let pid = null;
          if (drafts) { pid = createDraft(m, files); out.drafts++; }
          db.prepare('INSERT INTO ig_media (id, permalink, caption, media_type, ts, images, product_id, show, imported_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)')
            .run(String(m.id), str(m.permalink, 300), str(m.caption, 2200), str(m.media_type, 30), str(m.timestamp, 40), JSON.stringify(files), pid, now());
          out.added++;
        }
        next = page.paging?.next || null;
      }
      saveSetting('instagram', { ...cfg(), last_sync: now(), last_error: '' });
      return out;
    } catch (e) {
      saveSetting('instagram', { ...cfg(), last_error: e.message, last_error_at: now() });
      throw e;
    } finally { busy = false; }
  }

  function createDraft(m, files) {
    const g = parseCaption(m.caption || '', settings().rates || {});
    const t = now(), id = 'p' + Math.random().toString(16).slice(2, 12);
    let slug = slugify(g.name) || 'instagram', base = slug, n = 2;
    while (db.prepare('SELECT 1 FROM products WHERE slug = ?').get(slug)) slug = `${base}-${n++}`;
    const sort = (db.prepare('SELECT MIN(sort) AS s FROM products').get().s ?? 0) - 1;
    const i18n = { tr: { name: g.name, mat: g.mat, desc: g.desc }, en: { name: '', mat: '', desc: '' }, hr: { name: '', mat: '', desc: '' }, ro: { name: '', mat: '', desc: '' } };
    db.prepare(`INSERT INTO products (id, slug, salon, type, texture, color, price_eur, sizes, is_new, active, sort, tr_name, tr_desc, i18n, images, care, origin, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?, ?, ?, ?, '{}', 'Türkiye', ?, ?)`)
      .run(id, slug, g.salon, g.type, g.texture, g.color, g.price_eur, JSON.stringify([{ size: 'ONE', stock: 1 }]), sort, g.name, g.desc, JSON.stringify(i18n), JSON.stringify(files), t, t);
    return id;
  }

  function status() {
    const c = cfg();
    const posts = db.prepare('SELECT * FROM ig_media ORDER BY ts DESC').all().map((r) => {
      const p = r.product_id ? db.prepare('SELECT id, tr_name, active, slug FROM products WHERE id = ?').get(r.product_id) : null;
      return { id: r.id, permalink: r.permalink, caption: r.caption.slice(0, 160), ts: r.ts, images: JSON.parse(r.images), show: !!r.show, product: p ? { id: p.id, name: p.tr_name, active: !!p.active } : null };
    });
    return { connected: !!c.token, username: c.username || '', token_tail: c.token ? '…' + c.token.slice(-6) : '', saved_at: c.saved_at || '', refreshed_at: c.refreshed_at || '', last_sync: c.last_sync || '', last_error: c.last_error || '', posts };
  }

  // Mağazadaki "Instagram'da" galerisi: yalnızca indirilmiş yerel görseller kullanılır.
  function feed(n = 8) {
    const c = cfg();
    const rows = db.prepare('SELECT * FROM ig_media WHERE show = 1 ORDER BY ts DESC LIMIT ?').all(n);
    return {
      username: c.username || settings().store?.instagram || '',
      posts: rows.map((r) => {
        const p = r.product_id ? db.prepare('SELECT slug, active FROM products WHERE id = ?').get(r.product_id) : null;
        return { id: r.id, permalink: r.permalink, image: JSON.parse(r.images)[0], multi: JSON.parse(r.images).length > 1, slug: p?.active ? p.slug : null };
      }).filter((x) => x.image),
    };
  }

  function setShow(id, show) { db.prepare('UPDATE ig_media SET show = ? WHERE id = ?').run(show ? 1 : 0, String(id)); }
  function disconnect() { saveSetting('instagram', {}); }
  function maskSettings(s) { if (s.instagram) s.instagram = { username: s.instagram.username || '', connected: !!s.instagram.token }; return s; }

  // 6 saatte bir yeni gönderileri taslak olarak içe al (anahtar kayıtlıysa).
  if (process.env.IG_AUTOSYNC !== '0') {
    setInterval(() => { if (cfg().token) sync({ limit: 25 }).then((r) => r.added && console.log(`[instagram] ${r.added} yeni gönderi taslak olarak eklendi.`)).catch((e) => console.warn('[instagram]', e.message)); }, 6 * 3600_000).unref();
  }

  return { connect, sync, status, feed, setShow, disconnect, maskSettings, refreshIfOld, isBusy: () => busy };
}

/* Açıklamadan ürün bilgisi tahmini (taslak için; admin her zaman düzeltebilir). */
export function parseCaption(cap, rates = {}) {
  const text = String(cap || '');
  const low = text.toLocaleLowerCase('tr');
  const PRICE = /(?:€|₺|eur(?:o)?\b|tl\b|try\b)\s*\d[\d.,\s]*\d?|\d[\d.,\s]*\s*(?:€|₺|eur(?:o)?\b|tl\b|try\b)/gi;
  const clean = (s) => s.replace(/[#@][\p{L}\p{N}_.]+/gu, '').replace(PRICE, '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, ' ').replace(/\s+/g, ' ').trim();
  const raw = text.split(/\n+/).map((l) => l.trim()).filter((l) => clean(l) && !/^(fiyat|price|dm|whatsapp|wp|iletişim|sipariş)\b/i.test(clean(l)) && !/^(yeni sezon|new season|yeni|new|indirim|sale|kampanya|stokta|in stock)$/.test(clean(l).toLocaleLowerCase('tr')));
  // Ad: ilk satırın ilk parçası (emoji, tire, virgül ya da cümle sonuna kadar). Kalan kısım açıklamaya gider.
  const first = (raw[0] || '').replace(/[#@][\p{L}\p{N}_.]+/gu, '').replace(PRICE, '');
  const cut = first.split(/[\p{Extended_Pictographic}]|\s[—–|•-]\s|[,:;.!?](?:\s|$)/u).map((x) => x.replace(/[\u{FE0F}\u{200D}]/gu, '').trim()).filter((x) => x.length >= 3);
  let name = cut[0] || clean(first);
  if (name.length > 70) name = name.slice(0, 70).replace(/\s+\S*$/, '');
  name = name.charAt(0).toLocaleUpperCase('tr') + name.slice(1);
  const lines = [clean(first.slice(first.indexOf(cut[0] || '') + (cut[0] || '').length).replace(/^[\s,:;.!?—–|•-]+/, '')), ...raw.slice(1).map(clean)].filter(Boolean);
  const has = (re) => re.test(low);
  const type = has(/manto|kaban|palto|coat/) ? 'coat' : has(/ceket|mont|jacket|bomber/) ? 'jacket' : has(/yelek|vest|gilet/) ? 'vest'
    : has(/etol|şal|stola|boa|stole|atkı/) ? 'stole' : has(/şapka|kalpak|bere|hat\b/) ? 'hat' : has(/çanta|bag/) ? 'bag' : 'coat';
  const leather = has(/\bderi|leather|nappa|napa|süet|suede/) && !has(/vizon|tilki|kürk|mink|fox|samur|şinşilla/);
  const salon = ['stole', 'hat', 'bag'].includes(type) ? 'accessories' : leather ? 'leather' : has(/vizon|mink/) ? 'mink' : 'new';
  const mat = has(/samur|sable/) ? 'Samur' : has(/şinşilla|chinchilla/) ? 'Şinşilla' : has(/vizon|mink/) ? 'Vizon' : has(/tilki|fox/) ? 'Tilki' : has(/kuzu|lamb/) ? 'Kuzu deri' : leather ? 'Deri' : has(/kürk|fur/) ? 'Kürk' : '';
  const color = has(/siyah|black|noir/) ? '#1d1714' : has(/beyaz|krem|ivory|white/) ? '#e6ddd0' : has(/bej|camel|karamel/) ? '#b08a64' : has(/gri|gray|grey|silver/) ? '#8a8580' : has(/bordo|burgundy/) ? '#5e1f26' : has(/kahve|brown|taba/) ? '#5a3b28' : '#6b4a36';
  const num = (s) => { s = s.replace(/[.,]\d{2}$/, ''); return Number(s.replace(/[.,\s]/g, '')) || 0; };
  let price_eur = 0, m;
  if ((m = text.match(/(?:€|eur(?:o)?)\s*([\d][\d.,\s]*\d|\d)/i) || text.match(/([\d][\d.,\s]*\d|\d)\s*(?:€|eur(?:o)?\b)/i))) price_eur = num(m[1]);
  else if ((m = text.match(/(?:₺|tl\b|try\b)\s*([\d][\d.,\s]*\d|\d)/i) || text.match(/([\d][\d.,\s]*\d|\d)\s*(?:₺|tl\b|try\b)/i))) price_eur = Math.round(num(m[1]) / (Number(rates.TRY) || 55));
  let desc = lines.join(' ').replace(/\s+/g, ' ').trim().slice(0, 600);
  desc = desc.charAt(0).toLocaleUpperCase('tr') + desc.slice(1);
  return { name: name || `Instagram gönderisi ${new Date().toLocaleDateString('tr-TR')}`, desc, type, salon, texture: leather ? 'leather' : 'fur', mat, color, price_eur };
}
