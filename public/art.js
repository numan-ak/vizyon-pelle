// Ortak yardımcılar ve ürün çizimleri (fotoğraf yoksa kullanılır). Mağaza ve admin birlikte kullanır.
// v3: silindirik gölgelendirme, üstten spot ışığı, kenar parlaması, dikiş ve kıvrım çizgileri, kürkte tüylü kenar.
window.VP = (() => {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shade = (hex, a) => {
    const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };
  const SH = {
    coat: 'M44 44Q60 37 76 44L99 53Q104 56 106 64L114 166Q114 170 110 171L103 172L97 104L103 248Q103 253 98 253L22 253Q17 253 17 248L23 104L17 172L10 171Q6 170 6 166L14 64Q16 56 21 53Z',
    jacket: 'M44 44Q60 37 76 44L99 53Q104 56 106 64L113 158Q113 162 109 163L102 164L97 104L100 160Q100 165 95 165L25 165Q20 165 20 160L23 104L18 164L11 163Q7 162 7 158L14 64Q16 56 21 53Z',
    vest: 'M44 44Q60 37 76 44L90 51Q93 53 92 58L89 92Q95 100 97 112L99 170Q99 175 94 175L26 175Q21 175 21 170L23 112Q25 100 31 92L28 58Q27 53 30 51Z',
    stole: 'M22 52Q60 32 98 52Q106 120 101 196Q81 211 60 205Q39 211 19 196Q14 120 22 52Z',
  };
  const PED = ['hat', 'bag'];
  // Ortak tanımlar: kürk dokusu, deri parlaklığı, silindirik gölge, üst ışık, tüylü kenar filtresi.
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
    + '<pattern id="fur" width="6" height="9" patternUnits="userSpaceOnUse"><path d="M1 0q1.6 4.5 0 9M4 2q1.3 3.5 0 7" stroke="#fff" stroke-opacity=".09" fill="none" stroke-width=".7"/><path d="M2.5 1q-1 4 .4 8" stroke="#000" stroke-opacity=".08" fill="none" stroke-width=".6"/></pattern>'
    + '<linearGradient id="gloss" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#fff" stop-opacity=".2"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    + '<linearGradient id="cyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".18" stop-color="#000" stop-opacity=".08"/><stop offset=".42" stop-color="#fff" stop-opacity=".07"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".46"/></linearGradient>'
    + '<radialGradient id="toplight" cx=".5" cy="0" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".55" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>'
    + '<filter id="fuzz" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>'
    + '</defs></svg>';
  // Askı: renkleri CSS değişkeninden gelir (--hg1 gövde, --hg2 parlama) → salon değişince askı rengi de değişir.
  const HANGER = '<path class="hg1" d="M60 1q9 0 9 8q0 7-9 11v15" fill="none" stroke-width="2.4" stroke-linecap="round"/><path class="hg2" d="M60 1q9 0 9 8" fill="none" stroke-width=".8" opacity=".8"/><path class="hg1" d="M19 50L60 33L101 50" fill="none" stroke-width="3.2" stroke-linecap="round"/><path class="hg2" d="M21 49L60 34L99 49" fill="none" stroke-width=".9" opacity=".7"/>';
  // Dekupe (arka planı temizlenmiş) fotoğraf: dosya adı …-cut.webp / …-cut-s.webp
  const isCut = (f) => /-cut(-s)?\.(webp|png)$/i.test(f || '');
  // Dekupe görsel standardı (admin bu ölçüye getirir): 1200×1500 tuval, ürün ortada, üstte %12 askı payı.
  // Askı ürünün ARKASINDA çizilir: yalnız kanca ve boyun görünür, omuz çubuğu ürünün içinde kalır (gerçek askı gibi).
  const CUT_HOOK = '<svg class="hook" viewBox="0 0 120 150" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false"><path class="hg1" d="M60 1.5q7 0 7 6.5q0 5.6-7 8.8V20" fill="none" stroke-width="1.9" stroke-linecap="round"/><path class="hg2" d="M60 1.5q7 0 7 6.5" fill="none" stroke-width=".7" opacity=".8"/><path class="hg1" d="M30 30L60 19L90 30" fill="none" stroke-width="2.6" stroke-linecap="round"/><path class="hg2" d="M32 29.4L60 19.8L88 29.4" fill="none" stroke-width=".7" opacity=".7"/></svg>';
  let uid = 0;
  function drawing(p) {
    const c = /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#6b4a36', id = 'g' + (++uid), fur = p.texture !== 'leather';
    const grad = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, 0.16)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.32)}"/></linearGradient></defs>`;
    const tex = (d) => `<g ><path d="${d}" fill="url(#${id})"/><path d="${d}" fill="url(#${fur ? 'fur' : 'gloss'})"/><path d="${d}" fill="url(#cyl)"/><path d="${d}" fill="url(#toplight)"/></g>`;
    const line = (d, a = -0.55, w = 1.1, o = 0.8) => `<path d="${d}" fill="none" stroke="${shade(c, a)}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
    if (PED.includes(p.type)) {
      const obj = p.type === 'hat'
        ? tex('M30 190Q29 138 60 133Q91 138 90 190Z') + `<g><path d="M23 178Q60 168 97 178L97 197Q60 189 23 197Z" fill="${shade(c, 0.1)}"/><path d="M23 178Q60 168 97 178L97 197Q60 189 23 197Z" fill="url(#fur)"/><path d="M23 178Q60 168 97 178L97 197Q60 189 23 197Z" fill="url(#cyl)"/></g>`
        : tex('M26 198L33 142Q34 139 37 139L83 139Q86 139 87 142L94 198Z') + `<path d="M44 140Q44 106 60 106Q76 106 76 140" fill="none" stroke="${shade(c, -0.45)}" stroke-width="5" stroke-linecap="round"/>${line('M30 160L90 160', -0.5, 0.9, 0.5)}<rect x="54" y="152" width="12" height="9" rx="1.5" fill="#c9a873"/><rect x="54" y="152" width="12" height="3" rx="1" fill="#f3dfb5" opacity=".7"/><g><circle cx="88" cy="176" r="12" fill="${shade(c, 0.4)}"/><circle cx="88" cy="176" r="12" fill="url(#fur)"/><circle cx="88" cy="176" r="12" fill="url(#toplight)"/></g>`;
      return `<svg viewBox="0 0 120 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${grad}<rect x="20" y="200" width="80" height="60" style="fill:var(--ped)"/><rect x="20" y="200" width="80" height="60" fill="url(#cyl)" opacity=".7"/><rect x="18" y="198" width="84" height="4" fill="#c9a873"/><rect x="18" y="198" width="84" height="1.5" fill="#f3dfb5" opacity=".8"/>${obj}</svg>`;
    }
    let body = tex(SH[p.type] || SH.coat);
    if (p.type === 'coat' || p.type === 'jacket') {
      const L = p.type === 'coat' ? 252 : 164, col = 'M37 44Q60 74 83 44Q89 63 75 80Q60 90 45 80Q31 63 37 44Z';
      body += line('M23 104L28 66', -0.5, 1, 0.55) + line('M97 104L92 66', -0.5, 1, 0.55);
      body += line(`M60 82V${L}`, -0.6, 1.2, 0.9) + line(`M44 ${L - 60}Q46 ${L - 30} 42 ${L - 2}`, -0.4, 0.8, 0.35) + line(`M78 ${L - 70}Q75 ${L - 35} 79 ${L - 2}`, -0.4, 0.8, 0.35);
      body += `<g><path d="${col}" fill="${shade(c, 0.12)}"/><path d="${col}" fill="url(#fur)"/><path d="${col}" fill="url(#toplight)"/></g>${line('M45 80Q60 90 75 80', -0.6, 1, 0.5)}`;
    }
    if (p.type === 'vest') body += line('M60 54V174', -0.6, 1.2, 0.9) + line('M31 92Q26 100 24 112', -0.5, 0.9, 0.5) + line('M89 92Q94 100 96 112', -0.5, 0.9, 0.5);
    if (p.type === 'stole') body += line('M22 122Q60 142 98 122', -0.38, 1.3, 0.6) + `<path d="M22 56Q60 76 98 56" fill="none" stroke="${shade(c, 0.35)}" stroke-width="2" opacity=".55"/>`;
    const hanger = HANGER;
    return `<svg viewBox="0 0 120 260" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false">${grad}${hanger}${body}</svg>`;
  }
  // Fotoğraf varsa ilkini, yoksa çizimi döndürür.
  // big=false: kartlar ve askı için küçük sürüm (…-s.webp, ~640 px) varsa o kullanılır; ekran yoğunluğu yüksekse büyük sürüme geçilir.
  function art(p, i = 0, alt = '', big = false, eager = false) {
    const ld = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'; // sayfanın ilk görünen ana görseli beklemeden yüklenir
    const f = (p.images || [])[i];
    if (!f) return drawing(p);
    const s = (p.thumbs || [])[i];
    const img = big || !s || s === f ? `<img src="/uploads/${esc(f)}" alt="${esc(alt)}" ${ld} decoding="async">`
      : `<img src="/uploads/${esc(s)}" srcset="/uploads/${esc(s)} 640w, /uploads/${esc(f)} 1600w" sizes="(max-width: 700px) 50vw, 26vw" alt="${esc(alt)}" ${ld} decoding="async">`;
    // sheen: ürünün kendi şekliyle maskelenmiş ipek parıltısı (salon kutularında üzerine gelince süzülür); maske küçük sürümden
    const mk = esc(s && !big ? s : f);
    return isCut(f) ? `<span class="cutfig" style="--m:url('/uploads/${mk}')">${CUT_HOOK}${img}<span class="sheen" aria-hidden="true"></span></span>` : img;
  }
  async function api(url, opts = {}) {
    const res = await fetch(url, { ...opts, headers: { 'Content-Type': 'application/json', 'x-vp': '1', ...(opts.headers || {}) }, credentials: 'same-origin' });
    let data = null; try { data = await res.json(); } catch {}
    if (!res.ok) throw Object.assign(new Error((data && data.error) || 'error'), { status: res.status, data });
    return data;
  }
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  return { esc, shade, drawing, art, api, store, DEFS, PED, HANGER, CUT_HOOK, isCut };
})();
