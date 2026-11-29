/* Vizyon Pelle — ürün görseli düzenleyici (yalnız admin).
   Kaynaklar: özgün fotoğraf (orig) + dekupe maskesi (alpha). Maske fırçayla silinir / geri getirilir, kementle alan silinir / geri getirilir.
   Ürün standart tuvale (1600×2000, üstte askı payı) oturtulur: ölçek, konum, döndürme, yatay çevirme. Işık ve renk: pozlama, kontrast,
   gölgeler, doygunluk, sıcaklık. Kenar: daralt / genişlet, yumuşat (kürkte varsayılan 0: tüy uçları korunur).
   Kaydedince: WEBP (alfa) büyük + küçük sürüm, ayrıca yeniden düzenleyebilmek için özgün fotoğraf, maske ve ayarlar sunucuya gider.
   Hiçbir dış kütüphane yok; dokunmatikte iki parmakla yakınlaştırma ve kaydırma. */
window.VPEditor = (() => {
  const OUT = { W: 1600, H: 2000, top: 240, side: 88, bottom: 48 };
  const WORK = 2000; // düzenleme çözünürlüğü (uzun kenar): ürün çıktıda en fazla ~1700 px, kürk ayrıntısı korunur
  const SMALL = { W: 512, H: 640 };
  const DEF = { scale: 1, dx: 0, dy: 0, rot: 0, flip: false, exp: 0, con: 0, sh: 0, sat: 0, warm: 0, choke: 0, feather: 0, fit: null };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const ctx2 = (c) => c.getContext('2d', { willReadFrequently: true });
  let webpOK = null;
  const canWebp = () => (webpOK ??= mk(2, 2).toDataURL('image/webp').startsWith('data:image/webp'));
  const enc = (c, q) => (canWebp() ? c.toDataURL('image/webp', q) : c.toDataURL('image/png'));

  // görseli çalışma çözünürlüğüne indirir
  function toWork(src, max = WORK) {
    const w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height, k = Math.min(1, max / Math.max(w0, h0));
    const c = mk(Math.round(w0 * k), Math.round(h0 * k)), g = ctx2(c); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); return c;
  }
  // saydam pikselleri sayar: hazır dekupe mi?
  function hasAlpha(c) {
    const d = ctx2(c).getImageData(0, 0, c.width, c.height).data; let n = 0;
    for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) n++;
    return n > (d.length / 28) * 0.04;
  }

  /* ---------- durum ----------
     orig: opak fotoğraf (geri getirme fırçası buradan alır), fg: dekupe servisinin renkleri (kenarda arka plan rengi temizlenmiş),
     mask: Uint8 alfa (ham), edge: kenar işlemli alfa, rgb: ışık/renk uygulanmış ImageData (alfa = edge) */
  function build(origSrc, cutSrc, edit) {
    const orig = toWork(origSrc), W = orig.width, H = orig.height;
    const od = ctx2(orig).getImageData(0, 0, W, H).data;
    const base = new Uint8ClampedArray(W * H * 4), mask = new Uint8ClampedArray(W * H);
    if (cutSrc) {
      const c = mk(W, H), g = ctx2(c); g.imageSmoothingQuality = 'high'; g.drawImage(cutSrc, 0, 0, W, H);
      const cd = g.getImageData(0, 0, W, H).data;
      for (let i = 0, p = 0; p < W * H; p++, i += 4) {
        const a = cd[i + 3]; mask[p] = a;
        if (a > 24) { base[i] = cd[i]; base[i + 1] = cd[i + 1]; base[i + 2] = cd[i + 2]; } else { base[i] = od[i]; base[i + 1] = od[i + 1]; base[i + 2] = od[i + 2]; }
        base[i + 3] = 255;
      }
    } else { base.set(od); mask.fill(255); }
    // hazır dekupe tek kaynaksa (orig = cut) saydam yerlerin rengi anlamsızdır; geri getirme yine de çalışır
    const st = { W, H, orig, base, mask, edge: mask, params: { ...DEF, ...(edit || {}) }, rgb: new ImageData(W, H), cv: mk(W, H) };
    if (!st.params.fit) st.params.fit = bboxOf(mask, W, H);
    recolor(st); reedge(st);
    return st;
  }
  function bboxOf(m, W, H) {
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) { const o = y * W; for (let x = 0; x < W; x++) if (m[o + x] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 < 0) return { x0: 0, y0: 0, bw: W, bh: H };
    return { x0, y0, bw: x1 - x0 + 1, bh: y1 - y0 + 1 };
  }
  // ışık ve renk: kanal başına tablo (pozlama, kontrast, gölgeler) + piksel başına doygunluk ve sıcaklık
  function recolor(st) {
    const P = st.params, d = st.rgb.data, b = st.base, f = 2 ** P.exp, lut = new Uint8ClampedArray(256);
    for (let v = 0; v < 256; v++) { let x = v * f; x = (x - 128) * (1 + P.con) + 128; x += P.sh * 60 * (1 - clamp(x, 0, 255) / 255) ** 2; lut[v] = x; }
    const s = 1 + P.sat, wr = P.warm * 18, wb = -P.warm * 22, wg = P.warm * 4, plain = !P.sat && !P.warm;
    for (let i = 0; i < d.length; i += 4) {
      let r = lut[b[i]], g = lut[b[i + 1]], bl = lut[b[i + 2]];
      if (!plain) { const l = 0.2126 * r + 0.7152 * g + 0.0722 * bl; r = l + (r - l) * s + wr; g = l + (g - l) * s + wg; bl = l + (bl - l) * s + wb; }
      d[i] = r; d[i + 1] = g; d[i + 2] = bl;
    }
  }
  // kenar: daralt (−) / genişlet (+) ve yumuşat; ikisi de 0 ise ham maske kullanılır (tüy uçları aynen kalır)
  function boxBlur(src, W, H, r) {
    if (r < 1) return src;
    const tmp = new Float32Array(W * H), out = new Uint8ClampedArray(W * H), n = r * 2 + 1;
    for (let y = 0; y < H; y++) { const o = y * W; let s = 0; for (let x = -r; x <= r; x++) s += src[o + clamp(x, 0, W - 1)]; for (let x = 0; x < W; x++) { tmp[o + x] = s / n; s += src[o + Math.min(W - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[clamp(y, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { out[y * W + x] = s / n; s += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x]; } }
    return out;
  }
  function reedge(st) {
    const P = st.params, { W, H } = st;
    let e = st.mask;
    if (P.choke) {
      const b = boxBlur(st.mask, W, H, Math.abs(P.choke)), o = new Uint8ClampedArray(W * H);
      if (P.choke < 0) for (let i = 0; i < o.length; i++) o[i] = (b[i] - 128) * 2.2 + 128 > 0 ? Math.min(st.mask[i], clamp((b[i] - 128) * 2.2 + 128, 0, 255)) : 0;
      else for (let i = 0; i < o.length; i++) o[i] = Math.max(st.mask[i], clamp(b[i] * 2, 0, 255));
      e = o;
    }
    if (P.feather) e = boxBlur(e, W, H, P.feather);
    st.edge = e; writeAlpha(st, 0, 0, W, H);
  }
  function writeAlpha(st, x0, y0, x1, y1) {
    const { W } = st, d = st.rgb.data, e = st.edge;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(st.W, Math.ceil(x1)); y1 = Math.min(st.H, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) d[(y * W + x) * 4 + 3] = e[y * W + x];
    ctx2(st.cv).putImageData(st.rgb, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
  const fullPut = (st) => ctx2(st.cv).putImageData(st.rgb, 0, 0);

  // ürün → tuval dönüşümü (çıktı pikseli)
  function T(st) {
    const P = st.params, f = P.fit, k = Math.min((OUT.W - OUT.side * 2) / f.bw, (OUT.H - OUT.top - OUT.bottom) / f.bh) * P.scale;
    return new DOMMatrix().translate(OUT.W / 2 + P.dx, OUT.top + P.dy + (f.bh * k) / 2).rotate(P.rot).scale(P.flip ? -k : k, k).translate(-(f.x0 + f.bw / 2), -(f.y0 + f.bh / 2));
  }
  // kaydedilecek dosyalar
  function output(st) {
    const o = mk(OUT.W, OUT.H), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.setTransform(T(st)); g.drawImage(st.cv, 0, 0);
    const s = mk(SMALL.W, SMALL.H), gs = s.getContext('2d'); gs.imageSmoothingQuality = 'high'; gs.drawImage(o, 0, 0, SMALL.W, SMALL.H);
    // ana kaynak: renkler + ham maske (yeniden açınca aynı yerden devam)
    const m = mk(st.W, st.H), gm = ctx2(m), md = new ImageData(st.W, st.H);
    for (let i = 0, p = 0; p < st.W * st.H; p++, i += 4) { md.data[i] = st.base[i]; md.data[i + 1] = st.base[i + 1]; md.data[i + 2] = st.base[i + 2]; md.data[i + 3] = st.mask[p]; }
    gm.putImageData(md, 0, 0);
    const big = enc(o, 0.93), small = enc(s, 0.88);
    const edit = { ...st.params }; ['scale', 'dx', 'dy', 'rot', 'exp', 'con', 'sh', 'sat', 'warm'].forEach((k) => { edit[k] = +(+edit[k]).toFixed(4); });
    return { dataUrl: big, small: small.slice(5, 15) === big.slice(5, 15) ? small : undefined, cut: true, src: { orig: canWebp() ? st.orig.toDataURL('image/webp', 0.92) : st.orig.toDataURL('image/jpeg', 0.92), master: canWebp() ? m.toDataURL('image/webp', 0.95) : m.toDataURL('image/png'), edit }, webp: canWebp() };
  }

  /* ---------- düz fon temizleme (anahtar yokken) ---------- */
  function flatMask(st) {
    const { W, H } = st, d = st.base, ring = [];
    const take = (x, y) => { const i = (y * W + x) * 4; ring.push([d[i], d[i + 1], d[i + 2]]); };
    for (let x = 0; x < W; x += 3) { take(x, 0); take(x, H - 1); } for (let y = 0; y < H; y += 3) { take(0, y); take(W - 1, y); }
    const med = [0, 1, 2].map((k) => ring.map((p) => p[k]).sort((a, b) => a - b)[ring.length >> 1]);
    const dev = Math.sqrt(ring.reduce((a, p) => a + (p[0] - med[0]) ** 2 + (p[1] - med[1]) ** 2 + (p[2] - med[2]) ** 2, 0) / ring.length);
    if (dev > 40) throw new Error('Fon düz değil (mekân fotoğrafı). Otomatik dekupe servisi ya da fırça/kement kullanın.');
    const tol = Math.max(22, Math.min(48, dev * 2.6)), t2 = tol * tol, soft = (tol * 1.6) ** 2;
    const dist = (p) => { const i = p * 4, a = d[i] - med[0], b = d[i + 1] - med[1], e = d[i + 2] - med[2]; return a * a + b * b + e * e; };
    const bg = new Uint8Array(W * H), stack = [];
    for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
    while (stack.length) { const p = stack.pop(); if (bg[p] || dist(p) >= t2) continue; bg[p] = 1; const x = p % W; if (x > 0) stack.push(p - 1); if (x < W - 1) stack.push(p + 1); if (p >= W) stack.push(p - W); if (p < W * (H - 1)) stack.push(p + W); }
    // kenarda yumuşak geçiş: fona komşu ürün pikselleri renk uzaklığına göre yarı saydam (tüy uçları sert kesilmez)
    const m = st.mask;
    for (let p = 0; p < W * H; p++) {
      if (bg[p]) { m[p] = 0; continue; }
      const x = p % W, nb = (x > 0 && bg[p - 1]) || (x < W - 1 && bg[p + 1]) || (p >= W && bg[p - W]) || (p < W * (H - 1) && bg[p + W]);
      m[p] = nb ? clamp(((dist(p) - t2) / (soft - t2)) * 255, 40, 255) : 255;
    }
  }

  /* ---------- arayüz ---------- */
  const ICON = {
    move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
    erase: 'M4 17l9-9 6 6-6 6H8zM10 11l6 6M4 21h16',
    restore: 'M12 3l2.6 5.6L20 9.4l-4 4 1 5.6-5-2.8-5 2.8 1-5.6-4-4 5.4-.8z',
    lasso: 'M5 9c0-3 3.5-5 7.5-5S20 6 20 9s-3.5 5-7.5 5c-1.6 0-3-.3-4.2-.8M7 14c-1.6 1-2 2.6-1 3.8 1 1.2 3 1 3.6-.6',
    lassoR: 'M5 9c0-3 3.5-5 7.5-5S20 6 20 9s-3.5 5-7.5 5c-1.6 0-3-.3-4.2-.8M7 14c-1.6 1-2 2.6-1 3.8 1 1.2 3 1 3.6-.6M17 15v6M14 18h6',
    hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7S5 18.5 4 16l-1.5-3.5a1.5 1.5 0 0 1 2.6-1.4L8 15',
    undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4', redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h4',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const BGS = { checker: 'Kareli', light: 'Açık salon', dark: 'Koyu salon', white: 'Beyaz' };
  const HOOK = (col) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent((window.VP?.CUT_HOOK || '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2000" ').replace(/class="hg1"/g, `stroke="${col[0]}"`).replace(/class="hg2"/g, `stroke="${col[1]}"`).replace(/ class="hook"/, ''));

  /* open({ origSrc, cutSrc, edit, title, live, onAuto(origCanvas) → Promise<img>, onSave(result) → Promise }) */
  function open(opt) {
    return new Promise((resolve) => {
      const st = build(opt.origSrc, opt.cutSrc, opt.edit);
      const undo = [], redo = [];
      let tool = 'erase', size = 40, hard = 0.6, bg = 'checker', guides = true, before = false, dirty = false;
      let vz = 1, vx = 0, vy = 0; // görünüm yakınlaştırma ve kaydırma (çıktıyı değiştirmez)
      const root = document.createElement('div'); root.className = 'vped'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Görsel düzenleyici');
      const sl = (id, label, min, max, step, val, fmt = (v) => v) => `<label class="vpsl"><span>${label}<output id="o_${id}">${fmt(val)}</output></span><input type="range" id="s_${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
      const P = st.params;
      root.innerHTML = `
        <header class="vphead"><b>${opt.title || 'Görsel düzenleyici'}</b>
          <div class="vpgrp"><button type="button" class="vpib" id="vUndo" title="Geri al (Ctrl+Z)" aria-label="Geri al">${ic('undo')}</button><button type="button" class="vpib" id="vRedo" title="Yinele (Ctrl+Shift+Z)" aria-label="Yinele">${ic('redo')}</button>
          <button type="button" class="vpib" id="vBefore" title="Basılı tutun: özgün fotoğraf" aria-label="Önce / sonra">${ic('eye')}</button></div>
          <div class="vpgrp"><button type="button" class="btn ghost" id="vCancel">Vazgeç</button><button type="button" class="btn" id="vSave">Kaydet</button></div></header>
        <div class="vpbody">
          <aside class="vptools" aria-label="Araçlar">
            <div class="vptl">${[['move', 'Taşı (V)'], ['erase', 'Sil fırçası (E)'], ['restore', 'Geri getir fırçası (R)'], ['lasso', 'Kementle sil (L)'], ['lassoR', 'Kementle geri getir (Shift+L)'], ['hand', 'Görünümü kaydır (H / boşluk)']].map(([k, l]) => `<button type="button" class="vpib" data-tool="${k}" title="${l}" aria-label="${l}">${ic(k)}</button>`).join('')}</div>
            ${sl('size', 'Fırça', 4, 300, 1, size)}${sl('hard', 'Sertlik', 0, 1, 0.05, hard, (v) => Math.round(v * 100) + '%')}
            <div class="vpzoom"><button type="button" class="vpib" id="vZo" aria-label="Uzaklaştır">−</button><output id="vZv">100%</output><button type="button" class="vpib" id="vZi" aria-label="Yakınlaştır">+</button><button type="button" class="vptxt" id="vZf">Sığdır</button></div>
            <div class="vpbg">${Object.entries(BGS).map(([k, l]) => `<button type="button" data-bg="${k}" aria-pressed="${k === bg}" title="Zemin: ${l}"><i class="b-${k}"></i></button>`).join('')}</div>
            <label class="check"><input type="checkbox" id="vGuide" checked> Askı ve kılavuz</label>
          </aside>
          <div class="vpstage" id="vStage"><canvas id="vCv"></canvas><p class="vphint" id="vHint"></p></div>
          <aside class="vpprops" aria-label="Ayarlar">
            <details open><summary>Yerleşim</summary>${sl('scale', 'Ölçek', 0.5, 1.6, 0.01, P.scale, (v) => Math.round(v * 100) + '%')}${sl('rot', 'Döndür', -15, 15, 0.1, P.rot, (v) => (+v).toFixed(1) + '°')}
              <div class="vprow"><button type="button" class="vptxt" id="vFlip">Yatay çevir</button><button type="button" class="vptxt" id="vFit">Ortala ve sığdır</button></div></details>
            <details open><summary>Işık ve renk</summary>${sl('exp', 'Pozlama', -1, 1, 0.01, P.exp)}${sl('con', 'Kontrast', -0.5, 0.5, 0.01, P.con)}${sl('sh', 'Gölgeler', -1, 1, 0.01, P.sh)}${sl('sat', 'Doygunluk', -1, 1, 0.01, P.sat)}${sl('warm', 'Sıcaklık', -1, 1, 0.01, P.warm)}
              <div class="vprow"><button type="button" class="vptxt" id="vCol0">Işık ve rengi sıfırla</button></div></details>
            <details open><summary>Kenar</summary>${sl('choke', 'Daralt ↔ genişlet', -4, 4, 1, P.choke, (v) => (v > 0 ? '+' : '') + v + ' px')}${sl('feather', 'Yumuşat', 0, 4, 1, P.feather, (v) => v + ' px')}
              <p class="vpnote">Kürkte ikisi de 0 önerilir: tüy uçları olduğu gibi kalır. Sert kenarlı deri ürünlerde 1 px yumuşatma iyi sonuç verir.</p></details>
            <details open><summary>Otomatik</summary><div class="vprow col">
              ${opt.onAuto ? '<button type="button" class="vptxt" id="vAuto">Servisle yeniden dekupe</button>' : '<p class="vpnote">Otomatik dekupe servisi bağlı değil (Ayarlar).</p>'}
              <button type="button" class="vptxt" id="vFlat">Düz fonu temizle</button>
              <button type="button" class="vptxt" id="vAll">Tüm fotoğrafı geri getir</button>
              <button type="button" class="vptxt" id="vClear">Tümünü sil (sıfırdan kement)</button></div></details>
            <p class="vpnote" id="vMsg" aria-live="polite">${canWebp() ? '' : 'Bu tarayıcı WEBP üretemiyor (Safari): görsel PNG kaydedilir. Chrome, Edge ya da Firefox önerilir.'}</p>
          </aside>
        </div>`;
      document.body.append(root); document.documentElement.classList.add('vped-open');
      const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
      const cv = $('#vCv'), g = cv.getContext('2d'), stage = $('#vStage');
      const msg = (t) => { $('#vMsg').textContent = t; };
      const hook = new Image(); hook.src = HOOK(['#a8875a', '#f3dfb5']); hook.onload = () => draw();
      let checker = null;
      const BGC = { light: '#f1e8dc', dark: '#241a14', white: '#ffffff' };

      /* görünüm: çıktı tuvalini sahneye sığdır × yakınlaştırma + kaydırma */
      let SW = 0, SH = 0, dpr = 1;
      const V = () => { const k0 = Math.min((SW - 40) / OUT.W, (SH - 40) / OUT.H) * vz; return new DOMMatrix().translate(SW / 2 + vx, SH / 2 + vy).scale(k0).translate(-OUT.W / 2, -OUT.H / 2); };
      const fitStage = () => { dpr = Math.min(devicePixelRatio || 1, 2); SW = stage.clientWidth; SH = stage.clientHeight; cv.width = SW * dpr; cv.height = SH * dpr; cv.style.width = SW + 'px'; cv.style.height = SH + 'px'; draw(); };
      let raf = 0; const draw = () => { if (!raf) raf = requestAnimationFrame(paint); };
      let cursor = null, lasso = null;
      function paint() {
        raf = 0; if (!SW) return;
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, SW, SH); g.fillStyle = '#1b1714'; g.fillRect(0, 0, SW, SH);
        const v = V();
        g.save(); g.setTransform(new DOMMatrix([dpr, 0, 0, dpr, 0, 0]).multiply(v));
        // zemin
        if (bg === 'checker') { if (!checker) { const c = mk(32, 32), x = c.getContext('2d'); x.fillStyle = '#fbf8f3'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#e8e0d4'; x.fillRect(0, 0, 16, 16); x.fillRect(16, 16, 16, 16); checker = g.createPattern(c, 'repeat'); } g.fillStyle = checker; } else g.fillStyle = BGC[bg];
        g.fillRect(0, 0, OUT.W, OUT.H);
        g.beginPath(); g.rect(0, 0, OUT.W, OUT.H); g.clip();
        if (guides && hook.complete && !before) g.drawImage(hook, 0, 0, OUT.W, OUT.H);
        g.imageSmoothingQuality = 'high';
        const t = T(st);
        g.save(); g.transform(t.a, t.b, t.c, t.d, t.e, t.f);
        if (before) g.drawImage(st.orig, 0, 0); else g.drawImage(st.cv, 0, 0);
        g.restore();
        if (guides) { g.strokeStyle = 'rgba(184,149,95,.55)'; g.lineWidth = 2 / v.a; g.setLineDash([12 / v.a, 10 / v.a]); g.beginPath(); g.moveTo(0, OUT.top); g.lineTo(OUT.W, OUT.top); g.moveTo(OUT.side, 0); g.lineTo(OUT.side, OUT.H); g.moveTo(OUT.W - OUT.side, 0); g.lineTo(OUT.W - OUT.side, OUT.H); g.moveTo(0, OUT.H - OUT.bottom); g.lineTo(OUT.W, OUT.H - OUT.bottom); g.stroke(); g.setLineDash([]); }
        g.restore();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; const tl = v.transformPoint(new DOMPoint(0, 0)), br = v.transformPoint(new DOMPoint(OUT.W, OUT.H)); g.strokeRect(tl.x + 0.5, tl.y + 0.5, br.x - tl.x, br.y - tl.y);
        // kement izi
        if (lasso && lasso.length > 1) { const m = v.multiply(T(st)); g.beginPath(); lasso.forEach((p, i) => { const q = m.transformPoint(new DOMPoint(p[0], p[1])); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath(); g.fillStyle = tool === 'lasso' ? 'rgba(200,60,60,.18)' : 'rgba(60,160,90,.18)'; g.fill(); g.strokeStyle = '#fff'; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]); }
        // fırça imleci
        if (cursor && (tool === 'erase' || tool === 'restore')) { g.beginPath(); g.arc(cursor.x, cursor.y, size / 2, 0, Math.PI * 2); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = tool === 'erase' ? '#ffb4a8' : '#b8f0c4'; g.lineWidth = 1.2; g.stroke(); if (hard < 1) { g.beginPath(); g.arc(cursor.x, cursor.y, (size / 2) * hard, 0, Math.PI * 2); g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); } }
        $('#vZv').textContent = Math.round(vz * 100) + '%';
      }

      /* geri al / yinele */
      const snap = () => ({ mask: st.mask.slice(), params: JSON.parse(JSON.stringify(st.params)) });
      const push = () => { undo.push(snap()); if (undo.length > 24) undo.shift(); redo.length = 0; dirty = true; syncUR(); };
      const apply = (s) => { const colorChanged = ['exp', 'con', 'sh', 'sat', 'warm'].some((k) => s.params[k] !== st.params[k]); st.mask.set(s.mask); Object.assign(st.params, s.params); if (colorChanged) recolor(st); reedge(st); syncSliders(); draw(); };
      const syncUR = () => { $('#vUndo').disabled = !undo.length; $('#vRedo').disabled = !redo.length; };
      $('#vUndo').onclick = () => { if (!undo.length) return; redo.push(snap()); apply(undo.pop()); syncUR(); };
      $('#vRedo').onclick = () => { if (!redo.length) return; undo.push(snap()); apply(redo.pop()); syncUR(); };

      /* kaydırıcılar */
      const FMT = { scale: (v) => Math.round(v * 100) + '%', rot: (v) => (+v).toFixed(1) + '°', choke: (v) => (v > 0 ? '+' : '') + v + ' px', feather: (v) => v + ' px', size: (v) => v, hard: (v) => Math.round(v * 100) + '%' };
      const out = (k, v) => { const o = $('#o_' + k); if (o) o.textContent = (FMT[k] || ((x) => (+x).toFixed(2)))(v); };
      const syncSliders = () => { for (const k of ['scale', 'rot', 'exp', 'con', 'sh', 'sat', 'warm', 'choke', 'feather']) { $('#s_' + k).value = st.params[k]; out(k, st.params[k]); } };
      let colT = 0, edgeT = 0, sliding = false;
      for (const k of ['scale', 'rot', 'exp', 'con', 'sh', 'sat', 'warm', 'choke', 'feather']) {
        const el = $('#s_' + k);
        el.addEventListener('pointerdown', () => { if (!sliding) { push(); sliding = true; } });
        el.addEventListener('keydown', () => { if (!sliding) { push(); sliding = true; } });
        el.addEventListener('change', () => { sliding = false; });
        el.addEventListener('input', () => {
          st.params[k] = +el.value; out(k, el.value);
          if (['exp', 'con', 'sh', 'sat', 'warm'].includes(k)) { clearTimeout(colT); colT = setTimeout(() => { recolor(st); fullPut(st); draw(); }, 40); }
          else if (k === 'choke' || k === 'feather') { clearTimeout(edgeT); edgeT = setTimeout(() => { reedge(st); draw(); }, 60); }
          else draw();
        });
      }
      $('#s_size').oninput = (e) => { size = +e.target.value; out('size', size); draw(); };
      $('#s_hard').oninput = (e) => { hard = +e.target.value; out('hard', hard); draw(); };
      $('#vFlip').onclick = () => { push(); st.params.flip = !st.params.flip; draw(); };
      $('#vFit').onclick = () => { push(); Object.assign(st.params, { fit: bboxOf(st.mask, st.W, st.H), scale: 1, dx: 0, dy: 0, rot: 0 }); syncSliders(); draw(); };
      $('#vCol0').onclick = () => { push(); Object.assign(st.params, { exp: 0, con: 0, sh: 0, sat: 0, warm: 0 }); recolor(st); fullPut(st); syncSliders(); draw(); };
      $('#vAll').onclick = () => { push(); st.mask.fill(255); reedge(st); draw(); };
      $('#vClear').onclick = () => { push(); st.mask.fill(0); reedge(st); setTool('lassoR'); draw(); msg('Ürünün çevresini "Kementle geri getir" ile çizin.'); };
      $('#vFlat').onclick = () => { try { push(); flatMask(st); reedge(st); draw(); msg('Düz fon temizlendi. Kalan yerleri fırçayla düzeltin.'); } catch (e) { undo.pop(); syncUR(); msg(e.message); } };
      if ($('#vAuto')) $('#vAuto').onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true; msg('Dekupe yapılıyor…');
        try { const img = await opt.onAuto(st.orig); push(); const c = mk(st.W, st.H), x = ctx2(c); x.drawImage(img, 0, 0, st.W, st.H); const d = x.getImageData(0, 0, st.W, st.H).data; for (let i = 0, p = 0; p < st.W * st.H; p++, i += 4) { st.mask[p] = d[i + 3]; if (d[i + 3] > 24) { st.base[i] = d[i]; st.base[i + 1] = d[i + 1]; st.base[i + 2] = d[i + 2]; } } recolor(st); reedge(st); draw(); msg('Dekupe tamam.'); }
        catch (ex) { msg(ex.message === 'error' ? 'Dekupe yapılamadı.' : ex.message); } finally { b.disabled = false; }
      };

      /* araçlar */
      const HINT = { move: 'Sürükleyin: ürünü tuvalde taşıyın. Ölçek ve döndürme sağda.', erase: 'Silmek istediğiniz yerin üzerinden geçin. [ ] fırça boyutu.', restore: 'Yanlışlıkla silinen yeri boyayın: özgün fotoğraftan geri gelir.', lasso: 'Silinecek alanın çevresini çizin (manken ayağı, el, askı…).', lassoR: 'Geri getirilecek alanın çevresini çizin.', hand: 'Sürükleyin: görünümü kaydırın. Tekerlek ya da iki parmak: yakınlaştırma.' };
      let hintT = 0;
      const setTool = (k) => { tool = k; $$('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === k)); stage.dataset.tool = k; const h = $('#vHint'); h.textContent = HINT[k]; h.classList.remove('off'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.add('off'), 4500); draw(); };
      $$('[data-tool]').forEach((b) => { b.onclick = () => setTool(b.dataset.tool); });
      $$('[data-bg]').forEach((b) => { b.onclick = () => { bg = b.dataset.bg; $$('[data-bg]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }; });
      $('#vGuide').onchange = (e) => { guides = e.target.checked; draw(); };
      const zoomAt = (f, sx = SW / 2, sy = SH / 2) => { const nz = clamp(vz * f, 0.5, 12), r = nz / vz; vx = sx - SW / 2 - (sx - SW / 2 - vx) * r; vy = sy - SH / 2 - (sy - SH / 2 - vy) * r; vz = nz; draw(); };
      $('#vZi').onclick = () => zoomAt(1.25); $('#vZo').onclick = () => zoomAt(0.8); $('#vZf').onclick = () => { vz = 1; vx = vy = 0; draw(); };
      const bOn = () => { before = true; draw(); }, bOff = () => { before = false; draw(); };
      $('#vBefore').addEventListener('pointerdown', bOn); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => $('#vBefore').addEventListener(ev, bOff));

      /* fırça: ekran → kaynak piksel */
      const toSrc = (sx, sy) => { const m = V().multiply(T(st)).inverse(), p = m.transformPoint(new DOMPoint(sx, sy)); return [p.x, p.y]; };
      const srcScale = () => { const m = V().multiply(T(st)); return Math.hypot(m.a, m.b); }; // kaynak pikseli başına ekran pikseli
      function dab(x, y, erase) {
        const r = size / 2 / srcScale(), h = hard, W = st.W, m = st.mask;
        const x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(W - 1, Math.ceil(x + r)), y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(st.H - 1, Math.ceil(y + r));
        for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
          const d = Math.hypot(xx - x, yy - y) / r; if (d >= 1) continue;
          const f = d <= h ? 1 : 1 - (d - h) / (1 - h || 1), k = f * f * (3 - 2 * f), p = yy * W + xx;
          if (erase) m[p] = m[p] * (1 - k);
          else m[p] = m[p] + (255 - m[p]) * k;
        }
        if (st.params.choke || st.params.feather) { for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) st.edge[yy * W + xx] = m[yy * W + xx]; }
        writeAlpha(st, x0, y0, x1 + 1, y1 + 1);
      }
      // geri getirilen yerin rengi: base zaten servis silmiş piksellerde özgün fotoğraftan (build), ek işlem gerekmez
      function fillLasso(pts, erase) {
        if (pts.length < 3) return;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(st.W, Math.ceil(x1) + 1); y1 = Math.min(st.H, Math.ceil(y1) + 1); if (x1 <= x0 || y1 <= y0) return;
        const c = mk(x1 - x0, y1 - y0), x = c.getContext('2d'); x.fillStyle = '#000'; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px - x0, py - y0) : x.moveTo(px - x0, py - y0))); x.closePath(); x.fill();
        const a = x.getImageData(0, 0, c.width, c.height).data, m = st.mask;
        for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const k = a[((yy - y0) * c.width + (xx - x0)) * 4 + 3] / 255; if (!k) continue; const p = yy * st.W + xx; m[p] = erase ? m[p] * (1 - k) : Math.max(m[p], 255 * k); }
        reedge(st);
      }

      /* işaretçi: fare, kalem, dokunmatik (iki parmak = yakınlaştır/kaydır) */
      const pts = new Map(); let act = null, pinch = null, spaceDown = false;
      const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      cv.addEventListener('pointerdown', (e) => {
        cv.setPointerCapture(e.pointerId); const p = local(e); pts.set(e.pointerId, p);
        if (pts.size === 2) { // iki parmak: süren işlemi bırak, yakınlaştır
          if (act?.kind === 'brush' || act?.kind === 'lasso') { lasso = null; } act = null;
          const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, vz, vx, vy }; return;
        }
        const t = spaceDown || e.button === 1 ? 'hand' : tool;
        if (t === 'hand') act = { kind: 'pan', x: p.x, y: p.y, vx, vy };
        else if (t === 'move') { push(); const k = V().a; act = { kind: 'move', x: p.x, y: p.y, dx: st.params.dx, dy: st.params.dy, k }; }
        else if (t === 'erase' || t === 'restore') { push(); act = { kind: 'brush', erase: t === 'erase', last: toSrc(p.x, p.y) }; dab(...act.last, act.erase); draw(); }
        else if (t === 'lasso' || t === 'lassoR') { act = { kind: 'lasso', erase: t === 'lasso' }; lasso = [toSrc(p.x, p.y)]; }
      });
      cv.addEventListener('pointermove', (e) => {
        const p = local(e); cursor = p; if (pts.has(e.pointerId)) pts.set(e.pointerId, p);
        if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2; vz = pinch.vz; vx = pinch.vx; vy = pinch.vy; zoomAt(d / (pinch.d || 1), pinch.cx, pinch.cy); vx += cx - pinch.cx; vy += cy - pinch.cy; draw(); return; }
        if (!act) { draw(); return; }
        if (act.kind === 'pan') { vx = act.vx + p.x - act.x; vy = act.vy + p.y - act.y; }
        else if (act.kind === 'move') { st.params.dx = act.dx + (p.x - act.x) / act.k; st.params.dy = act.dy + (p.y - act.y) / act.k; }
        else if (act.kind === 'brush') { const q = toSrc(p.x, p.y), [lx, ly] = act.last, dist = Math.hypot(q[0] - lx, q[1] - ly), step = Math.max(1, (size / 2 / srcScale()) * 0.3), n = Math.ceil(dist / step); for (let i = 1; i <= n; i++) dab(lx + ((q[0] - lx) * i) / n, ly + ((q[1] - ly) * i) / n, act.erase); act.last = q; }
        else if (act.kind === 'lasso') { const q = toSrc(p.x, p.y), l = lasso[lasso.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) * srcScale() > 3) lasso.push(q); }
        draw();
      });
      const end = (e) => {
        pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
        if (act?.kind === 'brush' && (st.params.choke || st.params.feather)) reedge(st);
        if (act?.kind === 'lasso') { push(); fillLasso(lasso, act.erase); lasso = null; }
        act = null; draw();
      };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
      cv.addEventListener('pointerleave', () => { cursor = null; draw(); });
      cv.addEventListener('wheel', (e) => { e.preventDefault(); const p = local(e); if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), p.x, p.y); else { vx -= e.deltaX; draw(); } }, { passive: false });

      /* klavye */
      const onKey = (e) => {
        if (e.target.matches?.('input[type=text],textarea')) return;
        const k = e.key.toLowerCase();
        if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); (e.shiftKey ? $('#vRedo') : $('#vUndo')).click(); return; }
        if (e.key === ' ' && e.type === 'keydown') { spaceDown = true; stage.dataset.tool = 'hand'; e.preventDefault(); return; }
        if (e.type !== 'keydown') return;
        if (k === 'escape') return close(null);
        if (e.target.matches?.('input')) return;
        if (k === 'v') setTool('move'); else if (k === 'e' || k === 'b') setTool('erase'); else if (k === 'r') setTool('restore'); else if (k === 'l') setTool(e.shiftKey ? 'lassoR' : 'lasso'); else if (k === 'h') setTool('hand');
        else if (k === '[') { size = Math.max(4, Math.round(size / 1.2)); $('#s_size').value = size; out('size', size); draw(); } else if (k === ']') { size = Math.min(300, Math.round(size * 1.2)); $('#s_size').value = size; out('size', size); draw(); }
      };
      const onKeyUp = (e) => { if (e.key === ' ') { spaceDown = false; stage.dataset.tool = tool; } };
      addEventListener('keydown', onKey); addEventListener('keyup', onKeyUp);
      const ro = new ResizeObserver(fitStage); ro.observe(stage);

      function close(result) {
        removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); ro.disconnect(); root.remove(); document.documentElement.classList.remove('vped-open'); resolve(result);
      }
      $('#vCancel').onclick = () => { if (dirty && !confirmLeave()) return; close(null); };
      let armed = false; const confirmLeave = () => { if (armed) return true; armed = true; msg('Değişiklikler kaydedilmedi. Çıkmak için "Vazgeç"e yeniden basın.'); setTimeout(() => { armed = false; }, 4000); return false; };
      $('#vSave').onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true; msg('Kaydediliyor…');
        try { const r = output(st); await opt.onSave?.(r); close(r); }
        catch (ex) { msg(ex.message === 'error' ? 'Kaydedilemedi.' : ex.message); b.disabled = false; }
      };
      setTool(opt.tool || 'erase'); syncUR(); syncSliders(); out('size', size); out('hard', hard);
      requestAnimationFrame(fitStage);
    });
  }

  return { open, build, output, flatMask, reedge, hasAlpha, toWork, canWebp, OUT };
})();
