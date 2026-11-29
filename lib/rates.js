// Güncel döviz kurları (anahtar gerekmez). Fiyatlar EUR girilir; TL, USD ve RON fiyatları bu kurlarla hesaplanır.
//   tcmb: Türkiye Cumhuriyet Merkez Bankası günlük kurları (döviz satış)   https://www.tcmb.gov.tr/kurlar/today.xml
//   ecb:  Avrupa Merkez Bankası referans kurları (EUR bazlı)                https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml
//   mix (varsayılan): TL için TCMB, USD ve RON için ECB; biri yanıt vermezse öteki kullanılır.
async function get(url) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15_000);
  const host = new URL(url).hostname.replace(/^www\./, '');
  let r;
  try { r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'VizyonPelle/1.0' } }); }
  catch { throw new Error(`${host} adresine ulaşılamadı`); }
  try { if (!r.ok) throw new Error(`${host} ${r.status} yanıtı verdi`); return await r.text(); }
  finally { clearTimeout(timer); }
}
export async function ecb() {
  const x = await get('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml');
  const date = (x.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/) || [])[1], r = {};
  for (const m of x.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)) r[m[1]] = Number(m[2]);
  if (!(r.TRY > 0 && r.USD > 0 && r.RON > 0)) throw new Error('ECB yanıtı okunamadı');
  return { date, src: 'ECB', TRY: r.TRY, USD: r.USD, RON: r.RON };
}
export async function tcmb() {
  const x = await get('https://www.tcmb.gov.tr/kurlar/today.xml');
  const d = (x.match(/Date="(\d{2})\/(\d{2})\/(\d{4})"/) || []), date = d[3] ? `${d[3]}-${d[1]}-${d[2]}` : '';
  const sell = (code) => { const b = x.match(new RegExp(`CurrencyCode="${code}"[\\s\\S]*?<\\/Currency>`)); if (!b) return 0; const unit = Number((b[0].match(/<Unit>(\d+)<\/Unit>/) || [])[1] || 1), v = Number((b[0].match(/<ForexSelling>([\d.]+)<\/ForexSelling>/) || [])[1]); return v > 0 ? v / unit : 0; };
  const eur = sell('EUR'), usd = sell('USD'), ron = sell('RON');
  if (!(eur > 0 && usd > 0 && ron > 0)) throw new Error('TCMB yanıtı okunamadı');
  return { date, src: 'TCMB', TRY: eur, USD: eur / usd, RON: eur / ron };
}
// 1 EUR = ? TRY / USD / RON
export async function fetchRates(source = 'mix') {
  if (source === 'ecb') return ecb();
  if (source === 'tcmb') return tcmb();
  const [t, e] = await Promise.allSettled([tcmb(), ecb()]);
  if (t.status === 'rejected' && e.status === 'rejected') throw new Error(`${t.reason?.message}; ${e.reason?.message}`);
  if (t.status === 'rejected') return { ...e.value, note: 'TCMB yanıt vermedi, TL kuru ECB' };
  if (e.status === 'rejected') return t.value;
  return { date: t.value.date || e.value.date, src: 'TCMB + ECB', TRY: t.value.TRY, USD: e.value.USD, RON: e.value.RON };
}
