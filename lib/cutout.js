// Ürün fotoğrafı dekupe (arka plan ve manken temizleme). Anahtar yoksa hiçbir şey dışarı gönderilmez.
// Kürk gibi saçaklı kenarlarda tüy tüy maske çıkaran iki servis desteklenir:
//   PHOTOROOM_API_KEY   Photoroom (sandbox_ ile başlayan anahtar: ücretsiz test, filigranlı sonuç)
//   PHOTOROOM_MANNEQUIN 1 ise "mankeni de kaldır" (Ghost Mannequin, Photoroom Plus planı)
//   REMOVEBG_API_KEY    remove.bg (type=product, tam çözünürlük)
//   CUTOUT_PROVIDER     ikisi de tanımlıysa hangisi: photoroom | removebg (varsayılan photoroom)
// Uç noktalar:
//   Photoroom arka plan:  POST https://sdk.photoroom.com/v1/segment     form: image_file, format=png, size=full
//   Photoroom düzenleme:  POST https://image-api.photoroom.com/v2/edit  form: imageFile, removeBackground=true, ghostMannequin.mode=ai.auto, export.format=png, outputSize=originalImage
//   remove.bg:            POST https://api.remove.bg/v1.0/removebg      form: image_file, size=full, type=product, format=png, crop=false
const PR = () => (process.env.PHOTOROOM_API_KEY || '').trim();
const RB = () => (process.env.REMOVEBG_API_KEY || '').trim();
const provider = () => {
  const want = (process.env.CUTOUT_PROVIDER || '').trim().toLowerCase();
  if (want === 'removebg' && RB()) return 'removebg';
  if (want === 'photoroom' && PR()) return 'photoroom';
  return PR() ? 'photoroom' : RB() ? 'removebg' : '';
};

export const cutoutInfo = () => {
  const p = provider();
  return {
    provider: p === 'photoroom' ? 'Photoroom' : p === 'removebg' ? 'remove.bg' : '',
    live: !!p,
    sandbox: p === 'photoroom' && PR().startsWith('sandbox_'),
    mannequin: !!PR() && process.env.PHOTOROOM_MANNEQUIN === '1',
  };
};

async function call(url, form, headers) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 90_000);
  try {
    const r = await fetch(url, { method: 'POST', headers: { Accept: 'image/png, application/json', ...headers }, body: form, signal: ctl.signal });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) {
      let msg = `${new URL(url).hostname} ${r.status}`;
      try { const j = JSON.parse(await r.text()); const e = j.errors?.[0]?.title || j.detail || j.message || j.error?.message || j.error || ''; msg += ': ' + String(e).slice(0, 200); } catch {}
      throw Object.assign(new Error(msg), { status: r.status });
    }
    return Buffer.from(await r.arrayBuffer());
  } finally { clearTimeout(timer); }
}

const photoroomSegment = (blob) => { const f = new FormData(); f.append('image_file', blob(), 'photo'); f.append('format', 'png'); f.append('size', 'full'); return call('https://sdk.photoroom.com/v1/segment', f, { 'x-api-key': PR() }); };
const removebg = (blob) => { const f = new FormData(); f.append('image_file', blob(), 'photo'); f.append('size', 'full'); f.append('type', 'product'); f.append('format', 'png'); f.append('crop', 'false'); return call('https://api.remove.bg/v1.0/removebg', f, { 'X-Api-Key': RB() }); };

// buf: JPG/PNG/WEBP. mannequin: true ise önce manken (baş, el, ayak) kaldırılır (yalnız Photoroom).
// Dönen: { png: Buffer, mannequin: boolean (gerçekten uygulandı mı), note }
export async function cutout(buf, mime, { mannequin = false } = {}) {
  const p = provider();
  if (!p) throw Object.assign(new Error('Dekupe servisi ayarlı değil (PHOTOROOM_API_KEY ya da REMOVEBG_API_KEY).'), { status: 503 });
  const blob = () => new Blob([buf], { type: mime });
  if (mannequin && cutoutInfo().mannequin) {
    try {
      const f = new FormData();
      f.append('imageFile', blob(), 'photo');
      f.append('removeBackground', 'true');
      f.append('ghostMannequin.mode', 'ai.auto');
      f.append('export.format', 'png');
      f.append('outputSize', 'originalImage');
      return { png: await call('https://image-api.photoroom.com/v2/edit', f, { 'x-api-key': PR() }), mannequin: true, note: '' };
    } catch (e) {
      const png = p === 'removebg' ? await removebg(blob) : await photoroomSegment(blob);
      return { png, mannequin: false, note: `Manken kaldırılamadı (${e.message}); yalnız arka plan temizlendi.` };
    }
  }
  return { png: p === 'removebg' ? await removebg(blob) : await photoroomSegment(blob), mannequin: false, note: '' };
}
