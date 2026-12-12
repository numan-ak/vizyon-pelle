// Veritabanı: Node'un yerleşik SQLite modülü (Node 22.13+). Harici paket gerekmez.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { SEED_PRODUCTS, SEED_ORDERS, DEFAULT_SETTINGS, TR_MAT } from './seed.js';

export function openDb(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'vizyon.db'));
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      salon TEXT NOT NULL,
      type TEXT NOT NULL,
      texture TEXT NOT NULL DEFAULT 'fur',
      color TEXT NOT NULL DEFAULT '#6b4a36',
      price_eur INTEGER NOT NULL,
      sizes TEXT NOT NULL DEFAULT '[]',
      is_new INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0,
      tr_name TEXT NOT NULL DEFAULT '',
      tr_desc TEXT NOT NULL DEFAULT '',
      i18n TEXT NOT NULL DEFAULT '{}',
      images TEXT NOT NULL DEFAULT '[]',
      care TEXT NOT NULL DEFAULT '{}',
      origin TEXT NOT NULL DEFAULT 'Türkiye',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      no TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      lang TEXT NOT NULL,
      currency TEXT NOT NULL,
      rate REAL NOT NULL DEFAULT 1,
      customer TEXT NOT NULL,
      items TEXT NOT NULL,
      total_eur INTEGER NOT NULL,
      total_cur INTEGER NOT NULL,
      status TEXT NOT NULL,
      paid_at TEXT,
      tracking TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      access TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT NOT NULL,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      items TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Yeni'
    );
    CREATE TABLE IF NOT EXISTS outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      to_addr TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS admin (id INTEGER PRIMARY KEY CHECK (id = 1), salt TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
  `);

  const count = db.prepare('SELECT COUNT(*) AS n FROM products').get().n;
  if (count === 0) seed(db);
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run(k, JSON.stringify(v));
  }
  // Eski örnek iletişim bilgileri hâlâ duruyorsa gerçek bilgilerle değiştir (tek seferlik).
  const row = db.prepare("SELECT value FROM settings WHERE key = 'store'").get();
  if (row) {
    const st = JSON.parse(row.value);
    if (st.phone === '+90 555 010 20 30' || String(st.address || '').startsWith('Örnek')) {
      const nx = { ...st, phone: DEFAULT_SETTINGS.store.phone, whatsapp: DEFAULT_SETTINGS.store.whatsapp, instagram: DEFAULT_SETTINGS.store.instagram, address: DEFAULT_SETTINGS.store.address };
      db.prepare("UPDATE settings SET value = ? WHERE key = 'store'").run(JSON.stringify(nx));
    }
  }
  // Türkçe eklendi: eski ürünlere Türkçe metin, ayarlara TL kuru ekle (tek seferlik).
  for (const r of db.prepare('SELECT id, tr_name, tr_desc, i18n FROM products').all()) {
    const i = JSON.parse(r.i18n);
    if (!i.tr) { i.tr = { name: r.tr_name, mat: TR_MAT[r.id] || '', desc: r.tr_desc }; db.prepare('UPDATE products SET i18n = ? WHERE id = ?').run(JSON.stringify(i), r.id); }
  }
  const rr = db.prepare("SELECT value FROM settings WHERE key = 'rates'").get();
  if (rr) { const v = JSON.parse(rr.value); if (!v.TRY) { v.TRY = DEFAULT_SETTINGS.rates.TRY; db.prepare("UPDATE settings SET value = ? WHERE key = 'rates'").run(JSON.stringify(v)); } }
  // v11: ana vitrin (360° askı) bayrağı; ilk kez eklenince en iyi 6 parça vitrine konur
  if (!db.prepare('PRAGMA table_info(products)').all().some((c) => c.name === 'featured')) {
    db.exec('ALTER TABLE products ADD COLUMN featured INTEGER NOT NULL DEFAULT 0');
    db.prepare(`UPDATE products SET featured = 1 WHERE id IN (SELECT id FROM products WHERE active = 1 ORDER BY (type IN ('coat','jacket')) DESC, is_new DESC, sort LIMIT 6)`).run();
  }
  migrateV13(db);
  // v27: ek salonlar (bir ürün birden fazla salonda: örn. Kürk Salonu + Yeni Sezon) ve renk grubu (aynı modelin farklı renkleri)
  const pc = db.prepare('PRAGMA table_info(products)').all().map((c) => c.name);
  if (!pc.includes('also')) db.exec("ALTER TABLE products ADD COLUMN also TEXT NOT NULL DEFAULT '[]'");
  if (!pc.includes('vgroup')) db.exec("ALTER TABLE products ADD COLUMN vgroup TEXT NOT NULL DEFAULT ''");
  // v62: ölçüye/siparişe özel üretim (cayma hakkı istisnası) ve üretim süresi; siparişte onay ve ölçü notu
  addCol(db, 'products', 'custom', 'INTEGER NOT NULL DEFAULT 0');
  addCol(db, 'products', 'lead_days', 'INTEGER NOT NULL DEFAULT 0');
  addCol(db, 'orders', 'custom', 'TEXT');
  return db;
}

/* v13: kargo bölgeleri, kampanyalar, kuponlar, stok bildirimi, beden tablosu, USD */
function addCol(db, table, col, def) {
  if (!db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
}
function migrateV13(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      pct INTEGER NOT NULL,
      target TEXT NOT NULL DEFAULT '{"type":"all"}',
      title TEXT NOT NULL DEFAULT '{}',
      starts TEXT NOT NULL DEFAULT '',
      ends TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1,
      banner INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      value INTEGER NOT NULL DEFAULT 0,
      min_eur INTEGER NOT NULL DEFAULT 0,
      starts TEXT NOT NULL DEFAULT '',
      ends TEXT NOT NULL DEFAULT '',
      max_uses INTEGER NOT NULL DEFAULT 0,
      uses INTEGER NOT NULL DEFAULT 0,
      per_email INTEGER NOT NULL DEFAULT 1,
      first_order INTEGER NOT NULL DEFAULT 0,
      on_sale INTEGER NOT NULL DEFAULT 0,
      email TEXT NOT NULL DEFAULT '',
      scope TEXT NOT NULL DEFAULT '[]',
      note TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'admin',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS coupon_uses (code TEXT NOT NULL, email TEXT NOT NULL, order_no TEXT NOT NULL, at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS coupon_uses_email ON coupon_uses (email);
    CREATE TABLE IF NOT EXISTS stock_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      size TEXT NOT NULL,
      email TEXT NOT NULL,
      lang TEXT NOT NULL DEFAULT 'tr',
      created_at TEXT NOT NULL,
      notified_at TEXT
    );
    CREATE INDEX IF NOT EXISTS stock_alerts_p ON stock_alerts (product_id, size, notified_at);
    CREATE TABLE IF NOT EXISTS searches (
      term TEXT NOT NULL,
      lang TEXT NOT NULL,
      n INTEGER NOT NULL DEFAULT 0,
      zero INTEGER NOT NULL DEFAULT 0,
      hits INTEGER NOT NULL DEFAULT 0,
      hidden INTEGER NOT NULL DEFAULT 0,
      last_at TEXT NOT NULL,
      PRIMARY KEY (term, lang)
    );
    CREATE TABLE IF NOT EXISTS visits (day TEXT NOT NULL, path TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, path));
    CREATE TABLE IF NOT EXISTS visitors (day TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, mobile INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS referrers (day TEXT NOT NULL, host TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, host));
    CREATE TABLE IF NOT EXISTS slug_history (slug TEXT PRIMARY KEY, product_id TEXT NOT NULL, at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL DEFAULT '', salt TEXT NOT NULL, hash TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'tr', favs TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL, last_at TEXT NOT NULL DEFAULT '');
    CREATE TABLE IF NOT EXISTS user_sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS pw_resets (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL);
  `);
  for (const [c, d] of [['subtotal_eur', 'INTEGER'], ['subtotal_cur', 'INTEGER'], ['discount_eur', 'INTEGER NOT NULL DEFAULT 0'], ['discount_cur', 'INTEGER NOT NULL DEFAULT 0'], ['shipping_eur', 'INTEGER NOT NULL DEFAULT 0'], ['shipping_cur', 'INTEGER NOT NULL DEFAULT 0'], ['coupon', "TEXT NOT NULL DEFAULT ''"], ['duty', "TEXT NOT NULL DEFAULT 'DDP'"], ['reward', "TEXT NOT NULL DEFAULT ''"]]) addCol(db, 'orders', c, d);
  db.exec('UPDATE orders SET subtotal_eur = total_eur, subtotal_cur = total_cur WHERE subtotal_eur IS NULL');
  addCol(db, 'outbox', 'status', "TEXT NOT NULL DEFAULT 'yerel'");
  addCol(db, 'orders', 'gift', "TEXT NOT NULL DEFAULT ''");
  // sosyal ve telefonla giriş: sağlayıcı kimlikleri, telefon; şifresiz hesaplar (pw_set = 0)
  addCol(db, 'users', 'phone', 'TEXT');
  addCol(db, 'users', 'google_sub', 'TEXT');
  addCol(db, 'users', 'apple_sub', 'TEXT');
  addCol(db, 'users', 'pw_set', 'INTEGER NOT NULL DEFAULT 1');
  db.exec('CREATE TABLE IF NOT EXISTS phone_codes (phone TEXT PRIMARY KEY, hash TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0)');
  // ayarlar: eski "gönderilen ülkeler" listesi yerine dünya geneli bölgeler
  const get = (k) => { const r = db.prepare('SELECT value FROM settings WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
  const put = (k, v) => db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(k, JSON.stringify(v));
  const sh = get('shipping') || {};
  if (!sh.zones) put('shipping', { days: sh.days || '3–6', insured: true, zones: DEFAULT_SETTINGS.shipping.zones, blocked: DEFAULT_SETTINGS.shipping.blocked });
  const rt = get('rates') || {};
  if (!rt.USD) put('rates', { ...rt, USD: DEFAULT_SETTINGS.rates.USD });
}

function seed(db) {
  const now = new Date().toISOString();
  const ins = db.prepare(`INSERT INTO products
    (id, slug, salon, type, texture, color, price_eur, sizes, is_new, active, sort, tr_name, tr_desc, i18n, images, care, origin, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, '[]', ?, 'Türkiye', ?, ?)`);
  SEED_PRODUCTS.forEach((p, i) => {
    ins.run(p.id, p.slug, p.salon, p.type, p.texture, p.color, p.price, JSON.stringify(p.sizes), p.isNew ? 1 : 0, i,
      p.tr[0], p.tr[1], JSON.stringify({ tr: { name: p.tr[0], mat: TR_MAT[p.id] || '', desc: p.tr[1] }, ...p.i18n }), JSON.stringify(p.care || {}), now, now);
  });
  const insO = db.prepare(`INSERT INTO orders (no, created_at, lang, currency, rate, customer, items, total_eur, total_cur, status, paid_at, tracking, notes, access)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?)`);
  for (const o of SEED_ORDERS) {
    const total = o.items.reduce((a, it) => a + it.price_eur * it.qty, 0);
    const totalCur = o.currency === 'RON' ? Math.round(total * o.rate / 10) * 10 : total;
    insO.run(o.no, o.date, o.lang, o.currency, o.rate, JSON.stringify(o.customer), JSON.stringify(o.items), total, totalCur,
      o.status, o.status === 'Ödeme bekliyor' || o.status === 'İptal' ? null : o.date, o.tracking || '', cryptoToken());
  }
}

export function cryptoToken() {
  return globalThis.crypto.randomUUID().replace(/-/g, '');
}

export const parseRow = (r) => r && {
  id: r.id, slug: r.slug, salon: r.salon, type: r.type, texture: r.texture, color: r.color,
  price_eur: r.price_eur, sizes: JSON.parse(r.sizes), is_new: !!r.is_new, featured: !!r.featured, active: !!r.active, sort: r.sort,
  tr_name: r.tr_name, tr_desc: r.tr_desc, i18n: JSON.parse(r.i18n), images: JSON.parse(r.images), also: JSON.parse(r.also || '[]'), vgroup: r.vgroup || '', custom: !!r.custom, lead_days: r.lead_days || 0,
  care: JSON.parse(r.care), origin: r.origin, created_at: r.created_at, updated_at: r.updated_at,
};

export const parseOrder = (r) => r && {
  no: r.no, created_at: r.created_at, lang: r.lang, currency: r.currency, rate: r.rate,
  customer: JSON.parse(r.customer), items: JSON.parse(r.items), total_eur: r.total_eur, total_cur: r.total_cur,
  subtotal_eur: r.subtotal_eur ?? r.total_eur, subtotal_cur: r.subtotal_cur ?? r.total_cur,
  discount_eur: r.discount_eur || 0, discount_cur: r.discount_cur || 0, shipping_eur: r.shipping_eur || 0, shipping_cur: r.shipping_cur || 0,
  coupon: r.coupon || '', duty: r.duty || 'DDP', reward: r.reward || '', gift: r.gift ? JSON.parse(r.gift) : null, custom: r.custom ? JSON.parse(r.custom) : null,
  status: r.status, paid_at: r.paid_at, tracking: r.tracking, notes: r.notes,
};
export const parseCoupon = (r) => r && { ...r, per_email: !!r.per_email, first_order: !!r.first_order, on_sale: !!r.on_sale, active: !!r.active, scope: JSON.parse(r.scope || '[]') };
export const parseCampaign = (r) => r && { ...r, active: !!r.active, banner: !!r.banner, target: JSON.parse(r.target || '{}'), title: JSON.parse(r.title || '{}') };

export function getSettings(db) {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = JSON.parse(r.value);
  return out;
}
