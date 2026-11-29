// Fiyat, kampanya, kupon ve kargo hesabı. Sunucu her siparişte her şeyi buradan yeniden hesaplar;
// tarayıcının gönderdiği fiyat ya da indirim hiçbir zaman kullanılmaz.
import { zoneOf, dutyOf, DEFAULT_ZONES } from './geo.js';

export const CURS = ['TRY', 'EUR', 'RON', 'USD'];
const STEP = { TRY: 100, RON: 10, USD: 10, EUR: 1 };
const FALLBACK = { TRY: 55, RON: 5, USD: 1.08 };
export const rateOf = (cur, s) => (cur === 'EUR' ? 1 : Number(s?.rates?.[cur]) || FALLBACK[cur] || 1);
// Mağazada görünen yuvarlama: TL 100'lük, RON ve USD 10'luk, EUR tam sayı.
export const conv = (eur, cur, rate) => { const st = STEP[cur] || 1; return Math.round((eur * rate) / st) * st; };
const roundSale = (x) => (x >= 100 ? Math.round(x / 10) * 10 : Math.round(x));

/* ---------- kampanyalar (otomatik indirimli fiyat) ---------- */
export const isLive = (x, now) => !!x.active && (!x.starts || x.starts <= now) && (!x.ends || x.ends > now);
export function campaignHits(c, p) {
  const tg = c.target || { type: 'all' };
  if (tg.type === 'salon') return (tg.salons || []).some((x) => x === p.salon || (p.also || []).includes(x));
  if (tg.type === 'products') return (tg.ids || []).includes(p.id);
  if (tg.type === 'type') return (tg.types || []).includes(p.type);
  return true;
}
// Ürüne uyan en yüksek indirimli kampanya. Kampanyalar birbirine eklenmez.
export function saleFor(p, campaigns, now) {
  let best = null;
  for (const c of campaigns) if (isLive(c, now) && c.pct > 0 && campaignHits(c, p) && (!best || c.pct > best.pct)) best = c;
  if (!best) return null;
  const price = roundSale((p.price_eur * (100 - best.pct)) / 100);
  return price < p.price_eur ? { price, pct: best.pct, id: best.id, ends: best.ends || '', title: best.title || {} } : null;
}

/* ---------- kargo ---------- */
export function zonesOf(s) { return { ...DEFAULT_ZONES, ...(s?.shipping?.zones || {}) }; }
export function shippingFor(country, merchEur, s) {
  const zone = zoneOf(country), z = zonesOf(s)[zone] || DEFAULT_ZONES.WORLD;
  const free = Number(z.free) || 0, fee = Math.max(0, Number(z.fee) || 0);
  return { zone, duty: dutyOf(country), fee_eur: fee && !(free > 0 && merchEur >= free) ? fee : 0, free_over: free, days: z.days || '' };
}

/* ---------- kupon ----------
   kind: percent (yüzde), amount (EUR tutar), ship (ücretsiz kargo)
   Kurallar: başlangıç/bitiş, toplam kullanım sınırı, kişi başı bir kez, yalnızca ilk sipariş, yalnızca belirli e-posta,
   alt sınır (EUR), kapsam (tüm ürünler / salonlar), kampanyalı ürünlerde geçerli mi. */
export function checkCoupon(c, ctx) {
  if (!c || !c.active) return { error: 'coupon_invalid' };
  if (c.starts && c.starts > ctx.now) return { error: 'coupon_not_started' };
  if (c.ends && c.ends <= ctx.now) return { error: 'coupon_expired' };
  if (c.max_uses > 0 && c.uses >= c.max_uses) return { error: 'coupon_used_up' };
  if (c.email && ctx.email && c.email !== ctx.email) return { error: 'coupon_email' };
  if (c.email && !ctx.email) return { error: 'coupon_need_email' };
  if (c.per_email && ctx.email && ctx.usedByEmail) return { error: 'coupon_used' };
  if (c.first_order && ctx.email && ctx.ordersByEmail > 0) return { error: 'coupon_first' };
  const scope = c.scope || [];
  const ok = ctx.lines.filter((l) => (!scope.length || scope.includes(l.p.salon) || (l.p.also || []).some((x) => scope.includes(x))) && (c.on_sale || !l.sale));
  if (!ok.length) return { error: 'coupon_scope' };
  const el_eur = ok.reduce((a, l) => a + l.unit_eur * l.qty, 0), el_cur = ok.reduce((a, l) => a + l.unit_cur * l.qty, 0);
  if (c.min_eur > 0 && ctx.subtotal_eur < c.min_eur) return { error: 'coupon_min', min_eur: c.min_eur };
  return { el_eur, el_cur };
}

/* Sepet özeti: ara toplam, indirim, kargo, toplam (EUR ve müşterinin para biriminde). */
export function quote({ lines, country, currency, rate, settings, coupon, couponCtx }) {
  const subtotal_eur = lines.reduce((a, l) => a + l.unit_eur * l.qty, 0);
  const subtotal_cur = lines.reduce((a, l) => a + l.unit_cur * l.qty, 0);
  let discount_eur = 0, discount_cur = 0, freeShip = false, cerr = null, applied = null;
  if (coupon) {
    const r = checkCoupon(coupon, { ...couponCtx, lines, subtotal_eur });
    if (r.error) cerr = r;
    else {
      if (coupon.kind === 'percent') { const v = Math.min(100, Math.max(0, coupon.value)); discount_eur = Math.round((r.el_eur * v) / 100); discount_cur = Math.round((r.el_cur * v) / 100); }
      else if (coupon.kind === 'amount') { discount_eur = Math.min(coupon.value, r.el_eur); discount_cur = Math.min(conv(coupon.value, currency, rate), r.el_cur); }
      else if (coupon.kind === 'ship') freeShip = true;
      applied = { code: coupon.code, kind: coupon.kind, value: coupon.value };
    }
  }
  const sh = shippingFor(country, subtotal_eur - discount_eur, settings);
  const shipping_eur = freeShip ? 0 : sh.fee_eur, shipping_cur = freeShip ? 0 : conv(sh.fee_eur, currency, rate);
  return {
    subtotal_eur, subtotal_cur, discount_eur, discount_cur, shipping_eur, shipping_cur,
    total_eur: subtotal_eur - discount_eur + shipping_eur, total_cur: subtotal_cur - discount_cur + shipping_cur,
    zone: sh.zone, duty: sh.duty, free_over: sh.free_over, free_over_cur: sh.free_over ? conv(sh.free_over, currency, rate) : 0, days: sh.days,
    coupon: applied, couponError: cerr,
  };
}

// Okunması kolay, tahmin edilmesi zor kupon kodu (karışan harfler yok: 0/O, 1/I).
export function couponCode(prefix = 'VP') {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = globalThis.crypto.getRandomValues(new Uint8Array(8));
  const s = [...b].map((x) => A[x % A.length]).join('');
  return `${prefix}-${s.slice(0, 4)}-${s.slice(4)}`;
}
