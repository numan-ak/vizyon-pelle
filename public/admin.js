// Vizyon Pelle yönetim paneli (Türkçe).
(() => {
  const { esc, art, api, store, DEFS } = window.VP;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.body.insertAdjacentHTML('afterbegin', DEFS);
  const SALON_TR = { mink: 'Kürk Salonu', leather: 'Deri Galerisi', accessories: 'Aksesuar Vitrini', new: 'Yeni Sezon' };
  const TYPE_TR = { coat: 'Manto', jacket: 'Ceket', vest: 'Yelek', stole: 'Etol', hat: 'Şapka / kalpak', bag: 'Çanta' };
  const STATUS = ['Ödeme bekliyor', 'Hazırlanıyor', 'Kargoda', 'Teslim edildi', 'İade sürecinde', 'İptal'];
  const WSTAT = ['Yeni', 'İade bekleniyor', 'Ürün geldi', 'Para iadesi yapıldı', 'Reddedildi'];
  const LNG = { tr: 'Türkçe', en: 'İngilizce', hr: 'Hırvatça', ro: 'Romence' };
  const CTR = { HR: 'Hırvatistan', RO: 'Romanya', AT: 'Avusturya', DE: 'Almanya', SI: 'Slovenya', HU: 'Macaristan', IT: 'İtalya', BG: 'Bulgaristan', GR: 'Yunanistan', TR: 'Türkiye', FR: 'Fransa', NL: 'Hollanda', BE: 'Belçika', PL: 'Polonya', CZ: 'Çekya', SK: 'Slovakya', ES: 'İspanya' };
  const eur = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
  const cm = (n, c) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n);
  const dt = (s) => new Date(s).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
  const pill = (s) => `<span class="pill ${s === 'Ödeme bekliyor' || s === 'Yeni' || s === 'İade sürecinde' ? 'wait' : s === 'İptal' || s === 'Reddedildi' ? 'bad' : s === 'Teslim edildi' || s === 'Para iadesi yapıldı' ? 'ok' : ''}">${esc(s)}</span>`;
  const ZN = { TR: 'Türkiye', EU: 'Avrupa Birliği (27 ülke)', EUROPE: 'Avrupa, AB dışı (İngiltere, İsviçre, Norveç, Balkanlar…)', WORLD: 'Dünyanın geri kalanı (ABD, Körfez, Asya…)' };
  const KIND = { percent: 'Yüzde indirim', amount: 'Tutar indirimi (EUR)', ship: 'Ücretsiz kargo' };
  let DNtr = null; const ctry = (c) => { try { DNtr ||= new Intl.DisplayNames(['tr'], { type: 'region' }); return CTR[c] || DNtr.of(c) || c; } catch { return CTR[c] || c; } };
  const OCC_TR = {
    xmas: ['Yılbaşı', 'Avizede kırmızı-altın süs topları, seyrek kar, header\'da ince çam çelengi.', 'linear-gradient(135deg,#6a1520,#c9a04e)'],
    valentine: ['Sevgililer Günü', 'Avizede küçük kalpler, süzülen ince kalpler, bordo duyuru bandı.', 'linear-gradient(135deg,#7a1934,#e3a1af)'],
    mother: ['Anneler Günü', 'Avizede pudra çiçekler, süzülen çiçek yaprakları, gül kurusu bant.', 'linear-gradient(135deg,#80596a,#f4d9df)'],
    bf: ['Efsane Cuma', 'Siyah-altın bant ve geri sayım (bitiş tarihi varsa), avizede altın kristaller, süzülen altın pullar.', 'linear-gradient(135deg,#0a0807,#d4af5a)'],
  };
  const live = (x) => { const n = new Date().toISOString(); return !x.active ? 'Kapalı' : x.starts && x.starts > n ? 'Planlandı' : x.ends && x.ends <= n ? 'Bitti' : 'Aktif'; };
  const lpill = (st) => `<span class="pill ${st === 'Aktif' ? 'ok' : st === 'Planlandı' ? 'wait' : st === 'Bitti' ? 'bad' : ''}">${st}</span>`;
  const dloc = (iso) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''); // datetime-local alanı için
  const dshort = (iso) => (iso ? new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
  const hits = (c, p) => { const tg = c.target || {}; return tg.type === 'salon' ? (tg.salons || []).includes(p.salon) : tg.type === 'type' ? (tg.types || []).includes(p.type) : tg.type === 'products' ? (tg.ids || []).includes(p.id) : true; };
  const saleOf = (p) => { const c = D.campaigns.filter((x) => live(x) === 'Aktif' && hits(x, p)).sort((a, b) => b.pct - a.pct)[0]; return c ? c.pct : 0; };
  let heroImg = null;
  let D = null, IG = null, tab = 'ozet', edit = null, form = null, openOrder = null, openMail = null, q = '', pf = 'all', ps = '', po = 'manual', delArm = null, sel = new Set(), bulkArm = false;
  let campEdit = null, cpnForm = null, ofilter = '', oq = '', chartRows = null, blocked = null;
  let tt = 0;
  const toast = (m) => { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3000); };
  const stockOf = (p) => p.sizes.reduce((a, s) => a + s.stock, 0);
  const txDone = (p, l) => !!(p.i18n?.[l]?.name && p.i18n[l].desc);
  const labelTables = () => $$('.stack').forEach((tb) => { const h = [...tb.querySelectorAll('thead th')].map((x) => x.textContent); tb.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => { td.dataset.l = h[i] || ''; })); });

  /* ---------- mode ---------- */
  // koyu modda güneş (açık moda geç), açık modda ay (koyu moda geç)
  const SUN = 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', MOON = 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z';
  const modeLbl = () => { const d = document.documentElement.dataset.mode === 'dark'; $('#modeT').textContent = d ? 'Açık mod' : 'Koyu mod'; $('#modeIco').setAttribute('d', d ? SUN : MOON); $('#mode').title = d ? 'Açık moda geç' : 'Koyu moda geç'; };
  $('#mode').onclick = () => { const m = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.mode = m; store.set('vp-mode', m); modeLbl(); };
  modeLbl();
  /* Site modu (sağ üst): E-ticaret ↔ Sergi; sergide fiyatlar açık/gizli. Değişiklik anında mağazaya yansır.
     Mobilde başlıktaki küçük düğme bir seçim sayfası açar; "Diğer" sayfasından da ulaşılır. */
  const SALE = () => ({ mode: D?.settings?.sale?.mode === 'showcase' ? 'showcase' : 'store', prices: D?.settings?.sale?.prices !== false });
  function paintSale() {
    const s = SALE(), seg = $('#smSeg'), chip = $('#smChip'); if (!seg) return;
    seg.innerHTML = `<button type="button" role="radio" data-sm="store" aria-checked="${s.mode === 'store'}">E-ticaret</button><button type="button" role="radio" data-sm="showcase" aria-checked="${s.mode === 'showcase'}">Sergi</button>${s.mode === 'showcase' ? `<button type="button" class="smpr" data-sp aria-pressed="${s.prices}" title="Sergide fiyatları göster / gizle">Fiyat: ${s.prices ? 'açık' : 'gizli'}</button>` : ''}`;
    chip.textContent = s.mode === 'showcase' ? 'Sergi' : 'E-ticaret'; chip.dataset.m = s.mode; chip.setAttribute('aria-label', `Site modu: ${chip.textContent}. Değiştir`);
  }
  async function setSale(mode, prices) {
    try {
      await api('/api/admin/sale', { method: 'PUT', body: JSON.stringify({ mode, prices }) });
      D.settings.sale = { mode, prices }; paintSale();
      toast(mode === 'showcase' ? `Sergi modu: sepet ve ödeme gizli, fiyatlar ${prices ? 'görünüyor' : 'gizli'}.` : 'E-ticaret modu: sepet ve ödeme açık.');
    } catch { toast('Site modu kaydedilemedi.'); }
  }
  $('#smSeg').onclick = (e) => { const b = e.target.closest('[data-sm]'); if (b) { if (b.dataset.sm !== SALE().mode) setSale(b.dataset.sm, SALE().prices); return; } if (e.target.closest('[data-sp]')) setSale('showcase', !SALE().prices); };
  function openSale() {
    closeMore(); $('#salesheet')?.remove();
    const s = SALE(), ck = '<svg class="isck" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6l5 5L15 1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const sh = document.createElement('div'); sh.id = 'salesheet'; sh.className = 'iossheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', 'Site modu');
    sh.innerHTML = `<div class="isbg"></div><div class="ispanel"><span class="isgrab" aria-hidden="true"></span><p class="ishead">Site modu</p>
      <div class="isgroup"><button type="button" data-sm="store" ${s.mode === 'store' ? 'aria-current="true"' : ''}><span class="istx"><b>E-ticaret</b><small>Sepet, ödeme ve kargo açık</small></span>${s.mode === 'store' ? ck : ''}</button><button type="button" data-sm="showcase" ${s.mode === 'showcase' ? 'aria-current="true"' : ''}><span class="istx"><b>Sergi</b><small>Ürün, fiyat ve bilgi; satın alma WhatsApp'tan</small></span>${s.mode === 'showcase' ? ck : ''}</button></div>
      ${s.mode === 'showcase' ? `<div class="isgroup"><button type="button" data-sp role="switch" aria-checked="${s.prices}"><span>Sergide fiyatları göster</span><i class="issw" aria-hidden="true"></i></button></div>` : ''}</div>`;
    document.body.append(sh); requestAnimationFrame(() => sh.classList.add('on'));
    const close = () => { sh.classList.remove('on'); setTimeout(() => sh.remove(), 320); };
    sh.onclick = async (e) => {
      if (e.target.classList.contains('isbg')) return close();
      const b = e.target.closest('[data-sm]'); if (b) { if (b.dataset.sm !== SALE().mode) await setSale(b.dataset.sm, SALE().prices); return close(); }
      if (e.target.closest('[data-sp]')) { await setSale('showcase', !SALE().prices); close(); }
    };
  }
  $('#smChip').onclick = openSale;

  /* ---------- gate ---------- */
  async function boot() {
    const s = await api('/api/admin/state');
    if (s.authed) return start();
    const g = $('#gate'); g.hidden = false; $('#app').hidden = true;
    g.innerHTML = s.setup
      ? `<form id="gf" class="panel"><p class="gbrand"><span class="lw">VİZYON PELLE</span><span>Yönetim</span></p><h1>İlk kurulum</h1><p class="muted">Yönetim paneli için bir şifre belirleyin. En az 10 karakter; bunu bir yere not edin.</p><div class="field"><label for="p1">Şifre</label><input id="p1" type="password" autocomplete="new-password" minlength="10" required></div><div class="field"><label for="p2">Şifre tekrar</label><input id="p2" type="password" autocomplete="new-password" required></div><p class="err" id="ge" role="alert"></p><button class="btn">Şifreyi kaydet ve gir</button></form>`
      : `<form id="gf" class="panel"><p class="gbrand"><span class="lw">VİZYON PELLE</span><span>Yönetim</span></p><h1>Yönetim girişi</h1><div class="field"><label for="p1">Şifre</label><input id="p1" type="password" autocomplete="current-password" required></div><p class="err" id="ge" role="alert"></p><button class="btn">Giriş yap</button><p class="note">Şifreyi unuttuysanız sunucu ayarlarından yenileyebilirsiniz; veriler silinmez.</p></form>`;
    $('#p1').focus();
    $('#gf').onsubmit = async (e) => {
      e.preventDefault(); const p1 = $('#p1').value;
      try {
        if (s.setup) { if (p1.length < 10) throw new Error('Şifre en az 10 karakter olmalı.'); if (p1 !== $('#p2').value) throw new Error('Şifreler aynı değil.'); await api('/api/admin/setup', { method: 'POST', body: JSON.stringify({ password: p1 }) }); }
        else await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: p1 }) });
        start();
      } catch (ex) { $('#ge').textContent = ex.message === 'error' ? 'Bir hata oluştu.' : ex.message; }
    };
  }
  async function start() { $('#gate').hidden = true; $('#app').hidden = false; await load(); route(); }
  async function load() { [D, IG] = await Promise.all([api('/api/admin/data'), api('/api/admin/instagram').catch(() => null)]); }
  $('#logout').onclick = async () => { await api('/api/admin/logout', { method: 'POST' }); location.reload(); };
  const route = () => { const h = location.hash.slice(1); if (VIEWS[h]) tab = h; draw(); };
  addEventListener('hashchange', route);

  const SIDE = [['', ['ozet']], ['Satış', ['siparisler', 'musteriler', 'cayma']], ['Katalog', ['urunler', 'vitrin', 'beden', 'stok']], ['Pazarlama', ['kampanya', 'ozelgun', 'instagram', 'eposta']], ['Mağaza', ['kargo', 'ayarlar']]];
  const SICO = {
    ozet: 'M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-4H4zM14 4v4h6V4z',
    siparisler: 'M6 6h15l-1.5 9h-12L6 6zm0 0L5 3H3M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    musteriler: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM22 19v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8',
    cayma: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
    urunler: 'M12 4a2 2 0 1 1 2 2c-1 0-2 .7-2 1.6V8l8.4 6.3a1.5 1.5 0 0 1-.9 2.7H4.5a1.5 1.5 0 0 1-.9-2.7L12 8',
    vitrin: 'M3 5h18M5 5v14M19 5v14M9 9v6M15 9v6M3 19h18',
    beden: 'M3 8l3-3h12l3 3-9 13zM3 8h18M9 8l3 13 3-13M8 5l1 3M16 5l-1 3',
    stok: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
    kampanya: 'M20 12l-8 8-9-9V3h8zM7.5 7.5h.01',
    ozelgun: 'M12 3l1.8 4.6L18.5 8l-3.6 3 1.1 4.8L12 13.3 8 15.8 9.1 11 5.5 8l4.7-.4zM5 21h14M12 16v5',
    instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5h.01',
    eposta: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3 7l9 6 9-6',
    kargo: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    ayarlar: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  };
  function draw() {
    paintSale();
    const newW = D.withdrawals.filter((w) => w.status === 'Yeni').length, waiting = D.orders.filter((o) => o.status === 'Hazırlanıyor').length;
    const pend = D.alerts.filter((a) => !a.notified_at).length;
    const items = [['ozet', 'Özet'], ['siparisler', 'Siparişler', waiting], ['urunler', 'Ürünler'], ['kampanya', 'İndirim ve kampanyalar'], ['ozelgun', 'Özel günler'], ['stok', 'Stok bildirimleri', pend], ['musteriler', 'Müşteriler'], ['cayma', 'Cayma talepleri', newW], ['vitrin', 'Vitrin düzeni'], ['kargo', 'Kargo ve gümrük'], ['beden', 'Beden tablosu'], ['instagram', 'Instagram', IG?.posts?.filter((x) => x.product && !x.product.active).length], ['eposta', 'E-posta kutusu'], ['ayarlar', 'Ayarlar']];
    const by = Object.fromEntries(items.map((x) => [x[0], x]));
    $('#side').innerHTML = SIDE.map(([g, ks]) => `<div class="sgrp">${g ? `<p class="sgh">${g}</p>` : ''}${ks.map((k) => { const [, n, c] = by[k]; return `<button type="button" data-t="${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SICO[k]}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${n}</span>${c ? `<i class="cnt">${c}</i>` : ''}</button>`; }).join('')}</div>`).join('');
    const am = $('#amain'); am.onclick = null; am.onchange = null;
    am.innerHTML = VIEWS[tab]();
    am.classList.toggle('editing', !!$('#pf,#od', am)); // telefonda düzenlerken liste gizlenir, form tek başına
    $('#side [aria-current="page"]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
    labelTables();
    BIND[tab]?.();
    iosChrome(items);
  }

  /* ---------- Telefonda iOS tarzı kabuk ----------
     Altta sekme çubuğu (Özet, Siparişler, Ürünler, Kampanyalar, Diğer), üstte gezinme çubuğu (geri düğmesi + başlık),
     alt kısımdan açılan "Diğer" sayfası, sayfa geçişleri (sekme: yumuşak geçiş, düzenleme: sağdan itme, geri: sola dönüş)
     ve kenardan kaydırarak geri dönme. Masaüstünde hiçbiri görünmez. */
  const MQ = matchMedia('(max-width:760px)');
  // yapışkan ürün çubuğu header'ın hemen altında dursun
  const hdrH = () => { const h = $('header.top'); if (h) document.documentElement.style.setProperty('--hdr-h', h.offsetHeight + 'px'); };
  addEventListener('resize', hdrH); requestAnimationFrame(hdrH);
  const TABI = {
    ozet: 'M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-4H4zM14 4v4h6V4z',
    siparisler: 'M6 6h15l-1.5 9h-12L6 6zm0 0L5 3H3M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    urunler: 'M12 3l1.6 2.4 2.9.2-.9 2.7L18 10l-2.4 1.6-.2 2.9-2.7-.9L12 16l-1.6-2.4-2.9-.2.9-2.7L6 10l2.4-1.6.2-2.9 2.7.9zM8 16l-2 5 3-1 1.5 2.5L12 18M16 16l2 5-3-1-1.5 2.5L12 18',
    kampanya: 'M20 12l-8 8-9-9V3h8zM7.5 7.5h.01',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
  };
  const tabIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TABI[k]}" fill="none" stroke="currentColor" stroke-width="${k === 'more' ? 3 : 1.6}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const MAIN = ['ozet', 'siparisler', 'urunler', 'kampanya'];
  let lastView = null;
  const depthOf = () => (edit || openOrder || campEdit || cpnForm ? 1 : 0);
  function goBack() { edit = null; form = null; openOrder = null; campEdit = null; cpnForm = null; draw(); scrollTo(0, 0); }
  let navItems = [];
  function iosChrome(items) {
    navItems = items;
    let bar = $('#tabbar'), nav = $('#iosnav');
    if (!bar) {
      bar = document.createElement('nav'); bar.id = 'tabbar'; bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Ana bölümler'); document.body.append(bar);
      bar.onclick = (e) => { const b = e.target.closest('[data-tb]'); if (!b) return; if (b.dataset.tb === 'more') return openMore(); switchTab(b.dataset.tb); };
      edgeSwipe();
    }
    if (!nav) { nav = document.createElement('div'); nav.id = 'iosnav'; nav.className = 'iosnav'; $('header.top')?.prepend(nav); nav.onclick = (e) => { if (e.target.closest('.navback')) goBack(); }; }
    const names = Object.fromEntries(items.map(([k, n, c]) => [k, [n, c]])), short = { kampanya: 'Kampanyalar' };
    bar.innerHTML = [...MAIN, 'more'].map((k) => { const on = k === 'more' ? !MAIN.includes(tab) : k === tab, c = k === 'more' ? items.filter(([x]) => !MAIN.includes(x)).reduce((a, [, , n]) => a + (n || 0), 0) : names[k]?.[1]; return `<button type="button" data-tb="${k}" ${on ? 'aria-current="page"' : ''}>${tabIcon(k)}<span>${k === 'more' ? 'Diğer' : short[k] || names[k][0]}</span>${c ? `<i class="badge">${c}</i>` : ''}</button>`; }).join('');
    const d = depthOf();
    nav.innerHTML = d ? `<button type="button" class="navback" aria-label="Geri"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(short[tab] || names[tab]?.[0] || '')}</span></button>` : '';
    document.body.classList.toggle('navdeep', !!d);
    // geçiş animasyonu
    const view = `${tab}:${d}`, am = $('#amain');
    if (MQ.matches && lastView && lastView !== view && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const [pt, pd] = lastView.split(':'), cls = pt !== tab ? 'vfade' : +pd < d ? 'vpush' : 'vpop';
      am.classList.remove('vfade', 'vpush', 'vpop'); void am.offsetWidth; am.classList.add(cls);
      if (cls === 'vpush') scrollTo(0, 0);
    }
    lastView = view;
  }
  function switchTab(k) { tab = k; edit = null; form = null; openOrder = null; campEdit = null; cpnForm = null; chartRows = null; blocked = null; history.replaceState(null, '', '#' + tab); closeMore(); draw(); scrollTo(0, 0); }
  function openMore() {
    let sh = $('#moresheet'); if (sh) return closeMore();
    // masaüstü kenar menüsüyle aynı liste ve sıra (alt sekmedekiler hariç) — yeni bölüm eklenince burada da kendiliğinden görünür
    const nm = Object.fromEntries(navItems.map(([k, n, c]) => [k, [n, c]]));
    const items = SIDE.flatMap(([, ks]) => ks).filter((k) => !MAIN.includes(k) && nm[k]).map((k) => [k, nm[k][0], nm[k][1]]);
    sh = document.createElement('div'); sh.id = 'moresheet'; sh.className = 'iossheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', 'Diğer bölümler');
    sh.innerHTML = `<div class="isbg"></div><div class="ispanel"><span class="isgrab" aria-hidden="true"></span><p class="ishead">Diğer</p>
      <div class="isgroup">${items.map(([k, n, c]) => `<button type="button" data-mt="${k}" ${k === tab ? 'aria-current="page"' : ''}><span>${n}</span>${c ? `<b class="ismb">${c}</b>` : ''}<svg viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>`).join('')}</div>
      <div class="isgroup"><button type="button" data-ma="sale"><span>Site modu</span><b class="isval">${SALE().mode === 'showcase' ? 'Sergi' : 'E-ticaret'}</b><svg viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      <div class="isgroup"><a href="/" target="_blank" rel="noopener"><span>Mağazayı aç</span></a><button type="button" data-ma="mode"><span>${document.documentElement.dataset.mode === 'dark' ? 'Açık mod' : 'Koyu mod'}</span></button><button type="button" data-ma="logout" class="danger"><span>Çıkış yap</span></button></div></div>`;
    document.body.append(sh); requestAnimationFrame(() => sh.classList.add('on'));
    sh.onclick = (e) => {
      if (e.target.classList.contains('isbg')) return closeMore();
      const t = e.target.closest('[data-mt]'); if (t) return switchTab(t.dataset.mt);
      const a = e.target.closest('[data-ma]'); if (!a) return;
      if (a.dataset.ma === 'sale') return openSale();
      if (a.dataset.ma === 'mode') { $('#mode').click(); closeMore(); } else $('#logout').click();
    };
    // aşağı çekerek kapatma
    const pn = $('.ispanel', sh); let y0 = null;
    pn.addEventListener('touchstart', (e) => { if (pn.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
    pn.addEventListener('touchmove', (e) => { if (y0 === null) return; const dy = Math.max(0, e.touches[0].clientY - y0); pn.style.transform = `translateY(${dy}px)`; }, { passive: true });
    pn.addEventListener('touchend', (e) => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; pn.style.transform = ''; if (dy > 90) closeMore(); });
  }
  function closeMore() { const sh = $('#moresheet'); if (!sh) return; sh.classList.remove('on'); setTimeout(() => sh.remove(), 320); }
  // ekranın sol kenarından sağa kaydırınca bir önceki sayfaya döner (iOS'taki gibi)
  function edgeSwipe() {
    let st = null; const am = $('#amain');
    addEventListener('touchstart', (e) => { if (!MQ.matches || !depthOf() || $('.vped,#moresheet')) return; const t = e.touches[0]; if (t.clientX < 22) st = { x: t.clientX, y: t.clientY, on: false }; }, { passive: true });
    addEventListener('touchmove', (e) => { if (!st) return; const t = e.touches[0], dx = t.clientX - st.x, dy = t.clientY - st.y; if (!st.on && Math.abs(dy) > Math.abs(dx)) { st = null; return; } st.on = true; am.style.transform = `translateX(${Math.max(0, dx)}px)`; am.style.transition = 'none'; }, { passive: true });
    addEventListener('touchend', (e) => { if (!st) return; const dx = e.changedTouches[0].clientX - st.x; st = null; am.style.transition = 'transform .25s ease'; if (dx > 90) { am.style.transform = 'translateX(100%)'; setTimeout(() => { am.style.transition = ''; am.style.transform = ''; goBack(); }, 220); } else { am.style.transform = ''; setTimeout(() => { am.style.transition = ''; }, 260); } });
  }
  $('#side').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; edit = null; openOrder = null; campEdit = null; cpnForm = null; chartRows = null; blocked = null; history.replaceState(null, '', '#' + tab); draw(); $('#amain').focus(); };

  /* ---------- views ---------- */
  const VIEWS = {
    ozet() {
      const paid = D.orders.filter((o) => o.paid_at && o.status !== 'İptal');
      const ciro = paid.reduce((a, o) => a + o.total_eur, 0);
      const d30 = new Date(Date.now() - 30 * 864e5).toISOString(), p30 = paid.filter((o) => o.paid_at >= d30), c30 = p30.reduce((a, o) => a + o.total_eur, 0);
      const avg = paid.length ? Math.round(ciro / paid.length) : 0;
      const wait = D.orders.filter((o) => o.status === 'Ödeme bekliyor').length;
      const prep = D.orders.filter((o) => o.status === 'Hazırlanıyor').length;
      const outs = D.products.filter((p) => p.active).flatMap((p) => p.sizes.filter((s) => s.stock <= 0).map((s) => ({ p, s })));
      const low = D.products.filter((p) => p.active && stockOf(p) <= 1);
      const pend = D.alerts.filter((a) => !a.notified_at);
      const miss = D.products.filter((p) => ['en', 'hr', 'ro'].some((l) => !txDone(p, l))).length;
      const byC = {}; paid.forEach((o) => { const c = o.customer.country; byC[c] = (byC[c] || 0) + o.total_eur; });
      const cs = Object.entries(byC).sort((a, b) => b[1] - a[1]).slice(0, 8), top = cs[0]?.[1] || 1;
      const camps = D.campaigns.filter((c) => live(c) === 'Aktif'), cps = D.coupons.filter((c) => live(c) === 'Aktif' && c.source !== 'reward');
      const s = D.settings, noPhoto = D.products.filter((p) => !p.images.length).length;
      const checks = [
        [!!s.company.legalName && !!s.company.taxNo, 'Şirket kuruldu ve unvan / vergi no Ayarlar\'a girildi', 'Yasal sayfalar ve faturalar bu bilgiyle dolar.'],
        [s.payment.provider !== 'demo', 'Ödeme kuruluşu bağlandı (iyzico veya PayTR)', 'Yurt dışı kart ve EUR/USD tahsilat açık olmalı. Şu an demo ödeme.'],
        [!!D.cutout?.live, 'Otomatik dekupe bağlandı', D.cutout?.live ? `${D.cutout.provider}${D.cutout.sandbox ? ' (test anahtarı: filigranlı)' : ''}${D.cutout.mannequin ? ' · manken kaldırma açık' : ''}` : 'Sunucuda PHOTOROOM_API_KEY ya da REMOVEBG_API_KEY ayarlanınca ürün fotoğraflarının arka planı yüklerken otomatik temizlenir. Anahtar yokken düz fonda çekilmiş fotoğraflar tarayıcıda temizlenir; düzenleyicide fırça ve kementle elle de kırpılabilir.'],
        [!!D.mail.provider, 'E-posta gönderimi bağlandı', D.mail.provider ? `${D.mail.provider} · ${D.mail.from}` : 'Sunucuda MAIL_PROVIDER, MAIL_API_KEY ve MAIL_FROM ayarlanınca sipariş, kupon ve stok e-postaları gerçekten gönderilir.'],
        [noPhoto === 0, 'Tüm ürünlerin fotoğrafı yüklendi', noPhoto ? `${noPhoto} üründe hâlâ çizim görünüyor.` : ''],
        [miss === 0, 'Tüm çeviriler tamam', miss ? `${miss} üründe eksik dil var.` : ''],
        [false, 'Kargo firmasıyla anlaşıldı ve ücretler "Kargo ve gümrük"e girildi', 'TR ve AB\'de vergiler dahil (DDP); diğer ülkelerde kapıda (DAP). DDP için kargo firmasının vergi ödeme hizmeti gerekir.'],
        [!!s.analytics?.ga, 'Google Analytics bağlandı', 'Ayarlar > Ölçüm\'e G- ile başlayan ölçüm kimliğini girin; ziyaretçi izin verirse çalışır.'],
        [false, 'Yasal metinler avukata kontrol ettirildi', 'Mesafeli satış, gizlilik (GDPR + KVKK), cayma, impresum.'],
        [false, 'Hırvatça ve Romence metinler anadili konuşan birine okutuldu', ''],
        [false, 'Alan adı, SSL ve sunucu hazır (SITE_URL ayarlandı); fontlar sunucuya taşındı', 'AB ziyaretçileri için Google Fonts\'u kendi sunucudan vermek önerilir.'],
      ];
      return `<div class="ahead"><h1 class="ah">Özet</h1><span class="muted">${new Date().toLocaleDateString('tr-TR', { dateStyle: 'long' })}</span></div>
      <div class="kpis"><div class="kpi"><span>Son 30 gün ciro</span><b>${eur(c30)}</b><small>${p30.length} sipariş</small></div><div class="kpi"><span>Toplam tahsilat</span><b>${eur(ciro)}</b><small>ort. sepet ${eur(avg)}</small></div><div class="kpi"><span>Ödeme bekleyen</span><b class="${wait ? 'warn' : ''}">${wait}</b></div><div class="kpi"><span>Hazırlanacak</span><b>${prep}</b></div><div class="kpi"><span>Tükenen beden</span><b class="${outs.length ? 'warn' : ''}">${outs.length}</b></div><div class="kpi"><span>Gelince haber ver</span><b>${pend.length}</b><small>bekleyen talep</small></div><div class="kpi"><span>Aktif kampanya / kupon</span><b>${camps.length} / ${cps.length}</b></div></div>
      ${(() => { // çerezsiz ziyaret sayacı (son 30 gün) — GA bağlanmadan da çalışır
        const st = D.stats || { days: [], pv: 0, prevV: 0, top: [], refs: [] }, map = new Map(st.days.map((d) => [d.day, d]));
        const days = Array.from({ length: 30 }, (_, k) => { const d = new Date(Date.now() + 3 * 36e5 - (29 - k) * 864e5).toISOString().slice(0, 10); return [d, map.get(d)?.n || 0]; });
        const tot = days.reduce((a, [, n]) => a + n, 0), mob = st.days.reduce((a, d) => a + d.mobile, 0), mx = Math.max(1, ...days.map(([, n]) => n));
        const ch = st.prevV ? Math.round(((tot - st.prevV) / st.prevV) * 100) : null, bySlug = new Map(D.products.map((p) => [p.slug, p]));
        const ga = D.settings.analytics?.ga;
        return `<section class="sec vstat"><div class="vshead"><h2>Ziyaretler <small class="muted">son 30 gün · çerezsiz sayım</small></h2><button type="button" class="pill ${ga ? 'ok' : ''}" data-goset>${ga ? `Google Analytics: ${esc(ga)}` : 'Google Analytics bağlı değil'}</button></div>
          <div class="vsk"><div><b>${tot}</b><span>ziyaretçi${ch !== null ? ` <i class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : ''}${ch}%</i>` : ''}</span></div><div><b>${st.pv}</b><span>sayfa görüntüleme</span></div><div><b>${tot ? Math.round((mob / tot) * 100) : 0}%</b><span>mobil</span></div></div>
          <div class="vbars" role="img" aria-label="Son 30 günün günlük ziyaretçi sayısı">${days.map(([d, n]) => `<i style="height:${Math.max(2, (n / mx) * 100)}%" title="${d.slice(8, 10)}.${d.slice(5, 7)}: ${n}"></i>`).join('')}</div>
          <div class="two vslists"><div><h3>En çok bakılan ürünler</h3>${st.top.length ? `<ol>${st.top.map((x) => { const pr = bySlug.get(x.path.slice(3)); return `<li><span>${esc(pr ? pr.tr_name : x.path)}</span><b>${x.n}</b></li>`; }).join('')}</ol>` : '<p class="muted">Henüz veri yok.</p>'}</div>
          <div><h3>Gelinen siteler</h3>${st.refs.length ? `<ol>${st.refs.map((x) => `<li><span>${esc(x.host)}</span><b>${x.n}</b></li>`).join('')}</ol>` : '<p class="muted">Henüz veri yok. Instagram, Google gibi kaynaklar burada görünür.</p>'}</div></div></section>`;
      })()}
      <div class="two"><section class="sec"><h2>Ülkelere göre ciro</h2>${cs.length ? `<div class="bars">${cs.map(([k, v]) => `<span>${esc(ctry(k))}</span><i style="width:${Math.max(4, (v / top) * 100)}%"></i><span>${eur(v)}</span>`).join('')}</div>` : '<p class="muted">Henüz tahsil edilmiş sipariş yok.</p>'}</section>
      <section class="sec"><h2>Stok uyarıları</h2>${low.length ? `<table class="tbl"><tbody>${low.map((p) => { const w = pend.filter((a) => a.product_id === p.id).length; return `<tr class="click" data-edit="${esc(p.id)}"><td>${esc(p.tr_name)}${w ? ` <span class="pill wait">${w} kişi bekliyor</span>` : ''}</td><td class="num ${stockOf(p) ? 'warn' : 'bad'}">${stockOf(p)} adet</td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">Tüm ürünlerde yeterli stok var.</p>'}</section></div>
      <div class="two"><section class="sec"><h2>Son siparişler</h2><div class="scroll"><table class="tbl stack olist"><thead><tr><th class="osum"></th><th>No</th><th>Müşteri</th><th class="num">Tutar</th><th>Durum</th></tr></thead><tbody>${D.orders.slice(0, 6).map((o) => `<tr class="click" data-order="${esc(o.no)}"><td class="osum"><span><b>${esc(o.no)} · ${eur(o.total_eur)}</b><small>${esc(o.customer.name)}, ${esc(ctry(o.customer.country))}</small></span>${pill(o.status)}</td><td>${esc(o.no)}</td><td>${esc(o.customer.name)}, ${esc(ctry(o.customer.country))}</td><td class="num">${eur(o.total_eur)}</td><td>${pill(o.status)}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="sec"><h2>Canlıya geçiş listesi</h2><ul class="checks" style="list-style:none;padding:0;margin:0">${checks.map(([ok, h, d]) => `<li class="${ok ? 'done' : ''}"><span class="mk">${ok ? '✓' : ''}</span><span><b style="font-weight:500">${esc(h)}</b>${d ? `<br><small class="muted">${esc(d)}</small>` : ''}</span></li>`).join('')}</ul></section></div>
      ${(() => { const S = D.searches || [], top = S.filter((x) => x.hits > 0).slice(0, 15), none = S.filter((x) => x.zero > 0 && !x.hits).slice(0, 15), LG = { tr: 'TR', en: 'EN', hr: 'HR', ro: 'RO' };
        const row = (x) => `<tr><td><b style="font-weight:500">${esc(x.term)}</b> <span class="muted">${LG[x.lang] || x.lang}</span>${x.hidden ? ' <span class="pill">gizli</span>' : ''}</td><td class="num">${x.n}</td><td class="num"><button type="button" class="lnk" data-sterm="${esc(x.term)}" data-slang="${esc(x.lang)}" data-shide="${x.hidden ? 0 : 1}">${x.hidden ? 'Göster' : 'Gizle'}</button> · <button type="button" class="lnk danger" data-sterm="${esc(x.term)}" data-slang="${esc(x.lang)}" data-sdel="1">Sil</button></td></tr>`;
        return `<div class="two"><section class="sec"><h2>Sık aranan kelimeler</h2><p class="note" style="margin:-4px 0 12px">Sitede "Sık arananlar" olarak gösterilir (en az 2 kez aranmış ve sonuç veren). Uygunsuz bir kelimeyi gizleyebilirsiniz.</p>${top.length ? `<table class="tbl"><thead><tr><th>Kelime</th><th class="num">Arama</th><th class="num"></th></tr></thead><tbody>${top.map(row).join('')}</tbody></table>` : '<p class="muted">Henüz arama yok.</p>'}</section>
        <section class="sec"><h2>Sonuç bulunamayan aramalar</h2><p class="note" style="margin:-4px 0 12px">Müşterilerin aradığı ama mağazada bulamadığı şeyler: yeni ürün ya da ürün adı/çeviri fikri.</p>${none.length ? `<table class="tbl"><thead><tr><th>Kelime</th><th class="num">Arama</th><th class="num"></th></tr></thead><tbody>${none.map(row).join('')}</tbody></table>` : '<p class="muted">Şimdilik yok.</p>'}</section></div>`; })()}
      ${(() => { const A = D.accounts || { users: [], favTop: [] }, pn = (id) => D.products.find((p) => p.id === id);
        return `<div class="two"><section class="sec"><h2>Üyeler <span class="muted" style="font-weight:400">${A.n || 0}</span></h2><p class="note" style="margin:-4px 0 12px">Sitede hesap açan müşteriler. Şifreler şifrelenmiş saklanır, kimse göremez.</p>${A.users.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Ad</th><th>E-posta</th><th class="num">Favori</th><th class="num">Kayıt</th><th class="num"></th></tr></thead><tbody>${A.users.map((u) => `<tr><td>${esc(u.name)}</td><td><a href="mailto:${esc(u.email)}">${esc(u.email)}</a></td><td class="num">${u.favs}</td><td class="num">${esc(u.created_at.slice(0, 10))}</td><td class="num"><button type="button" class="lnk" data-ureset="${esc(u.email)}" title="Şifresini unutan üyeye 1 saat geçerli yenileme bağlantısı">Şifre bağlantısı</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Henüz üye yok.</p>'}</section>
        <section class="sec"><h2>En çok favorilenen</h2><p class="note" style="margin:-4px 0 12px">Üyelerin kalple kaydettiği parçalar: talebi yüksek ürünleri öne çıkarmak için.</p>${A.favTop.length ? `<table class="tbl"><tbody>${A.favTop.map((x) => { const p = pn(x.id); return p ? `<tr class="click" data-edit="${esc(p.id)}"><td>${esc(p.tr_name)}</td><td class="num">${x.n} kişi</td></tr>` : ''; }).join('')}</tbody></table>` : '<p class="muted">Şimdilik yok.</p>'}</section></div>`; })()}`;
    },
    urunler() {
      const k = q.toLocaleLowerCase('tr');
      const txMiss = (p) => !['en', 'hr', 'ro'].every((l) => txDone(p, l)), zero = (p) => p.sizes.some((x) => !x.stock), stockOf = (p) => p.sizes.reduce((a, x) => a + (+x.stock || 0), 0);
      const P = D.products, FL = { all: ['Tümü', () => true], on: ['Yayında', (p) => p.active], off: ['Gizli taslak', (p) => !p.active], feat: ['Ana vitrinde', (p) => p.featured], low: ['Tükenen beden', zero], tx: ['Çevirisi eksik', txMiss] };
      let list = P.filter((p) => FL[pf][1](p) && (!ps || p.salon === ps || (p.also || []).includes(ps)) && (!k || (p.tr_name + ' ' + Object.values(p.i18n).map((x) => x.name).join(' ')).toLocaleLowerCase('tr').includes(k)));
      if (po === 'name') list = [...list].sort((a, b) => a.tr_name.localeCompare(b.tr_name, 'tr'));
      if (po === 'plo') list = [...list].sort((a, b) => a.price_eur - b.price_eur);
      if (po === 'phi') list = [...list].sort((a, b) => b.price_eur - a.price_eur);
      if (po === 'stock') list = [...list].sort((a, b) => stockOf(a) - stockOf(b));
      const kpis = [['all', P.length], ['on', P.filter(FL.on[1]).length], ['off', P.filter(FL.off[1]).length], ['feat', P.filter(FL.feat[1]).length], ['low', P.filter(zero).length], ['tx', P.filter(txMiss).length]];
      const pbar = `<div class="pkpis" role="group" aria-label="Ürün filtresi">${kpis.map(([id, n]) => `<button type="button" data-pf="${id}" aria-pressed="${pf === id}" class="${(id === 'low' || id === 'tx') && n ? 'warn' : ''}"><b>${n}</b><span>${FL[id][0]}</span></button>`).join('')}</div>
      <div class="ptools"><select id="ps" aria-label="Salon"><option value="">Tüm salonlar</option>${Object.entries(SALON_TR).map(([id, n]) => `<option value="${id}" ${ps === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><select id="po" aria-label="Sırala"><option value="manual" ${po === 'manual' ? 'selected' : ''}>Sıra: vitrin düzeni</option><option value="name" ${po === 'name' ? 'selected' : ''}>Ada göre</option><option value="plo" ${po === 'plo' ? 'selected' : ''}>Fiyat: artan</option><option value="phi" ${po === 'phi' ? 'selected' : ''}>Fiyat: azalan</option><option value="stock" ${po === 'stock' ? 'selected' : ''}>Stok: azdan çoğa</option></select><span class="muted pcount">${list.length} / ${P.length} ürün</span></div>`;
      return `<div class="ahead"><h1 class="ah">Ürünler</h1><div class="row"><input id="pq" type="search" placeholder="Ürün ara" aria-label="Ürün ara" value="${esc(q)}"><label class="btn ghost" for="bulk" style="cursor:pointer">Fotoğraflardan ürün oluştur</label><input id="bulk" type="file" accept="image/png,image/jpeg,image/webp" multiple class="vh"><button class="btn" id="new" type="button">Yeni ürün</button></div></div>${D.translate?.live && D.products.some((p) => !['en', 'hr', 'ro'].every((l) => txDone(p, l))) ? `<p class="txall"><button type="button" class="btn ghost" id="txAll">Eksik çevirileri tamamla (${D.products.filter((p) => !['en', 'hr', 'ro'].every((l) => txDone(p, l))).length} ürün)</button></p>` : ''}${pngCount() ? (canWebpEnc() ? `<p class="txall"><button type="button" class="btn ghost" id="optImg">Görselleri hızlandır (${pngCount()} ağır PNG → WEBP)</button></p>` : `<p class="note">${pngCount()} görsel ağır PNG olarak kaydedilmiş (iPhone WEBP üretemiyor). Bilgisayardan admin'e girip "Görselleri hızlandır"a basın; sayfalar belirgin şekilde hızlanır.</p>`) : ''}<details class="cutdet"><summary>Fotoğraf işleme: ${esc(cutModes().find((x) => x[0] === cutMode())?.[1] || '')}</summary>${cutPicker('cutb')}</details>
      ${edit ? productForm() : ''}
      ${pbar}
      <div class="bulkbar" id="bulkbar" ${sel.size ? '' : 'hidden'}><b>${sel.size} ürün seçili</b><button type="button" class="btn ghost" data-bulk="on">Yayına al</button><button type="button" class="btn ghost" data-bulk="off">Gizle</button><button type="button" class="btn ghost danger" data-bulk="del">${bulkArm ? 'Silmeyi onayla' : 'Sil'}</button><button type="button" class="lnk" data-bulk="none">Seçimi kaldır</button></div>
      <p class="swhint">İpucu: satırı sola kaydırarak gizleyin, vitrine alın ya da silin.</p>
      <div class="scroll"><table class="tbl stack plist"><thead><tr><th class="cb"><input type="checkbox" id="selAll" aria-label="Tümünü seç" ${list.length && list.every((p) => sel.has(p.id)) ? 'checked' : ''}></th><th>Ürün</th><th>Fiyat (EUR)</th><th>Stok</th><th>Yayında</th><th>Vitrin</th><th>Çeviri</th><th class="num"></th></tr></thead><tbody>
      ${list.map((p) => `<tr class="click" data-edit="${esc(p.id)}">
        <td class="cb"><input type="checkbox" data-sel="${esc(p.id)}" aria-label="${esc(p.tr_name)} seç" ${sel.has(p.id) ? 'checked' : ''}></td>
        <td class="pname"><span class="mini">${art(p)}</span><span><b>${esc(p.tr_name)}</b><small class="muted">${[p.salon, ...(p.also || [])].map((k) => SALON_TR[k]).join(' + ')} · ${TYPE_TR[p.type] || ''}${p.vgroup ? ` · <i class="dot" style="background:${esc(p.color)}"></i>${D.products.filter((x) => x.vgroup === p.vgroup).length} renk` : ''}</small><small class="msum">${eur(p.price_eur)} · ${(() => { const n = p.sizes.reduce((a, x) => a + (+x.stock || 0), 0); return n ? `${n} stok` : '<em>stok yok</em>'; })()}${p.active ? '' : ' · <em>gizli</em>'}${p.featured ? ' · ★ vitrin' : ''}</small></span></td>
        <td><span class="qp"><input type="number" inputmode="decimal" min="0" step="10" data-qp="${esc(p.id)}" value="${esc(p.price_eur)}" aria-label="${esc(p.tr_name)} fiyatı (EUR)"></span></td>
        <td><span class="qs">${p.sizes.map((x, i) => `<label class="${x.stock ? '' : 'zero'}"><span>${x.size === 'ONE' ? 'Tek' : esc(x.size)}</span><input type="number" inputmode="numeric" min="0" data-qs="${esc(p.id)}" data-qz="${i}" value="${x.stock}" aria-label="${esc(x.size)} stok"></label>`).join('')}</span></td>
        <td><label class="tgl" title="${p.active ? 'Mağazada görünüyor' : 'Gizli taslak'}"><input type="checkbox" data-qa="${esc(p.id)}" ${p.active ? 'checked' : ''} aria-label="Yayında"><i></i></label></td>
        <td><button type="button" class="qstar ${p.featured ? 'on' : ''}" data-qf="${esc(p.id)}" title="${p.featured ? 'Ana vitrinden çıkar' : 'Ana vitrine (dönen askı) ekle'}" aria-pressed="${!!p.featured}" aria-label="Ana vitrinde"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></button></td>
        <td>${['en', 'hr', 'ro'].map((l) => `<span class="lc ${txDone(p, l) ? '' : 'miss'}" title="${LNG[l]}${txDone(p, l) ? '' : ' eksik'}">${l.toUpperCase()}</span>`).join('')}</td>
        <td class="num qact"><button type="button" data-qe="${esc(p.id)}" title="Düzenle" aria-label="Düzenle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button><button type="button" class="qdel ${delArm === 'row:' + p.id ? 'arm' : ''}" data-qd="${esc(p.id)}" title="Sil" aria-label="${delArm === 'row:' + p.id ? 'Silmeyi onayla' : 'Sil'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${delArm === 'row:' + p.id ? '<span>Emin misiniz?</span>' : ''}</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted">Ürün bulunamadı.</td></tr>'}
      ${list.length ? '' : `<tr><td colspan="8" class="pempty">Bu filtrede ürün yok. <button type="button" class="lnk" data-pf="all">Tümünü göster</button></td></tr>`}
      </tbody></table></div>
      <p class="note pnote">Birden fazla fotoğraf seçerek "Fotoğraflardan ürün oluştur" deyin: her fotoğraf mağazada gizli bir taslak ürün olur. Sonra her birini açıp ad, fiyat, beden ve çevirileri girip "Mağazada yayında" işaretleyin.</p>`;
    },
    siparisler() {
      const o = openOrder && D.orders.find((x) => x.no === openOrder);
      const k = oq.toLocaleLowerCase('tr');
      const list = D.orders.filter((x) => (!ofilter || x.status === ofilter) && (!k || `${x.no} ${x.customer.name} ${x.customer.email} ${x.customer.city}`.toLocaleLowerCase('tr').includes(k)));
      return `<div class="ahead"><h1 class="ah">Siparişler</h1><div class="row"><input id="oq" type="search" placeholder="No, ad, e-posta, şehir" aria-label="Sipariş ara" value="${esc(oq)}"><select id="ofl" aria-label="Durum"><option value="">Tüm durumlar</option>${STATUS.map((x) => `<option ${x === ofilter ? 'selected' : ''}>${x}</option>`).join('')}</select><a class="btn ghost" href="/api/admin/orders.csv" download>Excel'e aktar (CSV)</a></div></div>${o ? orderDetail(o) : ''}
      <p class="swhint">İpucu: siparişi sola kaydırarak bir sonraki duruma geçirin ya da ödendi işaretleyin.</p>
      <div class="scroll"><table class="tbl stack olist"><thead><tr><th class="osum"></th><th>No</th><th>Tarih</th><th>Müşteri</th><th>Dil / para</th><th class="num">Tutar</th><th>Ödeme</th><th>Durum</th></tr></thead><tbody>
      ${list.map((x) => `<tr class="click" data-order="${esc(x.no)}"><td class="osum"><span><b>${esc(x.no)} · ${eur(x.total_eur)}</b><small>${esc(x.customer.name)}, ${esc(x.customer.city)} · ${dshort(x.created_at)}</small></span>${pill(x.status)}${x.paid_at ? '' : '<i class="unpaid" title="Ödeme bekleniyor"></i>'}</td><td>${esc(x.no)}${x.coupon ? ` <span class="pill" title="Kupon">${esc(x.coupon)}</span>` : ''}</td><td>${dt(x.created_at)}</td><td>${esc(x.customer.name)}, ${esc(x.customer.city)} (${esc(ctry(x.customer.country))})</td><td>${esc(x.lang.toUpperCase())} / ${esc(x.currency)}</td><td class="num">${eur(x.total_eur)}</td><td>${x.paid_at ? '<span class="ok">Ödendi</span>' : '<span class="muted">Bekliyor</span>'}</td><td>${pill(x.status)}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">Sipariş bulunamadı.</td></tr>'}
      </tbody></table></div><p class="note">İptal edilen siparişlerin ürünleri stoğa, kullanılan kupon hakkı da kupona geri eklenir. "Kargoda" seçilince müşteriye kendi dilinde e-posta gider. Ödeme alınınca (Ayarlar'da açıksa) müşteriye kişiye özel teşekkür kuponu gider.</p>`;
    },
    kampanya() {
      const r = D.settings.rewards || { enabled: false, pct: 10, days: 90, min_eur: 0 };
      const scopeTxt = (c) => { const tg = c.target || {}; return tg.type === 'salon' ? (tg.salons || []).map((x) => SALON_TR[x]).join(', ') : tg.type === 'type' ? (tg.types || []).map((x) => TYPE_TR[x]).join(', ') : tg.type === 'products' ? `${(tg.ids || []).length} ürün` : 'Tüm ürünler'; };
      const affected = (c) => D.products.filter((p) => p.active && hits(c, p)).length;
      const cv = (c) => (c.kind === 'percent' ? `%${c.value}` : c.kind === 'amount' ? eur(c.value) : 'Ücretsiz kargo');
      const cond = (c) => [c.min_eur ? `en az ${eur(c.min_eur)}` : '', c.first_order ? 'ilk sipariş' : '', c.per_email ? 'kişi başı 1' : '', c.email ? esc(c.email) : '', c.scope?.length ? c.scope.map((x) => SALON_TR[x]).join(', ') : '', c.on_sale ? 'indirimlilerde de' : 'indirimliler hariç'].filter(Boolean).join(' · ');
      const manual = D.coupons.filter((c) => c.source !== 'reward'), rewards = D.coupons.filter((c) => c.source === 'reward');
      return `<div class="ahead"><h1 class="ah">İndirim ve kampanyalar</h1></div>
      <p class="muted" style="margin-top:-8px;max-width:80ch"><b>Kampanya</b> belirli tarihler arasında ürün fiyatını otomatik düşürür; mağazada eski fiyat üstü çizili görünür ve üstteki duyuru bandında yazar. <b>Kupon</b> ise müşterinin ödeme sayfasına yazdığı koddur. Kampanyalar birbirine eklenmez (en yüksek oran geçer); kuponlar varsayılan olarak indirimli ürünlerde geçmez.</p>
      <section class="sec"><div class="ahead" style="margin:0 0 10px"><h2 style="margin:0">Kampanyalar</h2><button class="btn" type="button" id="cNew">Yeni kampanya</button></div>
        ${campEdit ? campForm() : ''}
        <div class="scroll"><table class="tbl stack"><thead><tr><th>Ad</th><th class="num">İndirim</th><th>Kapsam</th><th>Tarih</th><th>Durum</th><th></th></tr></thead><tbody>
        ${D.campaigns.map((c) => `<tr><td>${esc(c.name)}${c.banner ? ' <span class="pill" title="Duyuru bandında görünür">Bant</span>' : ''}${c.occ ? ` <span class="pill ok" title="Özel gün teması açık olduğu sürece geçerli">${OCC_TR[c.occ][0]} ile açık</span>` : ''}</td><td class="num">%${c.pct}</td><td>${esc(scopeTxt(c))} <small class="muted">(${affected(c)} ürün)</small></td><td>${dshort(c.starts)} → ${dshort(c.ends)}</td><td>${lpill(live(c))}</td><td class="num"><button class="lnk" type="button" data-cedit="${c.id}">Düzenle</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Henüz kampanya yok.</td></tr>'}
        </tbody></table></div></section>
      <section class="sec"><div class="ahead" style="margin:0 0 10px"><h2 style="margin:0">Kuponlar</h2><button class="btn" type="button" id="kNew">Yeni kupon</button></div>
        ${cpnForm ? couponForm() : ''}
        <div class="scroll"><table class="tbl stack"><thead><tr><th>Kod</th><th>İndirim</th><th>Koşullar</th><th class="num">Kullanım</th><th>Geçerlilik</th><th>Durum</th><th></th></tr></thead><tbody>
        ${manual.map((c) => `<tr><td><b class="code">${esc(c.code)}</b>${c.note ? `<br><small class="muted">${esc(c.note)}</small>` : ''}</td><td>${cv(c)}</td><td><small>${cond(c)}</small></td><td class="num">${c.uses}${c.max_uses ? ' / ' + c.max_uses : ''}</td><td>${dshort(c.starts)} → ${dshort(c.ends)}</td><td>${lpill(live(c))}</td><td class="num"><button class="lnk" type="button" data-ktog="${esc(c.code)}" data-on="${c.active ? 0 : 1}">${c.active ? 'Durdur' : 'Aç'}</button> · <button class="lnk" type="button" data-kdel="${esc(c.code)}">Sil</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">Henüz kupon yok.</td></tr>'}
        </tbody></table></div></section>
      <section class="sec"><h2>Sipariş sonrası teşekkür kuponu</h2><p class="muted" style="max-width:76ch">Ödemesi alınan her siparişten sonra müşteriye, kendi dilinde, <b>yalnızca kendi e-postasıyla bir kez</b> kullanılabilen kişiye özel bir kupon gider. Kod tahmin edilemez (ör. VP-K7QM-4XZR).</p>
        <form id="rwf" class="form" novalidate style="max-width:860px"><label class="check full"><input type="checkbox" id="rw_on" ${r.enabled ? 'checked' : ''}> Teşekkür kuponunu otomatik gönder</label>
          <div class="field"><label for="rw_pct">İndirim (%)</label><input id="rw_pct" type="number" min="1" max="50" value="${esc(r.pct)}"></div><div class="field"><label for="rw_days">Geçerlilik (gün)</label><input id="rw_days" type="number" min="7" max="730" value="${esc(r.days)}"></div><div class="field"><label for="rw_min">En az sepet (EUR, 0 = yok)</label><input id="rw_min" type="number" min="0" step="10" value="${esc(r.min_eur)}"></div>
          <div class="full row"><button class="btn">Kaydet</button><small class="muted">Şimdiye kadar ${rewards.length} teşekkür kuponu gönderildi, ${rewards.filter((c) => c.uses).length} tanesi kullanıldı.</small></div></form></section>`;
    },
    stok() {
      const pend = D.alerts.filter((a) => !a.notified_at), done = D.alerts.filter((a) => a.notified_at);
      const groups = {}; pend.forEach((a) => { (groups[a.product_id + '|' + a.size] ||= []).push(a); });
      const rows = Object.entries(groups).sort((a, b) => b[1].length - a[1].length).map(([k, list]) => { const [id, size] = k.split('|'), p = D.products.find((x) => x.id === id); const st = p?.sizes.find((x) => x.size === size)?.stock ?? 0; return `<tr><td>${p ? `<span class="mini">${art(p)}</span>${esc(p.tr_name)}` : '<span class="muted">Silinmiş ürün</span>'}</td><td>${size === 'ONE' ? 'Tek beden' : esc(size)}</td><td class="num"><b>${list.length}</b></td><td><small>${list.map((a) => `${esc(a.email)} <span class="muted">(${a.lang.toUpperCase()}, ${dshort(a.created_at)})</span> <button class="lnk" type="button" data-adel="${a.id}" aria-label="Talebi sil">×</button>`).join('<br>')}</small></td><td class="num ${st ? 'ok' : 'bad'}">${st} adet</td><td class="num">${p ? `<button class="btn ghost sm" type="button" data-edit="${esc(p.id)}">Stoğu güncelle</button>` : ''}</td></tr>`; }).join('');
      return `<div class="ahead"><h1 class="ah">Stok bildirimleri</h1></div><p class="muted" style="margin-top:-8px;max-width:80ch">Tükenen bir bedeni seçen müşteri "Gelince haber ver" ile e-postasını bırakır. Ürünü düzenleyip o bedenin stoğunu 0'dan yukarı çıkardığınızda bekleyen herkese <b>kendi dilinde, bir kez</b> e-posta gider. Bildirilen adresler 30 gün sonra silinir. En çok beklenen parçalar, yeniden üretim için iyi bir işarettir.</p>
      <div class="scroll"><table class="tbl stack"><thead><tr><th>Ürün</th><th>Beden</th><th class="num">Bekleyen</th><th>E-postalar</th><th class="num">Stok</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="muted">Bekleyen talep yok.</td></tr>'}</tbody></table></div>
      ${done.length ? `<p class="note">Son 30 günde ${done.length} bildirim gönderildi.</p>` : ''}`;
    },
    musteriler() {
      const m = {}; D.orders.forEach((o) => { const e = o.customer.email; const x = (m[e] ||= { email: e, name: o.customer.name, country: o.customer.country, n: 0, paid: 0, last: '' }); if (o.status !== 'İptal') x.n++; if (o.paid_at && o.status !== 'İptal') x.paid += o.total_eur; if (o.created_at > x.last) { x.last = o.created_at; x.name = o.customer.name; x.country = o.customer.country; } });
      const list = Object.values(m).sort((a, b) => b.paid - a.paid);
      return `<div class="ahead"><h1 class="ah">Müşteriler</h1></div><p class="muted" style="margin-top:-8px">Siparişlerden derlenir. Bir müşteriye kişiye özel kupon tanımlayıp e-postayla gönderebilirsiniz.</p>
      <div class="scroll"><table class="tbl stack olist"><thead><tr><th class="osum"></th><th>Müşteri</th><th>Ülke</th><th class="num">Sipariş</th><th class="num">Harcama</th><th>Son sipariş</th><th></th></tr></thead><tbody>
      ${list.map((c) => `<tr data-custrow="${esc(c.email)}"><td class="osum"><span><b>${esc(c.name)}</b><small>${esc(ctry(c.country))} · ${c.n} sipariş · ${eur(c.paid)}</small></span></td><td>${esc(c.name)}<br><small class="muted">${esc(c.email)}</small></td><td>${esc(ctry(c.country))}</td><td class="num">${c.n}</td><td class="num">${eur(c.paid)}</td><td>${dshort(c.last)}</td><td class="num"><button class="btn ghost sm" type="button" data-cust="${esc(c.email)}">Kupon tanımla</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">Henüz müşteri yok.</td></tr>'}</tbody></table></div>`;
    },
    kargo() {
      const sh = D.settings.shipping || {}, z = sh.zones || {};
      blocked ??= [...(sh.blocked || [])];
      const all = D.geo.all.filter((c) => !blocked.includes(c)).map((c) => [c, ctry(c)]).sort((a, b) => a[1].localeCompare(b[1], 'tr'));
      return `<div class="ahead"><h1 class="ah">Kargo ve gümrük</h1></div>
      <p class="muted" style="margin-top:-8px;max-width:82ch">Sipariş tüm dünyaya açık. Ücret bölgeye göre sabittir; sepet (indirimden sonra) eşiği geçince kargo ücretsiz olur. <b>Türkiye ve AB</b>: vergiler fiyata dahil (DDP, müşteri kapıda ödemez; AB'de ithalat KDV'sini kargo firması sizin adınıza öder ve size faturalar). <b>Diğer ülkeler</b>: gümrük ve ithalat vergileri kapıda müşteriye (DAP); bu, mağazada ve ödeme sayfasında açıkça yazar.</p>
      <form id="kgf" class="form" novalidate>
        <div class="full scroll"><table class="tbl stack"><thead><tr><th>Bölge</th><th>Vergiler</th><th>Kargo ücreti (EUR)</th><th>Ücretsiz kargo eşiği (EUR, 0 = yok)</th><th>Teslim süresi (iş günü)</th></tr></thead><tbody>
        ${['TR', 'EU', 'EUROPE', 'WORLD'].map((k) => { const v = z[k] || {}; return `<tr><td>${ZN[k]}</td><td>${k === 'TR' || k === 'EU' ? '<span class="pill ok">Dahil (DDP)</span>' : '<span class="pill wait">Kapıda (DAP)</span>'}</td><td><input type="number" min="0" step="5" data-zf="${k}" value="${esc(v.fee ?? 0)}" aria-label="${ZN[k]} kargo ücreti"></td><td><input type="number" min="0" step="50" data-zr="${k}" value="${esc(v.free ?? 0)}" aria-label="${ZN[k]} ücretsiz kargo eşiği"></td><td><input data-zd="${k}" value="${esc(v.days || '')}" placeholder="3–6" aria-label="${ZN[k]} teslim süresi"></td></tr>`; }).join('')}
        </tbody></table></div>
        <div class="field"><label for="sh_days">Hazırlık süresi (ödemeden sonra, iş günü)</label><input id="sh_days" value="${esc(sh.days || '3–6')}"></div>
        <div class="full"><p class="lbl" style="margin:8px 0 6px">Gönderim yapılmayan ülkeler <small class="muted">(${blocked.length}; diğer ${D.geo.all.length - blocked.length} ülkeye satış açık)</small></p>
          <div class="chipsx">${blocked.map((c) => `<span class="cx">${esc(ctry(c))} <button type="button" data-unb="${c}" aria-label="${esc(ctry(c))} için gönderimi aç">×</button></span>`).join('') || '<span class="muted">Yok</span>'}</div>
          <div class="row" style="margin-top:10px"><select id="blk" aria-label="Engellenecek ülke"><option value="">Ülke seçin…</option>${all.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('')}</select><button class="btn ghost" type="button" id="blkAdd">Gönderimi kapat</button></div>
          <p class="note">Varsayılan olarak kuryelerin ve kart ödemesinin çalışmadığı ülkeler kapalıdır. Bazı ülkeler kürk satışını veya ithalatını kısıtlar (ör. İsrail moda amaçlı kürk satışını yasakladı; ABD'de California gibi bazı eyaletlerde yeni kürk satışı yasak). Gümrük müşavirinizle kontrol edip gerekirse buradan kapatın.</p></div>
        <div class="full row"><button class="btn">Kaydet</button><p class="err" id="kge" role="alert" style="margin:0"></p></div></form>`;
    },
    beden() {
      chartRows ??= JSON.parse(JSON.stringify(D.settings.sizechart?.rows || []));
      const R = (i, k, j) => `<input type="number" min="0" max="400" data-r="${i}" data-k="${k}" data-j="${j}" value="${esc(chartRows[i][k]?.[j] ?? '')}" aria-label="${k} ${j ? 'üst' : 'alt'}">`;
      return `<div class="ahead"><h1 class="ah">Beden tablosu</h1><a class="btn ghost" href="/tr/shop" target="_blank" rel="noopener">Mağazada gör</a></div>
      <p class="muted" style="margin-top:-8px;max-width:82ch">Ürün sayfasındaki "Beden tablosu · Bedenimi bul" penceresi bu tablodan oluşur. Beden önerisi de buradan hesaplanır: müşterinin göğüs, bel, kilo ve boyu bedenlerin aralık ortalarına göre yerleştirilir (göğüs en belirleyici), kalıp tercihi eklenir; manto ve ceketlerde iki beden arasında büyük olan önerilir. Ürünlerin bedenleri burada yazanlarla aynı adı taşımalı (XS, S, M, L, XL, 2XL).</p>
      <form id="bdf" class="form" novalidate><div class="full scroll"><table class="tbl sztbl"><thead><tr><th>Beden</th><th>EU</th><th>TR</th><th>Göğüs (cm)</th><th>Bel (cm)</th><th>Kalça (cm)</th><th>Boy (cm)</th><th>Kilo (kg)</th><th></th></tr></thead><tbody>
      ${chartRows.map((r, i) => `<tr><td><input data-r="${i}" data-k="size" value="${esc(r.size)}" style="width:5em" aria-label="Beden"></td><td><input data-r="${i}" data-k="eu" value="${esc(r.eu)}" style="width:4em" aria-label="EU"></td><td><input data-r="${i}" data-k="tr" value="${esc(r.tr)}" style="width:4em" aria-label="TR"></td>${['bust', 'waist', 'hips', 'height', 'weight'].map((k) => `<td class="rg">${R(i, k, 0)}<span>–</span>${R(i, k, 1)}</td>`).join('')}<td><button class="ibtn" type="button" data-rmr="${i}" aria-label="Satırı sil">×</button></td></tr>`).join('')}
      </tbody></table></div><div class="full row"><button class="btn ghost" type="button" id="addr">Satır ekle</button><button class="btn">Kaydet</button><p class="err" id="bde" role="alert" style="margin:0"></p></div></form>`;
    },
    cayma() {
      return `<div class="ahead"><h1 class="ah">Cayma talepleri</h1></div><p class="muted" style="margin-top:-8px">AB tüketicileri 14 gün içinde sebep göstermeden cayabilir. Talep gelince müşteriye içerik ve saatle birlikte otomatik onay e-postası gider; para iadesi 14 gün içinde yapılmalı.</p>
      ${D.withdrawals.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>Tarih</th><th>Sipariş</th><th>Müşteri</th><th>Parçalar / mesaj</th><th>Durum</th></tr></thead><tbody>${D.withdrawals.map((w) => `<tr><td>${dt(w.created_at)}</td><td>${esc(w.order_no)}</td><td>${esc(w.name)}<br><small class="muted">${esc(w.email)}</small></td><td>${esc(w.items || 'Tüm sipariş')}${w.message ? `<br><small class="muted">${esc(w.message)}</small>` : ''}</td><td><select data-w="${w.id}" aria-label="Durum">${WSTAT.map((s) => `<option ${s === w.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Henüz cayma talebi yok. Mağazada her sayfanın altındaki "Withdraw from contract here" bağlantısıyla deneyebilirsiniz.</p>'}`;
    },
    ozelgun() {
      const O = D.occasions, n = new Date().toISOString();
      // otomatik takvim: bitiş "ertesi gün 00:00" olarak gelir, ekranda son gün gösterilir
      const span = (r) => (r ? `${dshort(r.from)} – ${dshort(new Date(new Date(r.to).getTime() - 864e5).toISOString())}` : '');
      const own = (x) => x.from || x.to;
      const st = (id, x) => (O.now === id ? ['Mağazada açık', 'ok'] : x.on ? ['Açık', 'ok'] : own(x) && x.from && x.from > n ? ['Planlandı', 'wait'] : own(x) && x.to && x.to <= n ? (x.auto ? ['Otomatik', 'wait'] : ['Bitti', 'bad']) : x.auto ? ['Otomatik', 'wait'] : ['Kapalı', '']);
      return `<div class="ahead"><h1 class="ah">Özel günler</h1></div>
      <p class="muted" style="margin-top:-8px;max-width:80ch">Bir temayı açtığınızda mağaza o güne göre zarifçe süslenir: avizeye küçük süsler asılır, ekranda seyrek kar / kalp / yaprak / altın pul süzülür, header'a ince bir süs ve üst banda temaya özel mesaj gelir. Temalar her yıl kendi tarihlerinde kendiliğinden açılıp kapanır (yılbaşı 1 Aralık – 1 Ocak, Sevgililer Günü 1–14 Şubat, Anneler Günü ve Efsane Cuma her yıl yeniden hesaplanır); hiçbir şey yapmanız gerekmez. İsterseniz düğmeyle hemen açabilir, kendi tarihlerinizi girebilir ya da bir temanın otomatiğini kapatabilirsiniz. Aynı anda tek tema açık olur; düğmeyle açılan, tarihe göre açılandan önce gelir.</p>
      <form id="ogf" class="occs">${Object.entries(OCC_TR).map(([id, [name, desc, sw]]) => { const x = O.list[id], [sl, sc] = st(id, x); return `<section class="sec occ" data-occ="${id}">
        <div class="ochead"><span class="oswatch" style="background:${sw}"></span><div><h2>${name} <span class="pill ${sc}">${sl}</span></h2><p class="muted">${desc}</p></div>
          <label class="tgl big" title="Şimdi aç / kapat"><input type="checkbox" data-oon="${id}" ${x.on ? 'checked' : ''} aria-label="${name} temasını şimdi aç"><i></i></label></div>
        <div class="form ogrid">
          <label class="field full ochk oauto"><input type="checkbox" id="o_${id}_auto" ${x.auto ? 'checked' : ''}> <span><b>Her yıl kendiliğinden açılsın</b> <small class="muted">${O.next?.[id] ? `${O.next[id].live ? 'Şu an açık' : 'Sıradaki'}: ${span(O.next[id])}` : ''}${id === 'mother' ? ' · Mayıs\'ın 2. pazarından önceki iki hafta' : id === 'bf' ? ' · Kasım\'ın son cumasının haftası, Siber Pazartesi dahil' : ''}. Aşağıya tarih girerseniz o tarihler geçerli olur.</small></span></label>
          <div class="field"><label for="o_${id}_from">Kendiliğinden başlasın</label><input type="datetime-local" id="o_${id}_from" value="${dloc(x.from)}"></div>
          <div class="field"><label for="o_${id}_to">Kendiliğinden bitsin</label><input type="datetime-local" id="o_${id}_to" value="${dloc(x.to)}"></div>
          <div class="field full"><label for="o_${id}_b_tr">Duyuru bandı (Türkçe)</label><input id="o_${id}_b_tr" maxlength="140" value="${esc(x.banner.tr || '')}"></div>
          <div class="field"><label for="o_${id}_ht_tr">Ana sayfa başlığı (Türkçe)</label><input id="o_${id}_ht_tr" maxlength="60" value="${esc(x.heroTitle.tr || '')}"></div>
          <div class="field"><label for="o_${id}_hp_tr">Ana sayfa metni (Türkçe)</label><input id="o_${id}_hp_tr" maxlength="220" value="${esc(x.heroText.tr || '')}"></div>
          <details class="field full olangs"><summary>Diğer diller (EN · HR · RO)</summary>${['en', 'hr', 'ro'].map((l) => `<p class="lbl" style="margin:12px 0 0">${l.toUpperCase()}</p><div class="field"><label for="o_${id}_b_${l}">Duyuru bandı</label><input id="o_${id}_b_${l}" maxlength="140" value="${esc(x.banner[l] || '')}"></div><div class="field"><label for="o_${id}_ht_${l}">Ana sayfa başlığı</label><input id="o_${id}_ht_${l}" maxlength="60" value="${esc(x.heroTitle[l] || '')}"></div><div class="field"><label for="o_${id}_hp_${l}">Ana sayfa metni</label><input id="o_${id}_hp_${l}" maxlength="220" value="${esc(x.heroText[l] || '')}"></div>`).join('')}${txBtn('otx_' + id)}</details>
          <div class="field full opicks"><label for="o_${id}_q">Hediye seçkisi <small class="muted">(ana sayfada temaya özel şerit ve kartlarda "Hediye önerisi" kurdelesi; seçmezseniz ${id === 'bf' ? 'indirimli ürünler' : 'öne çıkan ve yeni ürünler'} kullanılır)</small></label>
            <input id="o_${id}_q" type="search" placeholder="Ürün ara…" data-opq="${id}"><div class="oplist" id="o_${id}_list">${D.products.filter((p) => p.active).map((p) => `<label class="opi" data-n="${esc((p.tr_name + ' ' + (p.i18n?.tr?.color || '')).toLocaleLowerCase('tr'))}"><input type="checkbox" data-opick="${id}" value="${esc(p.id)}" ${x.picks.includes(String(p.id)) ? 'checked' : ''}><span class="mini">${art(p)}</span><span>${esc(p.tr_name)}<small class="muted"> · ${esc(SALON_TR[p.salon] || '')}</small></span></label>`).join('')}</div><small class="muted" id="o_${id}_cnt">${x.picks.length ? `${x.picks.length} ürün seçili` : 'Seçili ürün yok'}</small></div>
          <div class="field"><label for="o_${id}_camp">Bağlı kampanya</label><select id="o_${id}_camp"><option value="">— Yok —</option>${D.campaigns.map((c) => `<option value="${c.id}" ${String(c.id) === x.campaign ? 'selected' : ''}>${esc(c.name)} (%${c.pct})</option>`).join('')}</select><small class="muted">Tema açıkken bu kampanya da geçerli olur, tema kapanınca durur.</small></div>
        </div>
        <div class="obtns"><a class="btn ghost sm" href="/tr/?occ=${id}" target="_blank" rel="noopener">Önizle</a></div>
      </section>`; }).join('')}
      <section class="sec"><h2>Hediye paketi</h2><label class="ochk" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="o_gift" ${O.gift.enabled ? 'checked' : ''}> Ödeme sayfasında "Hediye paketi olsun (ücretsiz)" seçeneği ve kart notu alanı</label><p class="muted" style="font-size:13.5px">Seçen müşterinin siparişinde ve size gelen e-postada "Hediye paketi" ve kart notu görünür. Tema açıkken ürün sayfasında da "Ücretsiz hediye paketi" yazar.</p></section>
      <p class="err" id="oge" role="alert"></p><div class="osave"><button class="btn" id="ogSave" type="submit">Kaydet</button></div></form>`;
    },
    vitrin() {
      // salonda görünen her ürün: asıl salonu orası olanlar + "ek salon" olarak eklenenler (ör. hem Kürk hem Yeni Sezon)
      const inS = (p, id) => p.salon === id || (p.also || []).includes(id);
      const sList = (id) => { const o = (D.salonOrder || {})[id] || [], ix = new Map(o.map((k, i) => [k, i])); return D.products.filter((p) => inS(p, id)).map((p, i) => [p, ix.has(String(p.id)) ? ix.get(String(p.id)) : 1e4 + i]).sort((a, b) => a[1] - b[1]).map((x) => x[0]); };
      return `<div class="ahead"><h1 class="ah">Vitrin düzeni</h1><a class="btn ghost" href="/" target="_blank" rel="noopener">Mağazada gör</a></div><p class="muted" style="margin-top:-8px">Askıdaki sırayı oklarla değiştirin (her salonun sırası ayrıdır); asıl salonu değiştirmek için listeden seçin. Bir ürünü başka salonlarda da göstermek için salonun altındaki "Bu salona ürün ekle" listesini kullanın. Değişiklik hemen kaydedilir.</p>
      <div class="vit">${Object.entries(SALON_TR).map(([id, n]) => { const l = sList(id), rest = D.products.filter((p) => !inS(p, id)); return `<section><h2 style="font-size:22px;margin-bottom:8px">${n} <small class="muted" style="font-size:14px">${l.length} ürün</small></h2><ol>${l.map((p, i) => { const extra = p.salon !== id; return `<li${extra ? ' class="vextra"' : ''}><span class="mini">${art(p)}</span><span>${esc(p.tr_name)}${p.active ? '' : ' <small class="muted">(gizli)</small>'}${extra ? `<br><small class="muted">Ek salon · asıl: ${esc(SALON_TR[p.salon] || '')}</small>` : ''}</span><button class="ibtn" type="button" data-mv="-1" data-sid="${id}" data-id="${esc(p.id)}" aria-label="Yukarı" ${i === 0 ? 'disabled' : ''}>↑</button><button class="ibtn" type="button" data-mv="1" data-sid="${id}" data-id="${esc(p.id)}" aria-label="Aşağı" ${i === l.length - 1 ? 'disabled' : ''}>↓</button>${extra ? `<button class="btn ghost sm" type="button" data-unx="${esc(p.id)}" data-sid="${id}" title="Yalnızca bu salondan kaldırır; ürün asıl salonunda kalır">Çıkar</button>` : `<select data-sal="${esc(p.id)}" aria-label="Asıl salon">${Object.entries(SALON_TR).map(([k, v]) => `<option value="${k}" ${k === p.salon ? 'selected' : ''}>${v.split(' ')[0]}</option>`).join('')}</select>`}</li>`; }).join('') || '<li class="muted">Boş salon</li>'}</ol>
        ${rest.length ? `<select class="vadd" data-addto="${id}" aria-label="${esc(n)} salonuna ürün ekle"><option value="">+ Bu salona ürün ekle…</option>${rest.map((p) => `<option value="${esc(p.id)}">${esc(p.tr_name)} (${esc(SALON_TR[p.salon] || '')})${p.active ? '' : ' — gizli'}</option>`).join('')}</select>` : ''}</section>`; }).join('')}</div>${decorHtml()}`;
    },
    instagram() {
      const g = IG || { connected: false, posts: [] }, drafts = g.posts.filter((x) => x.product && !x.product.active).length;
      return `<div class="ahead"><h1 class="ah">Instagram</h1>${g.connected ? `<a class="btn ghost" href="https://www.instagram.com/${esc(g.username)}/" target="_blank" rel="noopener">@${esc(g.username)}</a>` : ''}</div>
      <p class="muted" style="margin-top:-8px">Instagram'daki gönderiler Meta'nın resmi API'siyle çekilir. Fotoğraflar sunucuya indirilir, her yeni gönderi <b>gizli taslak ürün</b> olur: adı, açıklaması, tahmini salon, tür ve (açıklamada yazıyorsa) fiyat doldurulur. Siz kontrol edip "Mağazada yayında" işaretleyene kadar mağazada görünmez. Ana sayfadaki "Atölyeden kareler" galerisi de buradan beslenir. Anahtar kayıtlıyken sunucu 6 saatte bir yeni gönderileri kendiliğinden taslak olarak ekler.</p>
      ${g.connected ? `<section class="sec"><h2>Bağlantı</h2><dl class="det"><dt>Hesap</dt><dd>@${esc(g.username)}</dd><dt>Anahtar</dt><dd>${esc(g.token_tail)} · ${g.refreshed_at ? 'son yenileme ' + dt(g.refreshed_at) : ''}</dd><dt>Son içe aktarma</dt><dd>${g.last_sync ? dt(g.last_sync) : 'henüz yok'}</dd>${g.last_error ? `<dt>Son hata</dt><dd class="bad">${esc(g.last_error)}</dd>` : ''}</dl>
        <div class="row" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:16px"><button class="btn" id="igSync" type="button">Yeni gönderileri içe aktar</button><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="igDrafts" checked> Taslak ürün oluştur</label><button class="btn ghost" id="igOff" type="button">Bağlantıyı kaldır</button></div><p class="err" id="ige" role="alert"></p></section>`
      : `<section class="sec"><h2>Hesabı bağlayın</h2>
        <ol class="howto"><li><b>Hesap türü:</b> Instagram uygulamasında Ayarlar → Hesap türü ve araçlar → <i>Profesyonel hesaba geç</i> (İşletme). Ücretsizdir.</li>
        <li><b>Meta uygulaması:</b> developers.facebook.com → Uygulamalarım → Uygulama oluştur → kullanım alanı olarak <i>Instagram API</i> (Instagram girişi ile).</li>
        <li><b>Anahtar:</b> Uygulama panosunda Instagram → <i>API setup with Instagram business login</i> → hesabınızı ekleyin → <i>Generate token</i>. Çıkan uzun metni kopyalayın.</li>
        <li>Aşağıya yapıştırıp kaydedin. Anahtar yalnızca sunucuda saklanır, tarayıcıya geri gönderilmez; 60 günlük süresi sunucu tarafından kendiliğinden yenilenir.</li></ol>
        <form id="igf" class="form" style="max-width:720px"><div class="field full"><label for="igTok">Instagram erişim anahtarı</label><input id="igTok" type="password" autocomplete="off" spellcheck="false" placeholder="IGAA…" required></div><p class="err" id="ige" role="alert"></p><button class="btn">Bağlan ve test et</button></form></section>`}
      ${g.posts.length ? `<section class="sec"><h2>İçe aktarılan gönderiler <small class="muted">(${g.posts.length}${drafts ? `, ${drafts} taslak bekliyor` : ''})</small></h2>
        <div class="igadm">${g.posts.map((x) => `<article><a href="${esc(x.permalink)}" target="_blank" rel="noopener" class="igi"><img src="/uploads/${esc(x.images[0])}" alt="" loading="lazy">${x.images.length > 1 ? `<span class="pill">${x.images.length} foto</span>` : ''}</a>
          <div><p class="muted" style="margin:0;font-size:13px">${x.ts ? dt(x.ts) : ''}</p><p style="margin:4px 0 8px;font-size:14px">${esc(x.caption || '(açıklama yok)')}</p>
          ${x.product ? `<button class="btn ghost sm" type="button" data-edit="${esc(x.product.id)}">${x.product.active ? 'Ürünü düzenle' : 'Düzenle ve yayınla'}</button>` : '<span class="muted" style="font-size:13px">Ürün yok</span>'}
          <label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:13.5px"><input type="checkbox" data-igshow="${esc(x.id)}" ${x.show ? 'checked' : ''}> Ana sayfa galerisinde göster</label></div></article>`).join('')}</div></section>` : ''}`;
    },
    eposta() {
      const m = openMail && D.outbox.find((x) => x.id === openMail);
      return `<div class="ahead"><h1 class="ah">E-posta kutusu</h1></div><p class="muted" style="margin-top:-8px">${D.mail.provider ? `E-postalar ${esc(D.mail.provider)} ile gönderiliyor; her birinin kopyası burada durur.` : 'E-posta servisi henüz bağlı değil: müşteriye gidecek her e-posta yalnızca burada görünür. Bağlamak için Ayarlar > E-posta gönderimi.'}</p>
      ${m ? `<div class="mail"><dl class="det"><dt>Kime</dt><dd>${esc(m.to_addr)}</dd><dt>Konu</dt><dd>${esc(m.subject)}</dd><dt>Tarih</dt><dd>${dt(m.created_at)}</dd></dl><hr style="border:0;border-top:1px solid var(--line);margin:12px 0"><div>${m.body}</div></div>` : ''}
      <div class="scroll"><table class="tbl stack olist"><thead><tr><th class="osum"></th><th>Tarih</th><th>Kime</th><th>Konu</th></tr></thead><tbody>${D.outbox.map((x) => `<tr class="click" data-mail="${x.id}"><td class="osum"><span><b>${esc(x.subject)}</b><small>${esc(x.to_addr)} · ${dshort(x.created_at)}</small></span></td><td>${dt(x.created_at)}</td><td>${esc(x.to_addr)}</td><td>${esc(x.subject)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Henüz e-posta yok.</td></tr>'}</tbody></table></div>`;
    },
    ayarlar() {
      const s = D.settings, fx = D.fx || { auto: false, source: 'mix', markup: 0 }, f = (id, label, val, extra = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" value="${esc(val)}" ${extra}></div>`;
      return `<div class="ahead"><h1 class="ah">Ayarlar</h1></div>
      <section class="sec"><h2>Ölçüm (Google Analytics 4)</h2><p class="muted" style="margin-top:-4px">Google Analytics'te bir mülk açıp "Ölçüm kimliği"ni (G- ile başlar) buraya yazın. Kimlik girildiğinde mağazada çerez bandı onay bandına dönüşür; GA yalnızca ziyaretçi "Kabul et" derse yüklenir. Boş bırakırsanız GA kapalı kalır; çerezsiz ziyaret sayacı (Özet) her durumda çalışır.</p>
        <form id="gaf" class="row" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end"><div class="field" style="flex:1 1 240px;margin:0"><label for="ga_id">Ölçüm kimliği</label><input id="ga_id" placeholder="G-XXXXXXXXXX" autocomplete="off" spellcheck="false" value="${esc(s.analytics?.ga || '')}"></div><button class="btn" type="submit">Kaydet</button></form></section>
      <div class="two"><section class="sec"><h2>Yedekleme</h2><p class="muted" style="margin-top:-4px">Veritabanının kopyası her gün otomatik alınır, son 14 gün saklanır. Sunucu dışında da bir kopya olsun diye ayda en az bir kez <b>tam yedeği</b> indirip bilgisayarınızda ya da Google Drive'da saklayın.</p>
          <div class="row" style="display:flex;flex-wrap:wrap;gap:10px"><a class="btn" href="/api/admin/backup?full=1" download>Tam yedek indir</a><a class="btn ghost" href="/api/admin/backup" download>Yalnız veritabanı</a></div>
          <p class="muted" style="font-size:13.5px;margin:14px 0 6px">${D.backups?.mail ? `Haftalık yedek her pazartesi <b>${esc(D.backups.to)}</b> adresine e-postayla gönderiliyor.` : 'Haftalık e-posta yedeği kapalı. Açmak için e-posta servisini bağlayıp sunucuya <code>BACKUP_EMAIL</code> ekleyin.'}</p>
          ${(D.backups?.list || []).length ? `<details><summary class="muted" style="cursor:pointer;font-size:13.5px">Otomatik yedekler (${D.backups.list.length})</summary><ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px">${D.backups.list.map((b) => `<li>${esc(b.name.replace(/^vizyon-|\.db$/g, ''))} · ${(b.size / 1024).toFixed(0)} KB</li>`).join('')}</ul></details>` : '<p class="muted" style="font-size:13.5px">İlk otomatik yedek sunucu açıldıktan yarım dakika sonra alınır.</p>'}</section>
        <section class="sec"><h2>E-posta gönderimi</h2>${D.mail?.provider ? `<p><span class="pill ok">Bağlı</span> ${esc(D.mail.provider)} · ${esc(D.mail.from)}</p><p class="muted" style="font-size:13.5px">Sipariş, stok bildirimi, kupon ve cayma e-postaları gönderiliyor; kopyaları E-posta kutusunda da duruyor.</p><button class="btn ghost" id="mailTest" type="button">Test e-postası gönder</button>` : `<p><span class="pill">Bağlı değil</span></p><p class="muted" style="font-size:13.5px">Şu an e-postalar yalnızca admin'deki E-posta kutusuna yazılıyor, müşteriye gitmiyor. Bağlamak için Railway &gt; Variables'a şunları ekleyin:</p><pre style="font-size:12.5px;white-space:pre-wrap;background:var(--stone);padding:10px 12px;border-radius:8px">MAIL_PROVIDER=brevo\nMAIL_API_KEY=…\nMAIL_FROM=Vizyon Pelle &lt;siparis@alanadiniz.com&gt;\nBACKUP_EMAIL=yedek@adresiniz.com</pre><p class="muted" style="font-size:13px">Desteklenen servisler: Brevo, Resend, Postmark.</p>`}</section></div>
      <form id="sf" class="form" novalidate>
        <fieldset class="box full"><legend>Mağaza ve iletişim</legend>${f('s_name', 'Mağaza adı', s.store.name)}${f('s_email', 'E-posta', s.store.email, 'type="email"')}${f('s_phone', 'Telefon (görünen)', s.store.phone)}${f('s_wa', 'WhatsApp numarası (ülke koduyla, ör. +90555…)', s.store.whatsapp)}${f('s_ig', 'Instagram kullanıcı adı', s.store.instagram)}${f('s_tt', 'TikTok kullanıcı adı (boş = gösterilmez)', s.store.tiktok || '')}${f('s_fb', 'Facebook sayfa adı', s.store.facebook || '')}${f('s_yt', 'YouTube kanal adı (@ olmadan)', s.store.youtube || '')}${f('s_pin', 'Pinterest kullanıcı adı', s.store.pinterest || '')}${f('s_x', 'X (Twitter) kullanıcı adı', s.store.x || '')}${f('s_vb', 'Viber numarası (boş = WhatsApp numarası kullanılır)', s.store.viber || '')}<div class="field full"><label for="s_addr">Adres</label><input id="s_addr" value="${esc(s.store.address)}"></div>${f('s_hwk', 'Çalışma saatleri: Pzt–Cum (ör. 08:00-20:00, boş = kapalı)', (s.store.hours || {}).wk ?? '08:00-20:00')}${f('s_hwe', 'Çalışma saatleri: Cmt–Paz (boş = kapalı)', (s.store.hours || {}).we ?? '10:00-17:00')}<p class="note full" style="margin:0">Saatler sitede ve Google'a giden işletme bilgisinde görünür; Google İşletme Profili'ndeki saatlerle aynı tutun.</p></fieldset>
        <fieldset class="box full"><legend>Ana sayfa kampanya alanı</legend>
          <div class="full row" style="align-items:flex-start"><div id="h_prev" style="width:220px;aspect-ratio:16/9;background:var(--stone);display:grid;place-items:center;overflow:hidden">${heroPrev()}</div>
          <div style="display:grid;gap:8px"><label for="h_img">Kampanya görseli (yatay, en az 2000 px genişlik önerilir). Higgsfield vb. ile ürettiğiniz görseli buraya yükleyin.</label><input id="h_img" type="file" accept="image/png,image/jpeg,image/webp"><button class="btn ghost" type="button" id="h_rm" style="justify-self:start">Görseli kaldır</button><small class="muted">Görsel yoksa ana sayfada öne çıkan ürünün çizimi görünür.</small></div></div>
          <div class="full">${txBtn('txHero')}</div>
          ${['tr', 'en', 'hr', 'ro'].map((l) => `<div class="field"><label for="h_t_${l}">Başlık (${LNG[l]})</label><input id="h_t_${l}" value="${esc(s.hero?.title?.[l] || '')}" placeholder="${esc((window.VP_UI.heroT || {})[l] || '')}"></div><div class="field"><label for="h_p_${l}">Alt metin (${LNG[l]})</label><input id="h_p_${l}" value="${esc(s.hero?.text?.[l] || '')}" placeholder="${esc((window.VP_UI.heroP || {})[l] || '')}"></div>`).join('')}
          <p class="note full" style="margin:0">Boş bırakılan başlık ve metinlerde mağazanın varsayılan metni (gri yazan) görünür. Değişiklik "Ayarları kaydet" ile yayına girer.</p></fieldset>
        <fieldset class="box full"><legend>Şirket bilgileri (yasal sayfalarda görünür)</legend>${f('c_legal', 'Ticari unvan', s.company.legalName)}${f('c_office', 'Vergi dairesi', s.company.taxOffice)}${f('c_tax', 'Vergi no', s.company.taxNo)}${f('c_mersis', 'MERSİS no', s.company.mersis)}${f('c_kep', 'KEP adresi', s.company.kep)}<p class="note full" style="margin:0">Şirket kurulana kadar boş kalabilir; mağazada "şirket bilgileri eklenecek" yazar.</p></fieldset>
        <fieldset class="box full fxbox"><legend>Para birimi ve kur</legend>
          <label class="check full"><input type="checkbox" id="fx_auto" ${fx.auto ? 'checked' : ''}> Kurlar otomatik güncellensin (her 3 saatte bir)</label>
          <div class="field"><label for="fx_src">Kaynak</label><select id="fx_src">${[['mix', 'TL: TCMB · USD, RON: ECB (önerilen)'], ['tcmb', 'Hepsi TCMB'], ['ecb', 'Hepsi Avrupa Merkez Bankası']].map(([k, n]) => `<option value="${k}" ${fx.source === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
          <div class="field"><label for="fx_mk">Güvenlik payı (%)</label><input id="fx_mk" type="number" min="0" max="15" step="0.5" value="${esc(fx.markup || 0)}"><small class="muted">Kur dalgalanması ve banka kesintisi için kura eklenir. 0 = resmî kur.</small></div>
          <div class="full fxnow">${fx.last ? `<b>${esc(fx.last.src)}</b> · ${esc(fx.last.date || '')} kuru · ${new Date(fx.last.at).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })} güncellendi${fx.last.note ? ` · ${esc(fx.last.note)}` : ''}` : 'Henüz kur çekilmedi.'}${fx.error ? `<br><span class="warn">Son deneme başarısız: ${esc(fx.error)}</span>` : ''}
            <button type="button" class="btn ghost" id="fx_now">Şimdi güncelle</button></div>
          <div class="field"><label for="r_try">1 EUR = TL</label><input id="r_try" type="number" step="0.0001" min="0.01" value="${esc(s.rates.TRY || 55.5)}" ${fx.auto ? 'readonly' : ''}></div><div class="field"><label for="r_usd">1 EUR = USD</label><input id="r_usd" type="number" step="0.0001" min="0.01" value="${esc(s.rates.USD || 1.08)}" ${fx.auto ? 'readonly' : ''}></div><div class="field"><label for="r_ron">1 EUR = RON</label><input id="r_ron" type="number" step="0.0001" min="0.01" value="${esc(s.rates.RON)}" ${fx.auto ? 'readonly' : ''}></div>
          <p class="note full" style="margin:0">Ürün fiyatları EUR girilir; sitede TL, USD ve RON fiyatı bu kurla hesaplanır (TL 100'lük, USD ve RON 10'luk yuvarlanır) ve kur güncellenince kendiliğinden değişir. Verilmiş siparişler, sipariş anındaki kurla kalır. Otomatik kapalıyken kurları elle girersiniz.</p></fieldset>
        <fieldset class="box full"><legend>Ürün fotoğrafı dekupe</legend><p style="margin:0">${D.cutout?.live ? `Bağlı: <b>${esc(D.cutout.provider)}</b>${D.cutout.sandbox ? ' (test anahtarı: sonuçlar filigranlıdır)' : ''}. Manken kaldırma: <b>${D.cutout.mannequin ? 'açık' : 'kapalı'}</b>.` : 'Otomatik dekupe bağlı değil. Canlıda sunucuya <code>PHOTOROOM_API_KEY</code> (Photoroom) ya da <code>REMOVEBG_API_KEY</code> (remove.bg) ekleyin. Mankeni (baş, el, ayak) de kaldırmak için Photoroom Plus planı ve <code>PHOTOROOM_MANNEQUIN=1</code>.'} Her görsel 1600×2000 şeffaf WEBP tuvale, ürün ortada ve üstte askı payıyla oturtulur; "Düzenle" ile elle düzeltilebilir.</p></fieldset>
        <fieldset class="box full"><legend>Ödeme</legend><p style="margin:0">Şu an <b>demo ödeme</b> açık: müşteri "Pay securely" butonuna basınca sipariş ödenmiş sayılır. Şirket ve sanal POS hazır olunca iyzico veya PayTR bağlanacak.</p></fieldset>
        <div class="full row"><button class="btn">Ayarları kaydet</button><p class="err" id="se" role="alert" style="margin:0"></p></div>
      </form>
      <form id="pwf" class="form" novalidate autocomplete="on" style="margin-top:28px">
        <fieldset class="box full"><legend>Admin şifresi</legend>
          <input type="text" name="username" value="admin" autocomplete="username" hidden>
          <div class="field"><label for="pw_cur">Mevcut şifre</label><input id="pw_cur" type="password" autocomplete="current-password" required></div>
          <div class="field"><label for="pw_new">Yeni şifre (en az 10 karakter)</label><input id="pw_new" type="password" autocomplete="new-password" minlength="10" required></div>
          <div class="field"><label for="pw_new2">Yeni şifre (tekrar)</label><input id="pw_new2" type="password" autocomplete="new-password" minlength="10" required></div>
          <p class="note full" style="margin:0">Şifre değişince diğer cihazlardaki açık admin oturumları kapanır; bu cihazda oturumunuz açık kalır.</p>
          <div class="full"><button class="btn" type="submit" id="pw_go">Şifreyi değiştir</button></div>
        </fieldset>
      </form>`;
    },
  };

  // Ayarların bir bölümünü kaydeder (sunucu ayarları bütün olarak alır; diğer bölümler olduğu gibi gönderilir)
  const saveSettings = (patch) => api('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ ...D.settings, ...patch }) });
  function campForm() {
    const c = campEdit === 'new' ? { name: '', pct: 15, target: { type: 'all' }, title: {}, starts: '', ends: '', active: true, banner: true } : D.campaigns.find((x) => x.id === campEdit);
    const tg = c.target || { type: 'all' };
    const ck = (name, val, on, label) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(val)}" ${on ? 'checked' : ''}> ${esc(label)}</label>`;
    return `<form id="cpf" class="form" novalidate><div class="full ahead" style="margin:0"><h2 style="font-size:24px">${campEdit === 'new' ? 'Yeni kampanya' : 'Kampanyayı düzenle'}</h2></div>
      <div class="field"><label for="c_name">Ad (yalnızca panelde)</label><input id="c_name" value="${esc(c.name)}" placeholder="Kış indirimi" required></div>
      <div class="field"><label for="c_pct">İndirim (%)</label><input id="c_pct" type="number" min="1" max="90" value="${esc(c.pct)}"></div>
      <div class="field"><label for="c_st">Başlangıç (boş = hemen)</label><input id="c_st" type="datetime-local" value="${dloc(c.starts)}"></div>
      <div class="field"><label for="c_en">Bitiş (boş = süresiz)</label><input id="c_en" type="datetime-local" value="${dloc(c.ends)}"></div>
      <div class="field"><label for="c_tt">Kapsam</label><select id="c_tt">${[['all', 'Tüm ürünler'], ['salon', 'Seçili salonlar'], ['type', 'Seçili türler'], ['products', 'Seçili ürünler']].map(([k, n]) => `<option value="${k}" ${tg.type === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="full" id="c_sc">
        <div data-for="salon" ${tg.type === 'salon' ? '' : 'hidden'} class="cgrid">${Object.entries(SALON_TR).map(([k, n]) => ck('c_sal', k, (tg.salons || []).includes(k), n)).join('')}</div>
        <div data-for="type" ${tg.type === 'type' ? '' : 'hidden'} class="cgrid">${Object.entries(TYPE_TR).map(([k, n]) => ck('c_typ', k, (tg.types || []).includes(k), n)).join('')}</div>
        <div data-for="products" ${tg.type === 'products' ? '' : 'hidden'} class="cgrid">${D.products.filter((p) => p.active).map((p) => ck('c_ids', p.id, (tg.ids || []).includes(p.id), p.tr_name)).join('')}</div></div>
      <div class="full">${txBtn('txCamp')}</div>
      ${['tr', 'en', 'hr', 'ro'].map((l) => `<div class="field"><label for="c_t_${l}">Duyuru bandı başlığı (${LNG[l]})</label><input id="c_t_${l}" value="${esc(c.title?.[l] || '')}" placeholder="${l === 'tr' ? 'Sezon indirimi' : l === 'en' ? 'Seasonal sale' : l === 'hr' ? 'Sezonsko sniženje' : 'Reduceri de sezon'}"></div>`).join('')}
      <label class="check"><input type="checkbox" id="c_ban" ${c.banner ? 'checked' : ''}> Üstteki duyuru bandında göster</label>
      <label class="check"><input type="checkbox" id="c_act" ${c.active ? 'checked' : ''}> Açık</label>
      <div class="full row"><button class="btn">Kaydet</button><button class="btn ghost" type="button" id="c_cancel">Vazgeç</button>${campEdit !== 'new' ? '<button class="btn ghost" type="button" id="c_del" style="margin-left:auto">Kampanyayı sil</button>' : ''}<p class="err" id="ce" role="alert" style="margin:0;width:100%"></p></div></form>`;
  }
  function couponForm() {
    const c = { code: '', kind: 'percent', value: 10, min_eur: 0, starts: '', ends: '', max_uses: 0, per_email: true, first_order: false, on_sale: false, email: '', scope: [], note: '', send: false, ...cpnForm };
    return `<form id="kpf" class="form" novalidate><div class="full ahead" style="margin:0"><h2 style="font-size:24px">Yeni kupon</h2></div>
      <div class="field"><label for="k_code">Kod (boş bırakılırsa üretilir)</label><input id="k_code" value="${esc(c.code)}" placeholder="KIS2026" style="text-transform:uppercase" lang="en"></div>
      <div class="field"><label for="k_kind">Tür</label><select id="k_kind">${Object.entries(KIND).map(([k, n]) => `<option value="${k}" ${c.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label for="k_val">Değer (% ya da EUR)</label><input id="k_val" type="number" min="0" value="${esc(c.value)}"></div>
      <div class="field"><label for="k_min">En az sepet (EUR, 0 = yok)</label><input id="k_min" type="number" min="0" step="10" value="${esc(c.min_eur)}"></div>
      <div class="field"><label for="k_st">Başlangıç</label><input id="k_st" type="datetime-local" value="${dloc(c.starts)}"></div>
      <div class="field"><label for="k_en">Bitiş</label><input id="k_en" type="datetime-local" value="${dloc(c.ends)}"></div>
      <div class="field"><label for="k_max">Toplam kullanım sınırı (0 = sınırsız)</label><input id="k_max" type="number" min="0" value="${esc(c.max_uses)}"></div>
      <div class="field"><label for="k_mail">Yalnızca bu e-posta (isteğe bağlı)</label><input id="k_mail" type="email" value="${esc(c.email)}" placeholder="musteri@ornek.com"></div>
      <div class="full cgrid">${Object.entries(SALON_TR).map(([k, n]) => `<label class="check"><input type="checkbox" name="k_sc" value="${k}" ${c.scope.includes(k) ? 'checked' : ''}> Yalnız ${esc(n)}</label>`).join('')}</div>
      <label class="check"><input type="checkbox" id="k_pe" ${c.per_email ? 'checked' : ''}> Kişi başı bir kez</label>
      <label class="check"><input type="checkbox" id="k_fo" ${c.first_order ? 'checked' : ''}> Yalnızca ilk sipariş</label>
      <label class="check"><input type="checkbox" id="k_os" ${c.on_sale ? 'checked' : ''}> Kampanyalı ürünlerde de geçerli</label>
      <label class="check"><input type="checkbox" id="k_send" ${c.send ? 'checked' : ''}> Kodu müşteriye e-postayla gönder (e-posta girildiyse)</label>
      <div class="field full"><label for="k_note">Not (yalnızca panelde)</label><input id="k_note" value="${esc(c.note)}"></div>
      <div class="full row"><button class="btn">Kuponu oluştur</button><button class="btn ghost" type="button" id="k_cancel">Vazgeç</button><p class="err" id="ke" role="alert" style="margin:0;width:100%"></p></div></form>`;
  }
  function heroPrev() { const f = heroImg ?? D.settings.hero?.image; return f ? `<img src="/uploads/${esc(f)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '<small class="muted">Görsel yok</small>'; }
  /* Ürün formu: üstte yapışkan çubuk (geri, ad, durum, Mağazada aç, Sil, Kaydet), dört sekme (Genel · Fotoğraflar · Bedenler · Çeviriler).
     Gizli sekmelerdeki alanlar sayfada kalır (readForm hepsini okur); sekme seçimi ptab'da saklanır. */
  let ptab = 'genel';
  const ICO = {
    edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
    del: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  };
  const ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function productForm() {
    const p = form, sel = (id, map, v) => `<select id="${id}">${Object.entries(map).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
    const ron = Math.round((Number(p.price_eur) || 0) * D.settings.rates.RON / 10) * 10, stock = p.sizes.reduce((a, x) => a + (Number(x.stock) || 0), 0);
    const txOk = ['en', 'hr', 'ro'].every((l) => txDone(p, l)), isCutF = (f) => /-cut\.(webp|png)$/.test(f);
    const T = [['genel', 'Genel', ''], ['foto', 'Fotoğraflar', p.images.length || ''], ['beden', 'Bedenler', `${stock} adet`], ['ceviri', 'Çeviriler', txOk ? '✓' : '!']];
    const pane = (k) => `class="ppane full" data-pane="${k}" role="tabpanel" aria-labelledby="pt_${k}" ${ptab === k ? '' : 'hidden'}`;
    return `<form id="pf" class="form pform" novalidate>
      <div class="pbar full">
        <button type="button" class="pback" id="cancel" aria-label="Vazgeç, listeye dön">${ico('left')}<span>Ürünler</span></button>
        <div class="ptitle"><b>${esc(p.tr_name || (edit === 'new' ? 'Yeni ürün' : 'Adsız ürün'))}</b><span class="pill ${p.active ? 'okp' : ''}">${p.active ? 'Yayında' : 'Gizli'}</span></div>
        <div class="pact">${edit !== 'new' && p.slug ? `<a class="pib" href="/tr/p/${esc(p.slug)}" target="_blank" rel="noopener" title="Mağazada aç" aria-label="Mağazada aç">${ico('ext')}</a>` : ''}${edit !== 'new' ? `<button class="pib ${delArm === edit ? 'arm' : ''}" type="button" id="del" title="Ürünü sil" aria-label="${delArm === edit ? 'Silmeyi onayla' : 'Ürünü sil'}">${ico('del')}${delArm === edit ? '<span>Silmeyi onayla</span>' : ''}</button>` : ''}<button class="btn" id="save">Kaydet</button></div>
        <p class="err full" id="pe" role="alert"></p>
      </div>
      <div class="ptabs full" role="tablist">${T.map(([k, n, c]) => `<button type="button" role="tab" id="pt_${k}" data-ptab="${k}" aria-selected="${ptab === k}">${n}${c !== '' ? `<small class="${c === '!' ? 'warn' : ''}">${c}</small>` : ''}</button>`).join('')}</div>

      <section ${pane('genel')}>
        <div class="field full"><label for="f_tr">Ürün adı</label><input id="f_tr" required value="${esc(p.tr_name)}" placeholder="Siena Vizon Manto"></div>
        <div class="pgrid">
          <div class="field"><label for="f_price">Fiyat (EUR)</label><input id="f_price" type="number" inputmode="decimal" min="1" step="10" required value="${esc(p.price_eur)}"><small class="muted" id="ronp">≈ ${cm(Math.round((Number(p.price_eur) || 0) * (D.settings.rates.TRY || 55) / 100) * 100, 'TRY')} · ${cm(ron, 'RON')}</small>${edit !== 'new' && saleOf(p) ? `<small class="ok">Kampanya: −%${saleOf(p)} → ${eur(Math.round(p.price_eur * (100 - saleOf(p)) / 100 / 10) * 10)}</small>` : ''}</div>
          <div class="field"><label for="f_salon">Ana salon</label>${sel('f_salon', SALON_TR, p.salon)}</div>
          <div class="field"><label for="f_type">Tür</label>${sel('f_type', TYPE_TR, p.type)}</div>
          <div class="field"><label for="f_trm">Malzeme</label><input id="f_trm" value="${esc(p.i18n.tr?.mat || '')}" placeholder="Vizon, tam post"></div>
        </div>
        <div class="field full"><span class="lbl2">Ayrıca şu salonlarda da göster</span><div class="alsos" id="alsos">${Object.entries(SALON_TR).map(([k, n]) => `<label class="achip${k === p.salon ? ' dis' : ''}"><input type="checkbox" data-also="${k}" ${(p.also || []).includes(k) ? 'checked' : ''} ${k === p.salon ? 'disabled' : ''}><span>${n}</span></label>`).join('')}</div><small class="muted">Örnek: Kürk Salonu'ndaki bir ceket "Yeni Sezon"da da görünsün.</small></div>
        <fieldset class="pcolor full"><legend>Renk</legend>
          <div class="pgrid"><div class="field"><label for="f_cname">Renk adı</label><input id="f_cname" value="${esc(p.i18n.tr?.color || '')}" placeholder="Bal köpüğü, Antrasit…"></div>
          <div class="field"><label for="f_color">Renk örneği</label><div class="cpick"><input id="f_color" type="color" value="${esc(p.color)}"><small class="muted">Kartta ve renk seçiminde görünen nokta</small></div></div></div>
          <div class="field"><span class="lbl2">Aynı modelin diğer renkleri</span>
            <div class="vlist" id="vlist">${(() => { const g = p.vgroup, v = g ? D.products.filter((x) => x.vgroup === g && x.id !== edit) : []; return v.length ? v.map((x) => `<span class="vitem"><span class="mini">${art(x)}</span><span><b>${esc(x.tr_name)}</b><small class="muted"><i class="dot" style="background:${esc(x.color)}"></i>${esc(x.i18n?.tr?.color || 'renk adı yok')}</small></span><button type="button" class="ibtn" data-vun="${esc(x.id)}" title="Bağlantıyı kaldır" aria-label="${esc(x.tr_name)} bağlantısını kaldır">×</button></span>`).join('') : '<small class="muted">Bağlı renk yok. Aynı ürünün başka renkte çekilmiş halini ayrı ürün olarak ekleyip buradan bağlayın; mağazada renk seçenekleri olarak görünür ve tıklanınca o ürüne gider.</small>'; })()}</div>
            <div class="vadd">
              <button type="button" class="btn" id="vnew">${ico('plus')}<span>Yeni renk ekle</span></button>
              <div class="vsearch"><input id="vq" type="search" placeholder="Var olan ürünü ara ve bağla (ad, renk, malzeme)…" autocomplete="off" aria-label="Bağlanacak ürünü ara"><div class="vres" id="vres" role="listbox" hidden></div></div>
            </div>
            <small class="muted">"Yeni renk ekle" bu ürünün kopyasını açar (ad, fiyat, salon, açıklama aynı; fotoğraf, renk adı ve stok boş) ve otomatik bağlar.</small>
          </div>
        </fieldset>
        <div class="field full"><label for="f_trd">Açıklama</label><textarea id="f_trd" rows="3" class="grow" placeholder="Diz altı boy, şal yaka, ipek astar…">${esc(p.tr_desc)}</textarea></div>
        <div class="ptoggles full">
          <label class="check"><input type="checkbox" id="f_active" ${p.active ? 'checked' : ''}> Mağazada yayında</label>
          <label class="check"><input type="checkbox" id="f_feat" ${p.featured ? 'checked' : ''}> Ana vitrinde (dönen askı)</label>
          <label class="check"><input type="checkbox" id="f_new" ${p.is_new ? 'checked' : ''}> "Yeni" etiketi</label>
          <label class="check" title="Siparişten sonra müşterinin ölçüsüne göre dikilir; ödemede müşteri cayma hakkı istisnasını onaylar ve ölçülerini yazar."><input type="checkbox" id="f_custom" ${p.custom ? 'checked' : ''}> Ölçüye özel üretim</label>
          <label class="check" style="gap:8px">Üretim süresi <input type="number" id="f_lead" min="0" max="180" step="1" value="${esc(p.lead_days || '')}" placeholder="gün" style="width:76px;min-height:36px;padding:4px 8px"> gün</label>
        </div>
        <details class="pmore full"><summary>Diğer ayarlar</summary><div class="pgrid">
          <div class="field"><label for="f_tex">Doku</label>${sel('f_tex', { fur: 'Kürk', leather: 'Deri' }, p.texture)}</div>

        </div></details>
      </section>

      <section ${pane('foto')}>
        <div class="pgal" id="photos">
          ${p.images.map((f, i) => `<figure class="pgi${isCutF(f) ? ' iscut' : ''}${i === 0 ? ' cover' : ''}">
            <button type="button" class="pgimg" data-pe="${i}" aria-label="${i + 1}. fotoğrafı düzenle"><img src="/uploads/${esc(f)}" alt=""></button>
            ${i === 0 ? '<span class="pgtag">Kapak</span>' : ''}
            <figcaption class="pgbar">
              <button type="button" data-pe="${i}" title="Düzenle" aria-label="Düzenle">${ico('edit')}</button>
              ${i ? `<button type="button" data-pcov="${i}" title="Kapak yap" aria-label="Kapak yap">${ico('star')}</button>` : ''}
              <button type="button" data-pm="-1" data-pi="${i}" title="Sola" aria-label="Sola" ${i === 0 ? 'disabled' : ''}>${ico('left')}</button>
              <button type="button" data-pm="1" data-pi="${i}" title="Sağa" aria-label="Sağa" ${i === p.images.length - 1 ? 'disabled' : ''}>${ico('right')}</button>
              <button type="button" data-pd="${i}" class="pgdel" title="Fotoğrafı sil" aria-label="Fotoğrafı sil">${ico('del')}</button>
            </figcaption></figure>`).join('')}
          <label class="pgadd" for="f_img">${ico('plus')}<span>Fotoğraf ekle</span><small>ya da buraya sürükleyin</small></label>
        </div>
        <input id="f_img" type="file" accept="image/png,image/jpeg,image/webp" multiple class="vh">
        <div class="pgopt"><label for="cutsel">İşleme</label><select id="cutsel">${cutModes().filter((x) => x[2]).map(([k, l]) => `<option value="${k}" ${k === cutMode() ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <label class="check"><input type="checkbox" id="cutopen" ${openAfter() ? 'checked' : ''}> Yükleyince düzenleyicide aç</label><small class="muted" id="cutst" aria-live="polite"></small></div>
        <p class="note">Kapak fotoğrafı askıda, kartta ve salon kutusunda görünür; diğerleri ürün sayfası galerisinde. Fotoğrafa dokunun: düzenleyici açılır.</p>
      </section>

      <section ${pane('beden')}>
        <div id="sizes" class="psz">${p.sizes.map((x, i) => `<div class="szrow"><input aria-label="Beden" data-sz="${i}" value="${esc(x.size)}" placeholder="M"><div class="stp"><button type="button" data-sd="${i}" data-dv="-1" aria-label="Azalt">−</button><input aria-label="Stok" type="number" inputmode="numeric" min="0" data-st="${i}" value="${x.stock}"><button type="button" data-sd="${i}" data-dv="1" aria-label="Artır">+</button></div><button class="ibtn" type="button" data-rmsz="${i}" aria-label="Bedeni sil">${ico('del')}</button></div>`).join('')}</div>
        <div class="row"><button class="btn ghost" type="button" id="addsz">Beden ekle</button><button class="btn ghost" type="button" id="stdsz">XS – 2XL</button><button class="btn ghost" type="button" id="onesz">Tek beden</button></div>
        <p class="note">Stok 0'dan yukarı çıkınca "Gelince haber ver" diyenlere otomatik e-posta gider.</p>
      </section>

      <section ${pane('ceviri')}>
        <div class="trtop">${D.translate?.live ? `<button type="button" class="btn ghost" id="txGo">Türkçeden çevir</button><label class="check"><input type="checkbox" id="txAuto" ${store.get('vp-txauto', true) ? 'checked' : ''}> Kaydederken otomatik güncelle</label>` : '<p class="note" style="margin:0">Otomatik çeviri bağlı değil: <code>.env</code> dosyasına <code>DEEPL_API_KEY</code> ekleyin. Bağlanınca yalnız Türkçe yazmanız yeterli.</p>'}<small class="muted" id="txSt" aria-live="polite"></small></div>
        ${['en', 'hr', 'ro'].map((l) => { const x = p.i18n[l] || {}; return `<details class="trl" data-l="${l}" ${txDone(p, l) ? '' : 'open'}><summary>${LNG[l]} ${txDone(p, l) ? `<span class="muted">· ${esc(x.name)}</span>` : '<span class="warn">(eksik)</span>'}</summary><div class="trg"><div class="field"><label for="n_${l}">Ürün adı</label><input id="n_${l}" data-tx="${l}:name" value="${esc(x.name)}"></div><div class="field"><label for="m_${l}">Malzeme</label><input id="m_${l}" data-tx="${l}:mat" value="${esc(x.mat)}"></div><div class="field"><label for="c_${l}">Renk adı</label><input id="c_${l}" data-tx="${l}:color" value="${esc(x.color || '')}"></div><div class="field full"><label for="d_${l}">Açıklama</label><textarea id="d_${l}" data-tx="${l}:desc" rows="3" class="grow">${esc(x.desc)}</textarea></div></div></details>`; }).join('')}
      </section>
    </form>`;
  }
  function orderDetail(o) {
    const c = o.customer;
    return `<div class="form" id="od"><div class="full ahead" style="margin:0"><h2 style="font-size:26px">${esc(o.no)} ${pill(o.status)}</h2><button class="lnk" type="button" id="odClose">Kapat</button></div>
      <div><p class="lbl" style="margin:0">Müşteri</p><dl class="det"><dt>Ad</dt><dd>${esc(c.name)}</dd><dt>E-posta</dt><dd>${esc(c.email)}</dd><dt>Telefon</dt><dd>${esc(c.phone)}</dd><dt>Adres</dt><dd>${esc(c.address)}<br>${esc(c.zip)} ${esc(c.city)}<br>${esc(ctry(c.country))}</dd><dt>Dil / para</dt><dd>${esc(LNG[o.lang] || o.lang)} / ${esc(o.currency)}</dd><dt>Tarih</dt><dd>${dt(o.created_at)}</dd><dt>Ödeme</dt><dd>${o.paid_at ? `<span class="ok">Ödendi, ${dt(o.paid_at)}</span>` : '<span class="warn">Bekliyor</span>'}</dd></dl></div>
      <div><p class="lbl" style="margin:0">Ürünler</p><table class="tbl"><tbody>${o.items.map((i) => `<tr><td>${esc(i.name)} <small class="muted">(${i.size === 'ONE' ? 'tek beden' : esc(i.size)})</small> ×${i.qty}</td><td class="num">${eur(i.price_eur * i.qty)}</td></tr>`).join('')}<tr><td>Ara toplam</td><td class="num">${eur(o.subtotal_eur)}</td></tr>${o.discount_eur ? `<tr><td>İndirim${o.coupon ? ` <span class="pill">${esc(o.coupon)}</span>` : ''}</td><td class="num ok">−${eur(o.discount_eur)}</td></tr>` : ''}<tr><td>Kargo <small class="muted">(${o.duty === 'DAP' ? 'vergiler kapıda' : 'vergiler dahil'})</small></td><td class="num">${o.shipping_eur ? eur(o.shipping_eur) : 'Ücretsiz'}</td></tr><tr><td><b>Toplam</b></td><td class="num"><b>${eur(o.total_eur)}</b>${o.currency !== 'EUR' ? `<br><small class="muted">${cm(o.total_cur, o.currency)} (müşteri)</small>` : ''}</td></tr></tbody></table>${o.reward ? `<p class="note">Teşekkür kuponu gönderildi: <b class="code">${esc(o.reward)}</b></p>` : ''}</div>
      ${o.custom ? `<div class="full ogift ocustom"><b>✂ Ölçüye özel üretim</b>${o.custom.lead_days ? ` · yaklaşık ${o.custom.lead_days} gün` : ''}<p style="margin:6px 0 0">Müşteri cayma hakkı istisnasını ${esc(new Date(o.custom.ack_at).toLocaleString('tr-TR'))} tarihinde onayladı.</p>${o.custom.measure ? `<p style="margin:6px 0 0;white-space:pre-wrap"><b style="font-weight:500">Ölçüler / not:</b> ${esc(o.custom.measure)}</p>` : '<p class="muted" style="margin:6px 0 0">Ölçü yazılmadı — müşteriyle iletişime geçin.</p>'}</div>` : ''}
      ${o.gift?.wrap ? `<div class="full ogift"><b>🎁 Hediye paketi istendi</b>${o.gift.note ? `<p style="margin:6px 0 0">Kart notu: “${esc(o.gift.note)}”</p>` : ''}</div>` : ''}
      <div class="field"><label for="o_st">Durum</label><select id="o_st">${STATUS.map((s) => `<option ${s === o.status ? 'selected' : ''} ${o.status === 'İptal' && s !== 'İptal' ? 'disabled' : ''}>${s}</option>`).join('')}</select></div>
      <div class="field"><label for="o_tr">Kargo takip no</label><input id="o_tr" value="${esc(o.tracking)}" placeholder="DHL 1234567890"></div>
      <div class="field full"><label for="o_no">Notlar (müşterinin notu dahil, yalnızca panelde)</label><textarea id="o_no" rows="2">${esc(o.notes)}</textarea></div>
      <div class="full row"><button class="btn" type="button" id="oSave">Kaydet</button>${o.paid_at ? '' : '<label class="check"><input type="checkbox" id="o_paid"> Ödendi olarak işaretle (havale vb.)</label>'}<button class="btn ghost" type="button" id="oPrint" style="margin-left:auto">Sevk fişi yazdır</button><button class="btn ghost" type="button" data-cust="${esc(c.email)}">Bu müşteriye kupon</button></div></div>`;
  }

  /* ---------- bindings ---------- */
  // ikinci tıklamada onaylanan silme düğmeleri (tarayıcı onay penceresi açmadan)
  const confirmArm = (b, txt) => { if (b.dataset.armed) return true; b.dataset.armed = '1'; b.dataset.was = b.textContent; b.textContent = txt; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = b.dataset.was; } }, 3000); return false; };
  const couponFor = (email) => { tab = 'kampanya'; campEdit = null; cpnForm = { email, send: true, per_email: true, max_uses: 1, kind: 'percent', value: 10, note: 'Kişiye özel' }; history.replaceState(null, '', '#kampanya'); draw(); $('#kpf')?.scrollIntoView({ block: 'start' }); };
  const readZones = () => { if (!$('#kgf')) return; const sh = D.settings.shipping; sh.zones = Object.fromEntries(['TR', 'EU', 'EUROPE', 'WORLD'].map((k) => [k, { fee: Number($(`[data-zf=${k}]`).value) || 0, free: Number($(`[data-zr=${k}]`).value) || 0, days: $(`[data-zd=${k}]`).value.trim() }])); sh.days = $('#sh_days').value.trim(); sh.blocked = [...blocked]; };
  const blank = () => ({ tr_name: '', tr_desc: '', salon: 'new', type: 'coat', texture: 'fur', color: '#6b4a36', price_eur: '', sizes: [{ size: 'S', stock: 0 }, { size: 'M', stock: 0 }, { size: 'L', stock: 0 }], is_new: true, active: true, images: [], also: [], vgroup: '', i18n: { en: {}, hr: {}, ro: {} } });
  const clone = (x) => JSON.parse(JSON.stringify(x));
  /* ---------- ürün listesinde hızlı işlemler ---------- */
  async function quickSave(id, mutate, msg, revert, redraw = false) {
    const p = D.products.find((x) => x.id === id); if (!p) return;
    const x = clone(p); mutate(x);
    if (x.active && !(Number(x.price_eur) > 0)) { toast('Yayına almak için önce fiyat girin.'); revert?.(); return; }
    try { await api('/api/admin/products/' + id, { method: 'PUT', body: JSON.stringify(x) }); Object.assign(p, x); toast(`${p.tr_name}: ${msg}`); if (redraw) { const keep = scrollY; draw(); scrollTo(0, keep); } }
    catch (ex) { toast(ex.message === 'error' ? 'Kaydedilemedi.' : ex.message); revert?.(); }
  }
  const syncBulk = () => { const b = $('#bulkbar'); if (!b) return; b.hidden = !sel.size; $('b', b).textContent = `${sel.size} ürün seçili`; $('[data-bulk="del"]', b).textContent = bulkArm ? 'Silmeyi onayla' : 'Sil'; };
  let armT = 0;
  async function quick(b) {
    const keep = scrollY, redraw = () => { draw(); scrollTo(0, keep); };
    if (b.dataset.qe) return openEdit(b.dataset.qe);
    if (b.dataset.qf) { const p = D.products.find((x) => x.id === b.dataset.qf); return quickSave(p.id, (x) => { x.featured = !p.featured; }, p.featured ? 'ana vitrinden çıkarıldı' : 'ana vitrine eklendi', null, true); }
    if (b.dataset.qd) {
      const id = b.dataset.qd;
      if (delArm !== 'row:' + id) { delArm = 'row:' + id; redraw(); clearTimeout(armT); armT = setTimeout(() => { if (delArm === 'row:' + id) { delArm = null; if (tab === 'urunler' && !edit) redraw(); } }, 4000); return; }
      const n = D.products.find((x) => x.id === id)?.tr_name; delArm = null; sel.delete(id);
      try { await api('/api/admin/products/' + id, { method: 'DELETE' }); await load(); redraw(); toast(`${n} silindi.`); } catch (ex) { toast(ex.message); }
      return;
    }
    const k = b.dataset.bulk;
    if (k === 'none') { sel.clear(); bulkArm = false; return redraw(); }
    const ids = [...sel];
    if (k === 'del' && !bulkArm) { bulkArm = true; syncBulk(); return; }
    if (k === 'on' && ids.some((id) => !(Number(D.products.find((x) => x.id === id)?.price_eur) > 0))) { toast('Fiyatı olmayan ürünler yayına alınamaz; önce fiyat girin.'); }
    let n = 0;
    for (const id of ids) {
      const p = D.products.find((x) => x.id === id); if (!p) continue;
      try {
        if (k === 'del') await api('/api/admin/products/' + id, { method: 'DELETE' });
        else { if (k === 'on' && !(Number(p.price_eur) > 0)) continue; const x = clone(p); x.active = k === 'on'; await api('/api/admin/products/' + id, { method: 'PUT', body: JSON.stringify(x) }); }
        n++;
      } catch (ex) { toast(`${p.tr_name}: ${ex.message}`); }
    }
    sel.clear(); bulkArm = false; await load(); redraw();
    toast(`${n} ürün ${k === 'del' ? 'silindi' : k === 'on' ? 'yayına alındı' : 'gizlendi'}.`);
  }
  function readForm() {
    if (!$('#pf')) return;
    const v = (id) => $('#' + id).value;
    Object.assign(form, { tr_name: v('f_tr').trim(), tr_desc: v('f_trd').trim(), salon: v('f_salon'), type: v('f_type'), texture: v('f_tex'), color: v('f_color'), price_eur: v('f_price'), is_new: $('#f_new').checked, featured: $('#f_feat').checked, active: $('#f_active').checked, custom: $('#f_custom').checked, lead_days: Math.max(0, Math.min(180, parseInt($('#f_lead').value, 10) || 0)) });
    form.sizes = $$('[data-sz]').map((el) => ({ size: el.value.trim().toUpperCase(), stock: Number($(`[data-st="${el.dataset.sz}"]`).value) || 0 }));
    for (const l of ['en', 'hr', 'ro']) form.i18n[l] = { name: v('n_' + l).trim(), mat: v('m_' + l).trim(), desc: v('d_' + l).trim(), color: v('c_' + l).trim() };
    form.i18n.tr = { name: form.tr_name, mat: v('f_trm').trim(), desc: form.tr_desc, color: v('f_cname').trim() };
    form.also = $$('[data-also]').filter((c) => c.checked && c.dataset.also !== form.salon).map((c) => c.dataset.also);
  }
  /* aynı modelin renkleri: ürünler ortak bir "renk grubu" (vgroup) kimliğiyle bağlanır; bağlama anında kaydedilir */
  async function linkVariant(otherId) {
    readForm();
    const other = D.products.find((x) => x.id === otherId); if (!other) return;
    const g = form.vgroup || other.vgroup || 'g' + Math.random().toString(36).slice(2, 10);
    const members = new Set([otherId]);
    if (other.vgroup && other.vgroup !== g) D.products.filter((x) => x.vgroup === other.vgroup).forEach((x) => members.add(x.id));
    if (form.vgroup && form.vgroup !== g) D.products.filter((x) => x.vgroup === form.vgroup).forEach((x) => members.add(x.id));
    if (edit !== 'new') members.add(edit);
    members.delete(undefined);
    for (const id of members) { const p = D.products.find((x) => x.id === id); if (!p || p.vgroup === g) continue; const x = clone(p); x.vgroup = g; try { await api('/api/admin/products/' + id, { method: 'PUT', body: JSON.stringify(x) }); p.vgroup = g; } catch (ex) { toast(`${p.tr_name}: ${ex.message}`); } }
    form.vgroup = g; draw(); toast(`${other.tr_name} renk seçeneği olarak bağlandı.`);
  }
  // bu ürünün yeni bir renk kopyası: fotoğraf/stok/renk adı boş, gizli taslak; aynı renk grubuna bağlı
  async function newColor() {
    readForm();
    if (edit === 'new') { toast('Önce bu ürünü kaydedin, sonra yeni renk ekleyin.'); draw(); return; }
    const g = form.vgroup || 'g' + Math.random().toString(36).slice(2, 10);
    if (!form.vgroup) { const me = D.products.find((x) => x.id === edit); const x = clone(me); x.vgroup = g; await api('/api/admin/products/' + edit, { method: 'PUT', body: JSON.stringify(x) }); me.vgroup = g; form.vgroup = g; }
    const c = clone(form);
    Object.assign(c, { images: [], active: false, featured: false, vgroup: g, sizes: form.sizes.map((x) => ({ size: x.size, stock: 0 })) });
    c.i18n = clone(form.i18n); for (const l of Object.keys(c.i18n)) if (c.i18n[l]) c.i18n[l].color = '';
    delete c.id; delete c.slug;
    try {
      const r = await api('/api/admin/products', { method: 'POST', body: JSON.stringify(c) });
      await load(); openEdit(r.id); ptab = 'genel'; draw(); $('#f_cname')?.focus();
      toast('Yeni renk taslağı açıldı: renk adını, renk örneğini, fotoğrafı ve stoğu girip yayına alın.');
    } catch (ex) { toast(ex.message === 'error' ? 'Oluşturulamadı.' : ex.message); draw(); }
  }
  // bağlanacak ürün arama (yüzlerce üründe de hızlı)
  function vSearch() {
    const q = ($('#vq')?.value || '').trim().toLocaleLowerCase('tr'), box = $('#vres'); if (!box) return;
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    const hay = (x) => `${x.tr_name} ${x.i18n?.tr?.color || ''} ${x.i18n?.tr?.mat || ''} ${SALON_TR[x.salon] || ''}`.toLocaleLowerCase('tr');
    const res = D.products.filter((x) => x.id !== edit && !(form.vgroup && x.vgroup === form.vgroup) && hay(x).includes(q)).slice(0, 8);
    box.innerHTML = res.length ? res.map((x) => `<div class="vr" role="option"><span class="mini">${art(x)}</span><span class="vrt"><b>${esc(x.tr_name)}</b><small class="muted"><i class="dot" style="background:${esc(x.color)}"></i>${esc(x.i18n?.tr?.color || 'renk adı yok')} · ${SALON_TR[x.salon]}${x.vgroup ? ' · başka bir renk grubunda' : ''}</small></span><button type="button" class="btn ghost" data-vlinkid="${esc(x.id)}">Bağla</button></div>`).join('') : '<p class="muted" style="margin:8px 12px">Eşleşen ürün yok.</p>';
    box.hidden = false;
  }
  async function unlinkVariant(id) {
    readForm();
    const p = D.products.find((x) => x.id === id); if (!p) return;
    const x = clone(p); x.vgroup = '';
    try { await api('/api/admin/products/' + id, { method: 'PUT', body: JSON.stringify(x) }); p.vgroup = ''; } catch (ex) { toast(ex.message); return; }
    // grupta tek ürün kaldıysa o ürünün de bağı çözülür
    const rest = D.products.filter((y) => form.vgroup && y.vgroup === form.vgroup);
    if (rest.length <= 1) { for (const r of rest) { const y = clone(r); y.vgroup = ''; await api('/api/admin/products/' + r.id, { method: 'PUT', body: JSON.stringify(y) }).catch(() => {}); r.vgroup = ''; } form.vgroup = ''; }
    draw(); toast(`${p.tr_name} bağlantısı kaldırıldı.`);
  }
  function openEdit(id) { tab = 'urunler'; edit = id; delArm = null; ptab = 'genel'; form = id === 'new' ? blank() : clone(D.products.find((p) => p.id === id)); history.replaceState(null, '', '#urunler'); draw(); $('#pf')?.scrollIntoView({ block: 'start' }); $('#f_tr')?.focus({ preventScroll: true }); }
  // Görsel tarayıcıda küçültülür ve WEBP'ye çevrilir (şeffaf arka plan korunur). small: kartlar ve askı için ~640 px sürüm.
  function resize(file, max = 1600, small = 0) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => { const im = new Image(); im.onload = () => {
        const make = (m) => { const k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', m > 1000 ? 0.86 : 0.82); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png'); return d; };
        const big = make(max); res(small ? { dataUrl: big, small: make(small) } : big);
      }; im.onerror = rej; im.src = fr.result; };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }
  /* Vitrin görselleri: salon kutuları, malzeme kartları ve atölye arka planı. Kendi fotoğrafınızı yükleyin ya da
     unsplash.com'dan ücretsiz bir fotoğrafın adresini yapıştırın (Unsplash Lisansı: ticari kullanım serbest, kaynak göstermek gerekmez). */
  const DECOR_SLOTS = [['hero', 'vit', 'Seçkimiz (ana açılış) arka planı'], ['hero', 'a', 'Açılış fotoğrafı 1'], ['hero', 'b', 'Açılış fotoğrafı 2'], ['hero', 'c', 'Açılış fotoğrafı 3'], ['ed', 'step1', 'Manto nasıl doğar · 1 Post seçimi'], ['ed', 'step2', 'Manto nasıl doğar · 2 Kesim'], ['ed', 'step3', 'Manto nasıl doğar · 3 Dikiş'], ['ed', 'step4', 'Manto nasıl doğar · 4 Manto'], ['ed', 'duo1', 'İkili kadraj (sol)'], ['ed', 'duo2', 'İkili kadraj (sağ)'], ['ed', 'svc1', 'Hizmet: Ölçüye özel dikim'], ['ed', 'svc2', 'Hizmet: Bakım ve saklama'], ['ed', 'svc3', 'Hizmet: Tadilat'], ['ed', 'craft1', 'Atölyeden (yedek)'], ['ed', 'craft2', 'Atölyeden (yedek 2)'], ['ed', 'quote', 'Alıntı arka planı'], ['ed', 'story', 'Hizmetler şeridi'], ['ed', 'appt', 'Özel randevu kartı'], ['page', 'shop', 'Mağaza sayfası başlığı'], ['page', 'visit', 'Butik sayfası başlığı'], ['page', 'account', 'Üyelik sayfası fotoğrafı'], ['page', 'faq', 'SSS sayfası başlığı'], ['page', 'favorites', 'Favoriler sayfası başlığı'], ['page', 'imprint', 'Künye başlığı'], ['page', 'privacy', 'Gizlilik başlığı'], ['page', 'cookies', 'Çerezler başlığı'], ['page', 'accessibility', 'Erişilebilirlik başlığı'], ['page', 'terms', 'Satış koşulları başlığı'], ['page', 'withdrawal', 'Cayma hakkı başlığı'], ['page', 'shipping', 'Kargo başlığı'], ['salon', 'mink', 'Kürk Salonu kutusu'], ['salon', 'leather', 'Deri Galerisi kutusu'], ['salon', 'accessories', 'Aksesuarlar kutusu'], ['salon', 'new', 'Yeni Sezon kutusu'], ['mat', 'mink', 'Malzeme: Vizon'], ['mat', 'fox', 'Malzeme: Tilki'], ['mat', 'leather', 'Malzeme: Kuzu deri'], ['atelier', 'bg', 'Salon askı arka planı'], ['occ', 'xmas', 'Özel gün: Yılbaşı açılışı'], ['occ', 'valentine', 'Özel gün: Sevgililer Günü açılışı'], ['occ', 'mother', 'Özel gün: Anneler Günü açılışı'], ['occ', 'bf', 'Özel gün: Black Friday açılışı']];
  const decorHtml = () => { const d = D.settings?.decor || {}; return `<section class="sec" style="margin-top:28px"><h2>Vitrin görselleri</h2><p class="note" style="margin:-4px 0 14px">Sitedeki büyük fotoğraflar: açılış (en çok 3, sırayla geçer), salon kutuları ve salon sayfası başlıkları, malzeme kartları, atölye ve sayfa başlıkları. Boş bırakılan yerde ürün fotoğrafı kullanılır ya da bölüm fotoğrafsız görünür. En iyi sonuç için yatay, en az 1800 piksel genişliğinde fotoğraf seçin. Kendi fotoğrafınızı yükleyin ya da unsplash.com'dan ücretsiz bir fotoğrafa sağ tıklayıp "Resim adresini kopyala" ile aldığınız adresi yapıştırın.</p>
    <div class="dgrid">${DECOR_SLOTS.map(([g, k, n]) => { const f = d[g]?.[k]; return `<div class="dslot"><span class="dimg">${f ? `<img src="/uploads/${esc(f.replace(/\\.(webp|jpg|png)$/, '-s.$1'))}" alt="" onerror="this.src='/uploads/${esc(f)}'">` : '<span class="muted">Ürün fotoğrafı</span>'}</span><b>${esc(n)}</b>
      <div class="drow"><label class="btn ghost sm">Yükle<input type="file" accept="image/*" hidden data-dfile="${g}.${k}"></label><button type="button" class="btn ghost sm" data-durl="${g}.${k}">Unsplash adresi</button>${f ? `<button type="button" class="lnk" data-dclear="${g}.${k}">Kaldır</button>` : ''}</div></div>`; }).join('')}</div></section>`; };
  const decorSet = async (gk, file) => { const [g, k] = gk.split('.'); const r = await api('/api/admin/decor', { method: 'PUT', body: JSON.stringify({ [g]: { [k]: file } }) }); D.settings = { ...(D.settings || {}), decor: r.decor }; toast(file ? 'Görsel kaydedildi.' : 'Görsel kaldırıldı.'); draw(); };
  const bindDecor = () => {
    const m = $('#amain'); if (!m || m.dataset.decor) return; m.dataset.decor = '1';
    m.addEventListener('change', async (e) => { const i = e.target.closest('[data-dfile]'); if (!i || !i.files[0]) return; toast('Yükleniyor…'); try { const r = await uploadPhoto(i.files[0]); await decorSet(i.dataset.dfile, r.file); } catch (ex) { toast(ex.message || 'Yüklenemedi'); } });
    m.addEventListener('click', async (e) => {
      const u = e.target.closest('[data-durl]'), c = e.target.closest('[data-dclear]');
      if (c) { await decorSet(c.dataset.dclear, null); return; }
      if (!u) return; const url = (window.prompt('images.unsplash.com/photo-… ile başlayan resim adresini yapıştırın:') || '').trim(); if (!url) return;
      toast('İndiriliyor…'); try { const r = await api('/api/admin/import-image', { method: 'POST', body: JSON.stringify({ url }) }); await decorSet(u.dataset.durl, r.file); } catch (ex) { toast(ex.message || 'İndirilemedi'); }
    });
  };
  const uploadPhoto = async (f) => { const x = await resize(f, 1600, 640); return api('/api/admin/upload', { method: 'POST', body: JSON.stringify(x.small && x.small.slice(5, 15) === x.dataUrl.slice(5, 15) ? x : { dataUrl: x.dataUrl }) }); };
  /* ---------- Ürün fotoğrafı: otomatik dekupe + WEBP + standart tuval; profesyonel düzenleyici (editor.js) ----------
     Varsayılan "Akıllı otomatik": şeffaf PNG ise olduğu gibi alınır; değilse dekupe servisi (Photoroom / remove.bg) bağlıysa arka plan
     (ve seçiliyse manken) silinir; servis yoksa düz fon tarayıcıda temizlenir; o da olmazsa fotoğraf çerçeveli yüklenir ve uyarılır.
     Her dekupe 1600×2000 şeffaf WEBP'ye (ürün ortada, üstte askı payı) + 512×640 küçük sürüme dönüşür. Özgün fotoğraf, maske ve ayarlar
     da saklanır: "Düzenle" ile fırça, kement, yerleşim, ışık/renk ve kenar ayarları her zaman yeniden yapılabilir. */
  const cutModes = () => { const c = D.cutout || {}; return [
    ['auto', `Akıllı otomatik${c.live ? ` (${c.provider})` : ' (servis bağlı değil: düz fon tarayıcıda temizlenir)'}`, true],
    ['autom', 'Otomatik + mankeni de kaldır (baş, eller, ayak)', c.live && c.mannequin],
    ['flat', 'Düz fonda çekim (beyaz/gri fon)', true],
    ['none', 'Olduğu gibi (çerçeveli fotoğraf)', true],
  ]; };
  const cutMode = () => { const m = store.get('vp-cutmode', 'auto'), ok = cutModes().filter((x) => x[2]).map((x) => x[0]); return ok.includes(m) ? m : 'auto'; };
  const openAfter = () => store.get('vp-cutedit', false);
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Görsel açılamadı.')); im.src = src; });
  const readUrl = (file) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); });
  const serviceCut = async (canvas, mannequin) => { const r = await api('/api/admin/cutout', { method: 'POST', body: JSON.stringify({ dataUrl: canvas.toDataURL('image/jpeg', 0.94), mannequin }) }); if (r.note) toast(r.note); return loadImg(r.dataUrl); };
  /* ---------- Görselleri hızlandır: iPhone (Safari) WEBP üretemediği için oradan yüklenen görseller ağır PNG kalır.
     WEBP üretebilen bir tarayıcıda (bilgisayarda Chrome, Edge, Firefox; Android) tek tıkla aynı boyutta WEBP'ye çevrilir;
     düzenleyici kaynakları (özgün fotoğraf, maske, ayarlar) yeni dosyaya taşınır, eski PNG'ler silinir. ---------- */
  const canWebpEnc = () => { try { return document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp'); } catch { return false; } };
  const pngCount = () => D.products.reduce((n, p) => n + p.images.filter((f) => f.endsWith('.png')).length, 0);
  const blobData = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  const reenc = (url, q) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); res(c.toDataURL('image/webp', q)); }; im.onerror = rej; im.src = url; });
  async function optimizeImages(btn) {
    const total = pngCount(); let done = 0; btn.disabled = true;
    try {
      for (const p of D.products.filter((y) => y.images.some((f) => f.endsWith('.png')))) {
        const x = clone(p);
        for (let i = 0; i < x.images.length; i++) {
          const f = x.images[i]; if (!f.endsWith('.png')) continue;
          btn.textContent = `Küçültülüyor ${done + 1} / ${total}…`;
          const base = f.slice(0, -4), big = await reenc(`/uploads/${f}`, 0.93);
          if (!big.startsWith('data:image/webp')) throw new Error('Bu tarayıcı WEBP üretemiyor.');
          const small = await reenc(`/uploads/${base}-s.png`, 0.88).catch(() => undefined);
          const src = {};
          for (const [tag, k] of [['o', 'orig'], ['m', 'master']]) for (const ext of ['webp', 'jpg', 'png']) { if (src[k]) break; const r = await fetch(`/api/admin/src/${base}-${tag}.${ext}`).catch(() => null); if (r?.ok) src[k] = await blobData(await r.blob()); }
          const e = await fetch(`/api/admin/src/${base}-e.json`).catch(() => null); if (e?.ok) src.edit = await e.json().catch(() => undefined);
          const r = await api('/api/admin/upload', { method: 'POST', body: JSON.stringify({ dataUrl: big, small, cut: /-cut$/.test(base), src }) });
          x.images[i] = r.file; done++;
        }
        await api('/api/admin/products/' + p.id, { method: 'PUT', body: JSON.stringify(x) });
      }
      toast(`${done} görsel WEBP'ye çevrildi. Sayfalar daha hızlı açılacak.`);
    } catch (ex) { toast(`Durdu (${done} / ${total} tamam): ${ex.message}`); }
    await load(); draw();
  }
  const uploadResult = (x) => api('/api/admin/upload', { method: 'POST', body: JSON.stringify({ dataUrl: x.dataUrl, small: x.small, cut: true, src: x.src }) });
  async function processPhoto(f, mode = cutMode()) {
    if (mode === 'none') return uploadPhoto(f);
    const E = window.VPEditor, work = E.toWork(await loadImg(await readUrl(f)));
    let cut = null, flat = false, note = '';
    if (E.hasAlpha(work)) cut = work; // hazır dekupe
    else if (mode !== 'flat' && D.cutout?.live) cut = await serviceCut(work, mode === 'autom');
    else flat = true;
    const st = E.build(work, cut === work ? work : cut);
    if (flat) {
      try { E.flatMask(st); E.reedge(st); }
      catch (e) { if (mode === 'flat') throw e; note = 'Arka plan temizlenemedi (mekân fotoğrafı, dekupe servisi bağlı değil): fotoğraf çerçeveli eklendi. "Düzenle" ile fırça/kement kullanabilir ya da Ayarlar\'dan servisi bağlayabilirsiniz.'; return { ...(await uploadPhoto(f)), note }; }
    }
    if (flat) { // sığdırma maskenin kutusuna göre
      let x0 = st.W, x1 = -1, y0 = st.H, y1 = -1; for (let y = 0; y < st.H; y++) for (let x = 0; x < st.W; x++) if (st.mask[y * st.W + x] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) st.params.fit = { x0, y0, bw: x1 - x0 + 1, bh: y1 - y0 + 1 };
    }
    const x = E.output(st), up = await uploadResult(x);
    if (!x.webp) note += (note ? ' ' : '') + 'Bu tarayıcı WEBP üretemiyor; PNG kaydedildi (Chrome/Edge/Firefox önerilir).';
    if (Math.max(work.width, work.height) < 1400) note += (note ? ' ' : '') + 'Fotoğraf çözünürlüğü düşük; en az 2000 px önerilir.';
    return { ...up, note };
  }
  // düzenleyiciyi aç: kaynaklar (özgün, maske, ayarlar) varsa onlardan, yoksa yayındaki görselden
  async function editPhoto(i) {
    const f = form.images[i]; if (!f || !window.VPEditor) return;
    const base = f.replace(/\.(webp|png|jpg)$/, ''), get = async (names) => { for (const n of names) { try { return await loadImg(`/api/admin/src/${n}`); } catch {} } return null; };
    toast('Düzenleyici açılıyor…');
    const [orig, master] = await Promise.all([get([`${base}-o.webp`, `${base}-o.jpg`]), get([`${base}-m.webp`, `${base}-m.png`])]);
    const edit = orig && master ? await fetch(`/api/admin/src/${base}-e.json`, { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;
    const pub = await loadImg('/uploads/' + f);
    const cutNow = /-cut\.(webp|png)$/.test(f);
    const r = await window.VPEditor.open({
      title: `${esc(form.tr_name || 'Ürün')} · ${i + 1}. fotoğraf`,
      origSrc: orig || pub, cutSrc: orig && master ? master : cutNow ? pub : null, edit: orig && master ? edit : null,
      tool: cutNow || master ? 'erase' : 'lasso',
      onAuto: D.cutout?.live ? (c) => serviceCut(c, !!D.cutout.mannequin) : null,
      onSave: async (x) => { const up = await uploadResult(x); form.images[i] = up.file; },
    });
    if (r) { draw(); toast('Görsel güncellendi. Ürünü kaydetmeyi unutmayın.'); }
  }
  const cutPicker = (id) => `<div class="cutpick" role="radiogroup" aria-label="Fotoğraf işleme"><b>Fotoğraf işleme</b>${cutModes().map(([k, l, ok]) => `<label class="check${ok ? '' : ' off'}"><input type="radio" name="${id}" value="${k}" ${k === cutMode() ? 'checked' : ''} ${ok ? '' : 'disabled'}> ${l}${ok ? '' : ' <small>(PHOTOROOM_API_KEY ve PHOTOROOM_MANNEQUIN=1 gerekli)</small>'}</label>`).join('')}<label class="check"><input type="checkbox" data-openafter ${openAfter() ? 'checked' : ''}> Yükledikten sonra düzenleyicide aç</label></div>`;
  const bindPicker = (id) => { $$(`[name="${id}"]`).forEach((r) => { r.onchange = () => store.set('vp-cutmode', r.value); }); $$('[data-openafter]').forEach((c) => { c.onchange = () => store.set('vp-cutedit', c.checked); }); };
  /* ---------- Otomatik çeviri: Türkçe yazılır, EN/HR/RO sunucudaki servisle (DeepL) çevrilir ---------- */
  const txApi = (fields, kind = 'product') => api('/api/admin/translate', { method: 'POST', body: JSON.stringify({ fields, kind }) });
  const trSrc = (x) => ({ name: x.tr_name || '', mat: x.i18n?.tr?.mat || '', desc: x.tr_desc || '', color: x.i18n?.tr?.color || '' });
  let txManual = new Set(); // bu oturumda elle düzeltilen çeviri alanları ("en:desc"): otomatik güncelleme bunlara dokunmaz
  function fillTx(res, overwrite) {
    for (const l of ['en', 'hr', 'ro']) for (const k of ['name', 'mat', 'desc', 'color']) {
      const id = `${l}:${k}`; if (!overwrite && txManual.has(id)) continue; const v = res?.[l]?.[k]; if (v === undefined) continue;
      form.i18n[l] = { ...(form.i18n[l] || {}), [k]: v }; const el = $(`[data-tx="${id}"]`); if (el) el.value = v;
    }
    $$('.trl').forEach((d) => { const x = form.i18n[d.dataset.l] || {}; const s = $('summary', d); if (s) s.innerHTML = `${LNG[d.dataset.l]} <span class="muted">· ${esc(x.name || '')}</span>`; });
  }
  // kaydetmeden önce: eksik çeviri ya da Türkçe metin değiştiyse çevir
  async function autoTx() {
    if (!D.translate?.live || !$('#txAuto')?.checked) return;
    const src = trSrc(form), was = edit !== 'new' ? trSrc(D.products.find((x) => x.id === edit) || {}) : null;
    const changed = !was || ['name', 'mat', 'desc', 'color'].some((k) => src[k] !== was[k]);
    const missing = ['en', 'hr', 'ro'].some((l) => ['name', 'mat', 'desc', 'color'].some((k) => src[k] && !form.i18n[l]?.[k]));
    if (!changed && !missing) return;
    $('#txSt').textContent = 'Çevriliyor…';
    try { fillTx(await txApi(src), false); $('#txSt').textContent = 'Çeviriler güncellendi.'; } catch (ex) { $('#txSt').textContent = `Çeviri yapılamadı: ${ex.message}`; }
  }
  // duyuru bandı ve hero gibi dört dilli alanlar: TR kutusundan diğerlerine
  async function txInputs(btn, groups, kind) {
    const fields = Object.fromEntries(groups.map(([k, idOf]) => [k, ($('#' + idOf('tr'))?.value || '').trim()]).filter(([, v]) => v));
    if (!Object.keys(fields).length) { toast('Önce Türkçe metni yazın.'); return; }
    btn.disabled = true; const t0 = btn.textContent; btn.textContent = 'Çevriliyor…';
    try { const r = await txApi(fields, kind); for (const l of ['en', 'hr', 'ro']) for (const [k, idOf] of groups) if (r[l]?.[k] !== undefined && fields[k]) $('#' + idOf(l)).value = r[l][k]; toast('Çevrildi. Kaydetmeyi unutmayın.'); }
    catch (ex) { toast(ex.message === 'error' ? 'Çeviri yapılamadı.' : ex.message); } finally { btn.disabled = false; btn.textContent = t0; }
  }
  const txBtn = (id) => (D.translate?.live ? `<button type="button" class="btn ghost txb" id="${id}">Türkçeden çevir (EN · HR · RO)</button>` : '');
  const BIND = {
    ozet() { $('#amain').onclick = async (e) => { if (e.target.closest('[data-goset]')) return switchTab('ayarlar'); const ur = e.target.closest('[data-ureset]'); if (ur) { try { const r = await api('/api/admin/user-reset', { method: 'POST', body: JSON.stringify({ email: ur.dataset.ureset }) }); try { await navigator.clipboard.writeText(r.link); } catch {} window.prompt('1 saat geçerli şifre yenileme bağlantısı (kopyalandı). Üyeye WhatsApp\'tan gönderin:', r.link); } catch (ex) { toast(ex.message || 'Hata'); } return; } const st = e.target.closest('[data-sterm]'); if (st) { await api('/api/admin/search-term', { method: 'PUT', body: JSON.stringify({ term: st.dataset.sterm, lang: st.dataset.slang, hidden: st.dataset.shide === '1', remove: !!st.dataset.sdel }) }); await load(); draw(); return; } const r = e.target.closest('[data-edit],[data-order]'); if (!r) return; if (r.dataset.edit) openEdit(r.dataset.edit); else { tab = 'siparisler'; openOrder = r.dataset.order; draw(); } }; },
    urunler() {
      $$('[data-pf]').forEach((b) => { b.onclick = () => { pf = b.dataset.pf; if ($('#pf')) readForm(); draw(); }; });
      $('#ps').onchange = (e) => { ps = e.target.value; if ($('#pf')) readForm(); draw(); };
      $('#po').onchange = (e) => { po = e.target.value; if ($('#pf')) readForm(); draw(); };
      $('#pq').oninput = (e) => { q = e.target.value; const pos = e.target.selectionStart; if ($('#pf')) readForm(); draw(); const el = $('#pq'); el.focus(); el.setSelectionRange(pos, pos); };
      $('#new').onclick = () => openEdit('new');
      if ($('#optImg')) $('#optImg').onclick = (e) => optimizeImages(e.currentTarget);
      if ($('#txAll')) $('#txAll').onclick = async (e) => {
        const b = e.currentTarget, list = D.products.filter((p) => !['en', 'hr', 'ro'].every((l) => txDone(p, l))); b.disabled = true; let ok = 0;
        for (const p of list) {
          b.textContent = `Çevriliyor ${ok + 1} / ${list.length}…`;
          try { const r = await txApi(trSrc(p)), x = clone(p); for (const l of ['en', 'hr', 'ro']) x.i18n[l] = { name: x.i18n[l]?.name || r[l].name, mat: x.i18n[l]?.mat || r[l].mat, desc: x.i18n[l]?.desc || r[l].desc, color: x.i18n[l]?.color || r[l].color || '' }; await api('/api/admin/products/' + p.id, { method: 'PUT', body: JSON.stringify(x) }); ok++; }
          catch (ex) { toast(`${p.tr_name}: ${ex.message}`); break; }
        }
        await load(); draw(); toast(`${ok} ürünün çevirisi tamamlandı.`);
      };
      $('#bulk').onchange = async (e) => {
        const files = [...e.target.files]; if (!files.length) return; let ok = 0;
        toast(`${files.length} fotoğraf işleniyor…`);
        for (const f of files) {
          try {
            const up = await processPhoto(f); if (up.note) toast(`${f.name}: ${up.note}`);
            const name = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 80) || 'Yeni ürün';
            await api('/api/admin/products', { method: 'POST', body: JSON.stringify({ tr_name: name, tr_desc: '', salon: 'new', type: 'coat', texture: 'fur', color: '#6b4a36', price_eur: 0, active: false, is_new: true, sizes: [{ size: 'S', stock: 0 }, { size: 'M', stock: 0 }, { size: 'L', stock: 0 }], images: [up.file], i18n: {} }) });
            ok++;
          } catch (ex) { toast(`${f.name}: ${ex.message === 'error' ? 'yüklenemedi' : ex.message}`); }
        }
        await load(); draw(); toast(`${ok} taslak ürün oluşturuldu. Gizli; düzenleyip yayına alın.`);
      };
      $('#amain').onclick = async (e) => {
        const qb = e.target.closest('[data-qe],[data-qd],[data-qf],[data-bulk]');
        if (qb) return quick(qb);
        const row = e.target.closest('tr[data-edit]'); if (row && !e.target.closest('input,label,button,a,select')) { if ($('#pf')) readForm(); return openEdit(row.dataset.edit); }
        const b = e.target.closest('button'); if (!b || !$('#pf')) return;
        if (b.id === 'cancel') { edit = null; form = null; delArm = null; draw(); return; }
        if (b.id === 'addsz') { readForm(); form.sizes.push({ size: '', stock: 0 }); draw(); $$('[data-sz]').pop()?.focus(); return; }
        if (b.id === 'onesz') { readForm(); form.sizes = [{ size: 'ONE', stock: form.sizes.reduce((a, s) => a + s.stock, 0) }]; draw(); return; }
        if (b.id === 'stdsz') { readForm(); const have = Object.fromEntries(form.sizes.map((x) => [x.size, x.stock])); form.sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL'].map((z) => ({ size: z, stock: have[z] || 0 })); draw(); return; }
        if (b.dataset.rmsz) { readForm(); form.sizes.splice(+b.dataset.rmsz, 1); draw(); return; }
        if (b.dataset.pm) { readForm(); const i = +b.dataset.pi, j = i + +b.dataset.pm; [form.images[i], form.images[j]] = [form.images[j], form.images[i]]; draw(); return; }
        if (b.dataset.pe) { readForm(); editPhoto(+b.dataset.pe); return; }
        if (b.dataset.pd) { readForm(); form.images.splice(+b.dataset.pd, 1); draw(); toast('Fotoğraf kaydettiğinizde silinecek.'); return; }
        if (b.dataset.vlinkid) { b.disabled = true; await linkVariant(b.dataset.vlinkid); return; }
        if (b.id === 'vnew') { b.disabled = true; await newColor(); return; }
        if (b.dataset.vun) { await unlinkVariant(b.dataset.vun); return; }
        if (b.dataset.pcov) { readForm(); const [x] = form.images.splice(+b.dataset.pcov, 1); form.images.unshift(x); draw(); return; }
        if (b.dataset.ptab) { readForm(); ptab = b.dataset.ptab; draw(); $(`#pt_${ptab}`)?.focus(); return; }
        if (b.dataset.sd) { const el = $(`[data-st="${b.dataset.sd}"]`); el.value = Math.max(0, (Number(el.value) || 0) + Number(b.dataset.dv)); return; }
        if (b.id === 'del') {
          if (delArm !== edit) { readForm(); delArm = edit; draw(); return; }
          await api('/api/admin/products/' + edit, { method: 'DELETE' }); const n = form.tr_name; edit = null; form = null; delArm = null; await load(); draw(); toast(n + ' silindi.');
        }
      };
      bindPicker('cutb');
      // hızlı düzenleme: fiyat ve stok alan bırakılınca/Enter'da, anahtarlar anında kaydedilir
      $('#amain').onchange = (e) => {
        const t = e.target;
        if (t.id === 'selAll') { $$('[data-sel]').forEach((c) => { c.checked = t.checked; t.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); }); bulkArm = false; syncBulk(); return; }
        if (t.dataset.sel) { t.checked ? sel.add(t.dataset.sel) : sel.delete(t.dataset.sel); bulkArm = false; syncBulk(); return; }
        if (t.dataset.qa) return quickSave(t.dataset.qa, (x) => { x.active = t.checked; }, t.checked ? 'yayına alındı' : 'gizlendi', () => { t.checked = !t.checked; }, true);
        if (t.dataset.qp) { const v = Math.max(0, Math.round(Number(t.value) || 0)); return quickSave(t.dataset.qp, (x) => { x.price_eur = v; }, `fiyat €${v.toLocaleString('tr-TR')}`); }
        if (t.dataset.qs) { const v = Math.max(0, Math.floor(Number(t.value) || 0)); t.value = v; t.closest('label').classList.toggle('zero', !v); return quickSave(t.dataset.qs, (x) => { x.sizes[+t.dataset.qz].stock = v; }, 'stok güncellendi'); }
      };
      $('#amain').onkeydown = (e) => { if (e.key === 'Enter' && e.target.matches('[data-qp],[data-qs]')) { e.preventDefault(); e.target.blur(); } };
      const pf = $('#pf'); if (!pf) return;
      if ($('#vq')) { $('#vq').oninput = vSearch; $('#vq').onkeydown = (e) => { if (e.key === 'Escape') { e.target.value = ''; vSearch(); } }; }
      $('#f_salon').onchange = (e) => $$('[data-also]').forEach((c) => { const me = c.dataset.also === e.target.value; c.disabled = me; if (me) c.checked = false; c.closest('label').classList.toggle('dis', me); });
      $('#cutsel').onchange = (e) => store.set('vp-cutmode', e.target.value);
      $('#cutopen').onchange = (e) => store.set('vp-cutedit', e.target.checked);
      // açıklama kutuları yazdıkça uzar
      const grow = (t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
      $$('textarea.grow').forEach((t) => { grow(t); t.addEventListener('input', () => grow(t)); });
      $$('.trl').forEach((d) => d.addEventListener('toggle', () => $$('textarea.grow', d).forEach(grow)));
      // sekmeler arasında ok tuşlarıyla geçiş
      $('.ptabs').onkeydown = (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const ks = $$('[data-ptab]'), i = ks.findIndex((x) => x.dataset.ptab === ptab), n = ks[(i + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length]; n.click(); };
      // fotoğrafları galeriye sürükle-bırak
      const gal = $('#photos');
      gal.ondragover = (e) => { e.preventDefault(); gal.classList.add('over'); }; gal.ondragleave = () => gal.classList.remove('over');
      gal.ondrop = (e) => { e.preventDefault(); gal.classList.remove('over'); const fs = [...(e.dataTransfer?.files || [])].filter((f) => /image\/(png|jpeg|webp)/.test(f.type)); if (fs.length) addFiles(fs); };
      // Ctrl/Cmd+S kaydeder
      pf.onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); pf.requestSubmit(); } };
      txManual = new Set();
      $$('[data-tx]').forEach((el) => el.addEventListener('input', () => txManual.add(el.dataset.tx)));
      if ($('#txAuto')) $('#txAuto').onchange = (e) => store.set('vp-txauto', e.target.checked);
      if ($('#txGo')) $('#txGo').onclick = async (e) => {
        readForm(); const src = trSrc(form); if (!src.name) { $('#txSt').textContent = 'Önce Türkçe ürün adını yazın.'; return; }
        const b = e.currentTarget; b.disabled = true; $('#txSt').textContent = 'Çevriliyor…';
        try { fillTx(await txApi(src), true); txManual = new Set(); $('#txSt').textContent = 'Çevrildi. Kontrol edip kaydedin.'; $$('.trl').forEach((d) => { d.open = true; }); }
        catch (ex) { $('#txSt').textContent = `Çeviri yapılamadı: ${ex.message}`; } finally { b.disabled = false; }
      };
      $('#f_price').oninput = (e) => { $('#ronp').textContent = '≈ ' + cm(Math.round((Number(e.target.value) || 0) * (D.settings.rates.TRY || 55) / 100) * 100, 'TRY') + ' · ' + cm(Math.round((Number(e.target.value) || 0) * D.settings.rates.RON / 10) * 10, 'RON'); };
      $('#f_img').onchange = (e) => addFiles([...e.target.files]);
      async function addFiles(files) {
        readForm(); ptab = 'foto'; let ok = 0;
        const st = $('#cutst'); let i = 0;
        for (const f of files) { i++; if (st) st.textContent = `${i} / ${files.length} işleniyor: ${f.name}`; try { const r = await processPhoto(f); form.images.push(r.file); ok++; if (r.note) toast(r.note); } catch (ex) { toast(`${f.name}: ${ex.message === 'error' ? 'yüklenemedi' : ex.message}`); } }
        draw(); if (ok) toast(`${ok} fotoğraf eklendi. Kaydetmeyi unutmayın.`);
        if (ok === 1 && openAfter()) editPhoto(form.images.length - 1);
      }
      pf.onsubmit = async (e) => {
        e.preventDefault(); readForm(); const err = $('#pe'); err.textContent = '';
        const fail2 = (pane, msg, id) => { ptab = pane; draw(); $('#pe').textContent = msg; if (id) $('#' + id)?.focus(); };
        if (!form.tr_name) return fail2('genel', 'Ürün adı gerekli.', 'f_tr');
        if (form.active && !(Number(form.price_eur) > 0)) return fail2('genel', 'Yayındaki ürün için fiyat gerekli. Taslak bırakmak için "Mağazada yayında"yı kapatın.', 'f_price');
        if (form.sizes.some((s) => !s.size)) return fail2('beden', 'Boş beden adı var.');
        $('#save').disabled = true; $('#save').textContent = 'Kaydediliyor…';
        await autoTx();
        try {
          if (edit === 'new') await api('/api/admin/products', { method: 'POST', body: JSON.stringify(form) });
          else await api('/api/admin/products/' + edit, { method: 'PUT', body: JSON.stringify(form) });
          const miss = ['en', 'hr', 'ro'].filter((l) => !form.i18n[l].name || !form.i18n[l].desc);
          const n = form.tr_name; edit = null; form = null; await load(); draw();
          toast(n + ' kaydedildi.' + (miss.length ? ' Eksik çeviri: ' + miss.map((x) => x.toUpperCase()).join(', ') : ''));
        } catch (ex) { err.textContent = ex.message === 'error' ? 'Kaydedilemedi.' : ex.message; $('#save').disabled = false; $('#save').textContent = 'Kaydet'; }
      };
    },
    siparisler() {
      $('#oq').oninput = (e) => { oq = e.target.value; const pos = e.target.selectionStart; draw(); const el = $('#oq'); el.focus(); el.setSelectionRange(pos, pos); };
      $('#ofl').onchange = (e) => { ofilter = e.target.value; draw(); };
      $('#amain').onclick = async (e) => {
        const r = e.target.closest('tr[data-order]'); if (r) { openOrder = r.dataset.order; draw(); $('#od')?.scrollIntoView({ block: 'start' }); return; }
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.cust) return couponFor(b.dataset.cust);
        if (b.id === 'oPrint') { document.body.classList.add('printing'); print(); document.body.classList.remove('printing'); return; }
        if (b.id === 'odClose') { openOrder = null; draw(); }
        if (b.id === 'oSave') {
          try { await api('/api/admin/orders/' + openOrder, { method: 'PUT', body: JSON.stringify({ status: $('#o_st').value, tracking: $('#o_tr').value, notes: $('#o_no').value, markPaid: $('#o_paid')?.checked }) }); await load(); draw(); toast(openOrder + ' güncellendi.'); }
          catch (ex) { toast(ex.message === 'error' ? 'Kaydedilemedi.' : ex.message); }
        }
      };
    },
    kampanya() {
      const am = $('#amain');
      am.onclick = async (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.id === 'cNew') { campEdit = 'new'; cpnForm = null; draw(); $('#c_name').focus(); return; }
        if (b.dataset.cedit) { campEdit = +b.dataset.cedit; draw(); $('#cpf').scrollIntoView({ block: 'start' }); return; }
        if (b.id === 'c_cancel') { campEdit = null; draw(); return; }
        if (b.id === 'c_del') { if (!confirmArm(b, 'Silmeyi onayla')) return; await api('/api/admin/campaigns/' + campEdit, { method: 'DELETE' }); campEdit = null; await load(); draw(); toast('Kampanya silindi.'); return; }
        if (b.id === 'kNew') { cpnForm = {}; campEdit = null; draw(); $('#k_code').focus(); return; }
        if (b.id === 'k_cancel') { cpnForm = null; draw(); return; }
        if (b.dataset.ktog) { await api('/api/admin/coupons/' + b.dataset.ktog, { method: 'PUT', body: JSON.stringify({ active: b.dataset.on === '1' }) }); await load(); draw(); toast('Kupon güncellendi.'); return; }
        if (b.dataset.kdel) { if (!confirmArm(b, 'Emin misiniz?')) return; await api('/api/admin/coupons/' + b.dataset.kdel, { method: 'DELETE' }); await load(); draw(); toast('Kupon silindi.'); }
      };
      am.onchange = (e) => { if (e.target.id === 'c_tt') $$('#c_sc [data-for]').forEach((d) => { d.hidden = d.dataset.for !== e.target.value; }); };
      const cpf = $('#cpf');
      if (cpf) cpf.onsubmit = async (e) => {
        e.preventDefault(); const v = (id) => $('#' + id).value, chk = (n) => $$(`input[name=${n}]:checked`).map((x) => x.value);
        const body = { name: v('c_name').trim(), pct: Number(v('c_pct')), starts: v('c_st'), ends: v('c_en'), target: { type: v('c_tt'), salons: chk('c_sal'), types: chk('c_typ'), ids: chk('c_ids') }, title: Object.fromEntries(['tr', 'en', 'hr', 'ro'].map((l) => [l, v('c_t_' + l).trim()])), banner: $('#c_ban').checked, active: $('#c_act').checked };
        body.starts = body.starts ? new Date(body.starts).toISOString() : ''; body.ends = body.ends ? new Date(body.ends).toISOString() : '';
        try { await api('/api/admin/campaigns' + (campEdit === 'new' ? '' : '/' + campEdit), { method: campEdit === 'new' ? 'POST' : 'PUT', body: JSON.stringify(body) }); campEdit = null; await load(); draw(); toast('Kampanya kaydedildi. Mağazada fiyatlar hemen güncellenir.'); }
        catch (ex) { $('#ce').textContent = ex.message === 'error' ? 'Kaydedilemedi.' : ex.message; }
      };
      const kpf = $('#kpf');
      if (kpf) kpf.onsubmit = async (e) => {
        e.preventDefault(); const v = (id) => $('#' + id).value;
        const body = { code: v('k_code').trim().toUpperCase(), kind: v('k_kind'), value: Number(v('k_val')), min_eur: Number(v('k_min')), starts: v('k_st') ? new Date(v('k_st')).toISOString() : '', ends: v('k_en') ? new Date(v('k_en')).toISOString() : '', max_uses: Number(v('k_max')), email: v('k_mail').trim(), scope: $$('input[name=k_sc]:checked').map((x) => x.value), per_email: $('#k_pe').checked, first_order: $('#k_fo').checked, on_sale: $('#k_os').checked, note: v('k_note').trim(), send: $('#k_send').checked };
        try { const r = await api('/api/admin/coupons', { method: 'POST', body: JSON.stringify(body) }); cpnForm = null; await load(); draw(); toast(`${r.code} oluşturuldu.${body.send && body.email ? ' Müşteriye e-posta gönderildi.' : ''}`); }
        catch (ex) { $('#ke').textContent = ex.message === 'error' ? 'Oluşturulamadı.' : ex.message; }
      };
      $('#rwf').onsubmit = async (e) => {
        e.preventDefault();
        try { await saveSettings({ rewards: { enabled: $('#rw_on').checked, pct: Number($('#rw_pct').value), days: Number($('#rw_days').value), min_eur: Number($('#rw_min').value) } }); await load(); draw(); toast('Teşekkür kuponu ayarı kaydedildi.'); } catch { toast('Kaydedilemedi.'); }
      };
    },
    stok() {
      $('#amain').onclick = async (e) => {
        const ed = e.target.closest('[data-edit]'); if (ed) return openEdit(ed.dataset.edit);
        const b = e.target.closest('[data-adel]'); if (!b) return;
        await api('/api/admin/stock-alerts/' + b.dataset.adel, { method: 'DELETE' }); await load(); draw(); toast('Talep silindi.');
      };
    },
    musteriler() { $('#amain').onclick = (e) => { const b = e.target.closest('[data-cust]'); if (b) couponFor(b.dataset.cust); }; },
    kargo() {
      $('#amain').onclick = (e) => {
        const u = e.target.closest('[data-unb]'); if (u) { readZones(); blocked = blocked.filter((c) => c !== u.dataset.unb); draw(); return; }
        if (e.target.id === 'blkAdd') { const c = $('#blk').value; if (!c) return; readZones(); blocked.push(c); draw(); toast(`${ctry(c)} için gönderim kapatılacak. Kaydetmeyi unutmayın.`); }
      };
      $('#kgf').onsubmit = async (e) => {
        e.preventDefault(); readZones();
        try { await saveSettings({ shipping: { ...D.settings.shipping } }); blocked = null; await load(); draw(); toast('Kargo ayarları kaydedildi.'); } catch { $('#kge').textContent = 'Kaydedilemedi.'; }
      };
    },
    beden() {
      const read = () => $$('#bdf [data-r]').forEach((el) => { const r = chartRows[+el.dataset.r], k = el.dataset.k; if (el.dataset.j !== undefined) { (r[k] ||= [0, 0])[+el.dataset.j] = Number(el.value) || 0; } else r[k] = el.value.trim(); });
      $('#amain').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.id === 'addr') { read(); chartRows.push({ size: '', eu: '', tr: '', bust: [0, 0], waist: [0, 0], hips: [0, 0], height: [0, 0], weight: [0, 0] }); draw(); return; }
        if (b.dataset.rmr) { read(); chartRows.splice(+b.dataset.rmr, 1); draw(); }
      };
      $('#bdf').onsubmit = async (e) => {
        e.preventDefault(); read();
        const bad = chartRows.find((r) => !r.size || ['bust', 'weight'].some((k) => !(r[k][0] > 0 && r[k][1] >= r[k][0])));
        if (bad) { $('#bde').textContent = `${bad.size || 'Boş'} satırında beden adı, göğüs ve kilo aralığı gerekli (alt ≤ üst).`; return; }
        try { await saveSettings({ sizechart: { rows: chartRows } }); chartRows = null; await load(); draw(); toast('Beden tablosu kaydedildi.'); } catch { $('#bde').textContent = 'Kaydedilemedi.'; }
      };
    },
    cayma() { $('#amain').onchange = async (e) => { const s = e.target.closest('[data-w]'); if (!s) return; await api('/api/admin/withdrawals/' + s.dataset.w, { method: 'PUT', body: JSON.stringify({ status: s.value }) }); await load(); draw(); toast('Durum güncellendi.'); }; },
    ozelgun() {
      const f = $('#ogf'), v = (id) => $('#' + id)?.value.trim() || '';
      const body = () => ({ list: Object.fromEntries(Object.keys(OCC_TR).map((id) => [id, { on: $(`[data-oon="${id}"]`).checked, from: v(`o_${id}_from`), to: v(`o_${id}_to`), banner: Object.fromEntries(['tr', 'en', 'hr', 'ro'].map((l) => [l, v(`o_${id}_b_${l}`)])), heroTitle: Object.fromEntries(['tr', 'en', 'hr', 'ro'].map((l) => [l, v(`o_${id}_ht_${l}`)])), heroText: Object.fromEntries(['tr', 'en', 'hr', 'ro'].map((l) => [l, v(`o_${id}_hp_${l}`)])), picks: $$(`[data-opick="${id}"]:checked`).map((c) => c.value), campaign: v(`o_${id}_camp`), auto: $(`#o_${id}_auto`).checked }])), gift: { enabled: $('#o_gift').checked } });
      const save = async (msg) => {
        $('#oge').textContent = '';
        try { const r = await api('/api/admin/occasions', { method: 'PUT', body: JSON.stringify(body()) }); await load(); draw(); toast(msg || (r.now ? `Kaydedildi. Mağazada şu an: ${OCC_TR[r.now][0]}` : 'Kaydedildi. Şu an açık tema yok.')); }
        catch (ex) { $('#oge').textContent = ex.message === 'error' ? 'Kaydedilemedi.' : ex.message; }
      };
      // düğme: tek dokunuşla aç/kapat (aynı anda tek tema)
      f.oninput = (e) => { const q = e.target.closest('[data-opq]'); if (!q) return; const k = q.value.trim().toLocaleLowerCase('tr'); $$(`#o_${q.dataset.opq}_list .opi`).forEach((l) => { l.hidden = !!k && !l.dataset.n.includes(k); }); };
      f.onchange = (e) => { const pk = e.target.closest('[data-opick]'); if (pk) { const n = $$(`[data-opick="${pk.dataset.opick}"]:checked`).length; $(`#o_${pk.dataset.opick}_cnt`).textContent = n ? `${n} ürün seçili — kaydetmeyi unutmayın` : 'Seçili ürün yok'; return; }
        const c = e.target.closest('[data-oon]'); if (!c) return; if (c.checked) $$('[data-oon]').forEach((x) => { if (x !== c) x.checked = false; }); save(c.checked ? `${OCC_TR[c.dataset.oon][0]} teması mağazada açıldı.` : `${OCC_TR[c.dataset.oon][0]} teması kapatıldı.`); };
      f.onsubmit = (e) => { e.preventDefault(); save(); };
      f.onclick = (e) => { const b = e.target.closest('[id^="otx_"]'); if (!b) return; const id = b.id.slice(4); txInputs(b, [['banner', (l) => `o_${id}_b_${l}`], ['heroTitle', (l) => `o_${id}_ht_${l}`], ['heroText', (l) => `o_${id}_hp_${l}`]], 'seasonal theme texts of a luxury fur boutique: announcement bar, homepage headline and subtitle'); };
    },
    vitrin() {
      bindDecor();
      const inS = (p, id) => p.salon === id || (p.also || []).includes(id);
      const sList = (id) => { const o = (D.salonOrder || {})[id] || [], ix = new Map(o.map((k, i) => [k, i])); return D.products.filter((p) => inS(p, id)).map((p, i) => [p, ix.has(String(p.id)) ? ix.get(String(p.id)) : 1e4 + i]).sort((a, b) => a[1] - b[1]).map((x) => x[0]); };
      const hiddenNote = (p) => (p.active ? '' : ' Not: ürün gizli, mağazada görünmesi için Ürünler sayfasından yayına alın.');
      const save = async () => { await api('/api/admin/reorder', { method: 'POST', body: JSON.stringify({ items: D.products.map((p) => ({ id: p.id, salon: p.salon, also: (p.also || []).filter((x) => x !== p.salon) })) }) }); };
      $('#amain').onclick = async (e) => {
        const ux = e.target.closest('[data-unx]');
        if (ux) { const p = D.products.find((x) => x.id === ux.dataset.unx); p.also = (p.also || []).filter((x) => x !== ux.dataset.sid); await save(); await load(); draw(); toast(`${p.tr_name} artık ${SALON_TR[ux.dataset.sid]} salonunda görünmüyor.`); return; }
        const b = e.target.closest('[data-mv]'); if (!b) return;
        // yalnız bu salonun sırası değişir; ürün başka salonda da olsa oradaki yeri etkilenmez
        const sid = b.dataset.sid, l = sList(sid).map((p) => String(p.id)), i = l.indexOf(b.dataset.id), j = i + +b.dataset.mv, d = +b.dataset.mv;
        if (i < 0 || j < 0 || j >= l.length) return;
        [l[i], l[j]] = [l[j], l[i]];
        await api('/api/admin/salon-order', { method: 'PUT', body: JSON.stringify({ salon: sid, ids: l }) });
        D.salonOrder = { ...(D.salonOrder || {}), [sid]: l }; draw(); $(`[data-mv="${d}"][data-sid="${sid}"][data-id="${b.dataset.id}"]`)?.focus();
      };
      $('#amain').onchange = async (e) => {
        const ad = e.target.closest('[data-addto]');
        if (ad) { if (!ad.value) return; const p = D.products.find((x) => x.id === ad.value), sid = ad.dataset.addto; const before = sList(sid).map((x) => String(x.id)); p.also = [...new Set([...(p.also || []), sid])]; await save();
          await api('/api/admin/salon-order', { method: 'PUT', body: JSON.stringify({ salon: sid, ids: [...before, String(p.id)] }) }); // yeni eklenen salonun sonuna gelir
          await load(); draw();
          const ok = D.products.find((x) => x.id === ad.value)?.also?.includes(sid);
          toast(ok ? `${p.tr_name} artık ${SALON_TR[sid]} salonunda da görünüyor.${hiddenNote(p)}` : 'Kaydedilemedi: sunucu dosyası (server.js) güncel değil olabilir; değiştirip sunucuyu yeniden başlatın.'); return; }
        const s = e.target.closest('[data-sal]'); if (!s) return; const p = D.products.find((x) => x.id === s.dataset.sal); p.salon = s.value; p.also = (p.also || []).filter((x) => x !== p.salon); await save(); await load(); draw(); toast(`${p.tr_name} → ${SALON_TR[p.salon]}`); };
    },
    instagram() {
      const err = (m) => { const e = $('#ige'); if (e) e.textContent = m; };
      $('#igf')?.addEventListener('submit', async (e) => {
        e.preventDefault(); const b = e.submitter || $('#igf button'); b.disabled = true; err('');
        try { const r = await api('/api/admin/instagram', { method: 'PUT', body: JSON.stringify({ token: $('#igTok').value }) }); await load(); draw(); toast(`@${r.username} bağlandı. Şimdi gönderileri içe aktarın.`); }
        catch (ex) { err(ex.message === 'error' ? 'Bağlanılamadı.' : ex.message); b.disabled = false; }
      });
      $('#amain').onclick = async (e) => {
        const ed = e.target.closest('[data-edit]'); if (ed) return openEdit(ed.dataset.edit);
        const b = e.target.closest('button'); if (!b) return;
        if (b.id === 'igSync') {
          b.disabled = true; b.textContent = 'Çekiliyor…'; err('');
          try { const r = await api('/api/admin/instagram/sync', { method: 'POST', body: JSON.stringify({ limit: 100, drafts: $('#igDrafts').checked }) }); await load(); draw(); toast(r.added ? `${r.added} yeni gönderi alındı, ${r.drafts} taslak ürün oluşturuldu.` : 'Yeni gönderi yok.'); }
          catch (ex) { await load(); draw(); err(ex.message === 'error' ? 'İçe aktarılamadı.' : ex.message); }
        }
        if (b.id === 'igOff') { await api('/api/admin/instagram', { method: 'DELETE' }); await load(); draw(); toast('Instagram bağlantısı kaldırıldı. İçe aktarılan gönderiler duruyor.'); }
      };
      $('#amain').onchange = async (e) => { const c = e.target.closest('[data-igshow]'); if (!c) return; await api('/api/admin/instagram/media/' + c.dataset.igshow, { method: 'PUT', body: JSON.stringify({ show: c.checked }) }); await load(); toast(c.checked ? 'Galeride gösteriliyor.' : 'Galeriden kaldırıldı.'); };
    },
    eposta() { $('#amain').onclick = (e) => { const r = e.target.closest('[data-mail]'); if (!r) return; openMail = +r.dataset.mail; draw(); }; },
    ayarlar() {
      heroImg = null;
      if ($('#mailTest')) $('#mailTest').onclick = async (e) => { const b = e.currentTarget; b.disabled = true; try { const r = await api('/api/admin/mail-test', { method: 'POST', body: '{}' }); toast(`Test e-postası gönderildi: ${r.to}`); } catch (ex) { toast(ex.data?.error || 'Gönderilemedi.'); } b.disabled = false; };
      $('#gaf').onsubmit = async (e) => { e.preventDefault(); try { const r = await api('/api/admin/analytics', { method: 'PUT', body: JSON.stringify({ ga: $('#ga_id').value }) }); D.settings.analytics = { ga: r.ga }; toast(r.ga ? 'Google Analytics kaydedildi. Mağazada onay bandı açıldı.' : 'Google Analytics kapatıldı.'); } catch (ex) { toast(ex.data?.error || 'Kaydedilemedi.'); } };

      $('#pwf').onsubmit = async (e) => {
        e.preventDefault(); const cur = $('#pw_cur').value, nx = $('#pw_new').value, nx2 = $('#pw_new2').value, b = $('#pw_go');
        if (nx.length < 10) return toast('Yeni şifre en az 10 karakter olmalı.');
        if (nx !== nx2) return toast('Yeni şifreler birbiriyle aynı değil.');
        b.disabled = true;
        try { await api('/api/admin/password', { method: 'PUT', body: JSON.stringify({ current: cur, next: nx }) }); $('#pwf').reset(); toast('Şifre değiştirildi. Diğer cihazlardaki oturumlar kapandı.'); }
        catch (ex) { toast(ex.data?.error || 'Şifre değiştirilemedi.'); }
        b.disabled = false;
      };
      $('#fx_auto').onchange = (e) => ['r_try', 'r_usd', 'r_ron'].forEach((id) => { $('#' + id).readOnly = e.target.checked; });
      $('#fx_now').onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true; b.textContent = 'Güncelleniyor…';
        try { const r = await api('/api/admin/fx/refresh', { method: 'POST' }); await load(); draw(); toast(`Kur güncellendi: 1 EUR = ${r.rates.TRY} TL`); }
        catch (ex) { toast(`Kur alınamadı: ${ex.data?.error || ex.message}`); b.disabled = false; b.textContent = 'Şimdi güncelle'; }
      };
      $('#h_img').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const dataUrl = await resize(f, 2400); const r = await api('/api/admin/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) }); heroImg = r.file; $('#h_prev').innerHTML = heroPrev(); toast('Görsel yüklendi. Kaydetmeyi unutmayın.'); } catch (ex) { toast(ex.message === 'error' ? 'Görsel yüklenemedi.' : ex.message); } };
      $('#h_rm').onclick = () => { heroImg = ''; $('#h_prev').innerHTML = heroPrev(); };
      $('#sf').onsubmit = async (e) => {
        e.preventDefault(); const v = (id) => $('#' + id).value.trim();
        const body = { store: { name: v('s_name'), email: v('s_email'), phone: v('s_phone'), whatsapp: v('s_wa'), instagram: v('s_ig'), tiktok: v('s_tt'), facebook: v('s_fb'), youtube: v('s_yt'), pinterest: v('s_pin'), x: v('s_x'), viber: v('s_vb'), address: v('s_addr'), hours: { wk: v('s_hwk'), we: v('s_hwe') } }, company: { legalName: v('c_legal'), taxOffice: v('c_office'), taxNo: v('c_tax'), mersis: v('c_mersis'), kep: v('c_kep') }, rates: { RON: Number(v('r_ron')), TRY: Number(v('r_try')), USD: Number(v('r_usd')) }, fx: { auto: $('#fx_auto').checked, source: v('fx_src'), markup: Number(v('fx_mk')) || 0 }, shipping: D.settings.shipping, rewards: D.settings.rewards, sizechart: D.settings.sizechart, hero: { image: heroImg ?? (D.settings.hero?.image || ''), title: Object.fromEntries(['tr', 'en', 'hr', 'ro'].map((l) => [l, v('h_t_' + l)])), text: Object.fromEntries(['tr', 'en', 'hr', 'ro'].map((l) => [l, v('h_p_' + l)])) } };
        if (!(body.rates.RON > 0) || !(body.rates.TRY > 0) || !(body.rates.USD > 0)) { $('#se').textContent = 'Kurlar sıfırdan büyük olmalı.'; return; }
        try { await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(body) }); await load(); draw(); toast('Ayarlar kaydedildi.'); } catch { $('#se').textContent = 'Kaydedilemedi.'; }
      };
    },
  };

  // dört dilli alanlarda "Türkçeden çevir" (kampanya duyurusu, hero)
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#txCamp,#txHero'); if (!b) return;
    if (b.id === 'txCamp') txInputs(b, [['title', (l) => 'c_t_' + l]], 'short announcement bar text for a sale');
    else txInputs(b, [['title', (l) => 'h_t_' + l], ['text', (l) => 'h_p_' + l]], 'homepage hero headline and subtitle');
  });
  /* ---------- iOS tarzı kaydırma eylemleri (mobil) ----------
     Satırı sola kaydırınca sağdan eylem düğmeleri çıkar (iPhone Posta/Mesajlar gibi); sonuna kadar kaydırmak ilk eylemi yapar.
     Sağa kaydırmak ya da başka yere dokunmak kapatır. Silme gibi geri alınamaz eylemler ikinci dokunuşta onaylanır.
     Ürünler: Gizle/Yayına al · Vitrin · Sil   Siparişler: sonraki durum · Ödendi   Stok talepleri: Sil   Kampanya/kupon: Sil */
  const SW_MQ = matchMedia('(max-width:760px) and (pointer:coarse)');
  function swipeActs(tr) {
    if (tr.dataset.edit) { const p = D.products.find((x) => x.id === tr.dataset.edit); if (!p) return [];
      return [{ k: 'act', t: p.active ? 'Gizle' : 'Yayına al', c: 'gray' }, { k: 'star', t: p.featured ? 'Vitrinden çıkar' : 'Vitrine al', c: 'gold' }, { k: 'del', t: 'Sil', c: 'red', danger: true }]; }
    if (tr.dataset.order) { const o = D.orders.find((x) => x.no === tr.dataset.order); if (!o) return []; const i = STATUS.indexOf(o.status), nx = i >= 0 && i < 3 ? STATUS[i + 1] : null;
      return [...(nx ? [{ k: 'next', t: nx, c: 'blue' }] : []), ...(!o.paid_at && o.status !== 'İptal' ? [{ k: 'paid', t: 'Ödendi', c: 'green' }] : [])]; }
    if (tr.dataset.custrow) return [{ k: 'cust', t: 'Kupon tanımla', c: 'gold' }];
    const del = tr.querySelector('[data-adel],[data-kdel]'); if (del) return [{ k: 'rowdel', t: 'Sil', c: 'red', danger: true }];
    return [];
  }
  async function swipeDo(tr, k) {
    try {
      if (tr.dataset.edit) {
        const id = tr.dataset.edit, p = D.products.find((x) => x.id === id);
        if (k === 'act') { tr.querySelector('[data-qa]')?.click(); return; }
        if (k === 'star') { tr.querySelector('[data-qf]')?.click(); return; }
        if (k === 'del') { await api('/api/admin/products/' + id, { method: 'DELETE' }); await load(); draw(); toast(`${p?.tr_name || 'Ürün'} silindi.`); return; }
      }
      if (tr.dataset.order) {
        const o = D.orders.find((x) => x.no === tr.dataset.order); if (!o) return;
        const i = STATUS.indexOf(o.status), status = k === 'next' ? STATUS[i + 1] : o.status;
        await api('/api/admin/orders/' + o.no, { method: 'PUT', body: JSON.stringify({ status, tracking: o.tracking || '', notes: o.notes || '', markPaid: k === 'paid' || !!o.paid_at }) });
        await load(); draw(); toast(k === 'paid' ? `${o.no}: ödeme alındı.` : `${o.no}: ${status}.`); return;
      }
      if (k === 'cust') { tr.querySelector('[data-cust]')?.click(); return; }
      if (k === 'rowdel') { const b = tr.querySelector('[data-adel],[data-kdel]'); b.dataset.armed = '1'; b.click(); }
    } catch (ex) { toast(ex.data?.error || ex.message || 'Yapılamadı.'); }
  }
  // mobil: sayfa başındaki uzun açıklamalar iki satıra kısalır, dokununca açılır
  document.addEventListener('click', (e) => { const pp = e.target.closest('.ahead + p.muted, .ahead + p.note'); if (pp && SW_MQ.matches) pp.classList.toggle('open'); });
  let swOpen = null;
  const swClose = (tr = swOpen) => { if (!tr) return; tr.style.transform = ''; tr.classList.remove('sw-open'); tr.querySelector('.swacts')?.remove(); if (swOpen === tr) swOpen = null; };
  document.addEventListener('touchstart', (e) => {
    if (!SW_MQ.matches) return;
    if (swOpen && !e.target.closest('.swacts') && !swOpen.contains(e.target)) swClose();
    const tr = e.target.closest('#amain table.stack tbody tr'); if (!tr || e.target.closest('input,select,textarea,.swacts')) return;
    const acts = swipeActs(tr); if (!acts.length) return;
    const t0 = e.touches[0], sx = t0.clientX, sy = t0.clientY; let dx = 0, lock = null, bar = null, W = 0;
    const base = tr === swOpen ? -(tr.querySelector('.swacts')?.offsetWidth || 0) : 0;
    const mv = (ev) => {
      const t = ev.touches[0]; const ddx = t.clientX - sx, ddy = t.clientY - sy;
      if (!lock) { if (Math.abs(ddx) < 8 && Math.abs(ddy) < 8) return; lock = Math.abs(ddx) > Math.abs(ddy) ? 'x' : 'y'; }
      if (lock !== 'x') return; ev.preventDefault();
      if (!bar) { if (swOpen && swOpen !== tr) swClose(); bar = tr.querySelector('.swacts') || mkBar(tr, acts); W = bar.offsetWidth; tr.classList.add('sw-drag'); }
      dx = Math.min(0, base + ddx); const over = Math.max(0, -dx - W); tr.style.transform = `translateX(${dx > -W ? dx : -W - over * 0.35}px)`;
      bar.classList.toggle('full', -dx > W + 70);
    };
    const up = () => {
      removeEventListener('touchmove', mv); removeEventListener('touchend', up); removeEventListener('touchcancel', up);
      if (!bar) return; tr.classList.remove('sw-drag');
      if (bar.classList.contains('full') && !acts[0].danger) { swClose(tr); swipeDo(tr, acts[0].k); return; }
      if (-dx > W * 0.4) { tr.style.transform = `translateX(${-W}px)`; tr.classList.add('sw-open'); swOpen = tr; } else swClose(tr);
    };
    addEventListener('touchmove', mv, { passive: false }); addEventListener('touchend', up); addEventListener('touchcancel', up);
  }, { passive: true });
  function mkBar(tr, acts) {
    const td = tr.lastElementChild, bar = document.createElement('div'); bar.className = 'swacts';
    bar.innerHTML = acts.map((a) => `<button type="button" class="sw-${a.c}" data-swk="${a.k}">${esc(a.t)}</button>`).join('');
    bar.style.top = '0'; tr.append(bar);
    bar.addEventListener('click', (e) => {
      e.stopPropagation(); const b = e.target.closest('[data-swk]'); if (!b) return; const a = acts.find((x) => x.k === b.dataset.swk);
      if (a.danger && !b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Emin misiniz?'; b.classList.add('arm'); return; }
      swClose(tr); swipeDo(tr, a.k);
    });
    return bar;
  }
  // satır kaydırılırken ya da açıkken satıra dokunmak düzenleyiciyi açmasın
  document.addEventListener('click', (e) => { const tr = e.target.closest('tr.sw-open'); if (tr && !e.target.closest('.swacts')) { e.stopPropagation(); e.preventDefault(); swClose(tr); } }, true);

  boot().catch(() => { document.body.insertAdjacentHTML('beforeend', '<p class="band">Sunucuya ulaşılamadı. Terminalde "npm start" çalışıyor mu?</p>'); });
})();
