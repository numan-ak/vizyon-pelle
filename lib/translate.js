// Türkçe metinleri İngilizce, Hırvatça ve Rumenceye çevirir (ürün adı, malzeme, açıklama; duyuru ve hero metinleri).
// Servisler (sunucu ortam değişkeni):
//   ANTHROPIC_API_KEY  Claude: lüks kürk butiği üslubu + kürk terimleri sözlüğü ile çevirir (önerilen). Model: TRANSLATE_MODEL (varsayılan claude-sonnet-5-5)
//   DEEPL_API_KEY      DeepL (":fx" ile biten anahtar ücretsiz plan → api-free.deepl.com)
//   TRANSLATE_PROVIDER ikisi de varsa hangisi: claude | deepl (varsayılan claude)
// Anahtar yoksa hiçbir metin dışarı gönderilmez; panel uyarır.
const AK = () => (process.env.ANTHROPIC_API_KEY || '').trim();
const DK = () => (process.env.DEEPL_API_KEY || '').trim();
const provider = () => {
  const want = (process.env.TRANSLATE_PROVIDER || '').trim().toLowerCase();
  if (want === 'deepl' && DK()) return 'deepl';
  if (want === 'claude' && AK()) return 'claude';
  return AK() ? 'claude' : DK() ? 'deepl' : '';
};
export const translateInfo = () => { const p = provider(); return { live: !!p, provider: p === 'claude' ? 'Claude' : p === 'deepl' ? 'DeepL' : '' }; };

const NAMES = { en: 'British English', hr: 'Croatian', ro: 'Romanian' };
// kürk ve deri terimleri: her dilde mağazanın kendi kullandığı karşılıklar (i18n.js ile aynı)
const GLOSSARY = `Turkish → English / Croatian / Romanian
vizon → mink / nerc / nurcă
tilki → fox / lisica / vulpe
gümüş tilki → silver fox / srebrna lisica / vulpe argintie
kızıl tilki → red fox / crvena lisica / vulpe roșie
samur → sable / samur / zibelină
kuzu deri, kuzu nappa → lamb nappa / janjeća nappa koža / piele nappa de miel
süet → suede / brušena koža / piele întoarsă
tam post → full-pelt / od cijelih krzna / din blană integrală
manto → coat / bunda (fur) or kaput (leather) / palton
ceket → jacket / jakna / jachetă
yelek → vest (gilet) / prsluk / vestă
etol → stole / etola / etolă
kalpak → hat / kapa / căciulă
yaka → collar / ovratnik / guler
astar → lining / podstava / căptușeală
el yapımı, elde kesilip dikilir → handmade, hand-cut and hand-finished / ručno izrađeno, ručno krojeno i dovršeno / lucrat manual, croit și finisat manual`;

async function claude(fields, to, kind) {
  const model = (process.env.TRANSLATE_MODEL || 'claude-sonnet-5-5').trim();
  const sys = `You translate product copy for Vizyon Pelle, a luxury fur and leather atelier in Istanbul selling worldwide.
Translate the Turkish JSON values into: ${to.map((l) => `${l} (${NAMES[l]})`).join(', ')}.
Rules:
- Natural, refined luxury-fashion tone as written by a native copywriter in each language; never word-for-word. Keep it concise, same length and meaning; add nothing, omit nothing.
- Keep proper names and model names unchanged (e.g. Siena, Noir, Aurora, Milano, Vizyon Pelle). Keep numbers and sizes unchanged.
- Product names: Title Case in English; normal capitalisation in Croatian and Romanian. Use correct diacritics (č ć đ š ž; ă â î ș ț with comma below).
- Use this terminology:
${GLOSSARY}
- Content type: ${kind}.
Reply with ONLY a JSON object: {"${to.join('": {...}, "')}": {...}} where each value has exactly the same keys as the input. No commentary.`;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60_000);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': AK(), 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 4000, temperature: 0.2, system: sys, messages: [{ role: 'user', content: JSON.stringify(fields) }] }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(`Claude ${r.status}: ${j.error?.message || ''}`.trim()), { status: 502 });
    const text = (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
    const m = text.match(/\{[\s\S]*\}/); if (!m) throw Object.assign(new Error('Çeviri yanıtı okunamadı.'), { status: 502 });
    return JSON.parse(m[0]);
  } finally { clearTimeout(timer); }
}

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
  if (!p) throw Object.assign(new Error('Çeviri servisi bağlı değil (ANTHROPIC_API_KEY ya da DEEPL_API_KEY).'), { status: 503 });
  const clean = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, String(v ?? '').slice(0, 3000)]));
  const res = p === 'claude' ? await claude(clean, to, kind) : await deepl(clean, to);
  // yalnız istenen dil ve anahtarlar, düz metin
  return Object.fromEntries(to.map((l) => [l, Object.fromEntries(Object.keys(clean).map((k) => [k, clean[k].trim() ? String(res?.[l]?.[k] ?? '').trim().slice(0, 3000) : '']))]));
}
