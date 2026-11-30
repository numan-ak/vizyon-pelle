// Türkçe metinleri İngilizce, Hırvatça ve Rumenceye çevirir (ürün adı, malzeme, açıklama; duyuru ve hero metinleri).
// Servis: DeepL (sunucu ortam değişkeni DEEPL_API_KEY; ":fx" ile biten anahtar ücretsiz plan → api-free.deepl.com).
// Anahtar yoksa hiçbir metin dışarı gönderilmez; panel uyarır.
const DK = () => (process.env.DEEPL_API_KEY || '').trim();
const provider = () => (DK() ? 'deepl' : '');
export const translateInfo = () => { const p = provider(); return { live: !!p, provider: p ? 'DeepL' : '' }; };

async function deepl(fields, to) {
  const key = DK(), host = key.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com';
  const keys = Object.keys(fields).filter((k) => String(fields[k] || '').trim()), out = {};
  for (const l of to) {
    out[l] = Object.fromEntries(Object.keys(fields).map((k) => [k, '']));
    if (!keys.length) continue;
    const r = await fetch(`${host}/v2/translate`, {
      method: 'POST', headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: keys.map((k) => fields[k]), source_lang: 'TR', target_lang: l === 'en' ? 'EN-GB' : l.toUpperCase(), preserve_formatting: true, context: 'Luxury fur and leather boutique product copy. Keep proper names unchanged.' }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(`DeepL ${r.status}: ${j.message || ''}`.trim()), { status: 502 });
    keys.forEach((k, i) => { out[l][k] = j.translations?.[i]?.text || ''; });
  }
  return out;
}

// fields: { anahtar: 'Türkçe metin' } → { en: {anahtar: ...}, hr: {...}, ro: {...} }
export async function translate(fields, to = ['en', 'hr', 'ro'], kind = 'product') {
  const p = provider();
  if (!p) throw Object.assign(new Error('Çeviri servisi bağlı değil (DEEPL_API_KEY).'), { status: 503 });
  const clean = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, String(v ?? '').slice(0, 3000)]));
  const res = await deepl(clean, to);
  // yalnız istenen dil ve anahtarlar, düz metin
  return Object.fromEntries(to.map((l) => [l, Object.fromEntries(Object.keys(clean).map((k) => [k, clean[k].trim() ? String(res?.[l]?.[k] ?? '').trim().slice(0, 3000) : '']))]));
}
