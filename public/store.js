// Vizyon Pelle mağaza uygulaması (istemci) — v3 maison düzeni.
// Sayfalar: ana sayfa (kampanya + showroom), salon, tüm ürünler, ürün, ödeme, sipariş, cayma, yasal.
(() => {
  const { esc, art, drawing, api, store, DEFS, PED, HANGER, isCut } = window.VP;
  const UI = window.VP_UI, LG = window.VP_LANGS;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.body.insertAdjacentHTML('afterbegin', DEFS);

  let C = null, lang = 'en', cur = 'EUR', cleanup = null, lastFocus = null, firstRender = true;
  let cart = store.get('vp-cart', []);
  const V = $('#view');
  const SALON_IDS = Object.keys(window.VP_SALONS);

  /* ---------- helpers ---------- */
  const t = (k, v = {}) => String((UI[k] || {})[lang] ?? (UI[k] || {}).en ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
  const L = (p, f) => p.i18n?.[lang]?.[f] || p.i18n?.en?.[f] || p.i18n?.tr?.[f] || '';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chevL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', chevR = chevL.replace('M15 5l-7 7 7 7', 'M9 5l7 7-7 7');
  const salonName = (id) => (window.VP_SALONS[id]?.[lang] || ['', ''])[0];
  const salonNote = (id) => (window.VP_SALONS[id]?.[lang] || ['', ''])[1];
  const typeName = (ty) => window.VP_TYPES[ty]?.[lang] || '';
  // ülke adları: tarayıcının kendi dil verisinden (dünyadaki tüm ülkeler, 4 dilde)
  const DN = new Map();
  const cname = (c) => { let d = DN.get(lang); if (!d) { try { d = new Intl.DisplayNames([LG[lang].locale], { type: 'region' }); } catch { d = null; } DN.set(lang, d); } return window.VP_COUNTRIES[c]?.[lang] || d?.of(c) || c; };
  // kur ve yuvarlama sunucuyla aynı: TL 100'lük, RON ve USD 10'luk, EUR tam sayı
  const STEP = { TRY: 100, RON: 10, USD: 10, EUR: 1 };
  const rateOf = (c) => (c === 'EUR' ? 1 : Number(C?.settings?.rates?.[c]) || { TRY: 55, RON: 5, USD: 1.08 }[c] || 1);
  const conv = (eur, c = cur) => { const st = STEP[c] || 1; return Math.round((eur * rateOf(c)) / st) * st; };
  const NF = new Map(); // biçimlendirici bir kez kurulur (her fiyatta yeniden kurmak pahalı)
  const money = (n, c = cur) => { const k = lang + c; let f = NF.get(k); if (!f) NF.set(k, (f = new Intl.NumberFormat(LG[lang].locale, { style: 'currency', currency: c, maximumFractionDigits: 0 }))); return f.format(n); };
  // sergi modu: sepet/ödeme yok, ürünler bilgi ve fiyatla (fiyat isteğe bağlı gizli) sergilenir; satın alma WhatsApp'tan sorulur
  const SHOW = () => S()?.sale?.mode === 'showcase';
  const NOPRICE = () => SHOW() && S()?.sale?.prices === false;
  const waAsk = (name, size) => { const st = S().store; return `https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}?text=${encodeURIComponent(t('inquireMsg', { name: size ? `${name} (${t('size')}: ${size})` : name }))}`; };
  const price = (eur) => (NOPRICE() ? t('priceAsk') : money(conv(eur)));
  const sizeL = (s) => (s === 'ONE' ? t('oneSize') : s);
  const CSLUG = { tr: 'bize-ulasin', en: 'contact-us', hr: 'kontakt', ro: 'contact' }, CSLUGS = Object.values(CSLUG);
  const locRest = (l, rest) => String(rest).replace(/^contact-us(?=$|[#?/])/, CSLUG[l] || 'contact-us');
  const href = (rest) => `/${lang}/${locRest(lang, rest)}`;
  const byId = (id) => C.products.find((p) => p.id === id);
  const bySlug = (s) => C.products.find((p) => p.slug === s);
  const stockOf = (p) => p.sizes.reduce((a, s) => a + s.stock, 0);
  const S = () => C.settings;
  const ddp = () => true; // TR ve AB'de vergiler her zaman dahil (diğer ülkeler: zoneOf ile)
  const days = () => S().shipping?.days || '3–6';
  // kargo bölgeleri (sunucudaki lib/geo.js ile aynı kural)
  const zoneOf = (cc) => { const g = S().geo || { eu: [], europe: [] }; return cc === 'TR' ? 'TR' : g.eu.includes(cc) ? 'EU' : g.europe.includes(cc) ? 'EUROPE' : 'WORLD'; };
  const zone = (cc) => (S().shipping?.zones || {})[zoneOf(cc)] || { fee: 0, free: 0, days: '' };
  // ülke tahmini yalnızca bilgi amaçlı (sepetteki "ücretsiz kargoya kalan" vb.): önce ödeme formunda seçilen, sonra tarayıcı bölgesi, sonra dil
  const guessCountry = () => { try { const d = JSON.parse(sessionStorage.getItem('vp-co') || '{}'); if (d.country) return d.country; } catch {} const byLang = { tr: 'TR', hr: 'HR', ro: 'RO' }[lang]; if (byLang) return byLang; /* site dili ülkeyi belirler; İngilizcede tarayıcı bölgesine bakılır */ const r = (navigator.language || '').split('-')[1]; return r && /^[A-Z]{2}$/i.test(r) ? r.toUpperCase() : (cur === 'USD' ? 'US' : 'DE'); };
  // ana sayfa başlığı: sunucunun arama motoru için yazdığı başlık korunur (JavaScript sonrası "Vizyon Pelle"ye düşmesin)
  const HOME_T = (() => { const m = location.pathname.match(/^\/(tr|en|hr|ro)\/?$/); return m && document.title ? { [m[1]]: document.title } : {}; })();
  const title = (x) => { document.title = x ? `${x} — Vizyon Pelle` : HOME_T[lang] || t('homeH1') || 'Vizyon Pelle'; };
  const loc = () => LG[lang].locale;
  let tt = 0;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2800); }
  const saveCart = () => { store.set('vp-cart', cart); const n = cart.reduce((a, c) => a + c.qty, 0), b = $('#badge'); b.textContent = n > 9 ? '9+' : n; b.classList.toggle('zero', !n); $('#bagBtn').classList.toggle('has', !!n); $('#bagBtn').setAttribute('aria-label', `${t('bag')}: ${n}`); };
  function pruneCart() {
    cart = cart.filter((c) => { const p = byId(c.id); const s = p && p.sizes.find((x) => x.size === c.size); if (!s || s.stock <= 0) return false; c.qty = Math.min(c.qty, s.stock); return true; });
    saveCart();
  }
  function customsText(country) {
    if (!country) return t('shipAll');
    const z = zoneOf(country);
    return z === 'TR' ? t('shipTR') : z === 'EU' ? t('ddp') : t('dap');
  }

  /* ---------- routing ---------- */
  const parse = () => { const m = location.pathname.match(/^\/(tr|en|hr|ro)\/?(.*)$/); return m ? { lang: m[1], rest: ((r) => (CSLUGS.includes(r) ? 'contact-us' : r))(m[2].replace(/\/$/, '')) } : { lang: document.documentElement.lang in LG ? document.documentElement.lang : 'tr', rest: location.pathname === '/' ? '' : '\u0000' }; };
  /* Sayfa geçişi: View Transitions API. Eski sayfa hafif bulanıklaşarak söner, yenisi aşağıdan yükselir.
     Ürüne tıklanınca kart görseli ürün sayfasındaki büyük görsele dönüşür (paylaşılan öğe). Desteklemeyen tarayıcıda yumuşak solma. */
  let morphing = false, varSwitch = null, pSel = null;
  function transition(update, morphEl) {
    if (RM || !document.startViewTransition || firstRender) { update(); document.documentElement.classList.remove('vt-var'); return; }
    if (morphEl) { morphEl.style.viewTransitionName = 'vp-media'; morphing = true; }
    const vt = document.startViewTransition(() => { if (morphEl) morphEl.style.viewTransitionName = ''; update(); });
    vt.finished.finally(() => { morphing = false; document.documentElement.classList.remove('vt-var'); const g = $('#gmain'); if (g) g.style.viewTransitionName = ''; });
  }
  function go(url, replace, morphEl) {
    // geri gelindiğinde aynı yere dönülsün: ayrılmadan önce kaydırma konumu geçerli geçmiş kaydına yazılır
    if (!replace) try { history.replaceState({ ...(history.state || {}), y: scrollY }, ''); } catch {}
    transition(() => { history[replace ? 'replaceState' : 'pushState']({}, '', url); render(); }, morphEl);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/^\/(tr|en|hr|ro)(\/|$)/.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.hash) return; // sayfa içi bağlantı
    e.preventDefault(); closeD(); closeMenu();
    // aynı modelin başka rengi: sayfa yerinde kalır (kaydırma korunur), yalnız görsel yumuşakça yeni renge döner, seçili beden taşınır
    if (a.closest('.pvsw')) { if (a.classList.contains('on')) return; varSwitch = { y: scrollY, size: pSel }; document.documentElement.classList.add('vt-var'); transition(() => { history.replaceState({}, '', u.pathname); render(); }, null); return; }
    const morph = /^\/[a-z]{2}\/p\//.test(u.pathname) ? a.querySelector('.ca, .art, .tart, .mfig, img') : null;
    go(u.pathname + u.search, false, morph);
  });
  // telefonun geri tuşu: açık menü/arama kapanır (arkada sayfa değişip menü açık kalmasın), önceki kaydırma konumu geri gelir
  addEventListener('popstate', (e) => {
    const y = +(e.state && e.state.y) || 0;
    closeMenu(); closeSearch();
    transition(() => { render(); if (y) window.scrollTo({ top: y, behavior: 'instant' }); });
  });

  function render() {
    const r = parse();
    if (r.lang !== lang) { lang = r.lang; store.set('vp-lang', lang); }
    // üst menü/alt bilgi güncellemesi bir öğe eksik diye hata verirse sayfa içeriği yine çizilsin (boş sayfa kalmasın)
    try { chrome(r.rest); } catch (e) { console.error(e); }
    document.documentElement.classList.remove('snap'); // içerik değişirken oturma kapalı (eski noktaya kilitlenmesin)
    $('.addcard')?.remove(); document.body.classList.remove('ac-on');
    document.body.classList.toggle('no-floats', /^(checkout|order\/|withdraw)/.test(parse().rest)); // mobilde form sayfalarında sabit düğmeler alanları kapatmasın
    if (cleanup) { cleanup(); cleanup = null; }
    const rest = r.rest; let m;
    if (rest === '') cleanup = home();
    else if ((m = rest.match(/^salon\/([a-z]+)$/))) cleanup = salonPage(m[1]);
    else if (rest === 'shop') cleanup = shop();
    else if (rest === 'contact-us') cleanup = visit();
    else if (rest === 'visit') { history.replaceState(null, '', href('contact-us')); cleanup = visit(); }
    else if (rest === 'faq') cleanup = faq();
    else if (rest === 'services') cleanup = services();
    else if (rest === 'favorites') cleanup = favoritesPage();
    else if (rest === 'account') { cleanup = accountPage(); accFavStrip(); }
    else if ((m = rest.match(/^p\/([a-z0-9-]+)$/))) cleanup = product(m[1]);
    else if (rest === 'checkout') cleanup = SHOW() ? shop() : checkout();
    else if ((m = rest.match(/^order\/(VP-\d+)$/))) cleanup = order(m[1], new URLSearchParams(location.search).get('k'));
    else if (rest === 'withdraw') cleanup = withdraw();
    else if ((m = rest.match(/^legal\/([a-z]+)$/)) && window.VP_LEGAL[m[1]]) cleanup = legal(m[1]);
    else cleanup = notFound();
    if (varSwitch) { window.scrollTo({ top: varSwitch.y, behavior: 'instant' }); varSwitch = null; }
    else if (!firstRender) { window.scrollTo({ top: 0, behavior: 'instant' }); V.focus({ preventScroll: true }); }
    if (!firstRender && !RM && !document.startViewTransition) V.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' });
    updateMast();
    reveal();
    track();
    if (rest === '') requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('snap'))); // yalnızca ana sayfada
    firstRender = false;
  }

  /* ---------- kaydırınca beliren içerik ----------
     Başlıklar ve metinler aşağıdan yumuşakça yükselir; görseller alttan perde gibi açılır ve hafifçe küçülerek yerine oturur. */
  let rvObs = null;
  function reveal() {
    rvObs?.disconnect();
    if (RM || !('IntersectionObserver' in window)) return;
    rvObs = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); rvObs.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const vh = innerHeight;
    // önce tüm konumlar okunur, sonra sınıflar yazılır (okuma-yazma sırayla karışırsa tarayıcı her seferinde yerleşimi yeniden hesaplar)
    const list = [];
    const mark = (el, cls, i = 0) => list.push([el, cls, i]);
    $$('.shead, .phead, .quote, .story > div, .svc > div, .vtxt, .vstxt, .a2txt, .a2card, .nftxt', V).forEach((el) => mark(el, 'rv'));
    $$('.tiles', V).forEach((el) => mark(el, 'reveal')); // salon kutuları: sırayla perde açılışı (CSS .tiles.reveal)
    [['.carousel', '.card'], ['.grid', '.card'], ['.mats3', '.m3'], ['.igrid', 'a'], ['.trust', ':scope > div']].forEach(([wrap, item]) =>
      $$(wrap, V).forEach((w) => $$(item, w).forEach((el, i) => mark(el, item === '.card' || item === '.tile' || item === '.m3' || item === 'a' ? 'rvc' : 'rv', i))));
    $$('.mapwrap', V).forEach((el) => mark(el, 'rvc'));
    const tops = list.map(([el]) => el.getBoundingClientRect().top);
    list.forEach(([el, cls, i], k) => { el.classList.add(cls); el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`); if (tops[k] < vh * 0.92) el.classList.add('in'); else rvObs.observe(el); });
  }

  /* ---------- header, menu, footer ---------- */
  const mast = $('#masthead');
  let heroDark = false;
  const setMh = () => document.documentElement.style.setProperty('--mh', mast.offsetHeight + 'px');
  new ResizeObserver(setMh).observe(mast);
  const MOB = matchMedia('(max-width:600px)');
  // arama düğmesi HTML'de sepetin solunda; mobilde ses ve mod gizli olduğu için arama + sepet bitişik kalır (JS taşıması yok)
  let lastY = 0;
  function updateMast() {
    document.body.classList.toggle('scrolled', window.scrollY > innerHeight * 0.6); // "yukarı çık" düğmesi
    // mobil: aşağı kaydırınca header yukarı süzülüp gizlenir (ekranın tamamı içeriğe kalır), yukarı kaydırınca hemen geri gelir.
    // Menü/sepet açıkken, sayfanın en üstünde ve sabitlenmiş (sticky) bölümlerde hep görünür.
    { const y = window.scrollY, dn = y > lastY + 6, up = y < lastY - 6, B = document.body;
      const pinned = $$('.tstick').some((el) => { const r = el.parentElement.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
      if (!MOB.matches || pinned || y < mast.offsetHeight * 1.5 || B.classList.contains('open') || B.classList.contains('menu-open') || B.classList.contains('flying')) B.classList.remove('hdr-hide');
      B.classList.remove('hdr-hide'); // header her zaman sabit ve görünür (gizlenip çıkmaz)
      if (dn) B.classList.add('sc-dn'); else if (up) B.classList.remove('sc-dn'); // telefonda "yukarı çık" yalnız yukarı kaydırırken belirir (CSS)
      if (dn || up) lastY = y; }
    // header yalnızca sayfanın en sonunda gizlenir: footer tam ekran, üstünde boşluk kalmaz
    const de = document.documentElement;
    document.body.classList.remove('foot-in'); void de;
    const onHome = !!$('#view .hero');
    V.classList.toggle('under', onHome);
    const over = onHome && window.scrollY < 40 && $('#menuPanel').hidden;
    mast.classList.toggle('over', over);
    mast.classList.toggle('inv', over && (heroDark || document.documentElement.dataset.mode === 'dark'));
  }
  let mastRaf = 0;
  addEventListener('scroll', () => { if (!mastRaf) mastRaf = requestAnimationFrame(() => { mastRaf = 0; updateMast(); }); }, { passive: true }); // karede en fazla bir kez
  function navLinks(rest) {
    const active = rest === 'shop' ? 'shop' : (rest.match(/^salon\/([a-z]+)$/) || [])[1];
    return [`<a href="${href('shop')}" ${active === 'shop' ? 'aria-current="page"' : ''}>${t('shopAll')}</a>`, ...SALON_IDS.map((id) => `<a href="${href('salon/' + id)}" ${id === active ? 'aria-current="page"' : ''}>${esc(salonName(id))}</a>`)].join('');
  }
  function chrome(rest) {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle('vp-show', SHOW()); document.documentElement.classList.toggle('vp-noprice', NOPRICE());
    { const y = $('#fyear'); if (y) y.textContent = new Date().getFullYear(); }
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-home]').forEach((a) => { a.href = href(''); });
    locPaint();
    modeBtn();
    if ($('#menuPanel').hidden) $('#burger').setAttribute('aria-label', t('menu')); // yazı gizli, ekran okuyucu için ad
    $('#menuSrch span').textContent = t('srPh');
    { const ms = $('.lxfmark span'); if (ms && !ms.__split) { ms.__split = true; ms.classList.add('bigmark'); const tx = ms.textContent; ms.setAttribute('aria-label', tx); ms.innerHTML = [...tx].map((c, i) => c === ' ' ? '<i class="bmsp"> </i>' : `<i class="bmc" style="--i:${i}" aria-hidden="true">${c}</i>`).join(''); fitWide(ms);
      const ft = $('footer.lxf'); if (ft && 'IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { ft.classList.add('ftv'); io.disconnect(); } }), { threshold: 0.12 }); io.observe(ft); } else ft?.classList.add('ftv'); } }
    { const mk = $('.lxfmark'); if (mk) mk.dataset.c = `© ${new Date().getFullYear()} Vizyon Pelle · ${t('istanbulCity')}`; }
    { const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      $('#menuAcc').innerHTML = `<a href="${href('account')}">${ic('M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5')}<span>${ME ? t('menuAcc') : t('menuLogin')}</span></a><a href="${href('favorites')}">${ic('M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z')}<span>${t('menuFav')}</span>${favs.length ? `<small>${favs.length}</small>` : ''}</a>`; }
    $('#srchBtn').setAttribute('aria-label', t('search')); $('#srchBtn2')?.setAttribute('aria-label', t('search')); $('#srchBtn').title = `${t('search')} (/)`;
    ['#dClose', '#shClose', '#zClose'].forEach((q) => $(q)?.setAttribute('aria-label', t('close'))); // "×" yerine ekran okuyucuya "Kapat"
    $('#toTop').setAttribute('aria-label', t('toTop')); $('#toTop .ftip').textContent = t('toTop');
    $('#menuNav').innerHTML = navLinks(rest);
    const st = S().store;
    const mi = (d) => `<svg class="msi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    $('#menuService').innerHTML = `<a class="msv" href="${href('contact-us')}">${mi('<path d="M12 21s6.8-6 6.8-11.6a6.8 6.8 0 1 0-13.6 0C5.2 15 12 21 12 21Z"/><circle cx="12" cy="9.6" r="2.4"/>')}<span>${t('contactUs')}</span></a><a class="msv" href="${href('faq')}">${mi('<circle cx="12" cy="12" r="8.8"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="16.9" r=".5" fill="currentColor"/>')}<span>${t('faqH')}</span></a><a class="msv" href="${href('services')}">${mi('<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="6.5" cy="6.5" r="2.5"/><path d="M8.6 8 20 18.5M8.6 16 20 5.5"/>')}<span>${t('storyH')}</span></a><a class="msv" href="${href('services')}#appt">${mi('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m9.5 14.6 1.8 1.8 3.4-3.6"/>')}<span>${t('apptH')}</span></a>${SHOW() ? '' : `<a href="${href('legal/shipping')}">${t('l_shipping')}</a><a href="${href('legal/withdrawal')}">${t('l_withdrawal')}</a><a href="${href('withdraw')}">${t('withdrawBtn')}</a>`}`;
    $('#menuService').insertAdjacentHTML('afterbegin', `<a href="${href('favorites')}" class="mfav">${t('favH')}</a><a href="${href('account')}">${ME ? t('accH') : `${t('accLogin')} · ${t('accRegister')}`}</a>`);
    favPaint();
    $('#menuPanel').setAttribute('aria-label', t('menu'));
    $('#flinks').innerHTML = `<a href="${href('faq')}">${t('faqH')}</a>` + (SHOW() ? ['imprint', 'privacy', 'cookies', 'accessibility'] : ['imprint', 'terms', 'privacy', 'withdrawal', 'shipping', 'accessibility', 'cookies']).map((k) => `<a href="${href('legal/' + k)}">${t('l_' + k)}</a>`).join('') + (S().ga ? `<a href="#" class="ckopen">${t('ckPrefs')}</a>` : '');
    { // footer: dört sütun bağlantı, altta dil/para + yasal, en altta büyük marka yazısı
      const waU = `https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}`, ext = ' target="_blank" rel="noopener"';
      const wide = matchMedia('(min-width:861px)').matches, col = (h, links) => `<details class="lxfc"${wide ? ' open' : ''}><summary class="caps lxfh">${h}</summary><nav>${links.join('')}</nav></details>`;
      const IC = { wa: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.5A12.4 12.4 0 0 0 5.4 22.3L3.8 28.2l6.1-1.6A12.4 12.4 0 1 0 16 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>', ig: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" rx="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="22.6" cy="9.4" r="1.2" fill="currentColor"/></svg>', em: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="7" width="24" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 9l11 8 11-8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>', tel: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 4h4l2 6-3 2a14 14 0 0 0 7 7l2-3 6 2v4a3 3 0 0 1-3 3A20 20 0 0 1 7 7a3 3 0 0 1 3-3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' };
      $('#lxfHelp')?.remove();
      $('#lxfCols').insertAdjacentHTML('beforebegin', `<div class="lxfhelp" id="lxfHelp"><p class="lxfhq">${t('fHelpQ')}</p><div class="lxfhb"><a class="btn light" href="${waU}"${ext}>${IC.wa}<span>WhatsApp</span></a><a class="btn ghost inv" href="tel:${esc(st.whatsapp.replace(/[^\d+]/g, ''))}">${IC.tel}<span>${t('fCall')}</span></a></div></div>`);
      $('#lxfCols').innerHTML = col(t('fHelp'), [`<a href="${href('faq')}">${t('faqH')}</a>`, `<a href="${href('contact-us')}">${t('contactUs')}</a>`, SHOW() ? '' : `<a href="${href('legal/shipping')}">${t('l_shipping')}</a><a href="${href('withdraw')}">${t('withdrawBtn')}</a>`])
        + col(t('fServices'), [`<a href="${href('services')}">${t('svcAll')}</a>`, `<a href="${href('services')}#appt">${t('apptH')}</a>`, `<a href="${href('services')}#s1">${t('s1t')}</a>`, `<a href="${href('services')}#s2">${t('s2t')}</a>`, `<a href="${href('services')}#s3">${t('s3t')}</a>`])
        + col(t('fColl'), [`<a href="${href('shop')}">${t('shopAll')}</a>`, ...SALON_IDS.map((id) => `<a href="${href('salon/' + id)}">${esc(salonName(id))}</a>`)])
        + `<details class="lxfc"${wide ? ' open' : ''}><summary class="caps lxfh">${t('fBoutique')}</summary><p class="lxfaddr">${esc(st.address)}</p><p class="lxfaddr">${hoursHtml(st)}</p><nav><a href="${mapsUrl(st.address)}"${ext}>${t('directions')}</a></nav></details>`;
      $('#fLoc').innerHTML = `<span class="lgflag" aria-hidden="true">${FLAG[lang] || ''}</span><span>${esc(LG[lang]?.name || lang.toUpperCase())} · ${esc(cur)}</span>`;
      $('#fLoc').onclick = () => $('#burger').click();
      if (!window.__ftIo) { window.__ftIo = new IntersectionObserver(([e]) => document.body.classList.toggle('ft-in', e.isIntersecting), { threshold: 0.05 }); window.__ftIo.observe($('footer.lxf')); } // telefonda footer görününce yüzen düğmeler çekilir
    }
    const wa = `https://wa.me/${st.whatsapp.replace(/\D/g, '')}`, ig = `https://instagram.com/${st.instagram}`;
    $('#fWa').href = wa; $('#fWa').setAttribute('aria-label', `${t('fWa')}: ${st.phone}`); $('#fWa .ftip').textContent = t('fWa');

    applyOcc();
    announce();
    saveCart();
  }
  const mapsUrl = (a) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Vizyon Pelle, ' + a);
  // çalışma saatleri (admin > Ayarlar): hafta içi / hafta sonu; boş = kapalı
  const hoursHtml = (st) => { const h = st.hours || {}, row = (k, v) => `<span><b>${t(k)}</b> ${v ? esc(v.replace('-', '–')) : t('hClosed')}</span>`; return `<span class="hrs" aria-label="${esc(t('hoursH'))}">${row('hWk', h.wk)}${row('hWe', h.we)}</span>`; };
  function modeBtn() {
    const dark = document.documentElement.dataset.mode === 'dark', b = $('#mode'), lbl = t(dark ? 'toLight' : 'toDark');
    const mm = $('#menuMode'); if (mm) { mm.setAttribute('aria-checked', dark); mm.setAttribute('aria-label', `${t('appearance')}: ${t(dark ? 'modeDark' : 'modeLight')}`); if ($('.sunmoon', mm) && mm.dataset.lg === lang) { $('.mst small', mm).textContent = t(dark ? 'modeDark' : 'modeLight'); } else { mm.dataset.lg = lang; mm.innerHTML = `<span class="mst">${t('appearance')}<small>${t(dark ? 'modeDark' : 'modeLight')}</small></span><span class="sunmoon" aria-hidden="true"><i class="smk"><i class="smc"></i></i><svg class="smsun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg><svg class="smmoon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z"/></svg><b class="smst"><i></i><i></i><i></i></b></span>`; } }
    b.title = lbl;
    b.innerHTML = (dark
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>') + `<span class="vh">${lbl}</span>`;
  }
  let annTimer = 0, annIdx = 0;
  function announce() {
    const z = zone(guessCountry());
    const sale = (S().campaigns || []).map((c) => t('annSale', { title: c.title?.[lang] || t('saleDefault'), pct: c.pct }));
    const om0 = occMsg(), om = SHOW() ? '' : om0; $('#announce').classList.toggle('occ', !!om0); // sergide hediye paketi gibi satış mesajı yok, tema rengi kalır
    const msgs = (SHOW() ? (MOB.matches ? [t('annShowS'), t('announce3')] : [t('annShow'), t('announce3')]) : [om, ...sale, t('announce1'), z.fee ? (z.free ? t('annFree', { amount: money(conv(z.free)) }) : '') : t('annFreeAll'), t('announce2'), t('announce3')]).filter(Boolean);
    const p = $('#annText'); clearInterval(annTimer); annIdx = 0; p.textContent = msgs[0]; p.classList.toggle('om', !!om);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    annTimer = setInterval(() => {
      if ($('#announce').matches(':hover')) return;
      p.classList.add('fade');
      setTimeout(() => { annIdx = (annIdx + 1) % msgs.length; if (om && annIdx === 0) msgs[0] = occMsg(); p.textContent = msgs[annIdx]; p.classList.toggle('om', !!om && annIdx === 0); p.classList.remove('fade'); }, 500);
    }, 4500);
  }
  const changeLang = (l) => { const r = parse(); cur = LG[l].cur; store.set('vp-cur', cur); closeMenu(); go(`/${l}/${r.rest === '\u0000' ? '' : locRest(l, r.rest)}${location.search}`); };
  const changeCur = (c) => { cur = c; store.set('vp-cur', cur); closeMenu(); render(); };
  /* Dil ve para birimi: header'da yan yana iki ayrı kutu. Dil kutusu yuvarlak çerçeveli; üzerine gelince kodun yanında
     bayrak belirir, açılan listede bayraklı diller. Para kutusu köşeli, dolgulu; sembol + kod. Mobilde ikisi menünün içinde. */
  const CURS = [['TRY', '₺'], ['EUR', '€'], ['USD', '$'], ['RON', 'lei']];
  const FLAG = {
    tr: '<svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice"><rect width="30" height="20" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#e30a17"/><path d="M15.6 10l3.9-1.27-2.4 3.32V7.95l2.4 3.32z" fill="#fff"/></svg>',
    en: '<svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice"><rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.4"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/></svg>',
    hr: '<svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice"><rect width="30" height="20" fill="#171796"/><rect width="30" height="13.3" fill="#fff"/><rect width="30" height="6.7" fill="#ff0000"/><path d="M12 6h6v6.5a3 3 0 0 1-6 0z" fill="#fff" stroke="#ff0000" stroke-width=".5"/><path d="M12 6h2v2h-2zM16 6h2v2h-2zM14 8h2v2h-2zM12 10h2v2h-2zM16 10h2v2h-2z" fill="#ff0000"/></svg>',
    ro: '<svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice"><rect width="10" height="20" fill="#002b7f"/><rect x="10" width="10" height="20" fill="#fcd116"/><rect x="20" width="10" height="20" fill="#ce1126"/></svg>',
  };
  // tek düğme, tek panel: üstte bayraklı diller (2×2), altta para birimleri (tek sıra). Menüde aynı içerik, sıkışık.
  function locPaint() {
    const fl = $('#lgFlag'), cs = $('#cuSym'), sym = (CURS.find(([c]) => c === cur) || [])[1] || '';
    // dil/para değişince yeni bayrak ve simge aşağıdan yumuşakça kayarak gelir (ters dönme yok)
    const swap = (el, key) => { if (el.dataset.k && el.dataset.k !== key) { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); } el.dataset.k = key; };
    $('#lgTxt').textContent = lang.toUpperCase(); fl.innerHTML = FLAG[lang] || ''; swap(fl, lang);
    cs.textContent = sym; swap(cs, cur); $('#cuTxt').textContent = cur;
    $('#locBtn').setAttribute('aria-label', `${t('language')}: ${LG[lang].name} · ${t('currency')}: ${cur}`);
    const body = (id) => `<p class="caps" id="${id}">${t('language')}</p><div class="lgrid">${Object.entries(LG).map(([k, v]) => `<button type="button" data-l="${k}" lang="${k}" aria-pressed="${k === lang}"><span class="lgflag">${FLAG[k] || ''}</span><span class="ln">${v.name}</span><span class="lc">${k.toUpperCase()}</span></button>`).join('')}</div>
      <p class="caps">${t('currency')}</p><div class="cgrid">${CURS.map(([c, sm]) => `<button type="button" data-c="${c}" aria-pressed="${c === cur}"><b>${sm}</b>${c}</button>`).join('')}</div>`;
    $('#locPanel').innerHTML = `<div class="lph"><p class="lpt">${t('language')} · ${t('currency')}</p><button type="button" class="lpx" data-x aria-label="${esc(t('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.3" fill="none"/></svg></button></div><div class="lpb">${body('locH')}</div>`; $('#locPanel').setAttribute('aria-labelledby', 'locH');
    $('#menuLoc').innerHTML = `<button type="button" class="mlback" data-back><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><span>${t('mBack')}</span></button><p class="mlt">${t('language')} · ${t('currency')}</p>${body('locH2')}`;
    // telefonda menü tek ekran: müşteri hizmetleri ve dil/para açılır-kapanır satırlar
    const side = $('#menuPanel .mside');
    if (side) {
      const mk = (id, ctl, cls) => { let b = $('#' + id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'mtog'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', ctl); $('#' + ctl).before(b); b.onclick = (e) => { e.stopPropagation(); const on = side.classList.toggle(cls); b.setAttribute('aria-expanded', on); if (on && cls === 'loc-open') setTimeout(() => $('#menuLoc [data-back]')?.focus({ preventScroll: true }), 30); }; /* dil paneli menünün üstünü kaplar: odak "Geri"ye geçer */ } return b; };
      mk('msvcT', 'menuService', 'svc-open').innerHTML = `<span>${t('service')}</span><i aria-hidden="true"></i>`;
      mk('mlocT', 'menuLoc', 'loc-open').innerHTML = `<span>${t('language')} · ${t('currency')}</span><b><span class="lgflag" aria-hidden="true">${FLAG[lang] || ''}</span>${lang.toUpperCase()} · ${esc(sym)} ${cur}</b><i aria-hidden="true"></i>`;
    }
  }
  // dil/para: sağdan kayan yan panel (arkada hafif perde)
  const lveil = document.createElement('div'); lveil.className = 'locveil'; lveil.hidden = true; document.body.append(lveil);
  let locT = 0;
  const locClose = (focus) => { const p = $('#locPanel'); if (p.hidden) return; p.classList.remove('on'); lveil.classList.remove('on'); $('#locBtn').setAttribute('aria-expanded', 'false'); clearTimeout(locT); locT = setTimeout(() => { p.hidden = true; lveil.hidden = true; }, RM ? 0 : 420); if (focus) $('#locBtn').focus(); };
  const locOpen = () => { const p = $('#locPanel'); clearTimeout(locT); p.hidden = false; lveil.hidden = false; void p.offsetWidth; p.classList.add('on'); lveil.classList.add('on'); $('#locBtn').setAttribute('aria-expanded', 'true'); setTimeout(() => $('[aria-pressed=true]', p)?.focus({ preventScroll: true }), 60); };
  $('#locBtn').onclick = (e) => { e.stopPropagation(); if ($('#locPanel').classList.contains('on')) locClose(true); else locOpen(); };
  const locPick = (e) => {
    e.stopPropagation();
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) return locClose(true);
    if (b.hasAttribute('data-back')) { const sd = $('#menuPanel .mside'); sd?.classList.remove('loc-open'); $('#mlocT')?.setAttribute('aria-expanded', 'false'); $('#mlocT')?.focus(); return; }
    if (b.dataset.l && b.dataset.l !== lang) { locClose(); changeLang(b.dataset.l); }
    else if (b.dataset.c && b.dataset.c !== cur) { locClose(); changeCur(b.dataset.c); locPaint(); }
    else locClose(true);
  };
  $('#locPanel').onclick = locPick;
  $('#menuLoc').onclick = locPick;
  addEventListener('click', () => locClose());
  addEventListener('keydown', (e) => { if (e.key === 'Escape') locClose(true); });
  /* Mod geçişi: yeni mod, düğmeden başlayıp kenarı tüylü bir daire gibi yayılarak ekranı kaplar (View Transitions + kürk maskesi). */

  // yukarı çık
  const toTop = () => { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); $('#skipTarget, #view')?.focus?.({ preventScroll: true }); };
  $('#toTop').onclick = toTop;
  /* Açık/koyu geçişi: düğmenin olduğu yerden ipeksi, yumuşak kenarlı bir daire açılarak yeni mod yayılır; dairenin kenarında
     ince bir altın ışık halkası ilerler ve arkasında altın tozları bırakır. Halka ve tozlar canlı bir canvas'ta çizilir
     (View Transition'da ayrı katman), daire yarıçapı aynı saatle JS'ten verilir: ikisi kusursuz eş gider.
     Tarayıcı View Transition desteklemiyorsa ya da hareketi azalt açıksa mod anında değişir. */
  const setMode = (m, save) => {
    const root = document.documentElement; root.dataset.mode = m;
    if (save) { store.set('vp-mode', m); root.removeAttribute('data-mode-auto'); }
    $('meta[name=theme-color]')?.setAttribute('content', m === 'dark' ? '#0e0a08' : '#fcfbf9');
    modeBtn(); updateMast(); dispatchEvent(new Event('vp-mode'));
  };
  function toggleMode(src) {
    const root = document.documentElement, m = root.dataset.mode === 'dark' ? 'light' : 'dark';
   
    if (RM || !document.startViewTransition || root.classList.contains('vt-mode')) return setMode(m, true);
    const r = (src && src.offsetParent ? src : $('#mode')).getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; // geçiş, basılan düğmeden yayılır
    const R = Math.hypot(Math.max(mx, innerWidth - mx), Math.max(my, innerHeight - my)) + 80, DUR = 1250, FEATHER = 70;
    root.style.setProperty('--mx', `${mx}px`); root.style.setProperty('--my', `${my}px`); root.style.setProperty('--vr', '0px');
    // altın halka katmanı (yalnız yeni görünümde var; canlı çizilir)
    const cv = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2); cv.className = 'modefx'; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const toDark = m === 'dark', dust = [];
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // yavaş başla, akarak yayıl, yumuşak dur
    let t0 = 0, raf = 0, lastR = 0;
    const frame = (tm) => {
      if (!t0) t0 = tm; const k = Math.min(1, (tm - t0) / DUR), e = ease(k), rad = e * R;
      root.style.setProperty('--vr', `${rad}px`);
      g.clearRect(0, 0, innerWidth, innerHeight);
      const edge = Math.max(0, rad - FEATHER * 0.45), fade = k < 0.85 ? 1 : (1 - k) / 0.15;
      if (edge > 2) {
        // halka: iki katmanlı (geniş hale + ince parlak çizgi)
        g.save(); g.globalCompositeOperation = 'lighter';
        g.strokeStyle = toDark ? `rgba(214,170,96,${0.22 * fade})` : `rgba(201,150,70,${0.28 * fade})`; g.lineWidth = 14; g.shadowColor = 'rgba(241,213,143,.9)'; g.shadowBlur = 26;
        g.beginPath(); g.arc(mx, my, edge, 0, 6.2832); g.stroke();
        g.shadowBlur = 8; g.lineWidth = 1.4; g.strokeStyle = `rgba(255,236,190,${0.95 * fade})`;
        g.beginPath(); g.arc(mx, my, edge, 0, 6.2832); g.stroke(); g.restore();
        // halkanın geçtiği yerden altın tozu dökülür
        const born = Math.min(14, Math.round((edge - lastR) * 0.5)); lastR = edge;
        for (let i = 0; i < born; i++) { const a = Math.random() * 6.2832; dust.push({ x: mx + Math.cos(a) * edge, y: my + Math.sin(a) * edge, vx: Math.cos(a) * (0.3 + Math.random()), vy: Math.sin(a) * (0.3 + Math.random()) + 0.25, l: 1, s: 0.6 + Math.random() * 1.6 }); }
      }
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.x += d.vx; d.y += d.vy; d.vy += 0.012; d.l -= 0.018; if (d.l <= 0) { dust.splice(i, 1); continue; } g.globalAlpha = d.l * fade; g.fillStyle = Math.random() < 0.15 ? '#fff6dc' : '#e7c27a'; g.beginPath(); g.arc(d.x, d.y, d.s, 0, 6.2832); g.fill(); }
      g.restore();
      if (k < 1) raf = requestAnimationFrame(frame);
    };
    root.classList.add('vt-mode');
    const vt = document.startViewTransition(() => { setMode(m, true); document.body.append(cv); });
    vt.ready.then(() => { raf = requestAnimationFrame(frame); }).catch(() => {});
    vt.finished.finally(() => { cancelAnimationFrame(raf); root.classList.remove('vt-mode'); root.style.removeProperty('--vr'); cv.remove(); });
  }
  $('#mode').onclick = (e) => toggleMode(e.currentTarget);
  $('#menuMode').onclick = (e) => toggleMode(e.currentTarget); // mobil: menüdeki koyu mod anahtarı
  // ziyaretçi kendisi seçmediyse sistem ayarı değiştiğinde (ör. akşam otomatik koyu mod) site de yumuşakça geçer
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
    if (!document.documentElement.hasAttribute('data-mode-auto')) return;
    const m = e.matches ? 'dark' : 'light';
    if (RM || !document.startViewTransition) setMode(m, false); else document.startViewTransition(() => setMode(m, false));
  });
  // menü: header'daki düğme açar ve kapatır; iki çizgi çarpıya, "Menü" yazısı "Kapat"a döner (header menünün üstünde kalır)
  function openMenu() { lastFocus = document.activeElement; $('#menuPanel').hidden = false; document.body.classList.add('menu-open'); underlay(true); $('#burger').setAttribute('aria-expanded', 'true'); $('#burger').setAttribute('aria-label', t('close')); updateMast(); locClose(); }
  function closeMenu() { if ($('#menuPanel').hidden) return; $('#menuPanel').hidden = true; document.body.classList.remove('menu-open'); underlay(document.body.classList.contains('sr-open')); $('#burger').setAttribute('aria-expanded', 'false'); $('#burger').setAttribute('aria-label', t('menu')); updateMast(); lastFocus?.focus?.({ preventScroll: true }); }
  $('#burger').onclick = () => ($('#menuPanel').hidden ? openMenu() : closeMenu()); $('#menuClose').onclick = closeMenu;

  /* ---------- product card ---------- */
  const thumb = (p, i) => (p.thumbs || [])[i] || p.images[i];
  const TOUCH = matchMedia('(hover:none)').matches;
  document.addEventListener('scroll', (e) => { const el = e.target; if (!el.classList?.contains('cswipe')) return; const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth)); el.nextElementSibling?.querySelectorAll('i').forEach((x, k) => x.classList.toggle('on', k === i)); }, { capture: true, passive: true });
  // dekupe (arka planı temizlenmiş, adı "-cut" ile biten) görsel askısıyla ortalanır; normal fotoğraf kartı tam doldurur (isCut: art.js)
  const pieceCls = (p) => (!p.images.length ? '' : isCut(p.images[0]) ? ' cut' : ' photo');
  const priceHtml = (p) => (NOPRICE() ? '' : p.was_eur ? `<s class="was"><span class="vh">${t('wasPrice')}: </span>${price(p.was_eur)}</s> <span class="now">${price(p.price_eur)}</span>` : price(p.price_eur));
  /* Askısız yerlerde dekupe ürünü ortalama: görselin saydam olmayan kısmının kutusu bir kez ölçülür (küçük tuvalde, önbellekli),
     ürün figürün tam ortasına gelecek şekilde kaydırılır ve kısa/geniş parçalar biraz büyütülür (her ürün aynı doluluk).
     Askılı sahneler (dönen vitrin, atölye rayı) hariç: orada ürün askının altında sabit durur. */
  const cutBox = new Map();
  function measureCut(img) {
    const src = img.currentSrc || img.src; if (!src) return null;
    if (cutBox.has(src)) return cutBox.get(src);
    try {
      const w = 40, h = 50, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const r = x1 < 0 ? null : { cx: (x0 + x1 + 1) / 2 / w, cy: (y0 + y1 + 1) / 2 / h, bw: (x1 - x0 + 1) / w, bh: (y1 - y0 + 1) / h, by: (y1 + 1) / h };
      cutBox.set(src, r); return r;
    } catch { cutBox.set(src, null); return null; }
  }
  function centerCut(fig) {
    if (fig.dataset.cc || fig.closest('.tti,.piece')) return;
    const img = fig.querySelector('img'); if (!img) return;
    const go = () => { const b = measureCut(img); if (!b) return; const k = Math.max(1, Math.min(1.3, 0.86 / b.bw, 0.9 / b.bh)); fig.style.setProperty('--cx', `${(-(b.cx - 0.5) * k * 100).toFixed(2)}%`); fig.style.setProperty('--cy', `${(-(b.cy - 0.5) * k * 100).toFixed(2)}%`); fig.style.setProperty('--cs', k.toFixed(3)); fig.dataset.cc = '1'; };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  }
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; if (n.classList?.contains('cutfig')) centerCut(n); n.querySelectorAll?.('.cutfig').forEach(centerCut); } }).observe(document.body, { childList: true, subtree: true });
  // bir ürün birden fazla salonda olabilir (asıl salon + ek salonlar); aynı modelin renkleri vgroup ile bağlı
  const inSalon = (p, id) => p.salon === id || (p.also || []).includes(id);
  // salonun kendi sırası (admin Vitrin düzeni); sırada olmayanlar genel sırayla sona eklenir
  const salonSort = (list, id) => { const o = C.settings.salonOrder?.[id] || []; if (!o.length) return list; const ix = new Map(o.map((k, i) => [k, i])); return list.map((p, i) => [p, ix.has(String(p.id)) ? ix.get(String(p.id)) : 1e4 + i]).sort((a, b) => a[1] - b[1]).map((x) => x[0]); };
  const salonList = (id) => salonSort(C.products.filter((p) => inSalon(p, id)), id);
  const variantsOf = (p) => (p.vgroup ? C.products.filter((x) => x.vgroup === p.vgroup) : []);
  const colorName = (p) => p.i18n?.[lang]?.color || p.i18n?.tr?.color || '';
  function cardHtml(p) {
    const name = L(p, 'name'), sold = !stockOf(p);
    // dokunmatik ekranda fotoğraflı ürün kartı: fotoğraflar kart içinde parmakla kaydırılır (alt çizgi göstergesi)
    const swipe = TOUCH && p.images.length > 1 && !isCut(p.images[0]);
    const media = swipe ? `<span class="cswipe">${p.images.slice(0, 5).map((f, i) => `<img class="full" src="/uploads/${esc(thumb(p, i))}" alt="${i ? '' : esc(name)}" loading="${i ? 'lazy' : 'eager'}" decoding="async" draggable="false">`).join('')}</span><span class="cdots" aria-hidden="true">${p.images.slice(0, 5).map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>`
      : p.images.length
      ? `${isCut(p.images[0]) ? art(p, 0, name) : `<img class="full" src="/uploads/${esc(thumb(p, 0))}" alt="${esc(name)}" decoding="async">`}${p.images[1] ? `<img class="alt" src="/uploads/${esc(thumb(p, 1))}" alt="" loading="lazy" decoding="async">` : ''}`
      : drawing(p);
    const tag = SHOW() ? (p.is_new ? t('newTag') : p.custom ? t('customShort') : '') : sold ? t('stockNo') : p.sale_pct ? (lang === 'tr' ? `−%${p.sale_pct}` : `−${p.sale_pct}%`) : p.is_new ? t('newTag') : p.custom ? t('customShort') : '';
    return `<a class="card" href="${href('p/' + p.slug)}"><span class="ca">${media}${favBtn(p, 'cfav')}${sold || SHOW() ? '' : `<button type="button" class="cadd" data-qadd="${esc(p.id)}" aria-label="${esc(t('add'))}: ${esc(name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5h12l-1 11.5H7L6 8.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 10V7.2a3 3 0 0 1 6 0V10" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12 12.6v4.6M9.7 14.9h4.6" stroke="currentColor" stroke-width="1.4"/></svg><span>${t('add')}</span></button>`}${tag ? `<span class="tg${p.sale_pct && !sold ? ' sale' : ''}">${tag}</span>` : ''}${sold || SHOW() ? '' : occRibbon(p)}</span><small>${esc(typeName(p.type))}</small><b>${esc(name)}</b>${NOPRICE() ? `<span class="pr pmat">${esc(L(p, 'mat'))}</span>` : `<span class="pr">${priceHtml(p)}</span>`}${(() => { const v = variantsOf(p); return v.length > 1 ? `<span class="cvar" aria-label="${esc(t('nColors', { n: v.length }))}">${v.slice(0, 5).map((x) => `<i style="background:${esc(x.color)}"${x.id === p.id ? ' class="on"' : ''}></i>`).join('')}<small>${esc(t('nColors', { n: v.length }))}</small></span>` : ''; })()}</a>`;
  }

  /* ---------- home ---------- */
  /* ---------- Özel günler ----------
     Admin panelinden açılan tema (yılbaşı, sevgililer günü, anneler günü, efsane cuma) mağazayı zarifçe süsler:
     <html data-occ="…"> ile renk vurguları ve header süsü (CSS), avizeye asılı küçük süsler, üst duyuru bandında
     temaya özel mesaj (efsane cumada geri sayım), ekranda seyrek süzülen kar / kalp / yaprak / altın pul (tek canvas,
     sekme gizliyken ve "hareketi azalt" açıkken durur), ses açıksa avize yanarken temaya özel kısa çınlama. */
  const occ = () => S()?.occasion || null;
  const ORN = {
    xmas: (c) => `<svg viewBox="0 0 20 24"><circle cx="10" cy="14" r="8" fill="${c}"/><circle cx="7" cy="11" r="2.4" fill="#fff" opacity=".55"/><rect x="7.5" y="3.5" width="5" height="3" rx=".8" fill="#d9b36a"/></svg>`,
    valentine: (c) => `<svg viewBox="0 0 20 20"><path d="M10 18C3 13 1 9.5 1 6.5A4.5 4.5 0 0 1 10 4a4.5 4.5 0 0 1 9 2.5c0 3-2 6.5-9 11.5z" fill="${c}"/><path d="M5 6a2 2 0 0 1 2.5-1.5" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/></svg>`,
    mother: (c) => `<svg viewBox="0 0 20 20">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="10" cy="5" rx="3.4" ry="4.6" fill="${c}" transform="rotate(${a} 10 10)"/>`).join('')}<circle cx="10" cy="10" r="2.6" fill="#e9c77d"/></svg>`,
    bf: (c) => `<svg viewBox="0 0 16 26"><path d="M8 1l6 9-6 15-6-15z" fill="${c}"/><path d="M8 1l6 9H2z" fill="#fff" opacity=".35"/><path d="M8 10v15" stroke="#fff" stroke-width=".6" opacity=".4"/></svg>`,
  };
  const ORNC = { xmas: ['#8e1b24', '#c9a04e', '#8e1b24', '#c9a04e', '#5e7d5a'], valentine: ['#9b1c35', '#c84d67', '#9b1c35', '#c84d67', '#d9b36a'], mother: ['#e0a5b3', '#f2d6dc', '#e0a5b3', '#f2d6dc', '#c98395'], bf: ['#d4af5a', '#1c1712', '#d4af5a', '#1c1712', '#d4af5a'] };
  function occOrnaments() {
    const o = occ(); if (!o || !ORN[o.id]) return '';
    // kol uçlarından ve alt damladan sarkan beş küçük süs (iplik uzunlukları farklı)
    return [[18, 60, 14], [82, 60, 14], [34, 56, 22], [66, 56, 22], [50, 95, 8]].map(([x, y, len], i) => `<i class="orn" aria-hidden="true" style="left:${x}%;top:${y}%;--len:${len}px;--d:${(i * 0.9).toFixed(1)}s">${ORN[o.id](ORNC[o.id][i])}</i>`).join('');
  }
  const scissors = '<svg class="scis" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="7" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="6" cy="17" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8.2 8.4 20 17M8.2 15.6 20 7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const waIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.5A12.4 12.4 0 0 0 5.4 22.3L3.8 28.2l6.1-1.6A12.4 12.4 0 1 0 16 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M11.6 9.8c.3-.6.6-.6.9-.6h.7c.2 0 .5.1.7.6l1 2.3c.1.3.1.5-.1.8l-.6.8c-.2.2-.2.4-.1.7.5.9 1.2 1.8 2 2.5.8.7 1.7 1.2 2.6 1.6.3.1.5.1.7-.1l.9-1c.2-.3.5-.3.8-.2l2.2 1.1c.3.2.5.3.5.5 0 .4-.1 1.3-.7 1.9-.6.6-1.6 1-2.6 1-1.4 0-3.8-.9-6-3s-3.1-4.4-3.2-5.6c-.1-1.2.3-2.6.5-3.3Z" fill="currentColor"/></svg>';
  const bagIcon = '<svg class="bgi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.5h-11z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const PERK_ICO = {
    ship: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="17" cy="17.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    ret: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
  };
  const giftIcon = '<svg class="gico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-4-5.5-2S9 7 12 7zm0 0c1.5-3 5-4 5.5-2S15 7 12 7z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  function occLeft(iso) {
    const ms = new Date(iso) - Date.now(); if (!(ms > 0)) return '';
    const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
    return t('occLeft', { t: d ? `${d}${t('dShort')} ${h}${t('hShort')}` : `${h}${t('hShort')} ${m}${t('mShort')}` });
  }
  const occMsg = () => { const o = occ(); if (!o) return ''; const b = o.banner?.[lang] || o.banner?.en || ''; const left = o.id === 'bf' && o.ends ? occLeft(o.ends) : ''; return [b, left].filter(Boolean).join(' · '); };
  // temanın hediye seçkisi: admin seçtiyse o ürünler; yoksa efsane cumada indirimli parçalar, diğerlerinde yeni ve öne çıkanlar
  function occPicksOf() {
    const o = occ(); if (!o) return [];
    const live = C.products, by = new Map(live.map((p) => [String(p.id), p]));
    const inStock = (p) => p.sizes.some((x) => x.stock > 0);
    let l = (o.picks || []).map((id) => by.get(id)).filter(Boolean).filter(inStock);
    if (!l.length) l = (o.id === 'bf' ? live.filter((p) => p.sale_pct) : [...live.filter((p) => p.featured), ...live.filter((p) => p.is_new && !p.featured)]).filter(inStock);
    return l.slice(0, 12);
  }
  const occRibbon = (p) => { const o = occ(); if (!o) return ''; const on = o.id === 'bf' ? !!p.sale_pct : occPicksOf().includes(p); return on ? `<span class="occrib" aria-hidden="true">${ORN[o.id](ORNC[o.id][0])}<b>${t(o.id === 'bf' ? 'occRib_bf' : 'occRib')}</b></span>` : ''; };
  // askı halkasında ışık zinciri: 28 küçük ışık / kalp / çiçek / boncuk, halkanın düzleminde dizilir ve kameraya döner
  function occRing() {
    const o = occ(); if (!o) return '';
    const n = 28, shape = { xmas: '', valentine: ORN.valentine('#b3304d'), mother: ORN.mother('#e7b3bf'), bf: '' }[o.id];
    return `<span class="ringfx" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return `<i style="left:${(50 + Math.cos(a) * 50).toFixed(2)}%;top:${(50 + Math.sin(a) * 50).toFixed(2)}%;--d:${((i * 0.37) % 2.2).toFixed(2)}s;--c:${['#ffe7a8', '#ffd27a', '#ff9f8a', '#fff4d6'][i % 4]}">${shape}</i>`; }).join('')}</span>`;
  }
  // siteye o gün ilk girişte kısa karşılama (bir kez; dokununca geçer; hareketi azalt açıksa yok)
  function occWelcome() {
    const o = occ(); if (!o || RM) return;
    const key = `vp-occw-${o.id}-${new Date().toISOString().slice(0, 10)}`;
    if (store.get(key, false)) return; store.set(key, true);
    const el = document.createElement('div'); el.className = 'occwel'; el.setAttribute('role', 'presentation');
    el.innerHTML = `<div class="owin"><span class="owico">${ORN[o.id](ORNC[o.id][0])}</span><p class="owh">${t('occHello_' + o.id)}</p><p class="owlogo" lang="tr">VİZYON PELLE</p></div>`;
    document.body.append(el);
    const fx = occParticles(o.id, el, 2.2);
    const bye = () => { el.classList.add('out'); setTimeout(() => { fx?.stop(); el.remove(); }, 420); };
    el.addEventListener('click', bye); setTimeout(bye, 1200);
  }
  let occFx = null;
  function applyOcc() {
    const o = occ(), id = o?.id || '';
    if (document.documentElement.dataset.occ === id && (occFx || !id)) return;
    if (id) document.documentElement.dataset.occ = id; else delete document.documentElement.dataset.occ;
    occFx?.stop(); occFx = null;
    if (id && !RM) occFx = occParticles(id);
    if (id) setTimeout(occWelcome, 300);
  }
  /* Süzülen parçacıklar: tek canvas, en fazla ~30 fps, masaüstünde 22, telefonda 12 parça (zarif). */
  function occParticles(id, host = document.body, mult = 1) {
    const cv = document.createElement('canvas'); cv.className = 'occfx'; cv.setAttribute('aria-hidden', 'true'); host.append(cv);
    const g = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, raf = 0, last = 0, P = [];
    const N = () => Math.round((innerWidth < 700 ? 5 : 9) * mult); // çok seyrek (göz yormasın)
    const dark = () => document.documentElement.dataset.mode === 'dark';
    // ~%15'i yakın ve iri (derinlik), yakınlar biraz daha hızlı düşer
    const mk = (top) => { const near = Math.random() < 0.15; return { x: Math.random() * W, y: top ? -20 - Math.random() * H * 0.3 : Math.random() * H, s: near ? 1.9 + Math.random() * 0.7 : 0.6 + Math.random() * 0.8, vy: near ? 0.7 + Math.random() * 0.4 : 0.25 + Math.random() * 0.45, ph: Math.random() * 6.3, sw: 0.4 + Math.random() * 0.7, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.02, a: near ? 0.35 + Math.random() * 0.25 : 0.45 + Math.random() * 0.45 }; };
    function size() { dpr = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); const n = N(); while (P.length < n) P.push(mk(false)); P.length = n; }
    const heart = (sz) => { g.beginPath(); g.moveTo(0, sz * 0.35); g.bezierCurveTo(-sz, -sz * 0.3, -sz * 0.45, -sz, 0, -sz * 0.45); g.bezierCurveTo(sz * 0.45, -sz, sz, -sz * 0.3, 0, sz * 0.35); g.fill(); };
    function draw(tm) {
      raf = requestAnimationFrame(draw);
      if (tm - last < 32) return; const k = Math.min(3, (tm - last) / 16.7); last = tm;
      g.clearRect(0, 0, W, H); const dk = dark();
      for (const p of P) {
        p.y += p.vy * k; p.ph += 0.012 * k; p.r += p.vr * k; p.x += Math.sin(p.ph) * p.sw * 0.5 * k;
        if (p.y > H + 20) Object.assign(p, mk(true));
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = p.a;
        if (id === 'xmas') {
          // yarısı yumuşak kar tanesi, yarısı ince altı kollu kristal; açık zeminde gri-altın, koyuda beyaz
          const r = 1.6 + p.s * 2.2;
          if (p.s > 1.05) { g.strokeStyle = dk ? 'rgba(255,255,255,.85)' : 'rgba(150,128,98,.75)'; g.lineWidth = 0.9; g.lineCap = 'round'; const R = r * 2.1; g.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, c = Math.cos(a), sn = Math.sin(a); g.moveTo(0, 0); g.lineTo(c * R, sn * R); g.moveTo(c * R * 0.55 - sn * R * 0.22, sn * R * 0.55 + c * R * 0.22); g.lineTo(c * R * 0.55, sn * R * 0.55); g.lineTo(c * R * 0.55 + sn * R * 0.22, sn * R * 0.55 - c * R * 0.22); } g.stroke(); }
          else { g.fillStyle = dk ? '#fff' : '#fffdf8'; g.shadowColor = dk ? 'rgba(255,255,255,.7)' : 'rgba(120,100,76,.55)'; g.shadowBlur = dk ? 6 : 4; g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fill(); }
        }
        else if (id === 'valentine') { g.fillStyle = dk ? '#d0566f' : '#a3243b'; g.globalAlpha = p.a * 0.55; heart(4 + p.s * 4); }
        else if (id === 'mother') { g.fillStyle = p.s > 1 ? '#e7b3bf' : '#f3dde1'; g.globalAlpha = p.a * 0.7; g.beginPath(); g.ellipse(0, 0, 3 + p.s * 2.4, 1.6 + p.s, 0, 0, 6.3); g.fill(); }
        else { const tw = 0.5 + 0.5 * Math.sin(p.ph * 3); g.fillStyle = '#d4af5a'; g.globalAlpha = p.a * (0.3 + tw * 0.7); const z = 1.6 + p.s * 1.6; g.beginPath(); g.moveTo(0, -z * 1.6); g.lineTo(z, 0); g.lineTo(0, z * 1.6); g.lineTo(-z, 0); g.closePath(); g.fill(); }
        g.restore();
      }
    }
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = 0; raf = requestAnimationFrame(draw); } };
    size(); addEventListener('resize', size); document.addEventListener('visibilitychange', vis); vis();
    return { stop() { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); cv.remove(); } };
  }

  /* Avize: kristal damlalı, altın kollu, mumlu klasik avize. Statik SVG (bir kez çizilir); ışık halesi ve parıltılar
     ayrı HTML katmanlarında yalnızca opaklıkla oynar (ekran kartında, yeniden çizim yok). */
  function chandelier() {
    const arm = (x, y, back) => { const dx = x - 100, c1 = 100 + dx * 0.15, c2 = 100 + dx * 0.95; return `<path d="M100 150 C ${c1} ${back ? 168 : 178}, ${c2} ${back ? 160 : 172}, ${x} ${y + 14}" fill="none" stroke="url(#chg)" stroke-width="${back ? 2.2 : 3.2}" stroke-linecap="round" ${back ? 'opacity=".55"' : ''}/>`; };
    const cup = (x, y, back) => `<g ${back ? 'opacity=".6"' : ''}><path d="M${x - 9} ${y + 13}q9 7 18 0z" fill="url(#chg)"/><rect x="${x - 3.2}" y="${y - 4}" width="6.4" height="17" rx="1.2" fill="#f6efe2"/><rect x="${x - 3.2}" y="${y - 4}" width="2.2" height="17" fill="#fff" opacity=".7"/><ellipse class="chfl" cx="${x}" cy="${y - 9}" rx="3.4" ry="6" fill="url(#chf)"/><path d="M${x - 6} ${y + 17}l6 10 6-10" fill="none" stroke="#e9f1f6" stroke-width=".8" opacity=".8"/><path d="M${x} ${y + 27}l-2.6 5 2.6 6 2.6-6z" fill="url(#chc)"/></g>`;
    const pos = [[34, 118, 0], [62, 104, 1], [100, 100, 1], [138, 104, 1], [166, 118, 0], [100, 126, 0]];
    const back = pos.filter((p) => p[2]), front = pos.filter((p) => !p[2]);
    const drops = Array.from({ length: 9 }, (_, i) => { const x = 58 + i * 10.5, y = 160 + Math.sin((i / 8) * Math.PI) * 18; return `<path d="M${x} ${y}l-2.2 4.4 2.2 6.4 2.2-6.4z" fill="url(#chc)"/>`; }).join('');
    const swag = (a, b, sag) => `<path d="M${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${Math.max(a[1], b[1]) + sag} ${b[0]} ${b[1]}" fill="none" stroke="#e7eef3" stroke-width=".9" stroke-dasharray="1.2 2.2" opacity=".85"/>`;
    const links = `<path d="M100 0V60" stroke="#c9a464" stroke-width="1.6"/><circle cx="100" cy="56" r="3.2" fill="none" stroke="url(#chg)" stroke-width="1.4"/>`;
    return `<div class="chand" aria-hidden="true"><span class="chalo"></span><svg viewBox="0 0 200 230" focusable="false"><defs>
      <linearGradient id="chg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e2b2"/><stop offset=".45" stop-color="#c59a55"/><stop offset=".7" stop-color="#8d6631"/><stop offset="1" stop-color="#e8cf98"/></linearGradient>
      <linearGradient id="chc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#cfe0ea" stop-opacity=".9"/><stop offset="1" stop-color="#fff7e6"/></linearGradient>
      <radialGradient id="chf" cx=".5" cy=".65" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ffe7a8"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
      ${links}<path d="M86 60h28l-4 8h-20z" fill="url(#chg)"/><ellipse cx="100" cy="72" rx="34" ry="6" fill="none" stroke="url(#chg)" stroke-width="2.4"/>
      ${Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI, x = 100 - Math.cos(a) * 34, y = 72 + Math.sin(a) * 6; return `<path d="M${x} ${y}v6l-1.8 3.4 1.8 5 1.8-5-1.8-3.4" fill="url(#chc)" stroke="#e7eef3" stroke-width=".4"/>`; }).join('')}
      ${back.map(([x, y]) => arm(x, y, 1) + cup(x, y, 1)).join('')}
      <path d="M97 66h6v18c6 4 8 10 3 15 7 5 9 15 3 22 6 6 7 18-2 25 4 4 4 10-7 14-11-4-11-10-7-14-9-7-8-19-2-25-6-7-4-17 3-22-5-5-3-11 3-15z" fill="url(#chg)"/><path d="M99 70v76" stroke="#fff3d6" stroke-width="1" opacity=".55"/>
      ${swag([34, 132], [100, 140], 22)}${swag([100, 140], [166, 132], 22)}${swag([34, 132], [166, 132], 44)}
      ${front.map(([x, y]) => arm(x, y, 0) + cup(x, y, 0)).join('')}
      <ellipse cx="100" cy="158" rx="46" ry="7" fill="none" stroke="url(#chg)" stroke-width="2"/>${drops}
      <path d="M100 168v16" stroke="url(#chg)" stroke-width="1.6"/><circle cx="100" cy="190" r="6.5" fill="url(#chc)" stroke="#e7eef3" stroke-width=".6"/><path d="M100 196l-4 8 4 14 4-14z" fill="url(#chc)" stroke="#e7eef3" stroke-width=".5"/>
    </svg>${[[17, 51], [31, 45], [50, 43], [69, 45], [83, 51], [50, 56], [40, 70], [60, 72], [50, 92]].map(([x, y], i) => `<i class="chsp" style="left:${x}%;top:${y}%;--d:${(i * 0.7) % 4}s"></i>`).join('')}${occOrnaments()}</div>`;
  }

  const arrowSvg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="${d}"/></svg>`;
  // CSP satır içi olaylara izin vermez: data-fb'li görsel yüklenemezse büyük sürüme geç
  document.addEventListener('error', (e) => { const im = e.target; if (im && im.tagName === 'IMG' && im.dataset.fb && im.src.indexOf(im.dataset.fb) < 0) { im.src = im.dataset.fb; delete im.dataset.fb; } }, true);
  function home() {
    title('');
    const h = S().hero || {}, hT = h.title?.[lang] || t('heroT'), hP = h.text?.[lang] || t('heroP');
    const dark = document.documentElement.dataset.mode === 'dark';
    heroDark = !!h.image; // fotoğraflı hero her zaman koyu; tilki hero'su moda göre (gece ormanı / karlı sabah)
    const smallOf = (f) => String(f).replace(/\.(webp|jpg|png)$/, '-s.$1'), DEC = S().decor || {}, edImg = (k) => (DEC.ed || {})[k];
    // açılış: yönetimden seçilen 1–3 büyük fotoğraf (yavaşça birbirine geçer); yoksa hero görseli ya da ilk ürün fotoğrafı
    const vbg = (occ() && (DEC.occ || {})[occ().id]) || (DEC.hero || {}).vit; // özel gün açıkken o güne ait fotoğraf
    const heroImgs = ['a', 'b', 'c'].map((k) => (DEC.hero || {})[k]).filter(Boolean);
    if (!heroImgs.length) { const pf = h.image || C.products.find((p) => p.images.length && !isCut(p.images[0]))?.images[0]; if (pf) heroImgs.push(pf); }
    heroDark = true;
    const featured = [...C.products.filter((p) => p.is_new), ...C.products.filter((p) => !p.is_new)].slice(0, 10);
    const oc = occ(), occPicks = occPicksOf();
    // salon kutusu: o salona gerçekten uyan fotoğraflı ürün (deri galerisinde deri, aksesuarda etol/şapka/çanta); yoksa çizim
    // yönetimden seçilen vitrin görseli (stok fotoğraf) ürün gibi davranır: tek fotoğraf, küçük sürümüyle
    const decoP = (g, k) => { const f = (S().decor?.[g] || {})[k]; return f ? { id: '', type: 'coat', texture: 'fur', color: '#6b4a36', images: [f], thumbs: [f.replace(/\.(webp|jpg|png)$/, '-s.$1')], i18n: {} } : null; };
    const photoFirst = (a) => a.find((p) => p.images.length && !isCut(p.images[0])) || a.find((p) => p.images.length) || a[0];
    const inS = (id, ok) => C.products.filter((p) => inSalon(p, id) && ok(p));
    const salonRep = {
      mink: decoP('salon', 'mink') || photoFirst(inS('mink', (p) => p.texture !== 'leather')) || null,
      leather: decoP('salon', 'leather') || photoFirst(inS('leather', (p) => p.texture === 'leather')) || null,
      accessories: decoP('salon', 'accessories') || photoFirst(inS('accessories', (p) => PED.includes(p.type) || p.type === 'stole')) || null,
      new: decoP('salon', 'new') || photoFirst(inS('new', () => true)) || null,
    };
    // malzeme kartı: yalnız o malzemeden ürün (malzeme ya da ad alanında geçen); dekupe öncelikli; hiç yoksa o malzemenin çizimi
    const matText = (p) => `${p.i18n.tr?.mat || ''} ${p.i18n.en?.mat || ''} ${p.i18n.tr?.name || p.tr_name || ''}`;
    const matRep = (rx, tex, used) => { const m = C.products.filter((p) => !used.includes(p) && (tex !== 'leather' || p.texture === 'leather') && rx.test(matText(p))); return m.find((p) => p.images.length && isCut(p.images[0])) || m.find((p) => p.images.length) || m[0] || null; };
    const mUsed = [], mPick = (rx, tex, fb) => { const p = matRep(rx, tex, mUsed); if (!p) return fb; mUsed.push(p); return p; };
    const mats = [
      ['mink', decoP('mat', 'mink') || mPick(/vizon|mink/i, 'fur', null), href('salon/mink')],
      ['fox', decoP('mat', 'fox') || mPick(/tilki|fox/i, 'fur', null), href('shop') + '?q=' + encodeURIComponent(t('mat_fox_t'))],
      ['leather', decoP('mat', 'leather') || mPick(/kuzu|deri|nappa|süet|leather|suede/i, 'leather', null), href('salon/leather')],
    ];
    const trust = SHOW() ? [['shT1', 'shP1'], ['shT2', 'shP2'], ['shT3', 'shP3'], ['shT4', 'shP4']] : [['trust1t', 'trust1p'], ddp() ? ['trust2t', 'trust2p'] : ['trust2tb', 'trust2pb'], ['trust3t', 'trust3p'], ['trust4t', 'trust4p']];
    const media = (p) => (p && p.images[0] ? (isCut(p.images[0]) ? art(p) : `<img class="full" src="/uploads/${esc(thumb(p, 0))}" alt="" loading="lazy" decoding="async">`) : ''); // çizim yok: görsel yoksa boş zemin
    const st = S().store;
    // 1. hero: 360° dönen askı vitrini (admin > ürün > "Ana vitrinde"); yetmezse yeni ve diğer parçalarla tamamlanır
    // dönen vitrin askısında yalnız dekupe (arka planı temizlenmiş) parçalar; hiç yoksa eski davranış
    const cutOk = (p) => p.images.length && isCut(p.images[0]);
    let vit = C.products.filter((p) => p.featured && cutOk(p));
    if (vit.length < 5) vit = [...vit, ...C.products.filter((p) => !p.featured && cutOk(p))];
    if (!vit.length) { vit = C.products.filter((p) => p.featured); if (vit.length < 5) vit = [...vit, ...C.products.filter((p) => !p.featured && p.is_new), ...C.products.filter((p) => !p.featured && !p.is_new)].slice(0, Math.max(5, vit.length)); }
    vit = vit.slice(0, 10);
    const counts = Object.fromEntries(SALON_IDS.map((id) => [id, C.products.filter((p) => inSalon(p, id)).length]));
    V.innerHTML = `
      <div class="heroes" id="heroes" role="region" aria-roledescription="carousel" aria-label="${esc(t('vitrinH'))}"><div class="htrack">
      <h1 class="vh">${t('homeH1')}</h1>
      <section class="hero vitrin${vbg ? ' hasbg' : ''}" id="vitrin" aria-labelledby="vtH">${vbg ? `<span class="vtbg" aria-hidden="true"><img src="/uploads/${esc(vbg)}" srcset="/uploads/${esc(smallOf(vbg))} 640w, /uploads/${esc(vbg)} 1800w" sizes="100vw" alt="" fetchpriority="high" decoding="async"></span>` : ''}
        <div class="vtxt${oc ? ' occhero' : ''}"><p class="caps eb">${oc ? `<span class="occico" aria-hidden="true">${ORN[oc.id](ORNC[oc.id][0])}</span>${t('occName_' + oc.id)}` : t('vitrinEb')}</p><h2 id="vtH" class="vth"><span class="ln"><span>${esc(oc?.heroTitle?.[lang] || '') || t('vitrinH')}</span></span></h2><p class="lead">${esc(oc?.heroText?.[lang] || '') || t('vitrinP')}</p>
          <div class="vinfo" id="vinfo" aria-live="polite"></div></div>
        <div class="tt" id="tt" role="region" aria-roledescription="carousel" aria-label="${esc(t('vitrinH'))}">
          <span class="ttniche" aria-hidden="true"><i></i></span><svg class="ttch ttchb" aria-hidden="true"></svg><span class="ttspot" aria-hidden="true"></span>${chandelier()}
          <span class="ttpool" aria-hidden="true"></span>
          <a class="ttlook" id="ttLook" href="#"><span>${t('inspect')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
          <p class="tthint" aria-hidden="true"><svg viewBox="0 0 40 14"><path d="M6 7h28M10 3L6 7l4 4M30 3l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t('dragHint')}</p>
          <svg class="ttch ttchf" aria-hidden="true"></svg><div class="ttstage"><span class="ttring" aria-hidden="true">${occRing()}</span><span class="ttshade" aria-hidden="true"></span>${vit.map((p, i) => `<a class="tti${pieceCls(p)}" href="${href('p/' + p.slug)}" data-i="${i}" aria-label="${esc(L(p, 'name'))}"><span class="art">${art(p, 0, L(p, 'name'), false, i === 0)}</span></a>`).join('')}</div>
        </div>
        
        <nav class="vcats" aria-label="${esc(t('salonsH'))}"><a class="vall" href="${href('shop')}">${t('shopAll')} <small>${C.products.length}</small></a>${SALON_IDS.map((id) => `<a href="${href('salon/' + id)}"${counts[id] ? '' : ' class="soon"'}>${esc(salonName(id))} <small>${counts[id] || t('soonEb')}</small></a>`).join('')}</nav>
      </section>
      <section class="hero lux" aria-labelledby="heroT">
        <div class="lxs">${heroImgs.map((f, i) => `<img class="${i ? '' : 'on'}" src="/uploads/${esc(f)}" srcset="/uploads/${esc(smallOf(f))} 640w, /uploads/${esc(f)} 1800w" sizes="100vw" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('')}</div>
        <span class="lxshade" aria-hidden="true"></span>
        <div class="htxt lxt"><p class="caps eb">${t('season')} · İstanbul</p><h2 id="heroT"><span class="ln"><span>${esc(hT)}</span></span></h2><p class="lead">${esc(hP)}</p>
          <div class="row"><a class="btn light" href="${href('shop')}">${t('heroCta')}</a><a class="ulink lt" href="#salonlar">${t('salonsGo')}</a></div></div>
        ${heroImgs.length > 1 ? `<p class="lxdots" aria-hidden="true">${heroImgs.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</p>` : ''}
        <span class="scue" aria-hidden="true">${t('scroll')}</span>
      </section>
      </div>
      <button type="button" class="hside hprev">${arrowSvg('M15 5l-7 7 7 7')}<span class="hsl"></span></button><button type="button" class="hside hnext">${arrowSvg('M9 5l7 7-7 7')}<span class="hsl"></span></button>
      <p class="hdots" aria-hidden="true"><i></i><i></i></p>
      <div class="htabs" role="tablist"><button type="button" role="tab" data-h="0"></button><button type="button" role="tab" data-h="1"></button><i class="hbar" aria-hidden="true"></i></div>
      </div>
      <section class="tilesec sl4" id="salonlar" aria-labelledby="slH"><h2 id="slH" class="vh">${t('salonsH')}</h2><div class="sl4r">${SALON_IDS.map((id, i) => { const soon = !salonList(id).length; return `<a class="sl4p${i ? '' : ' on'}${soon ? ' soon' : ''}" style="--i:${i}" data-k="${i}" data-salon="${id}" href="${href('salon/' + id)}"><span class="sl4f">${media(salonRep[id])}</span><span class="sl4n" aria-hidden="true">0${i + 1}</span><span class="sl4v" aria-hidden="true">${esc(salonName(id))}</span><span class="sl4c"><span class="sl4no" aria-hidden="true">0${i + 1} <i></i> 0${SALON_IDS.length}</span><h3>${esc(salonName(id))}</h3><p>${esc(salonNote(id))}</p><span class="ulink">${soon ? t('soonEb') : t('shopNow')}</span></span><i class="sl4bar" aria-hidden="true"></i></a>`; }).join('')}</div><span class="sl4cur" aria-hidden="true"></span></section>
      ${oc && occPicks.length ? `<section class="band occsec" aria-labelledby="ocH"><div class="wrap"><div class="shead"><div><p class="caps eb"><span class="occico" aria-hidden="true">${ORN[oc.id](ORNC[oc.id][1])}</span>${t('occName_' + oc.id)}</p><h2 id="ocH">${t('occStrip_' + oc.id)}</h2><p class="muted" style="margin:6px 0 0">${t('occStripP')}</p></div><div class="row" style="display:flex;gap:24px;align-items:center"><div class="arrows"><button type="button" id="oPrev" aria-label="${esc(t('prev'))}">${arrowSvg('M15 5l-7 7 7 7')}</button><button type="button" id="oNext" aria-label="${esc(t('next'))}">${arrowSvg('M9 5l7 7-7 7')}</button></div></div></div>
        <div class="carousel" id="ocar">${occPicks.map(cardHtml).join('')}</div></div></section>` : ''}
      <section class="fp featsec" aria-labelledby="fpH"><header class="fph"><div><p class="caps eb">${t('season')}</p><h2 id="fpH">${t('featured')}</h2></div>
        <div class="fpctl"><p class="fpno" aria-hidden="true"><b>01</b><span>/ ${String(featured.length).padStart(2, '0')}</span></p><div class="fparr"><button type="button" id="cPrev" aria-label="${esc(t('prev'))}">${arrowSvg('M15 5l-7 7 7 7')}</button><button type="button" id="cNext" aria-label="${esc(t('next'))}">${arrowSvg('M9 5l7 7-7 7')}</button></div><a class="ulink" href="${href('shop')}">${t('viewAll')}</a></div></header>
        <div class="fprail" id="car">${featured.map(cardHtml).join('')}</div>
        <div class="fpbar" aria-hidden="true"><i></i></div></section>
      ${(() => { const sim = [1, 2, 3, 4].map((i) => edImg('step' + i) || [edImg('craft1'), edImg('craft2'), edImg('story'), edImg('appt')][i - 1]).map((f, i, arr) => f || arr.find(Boolean));
        return `<section class="tl" id="tale" aria-labelledby="taleH"><div class="tlst"><div class="tltrack">
          <div class="tlin"><p class="caps eb">${t('taleEb')}</p><h2 id="taleH">${t('taleH')}</h2><p class="tlhint" aria-hidden="true"><span>${t('scroll')}</span><i></i></p></div>
          ${[1, 2, 3, 4].map((i) => `<article class="tlc" data-k="${i - 1}"><span class="tlnum" aria-hidden="true">0${i}</span><figure class="tlf">${sim[i - 1] ? `<img src="/uploads/${esc(smallOf(sim[i - 1]))}" srcset="/uploads/${esc(smallOf(sim[i - 1]))} 640w, /uploads/${esc(sim[i - 1])} 1800w" sizes="(max-width: 860px) 80vw, 34vw" alt="" loading="lazy" decoding="async">` : ''}</figure><div class="tltx"><p class="caps">0${i} / 04</p><h3>${t('tale' + i + 't')}</h3><p>${t('taleL' + i)}</p></div></article>`).join('')}
          <div class="tlend"><p class="caps eb">Vizyon Pelle · ${t('istanbulCity')}</p><a class="btn" href="${href('shop')}">${t('heroCta')}</a></div>
        </div><div class="tlbar" aria-hidden="true"><i></i></div></div></section>`; })()}
      <section class="mf" aria-label="${esc(t('craftQ'))}"><div class="mfst"><p class="caps mfeb">Vizyon Pelle · ${t('istanbulCity')}</p><blockquote class="mfq" aria-hidden="true">${t('craftQ').split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')}</blockquote>
        <svg class="mfstitch" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path class="mfthread" d="M0 30 C150 6 300 54 450 30 S750 6 900 30 S1100 54 1200 30"/><path class="mfdash" d="M0 30 C150 6 300 54 450 30 S750 6 900 30 S1100 54 1200 30"/></svg>
        <p class="mfsig">${t('fTag')}</p></div></section>
      <section class="mtl" aria-labelledby="matH"><div class="mtlw">
        <header class="mtlh"><p class="caps eb">${t('matEb')}</p><h2 id="matH">${t('materialsH')}</h2><p class="muted">${t('matLead')}</p></header>
        <div class="mtls" aria-hidden="true">${mats.map(([k, p], i) => { const f = p?.images?.[0]; return `<span class="mtli${i ? '' : ' on'}${f && isCut(f) ? ' cut' : ''}" data-k="${i}"${f ? ` data-hi="/uploads/${esc(f)}"` : ''}>${f ? `<img src="/uploads/${esc(smallOf(f))}" srcset="/uploads/${esc(smallOf(f))} 640w, /uploads/${esc(f)} 1800w" sizes="(max-width: 860px) 100vw, 52vw" alt="" loading="lazy" decoding="async">` : ''}</span>`; }).join('')}<span class="mtlz"></span><span class="mtlhint"><i></i><span class="hf">${t('mtlHint')}</span><span class="ht">${t('mtlTap')}</span></span><span class="mtlno"><b>01</b> / 0${mats.length}</span></div>
        <ol class="mtll">${mats.map(([k, , link], i) => `<li${i ? '' : ' class="on"'} data-k="${i}"><a href="${esc(link)}"><span class="n">0${i + 1}</span><span class="t"><b>${t('mat_' + k + '_t')}</b><span class="d"><span><span class="dp">${t('mat_' + k + '_p')}</span><span class="ulink">${t('shopNow')}</span></span></span></span></a></li>`).join('')}</ol>
      </div></section>
      ${edImg('duo1') ? `<section class="ist${edImg('duo2') ? '' : ' solo'}" aria-labelledby="duoH"><div class="istst">
        <figure class="ist1"><img src="/uploads/${esc(smallOf(edImg('duo1')))}" srcset="/uploads/${esc(smallOf(edImg('duo1')))} 640w, /uploads/${esc(edImg('duo1'))} 1800w" sizes="100vw" alt="" loading="lazy" decoding="async"></figure>
        <span class="istbig" aria-hidden="true">${t('istanbulCity')}</span>
        ${edImg('duo2') ? `<figure class="ist2"><img src="/uploads/${esc(smallOf(edImg('duo2')))}" srcset="/uploads/${esc(smallOf(edImg('duo2')))} 640w, /uploads/${esc(edImg('duo2'))} 1800w" sizes="(max-width: 860px) 56vw, 24vw" alt="" loading="lazy" decoding="async"></figure>` : ''}
        <span class="iststamp" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="istc" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs><circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width=".8"/><circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" stroke-width=".8"/><text font-size="9.4" letter-spacing="2.6"><textPath href="#istc">VİZYON PELLE · İSTANBUL · ATELIER ·</textPath></text><image href="/assets/vp-mark-gold.webp" x="35" y="35" width="50" height="50"/></svg></span>
        <div class="isttx"><p class="caps eb">41°00′N · 28°58′E</p><h2 id="duoH">${t('duoH')}</h2><p class="istp">${t('duoP')}</p><a class="btn light" href="${href('shop')}">${t('heroCta')}</a></div>
      </div></section>` : ''}
      ${igHtml()}
      ${(() => { const im = [1, 2, 3].map((i) => edImg('svc' + i) || [edImg('step2'), edImg('craft2'), edImg('step3')][i - 1]); const wa = `https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}`;
        return `<section class="arsec" aria-labelledby="svcH"><header class="arh"><p class="caps eb">${t('service')}</p><h2 id="svcH">${t('storyH')}</h2></header>
          <div class="arr">${[1, 2, 3].map((i) => `<a class="arc" style="--i:${i - 1}" href="${wa}" target="_blank" rel="noopener"><span class="arf"><span class="arw">${im[i - 1] ? `<img src="/uploads/${esc(smallOf(im[i - 1]))}" srcset="/uploads/${esc(smallOf(im[i - 1]))} 640w, /uploads/${esc(im[i - 1])} 1800w" sizes="(max-width: 860px) 78vw, 30vw" alt="" loading="lazy" decoding="async">` : ''}</span><svg class="arline" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M6 140V50a44 44 0 0 1 88 0v90" pathLength="1"/></svg><span class="arn">0${i}</span></span><span class="artx"><h3>${t('s' + i + 't')}</h3><span class="arp">${t('s' + i + 'p')}</span><span class="ulink">${t('waAsk')}</span></span></a>`).join('')}</div></section>`; })()}
      <section class="ap3" aria-labelledby="apH">
        <div class="ap3bg" aria-hidden="true">${edImg('appt') ? `<img src="/uploads/${esc(smallOf(edImg('appt')))}" srcset="/uploads/${esc(smallOf(edImg('appt')))} 640w, /uploads/${esc(edImg('appt'))} 1800w" sizes="100vw" alt="" loading="lazy" decoding="async">` : ''}</div>
        <span class="ap3live"><i aria-hidden="true"></i>${t('apptLive')}</span>
        <div class="ap3card"><span class="ap3seal" aria-hidden="true"><img src="/assets/vp-mark-seal.webp" alt="" width="60" height="60" decoding="async"></span>
          <p class="caps ap3eb">${t('service')}</p><h2 id="apH">${t('apptH')}</h2><p class="ap3p">${t('apptP')}</p>
          <ol class="ap3s">${[1, 2, 3].map((i) => `<li><b>0${i}</b><strong>${t('a2s' + i + 't')}</strong><span>${t('a2s' + i + 'p')}</span></li>`).join('')}</ol>
          <div class="ap3cta"><a class="btn" href="https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${waIcon}<span>${t('apptCta')}</span></a><a class="ulink" href="${mapsUrl(st.address)}" target="_blank" rel="noopener">${t('directions')}</a></div>
          <p class="ap3addr"><span>${esc(st.address)}</span>${hoursHtml(st)}</p>
        </div>
      </section>
      `;
    const ocar = $('#ocar'); if (ocar) { const os = () => ocar.clientWidth * 0.8; $('#oPrev').onclick = () => ocar.scrollBy({ left: -os(), behavior: 'smooth' }); $('#oNext').onclick = () => ocar.scrollBy({ left: os(), behavior: 'smooth' }); }
    const car = $('#car'), step = () => { const c = car.children[1] || car.children[0]; return c ? c.getBoundingClientRect().width + 18 : car.clientWidth * 0.8; };
    $('#cPrev').onclick = () => car.scrollBy({ left: -step(), behavior: RM ? 'auto' : 'smooth' });
    $('#cNext').onclick = () => car.scrollBy({ left: step(), behavior: RM ? 'auto' : 'smooth' });
    // Seçili parçalar: ilerleme çizgisi, kaçıncı parça, masaüstünde fareyle sürükleme ve "Sürükleyin" imleci
    { const fp = $('.fp'), bar = $('.fpbar i', fp || V), no = $('.fpno b', fp || V), cur = $('.fpcur', fp || V); if (fp && car) { let raf = 0;
        const fit = () => { car.style.setProperty('--rh', car.clientHeight + 'px'); }; fit(); addEventListener('resize', fit);
        const upd = () => { raf = 0; const max = Math.max(1, car.scrollWidth - car.clientWidth), r = car.clientWidth / car.scrollWidth; if (bar) { bar.style.width = (r * 100).toFixed(2) + '%'; bar.style.transform = `translateX(${((car.scrollLeft / max) * (1 / r - 1) * 100).toFixed(2)}%)`; } const x0 = car.getBoundingClientRect().left; let k = 0; [...car.children].forEach((c, i) => { if (c.getBoundingClientRect().left - x0 < 24) k = i; }); if (car.scrollLeft >= max - 4) k = car.children.length - 1; if (no) no.textContent = String(k + 1).padStart(2, '0'); };
        car.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); addEventListener('resize', upd); upd();
        if (matchMedia('(hover:hover) and (pointer:fine)').matches) { let sx = 0, sl = 0, down = false, moved = false;
          car.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = car.scrollLeft; });
          addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) { moved = true; car.classList.add('drag'); } if (moved) car.scrollLeft = sl - dx; }, { passive: true });
          addEventListener('pointerup', () => { if (!down) return; down = false; car.classList.remove('drag'); });
          car.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
          car.addEventListener('dragstart', (e) => e.preventDefault()); }
      } }
    // showroom ekrana yaklaşınca kurulur (ilk açılışı yavaşlatmaz)
    // oklar salonun sonuna gelince bir sonraki salona geçer (sekmeler de güncellenir)
    // mobil atölye altı: kaçıncı parça (çizgi dolar) ve bu salonun tümüne bağlantı
    let heroIO = null;
    { const hz = $('.heroes'); if (hz) { const io = new IntersectionObserver(([en]) => document.body.classList.toggle('hero-in', en.intersectionRatio > 0.45), { threshold: [0, 0.45, 1] }); io.observe(hz); heroIO = io; } }
    const rooms = [];
    // iki hero yan yana: sağ/sol tuşlarıyla geçilir (vitrin ↔ tilki)
    {
      const hs = $('#heroes'), tr = $('.htrack', hs), n = $$('.htrack>.hero', hs).length, names = [t('vitrinH'), t('heroTab')];
      let cur = 0;
      const show = (i) => {
        cur = (i + n) % n; tr.style.transform = `translateX(${-cur * 100}%)`;
        const pn = names[(cur - 1 + n) % n], nn = names[(cur + 1) % n];
        $('.hprev', hs).setAttribute('aria-label', t('prevHero', { name: pn })); $('.hprev .hsl', hs).textContent = pn;
        $('.hnext', hs).setAttribute('aria-label', t('nextHero', { name: nn })); $('.hnext .hsl', hs).textContent = nn;
        $$('.hdots i', hs).forEach((d, k) => d.classList.toggle('on', k === cur));
        $$('.htabs [data-h]', hs).forEach((d, k) => { d.setAttribute('aria-selected', k === cur); d.textContent = names[k]; }); hs.style.setProperty('--hk', cur);
        $$('.htrack>.hero', hs).forEach((h, k) => h.toggleAttribute('inert', k !== cur)); hs.dataset.cur = cur; { const hh = $$('.htrack>.hero', hs)[cur]; heroDark = !!hh && (hh.classList.contains('lux') || hh.classList.contains('hasbg')); } updateMast();
      };
      $('.hprev', hs).onclick = () => { show(cur - 1); }; $('.hnext', hs).onclick = () => { show(cur + 1); };
      // mobil: parmakla sağa/sola kaydırınca hero değişir (askı vitrini kendi sürüklemesini kullanır)
      let sx = 0, sy = 0, st0 = 0;
      $('.htabs', hs).onclick = (e) => { const b = e.target.closest('[data-h]'); if (b && +b.dataset.h !== cur) { show(+b.dataset.h); } };
      // parmağı takip eden kaydırma: iz sürerken vitrin parmakla birlikte kayar, bırakınca hıza ve mesafeye göre yerine oturur
      let lock = 0, lastX = 0, lastT = 0, vx = 0;
      hs.addEventListener('touchstart', (e) => { if (e.target.closest('.ttstage,.vcats,.foxbox,button,a,.htabs')) { st0 = 0; return; } const t0 = e.touches[0]; sx = lastX = t0.clientX; sy = t0.clientY; st0 = lastT = performance.now(); lock = 0; vx = 0; }, { passive: true });
      hs.addEventListener('touchmove', (e) => {
        if (!st0) return; const t1 = e.touches[0], dx = t1.clientX - sx, dy = t1.clientY - sy;
        if (!lock) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; lock = Math.abs(dx) > Math.abs(dy) ? 1 : -1; if (lock === 1) hs.classList.add('drag'); }
        if (lock !== 1) return;
        const now = performance.now(); vx = (t1.clientX - lastX) / Math.max(1, now - lastT); lastX = t1.clientX; lastT = now;
        const edge = (cur === 0 && dx > 0) || (cur === n - 1 && dx < 0), d = edge ? dx * 0.3 : dx; // uçlarda lastik gibi direnç
        tr.style.transform = `translateX(calc(${-cur * 100}% + ${d}px))`; hs.style.setProperty('--hd', (d / hs.clientWidth).toFixed(3));
      }, { passive: true });
      hs.addEventListener('touchend', (e) => {
        if (!st0) return; st0 = 0; hs.classList.remove('drag'); hs.style.removeProperty('--hd'); if (lock !== 1) return;
        const dx = e.changedTouches[0].clientX - sx, go = Math.abs(dx) > hs.clientWidth * 0.22 || Math.abs(vx) > 0.45, dir = dx < 0 ? 1 : -1, next = cur + dir;
        if (go && next >= 0 && next < n) { show(next); } else show(cur);
      }, { passive: true });
      show(0);
    }
    // açılış fotoğrafları yavaşça birbirine geçer (hareketi azalt açıksa sabit)
    let lxT = 0;
    { const im = $$('.lux .lxs img'), dots = $$('.lux .lxdots i'); let k = 0; if (im.length > 1 && !RM) lxT = setInterval(() => { if (document.hidden) return; im[k].classList.remove('on'); dots[k]?.classList.remove('on'); k = (k + 1) % im.length; im[k].classList.add('on'); dots[k]?.classList.add('on'); }, 6500); }
    { const hz = $('.heroes'); if (hz) { const io = new IntersectionObserver(([e]) => document.body.classList.toggle('hero-in', e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] }); io.observe(hz); rooms.push({ stop() { io.disconnect(); document.body.classList.remove('hero-in'); } }); } } // telefonda hero ekrandayken yüzen düğmeler hero düğmeleriyle çakışmasın
    { const ap = $('.ap3'); if (ap) { const io = new IntersectionObserver(([e]) => document.body.classList.toggle('ap-in', e.isIntersecting), { threshold: 0.25 }); io.observe(ap); rooms.push({ stop() { io.disconnect(); document.body.classList.remove('ap-in'); } }); } } // telefonda randevu bölümündeyken yüzen düğmeler CTA'yı örtmez
    // Salonlar — dört kapı: biri açılır, diğerleri dikey isimli şeritlere iner; ilerleme çizgisi dolunca sıradaki açılır
    { const r = $('.sl4r', V); if (r) { const ps = $$('.sl4p', r), cur = $('.sl4cur', V), FINE = matchMedia('(hover:hover) and (pointer:fine)'), WIDE = matchMedia('(min-width:861px)'); let k = 0;
        const set = (j) => { k = j; ps.forEach((p, q) => p.classList.toggle('on', q === j)); };
        const hold = (on) => r.classList.toggle('hold', on);
        ps.forEach((p, j) => {
          $('.sl4bar', p).addEventListener('animationend', () => { if (!r.classList.contains('hold')) set((j + 1) % ps.length); });
          p.addEventListener('mouseenter', () => { if (FINE.matches && WIDE.matches) { hold(true); set(j); if (cur) cur.textContent = $('.ulink', p).textContent; } });
          p.addEventListener('click', (e) => { if (!p.classList.contains('on')) { e.preventDefault(); r.classList.add('touched'); hold(true); set(j); } });
          p.addEventListener('focus', () => { hold(true); set(j); });
        });
        r.addEventListener('mouseleave', () => { if (!r.classList.contains('touched')) hold(false); cur?.classList.remove('on'); });
        if (cur && FINE.matches) { r.addEventListener('pointermove', (e) => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; cur.classList.add('on'); }, { passive: true }); }
        if (!RM && 'IntersectionObserver' in window) { r.classList.add('pre'); const io = new IntersectionObserver(([e]) => { r.classList.toggle('vis', e.isIntersecting); if (e.isIntersecting) r.classList.add('seen'); }, { threshold: 0.3 }); io.observe(r); rooms.push({ stop() { io.disconnect(); } }); }
      } }
    // Malzemelerimiz — doku sahnesi: daire açılarak geçiş, masaüstünde büyüteç, telefonda dokununca yakınlaşma, kaydırarak geçiş
    { const sec = $('.mtl', V), stg = $('.mtls', sec || V); if (sec && stg) {
        const its = $$('.mtli', stg), lis = $$('.mtll li', sec), no = $('.mtlno b', stg), lz = $('.mtlz', stg), FINE = matchMedia('(hover:hover) and (pointer:fine)');
        let k = 0, user = false, vis = false;
        const go = (j, cx = '50%', cy = '50%') => { if (j === k) return; stg.classList.remove('zoom'); its.forEach((m, q) => { m.classList.toggle('prev', q === k); if (q === j) { m.style.setProperty('--cx', cx); m.style.setProperty('--cy', cy); } m.classList.remove('on'); }); void stg.offsetWidth; its[j].classList.add('on'); lis.forEach((l, q) => l.classList.toggle('on', q === j)); if (no) no.textContent = '0' + (j + 1); k = j; };
        lis.forEach((l, j) => {
          const fromRow = () => { const a = stg.getBoundingClientRect(), b = l.getBoundingClientRect(); const wide = a.right < b.left; return wide ? ['100%', Math.max(0, Math.min(100, ((b.top + b.height / 2 - a.top) / a.height) * 100)) + '%'] : ['50%', '100%']; };
          l.addEventListener('mouseenter', () => { if (FINE.matches) { user = true; go(j, ...fromRow()); } });
          $('a', l).addEventListener('click', (e) => { if (j !== k) { e.preventDefault(); user = true; go(j, ...fromRow()); } });
          $('a', l).addEventListener('focus', () => { user = true; go(j, ...fromRow()); });
        });
        const auto = setInterval(() => { if (vis && !user && !document.hidden && !RM) go((k + 1) % its.length, (20 + Math.random() * 60) + '%', (20 + Math.random() * 60) + '%'); }, 5200);
        const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) sec.classList.add('in'); }, { threshold: 0.2 }); io.observe(sec);
        // büyüteç: görselin gerçek kadrajına göre (cover/contain) yüksek çözünürlüklü dosyadan
        const lens = (e) => { const m = its[k], im = $('img', m); if (!im || !im.naturalWidth || !lz) return; const R = stg.getBoundingClientRect(), x = e.clientX - R.left, y = e.clientY - R.top, W = R.width, H = R.height, nw = im.naturalWidth, nh = im.naturalHeight; const cut = m.classList.contains('cut'); const sc = cut ? Math.min(W / nw, H / nh) : Math.max(W / nw, H / nh), dw = nw * sc, dh = nh * sc, ox = (W - dw) / 2, oy = (H - dh) / 2, Z = 2.6, D = lz.offsetWidth / 2;
          if (lz.dataset.k !== String(k)) { lz.dataset.k = k; lz.style.backgroundImage = `url("${m.dataset.hi}")`; }
          lz.style.backgroundSize = `${dw * Z}px ${dh * Z}px`; lz.style.backgroundPosition = `${-((x - ox) * Z - D)}px ${-((y - oy) * Z - D)}px`; lz.style.transform = `translate(${x - D}px,${y - D}px)`; };
        stg.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { user = true; lens(e); } }, { passive: true });
        // telefon: dokun → yakınlaş / uzaklaş; sağa-sola kaydır → diğer malzeme
        let sx = 0, sy = 0, moved = false;
        stg.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false; }, { passive: true });
        stg.addEventListener('touchmove', (e) => { if (Math.abs(e.touches[0].clientX - sx) > 12 || Math.abs(e.touches[0].clientY - sy) > 12) moved = true; }, { passive: true });
        stg.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; user = true; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { go((k + (dx < 0 ? 1 : its.length - 1)) % its.length, dx < 0 ? '100%' : '0%', '50%'); } else if (!moved) { const R = stg.getBoundingClientRect(); its[k].style.setProperty('--zx', ((sx - R.left) / R.width * 100) + '%'); its[k].style.setProperty('--zy', ((sy - R.top) / R.height * 100) + '%'); stg.classList.toggle('zoom'); } }, { passive: true });
        rooms.push({ stop() { clearInterval(auto); io.disconnect(); } });
      } }
    // İstanbul'dan, size — masaüstünde kaydırdıkça tam ekran fotoğraf bir pencereye küçülür, ikinci kart yerine oturur, damga döner
    { const sc = $('.ist', V); if (sc) { let raf = 0; const NARROW = matchMedia('(max-width:860px)'); // web ve mobil: kaydırmaya bağlı aynı sahne
        const upd = () => { raf = 0; if (RM) { sc.style.removeProperty('--p'); sc.style.removeProperty('--q'); return; }
          if (!NARROW.matches) { const f = sc.firstElementChild?.firstElementChild; if (f?._w) { f._w = 0; f.removeAttribute('style'); f.firstElementChild?.removeAttribute('style'); } } const r = sc.getBoundingClientRect(), tot = Math.max(1, r.height - innerHeight), p = Math.max(0, Math.min(1, (-r.top / tot) * 1.3)); sc.style.setProperty('--p', p.toFixed(4)); sc.style.setProperty('--q', Math.max(0, Math.min(1, (p - 0.3) / 0.6)).toFixed(4));
          if (NARROW.matches) { // mobil: çerçeve clip-path yerine yalnız transform ile (GPU'da, yeniden boyama yok)
            const st = sc.firstElementChild, f = st.firstElementChild, im = f.firstElementChild, W = st.clientWidth, H = st.clientHeight;
            const LAND = matchMedia('(orientation:landscape) and (max-height:540px)').matches; // yatay telefon: çerçeve solda, metin sağda (alt alta dizince fotoğraf 60px'lik şeride iniyordu)
            const L = W * 0.055, T = LAND ? H * 0.08 : H * 0.04, CB = LAND ? T : Math.max(300, H * 0.4), bw = LAND ? W * 0.44 : W - 2 * L, bh = Math.max(60, H - T - CB);
            if (f._w !== W || f._h !== H) { f._w = W; f._h = H; Object.assign(f.style, { left: L + 'px', top: T + 'px', width: bw + 'px', height: bh + 'px' }); Object.assign(im.style, { width: W + 'px', height: H + 'px' }); }
            const sx = (W - p * (W - bw)) / bw, sy = (H - p * (H - bh)) / bh, tx = -L * (1 - p), ty = -T * (1 - p), z = 1.14 - p * 0.14;
            f.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sx.toFixed(5)},${sy.toFixed(5)})`;
            im.style.transform = `scale(${(1 / sx).toFixed(5)},${(1 / sy).toFixed(5)}) translate3d(${(-tx - L).toFixed(2)}px,${(-ty - T).toFixed(2)}px,0) translate(${W / 2}px,${H / 2}px) scale(${z.toFixed(4)}) translate(${-W / 2}px,${-H / 2}px)`;
          } };
        const on = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sc.classList.add('in'); io.disconnect(); } }, { threshold: 0.2 }); io.observe(sc);
        rooms.push({ stop() { removeEventListener('scroll', on); removeEventListener('resize', on); io.disconnect(); } }); } }
    // Özel randevu — davetiye: kart yatarak gelir, mühür basılır; masaüstünde imleçle hafif eğilir
    { const ap = $('.ap3', V), cd = $('.ap3card', ap || V); if (ap && cd) {
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ap.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 }); io.observe(ap);
        if (!RM && matchMedia('(hover:hover) and (pointer:fine)').matches) { ap.addEventListener('pointermove', (e) => { const r = ap.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5; cd.style.setProperty('--rx', (-dy * 5).toFixed(2) + 'deg'); cd.style.setProperty('--ry', (dx * 6).toFixed(2) + 'deg'); ap.style.setProperty('--bx', (dx * -18).toFixed(1) + 'px'); ap.style.setProperty('--by', (dy * -12).toFixed(1) + 'px'); }, { passive: true }); ap.addEventListener('pointerleave', () => { cd.style.setProperty('--rx', '0deg'); cd.style.setProperty('--ry', '0deg'); ap.style.setProperty('--bx', '0px'); ap.style.setProperty('--by', '0px'); }); }
        rooms.push({ stop() { io.disconnect(); } }); } }
    // Her manto elde kesilir — kaydırdıkça kelimeler sırayla koyulaşır, el dikişi çizgisi kendini çizer
    { const mf = $('.mf', V); if (mf) { const ws = $$('.mfq span', mf); let raf = 0;
        const upd = () => { raf = 0; const r = mf.getBoundingClientRect(), vh = innerHeight; const p = RM ? 1 : Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height * 0.75 + vh * 0.25))); mf.style.setProperty('--p', p.toFixed(4)); ws.forEach((w, i) => w.style.setProperty('--o', Math.max(0, Math.min(1, p * (ws.length + 2) - i)).toFixed(3))); };
        const on = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
        rooms.push({ stop() { removeEventListener('scroll', on); removeEventListener('resize', on); } }); } }
    // Bir manto nasıl doğar — dikey kaydırma yatay bir şeride dönüşür; bölümler yana akar
    { const tl = $('.tl', V), tr = $('.tltrack', tl || V), bar = $('.tlbar i', tl || V); if (tl && tr) { let raf = 0, over = 0;
        const size = () => { tl.classList.toggle('free', RM); if (RM) { tl.style.height = ''; return; } over = Math.max(0, tr.scrollWidth - tr.clientWidth); tl.style.height = `calc(100svh - var(--mh, 0px) + ${over}px)`; upd(); };
        const upd = () => { raf = 0; if (RM) return; const r = tl.getBoundingClientRect(), mh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mh')) || 0, tot = Math.max(1, r.height - (innerHeight - mh)); const p = Math.max(0, Math.min(1, (mh - r.top) / tot)); tr.style.transform = `translate3d(${(-p * over).toFixed(1)}px,0,0)`; if (bar) bar.style.transform = `scaleX(${p})`; tl.style.setProperty('--p', p.toFixed(4)); };
        const on = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', on, { passive: true }); addEventListener('resize', size); size(); $$('img', tr).forEach((m) => m.complete || m.addEventListener('load', size, { once: true }));
        const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)), { root: null, threshold: 0.55 }); $$('.tlc', tr).forEach((c) => io.observe(c));
        rooms.push({ stop() { removeEventListener('scroll', on); removeEventListener('resize', size); io.disconnect(); } }); } }
    // Atölye hizmetleri — kemerler: ekrana gelince alttan yükselir, altın kemer çizgisi çizilir; telefonda ortadaki kemer öne çıkar
    { const ar = $('.arsec', V); if (ar) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ar.classList.add('in'); io.disconnect(); } }, { threshold: 0.2 }); io.observe(ar);
        const row = $('.arr', ar), flow = () => { if (innerWidth > 860) return; const rr = row.getBoundingClientRect(), c = rr.left + rr.width / 2; $$('.arc', row).forEach((el) => { const r = el.getBoundingClientRect(); el.style.setProperty('--k', Math.min(1, Math.abs(r.left + r.width / 2 - c) / r.width).toFixed(3)); }); };
        const h = () => requestAnimationFrame(flow); row.addEventListener('scroll', h, { passive: true }); flow();
        rooms.push({ stop() { io.disconnect(); row.removeEventListener('scroll', h); } }); } }
    rooms.push(turntable(vit));
    if (window.VPFur && !occ()) rooms.push(VPFur.heroScene($('#vitrin'), { forest: false, density: MOB.matches ? 0.22 : 0.38 })); // sade: daha az süzülen tüy // özel gün açıksa yerini temanın süzülen parçaları alır // vitrinde süzülen tilki tüyleri
    // 2. hero: ekrana gelince tüylerden "VİZYON PELLE" yazılır, sonra yazı tilkiye dönüşür
    if ($('.foxhero') && window.VPFur) {
      const fh = $('.foxhero');
      rooms.push(lazy(fh, () => {
        const parts = [VPFur.heroScene(fh, { density: MOB.matches ? 0.45 : 1 })], fox = VPFur.foxPortrait($('#foxbox'), { hold: !RM }); parts.push(fox);
        // düğmelerin üzerine gelince tilki gülümser
        $$('.btn, .ulink', fh).forEach((b) => { b.addEventListener('pointerenter', () => fox.happy(true)); b.addEventListener('pointerleave', () => fox.happy(false)); b.addEventListener('focus', () => fox.happy(true)); b.addEventListener('blur', () => fox.happy(false)); });
        if (!RM) {
          const w = VPFur.introWrite(fh); parts.push(w);
          let done = false;
          const morph = () => { if (done) return; done = true; if (fox.ready && w.canMorph?.()) w.morph(fox.targets(w.count()), () => fox.release(), () => { fh.classList.add('fxdone'); w.stop(); }); else { fox.release(); w.leave(); fh.classList.add('fxdone'); } };
          setTimeout(() => (fox.ready ? morph() : addEventListener('vp-fox-ready', morph, { once: true })), 2700);
        }
        return { stop() { parts.forEach((x) => x?.stop?.()); } };
      }, '-25% 0px'));
    }
    // "Hikâyeyi geç": uzun kaydırmalı bölümü atlayıp bir sonraki bölüme iner
    const fur = null;
    return () => { clearInterval(lxT); rooms.forEach((r) => r?.stop()); fur?.stop(); heroIO?.disconnect(); document.body.classList.remove('hero-in'); };
  }
  /* ---------- 360° dönen askı vitrini (gerçek 3B) ----------
     Askılar yuvarlak bir rayın etrafında asılı; her parça rayın teğetine göre döner: öndeki bize bakar, yandakiler yana,
     arkadakiler arkaya bakar. Derinlik ve örtüşmeyi tarayıcının 3B motoru çözer (preserve-3d, ray da aynı uzayda).
     Tek sürükleme ya da kaydırma tam bir parça ilerletir. Öndeki parça spot ışığında; diğerleri gölgede.
     Yalnızca transform/opacity değişir (ekran kartında); dönüş bitince çizim durur. */
  function turntable(list) {
    const root = $('#tt'), stage = $('.ttstage', root), items = $$('.tti', stage), N = items.length, info = $('#vinfo'), ring = $('.ttring', stage), niche = $('.ttniche', root), chB = $('.ttchb', root), chF = $('.ttchf', root);
    let floorY = 0, floorFront = 0, sw = 0, sv = 0, lastRot = 0, swRaf = 0;
    // bilgi kartı ve "sürükleyerek çevirin": öndeki ürünün GÖRÜNEN alt kenarının hemen altına (kısa ceket ile uzun manto aynı değil)
    function placeInfo() {
      const fr = $('.tti.front', stage); if (!fr) return;
      const f = $('.cutfig img', fr) || $('svg', fr) || $('img', fr); if (!f) return;
      const r = root.getBoundingClientRect(), fb = f.getBoundingClientRect(), H = r.height;
      // Ürünün GERÇEK alt kenarı ölçülür (kısa ceket / uzun manto / geniş etol hepsi farklı):
      // dekupe: görselin saydam olmayan son satırı (measureCut); çizim: svg içeriğinin sınır kutusu.
      let bottom;
      if (f.tagName === 'IMG') {
        const ih = fb.height > 8 ? Math.min(fb.height, fb.width * 1.25) : fb.width * 1.25; // 4:5, kutunun üstüne yaslı
        const b = f.complete && f.naturalWidth ? measureCut(f) : null;
        bottom = fb.top + ih * (b ? b.by : 0.97);
      } else {
        let frac = 0.92;
        try { const vb = f.viewBox.baseVal, bb = f.getBBox(); if (vb && vb.height) { const sc = Math.min(fb.width / vb.width, fb.height / vb.height), off = /YMin/.test(f.getAttribute('preserveAspectRatio') || '') ? 0 : (fb.height - vb.height * sc) / 2; frac = (off + (bb.y + bb.height - vb.y) * sc) / fb.height; } } catch {}
        bottom = fb.top + fb.height * Math.min(1, frac);
      }
      bottom -= r.top;
      root.style.setProperty('--shy', `${Math.round(bottom)}px`); root.style.setProperty('--fyp', `${Math.round(bottom + 26)}px`); root.style.setProperty('--shw', `${Math.round(fb.width * 0.78)}px`); // ürünün altındaki gölge
      root.style.setProperty('--hinty', `${Math.round(Math.min(H - 30, Math.max(H * 0.3, bottom + 14, floorFront + 12)))}px`);
      return bottom;
    }
    addEventListener('resize', () => requestAnimationFrame(placeInfo));
    const look = $('#ttLook', root);
    $$('img', stage).forEach((im) => { if (!im.complete) im.addEventListener('load', () => { if (!root.classList.contains('spin') && im.closest('.tti.front')) placeInfo(); }, { once: true }); });
    if (!N) return null;
    const STEP = (Math.PI * 2) / N;
    let rot = 0, W = 0, H = 0, R = 0, cx = 0, hy = 0, raf = 0, auto = 0, hover = false, visible = true, front = -1, drag = null, moved = false;
    // Halka tavandan asılı: nişin tepesindeki pirinç göbekten halkaya dört zincir iner (arkadakiler ürünlerin arkasında, öndekiler önünde).
    let lastIw = 0, hemMeas = 0, floorMid = 0, floorW = 0;
    function chains(anchorY, rodTop) {
      // sade: avizenin altından halkanın merkezine inen tek ince pirinç çubuk (ürünlerin arkasında); tavanda küçük göbek
      const sr = root.getBoundingClientRect(), rr = ring.getBoundingClientRect();
      const ex = rr.left + rr.width / 2 - sr.left, ey = rr.top + rr.height / 2 - sr.top, rx = rr.width / 2, ry = rr.height / 2;
      const arc = (sweepFront) => sweepFront ? `M${(ex + rx).toFixed(1)} ${ey.toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(ex - rx).toFixed(1)} ${ey.toFixed(1)}` : `M${(ex - rx).toFixed(1)} ${ey.toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(ex + rx).toFixed(1)} ${ey.toFixed(1)}`;
      chB.setAttribute('viewBox', `0 0 ${W} ${H}`); chF.setAttribute('viewBox', `0 0 ${W} ${H}`);
      chB.innerHTML = `<path class="cnp" d="M${cx - 9} ${anchorY}h18l-4 4h-10Z"/><path class="rail" d="${arc(false)}"/>`;
      chF.innerHTML = `<path class="rail" d="${arc(true)}"/>`;
    }
    function fit() {
      W = root.clientWidth; H = root.clientHeight; const mob = W < 640;
      cx = W / 2;
      // tavan: header'ın alt kenarı (kök kutuya göre; header kutunun üstündeyse eksi olabilir)
      const hd = $('header.top'), hb = hd ? hd.getBoundingClientRect().bottom - root.getBoundingClientRect().top : 0;
      const chw = mob ? Math.max(96, Math.min(136, H * 0.21)) : Math.max(124, Math.min(230, H * 0.25));
      const chH = chw * 1.15, nTop = Math.max(hb, 0), top0 = nTop + (mob ? 12 : 28); // avizenin tepesi: ipin ucunda, header'dan biraz aşağıda
      const sizeFor = (y) => { let w = Math.min(W * (mob ? 0.78 : 0.44), H * (mob ? 0.62 : 0.9)); w = Math.max(90, Math.min(w, (H - y - (mob ? 50 : 6)) / (mob ? 1.3 : 0.98))); return w; };
      const ringAt = (y, w) => { R = Math.max(w * 1.05, Math.min(W * 0.3, w * (N > 6 ? 1.75 : 1.45))); if (mob) R = Math.min(R, (W - 56) / 2); hy = y; stage.style.perspective = `${mob ? Math.max(1500, W * 4.2) : Math.max(1900, W * 2.4)}px`; stage.style.perspectiveOrigin = `50% ${y - H * 0.42}px`; ring.style.cssText = `width:${R * 2}px;height:${R * 2}px;left:${cx - R}px;top:${y - R}px;transform:translateZ(${-R}px) rotateX(90deg)`; const rt = ring.getBoundingClientRect(), st = root.getBoundingClientRect(); return y - (rt.top - st.top); };
      // iki adım: halkanın perspektifteki derinliğini ölç, avize halkanın arka kenarının 14px üstünde bitsin
      const gp = mob ? 4 : 8;
      let y = top0 + chH + gp + H * 0.12, iw = sizeFor(y), depth = ringAt(y, iw);
      y = top0 + chH + gp + depth; iw = sizeFor(y); depth = ringAt(y, iw);
      y = top0 + chH + gp + depth; iw = sizeFor(y); ringAt(y, iw);
      // web: askı (avize + halka + parçalar) yüksekliğin %10'u kadar yukarıda; boyut değişmez
      const lift = mob ? 0 : H * 0.25; if (lift) ringAt(y - lift, iw);
      lastIw = iw; floorY = 0; floorFront = 0;
      const chTop = top0 - lift + (mob ? 0 : H * 0.05); // avizenin tepesi (web: ip uzun, avize %5 aşağıda)
      root.style.setProperty('--chgap', `${(hy - chw * 1.08 - chTop).toFixed(1)}px`);
      const hTop = hd ? hd.getBoundingClientRect().top - root.getBoundingClientRect().top : 0;
      root.style.setProperty('--chain', `${Math.max(6, lift ? chTop - hTop : chTop - nTop - 12).toFixed(1)}px`);
      // niş: halkayı çevreleyen kemerli, içi ışıklı vitrin oyuğu (tepesi tavan/göbek)
      const nW = mob ? W - 6 : Math.min(W - 10, R * 2 + 150);
      niche.style.cssText = `left:${(cx - nW / 2).toFixed(1)}px;width:${nW.toFixed(1)}px;top:${nTop.toFixed(1)}px;height:${(H - nTop).toFixed(1)}px;--nr:${(nW / 2).toFixed(1)}px`;
      chains(lift ? -999 : nTop + 1, chTop + chH * 0.95);
      requestAnimationFrame(() => placeInfo?.()); setTimeout(() => { if (!root.classList.contains('spin')) placeInfo?.(); }, 900); // "sürükleyerek çevirin": öndeki parçanın hemen altında
      root.style.setProperty('--itemw', `${iw}px`); root.style.setProperty('--hy', `${hy}px`); root.style.setProperty('--chw', `${chw}px`);
      place();
    }
    const norm = (a) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    function place() {
      let best = 0, bz = -2;
      items.forEach((el, i) => {
        const th = norm(i * STEP - rot), c = Math.cos(th), x = Math.sin(th) * R, z = (c - 1) * R, k = (c + 1) / 2;
        const pull = Math.max(0, 1 - Math.abs(th) / (STEP * 0.5)); // öndeki parça biraz öne çıkar
        el.style.transform = `translate3d(${(cx + x).toFixed(1)}px,${(hy - pull * 6).toFixed(1)}px,${(z + pull * R * 0.12).toFixed(1)}px) rotateY(${th.toFixed(4)}rad)${sw ? ` rotateZ(${sw.toFixed(4)}rad)` : ''}`;
        el.style.opacity = (0.1 + 0.9 * Math.pow(k, 1.8)).toFixed(3);
        const isFront = Math.abs(th) < STEP * 0.5;
        if (el.classList.contains('front') !== isFront) { el.classList.toggle('front', isFront); el.tabIndex = isFront ? 0 : -1; }
        if (c > bz) { bz = c; best = i; }
      });
      if (best !== front) { front = best; paintInfo(); }
      if (!RM && !swRaf && Math.abs(rot - lastRot) > 1e-4) swRaf = requestAnimationFrame(swing);
    }
    // atalet: askı dönerken parçalar askıda hafifçe geride kalır, durunca birkaç kez salınıp durulur
    function swing() {
      const v = rot - lastRot; lastRot = rot;
      const target = Math.max(-0.14, Math.min(0.14, v * 4.5));
      sv += (target - sw) * 0.14; sv *= 0.84; sw += sv;
      if (Math.abs(sw) < 0.0015 && Math.abs(sv) < 0.0015 && Math.abs(v) < 1e-4) { sw = 0; sv = 0; swRaf = 0; place(); return; }
      if (!raf) place();
      swRaf = requestAnimationFrame(swing);
    }
    function paintInfo() {
      const p = list[front];
      info.innerHTML = `<p class="caps">${esc(typeName(p.type))}${p.is_new ? ` · ${t('newTag')}` : ''}</p><h2>${esc(L(p, 'name'))}</h2><p class="vmat">${esc(L(p, 'mat'))}</p><p class="vprice">${NOPRICE() ? `<span class="vpm">${esc(L(p, 'mat'))}</span>` : priceHtml(p)}</p>${SHOW() || !stockOf(p) ? `<a class="btn" href="${href('p/' + p.slug)}">${t('inspect')}</a>` : `<button type="button" class="btn" data-qbuy="${esc(p.id)}">${t('buyNow')}</button>`}<a class="vcol" href="${href('shop')}"><span>${t('shopAll')}</span><small>${C.products.length}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
      if (look) { look.href = href('p/' + p.slug); look.setAttribute('aria-label', `${t('inspect')}: ${L(p, 'name')}`); }
      info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
      if (!root.classList.contains('spin')) requestAnimationFrame(placeInfo); // dönerken ölçülmez; yeri parça oturunca bir kez hesaplanır
    }
    const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    // avize ışığı: askı dönerken ya da sürüklenirken kısılır, parça öne oturunca yeniden yanar
    // söner: anında; yanar: parça yerine oturunca kısa bir titreşimle. "Ürünü incele" yeri ışık yanmadan ÖNCE hesaplanır, böylece doğrudan son yerinde belirir
    let spinT = 0, ignT = 0, userMove = false;
    const spin = (on) => {
      clearTimeout(spinT);
      if (on) { if (!root.classList.contains('spin')) { clearTimeout(ignT); root.classList.remove('ignite'); root.classList.add('spin'); } return; }
      spinT = setTimeout(() => {
        if (drag || raf) return;
        placeInfo();
        root.classList.remove('spin'); root.classList.add('ignite');
        userMove = false;
        clearTimeout(ignT); ignT = setTimeout(() => root.classList.remove('ignite'), 1500);
      }, 60);
    };
    function goTo(target, dur = 1000) {
      cancelAnimationFrame(raf);
      const from = rot, to = from + norm(target - from), t0 = performance.now();
      if (RM) { rot = to; place(); placeInfo(); return; }
      if (Math.abs(to - from) > 0.01) { spin(true); if (!quiet) userMove = true; }
      const anim = (tm) => { const k = Math.min(1, (tm - t0) / dur); rot = from + (to - from) * ease(k); place(); raf = k < 1 ? requestAnimationFrame(anim) : 0; if (k >= 1) { raf = 0; spin(false); } };
      raf = requestAnimationFrame(anim);
    }
    const idx = () => Math.round(rot / STEP);
    const next = (d) => goTo((idx() + d) * STEP);
    let quiet = false; // kendiliğinden dönüşte ses çıkmaz, yalnızca ziyaretçi çevirince
    function schedule() { clearTimeout(auto); if (!RM) auto = setTimeout(() => { if (visible && !hover && !drag && !document.hidden) { quiet = true; next(1); quiet = false; } schedule(); }, 5000); }
    root.addEventListener('pointerenter', () => (hover = true)); root.addEventListener('pointerleave', () => (hover = false));
    // tek sürükleme = tek parça: sürüklerken en fazla bir adım döner, bırakınca bir sonraki/önceki parçaya oturur
    stage.addEventListener('pointerdown', () => root.classList.add('used'), { once: true }); // ipucu ilk çevirişten sonra kaybolur
    stage.addEventListener('pointerdown', (e) => { cancelAnimationFrame(raf); raf = 0; drag = { x: e.clientX, i: idx(), t: performance.now() }; moved = false; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) { moved = true; spin(true); }
      const k = Math.max(-1.1, Math.min(1.1, -dx / (W * 0.32))); rot = (drag.i + k) * STEP;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); });
    });
    const end = (e) => {
      if (!drag) return; const dx = e.clientX - drag.x, fast = Math.abs(dx) / Math.max(1, performance.now() - drag.t) > 0.35, d0 = drag.i; drag = null;
      goTo((Math.abs(dx) > 36 || (fast && Math.abs(dx) > 12) ? d0 + (dx < 0 ? 1 : -1) : d0) * STEP, 700); schedule(); if (!raf) spin(false);
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    info.addEventListener('click', (e) => { const b = e.target.closest('[data-qbuy]'); if (b) quickBuy(byId(b.dataset.qbuy)); });
    stage.addEventListener('click', (e) => {
      const a = e.target.closest('.tti'); if (!a) return;
      if (moved) { e.preventDefault(); e.stopPropagation(); return; }
      if (!a.classList.contains('front')) { e.preventDefault(); e.stopPropagation(); const d = norm(+a.dataset.i * STEP - rot); goTo(rot + d); schedule(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { next(1); schedule(); } if (e.key === 'ArrowLeft') { next(-1); schedule(); } });
    // mobilde vitrin ekrandayken sabit WhatsApp/Instagram düğmeleri "İncele"nin üstüne binmesin
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting && en.intersectionRatio > 0; root.classList.toggle('vis', visible); }, { threshold: [0, 0.01, 0.35, 0.6] }); io.observe(root);
    const ro = new ResizeObserver(fit); ro.observe(root);
    fit(); schedule();
    return { stop() { clearTimeout(auto); cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); } };
  }

  // Ağır bir bileşeni ekrana 600px yaklaşınca kurar; o zamana kadar show() çağrılarını saklar.
  /* Atölye (ana sayfa "Atölyeye adım atın" ve salon sayfaları): çizim yok. Önde pirinç ray ve askıda dekupe parçalar,
     arkada butik fotoğrafı (yönetimden seçilir, bulanık); altında mankenli fotoğraflar ayrı şerit. Aynı modelin renkleri şeritte tek kart. */
  function atelierRoom(host, onShow, opts = {}) {
    const small = (f) => String(f).replace(/\.(webp|jpg|png)$/, '-s.$1');
    const tag = (p) => `<span class="attag"><b>${esc(L(p, 'name'))}</b><small>${NOPRICE() ? esc(L(p, 'mat')) : price(p.price_eur)}</small></span>`;
    function show(id) {
      const D = S().decor || {}, bg = D.atelier?.bg, list = salonList(id);
      const cuts = list.filter((p) => p.images.length && isCut(p.images[0]));
      const seen = new Set(), photos = list.filter((p) => p.images.length && !isCut(p.images[0]) && (!p.vgroup || (!seen.has(p.vgroup) && seen.add(p.vgroup))));
      const deco = opts.page ? null : (D.salon || {})[id], st = S().store; // salon sayfasında başlık zaten fotoğraflı: boş durum sade
      photos.length = 0; // "Manken üzerinde" şeridi kaldırıldı: mankenli fotoğraflar ürün ızgarasında
      host.innerHTML = `${cuts.length ? `<div class="atstage${bg ? ' hasbg' : ''}"${bg ? ` style="--atbg:url('/uploads/${esc(small(bg))}')"` : ''}>
          <div class="atrack">${cuts.map((p, i) => `<a class="atp" style="--i:${i}" href="${href('p/' + p.slug)}"><span class="atfig">${art(p, 0, L(p, 'name'))}</span>${tag(p)}</a>`).join('')}</div></div>` : ''}
        ${photos.length ? `<div class="atlook${cuts.length ? '' : ' solo'}"><div class="atlh"><p class="caps eb">${t('atLook')}</p><span class="caps">${esc(t('srCount', { n: photos.length }))}</span></div>
          <div class="atlrow">${photos.slice(0, 12).map((p, i) => `<a class="atl" style="--i:${i}" href="${href('p/' + p.slug)}"><span class="atli"><img src="/uploads/${esc(thumb(p, 0))}" alt="${esc(L(p, 'name'))}" loading="lazy" decoding="async"></span>${tag(p)}${variantsOf(p).length > 1 ? `<span class="atv">${esc(t('nColors', { n: variantsOf(p).length }))}</span>` : ''}</a>`).join('')}</div></div>` : ''}
        ${!list.length ? `<div class="atempty${deco ? ' hasbg' : ''}"${deco ? ` style="--atbg:url('/uploads/${esc(deco)}')"` : ''}><div><p class="caps eb">${t('soonEb')}</p><h3>${esc(salonName(id))}</h3><p>${t('atSoon')}</p><a class="btn light" href="https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${waIcon}<span>${t('inquire')}</span></a></div></div>` : ''}`;
      onShow?.(0, list.length, id);
      host.classList.remove('enter'); void host.offsetWidth; host.classList.add('enter');
    }
    return { show, stop() {} };
  }
  function lazy(el, make, margin = '600px 0px') {
    let inst = null, pend = null, dead = false;
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting && en.intersectionRatio > 0 && !inst && !dead) { io.disconnect(); inst = make(); if (pend) inst.show?.(pend); } }, { rootMargin: margin, threshold: [0, 0.01] }); // yalnızca kenara değen (yan slayttaki) öğe başlatılmaz
    io.observe(el);
    return { show(id) { if (inst) inst.show?.(id); else pend = id; }, stop() { dead = true; io.disconnect(); inst?.stop(); } };
  }
  /* Instagram galerisi: admin > Instagram'dan içe aktarılan gönderiler. Görseller sunucuda; Instagram'a canlı istek yok. */
  function igHtml() {
    const ig = C.instagram || { posts: [] };
    if (ig.posts.length < 3) return '';
    const user = ig.username || S().store.instagram || '';
    const safe = (u) => (/^https:\/\/(www\.)?instagram\.com\//.test(u || '') ? u : `https://www.instagram.com/${user}/`);
    return `<section class="band igs" aria-labelledby="igH"><div class="wrap"><div class="shead"><div><p class="caps eb">${t('igEb')} · @${esc(user)}</p><h2 id="igH">${t('igH')}</h2><p class="muted" style="margin:14px 0 0;max-width:52ch">${t('igP')}</p></div><a class="ulink" href="https://www.instagram.com/${esc(user)}/" target="_blank" rel="noopener">${t('igFollow')}</a></div>
      <div class="igrid">${ig.posts.slice(0, 8).map((x) => { const p = x.slug && bySlug(x.slug); return `<a href="${p ? href('p/' + p.slug) : esc(safe(x.permalink))}"${p ? '' : ' target="_blank" rel="noopener"'} aria-label="${esc(p ? L(p, 'name') : t('igOpen'))}"><img src="/uploads/${esc(x.image)}" alt="" loading="lazy" decoding="async">${x.multi ? '<span class="igm" aria-hidden="true"></span>' : ''}${p ? `<span class="igc"><b>${esc(L(p, 'name'))}</b><small>${price(p.price_eur)}</small></span>` : ''}</a>`; }).join('')}</div></div></section>`;
  }
  const sceneHtml = (id) => `<div class="scene" id="${id}"><canvas aria-hidden="true"></canvas><div class="rail"></div><div class="rack" aria-live="polite"></div></div>`;


  /* ---------- boutique map (kartvizitteki haritanın birebir, sade çizimi) ---------- */
  function mapSvg() {
    const T = (x, y, txt, cls = 'ml', anchor = 'middle', rot = 0) => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${esc(txt)}</text>`;
    const R = (x, y, w, h, cls = 'mb') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`;
    const arrow = (x, y, dir) => { const d = { r: `M${x - 26} ${y}h48m-12-8l12 8-12 8`, l: `M${x + 26} ${y}h-48m12-8l-12 8 12 8`, u: `M${x} ${y + 24}v-46m-8 12l8-12 8 12`, d: `M${x} ${y - 24}v46m-8-12l8 12 8-12` }[dir]; return `<path d="${d}" class="marr"/>`; };
    const stop = (x, name, a = 'middle') => `<circle cx="${x}" cy="246" r="12" class="mstop"/><text x="${x}" y="250.5" class="mt" text-anchor="middle">T1</text>${T(x, 222, name, 'mst', a)}`;
    const minaret = (x) => `<rect x="${x - 5}" y="98" width="10" height="94"/><path d="M${x - 6} 100l6-30 6 30z"/>`;
    return `<svg viewBox="0 0 1400 800" role="img" aria-label="${esc(t('mapAlt'))}" class="msvg">
      <defs><pattern id="mhatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" class="mh"/></pattern></defs>
      <rect width="1400" height="800" class="mbg"/>
      <!-- kuzey: fakülte, üniversite, Beyazıt Camii, Kapalıçarşı -->
      ${R(40, 120, 300, 66)}${T(190, 161, 'Fakülte', 'mbl')}
      <g class="mlm"><path d="M560 192v-74h40v-8h80v8h40v74h-46v-30a34 34 0 0 0-68 0v30z"/><rect x="590" y="102" width="100" height="10" rx="3"/></g>${T(640, 84, t('mapUni'), 'ml')}
      <g class="mlm"><path d="M832 192v-40a58 50 0 0 1 116 0v40z"/>${minaret(812)}${minaret(968)}<rect x="886" y="96" width="8" height="12"/></g>${T(890, 58, t('mapMosque'), 'ml')}
      <g class="mlm"><path d="M1040 192v-46a30 30 0 0 1 60 0v46zM1110 192v-46a30 30 0 0 1 60 0v46zM1180 192v-46a30 30 0 0 1 60 0v46z"/></g>${T(1140, 112, t('mapGB'), 'ml')}
      <line x1="30" y1="192" x2="1370" y2="192" class="mground"/>
      <!-- tramvay hattı ve duraklar -->
      <rect x="30" y="238" width="1340" height="16" class="mrail"/><line x1="30" y1="246" x2="1370" y2="246" class="mties"/>
      ${stop(300, 'Aksaray')}${stop(640, 'Laleli – Üniversite')}${stop(1180, 'Beyazıt – Kapalıçarşı')}
      <g class="mtram"><path d="M880 236h150q22 0 26 18H870q2-18 10-18z"/><rect x="892" y="241" width="22" height="7" class="mwin"/><rect x="920" y="241" width="22" height="7" class="mwin"/><rect x="948" y="241" width="22" height="7" class="mwin"/><rect x="976" y="241" width="22" height="7" class="mwin"/></g>
      ${arrow(1330, 222, 'l')}
      <!-- Ordu Caddesi -->
      <rect x="30" y="268" width="1340" height="56" class="mroad"/>${T(1000, 303, 'ORDU CADDESİ', 'mroadl')}
      ${arrow(210, 296, 'r')}${arrow(440, 296, 'r')}${arrow(720, 296, 'r')}
      <!-- güney adaları -->
      ${R(60, 344, 150, 220)}${T(135, 520, 'Çara', 'mbs')}${T(135, 540, 'Shopping', 'mbs')}
      ${R(250, 344, 120, 220)}${T(310, 460, 'Okul', 'mbl')}
      ${R(370, 344, 190, 110)}${T(465, 404, 'Kent Hotel', 'mbl')}
      ${R(370, 454, 190, 110)}${T(465, 504, 'Akgün', 'mbl')}${T(465, 526, 'Hotel', 'mbl')}
      ${arrow(592, 400, 'u')}${arrow(592, 520, 'u')}
      <path d="M620 344h250v120h-140v30h-110z" class="mb"/>${T(735, 392, 'Süpürgeciler', 'mbl')}${T(735, 414, 'Han', 'mbl')}
      ${R(870, 344, 180, 120)}${T(960, 396, 'İstanbul', 'mbl')}${T(960, 418, 'Kütüphane', 'mbl')}
      <path d="M620 504h120v-30h310v90H620z" class="mb"/>${R(770, 484, 120, 40, 'mbin')}${T(830, 510, 'Gazala', 'mbs')}
      ${R(1080, 344, 120, 120)}${T(1140, 398, 'Özbek', 'mbl')}${T(1140, 420, 'Çarşısı', 'mbl')}
      <rect x="1200" y="344" width="170" height="120" class="mshop"/>
      ${T(1285, 384, 'Vizyon Pelle', 'mshopl')}${T(1285, 410, 'Marmara Çarşısı', 'mshops')}${T(1285, 432, 'No: 11/45', 'mshopn')}
      <g class="mpin"><circle cx="1285" cy="452" r="14" class="mpulse"/><circle cx="1285" cy="452" r="5" class="mpdot"/></g>
      ${R(1080, 500, 190, 52)}
      <path d="M1180 260 C 1190 300, 1230 310, 1250 338" class="mroute"/>${arrow(1300, 310, 'd')}
      <!-- sokaklar -->
      ${T(60, 600, 'Ağa Çeşme Sok.', 'mstr', 'start')}${arrow(420, 594, 'r')}
      ${T(890, 600, 'Soğanağa Camii Sok.', 'mstr')}${arrow(1250, 594, 'l')}
      ${R(60, 620, 400, 150)}${R(170, 632, 120, 52, 'mbin')}${T(230, 655, 'Hotel', 'mbs')}${T(230, 675, 'Benler', 'mbs')}${T(84, 760, 'Sempati İş Mrkz.', 'mstr', 'start', -90)}
      ${T(500, 770, 'Derin Kuyu Sk.', 'mstr', 'start', -90)}${R(520, 620, 220, 150)}
      ${T(768, 770, 'Sümbül Sinan Sk.', 'mstr', 'start', -90)}${R(786, 620, 66, 150)}
      ${T(882, 770, 'Daltaban Yokuşu', 'mstr', 'start', -90)}${R(900, 620, 66, 150)}
      ${T(996, 770, 'Tavşantaşı Sk.', 'mstr', 'start', -90)}${R(1014, 620, 76, 150)}
      ${T(1120, 770, 'Nur Sk.', 'mstr', 'start', -90)}${R(1138, 620, 132, 150)}
      <g class="mlm" transform="translate(1204 732)"><path d="M-22 26v-14a22 18 0 0 1 44 0v14z"/><rect x="-36" y="-14" width="6" height="40"/><path d="M-37 -12l4-16 4 16z"/><rect x="30" y="-14" width="6" height="40"/><path d="M29 -12l4-16 4 16z"/></g>${T(1204, 656, 'Soğanağa', 'mbs')}${T(1204, 676, 'Camii', 'mbs')}
      <g transform="translate(1356 72)" class="mnorth"><path d="M0 -24l10 24h-20z"/><text x="0" y="22" text-anchor="middle" class="ms">N</text></g>
    </svg>`;
  }
  function visitHtml(page = false) {
    const st = S().store, H = page ? 'h1' : 'h2';
    return `<section class="band visit" id="boutique" aria-labelledby="vH"><div class="wrap"><div class="vgrid">
      <div class="vstxt"><p class="caps eb">${t('boutique')}</p><${H} id="vH">${t('visitH')}</${H}><p class="muted">${t('visitP')}</p>
        <ol class="steps2">${['step1', 'step2', 'step3'].map((k, i) => `<li><span class="n">0${i + 1}</span><span>${t(k)}</span></li>`).join('')}</ol>
        <p>${esc(st.address)}</p><p>${hoursHtml(st)}</p>
        <div class="vbtns"><a class="btn" href="${mapsUrl(st.address)}" target="_blank" rel="noopener">${t('directions')}</a><a class="ulink" href="https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp ${esc(st.phone)}</a></div></div>
      <div class="vmap"><div class="mtabs" role="tablist" aria-label="${esc(t('visitH'))}">
          <button type="button" role="tab" id="mtG" aria-selected="true" aria-controls="mpG">${t('mapTabGoogle')}</button>
          <button type="button" role="tab" id="mtDraw" aria-selected="false" aria-controls="mpDraw">${t('mapTabDraw')}</button></div>
        <div class="gmap" id="mpG" role="tabpanel" aria-labelledby="mtG">
          <div class="gconsent"><div class="gprev" aria-hidden="true">${mapSvg().replaceAll('mhatch', 'mhatchP')}</div><div class="gcard"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>
            <p class="caps">${t('mapTabGoogle')}</p><p>${t('mapConsent')}</p><button type="button" class="btn" id="gLoad">${t('mapLoad')}</button></div></div></div>
        <div class="mapwrap" id="mpDraw" role="tabpanel" aria-labelledby="mtDraw" hidden>${mapSvg()}<button type="button" class="mzoom" id="mZoom"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>${t('mapZoom')}</button></div></div></div></div></section>`;
  }
  /* Google Haritalar: gizlilik (KVKK/GDPR) için ziyaretçi sekmeye dokunana kadar Google'a bağlanılmaz.
     Dokunuş onay sayılır ve hatırlanır; sonraki ziyaretlerde Google sekmesi doğrudan açılır. */
  function bindMap() {
    const tg = $('#mtG'), td = $('#mtDraw'); if (!tg) return;
    const st = S().store;
    const q = encodeURIComponent('Vizyon Pelle, ' + st.address);
    const load = () => {
      if ($('#mpG iframe')) return;
      store.set('vp-gmaps', true);
      $('#mpG').innerHTML = `<iframe src="https://www.google.com/maps?q=${q}&z=17&hl=${lang}&output=embed" title="${esc(t('mapTabGoogle'))}: ${esc(st.address)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><p class="gnote">${t('mapNote')}</p>`;
    };
    const open = (g) => { tg.setAttribute('aria-selected', g); td.setAttribute('aria-selected', !g); $('#mpG').hidden = !g; $('#mpDraw').hidden = g; };
    tg.onclick = () => open(true); td.onclick = () => open(false);
    $('#gLoad').onclick = load;
    const zm = () => { openZoom(mapSvg().replaceAll('mhatch', 'mhatchZ')); $('#zoom').classList.add('zmap'); };
    $('#mZoom').onclick = (e) => { e.stopPropagation(); zm(); }; $('#mpDraw').onclick = zm;
    if (store.get('vp-gmaps', false)) load(); // onay bir kez verildiyse harita doğrudan açılır
  }
  // Dar ekranda haritayı butiğin bulunduğu sağ yarıya odakla.
  function fitMap() {
    // harita her ekranda bütünüyle görünür (kaydırma yok); ayrıntı için "Haritayı büyüt" tam ekran açar
    $$('.mapwrap svg').forEach((svg) => { if (svg.getAttribute('viewBox') !== '0 0 1400 800') svg.setAttribute('viewBox', '0 0 1400 800'); });
  }
  let fitT = 0; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitMap, 150); });
  function visit() {
    title(t('contactUs'));
    const st = S().store, num = (st.whatsapp || '').replace(/\D/g, ''), vib = (st.viber || st.whatsapp || '').replace(/\D/g, ''), tel = (st.phone || st.whatsapp || '').replace(/[^\d+]/g, '');
    const sv = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    // marka ikonları: kendi renginde daire + beyaz logo (web ve mobil aynı)
    const bi = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="#fff">${d}</svg>${extra}`;
    const TT = 'M16.6 2.5h-3.2v12.6a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .9.1V9.2a6 6 0 1 0 5.1 5.9V8.6a7.8 7.8 0 0 0 4.5 1.4V6.9a4.6 4.6 0 0 1-4.5-4.4Z';
    const I = {
      wa: bi('<path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9a8.1 8.1 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Z"/><path d="M16.5 14.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z"/>'),
      instagram: bi('<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="17.3" cy="6.7" r="1.2"/>'),
      tiktok: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TT}" fill="#25F4EE" transform="translate(-.9 -.7)"/><path d="${TT}" fill="#FE2C55" transform="translate(.9 .7)"/><path d="${TT}" fill="#fff"/></svg>`,
      viber: bi('<path d="M11.4 2c2 0 6.1.3 7.9 2 1.4 1.4 1.9 3.4 2 5.9.1 2.5.2 7.2-4.3 8.5v1.9s0 .8-.5.9c-.6.2-.9-.3-1.5-1l-1.1-1.2c-3 .3-5.4-.3-5.7-.4-.6-.2-4.2-.6-4.8-5.3-.6-4.9.3-8 2-9.5C7.1 2.5 10 2 11.4 2Zm.3 1.6c-1.2 0-3.6.3-4.8 1.4-1.4 1.3-2 3.9-1.5 7.9.5 4 3.3 4.2 3.8 4.4.3.1 2.2.6 4.6.4l-.1 2.2s0 .6.4.7c.3.1.5-.2.8-.5l1.7-1.9c3.7-1 3.4-5 3.3-7-.1-2.2-.5-3.8-1.6-4.9-1.5-1.3-4.9-1.4-6.6-1.3Z"/><path d="M9.3 6.6c.3 0 .5.1.7.4l.9 1.3c.2.4.1.8-.1 1l-.5.4c-.2.2-.2.4-.1.6.6 1.3 1.6 2.3 2.9 2.9.2.1.4 0 .6-.1l.4-.5c.3-.3.7-.3 1-.1l1.3.9c.3.2.4.6.2.9l-.5.8c-.3.4-.7.6-1.2.5-3-.7-5.5-3.2-6.2-6.2-.1-.5.1-.9.5-1.2l.7-.5c.2-.1.4-.1.6-.1Zm3.2-.4c2.2.2 3.8 1.8 4 4 0 .2-.1.3-.3.3s-.3-.1-.3-.3c-.2-1.9-1.6-3.2-3.4-3.4-.2 0-.3-.2-.3-.3 0-.2.2-.3.3-.3Zm.2 1.4c1.3.1 2.2 1 2.3 2.3 0 .2-.1.3-.3.3s-.3-.1-.3-.3c-.1-.9-.8-1.6-1.7-1.7-.2 0-.3-.2-.3-.3 0-.2.2-.3.3-.3Z"/>'),
      facebook: bi('<path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.6V21h3Z"/>'),
      youtube: bi('<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8Z"/><path d="m10 15 5.2-3L10 9Z" fill="#FF0000"/>'),
      pinterest: bi('<path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.5 2.2-.8 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.5-1.8-4.3-4.4-4.3-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4l.1.4-.3 1.2c0 .2-.2.3-.4.2-1.4-.7-2.2-2.7-2.2-4.3 0-3.5 2.6-6.8 7.4-6.8 3.9 0 6.9 2.8 6.9 6.5 0 3.9-2.4 7-5.8 7-1.1 0-2.2-.6-2.6-1.3l-.7 2.7c-.3 1-1 2.2-1.4 2.9A10 10 0 1 0 12 2Z"/>'),
      x: bi('<path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/>'),
      mail: bi('<path d="M4 5.5h16A1.5 1.5 0 0 1 21.5 7v10a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 17V7A1.5 1.5 0 0 1 4 5.5Zm.7 1.8 7.3 5.4 7.3-5.4H4.7Zm15 1.6-7.2 5.3a.9.9 0 0 1-1 0L4.3 8.9v8h15.4v-8Z"/>'),
      pin: bi('<path d="M12 2a7.3 7.3 0 0 0-7.3 7.3c0 5.4 6.5 12.1 6.8 12.4a.7.7 0 0 0 1 0c.3-.3 6.8-7 6.8-12.4A7.3 7.3 0 0 0 12 2Zm0 10.1a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z"/>'),
      card: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4M14.5 13h3"/>'),
      share: sv('<path d="M12 15V3.5M8 7.5l4-4 4 4M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/>'),
      flip: sv('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7"/>'),
      arr: sv('<path d="M5 12h14M13 6l6 6-6 6"/>')
    };
    const SOC = { instagram: (u) => `https://www.instagram.com/${u}/`, tiktok: (u) => `https://www.tiktok.com/@${u}`, facebook: (u) => `https://www.facebook.com/${u}`, youtube: (u) => `https://www.youtube.com/@${u}`, pinterest: (u) => `https://www.pinterest.com/${u}/`, x: (u) => `https://x.com/${u}` };
    const soc = (k, n) => { const u = st[k] || (k === 'tiktok' ? 'vizyonpellefur' : ''); return u && [k, n, '@' + u, SOC[k](encodeURIComponent(u)), 1]; };
    // sıra: WhatsApp → Instagram → TikTok → Viber → (diğer sosyal) → E-posta → Konum
    const rows = [num && ['wa', 'WhatsApp', t('hubWaSub'), `https://wa.me/${num}`, 1], soc('instagram', 'Instagram'), soc('tiktok', 'TikTok'), vib && ['viber', 'Viber', st.viber ? '+' + vib : st.phone || '+' + vib, `viber://chat?number=%2B${vib}`, 0],
      soc('facebook', 'Facebook'), soc('youtube', 'YouTube'), soc('pinterest', 'Pinterest'), soc('x', 'X'), st.email && ['mail', t('fEmail'), st.email, `mailto:${st.email}`, 0], st.address && ['pin', t('hubLoc'), st.address, mapsUrl(st.address), 1]].filter(Boolean);
    const host = location.host.replace(/^www\./, '');
    // kartvizit adresi iki satır: sokak / semt · şehir (ülke yazılmaz)
    const ap = String(st.address || '').split(',').map((x) => x.trim()).filter((x) => x && !/^(türkiye|turkey|turkiye)$/i.test(x));
    const adr = ap.length > 2 ? [ap.slice(0, 2).join(', '), ap.slice(2).join(' · ')] : [ap.join(', '), ''];
    V.innerHTML = `<section class="ct" aria-labelledby="ctH"><div class="ctin">
      <div class="ctcardcol">
        <div class="ctstage" id="ctStage"><button type="button" class="ctcard" id="ctCard" aria-pressed="false" aria-label="${esc(t('hubCard') + ' · ' + t('hubFlip'))}">
          <span class="ctface ctfront"><span class="ctfoil" aria-hidden="true"></span><span class="ctmk" aria-hidden="true"></span><span class="ctname" lang="tr">VİZYON PELLE</span><span class="ctrule" aria-hidden="true"></span><span class="ctcity">ISTANBUL</span><span class="ctglare" aria-hidden="true"></span></span>
          <span class="ctface ctback"><span class="ctbh"><span class="ctbn" lang="tr">VİZYON PELLE</span><span class="ctbt">Fur &amp; Fox Atelier</span></span><span class="ctbmk" aria-hidden="true"></span><span class="ctbk">${adr[0] ? `<span class="ctbl"><i>A</i><span>${esc(adr[0])}${adr[1] ? `<br>${esc(adr[1])}` : ''}</span></span>` : ''}${st.phone || st.whatsapp ? `<span class="ctbl"><i>T</i><span>${esc(st.phone || st.whatsapp)}</span></span>` : ''}${st.email ? `<span class="ctbl"><i>E</i><span>${esc(st.email)}</span></span>` : ''}<span class="ctbl ctweb"><i>W</i><span>${esc(host)}</span></span></span><span class="ctglare" aria-hidden="true"></span></span>
        </button></div>
        <p class="cthint">${I.flip}<span>${t(matchMedia('(hover:none)').matches ? 'hubTap' : 'hubFlip')}</span></p>
        <p class="vlive ctlive" id="vLive"><i></i><span></span></p>
        <div class="ctact"><button type="button" class="ulink" id="hubVcf">${I.card}<span>${t('hubSave')}</span></button><button type="button" class="ulink" id="hubShare">${I.share}<span>${t('hubShare')}</span></button></div>
      </div>
      <div class="cttxt"><p class="caps eb">${t('contactUs')}</p><h1 id="ctH">${t('hubTitle')}</h1><p class="ctlead">${t('hubLead')}</p>
        <ul class="ctl" aria-label="${esc(t('hubChannels'))}">${rows.map(([k, n, sub, h, ext], i) => `<li style="--i:${i}"><a class="ctr ct-${k}" href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="cti">${I[k]}</span><span class="ctt"><b>${esc(n)}</b><small>${esc(sub)}</small></span><span class="cta">${I.arr}</span></a></li>`).join('')}</ul>
        <a class="ctsite" href="${href('')}"><span class="ctsm" aria-hidden="true"></span><span class="ctst"><b>${t('hubSite')}</b><small>${t('hubSiteSub')}</small></span><span class="cta">${I.arr}</span></a>
        <div class="cthrs">${hoursHtml(st)}</div></div>
    </div></section>`;
    // kartvizit: imleçle eğilir, varak ışığı imleci izler; dokununca/tıklayınca döner
    const card = $('#ctCard'), stage = $('#ctStage'); let flipped = false, raf = 0;
    const flip = () => { flipped = !flipped; card.classList.toggle('on', flipped); card.setAttribute('aria-pressed', flipped); };
    card.onclick = flip;
    if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
      stage.onpointermove = (e) => { const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { stage.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg'); stage.style.setProperty('--ry', (x * 18).toFixed(2) + 'deg'); stage.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%'); stage.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%'); }); };
      stage.onpointerleave = () => { cancelAnimationFrame(raf); stage.style.setProperty('--rx', '0deg'); stage.style.setProperty('--ry', '0deg'); };
    }
    // rehbere ekle: vCard (telefonda doğrudan kişi kartı açılır)
    $('#hubVcf').onclick = () => {
      const e = (x) => String(x || '').replace(/[,;\\]/g, (m) => '\\' + m);
      const v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;Vizyon Pelle;;;', 'FN:Vizyon Pelle', 'ORG:Vizyon Pelle', tel && `TEL;TYPE=CELL,VOICE:${tel}`, st.email && `EMAIL;TYPE=INTERNET:${st.email}`, st.address && `ADR;TYPE=WORK:;;${e(st.address)};;;;`, `URL:${location.origin}/${lang}/`, ...Object.keys(SOC).filter((k) => st[k]).map((k) => `X-SOCIALPROFILE;TYPE=${k}:${SOC[k](st[k])}`), 'END:VCARD'].filter(Boolean).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' })); a.download = 'Vizyon-Pelle.vcf'; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    };
    $('#hubShare').onclick = async () => { const url = `${location.origin}${href('contact-us')}`; try { if (navigator.share) await navigator.share({ title: 'Vizyon Pelle', url }); else { await navigator.clipboard.writeText(url); toast(t('hubCopied')); } } catch {} };
    // şu an açık mı: İstanbul saatine göre, haftaiçi / haftasonu saatleri
    const live = () => { const el = $('#vLive'); if (!el) return; const h = st.hours || {}, parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value])); const we = ['Sat', 'Sun'].includes(parts.weekday), span = (we ? h.we : h.wk) || ''; const m = span.match(/(\d{1,2}):(\d{2})\D+(\d{1,2}):(\d{2})/); const now = +parts.hour * 60 + +parts.minute;
      let open = false, txt = t('vClosed'); if (m) { const a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4]; open = now >= a && now < b; txt = open ? `${t('vOpen')} · ${t('vCloses', { t: `${m[3]}:${m[4]}` })}` : `${t('vClosed')}${now < a ? ' · ' + t('vOpens', { t: `${m[1]}:${m[2]}` }) : ''}`; }
      el.classList.toggle('open', open); $('span', el).textContent = txt; };
    live(); const tm = setInterval(live, 60000);
    // Konum: el çizimi yol tarifi haritası zarif bir pencerede açılır (Google Haritalar bağlantısı içinde)
    let mapDlg = null, mapPrev = null;
    const mapClose = () => { if (!mapDlg) return; const d = mapDlg; mapDlg = null; d.classList.remove('on'); document.documentElement.classList.remove('ctlock'); setTimeout(() => d.remove(), RM ? 0 : 450); mapPrev?.focus(); };
    const mapOpen = () => {
      if (mapDlg) return; mapPrev = document.activeElement;
      const d = document.createElement('div'); d.className = 'ctmapv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'ctmH');
      d.innerHTML = `<div class="ctmapp"><div class="ctmhd"><div><p class="caps eb">Vizyon Pelle</p><h2 id="ctmH">${t('hubLoc')}</h2><p class="ctmadr">${esc(st.address || '')}</p></div><button type="button" class="ctmx" aria-label="${esc(t('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button></div>
        <div class="mapwrap ctmmap">${mapSvg()}</div>
        <div class="ctmft"><ol class="ctmsteps">${['step1', 'step2', 'step3'].map((k, i) => `<li><span>0${i + 1}</span>${t(k)}</li>`).join('')}</ol><a class="btn" href="${mapsUrl(st.address)}" target="_blank" rel="noopener">${I.pin}<span>${t('directions')}</span></a></div></div>`;
      document.body.append(d); fitMap(); document.documentElement.classList.add('ctlock'); mapDlg = d;
      requestAnimationFrame(() => { d.classList.add('on'); const mw = $('.ctmmap', d); if (mw && mw.scrollWidth > mw.clientWidth) mw.scrollLeft = mw.scrollWidth - mw.clientWidth; });
      d.onclick = (e) => { if (e.target === d || e.target.closest('.ctmx')) mapClose(); };
      setTimeout(() => $('.ctmx', d)?.focus(), 60);
    };
    const pinRow = $('.ct-pin'); if (pinRow) pinRow.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); mapOpen(); });
    const mapKey = (e) => { if (e.key === 'Escape') mapClose(); }; addEventListener('keydown', mapKey);
    document.body.classList.add('hubpg');
    return () => { clearInterval(tm); cancelAnimationFrame(raf); removeEventListener('keydown', mapKey); mapClose(); document.body.classList.remove('hubpg'); }; }

  /* ---------- salon page ---------- */
  function salonPage(sid) {
    if (!window.VP_SALONS[sid]) return notFound();
    title(salonName(sid));
    const list = salonList(sid);
    // salon sayfası: başlık + sahne tek ekran; başlığın iki yanındaki oklar önceki/sonraki salona gider (ürün değil)
    const si = SALON_IDS.indexOf(sid), prevS = SALON_IDS[(si - 1 + SALON_IDS.length) % SALON_IDS.length], nextS = SALON_IDS[(si + 1) % SALON_IDS.length];
    const sb = (S().decor?.salon || {})[sid];
    V.innerHTML = `<div class="sfull"><header class="phead sph${sb ? ' pban' : ''}"${sb ? ` style="--pb:url('/uploads/${esc(sb)}')"` : ''}><p class="caps eb">${t('salonsH')}</p>
      <div class="sptitle"><a class="atb" href="${href('salon/' + prevS)}" aria-label="${esc(t('prevHero', { name: salonName(prevS) }))}">${arrowSvg('M15 5l-7 7 7 7')}</a><h1>${esc(salonName(sid))}</h1><a class="atb" href="${href('salon/' + nextS)}" aria-label="${esc(t('nextHero', { name: salonName(nextS) }))}">${arrowSvg('M9 5l7 7-7 7')}</a></div>
      <p>${esc(salonNote(sid))}</p></header></div>
      ${list.length ? '' : `<section class="band ssoon"><div class="gsoon"><p class="caps eb">${t('soonEb')}</p><h3>${esc(salonName(sid))}</h3><p>${t('atSoon')}</p><a class="btn ghost" href="https://wa.me/${esc(S().store.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp</span></a></div></section>`}
      ${list.length ? `<section class="band" style="padding-top:0"><div class="wrap" id="lst"></div></section>` : ''}`;
    if (list.length) return listing($('#lst'), sid, '');
    return null;
  }

  /* ---------- site içi arama ----------
     Akıllı eşleşme: Türkçe/Hırvatça/Rumence harfler sadeleşir (ş→s, ı→i, č→c…), dört dildeki eş anlamlılar birlikte aranır
     (vizon = mink = nerc = nurcă), yazım hataları 1–2 harf tolere edilir, yazarken önek eşleşir. Ad > malzeme/tür > açıklama
     ağırlıklı puanlanır; her kelime bir şeyle eşleşmelidir. Boşken sık arananlar (sunucudaki gerçek aramalar), son aramalarınız
     ve salonlar görünür. Arka planda canvas: imleç/yazı konumundan yayılan altın toz ve ışık halkası. */
  const nrm = (s) => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/đ/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
  const words = (s) => nrm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const SYN = [
    ['mink', 'vizon', 'nerc', 'nurca', 'vison'], ['fox', 'tilki', 'lisica', 'lisicje', 'vulpe'], ['sable', 'samur', 'samurovina', 'zibelina', 'zibeline'],
    ['chinchilla', 'sinsilla', 'cincila', 'cinchilla'], ['leather', 'deri', 'koza', 'koze', 'kozna', 'piele', 'nappa', 'napa', 'suet', 'suede', 'velur', 'antilop'],
    ['fur', 'kurk', 'krzno', 'krzneni', 'krznena', 'blana', 'post', 'pelt'], ['coat', 'manto', 'palto', 'kaban', 'bunda', 'kaput', 'palton'],
    ['jacket', 'ceket', 'mont', 'jakna', 'jacheta', 'kurtka'], ['vest', 'yelek', 'prsluk', 'vesta'], ['stole', 'etol', 'stol', 'etola', 'esarp', 'sal', 'scarf'],
    ['hat', 'sapka', 'bere', 'kapa', 'caciula', 'kalpak'], ['bag', 'canta', 'torba', 'geanta', 'torbica'],
    ['black', 'siyah', 'crna', 'crni', 'negru', 'neagra'], ['white', 'beyaz', 'bijela', 'bijeli', 'alb', 'alba'], ['brown', 'kahve', 'kahverengi', 'smeda', 'smedi', 'maro', 'caramel', 'karamel', 'mocha'],
    ['beige', 'bej', 'bez', 'krem', 'cream', 'crem', 'perla', 'inci'], ['grey', 'gray', 'gri', 'siva', 'sivi', 'gumus', 'silver', 'argintiu'], ['burgundy', 'bordo', 'bordeaux', 'visnja'],
    ['new', 'yeni', 'nova', 'novo', 'nou', 'noua'], ['sale', 'indirim', 'indirimli', 'popust', 'reducere', 'kampanya'],
  ].map((g) => g.map(nrm));
  const SYNI = new Map(); SYN.forEach((g, i) => g.forEach((w) => SYNI.set(w, i)));
  const synOf = (w) => { if (SYNI.has(w)) return SYNI.get(w); if (w.length >= 3) for (const [k, i] of SYNI) if (k.length > 3 && k.startsWith(w)) return i; return -1; };
  function lev(a, b, max) { // Damerau–Levenshtein (yer değiştiren iki harf = 1 hata), eşik aşılınca erken çıkar
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let pp = null, prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (pp && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], pp[j - 2] + 1);
        best = Math.min(best, cur[j]);
      }
      if (best > max) return max + 1; pp = prev; prev = cur;
    }
    return prev[b.length];
  }
  let SIDX = null, SIDXK = '';
  function sIndex() {
    const k = C.products.length + lang + (C.products[0]?.id || '');
    if (SIDX && SIDXK === k) return SIDX;
    SIDX = C.products.map((p) => {
      const names = Object.values(p.i18n || {}).map((x) => x?.name || ''), F = { name: new Set(), mid: new Set(), desc: new Set(), syn: new Set() };
      names.forEach((n) => words(n).forEach((w) => F.name.add(w)));
      Object.values(p.i18n || {}).forEach((x) => { words(x?.mat).forEach((w) => F.mid.add(w)); words(x?.color).forEach((w) => F.mid.add(w)); words(x?.desc).forEach((w) => F.desc.add(w)); });
      [...Object.values(window.VP_TYPES[p.type] || {}), ...[p.salon, ...(p.also || [])].flatMap((s) => Object.values(window.VP_SALONS[s] || {}).map((x) => x[0]))].forEach((s) => words(s).forEach((w) => F.mid.add(w)));
      [...F.name, ...F.mid].forEach((w) => { const i = synOf(w); if (i >= 0 && SYNI.get(w) === i) F.syn.add(i); });
      F.syn.add(SYNI.get(nrm(p.type))); if (p.texture) F.syn.add(SYNI.get(nrm(p.texture)));
      if (p.is_new) F.syn.add(SYNI.get('new')); if (p.sale_pct) F.syn.add(SYNI.get('sale'));
      return { p, F, full: nrm(L(p, 'name')) };
    });
    SIDXK = k; return SIDX;
  }
  function tokScore(tk, e) {
    const F = e.F, fz = tk.length >= 7 ? 2 : tk.length >= 4 ? 1 : 0;
    let s = 0;
    const scan = (set, ex, pre, fuz) => { for (const w of set) { if (w === tk) return ex; } for (const w of set) if (w.startsWith(tk)) return pre; if (fz) for (const w of set) { if (lev(tk, w, fz) <= fz || (w.length > tk.length && lev(tk, w.slice(0, tk.length), 1) <= 1 && tk.length >= 4)) return fuz; } return 0; };
    s = Math.max(s, scan(F.name, 10, 7, 5));
    const g = synOf(tk); if (g >= 0 && F.syn.has(g)) s = Math.max(s, 8);
    if (s < 6) s = Math.max(s, scan(F.mid, 6, 4, 3));
    if (s < 3 && tk.length >= 3) { if (e.full.includes(tk)) s = 4; else s = Math.max(s, scan(F.desc, 3, 2, 0)); }
    return s;
  }
  function searchAll(q) {
    const toks = [...new Set(words(q))].slice(0, 6); if (!toks.length) return [];
    const idx = sIndex(), M = idx.map((e) => toks.map((tk) => tokScore(tk, e)));
    // bir kelime bazı ürünlerde adda/malzemede/türde güçlü eşleşiyorsa, yalnız açıklamada geçen zayıf eşleşmeler elenir (gürültü olmasın)
    const best = toks.map((_, j) => Math.max(0, ...M.map((r) => r[j])));
    return idx.map((e, i) => { let sc = 0; for (let j = 0; j < toks.length; j++) { const v = M[i][j]; if (!v || (best[j] >= 6 && v <= 3)) return null; sc += v; } return { p: e.p, sc: sc + (stockOf(e.p) ? 1 : 0) + (e.p.is_new ? 0.4 : 0) }; })
      .filter(Boolean).sort((a, b) => b.sc - a.sc).map((x) => x.p);
  }
  function didYouMean(q) {
    const toks = words(q); if (!toks.length) return '';
    const vocab = new Set(); sIndex().forEach((e) => { e.F.name.forEach((w) => vocab.add(w)); e.F.mid.forEach((w) => vocab.add(w)); });
    SYN.forEach((g) => g.forEach((w) => vocab.add(w)));
    const out = toks.map((tk) => { if (searchAll(tk).length) return tk; let best = '', bd = 3; for (const w of vocab) { if (Math.abs(w.length - tk.length) > 2) continue; const d = lev(tk, w, 2); if (d < bd) { bd = d; best = w; } } return best || tk; });
    const s = out.join(' '); return s !== toks.join(' ') && searchAll(s).length ? s : '';
  }
  // eşleşen harfleri vurgula (sadeleştirilmiş metin üzerinden konum eşlemesiyle)
  function hilite(text, q) {
    const toks = words(q).filter((w) => w.length >= 2); if (!toks.length) return esc(text);
    let n = '', map = []; for (let i = 0; i < text.length; i++) { const c = nrm(text[i]); for (const ch of c) { n += ch; map.push(i); } }
    const mark = new Array(text.length).fill(false);
    for (const tk of toks) { let i = -1; while ((i = n.indexOf(tk, i + 1)) >= 0) { const st = i === 0 || /[^a-z0-9]/.test(n[i - 1]); if (!st) continue; for (let k = i; k < i + tk.length; k++) mark[map[k]] = true; } }
    let out = '', on = false; for (let i = 0; i < text.length; i++) { if (mark[i] !== on) { out += mark[i] ? '<mark>' : '</mark>'; on = mark[i]; } out += esc(text[i]); } return out + (on ? '</mark>' : '');
  }
  const POP_DEF = { tr: ['vizon manto', 'tilki', 'deri ceket', 'etol', 'yelek', 'samur', 'kürk şapka'], en: ['mink coat', 'fox', 'leather jacket', 'stole', 'vest', 'sable', 'fur hat'], hr: ['bunda od nerca', 'lisica', 'kožna jakna', 'etola', 'prsluk', 'samur', 'krznena kapa'], ro: ['palton nurcă', 'vulpe', 'jachetă din piele', 'etolă', 'vestă', 'samur', 'căciulă de blană'] };
  function popularTerms() {
    const srv = (C.popular?.[lang] || []).filter((x) => searchAll(x).length);
    const def = (POP_DEF[lang] || POP_DEF.en).filter((x) => searchAll(x).length && !srv.some((y) => nrm(y) === nrm(x)));
    return [...srv.map((x) => [x, true]), ...def.map((x) => [x, false])].slice(0, 7);
  }
  const recentGet = () => store.get('vp-recent', []).filter((x) => typeof x === 'string').slice(0, 6);
  const recentAdd = (q) => { const v = q.trim(); if (v.length < 2) return; store.set('vp-recent', [v, ...recentGet().filter((x) => nrm(x) !== nrm(v))].slice(0, 6)); };
  const logSearch = (q, hits) => { const v = q.trim(); if (v.length < 2) return; api('/api/search-log', { method: 'POST', body: JSON.stringify({ q: v, lang, hits }) }).catch(() => {}); };
  const magIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M15.2 15.2 20 20" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';

  let srOpen = false, srFx = null, srLast = '', srT = 0;
  function searchPanel() {
    let el = $('#srch'); if (el) return el;
    el = document.createElement('div'); el.id = 'srch'; el.className = 'srch'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<canvas class="srcv" aria-hidden="true"></canvas><div class="srin"><div class="srbar"><span class="srmag">${magIco}</span><label class="vh" for="srq"></label><input id="srq" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-autocomplete="list" aria-controls="srbody" aria-expanded="false"><button type="button" class="srx" id="srClose"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.3" fill="none"/></svg></button></div><div class="srbody" id="srbody" role="listbox"></div></div>`;
    document.body.append(el);
    const inp = $('#srq', el);
    inp.addEventListener('input', () => { paintSearch(); srFx?.type(inp); });
    inp.addEventListener('keydown', (e) => {
      const items = $$('[data-sr]', el), i = items.findIndex((x) => x.classList.contains('act'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; const n = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length; items.forEach((x) => x.classList.toggle('act', x === items[n])); inp.setAttribute('aria-activedescendant', items[n].id); items[n].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); if (i >= 0) items[i].click(); else if (inp.value.trim()) commit(inp.value, null); }
    });
    $('#srClose', el).onclick = closeSearch;
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-q]'); if (a) { e.preventDefault(); inp.value = a.dataset.q; paintSearch(); srFx?.type(inp, true); inp.focus(); return; }
      const c = e.target.closest('[data-clear]'); if (c) { store.set('vp-recent', []); paintSearch(); inp.focus(); return; }
      const r = e.target.closest('a[data-sr]'); if (r) { const v = inp.value.trim(); if (v) { recentAdd(v); logSearch(v, +r.dataset.n || 1); } setTimeout(closeSearch, 0); }
    });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeSearch(); } if (e.key === 'Tab') { const f = $$('input,button,a[href]', el).filter((x) => x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });
    return el;
  }
  function commit(q, n) { const v = q.trim(); const hits = n ?? searchAll(v).length; recentAdd(v); logSearch(v, hits); closeSearch(); go(href('shop') + '?q=' + encodeURIComponent(v)); }
  function paintSearch() {
    const el = $('#srch'), inp = $('#srq', el), body = $('#srbody', el), q = inp.value.trim();
    inp.setAttribute('aria-expanded', 'true'); inp.removeAttribute('aria-activedescendant');
    if (!q) {
      const pop = popularTerms(), rec = recentGet();
      const tr = '<svg class="srtr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16l5-5 4 4 7-7M15 8h5v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const rep = (id) => C.products.find((p) => inSalon(p, id) && p.featured) || C.products.find((p) => inSalon(p, id));
      const picks = [...C.products.filter((p) => p.featured), ...C.products.filter((p) => !p.featured && p.is_new), ...C.products.filter((p) => !p.featured && !p.is_new)].slice(0, 6);
      body.innerHTML = `${pop.length ? `<section class="srsec"><p class="caps srh">${t('srPopular')}</p><div class="srchips srpop2">${pop.map(([x, real], i) => `<a href="${href('shop')}?q=${encodeURIComponent(x)}" data-q="${esc(x)}">${real && i < 3 ? tr : ''}${esc(x)}</a>`).join('')}</div></section>` : ''}
        ${rec.length ? `<section class="srsec"><div class="srhrow"><p class="caps srh">${t('srRecent')}</p><button type="button" class="lnk srclr" data-clear>${t('srClear')}</button></div><div class="srchips">${rec.map((x) => `<button type="button" data-q="${esc(x)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v5l3 2M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>${esc(x)}</button>`).join('')}</div></section>` : ''}
        <section class="srsec"><p class="caps srh">${t('salons')}</p><div class="srsal2">${SALON_IDS.map((id, i) => { const r = rep(id); return `<a href="${href('salon/' + id)}" data-sr id="sr-s${i}" data-n="1"><span class="srth">${(S().decor?.salon || {})[id] ? `<img src="/uploads/${esc(String(S().decor.salon[id]).replace(/\.(webp|jpg|png)$/, '-s.$1'))}" alt="" loading="lazy" data-fb="/uploads/${esc(S().decor.salon[id])}">` : r ? art(r) : ''}</span><span class="srsx"><b>${esc(salonName(id))}</b><small>${(() => { const n = C.products.filter((p) => inSalon(p, id)).length; return n ? t('srCount', { n }) : t('soonEb'); })()}</small></span><svg class="srar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`; }).join('')}</div></section>
        ${picks.length ? `<section class="srsec"><div class="srhrow"><p class="caps srh">${t('featured')}</p><a class="lnk srclr" href="${href('shop')}" data-sr id="sr-all" data-n="1">${t('viewAll')}</a></div><div class="srpicks">${picks.map((p) => `<a href="${href('p/' + p.slug)}"><span class="srpth">${art(p)}</span><b>${esc(L(p, 'name'))}</b>${NOPRICE() ? '' : `<small>${priceHtml(p)}</small>`}</a>`).join('')}</div></section>` : ''}`;
      srFx?.hits(-1); return;
    }
    const res = searchAll(q), dym = res.length ? '' : didYouMean(q);
    const tq = words(q), cats = SALON_IDS.filter((id) => tq.some((tk) => words(salonName(id)).some((w) => w.startsWith(tk)) || (synOf(tk) >= 0 && SYN[synOf(tk)].some((s) => words(salonName(id)).includes(s)))));
    const types = Object.keys(window.VP_TYPES).filter((ty) => C.products.some((p) => p.type === ty) && tq.some((tk) => { const g = synOf(tk); return (g >= 0 && SYNI.get(nrm(ty)) === g) || nrm(typeName(ty)).startsWith(tk); }));
    srFx?.hits(res.length);
    if (!res.length) {
      body.innerHTML = `<div class="srnone"><p class="srnq">${t('srNone', { q: esc(q) })}</p>${dym ? `<p>${t('srDym')} <button type="button" class="lnk" data-q="${esc(dym)}">${esc(dym)}</button></p>` : `<p class="muted">${t('srNoneP')}</p>`}</div>
        <section class="srsec"><p class="caps srh">${t('srPopular')}</p><div class="srchips">${popularTerms().map(([x]) => `<button type="button" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div></section>`;
      return;
    }
    const top = res.slice(0, 6);
    body.innerHTML = `${cats.length || types.length ? `<div class="srchips srcats">${cats.map((id) => `<a href="${href('salon/' + id)}" data-sr id="sr-c${id}" data-n="${res.length}">${esc(salonName(id))}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></a>`).join('')}${types.map((ty) => `<button type="button" data-q="${esc(typeName(ty))}">${esc(typeName(ty))}</button>`).join('')}</div>` : ''}
      <section class="srsec"><div class="srhrow"><p class="caps srh">${t('srPieces')}</p><span class="caps muted">${t('pieces', { n: res.length })}</span></div>
      <ul class="srres">${top.map((p, i) => `<li><a href="${href('p/' + p.slug)}" data-sr id="sr-p${i}" data-n="${res.length}" role="option"><span class="srth">${art(p)}</span><span class="srtx"><b>${hilite(L(p, 'name'), q)}</b><small>${esc(typeName(p.type))} · ${esc(salonName(p.salon))}${SHOW() || stockOf(p) ? '' : ` · ${t('soldOutShort')}`}</small></span><span class="srpr">${priceHtml(p)}</span></a></li>`).join('')}</ul></section>
      <a class="srall" href="${href('shop')}?q=${encodeURIComponent(q)}" data-sr id="sr-all" data-n="${res.length}"><span>${t('srAll', { n: res.length })}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></a>`;
  }
  function openSearch(pre) {
    const el = searchPanel(), inp = $('#srq', el);
    if (srOpen) return inp.focus();
    closeMenu(); srOpen = true; lastFocus = document.activeElement;
    el.setAttribute('aria-label', t('search')); inp.placeholder = t('srPh'); $('label[for=srq]', el).textContent = t('search');
    $('#srClose', el).setAttribute('aria-label', t('close'));
    if (typeof pre === 'string') inp.value = pre;
    el.hidden = false; document.body.classList.add('sr-open'); underlay(true);
    // iPhone/Android: klavye yalnız dokunuşun içinde (senkron) odaklanırsa açılır; bu yüzden odak hemen, görünme animasyonundan önce
    inp.focus({ preventScroll: true });
    paintSearch();
    requestAnimationFrame(() => { el.classList.add('on'); if (document.activeElement !== inp) inp.focus({ preventScroll: true }); });
    srFx = window.VPFur?.searchDust ? VPFur.searchDust($('.srcv', el), { reduce: RM }) : null;
   
  }
  function closeSearch() {
    const el = $('#srch'); if (!el || !srOpen) return;
    srOpen = false; el.classList.remove('on'); document.body.classList.remove('sr-open'); underlay(document.body.classList.contains('menu-open'));
    srFx?.stop(); srFx = null;
    setTimeout(() => { if (!srOpen) el.hidden = true; }, 320);
    lastFocus?.focus?.({ preventScroll: true });
  }
  $('#srchBtn')?.addEventListener('click', () => openSearch());
  $('#srchBtn2')?.addEventListener('click', () => { closeMenu(); openSearch(); });
  // mobilde arama menünün en üstünde (header'da yalnız menü, logo ve sepet)
  $('#menuSrch')?.addEventListener('click', () => { closeMenu(); openSearch(); });
  addEventListener('keydown', (e) => {
    const tg = e.target, typing = tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); srOpen ? closeSearch() : openSearch(); }
    else if (e.key === '/' && !typing && !srOpen) { e.preventDefault(); openSearch(); }
  });

  /* ---------- shop (all pieces) ---------- */
  function shop() {
    title(t('allPieces'));
    const pb = (S().decor?.page || {}).shop;
    V.innerHTML = `<header class="phead${pb ? ' pban' : ''}"${pb ? ` style="--pb:url('/uploads/${esc(pb)}')"` : ''}><p class="caps eb">${t('season')}</p><h1>${t('allPieces')}</h1></header><div class="band" style="padding-top:0"><div class="wrap" id="lst"></div></div>`;
    return listing($('#lst'), null, new URLSearchParams(location.search).get('q') || '');
  }
  // ürün listesi + şık filtre paneli; salon sayfasında salon sabit (lock)
  function listing(host, lock, q0) {
    let q = q0 || '', sort = 'feat';
    host.classList.add('lxl'); host.closest('.band')?.classList.add('lxlband');
    // filtre durumu: salon (tek), tür / renk / beden / fiyat (çoklu)
    const F = { salon: lock || 'all', type: new Set(), color: new Set(), size: new Set(), price: new Set() };
    const SZ = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'ONE'];
    const PR = [[0, 500], [500, 1000], [1000, 2500], [2500, 1e9]];
    const prLbl = ([lo, hi]) => (hi >= 1e9 ? `${money(conv(lo))} +` : lo ? `${money(conv(lo))} – ${money(conv(hi))}` : `< ${money(conv(hi))}`);
    const colorKey = (p) => (L(p, 'color') || '').trim();
    const types = [...new Set(C.products.map((p) => p.type))].filter(Boolean);
    const colors = [...new Map(C.products.filter(colorKey).map((p) => [colorKey(p), p.color])).entries()];
    const sizes = SZ.filter((z) => C.products.some((p) => p.sizes.some((x) => x.size === z)));
    const ICF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/><circle cx="16" cy="7" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="17" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
    const ICG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>', ICB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
    let dens = store.get('vp-dens', 'a');
    host.innerHTML = `
      <nav class="lxchips" id="lxChips" aria-label="${esc(t('fType'))}"></nav>
      <div class="ftool"><button type="button" class="fltbtn" id="fOpen" aria-haspopup="dialog">${ICF}<span>${t('fBtn')}</span><i id="fN"></i></button>
        <p class="caps muted fcount" id="count" aria-live="polite"></p>
        <div class="lxdens" role="group" aria-label="${esc(t('lxView'))}"><button type="button" data-dens="a" aria-label="${esc(t('lxViewGrid'))}">${ICG}</button><button type="button" data-dens="b" aria-label="${esc(t('lxViewLarge'))}">${ICB}</button></div>
        <div class="fsort2"><button type="button" class="fsbtn" id="sortBtn" aria-haspopup="listbox" aria-expanded="false"><span class="fsl">${t('sortBy')}</span><b id="sortLbl">${t('sortFeat')}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><ul class="fsmenu" id="sortMenu" role="listbox" hidden>${[['feat', t('sortFeat')], ['new', t('sortNew')], ...(NOPRICE() ? [] : [['low', t('sortLow')], ['high', t('sortHigh')]])].map(([v, l]) => `<li role="option" tabindex="-1" data-sort="${v}" aria-selected="${v === 'feat'}">${l}</li>`).join('')}</ul></div></div>
      <div class="ftags" id="fTags"></div>
      <div class="grid" id="grid"></div>
      <div class="fpanel" id="fPanel" role="dialog" aria-modal="true" aria-labelledby="fH" hidden><div class="fbg" data-fclose></div><aside class="fbox">
        <div class="fhd"><h2 id="fH">${t('fBtn')}</h2><button type="button" class="fx" data-fclose aria-label="${esc(t('close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.4" fill="none"/></svg></button></div>
        <div class="fbody" id="fBody"></div>
        <div class="fft"><button type="button" class="lnk" id="fClear">${t('fClear')}</button><button type="button" class="btn" id="fGo"></button></div></aside></div>`;
    const match = (p, skip) => (skip === 'salon' || F.salon === 'all' || inSalon(p, F.salon))
      && (skip === 'type' || !F.type.size || F.type.has(p.type))
      && (skip === 'color' || !F.color.size || F.color.has(colorKey(p)))
      && (skip === 'size' || !F.size.size || p.sizes.some((x) => F.size.has(x.size) && (SHOW() || x.stock > 0)))
      && (skip === 'price' || !F.price.size || [...F.price].some((i) => p.price_eur >= PR[i][0] && p.price_eur < PR[i][1]));
    const base = () => (q.trim() ? searchAll(q.trim()) : C.products).filter((p) => !lock || inSalon(p, lock));
    const list = () => {
      let l = base().filter((p) => match(p));
      if (F.salon !== 'all' && !q.trim()) l = salonSort(l, F.salon);
      if (sort === 'low') l = [...l].sort((a, b) => a.price_eur - b.price_eur);
      if (sort === 'high') l = [...l].sort((a, b) => b.price_eur - a.price_eur);
      if (sort === 'new') l = [...l].sort((a, b) => b.is_new - a.is_new);
      return l;
    };
    const nActive = () => (F.salon !== 'all' && !lock ? 1 : 0) + F.type.size + F.color.size + F.size.size + F.price.size;
    const cnt = (k, test) => base().filter((p) => match(p, k) && test(p)).length;
    const body = () => {
      const opt = (k, v, lbl, n, extra = '') => `<label class="fo${n ? '' : ' off'}"><input type="${k === 'salon' ? 'radio' : 'checkbox'}" name="f_${k}" value="${esc(v)}" ${(k === 'salon' ? F.salon === v : F[k].has(k === 'price' ? +v : v)) ? 'checked' : ''}${!n && !(k === 'salon' ? F.salon === v : F[k].has(k === 'price' ? +v : v)) ? ' disabled' : ''}>${extra}<span>${lbl}</span><small>${n}</small></label>`;
      return `${lock ? '' : `<section class="fsec"><h3>${t('salons')}</h3>${['all', ...SALON_IDS].map((id) => opt('salon', id, id === 'all' ? t('filterAll') : esc(salonName(id)), id === 'all' ? base().filter((p) => match(p, 'salon')).length : cnt('salon', (p) => inSalon(p, id)))).join('')}</section>`}
        ${types.length > 1 ? `<section class="fsec"><h3>${t('fType')}</h3>${types.map((ty) => opt('type', ty, esc(typeName(ty)), cnt('type', (p) => p.type === ty))).join('')}</section>` : ''}
        ${colors.length > 1 ? `<section class="fsec"><h3>${t('fColor')}</h3><div class="fcol">${colors.map(([c, hex]) => opt('color', c, esc(c), cnt('color', (p) => colorKey(p) === c), `<i class="fsw" style="background:${esc(hex || '#ccc')}"></i>`)).join('')}</div></section>` : ''}
        ${sizes.length > 1 ? `<section class="fsec"><h3>${t('size')}</h3><div class="fsz">${sizes.map((z) => opt('size', z, z === 'ONE' ? t('oneSize') : z, cnt('size', (p) => p.sizes.some((x) => x.size === z && (SHOW() || x.stock > 0))))).join('')}</div></section>` : ''}
        ${NOPRICE() ? '' : `<section class="fsec"><h3>${t('fPrice')}</h3>${PR.map((r, i) => opt('price', i, prLbl(r), cnt('price', (p) => p.price_eur >= r[0] && p.price_eur < r[1]))).join('')}</section>`}`;
    };
    const tags = () => {
      const tg = [];
      if (q.trim()) tg.push(['q', '', `“${esc(q.trim())}”`]);
      if (F.salon !== 'all' && !lock) tg.push(['salon', F.salon, esc(salonName(F.salon))]);
      F.type.forEach((v) => tg.push(['type', v, esc(typeName(v))]));
      F.color.forEach((v) => tg.push(['color', v, esc(v)]));
      F.size.forEach((v) => tg.push(['size', v, v === 'ONE' ? t('oneSize') : esc(v)]));
      F.price.forEach((v) => tg.push(['price', v, prLbl(PR[v])]));
      return tg.length ? tg.map(([k, v, l]) => `<button type="button" data-rm="${k}" data-v="${esc(v)}">${l}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></button>`).join('') + (tg.length > 1 ? `<button type="button" class="lnk" data-rm="all">${t('fClear')}</button>` : '') : '';
    };
    const draw = () => {
      const l = list(), n = nActive(), soon = !l.length && !q.trim() && F.salon !== 'all' && n === (lock ? 0 : 1);
      $('#count').textContent = soon ? '' : t('pieces', { n: l.length });
      $('#fN').textContent = n || ''; $('#fOpen').classList.toggle('on', n > 0);
      $('#fTags').innerHTML = tags();
      { const avail = types.filter((ty) => base().some((p) => p.type === ty && match(p, 'type'))), one = F.type.size === 1 ? [...F.type][0] : '';
        $('#lxChips').innerHTML = avail.length > 1 ? `<button type="button" data-chip="" class="${F.type.size ? '' : 'on'}">${t('filterAll')}</button>` + avail.map((ty) => `<button type="button" data-chip="${esc(ty)}" class="${one === ty ? 'on' : ''}">${esc(typeName(ty))}<small>${base().filter((p) => p.type === ty && match(p, 'type')).length}</small></button>`).join('') : ''; }
      $('#grid').classList.toggle('dens-b', dens === 'b'); $$('[data-dens]', host).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dens === dens)));
      const plain = !q && sort === 'feat' && !F.type.size && !F.color.size && !F.size.size && !F.price.size && l.length >= 6;
      const edI = (S().decor?.ed || {}).craft1 || (S().decor?.ed || {}).svc1, wa = (S().store?.whatsapp || '').replace(/\D/g, '');
      const edTile = plain && edI && l.length >= 9 ? `<a class="lxed" ${wa ? `href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener"` : `href="${href('contact-us')}"`}><img src="/uploads/${esc(edI)}" alt="" loading="lazy" decoding="async"><span><small class="caps">${t('service')}</small><b>${t('s1t')}</b><i class="caps">${t('waAsk')}</i></span></a>` : '';
      $('#grid').classList.toggle('lxfeat', plain);
      $('#grid').innerHTML = (l.length ? l.map((p, i) => cardHtml(p) + (i === 7 ? edTile : '')).join('') : '') || (soon ? `<div class="gsoon"><p class="caps eb">${t('soonEb')}</p><h3>${esc(salonName(F.salon))}</h3><p>${t('atSoon')}</p><a class="btn ghost" href="https://wa.me/${esc(S().store.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp</a></div>` : `<div class="gsoon"><h3>${t('noMatch')}</h3><button type="button" class="btn ghost" data-rm="all">${t('fClear')}</button></div>`);
      if (plain) { const c0 = $('#grid .card'); c0 && $$('img', c0).forEach((im) => { const fsrc = im.getAttribute('src'); if (/-s\.(webp|jpg|png)$/.test(fsrc)) im.src = fsrc.replace(/-s\.(webp|jpg|png)$/, '.$1'); }); }
      if (!$('#fPanel').hidden) { $('#fBody').innerHTML = body(); $('#fGo').textContent = t('fShow', { n: l.length }); }
      favPaint();
    };
    const panel = $('#fPanel');
    const openF = () => { $('#fBody').innerHTML = body(); $('#fGo').textContent = t('fShow', { n: list().length }); panel.hidden = false; document.body.classList.add('f-open'); requestAnimationFrame(() => panel.classList.add('on')); $('.fx', panel).focus({ preventScroll: true }); };
    const closeF = () => { panel.classList.remove('on'); document.body.classList.remove('f-open'); setTimeout(() => { panel.hidden = true; }, 320); $('#fOpen').focus({ preventScroll: true }); };
    $('#fOpen').onclick = openF;
    panel.addEventListener('click', (e) => { if (e.target.closest('[data-fclose]')) closeF(); });
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeF(); } });
    $('#fGo').onclick = closeF;
    $('#fClear').onclick = () => { F.salon = lock || 'all'; ['type', 'color', 'size', 'price'].forEach((k) => F[k].clear()); draw(); };
    $('#fBody').addEventListener('change', (e) => {
      const i = e.target; if (!i.name) return; const k = i.name.slice(2);
      if (k === 'salon') F.salon = i.value; else { const v = k === 'price' ? +i.value : i.value; i.checked ? F[k].add(v) : F[k].delete(v); }
      draw();
    });
    host.addEventListener('click', (e) => {
      const ch = e.target.closest('[data-chip]');
      if (ch) { F.type.clear(); if (ch.dataset.chip) F.type.add(ch.dataset.chip); draw(); ch.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' }); return; }
      const dv = e.target.closest('[data-dens]');
      if (dv) { dens = dv.dataset.dens; store.set('vp-dens', dens); draw(); return; }
      const b = e.target.closest('[data-rm]'); if (!b) return;
      const k = b.dataset.rm, v = b.dataset.v;
      if (k === 'all') { F.salon = lock || 'all'; ['type', 'color', 'size', 'price'].forEach((x) => F[x].clear()); q = ''; }
      else if (k === 'q') q = '';
      else if (k === 'salon') F.salon = 'all';
      else F[k].delete(k === 'price' ? +v : v);
      if (!q && !lock) history.replaceState(history.state, '', href('shop'));
      draw();
    });
    { const sb = $('#sortBtn'), sm = $('#sortMenu');
      const close = () => { sm.hidden = true; sb.setAttribute('aria-expanded', 'false'); };
      sb.onclick = (e) => { e.stopPropagation(); const open = sm.hidden; sm.hidden = !open; sb.setAttribute('aria-expanded', String(open)); if (open) $('[aria-selected="true"]', sm)?.focus(); };
      sm.onclick = (e) => { const li = e.target.closest('[data-sort]'); if (!li) return; sort = li.dataset.sort; $$('[data-sort]', sm).forEach((x) => x.setAttribute('aria-selected', x === li)); $('#sortLbl').textContent = li.textContent; close(); draw(); sb.focus(); };
      sm.onkeydown = (e) => { const items = $$('[data-sort]', sm), k = items.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(items.length - 1, k + 1)].focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(0, k - 1)].focus(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.activeElement.click(); } else if (e.key === 'Escape') { e.stopPropagation(); close(); sb.focus(); } };
      if (!window.__fsC) { window.__fsC = 1; document.addEventListener('click', (e) => { if (!e.target.closest('.fsort2')) { const m = $('#sortMenu'); if (m) { m.hidden = true; $('#sortBtn')?.setAttribute('aria-expanded', 'false'); } } }); } }
    draw();
    return () => document.body.classList.remove('f-open');
  }




  /* Tekrarlanabilir (dikişsiz) duman dokusu: 4 oktavlı değer gürültüsü, bir kez üretilip tüm sahnelerde paylaşılır. */
  let SMOKE = null;
  function smokeTex() {
    if (SMOKE) return SMOKE;
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), img = g.createImageData(N, N), acc = new Float32Array(N * N);
    let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    let amp = 1, tot = 0;
    for (const cells of [4, 8, 16, 32]) {
      const grid = Float32Array.from({ length: cells * cells }, r), cs = N / cells;
      for (let y = 0; y < N; y++) {
        const gy = y / cs, y0 = Math.floor(gy), fy = gy - y0, sy = fy * fy * (3 - 2 * fy), r0 = y0 * cells, r1 = ((y0 + 1) % cells) * cells;
        for (let x = 0; x < N; x++) {
          const gx = x / cs, x0 = Math.floor(gx), fx = gx - x0, sx = fx * fx * (3 - 2 * fx), x1 = (x0 + 1) % cells;
          const a = grid[r0 + x0] + (grid[r0 + x1] - grid[r0 + x0]) * sx, b = grid[r1 + x0] + (grid[r1 + x1] - grid[r1 + x0]) * sx;
          acc[y * N + x] += (a + (b - a) * sy) * amp;
        }
      }
      tot += amp; amp *= 0.55;
    }
    for (let i = 0; i < N * N; i++) { const a = Math.max(0, Math.min(1, (acc[i] / tot - 0.4) * 2.4)); img.data[i * 4] = 255; img.data[i * 4 + 1] = 240; img.data[i * 4 + 2] = 218; img.data[i * 4 + 3] = a * a * 255; }
    g.putImageData(img, 0, 0);
    return (SMOKE = c);
  }

  /* ---------- canvas showroom: gallery lighting ----------
     Katmanlar: (1) önbelleğe alınmış oda: sıva dokulu duvar, pervazlı paneller, süpürgelik, cilalı zemin, tavan rayı
     (2) her parça için ray spotu: armatür ve lens parlaması, hacimli ışık konisi, duvarda keskin kenarlı ışık yelpazesi,
     zeminde ışık havuzu (3) konilerin içinde süzülen toz (4) vinyet ve film grenı. Üzerine gelinen parça aydınlanır, diğerleri kısılır. */
  function startRoom(sceneId, opts = {}) {
    const scene = $('#' + sceneId), cv = $('canvas', scene), cx = cv.getContext('2d'), rack = $('.rack', scene), rail = $('.rail', scene);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PAL = {
      dark: { w0: '#3a2c23', w1: '#21170f', plaster: 0.05, pnHi: 'rgba(255,230,190,.06)', pnLo: 'rgba(0,0,0,.35)', f0: '#1a120d', f1: '#070504', sheen: 'rgba(255,220,170,.05)', amb: 'rgba(0,0,0,.62)', lt: '255,214,160', comp: 'screen', beam: 0.13, wash: 0.62, pool: 0.5, glare: 0.9, track: '#0c0907', can: '#151210', vg: 0.75, grain: 0.06, dust: '255,228,190', smoke: 0.5, mist: 0.16 },
      light: { w0: '#f4ece1', w1: '#e3d6c4', plaster: 0.035, pnHi: 'rgba(255,255,255,.55)', pnLo: 'rgba(110,80,50,.16)', f0: '#cdb9a0', f1: '#a8927a', sheen: 'rgba(255,255,255,.18)', amb: 'rgba(96,70,44,.30)', lt: '255,246,226', comp: 'screen', beam: 0.10, wash: 0.55, pool: 0.4, glare: 0.75, track: '#2a211b', can: '#3a2f27', vg: 0.28, grain: 0.035, dust: '255,250,235', smoke: 0.34, mist: 0.2 },
    };
    // Salon tonları: her salonun duvarı, zemini ve ışığı kendine özgü (askı rengi CSS'te: [data-salon]). Salon değişince oda yumuşakça yeni tona geçer.
    const TONE = {
      mink: { dark: {}, light: {} },
      leather: { dark: { w0: '#40271a', w1: '#1f130b', f0: '#190e08', f1: '#060302', lt: '255,198,140', dust: '255,214,170', pnHi: 'rgba(255,200,150,.07)' }, light: { w0: '#eddcc7', w1: '#d5b896', f0: '#b48c64', f1: '#8a6646', lt: '255,236,206', pnLo: 'rgba(110,64,30,.18)' } },
      accessories: { dark: { w0: '#2d2e31', w1: '#161719', f0: '#121214', f1: '#050506', lt: '232,236,246', dust: '228,234,246', pnHi: 'rgba(220,230,255,.06)', sheen: 'rgba(220,230,255,.05)' }, light: { w0: '#efeeeb', w1: '#d9d6d1', f0: '#bcb6ad', f1: '#97918a', lt: '250,251,255', dust: '255,255,255', pnLo: 'rgba(60,60,70,.13)', amb: 'rgba(60,60,70,.26)' } },
      new: { dark: { w0: '#3b2725', w1: '#1f1312', f0: '#1a0f0e', f1: '#070404', lt: '255,210,188', dust: '255,222,206', pnHi: 'rgba(255,210,196,.06)' }, light: { w0: '#f6eae4', w1: '#e8d3c9', f0: '#cfb3a5', f1: '#a88c7f', lt: '255,242,234', pnLo: 'rgba(120,70,60,.14)' } },
    };
    let salonId = opts.hero || opts.ghost ? '' : opts.salon || '', prevBg = null, fadeAt = 0;
    const pal = () => { const m = mode(); return { ...PAL[m], ...(TONE[salonId]?.[m] || {}) }; };
    const host = scene.closest('.atelier,.sfull') || scene;
    const markSalon = () => { if (salonId) { host.dataset.salon = salonId; scene.dataset.salon = salonId; } };
    markSalon();
    const mode = () => (opts.hero ? (document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light') : document.documentElement.dataset.mode) === 'dark' ? 'dark' : 'light';
    let litId = undefined, W = 0, H = 0, dpr = 1, raf = 0, hov = null, bg = null, bgKey = '', visible = true;
    const level = new Map();
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // Duman, yer sisi ve toz: ekran kartında çalışan CSS katmanları (ana iş parçacığına yük yok). Canvas yalnızca oda ve ışığı çizer.
    if (!document.documentElement.style.getPropertyValue('--smoke')) document.documentElement.style.setProperty('--smoke', `url(${smokeTex().toDataURL()})`);
    const hz = document.createElement('div'); hz.className = 'haze'; hz.setAttribute('aria-hidden', 'true');
    hz.innerHTML = '<i></i><i></i>' + Array.from({ length: 16 }, () => `<b style="--x:${(rnd() * 100).toFixed(1)}%;--y:${(30 + rnd() * 65).toFixed(1)}%;--dx:${((rnd() - 0.5) * 40).toFixed(0)}px;--t:${(6 + rnd() * 8).toFixed(1)}s;--dl:-${(rnd() * 12).toFixed(1)}s;--s:${(1 + rnd() * 1.6).toFixed(1)}px"></b>`).join('');
    const mist = document.createElement('div'); mist.className = 'mist'; mist.setAttribute('aria-hidden', 'true'); mist.innerHTML = '<i></i>';
    cv.after(hz, mist);
    // sağa/sola kaydırma okları: rafı bir parça kaydırır; ortaya gelen parçanın spotu yanar
    let arrows = null;
    if (!opts.ghost && !opts.hero && !opts.noArrows) {
      arrows = document.createElement('div'); arrows.className = 'rarrows';
      arrows.innerHTML = `<button type="button" class="rprev" aria-label="${esc(t('prev'))}">${arrowSvg('M15 5l-7 7 7 7')}</button><button type="button" class="rnext" aria-label="${esc(t('next'))}">${arrowSvg('M9 5l7 7-7 7')}</button>`;
      const host = opts.arrowsIn && $(opts.arrowsIn);
      if (host) { arrows.classList.add('inrow'); host.append(arrows); } else scene.append(arrows); // ana sayfada oklar başlık satırında (yüzen düğmelerle çakışmaz)
      // spotu bir sonraki/önceki parçaya taşır; salonun sonunda bir sonraki salona geçer
      const stepBy = (d) => {
        const els = $$('.piece', rack); if (!els.length && !opts.onEdge) return;
        let i = els.findIndex((el) => el.dataset.id === litId) + d;
        if (i < 0 || i >= els.length) {
          if (opts.onEdge) { const next = opts.onEdge(d); show(next); const e2 = $$('.piece', rack); const pick = d > 0 ? e2[0] : e2[e2.length - 1]; if (pick) { hov = pick.dataset.id; once(); } return; }
          i = (i + els.length) % els.length;
        }
        const el = els[i]; hov = el.dataset.id;
        const rr = rack.getBoundingClientRect(), er = el.getBoundingClientRect();
        rack.scrollBy({ left: er.left + er.width / 2 - (rr.left + rr.width / 2), behavior: reduce ? 'auto' : 'smooth' });
        once();
      };
      $('.rprev', arrows).onclick = () => stepBy(-1); $('.rnext', arrows).onclick = () => stepBy(1);
    }
    const syncArrows = () => {}; // oklar her zaman etkin: uçta bir sonraki salona geçer
    const trackY = () => (opts.hero ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mh')) || 100) + 14 : 16);
    const floorY = () => H * (opts.hero ? 0.9 : 0.86);

    function buildBg() {
      const P = pal(), b = document.createElement('canvas'); b.width = W * dpr; b.height = H * dpr;
      const g = b.getContext('2d'); g.scale(dpr, dpr);
      const fy = floorY(), ty = trackY();
      let gr = g.createLinearGradient(0, 0, 0, fy); gr.addColorStop(0, P.w0); gr.addColorStop(1, P.w1); g.fillStyle = gr; g.fillRect(0, 0, W, fy);
      // sıva dokusu
      const n = document.createElement('canvas'); n.width = n.height = 160; const nx = n.getContext('2d'), id = nx.createImageData(160, 160);
      for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      nx.putImageData(id, 0, 0); g.globalAlpha = P.plaster; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W, fy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // pervazlı paneller
      const top = ty + 40, bottom = fy - 46, cols = Math.max(3, Math.round(W / 260)), pw = W / cols;
      for (let i = 0; i < cols; i++) {
        const x0 = i * pw + 22, x1 = (i + 1) * pw - 22;
        g.strokeStyle = P.pnLo; g.lineWidth = 2; g.strokeRect(x0 + 1, top + 1, x1 - x0, bottom - top);
        g.strokeStyle = P.pnHi; g.lineWidth = 1; g.strokeRect(x0, top, x1 - x0, bottom - top);
        g.strokeStyle = P.pnLo; g.lineWidth = 1; g.strokeRect(x0 + 12, top + 12, x1 - x0 - 24, bottom - top - 24);
        g.strokeStyle = P.pnHi; g.strokeRect(x0 + 13, top + 13, x1 - x0 - 24, bottom - top - 24);
      }
      // süpürgelik
      g.fillStyle = P.pnLo; g.fillRect(0, fy - 22, W, 22); g.fillStyle = P.pnHi; g.fillRect(0, fy - 22, W, 1.5);
      // cilalı zemin
      gr = g.createLinearGradient(0, fy, 0, H); gr.addColorStop(0, P.f0); gr.addColorStop(1, P.f1); g.fillStyle = gr; g.fillRect(0, fy, W, H - fy);
      g.strokeStyle = mode() === 'dark' ? 'rgba(0,0,0,.14)' : 'rgba(80,55,30,.07)'; g.lineWidth = 1;
      for (let y = fy + 8, k = 0; y < H; y += 6 + k * 2.2, k++) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      gr = g.createLinearGradient(0, fy, 0, fy + (H - fy) * 0.6); gr.addColorStop(0, P.sheen); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, fy, W, H - fy);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, fy, W, 2);
      // ortam ışığı (oda karanlık, spotlar aydınlatır)
      g.fillStyle = P.amb; g.globalCompositeOperation = 'multiply'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
      // tavan rayı
      g.fillStyle = P.track; g.fillRect(0, ty - 3, W, 6); g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(0, ty - 3, W, 1);
      bg = b;
      // vinyet (sabit, arka plana gömülü)
      const vg = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.25, W / 2, H * 0.5, Math.max(W, H) * 0.78);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${P.vg})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    }

    function light(x, w, I, P) {
      const ty = trackY(), fy = floorY(), lx = x, ly = ty + 18, half = Math.max(70, w * 0.95);
      if (![x, w, I, ty, fy].every(Number.isFinite) || fy - ly < 8) return; // boyut henüz ölçülmediyse (panel açılırken) çizme
      if (I > 0.01) {
      const poly = () => { cx.beginPath(); cx.moveTo(lx - 7, ly); cx.lineTo(lx + 7, ly); cx.lineTo(lx + half, fy); cx.lineTo(lx - half, fy); cx.closePath(); };
      cx.save(); cx.globalCompositeOperation = P.comp;
      // duvarda keskin kenarlı ışık yelpazesi (galeri "scallop")
      cx.save(); poly(); cx.clip();
      let g = cx.createRadialGradient(lx, ly + (fy - ly) * 0.18, 4, lx, ly + (fy - ly) * 0.42, (fy - ly) * 0.78);
      g.addColorStop(0, `rgba(${P.lt},${P.wash * I})`); g.addColorStop(0.45, `rgba(${P.lt},${P.wash * I * 0.42})`); g.addColorStop(1, `rgba(${P.lt},0)`);
      cx.fillStyle = g; cx.fillRect(lx - half, ly, half * 2, fy - ly);
      // hacimli ışık (havadaki pus)
      g = cx.createLinearGradient(0, ly, 0, fy); g.addColorStop(0, `rgba(${P.lt},${P.beam * I})`); g.addColorStop(1, `rgba(${P.lt},${P.beam * I * 0.15})`);
      cx.fillStyle = g; cx.fillRect(lx - half, ly, half * 2, fy - ly);
      cx.restore();
      // yumuşak taşma ışığı
      g = cx.createRadialGradient(lx, ly + (fy - ly) * 0.35, 0, lx, ly + (fy - ly) * 0.35, half * 1.6);
      g.addColorStop(0, `rgba(${P.lt},${0.1 * I})`); g.addColorStop(1, `rgba(${P.lt},0)`); cx.fillStyle = g; cx.fillRect(lx - half * 1.6, ly, half * 3.2, fy - ly + 40);
      // zemin havuzu
      cx.save(); cx.translate(lx, fy + (H - fy) * 0.32); cx.scale(1, 0.16);
      g = cx.createRadialGradient(0, 0, 0, 0, 0, half * 1.25); g.addColorStop(0, `rgba(${P.lt},${P.pool * I})`); g.addColorStop(1, `rgba(${P.lt},0)`);
      cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, half * 1.25, 0, 6.3); cx.fill(); cx.restore();
      // lens parlaması
      g = cx.createRadialGradient(lx, ly, 0, lx, ly, 30); g.addColorStop(0, `rgba(${P.lt},${P.glare * I})`); g.addColorStop(1, `rgba(${P.lt},0)`); cx.fillStyle = g; cx.fillRect(lx - 30, ly - 30, 60, 60);
      cx.restore();
      }
      // armatür (ray spotu)
      cx.save(); cx.fillStyle = P.can; cx.fillRect(lx - 2, ty, 4, 8);
      cx.translate(lx, ty + 10); cx.beginPath(); cx.moveTo(-9, -2); cx.lineTo(9, -2); cx.lineTo(7, 8); cx.lineTo(-7, 8); cx.closePath(); cx.fill();
      cx.fillStyle = I > 0.02 ? `rgba(${P.lt},${0.15 + 0.85 * I})` : 'rgba(60,50,40,.9)'; cx.beginPath(); cx.ellipse(0, 8, 6.5, 2, 0, 0, 6.3); cx.fill(); cx.restore();
    }

    // Yalnızca bir şey değişince çizilir (spot geçişi, kaydırma, boyut, mod). Geçiş bitince döngü durur.
    function paint() {
      if (!W || !H) return false;
      const P = pal(), key = `${W}x${H}:${mode()}:${salonId}`;
      if (key !== bgKey) { buildBg(); bgKey = key; }
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(bg, 0, 0);
      let fading = false;
      if (prevBg) { const k = reduce ? 1 : (performance.now() - fadeAt) / 900; if (k < 1 && prevBg.width === bg.width && prevBg.height === bg.height) { cx.globalAlpha = 1 - k * k * (3 - 2 * k); cx.drawImage(prevBg, 0, 0); cx.globalAlpha = 1; fading = true; } else prevBg = null; }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Tek spot: yalnızca üzerine gelinen parça yanar. Fare yoksa (telefon) ortadaki parça yanar.
      const sr = scene.getBoundingClientRect(), els = $$('.piece', rack);
      let lit = hov, more = false, lx = null, lw = 0;
      const rects = els.map((el) => el.getBoundingClientRect());
      if (!lit && els.length) { let best = Infinity; els.forEach((el, k) => { const r = rects[k], d = Math.abs(r.left - sr.left + r.width / 2 - W / 2); if (d < best) { best = d; lit = el.dataset.id; } }); }
      if (lit !== litId) { litId = lit; els.forEach((p) => p.classList.toggle('on', p.dataset.id === lit)); rack.classList.toggle('focus', els.length > 1); opts.onLit?.(els.findIndex((p) => p.dataset.id === lit), els.length, salonId); }
      els.forEach((el, k) => {
        const r = rects[k], x = r.left - sr.left + r.width / 2; if (x < -200 || x > W + 200) return;
        const id = el.dataset.id, target = id === lit ? 1 : 0;
        const cur = level.has(id) ? level.get(id) : 0;
        let next = reduce ? target : cur + (target - cur) * (target ? 0.09 : 0.14);
        if (Math.abs(target - next) < 0.004) next = target; else more = true;
        level.set(id, next);
        const fl = !reduce && target && next < 0.5 && next > 0.04 ? 0.8 + Math.random() * 0.32 : 1; // ampul ısınma titremesi
        light(x, r.width, next * fl, P);
        if (id === lit) { lx = x; lw = r.width; }
      });
      // duman katmanını yanan spotun ışık konisine yerleştir
      const I = lit ? level.get(lit) || 0 : 0;
      if (lx !== null) { const ty = trackY() + 18, half = Math.max(70, lw * 0.95) * 1.04; hz.style.cssText = `left:${(lx - half).toFixed(0)}px;top:${ty.toFixed(0)}px;width:${(half * 2).toFixed(0)}px;height:${(floorY() - ty).toFixed(0)}px`; }
      hz.style.opacity = (I * P.smoke).toFixed(3);
      return more || fading;
    }

    function show(id) {
      if (opts.ghost) {
        rail.hidden = true;
        rack.innerHTML = `<span class="piece ghost" data-id="ghost" aria-hidden="true"><span class="art"><svg viewBox="0 0 120 260" preserveAspectRatio="xMidYMin meet">${HANGER}</svg></span></span>`;
        level.clear(); hov = 'ghost'; litId = undefined; scene.classList.toggle('day', mode() === 'light'); once(); return;
      }
      if (id && TONE[id] && id !== salonId && !opts.hero) { if (bg && W) { prevBg = bg; fadeAt = performance.now(); } salonId = id; markSalon(); }
      let list = opts.list || salonList(id);
      // ana sayfa atölyesi: aynı modelin renkleri tek askıda (ilk renk), en çok 6 parça (mobilde 8); tamamı "Salonun tümü" bağlantısında
      if (opts.curate) { const seen = new Set(); list = list.filter((p) => !p.vgroup || (!seen.has(p.vgroup) && seen.add(p.vgroup))).slice(0, innerWidth <= 600 ? 8 : 6); }
      rail.hidden = !list.some((p) => !PED.includes(p.type) || p.images.length);
      rack.innerHTML = list.length ? list.map((p) => `<a class="piece${pieceCls(p)}" href="${href('p/' + p.slug)}" data-id="${esc(p.id)}"><span class="art">${art(p)}</span><span class="tag"><b>${esc(L(p, 'name'))}</b><small>${SHOW() ? (NOPRICE() ? esc(L(p, 'mat')) : price(p.price_eur)) : stockOf(p) ? price(p.price_eur) : t('stockNo')}</small></span></a>`).join('') : `<p class="empty">${t('emptySalon')}</p>`;
      rack.scrollLeft = 0; level.clear(); hov = null; litId = undefined; rack.classList.remove('focus'); requestAnimationFrame(syncArrows);
      // parçalar sırayla askıya asılır; hepsi ekrana sığacak genişlikte
      $$('.piece', rack).forEach((el, i) => el.style.setProperty('--i', i)); rack.classList.remove('enter'); void rack.offsetWidth; rack.classList.add('enter'); sizeRack();
      scene.classList.toggle('day', mode() === 'light');
      once();
    }
    const tick = () => { raf = 0; if (paint() && visible) raf = requestAnimationFrame(tick); };
    const once = () => { if (!raf) raf = requestAnimationFrame(tick); };
    function sizeRack() {
      const n = rack.querySelectorAll('.piece').length; if (!n || opts.ghost) return;
      const cs = getComputedStyle(rack), avail = rack.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), gap = parseFloat(cs.columnGap) || 24;
      const minW = rack.querySelector('.piece.photo') && avail > 700 ? 175 : 118; // fotoğraflar küçülmesin: sığmazsa raf kaydırılır
      // mobil: ürün sayısından bağımsız sabit boy (ekranda iki askı + bir sonrakinin ucu görünür, gerisi kaydırılır) → ürünler küçülmez
      // mobil: ortalanmış tek askı + iki yanda komşuların ucu; ürün sayısından bağımsız sabit boy, ilk ve son parça da ortaya oturur
      if (!opts.hero && innerWidth <= 600) { const pw = Math.round(Math.min(230, rack.clientWidth * 0.52)); rack.style.setProperty('--pw', `${pw}px`); rack.style.setProperty('--pad', `${Math.round((rack.clientWidth - pw) / 2)}px`); return; }
      rack.style.setProperty('--pw', `${Math.max(minW, Math.min(opts.hero ? 180 : 270, (avail - gap * (n - 1)) / n))}px`);
    }
    const fit = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; bgKey = ''; sizeRack(); once(); syncArrows(); };
    const setHov = (id) => { if (opts.ghost) return; hov = id; once(); };
    const onOver = (e) => { if (e.pointerType && e.pointerType !== 'mouse') return; const b = e.target.closest('.piece'); setHov(b ? b.dataset.id : null); };
    // dokunmatik: ilk dokunuş parçayı spotun altına alır, ışık altındaki parçaya dokununca ürün açılır
    let tapLit = false, tapTouch = false;
    rack.addEventListener('pointerdown', (e) => { const b = e.target.closest('.piece'); tapTouch = e.pointerType !== 'mouse'; tapLit = !!b && b.dataset.id === litId; }, true);
    rack.addEventListener('click', (e) => {
      const b = e.target.closest('.piece'); if (!b || !tapTouch || opts.ghost) return;
      if (!tapLit && b.dataset.id !== litId) { e.preventDefault(); setHov(b.dataset.id); const rr = rack.getBoundingClientRect(), br = b.getBoundingClientRect(); rack.scrollBy({ left: br.left + br.width / 2 - (rr.left + rr.width / 2), behavior: reduce ? 'auto' : 'smooth' }); }
    }, true);
    const roomObs = new ResizeObserver(fit); roomObs.observe(cv);
    rack.addEventListener('pointerover', onOver); rack.addEventListener('focusin', onOver);
    rack.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') setHov(null); }); rack.addEventListener('focusout', (e) => { if (!rack.contains(e.relatedTarget)) setHov(null); });
    rack.addEventListener('scroll', () => { if (hov && hov !== 'ghost') { const h = rack.querySelector(`.piece[data-id="${CSS.escape(hov)}"]`), rr = rack.getBoundingClientRect(), hr = h?.getBoundingClientRect(); if (!hr || hr.right < rr.left || hr.left > rr.right) hov = null; } once(); syncArrows(); }, { passive: true }); // kaydırınca ekrandan çıkan seçim bırakılır, ortadaki yanar
    const onMode = () => { bgKey = ''; scene.classList.toggle('day', mode() === 'light'); once(); };
    addEventListener('vp-mode', onMode);
    // görünmezken CSS animasyonları da durur
    const vis = new IntersectionObserver(([en]) => { visible = en.isIntersecting; scene.classList.toggle('vis', visible); if (visible) once(); });
    vis.observe(scene);
    show(opts.salon);
    return { show, stop: () => { cancelAnimationFrame(raf); raf = 0; visible = false; roomObs.disconnect(); vis.disconnect(); removeEventListener('vp-mode', onMode); hz.remove(); mist.remove(); arrows?.remove(); } };
  }

  /* ---------- beden tablosu ve beden önerisi ----------
     Öneri: her ölçü (göğüs, bel, kilo, boy) tablodaki beden merkezleri arasında doğrusal olarak konumlandırılır, ağırlıklı ortalaması
     alınır (göğüs en belirleyici), kalıp tercihine göre kaydırılır. Manto/ceket kat üstüne giyildiği için iki beden arasında büyük seçilir.
     Ölçüler yalnızca tarayıcıda (localStorage) saklanır. */
  const chart = () => (S().sizechart?.rows || []).filter((r) => r.size);
  const fitGet = () => store.get('vp-fit', null);
  function recommend(m, type) {
    const rows = chart(), n = rows.length; if (!n || !(m?.h > 0) || !(m?.w > 0)) return null;
    const posOf = (v, key) => {
      const c = rows.map((r) => (r[key][0] + r[key][1]) / 2); if (!(v > 0) || !c[0]) return null;
      if (v <= c[0]) return (v - c[0]) / ((c[1] - c[0]) || 1);
      for (let i = 0; i < n - 1; i++) if (v <= c[i + 1]) return i + (v - c[i]) / ((c[i + 1] - c[i]) || 1);
      return n - 1 + (v - c[n - 1]) / ((c[n - 1] - c[n - 2]) || 1);
    };
    const parts = [[posOf(m.bust, 'bust'), 0.45], [posOf(m.waist, 'waist'), 0.25], [posOf(m.w, 'weight'), m.bust ? 0.25 : 0.8], [posOf(m.h, 'height'), m.bust ? 0.05 : 0.2]].filter(([v]) => v != null);
    const wsum = parts.reduce((a, [, w]) => a + w, 0), P = parts.reduce((a, [v, w]) => a + v * w, 0) / wsum;
    const layer = ['coat', 'jacket'].includes(type), frac = P - Math.floor(P), between = frac > 0.32 && frac < 0.68;
    const shift = m.fit === -1 ? -0.4 : m.fit === 1 ? 0.55 : layer ? 0.12 : 0;
    const i = Math.max(0, Math.min(n - 1, Math.round(P + shift)));
    return { size: rows[i].size, i, between: between && layer, shifted: Math.round(P + shift) !== Math.round(P) && m.fit !== 0, over: P > n - 0.4 || P < -0.6 };
  }
  // moda çizimi tarzında ölçü figürü (Vizyon Pelle imzalı)
  const sizeFigure = () => `<svg viewBox="0 0 220 400" class="szsvg" aria-hidden="true" focusable="false">
    <text x="110" y="20" text-anchor="middle" class="szbrand">VİZYON PELLE</text>
    <g class="szbody" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="110" cy="54" rx="15" ry="19"/><path d="M103 72q-1 8-2 11M117 72q1 8 2 11"/>
      <path d="M101 83q-20 4-31 12q-6 5-8 16l-9 74q-1 6 2 8M119 83q20 4 31 12q6 5 8 16l9 74q1 6-2 8"/>
      <path d="M78 104q6 34 10 52q4 18-6 40q-10 26-6 52M142 104q-6 34-10 52q-4 18 6 40q10 26 6 52"/>
      <path d="M76 248q4 60 14 120M144 248q-4 60-14 120M110 262q-2 50-6 106M110 262q2 50 6 106"/>
      <path d="M86 368h18M116 368h18"/></g>
    <g class="szcoat" fill="none" stroke-width="1"><path d="M96 84q14 26 28 0M70 98l-6 150q46 12 92 0l-6-150"/><path d="M110 104v144" stroke-dasharray="2 4"/></g>
    <g class="sztape" fill="none" stroke-width="1.6" stroke-dasharray="4 3"><path d="M74 132q36 12 72 0"/><path d="M84 176q26 8 52 0"/><path d="M80 214q30 10 60 0"/></g>
    <g class="szlbl"><circle cx="160" cy="132" r="9"/><text x="160" y="136" text-anchor="middle">A</text><circle cx="152" cy="176" r="9"/><text x="152" y="180" text-anchor="middle">B</text><circle cx="156" cy="214" r="9"/><text x="156" y="218" text-anchor="middle">C</text></g>
    <g class="sztape" fill="none" stroke-width="1.2"><path d="M30 34v334M24 34h12M24 368h12"/></g><g class="szlbl"><circle cx="30" cy="200" r="9"/><text x="30" y="204" text-anchor="middle">D</text></g></svg>`;
  function openSheet(html, after) { const sh = $('#sheet'); $('#shBody').innerHTML = html; lastFocus = document.activeElement; sh.hidden = false; document.body.classList.add('sheet-open'); requestAnimationFrame(() => sh.classList.add('on')); $('#shClose').setAttribute('aria-label', t('close')); after?.(); $('#shClose').focus(); }
  function closeSheet() { const sh = $('#sheet'); if (sh.hidden) return; sh.classList.remove('on'); document.body.classList.remove('sheet-open'); setTimeout(() => { sh.hidden = true; }, RM ? 0 : 320); lastFocus?.focus?.({ preventScroll: true }); }
  $('#shClose').onclick = closeSheet; $('#sheet').onclick = (e) => { if (e.target.id === 'sheet') closeSheet(); };
  // mobil alt sayfa: en üstteyken aşağı çekince kapanır (iOS davranışı)
  { const box = $('#sheet .shbox'); let sy = null, dy = 0;
    box.addEventListener('touchstart', (e) => { sy = innerWidth <= 760 && box.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    box.addEventListener('touchmove', (e) => { if (sy == null) return; dy = Math.max(0, e.touches[0].clientY - sy); if (dy > 0) { box.style.transition = 'none'; box.style.transform = `translateY(${dy}px)`; } }, { passive: true });
    box.addEventListener('touchend', () => { if (sy == null) return; box.style.transition = ''; box.style.transform = ''; if (dy > 90) closeSheet(); sy = null; }, { passive: true }); }
  /* Hızlı satın alma: vitrinden çıkmadan beden seçip sepete ekleme */
  function quickBuy(p, srcEl) {
    if (!p) return;
    const name = L(p, 'name'), live = p.sizes.filter((x) => x.stock > 0);
    let pick = live.length === 1 ? live[0].size : null;
    const html = `<div class="qb"><div class="qbimg">${art(p, 0, name, true)}</div><div class="qbti"><p class="caps" style="margin:0">${esc(typeName(p.type))}</p><h2 id="shH">${esc(name)}</h2><p class="price">${priceHtml(p)}</p></div><div class="qbtx">
      ${live.length ? `<p class="lbl">${t('chooseSize')}</p><div class="sizes" role="group">${p.sizes.map((x) => `<button type="button" class="chip${x.stock <= 0 ? ' out' : ''}" data-qs="${esc(x.size)}" aria-pressed="${x.size === pick}" ${x.stock <= 0 ? 'disabled' : ''}>${esc(sizeL(x.size))}</button>`).join('')}</div>
      <button type="button" class="btn wide" id="qbAdd" ${pick ? '' : 'disabled'}>${t('add')}</button>` : `<p class="muted">${t('stockNo')}</p>`}
      <a class="ulink" href="${href('p/' + p.slug)}">${t('fullDetails')}</a></div></div>`;
    openSheet(html);
    const body = $('#shBody');
    body.onclick = (e) => {
      const c = e.target.closest('[data-qs]'); if (c && !c.disabled) { pick = c.dataset.qs; $$('[data-qs]', body).forEach((x) => x.setAttribute('aria-pressed', x === c)); $('#qbAdd').disabled = false; return; }
      if (e.target.closest('#qbAdd') && pick) { const src = srcEl && srcEl.isConnected ? srcEl : $('.qbimg', body); closeSheet(); addCart(p.id, pick, null, src); }
      if (e.target.closest('a.ulink')) closeSheet();
    };
  }
  function sizeSheet(p, onPick) {
    const rows = chart(), m = fitGet() || {}, rec = recommend(m, p.type);
    const rng = (a) => (a && a[0] ? `${a[0]}–${a[1]}` : '–');
    const typeWord = (typeName(p.type) || '').toLocaleLowerCase(loc());
    let unit = store.get('vp-unit', 'cm') === 'in' ? 'in' : 'cm', curRec = rec ? rec.size : null;
    const cvt = (a, k) => (!a || !a[0] ? '–' : unit === 'in' ? `${Math.round(a[0] * k)}–${Math.round(a[1] * k)}` : `${a[0]}–${a[1]}`);
    const tbody = () => rows.map((r) => `<tr data-size="${esc(r.size)}" class="${curRec === r.size ? 'rec' : ''}"><th scope="row">${esc(r.size)}</th><td>${esc(r.eu)}</td><td>${esc(r.tr)}</td><td>${cvt(r.bust, 1 / 2.54)}</td><td>${cvt(r.waist, 1 / 2.54)}</td><td>${cvt(r.hips, 1 / 2.54)}</td><td>${cvt(r.height, 1 / 2.54)}</td><td>${cvt(r.weight, 2.2046)}</td></tr>`).join('');
    const wlab = t('weight').replace(/ *\(.*\)/, ''), nl = (k) => esc(t(k).replace(/ *\(.*\)/, ''));
    const html = `<div class="szhd"><h2 id="shH">${t('sizeChartH')}</h2><p class="muted">${t('sizeChartP')}</p>
      <div class="sztabs" role="tablist"><button type="button" role="tab" id="szT1" aria-selected="true" aria-controls="szP1">${t('sizeChartH')}</button><button type="button" role="tab" id="szT2" aria-selected="false" aria-controls="szP2" tabindex="-1">${t('sizeFind')}</button><i class="szind" aria-hidden="true"></i></div></div>
      <div class="szpane" id="szP1" role="tabpanel" aria-labelledby="szT1">
        <div class="szbar"><span class="szunote" id="szUn">${unit === 'in' ? 'in · lb' : 'cm · kg'}</span><span class="szu" role="group" aria-label="cm / in"><button type="button" data-u="cm" aria-pressed="${unit === 'cm'}">cm</button><button type="button" data-u="in" aria-pressed="${unit === 'in'}">in</button></span></div>
        <div class="szwrap"><figure class="szfig">${sizeFigure()}<figcaption><span class="szk"><b>A</b> ${nl('bust')}</span> · <span class="szk"><b>B</b> ${nl('waist')}</span> · <span class="szk"><b>C</b> ${nl('hips')}</span> · <span class="szk"><b>D</b> ${nl('height')}</span></figcaption></figure>
        <div class="sztab"><div class="szscroll"><table class="sg szt"><thead><tr><th scope="col">${t('size')}</th><th scope="col">${t('euSize')}</th><th scope="col">${t('trSize')}</th><th scope="col" data-k="a"><i>A</i>${nl('bust')}</th><th scope="col" data-k="b"><i>B</i>${nl('waist')}</th><th scope="col" data-k="c"><i>C</i>${nl('hips')}</th><th scope="col" data-k="d"><i>D</i>${nl('height')}</th><th scope="col">${esc(wlab)}</th></tr></thead><tbody id="szBody">${tbody()}</tbody></table></div>
        <details class="meas"><summary>${t('measH')}</summary><p>${t('measBust')}<br>${t('measWaist')}<br>${t('measHips')}</p></details></div></div></div>
      <div class="szpane" id="szP2" role="tabpanel" aria-labelledby="szT2" hidden><form class="szform" id="szf" novalidate><h3>${t('sizeFind')}</h3><p class="muted">${t('sizeFindP')}</p>
        <div class="szgrid"><div class="field"><label for="fz_h">${t('height')}</label><input id="fz_h" type="number" inputmode="numeric" min="130" max="210" value="${esc(m.h || '')}" required></div>
        <div class="field"><label for="fz_w">${t('weight')}</label><input id="fz_w" type="number" inputmode="numeric" min="35" max="160" value="${esc(m.w || '')}" required></div>
        <div class="field"><label for="fz_b">${t('bust')} <small>· ${t('optional')}</small></label><input id="fz_b" type="number" inputmode="numeric" min="60" max="160" value="${esc(m.bust || '')}"></div>
        <div class="field"><label for="fz_wa">${t('waist')} <small>· ${t('optional')}</small></label><input id="fz_wa" type="number" inputmode="numeric" min="50" max="150" value="${esc(m.waist || '')}"></div></div>
        <fieldset class="fitp"><legend>${t('fitPref')}</legend>${[[-1, 'fitSnug'], [0, 'fitReg'], [1, 'fitLoose']].map(([v, k]) => `<label><input type="radio" name="fit" value="${v}" ${(m.fit ?? 0) === v ? 'checked' : ''}> <span>${t(k)}</span></label>`).join('')}</fieldset>
        <button class="btn">${t('sizeFind')}</button><p class="note" style="margin:10px 0 0">${t('sizeLocal')}</p></form>
      <div class="szres" id="szres" aria-live="polite"></div></div>`;
    openSheet(html, () => {
      const res = (r, mm) => {
        if (!r) { $('#szres').innerHTML = `<p class="err">${t('sizeNeed')}</p>`; return; }
        const has = p.sizes.find((x) => x.size === r.size), why = r.between ? t('sizeWhyBetween', { type: typeWord }) : r.shifted ? t('sizeWhyFit') : t('sizeWhyMatch');
        curRec = r.size; $$('.szt tbody tr').forEach((tr) => tr.classList.toggle('rec', tr.dataset.size === r.size));
        $('#szres').innerHTML = `<div class="szcard"><p class="caps">${t('sizeRecFor')}</p><p class="szbig">${esc(r.size)}</p><p>${esc(why)}</p>${!has ? `<p class="warn">${esc(t('sizeNotHere', { size: r.size }))}</p>` : has.stock <= 0 ? `<p class="warn">${esc(t('sizeOut', { size: r.size }))}</p>` : ''}${has ? `<button class="btn" type="button" id="szPick">${t('sizeRecPick', { size: esc(r.size) })}</button>` : ''}</div>`;
        $('#szPick')?.addEventListener('click', () => { closeSheet(); onPick(r.size); });
       
      };
      if (rec) res(rec, m);
      // sekmeler: Beden tablosu / Bedenimi bul (ok tuşlarıyla da geçilir)
      const tabs = [$('#szT1'), $('#szT2')], panes = [$('#szP1'), $('#szP2')], tl = $('.sztabs');
      const tab = (k, focus) => { tabs.forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; panes[i].hidden = i !== k; }); tl.style.setProperty('--k', k); if (focus) tabs[k].focus(); $('#sheet .shbox')?.scrollTo?.({ top: 0 }); };
      tabs.forEach((b, i) => { b.onclick = () => tab(i); b.onkeydown = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); tab(1 - i, true); } }; });
      // birim: cm/kg ↔ in/lb (tercih saklanır)
      $('.szu').onclick = (e) => { const b = e.target.closest('[data-u]'); if (!b || b.dataset.u === unit) return; unit = b.dataset.u; store.set('vp-unit', unit); $$('.szu [data-u]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.u === unit)); $('#szBody').innerHTML = tbody(); $('#szUn').textContent = unit === 'in' ? 'in · lb' : 'cm · kg'; };
      // sütun başlığına gelince figürde ilgili ölçü vurgulanır
      const fig = $('.szsvg'); $$('.szt th[data-k]').forEach((th) => { th.onmouseenter = () => fig?.setAttribute('data-hl', th.dataset.k); th.onmouseleave = () => fig?.removeAttribute('data-hl'); });
      $('#szf').onsubmit = (e) => {
        e.preventDefault();
        const num = (id) => { const v = Number($('#' + id).value); return v > 0 ? v : null; };
        const mm = { h: num('fz_h'), w: num('fz_w'), bust: num('fz_b'), waist: num('fz_wa'), fit: Number(($('input[name=fit]:checked') || {}).value || 0) };
        if (mm.h && mm.w) store.set('vp-fit', mm);
        res(recommend(mm, p.type), mm); onPick(null);
      };
    });
  }

  /* ---------- product page ---------- */
  function product(slug) {
    const p = bySlug(slug); if (!p) return notFound();
    const name = L(p, 'name'); title(name);
    let idx = 0;
    const multi = p.images.length > 1, sized = p.sizes.some((s) => s.size !== 'ONE');
    const rec = sized ? recommend(fitGet(), p.type) : null;
    const recIn = rec && p.sizes.find((s) => s.size === rec.size && s.stock > 0);
    let sel = recIn ? rec.size : (p.sizes.find((s) => s.stock > 0) || {}).size || null;
    if (varSwitch?.size && p.sizes.some((s) => s.size === varSwitch.size && s.stock > 0)) sel = varSwitch.size; // renk değişince beden korunur
    const st = S().store;
    const vars = variantsOf(p), related = C.products.filter((x) => x.id !== p.id && !(p.vgroup && x.vgroup === p.vgroup) && (inSalon(x, p.salon) || (p.also || []).some((a) => inSalon(x, a)))).slice(0, 4);
    const zt = ['TR', 'EU', 'EUROPE', 'WORLD'].map((z) => { const v = (S().shipping?.zones || {})[z] || {}; return `<tr><th scope="row">${t('z' + z)}</th><td>${v.fee ? money(conv(v.fee)) : t('free')}${v.fee && v.free ? `<br><small>${t('shipFreeOver', { amount: money(conv(v.free)) })}</small>` : ''}</td><td>${t(z === 'TR' || z === 'EU' ? 'dutyIn' : 'dutyOut')}</td></tr>`; }).join('');
    const ends = p.sale_ends ? new Date(p.sale_ends).toLocaleDateString(loc(), { day: 'numeric', month: 'long' }) : '';
    const allOut = !p.sizes.some((s) => s.stock > 0); // tükenen bedenler seçilemez; parça tamamen tükendiyse beden seçimi kapalı
    const chips = () => p.sizes.map((s) => `<button type="button" class="chip${s.stock <= 0 ? ' out' : ''}${rec && rec.size === s.size ? ' rec' : ''}" data-s="${esc(s.size)}" aria-pressed="${s.size === sel}" ${s.stock <= 0 ? 'disabled' : ''} aria-label="${esc(sizeL(s.size))}${s.stock <= 0 ? ', ' + t('soldOutSize') : ''}${rec && rec.size === s.size ? ', ' + t('sizeRecFor') : ''}">${esc(sizeL(s.size))}${rec && rec.size === s.size ? `<span class="rtag">${t('sizeRecFor')}</span>` : ''}</button>`).join('');
    V.innerHTML = `<div class="band" style="padding-top:clamp(24px,3vw,40px)"><div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="${href('shop')}">${t('shopAll')}</a><span aria-hidden="true">/</span><a href="${href('salon/' + p.salon)}">${esc(salonName(p.salon))}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(name)}</span></nav>
      <div class="pp">
        <div class="gal${multi ? ' multi' : ''}"><div class="gtrack" id="gmain" tabindex="-1">${(multi ? p.images : [0]).map((_, i) => `<button class="gmain" type="button" data-z="${i}" aria-label="${esc(t('zoom'))}${multi ? ` · ${i + 1} / ${p.images.length}` : ''}">${art(p, i, i ? '' : name, true, i === 0)}</button>`).join('')}</div>
          ${multi ? `<button type="button" class="garr gprev" aria-label="${t('prev')}" hidden>${chevL}</button><button type="button" class="garr gnext" aria-label="${t('next')}">${chevR}</button><p class="gcount" aria-hidden="true"><b id="gcur">1</b> / ${p.images.length}</p><span class="gdots" aria-hidden="true">${p.images.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>
          <div class="thumbs" id="thumbs">${p.images.map((f, i) => `<button type="button" data-i="${i}" aria-current="${i === 0}" aria-label="${i + 1} / ${p.images.length}">${art(p, i, '')}</button>`).join('')}</div>` : ''}</div>
        <div class="pinfo">
          <p class="caps meta">${esc(typeName(p.type))}${p.is_new ? ` · ${t('newTag')}` : ''}${p.custom ? ` · ${t('customShort')}` : ''}</p>
          <div class="ptitle"><h1>${esc(name)}</h1>${favBtn(p, 'pfav')}</div>
          ${NOPRICE() ? '' : `<p class="price">${priceHtml(p)}${p.sale_pct ? ` <span class="spct">${t('salePct', { pct: p.sale_pct })}</span>` : ''}</p>`}
          ${ends ? `<p class="muted saleend">${t('saleEnds', { date: esc(ends) })}</p>` : ''}
          <p style="margin:0">${esc(L(p, 'desc'))}</p>
          ${vars.length > 1 ? `<div class="pvar"><p class="lbl" id="cvl">${t('colorL')}: <b>${esc(colorName(p) || name)}</b></p><div class="pvsw" role="list" aria-labelledby="cvl">${vars.map((x) => `<a role="listitem" href="${href('p/' + x.slug)}" class="${x.id === p.id ? 'on' : ''}" ${x.id === p.id ? 'aria-current="page"' : ''} title="${esc(colorName(x) || L(x, 'name'))}" aria-label="${esc(colorName(x) || L(x, 'name'))}"><span class="sw" style="background:${esc(x.color)}"></span>${x.images[0] ? `<span class="th">${art(x, 0, '')}</span>` : ''}</a>`).join('')}</div></div>` : (colorName(p) ? `<p class="lbl" style="margin:0">${t('colorL')}: <b>${esc(colorName(p))}</b></p>` : '')}
          <div><div class="szhead"><p class="lbl" id="szl">${SHOW() ? t('sizesAvail') : allOut ? t('sizesAvail') : t('chooseSize')}</p>${sized ? `<button type="button" class="lnk szopen" id="szOpen">${t('sizeChartH')} · ${t('sizeFind')}</button>` : ''}</div>${SHOW() ? `<p class="szinfo" aria-labelledby="szl">${p.sizes.map((x) => `<span>${esc(sizeL(x.size))}</span>`).join('')}</p>` : `<div class="sizes" role="group" aria-labelledby="szl">${chips()}</div>`}</div>
          ${p.custom ? `<div class="pcustom"><p>${scissors}<b>${t('customH')}</b>${p.lead_days ? `<span>${t('leadDays', { d: p.lead_days })}</span>` : ''}</p><p class="muted">${t('customP')}</p></div>` : ''}
          <div class="buybox"><p id="stk" aria-live="polite"></p><div id="buy"></div>
            ${SHOW() ? '' : `<ul class="perks">${[['ship', 'trust1t'], ['ret', 'trust3t'], ['lock', ddp() ? 'trust2t' : 'trust2tb']].map(([i, k]) => `<li>${PERK_ICO[i]}<span>${t(k)}</span></li>`).join('')}</ul>`}</div>
          ${occ() && S().gift && !SHOW() ? `<p class="ghint">${giftIcon}${t('giftHint')}</p>` : ''}
          ${st.whatsapp && !SHOW() ? `<a class="wask" href="https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}?text=${encodeURIComponent(name)}" target="_blank" rel="noopener"><span class="wai">${waIcon}</span><span class="wat"><small>${esc(t('ask').replace(/[:：]\s*$/, ''))}</small><b>${esc(st.phone)}</b></span><svg class="war" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></a>` : ''}
          <div class="pacc">
            <details><summary>${t('details')}</summary><p>${t('material')}: ${esc(L(p, 'mat'))}<br>${t('origin')}: ${esc(cname('TR'))}</p></details>
            <details><summary>${t('care')}</summary><p>${t(p.texture === 'leather' ? 'careLeather' : 'careFur')}</p></details>
            ${sized ? `<details><summary>${t('sizeGuide')}</summary><p>${t('sizeGuideP')}</p><p><button type="button" class="btn ghost" id="szOpen2">${t('sizeChartH')} · ${t('sizeFind')}</button></p></details>` : ''}
            ${SHOW() ? '' : `<details><summary>${t('shippingT')}</summary><p>${esc(customsText())}</p><table class="sg ztab"><caption class="vh">${t('shipZones')}</caption><tbody>${zt}</tbody></table><p><a href="${href('legal/shipping')}">${t('l_shipping')}</a></p></details>
            <details><summary>${t('returnsT')}</summary><p>${t('returnsP')} <a href="${href('legal/withdrawal')}">${t('l_withdrawal')}</a></p></details>`}
          </div>
        </div>
      </div>
      ${related.length ? `<section class="relsec" style="margin-top:clamp(56px,8vw,112px)"><div class="shead"><h2>${t('related')}</h2><a class="caps ulink" href="${href('salon/' + p.salon)}">${t('backSalon')}</a></div><div class="grid">${related.map(cardHtml).join('')}</div></section>` : ''}
    </div></div>`;
    // mobil: asıl "Sepete ekle" ekrandan çıkınca altta ince satın alma çubuğu (ad, beden, fiyat, sepete ekle)
    $('.sbuy')?.remove();
    const sb = document.createElement('div'); sb.className = 'sbuy'; sb.setAttribute('aria-hidden', 'true');
    sb.innerHTML = `<span class="sbth">${art(p)}</span><span class="sbtx"><b>${esc(name)}</b><small><span id="sbSize"></span>${NOPRICE() ? '' : `<i class="sbsep"> · </i>${priceHtml(p)}`}</small></span><button type="button" class="btn" id="sbAdd" tabindex="-1">${bagIcon}<span>${t('add')}</span></button>`;
    document.body.append(sb);
    let sbIo = null;
    queueMicrotask(() => {
      const target = $('.buybox'); if (!target) return;
      sbIo = new IntersectionObserver(([en]) => { const show = !en.isIntersecting && en.boundingClientRect.top < 0; sb.classList.toggle('on', show); document.body.classList.toggle('sbuy-on', show); }, { threshold: 0 });
      sbIo.observe(target);
    });
    if (SHOW()) { const a = document.createElement('a'); a.className = 'btn'; a.id = 'sbAdd'; a.tabIndex = -1; a.target = '_blank'; a.rel = 'noopener'; a.href = waAsk(name); a.innerHTML = `${waIcon}<span>WhatsApp</span>`; $('#sbAdd', sb).replaceWith(a); }
    else $('#sbAdd', sb).onclick = (e) => { if (!$('#add')) { $('.buybox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } addCart(p.id, sel, e.currentTarget); };
    let ntfDone = '';
    const upd = () => {
      pSel = sel; const s = p.sizes.find((x) => x.size === sel), el = $('#stk'), out = allOut || !s || s.stock <= 0;
      if (out) { el.className = 'bad'; el.textContent = ''; }
      else if (s.stock <= 2) { el.className = 'warn'; el.textContent = t('stockLow', { n: s.stock }); }
      else { el.className = 'ok'; el.textContent = t('stockOk', { d: days() }); }
      // tükenen beden: sepete ekle yerine "gelince haber ver"
      let mail = ''; try { mail = JSON.parse(sessionStorage.getItem('vp-co') || '{}').email || store.get('vp-ntf', ''); } catch {}
      if (SHOW()) { // sergi: satın alma yok — "Bu parçayı görün" kartı: WhatsApp'tan bilgi, görüntülü prova, butik
        el.className = ''; el.textContent = '';
        $('#buy').innerHTML = `<div class="shcard"><p class="caps shk">${t('shSee')}</p>
          <a class="btn wide addb" href="${waAsk(name)}" target="_blank" rel="noopener">${waIcon}<span>${t('inquire')}</span></a>
          <div class="shrow"><a class="btn ghost" href="https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}?text=${encodeURIComponent(t('shVideoMsg', { name }))}" target="_blank" rel="noopener">${t('shVideo')}</a><a class="btn ghost" href="${href('contact-us')}">${t('seeBoutique')}</a></div>
          <p class="shnote">${t(NOPRICE() ? 'showNoteP' : 'showNote')}</p></div>`;
        return;
      }
      $('#buy').innerHTML = !out ? `<div class="buyrow"><button class="btn wide addb" id="add" type="button">${bagIcon}<span>${t('add')}</span></button><button class="btn ghost wide" id="buyNow" type="button">${t('buyNow')}</button></div>`
        : ntfDone === (allOut ? '*' : sel) ? `<p class="ok ntfok">${esc(allOut ? t('notifyOkAll', { email: store.get('vp-ntf', '') }) : t('notifyOk', { size: sizeL(sel), email: store.get('vp-ntf', '') }))}</p>`
        : `<form class="ntf" id="ntf" novalidate><p><b>${t(allOut ? 'notifyHAll' : 'notifyH')}</b><br><span class="muted">${t('notifyP')}</span></p><div class="ntfrow"><label class="vh" for="ntfE">${t('fEmail')}</label><input id="ntfE" type="email" autocomplete="email" placeholder="${esc(t('fEmail'))}" value="${esc(mail)}" required><button class="btn">${t('notifyBtn')}</button></div><p class="err" id="ntfErr" role="alert"></p></form>`;
      if (!out) {
        $('#add').onclick = (e) => addCart(p.id, sel, e.currentTarget);
        $('#buyNow').onclick = () => { const s2 = p.sizes.find((x) => x.size === sel); if (!s2 || s2.stock <= 0) return; if (!cart.some((c) => c.id === p.id && c.size === sel)) { cart.push({ id: p.id, size: sel, qty: 1 }); saveCart(); } go(href('checkout')); }; // doğrudan ödeme
        $('#sbAdd') && ($('#sbAdd').disabled = false);
      } else if ($('#sbAdd')) $('#sbAdd').disabled = true;
      if ($('#sbSize')) $('#sbSize').textContent = sel ? `${t('size')}: ${sizeL(sel)}` : '';
      if (out && $('#ntf')) $('#ntf').onsubmit = async (e) => {
        e.preventDefault(); const em = $('#ntfE').value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { $('#ntfErr').textContent = t('notifyBad'); $('#ntfE').focus(); return; }
        try {
          // tamamen tükenen parçada her beden için ayrı haber verme talebi (hangisi önce gelirse e-posta gider)
          for (const sz of allOut ? p.sizes.map((x) => x.size) : [sel]) await api('/api/stock-alerts', { method: 'POST', body: JSON.stringify({ id: p.id, size: sz, email: em, lang }) });
          store.set('vp-ntf', em); ntfDone = allOut ? '*' : sel; upd();
        }
        catch (ex) { $('#ntfErr').textContent = ex.data?.error === 'rate_limited' ? t('rate_limited') : ex.data?.error === 'in_stock' ? t('errGeneric') : t('errGeneric'); }
      };
    };
    upd();
    const pick = (size) => { if (size && p.sizes.some((x) => x.size === size && x.stock > 0)) sel = size; const r = recommend(fitGet(), p.type); $$('.sizes .chip').forEach((x) => { x.setAttribute('aria-pressed', x.dataset.s === sel); x.classList.toggle('rec', !!r && x.dataset.s === r.size); const tg = $('.rtag', x); if (r && x.dataset.s === r.size && !tg) x.insertAdjacentHTML('beforeend', `<span class="rtag">${t('sizeRecFor')}</span>`); if (tg && !(r && x.dataset.s === r.size)) tg.remove(); }); upd(); };
    if ($('.sizes')) $('.sizes').onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; pick(b.dataset.s); };
    ['#szOpen', '#szOpen2'].forEach((id) => { const b = $(id); if (b) b.onclick = () => sizeSheet(p, pick); });
    // Galeri: yatay kaydırmalı şerit (mobilde parmakla, masaüstünde oklar / küçük resimler / klavye). Dokununca tam ekran görüntüleyici.
    const gm = $('#gmain'), gal = gm.parentElement;
    const goImg = (i, smooth = true) => { i = Math.max(0, Math.min(p.images.length - 1, i)); gm.scrollTo({ left: i * gm.clientWidth, behavior: smooth && !RM ? 'smooth' : 'auto' }); };
    const syncImg = () => {
      const i = Math.round(gm.scrollLeft / Math.max(1, gm.clientWidth)); if (i === idx) return; idx = i;
      $$('#thumbs button').forEach((x, k) => x.setAttribute('aria-current', k === i)); $$('.gdots i', gal).forEach((x, k) => x.classList.toggle('on', k === i));
      const c = $('#gcur'); if (c) c.textContent = i + 1; const pv = $('.gprev', gal), nx = $('.gnext', gal); if (pv) pv.hidden = i === 0; if (nx) nx.hidden = i === p.images.length - 1;
      $('#thumbs [aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    if (multi) {
      let raf = 0; gm.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(syncImg); }, { passive: true });
      $('#thumbs').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) goImg(+b.dataset.i); };
      $('.gprev', gal).onclick = () => goImg(idx - 1); $('.gnext', gal).onclick = () => goImg(idx + 1);
      gal.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goImg(idx + (e.key === 'ArrowRight' ? 1 : -1)); } });
      addEventListener('resize', () => goImg(idx, false), { passive: true });
    }
    gm.onclick = (e) => { const b = e.target.closest('[data-z]'); if (b) openGallery(p, +b.dataset.z, name); };
    // Galeride imleci takip eden yumuşak ışık: kürkü ışık altında inceler gibi.
    gm.onpointermove = (e) => { const r = gm.getBoundingClientRect(); gm.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`); gm.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`); };
    if (morphing) gm.style.viewTransitionName = 'vp-media';
    document.body.classList.add('on-pp'); galGo = multi ? goImg : null;
    return () => { galGo = null; document.body.classList.remove('on-pp'); closeSheet(); sbIo?.disconnect(); sb.remove(); document.body.classList.remove('sbuy-on'); };
  }
  let galGo = null, zCur = 0, zKey = null; // kapanınca sayfadaki galeri görüntüleyicide bakılan fotoğrafa geçer
  function openZoom(html) { const z = $('#zoom'); $('#zBody').innerHTML = html; z.hidden = false; lastFocus = document.activeElement; $('#zClose').focus(); }
  function closeZoom() { const back = $('#zoom').classList.contains('zgal') ? galGo : null, bi = zCur; $('#zoom').hidden = true; $('#zoom').classList.remove('zmap', 'zgal'); zKey = null; $('#zBody').innerHTML = ''; document.body.classList.remove('zoom-on'); lastFocus?.focus?.(); if (back) requestAnimationFrame(() => back(bi, false)); }
  /* Tam ekran ürün görüntüleyici: tüm fotoğraflar yatay kaydırmalı; mobilde çift dokunuş, masaüstünde tıklama ile 2,4× yakınlaştırır,
     yakınken parmakla / sürükleyerek gezilir. Oklar ve klavye (← → Esc). Fotoğraf yoksa eski tek görsel büyütme. */
  function openGallery(p, start = 0, name = '') {
    const n = p.images.length; if (!n) { openZoom(art(p, 0, name, true)); return; }
    openZoom(`<div class="ztrack" id="ztrack">${p.images.map((_, i) => `<div class="zslide" data-i="${i}">${art(p, i, i === start ? name : '', true, i === start)}</div>`).join('')}</div>
      ${n > 1 ? `<button type="button" class="garr zprev" aria-label="${t('prev')}">${chevL}</button><button type="button" class="garr znext" aria-label="${t('next')}">${chevR}</button><p class="zcount" aria-live="polite"><b>${start + 1}</b> / ${n}</p>` : ''}
      <p class="zhint">${t(matchMedia('(pointer:coarse)').matches ? 'zoomHintT' : 'zoomHintC')}</p>`);
    const z = $('#zoom'), tr = $('#ztrack'); z.classList.add('zgal'); document.body.classList.add('zoom-on');
    let cur = start;
    const unzoom = () => { $$('.zslide.zin', tr).forEach((x) => { x.classList.remove('zin'); x.scrollTo(0, 0); }); tr.classList.remove('lock'); };
    const go = (i) => { i = Math.max(0, Math.min(n - 1, i)); unzoom(); tr.scrollTo({ left: i * tr.clientWidth, behavior: RM ? 'auto' : 'smooth' }); };
    const sync = () => { const i = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); if (i === cur) return; cur = zCur = i; unzoom(); const b = $('.zcount b', z); if (b) b.textContent = i + 1; const pv = $('.zprev', z), nx = $('.znext', z); if (pv) pv.hidden = i === 0; if (nx) nx.hidden = i === n - 1; };
    requestAnimationFrame(() => { tr.scrollLeft = start * tr.clientWidth; cur = -1; sync(); });
    tr.addEventListener('scroll', sync, { passive: true });
    if (n > 1) { $('.zprev', z).onclick = () => go(cur - 1); $('.znext', z).onclick = () => go(cur + 1); }
    const zoomAt = (sl, x, y) => {
      if (sl.classList.contains('zin')) { unzoom(); return; }
      const r = sl.getBoundingClientRect(), img = $('img', sl); if (!img) return;
      const ir = img.getBoundingClientRect(), fx = Math.min(1, Math.max(0, (x - ir.left) / ir.width)), fy = Math.min(1, Math.max(0, (y - ir.top) / ir.height));
      sl.classList.add('zin'); tr.classList.add('lock');
      requestAnimationFrame(() => sl.scrollTo(sl.scrollWidth * fx - r.width / 2, sl.scrollHeight * fy - r.height / 2));
    };
    let lastTap = 0, lastXY = null, ptype = 'mouse';
    tr.addEventListener('pointerdown', (e) => { ptype = e.pointerType; }, true);
    tr.onclick = (e) => {
      const sl = e.target.closest('.zslide'); if (!sl) return;
      if (ptype === 'mouse') { zoomAt(sl, e.clientX, e.clientY); return; }
      const now = Date.now(); if (now - lastTap < 320 && lastXY && Math.hypot(e.clientX - lastXY[0], e.clientY - lastXY[1]) < 40) { zoomAt(sl, e.clientX, e.clientY); lastTap = 0; } else { lastTap = now; lastXY = [e.clientX, e.clientY]; }
    };
    // masaüstü: yakınken fare ile sürükleyerek gezinme
    let drag = null;
    tr.onpointerdown = (e) => { const sl = e.target.closest('.zslide.zin'); if (!sl || e.pointerType !== 'mouse') return; drag = { sl, x: e.clientX, y: e.clientY, l: sl.scrollLeft, t: sl.scrollTop, m: false }; };
    tr.onpointermove = (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.m = true; drag.sl.scrollTo(drag.l - dx, drag.t - dy); };
    tr.onpointerup = () => { if (drag?.m) { const s = drag.sl; s.dataset.dragged = '1'; setTimeout(() => delete s.dataset.dragged, 0); } drag = null; };
    tr.addEventListener('click', (e) => { if (e.target.closest('.zslide')?.dataset.dragged) e.stopImmediatePropagation(); }, true);
    zKey = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1)); } };
  }
  $('#zClose').onclick = closeZoom; $('#zoom').onclick = (e) => { if (e.target.id === 'zoom' && !$('#zoom').classList.contains('zgal')) closeZoom(); };

  /* ---------- bag ---------- */
  /* Sepete ekle: ürün görseli kavis çizerek sepete uçar, arkasından birkaç kürk teli süzülür; varınca sepet sayısı zıplar ve çan çalar. */
  // Mobil: ürün, parmağın dokunduğu düğmeden altın halkalı küçük bir madalyon olarak sepete süzülür; arkasında altın tozu,
  // varışta sepet ikonu esner, halka dalgası yayılır, sayı zıplar, Android'de kısa titreşim. Ardından alttan onay kartı çıkar.
  async function flyToBagMobile(p, btn, land) {
    const B = document.body, bagEl = $('#bagBtn');
    B.classList.add('flying'); const wasHidden = B.classList.contains('hdr-hide'); B.classList.remove('hdr-hide');
    if (wasHidden) await new Promise((r) => setTimeout(r, 260));
    const buzz = () => { try { navigator.vibrate?.(14); } catch {} };
    if (RM || !bagEl || !bagEl.offsetParent) { land?.(); buzz(); B.classList.remove('flying'); return; }
    const a = (btn && btn.isConnected ? btn : null)?.getBoundingClientRect() || { left: innerWidth / 2 - 1, top: innerHeight - 120, width: 2, height: 2 };
    const ico = $('.bico', bagEl) || bagEl, b = ico.getBoundingClientRect(), d = 62;
    const sx = a.left + a.width / 2 - d / 2, sy = a.top + a.height / 2 - d / 2, ex = b.left + b.width / 2 - d / 2, ey = b.top + b.height / 2 - d / 2;
    const cx = sx + (ex - sx) * 0.15 - 40, cy = Math.min(sy, ey) + (sy - ey) * 0.25;
    const pt = (k) => [(1 - k) ** 2 * sx + 2 * (1 - k) * k * cx + k * k * ex, (1 - k) ** 2 * sy + 2 * (1 - k) * k * cy + k * k * ey];
    const orb = document.createElement('div'); orb.className = 'orb'; orb.setAttribute('aria-hidden', 'true'); orb.innerHTML = `<span>${art(p)}</span>`; B.append(orb);
    const N = 16, fr = Array.from({ length: N + 1 }, (_, i) => { const k = i / N, [x, y] = pt(k), sc = k < 0.14 ? 0.35 + (k / 0.14) * 0.75 : 1.1 - (k - 0.14) * 0.95; return { transform: `translate(${x}px,${y}px) scale(${sc.toFixed(3)})`, opacity: k > 0.94 ? 0 : 1 }; });
    const anim = orb.animate(fr, { duration: 760, easing: 'cubic-bezier(.5,0,.35,1)', fill: 'forwards' });
    const dust = Array.from({ length: 7 }, (_, i) => {
      const e = document.createElement('i'); e.className = 'odust'; B.append(e);
      const f = Array.from({ length: 9 }, (_, j) => { const k = j / 8, [x, y] = pt(k); return { transform: `translate(${x + d / 2 + Math.sin(k * 7 + i) * 6}px,${y + d / 2 + Math.cos(k * 5 + i) * 6}px) scale(${1 - k * 0.6})`, opacity: k < 0.08 || k > 0.9 ? 0 : 0.9 }; });
      return e.animate(f, { duration: 760, delay: 50 + i * 34, easing: 'cubic-bezier(.5,0,.35,1)', fill: 'forwards' }).finished.then(() => e.remove());
    });
   
    await anim.finished; orb.remove();
    const ring = document.createElement('i'); ring.className = 'bagring'; ring.style.left = `${b.left + b.width / 2}px`; ring.style.top = `${b.top + b.height / 2}px`; B.append(ring);
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0.8 }, { transform: 'translate(-50%,-50%) scale(1.9)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.then(() => ring.remove());
    land?.(); bagEl.classList.remove('bump'); void bagEl.offsetWidth; bagEl.classList.add('bump'); buzz();
    await Promise.all(dust); B.classList.remove('flying');
  }
  // alttan çıkan onay kartı: küçük görsel, ad, beden ve fiyat; "Sepete git" ve "Alışverişe devam". Aşağı kaydırınca ya da 5 sn sonra kapanır.
  let acT = 0;
  function addCard(p, size) {
    $('.addcard')?.remove(); clearTimeout(acT);
    const el = document.createElement('div'); el.className = 'addcard'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<span class="acgrip" aria-hidden="true"></span><div class="acrow"><span class="acthumb">${art(p)}</span><div class="actx"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${t('addedH')}</b><span>${esc(L(p, 'name'))}</span><small>${t('size')}: ${esc(sizeL(size))} · ${price(p.price_eur)}</small></div></div><div class="acbtns"><button type="button" class="btn" data-go>${t('goBag')}</button><button type="button" class="btn ghost" data-x>${t('keepShop')}</button></div><i class="acbar" aria-hidden="true"></i>`;
    document.body.append(el); document.body.classList.add('ac-on');
    const close = () => { clearTimeout(acT); el.classList.remove('on'); document.body.classList.remove('ac-on'); setTimeout(() => el.remove(), 420); };
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    const arm = () => { clearTimeout(acT); el.classList.remove('hold'); acT = setTimeout(close, 5000); };
    arm();
    $('[data-go]', el).onclick = () => { close(); openBag(); };
    $('[data-x]', el).onclick = close;
    let y0 = null, dy = 0;
    el.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; clearTimeout(acT); el.classList.add('hold'); el.style.transition = 'none'; }, { passive: true });
    el.addEventListener('touchmove', (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); el.style.transform = `translateY(${dy}px)`; }, { passive: true });
    el.addEventListener('touchend', () => { el.style.transition = ''; el.style.transform = ''; y0 = null; if (dy > 50) close(); else arm(); });
  }
  function flyToBag(p) {
    const bagEl = $('#bagBtn'), src = $('#gmain') || $('#add');
    if (RM || !src || !bagEl || !bagEl.offsetParent) return Promise.resolve();
    const a = src.getBoundingClientRect(), b = bagEl.getBoundingClientRect(), w = 76, h = 108;
    const sx = a.left + a.width / 2 - w / 2, sy = a.top + Math.min(a.height, innerHeight) * 0.4 - h / 2, ex = b.left + b.width / 2 - w / 2, ey = b.top + b.height / 2 - h / 2;
    const cx = (sx + ex) / 2 - 60, cy = Math.min(sy, ey) - 140;
    const pt = (k) => [(1 - k) ** 2 * sx + 2 * (1 - k) * k * cx + k * k * ex, (1 - k) ** 2 * sy + 2 * (1 - k) * k * cy + k * k * ey];
    const el = document.createElement('div'); el.className = 'fly'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = art(p); document.body.append(el);
    const frames = Array.from({ length: 13 }, (_, i) => { const k = i / 12, [x, y] = pt(k); return { transform: `translate(${x}px,${y}px) scale(${1 - k * 0.78}) rotate(${Math.sin(k * 3.2) * 10}deg)`, opacity: k > 0.92 ? 0 : 1 }; });
    const anim = el.animate(frames, { duration: 820, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' });
    const hairs = Array.from({ length: 9 }, (_, i) => {
      const hEl = document.createElement('i'); hEl.className = 'flyhair'; document.body.append(hEl);
      const off = (i - 4) * 5, rot = (Math.random() - 0.5) * 120;
      const fr = Array.from({ length: 9 }, (_, j) => { const k = j / 8, [x, y] = pt(k); return { transform: `translate(${x + w / 2 + off * (1 - k)}px,${y + h * 0.7 + Math.sin(k * 6 + i) * 8}px) rotate(${rot + k * 180}deg)`, opacity: k < 0.1 ? 0 : k > 0.85 ? 0 : 0.9 }; });
      return hEl.animate(fr, { duration: 900, delay: 40 + i * 28, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' }).finished.then(() => hEl.remove());
    });
    return anim.finished.then(() => { el.remove(); bagEl.classList.remove('bump'); void bagEl.offsetWidth; bagEl.classList.add('bump'); return Promise.all(hairs); });
  }
  // Vizyon Pelle karton poşeti: ekranda poşet belirir, ürün kavis çizip poşetin içine düşer (üstü poşetten hafif görünür),
  // poşet bir kez sallanır, sonra küçülerek sepet düğmesine uçar; varınca sayı artar. Ardından "Sepete git / Alışverişe devam" kartı.
  // poşete giren ürün çerçeveli fotoğraf gibi durmasın: kenardan bağlı beyaz fon (flood fill) yumuşakça saydam yapılır
  const keyCache = new Map();
  function keyWhite(p) {
    if (!p?.images?.[0] || isCut(p.images[0])) return Promise.resolve(null);
    const src = `/uploads/${thumb(p, 0)}`; if (keyCache.has(src)) return Promise.resolve(keyCache.get(src));
    return new Promise((res) => {
      const im = new Image(); im.decoding = 'async'; im.onerror = () => res(null);
      im.onload = () => { try {
        const w = 320, h = Math.round(w * im.naturalHeight / im.naturalWidth), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0, w, h); const d = cx.getImageData(0, 0, w, h), a = d.data;
        const bg = (i) => { const r = a[i], g = a[i + 1], b = a[i + 2], mn = Math.min(r, g, b), mx = Math.max(r, g, b); return mn > 228 && mx - mn < 18; };
        const seen = new Uint8Array(w * h), q = [];
        for (let x = 0; x < w; x++) { q.push(x, (h - 1) * w + x); } for (let y = 0; y < h; y++) { q.push(y * w, y * w + w - 1); }
        while (q.length) { const k = q.pop(); if (seen[k]) continue; seen[k] = 1; if (!bg(k * 4)) continue; seen[k] = 2; const x = k % w, y = (k / w) | 0; if (x > 0) q.push(k - 1); if (x < w - 1) q.push(k + 1); if (y > 0) q.push(k - w); if (y < h - 1) q.push(k + w); }
        for (let k = 0; k < w * h; k++) { if (seen[k] !== 2) continue; const i = k * 4, mn = Math.min(a[i], a[i + 1], a[i + 2]); a[i + 3] = Math.max(0, Math.min(255, (255 - mn) * 9)); }
        cx.putImageData(d, 0, 0); const url = cv.toDataURL('image/png'); keyCache.set(src, url); res(url);
      } catch { res(null); } };
      im.src = src; setTimeout(() => res(null), 1500);
    });
  }
  async function bagDrop(p, src, land) {
    const B = document.body, bagEl = $('#bagBtn');
    const wasHidden = B.classList.contains('hdr-hide'); B.classList.remove('hdr-hide'); B.classList.add('flying');
    if (wasHidden) await new Promise((r) => setTimeout(r, 240));
    if (RM || !bagEl || !bagEl.offsetParent) { land?.(); B.classList.remove('flying'); return; }
    // ürünün kaynaktaki görünen fotoğrafı (kart / galeri): ürün tam bu fotoğrafın yerinden ayrılır
    const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 30 && r.bottom > 40 && r.top < innerHeight - 40 && r.right > 0 && r.left < innerWidth; };
    const pickImg = (el) => { if (!el?.isConnected) return null; if (el.tagName === 'IMG') return el; const r = el.getBoundingClientRect(); let best = null, bv = 0; el.querySelectorAll('img').forEach((im) => { if (+getComputedStyle(im).opacity < 0.5) return; const q = im.getBoundingClientRect(), v = Math.max(0, Math.min(q.right, r.right, innerWidth) - Math.max(q.left, r.left, 0)) * Math.max(0, Math.min(q.bottom, r.bottom, innerHeight) - Math.max(q.top, r.top, 0)); if (v > bv) { bv = v; best = im; } }); return best; };
    const sImg = src && vis(src) ? pickImg(src) : null;
    const keyed = await keyWhite(p);
    const fx = document.createElement('div'); fx.className = 'vbfx'; fx.setAttribute('aria-hidden', 'true');
    const rope = (c) => `<svg class="vbrope ${c}" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M30 40 C30 4 46 1 50 1 C54 1 70 4 70 40" /></svg>`;
    const imgSrc = keyed || sImg?.currentSrc || sImg?.src || '';
    fx.innerHTML = `<i class="vbveil"></i><div class="vbag"><div class="vbg vbgb"><div class="vbr"><i class="vbf vbinback"></i><i class="vbf vbinleft"></i><i class="vbf vbinright"></i>${rope('rb')}</div></div><div class="vbitem${keyed ? ' keyed' : ''}">${imgSrc ? `<img src="${esc(imgSrc)}" alt="">` : art(p)}</div><div class="vbg vbgf"><div class="vbr"><i class="vbf vbside"></i><div class="vbf vbfront"><i class="vbhole" style="left:30%"></i><i class="vbhole" style="left:70%"></i></div>${rope('rf')}</div></div><i class="vbshadow"></i></div>`;
    B.append(fx);
    const bag = $('.vbag', fx), item = $('.vbitem', fx), veil = $('.vbveil', fx), ii = $('img', item);
    const mob = innerWidth < 700;
    const W = Math.min(mob ? 150 : 190, innerWidth * 0.4), H = W * 1.2, D = W * 0.38;
    bag.style.width = `${W}px`; bag.style.height = `${H}px`; bag.style.setProperty('--W', `${W}px`); bag.style.setProperty('--H', `${H}px`); bag.style.setProperty('--D', `${D}px`);
    // poşet ekranın alt kısmında, ortada durur
    const bx = innerWidth / 2 - W / 2, by = innerHeight - H - (mob ? 34 : 46);
    bag.style.left = `${bx}px`; bag.style.top = `${by}px`;
    // ürün kutusu: kaynak fotoğrafın birebir boyutu ve yerleşimi (object-fit / padding dahil)
    const a = sImg ? sImg.getBoundingClientRect() : (src?.isConnected && vis(src) ? src.getBoundingClientRect() : { left: innerWidth / 2 - 70, top: innerHeight * 0.3, width: 140, height: 186 });
    const sw = a.width, sh = Math.min(a.height, innerHeight * 0.9);
    item.style.cssText = `width:${sw}px;height:${sh}px;left:0;top:0;transform-origin:0 0;opacity:0`;
    if (ii && sImg) { const cs = getComputedStyle(sImg); Object.assign(ii.style, { objectFit: cs.objectFit, objectPosition: cs.objectPosition, padding: cs.padding, boxSizing: 'border-box' }); }
    const iw = W * 0.84, s1 = iw / sw, ih = sh * s1;
    const x0 = a.left - bx, y0 = a.top - by, xIn = (W - iw) / 2, yTop = -ih * 1.04, yIn = -ih * 0.22;
    const hideSrc = sImg ? [...(sImg.closest('.ca, .gmain, .gtrack') || sImg.parentElement).querySelectorAll('img, .cutfig')] : [];
    item.style.transform = `translate(${x0}px,${y0}px)`; item.style.opacity = '1';
    hideSrc.forEach((el) => { el.style.transition = 'opacity .25s'; el.style.opacity = '0'; });
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
    // poşet alttan yükselir; aynı anda ürün fotoğrafın yerinden hafifçe kalkar (ayrılır)
    const rise = { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' };
    const up = [{ transform: `translateY(${H + 90}px)` }, { transform: 'translateY(-5px)', offset: 0.75 }, { transform: 'none' }];
    $$('.vbg, .vbshadow', bag).forEach((el) => el.animate(up, rise));
    await item.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)`, filter: 'drop-shadow(0 0 0 rgba(40,24,10,0))' }, { transform: `translate(${x0 - sw * 0.02}px,${y0 - sh * 0.05}px) scale(1.04)`, filter: 'drop-shadow(0 14px 14px rgba(40,24,10,.2))' }], { duration: 300, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).finished;
    // kavisle poşetin ağzının üstüne, küçülerek
    const X0 = x0 - sw * 0.02, Y0 = y0 - sh * 0.05, cxp = X0 * 0.4 + xIn * 0.6, cyp = Math.min(Y0, yTop) - (mob ? 60 : 110);
    const fr = Array.from({ length: 19 }, (_, i) => { const k = i / 18, x = (1 - k) ** 2 * X0 + 2 * (1 - k) * k * cxp + k * k * xIn, y = (1 - k) ** 2 * Y0 + 2 * (1 - k) * k * cyp + k * k * yTop, sc = 1.04 + (s1 - 1.04) * (1 - (1 - k) ** 1.6); return { transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${(Math.sin(k * Math.PI) * -6).toFixed(2)}deg)`, filter: 'drop-shadow(0 14px 14px rgba(40,24,10,.2))' }; });
    await item.animate(fr, { duration: 720, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' }).finished;
    await item.animate([{ transform: `translate(${xIn}px,${yTop}px) scale(${s1})` }, { transform: `translate(${xIn}px,${yIn + 7}px) scale(${s1})`, offset: 0.78 }, { transform: `translate(${xIn}px,${yIn}px) scale(${s1})` }], { duration: 380, easing: 'cubic-bezier(.55,0,.4,1)', fill: 'forwards' }).finished;
    await bag.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-3.5deg)' }, { transform: 'rotate(2.2deg)' }, { transform: 'rotate(-1deg)' }, { transform: 'rotate(0)' }], { duration: 480, easing: 'ease-out', fill: 'forwards' }).finished;
    // poşet küçülerek tam sepet simgesine girer (dönüş merkezi poşetin ortası)
    const ico = $('.bico', bagEl) || bagEl, b = ico.getBoundingClientRect();
    bag.style.transformOrigin = '50% 50%';
    const ex = b.left + b.width / 2 - (bx + W / 2), ey = b.top + b.height / 2 - (by + H / 2), sEnd = Math.max(0.06, (b.width * 0.9) / W);
    const cx2 = ex * 0.15, cy2 = ey * 0.75;
    const fl = Array.from({ length: 19 }, (_, i) => { const k = i / 18, x = 2 * (1 - k) * k * cx2 + k * k * ex, y = 2 * (1 - k) * k * cy2 + k * k * ey, sc = 1 + (sEnd - 1) * (1 - (1 - k) ** 2); return { transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${(Math.sin(k * Math.PI) * 7).toFixed(1)}deg)`, opacity: k > 0.94 ? 0 : 1 }; });
    veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 150, fill: 'forwards' });
    await bag.animate(fl, { duration: 820, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards' }).finished;
    land?.(); bagEl.classList.remove('bump'); void bagEl.offsetWidth; bagEl.classList.add('bump'); try { navigator.vibrate?.(14); } catch {}
    hideSrc.forEach((el) => { el.style.opacity = ''; setTimeout(() => { el.style.transition = ''; }, 300); });
    fx.remove(); B.classList.remove('flying');
  }
  async function addCart(id, size, btn, srcEl) {
    const p = byId(id), s = p && p.sizes.find((x) => x.size === size);
    if (!s) return;
    const line = cart.find((c) => c.id === id && c.size === size);
    if ((line?.qty || 0) >= s.stock) return toast(t('noStock'));
    line ? line.qty++ : cart.push({ id, size, qty: 1 });
    const bd = $('#badge'), was = [bd.textContent, bd.classList.contains('zero')];
    saveCart(); // sepet hemen kaydedilir; uçuş yalnızca görsel (sayfadan çıkılsa da ürün sepette kalır)
    if (btn) { btn.dataset.h ??= btn.innerHTML; btn.disabled = true; btn.classList.add('done'); btn.innerHTML = `<svg class="bgi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>${t('inBag')}</span>`; }
    { const now = [bd.textContent, bd.classList.contains('zero')]; if (!RM) { bd.textContent = was[0]; bd.classList.toggle('zero', was[1]); } const g = $('#gmain'), gr = g?.getBoundingClientRect(); await bagDrop(p, srcEl || (g && gr.bottom > 90 && gr.top < innerHeight - 140 ? g : (btn || $('#add'))), () => { bd.textContent = now[0]; bd.classList.toggle('zero', now[1]); }); addCard(p, size); } // sayı, poşet sepete varınca artar
    if (btn) setTimeout(() => { if (btn.isConnected) { btn.disabled = false; btn.classList.remove('done'); btn.innerHTML = btn.dataset.h || t('add'); } }, 1600);
  }
  const lineItems = () => cart.map((c, i) => ({ c, i, p: byId(c.id) })).filter((x) => x.p);
  const totalCur = () => lineItems().reduce((a, x) => a + conv(x.p.price_eur) * x.c.qty, 0);
  function linesHtml(editable) {
    return `<ul class="lines">${lineItems().map((x) => `<li><a class="thumb" href="${href('p/' + x.p.slug)}" tabindex="-1" aria-hidden="true">${art(x.p)}</a><div><b><a class="lnm" href="${href('p/' + x.p.slug)}">${esc(L(x.p, 'name'))}</a></b><small>${t('size')}: ${esc(sizeL(x.c.size))}${editable ? '' : ` × ${x.c.qty}`}</small>${editable ? `<div class="qty"><div class="step" role="group" aria-label="${esc(L(x.p, 'name'))}"><button type="button" data-q="-1" data-i="${x.i}" aria-label="${t('dec')}"${x.c.qty <= 1 ? ' class="min"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button><output aria-live="polite">${x.c.qty}</output><button type="button" data-q="1" data-i="${x.i}" aria-label="${t('inc')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg></button></div><button type="button" class="lnk rm" data-rm="${x.i}">${t('remove')}</button></div>` : ''}</div><span class="num">${money(conv(x.p.price_eur) * x.c.qty)}</span></li>`).join('')}</ul>`;
  }
  // ücretsiz kargo eşiğine kalan tutar (tahmini ülkeye göre; kesin hesap ödeme sayfasında)
  function shipHint() {
    const cc = guessCountry(), z = zone(cc), merch = lineItems().reduce((a, x) => a + x.p.price_eur * x.c.qty, 0);
    if (!z.fee) return `<p class="shipok">${t('annFreeAll')} · ${esc(cname(cc))}</p>`;
    if (!z.free) return `<div class="sumrow"><span>${t('shipCost')} · ${esc(cname(cc))}</span><b>${money(conv(z.fee))}</b></div>`;
    const left = z.free - merch;
    return left > 0 ? `<div class="shipbar"><p>${t('shipToGo', { amount: money(conv(left)) })}</p><span style="--k:${Math.min(1, merch / z.free).toFixed(3)}"></span></div>` : `<p class="shipok">${t('shipFreeOk')}</p>`;
  }
  let undoLine = null, undoT = 0;
  const shield = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 12l2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  let bagTab = 'bag';
  function favPane() {
    const list = liveFavs().map(byId);
    return list.length ? `<ul class="dfavs">${list.map((p) => `<li><a class="dfimg" href="${href('p/' + p.slug)}"><img src="/uploads/${esc(thumb(p, 0))}" alt="" loading="lazy"></a><div><a class="dfn" href="${href('p/' + p.slug)}">${esc(L(p, 'name'))}</a><small>${esc(L(p, 'mat') || '')}</small><b>${NOPRICE() ? '' : price(p.price_eur)}</b><a class="ulink" href="${href('p/' + p.slug)}">${t('inspect')}</a></div><button type="button" class="dfrm" data-fav="${esc(p.id)}" aria-pressed="true" aria-label="${esc(t('favRemove'))}: ${esc(L(p, 'name'))}">${HEART}</button></li>`).join('')}</ul>
      <p class="dfnote">${ME ? t('favSynced') : `${t('favLocal')} <a href="${href('account')}">${t('accLogin')}</a>`}</p>`
      : `<div class="bempty"><span class="favei" aria-hidden="true">${HEART}</span><p>${t('favEmptyH')}</p><p class="muted">${t('favEmptyP')}</p><a class="btn wide" href="${href('shop')}">${t('shopAll')}</a></div>`;
  }
  function openBag(tab) {
    if (tab) bagTab = tab;
    const has = lineItems().length, n = cart.reduce((a, c) => a + c.qty, 0), fn = liveFavs().length;
    const tabs = `<div class="dtabs" id="dTitle" role="tablist"><button type="button" role="tab" data-dt="bag" aria-selected="${bagTab === 'bag'}">${t('bagH')}${n ? ` <small>${n}</small>` : ''}</button><button type="button" role="tab" data-dt="fav" aria-selected="${bagTab === 'fav'}">${t('favH')}${fn ? ` <small>${fn}</small>` : ''}</button></div>`;
    if (bagTab === 'fav') { $('#dBody').innerHTML = `<div class="dhead dhtabs">${tabs}</div>${favPane()}`; if (!document.body.classList.contains('open')) { lastFocus = document.activeElement; document.body.classList.add('open'); } $('#drawer').focus({ preventScroll: true }); return; }
    const undo = undoLine && byId(undoLine.c.id) ? `<div class="undo" role="status"><span>${t('removedX', { x: esc(L(byId(undoLine.c.id), 'name')) })}</span><button type="button" class="lnk" data-undo>${t('undo')}</button></div>` : '';
    const sugg = () => { const l = C.products.filter((p) => stockOf(p) && !cart.some((c) => c.id === p.id)).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.is_new - a.is_new).slice(0, 3); return l.length ? `<section class="bsug"><p class="caps muted">${t('bagSuggest')}</p><ul>${l.map((p) => `<li><a href="${href('p/' + p.slug)}"><span class="thumb">${art(p)}</span><span><b>${esc(L(p, 'name'))}</b><small>${esc(typeName(p.type))}</small></span><span class="num">${priceHtml(p)}</span></a></li>`).join('')}</ul></section>` : ''; };
    $('#dBody').innerHTML = `<div class="dhead dhtabs">${tabs}</div>${undo}` + (has
      ? `${linesHtml(true)}<div class="dfoot"><div class="sumrow big"><span>${t('subtotal')}</span><b>${money(totalCur())}</b></div>${shipHint()}<p class="dcust">${esc(customsText(guessCountry()))}</p><a class="btn wide" href="${href('checkout')}">${t('checkout')}</a><p class="dtrust">${shield}<span>${t('trust2tb')} · ${t('trust3t')}</span></p></div>`
      : `<div class="bempty"><svg class="beico" viewBox="0 0 48 48" aria-hidden="true"><path d="M11 17h26l-2 24H13z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M18 20v-5a6 6 0 0 1 12 0v5" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg><p>${t('emptyBag')}</p><a class="btn wide" href="${href('shop')}">${t('shopAll')}</a></div>${sugg()}`);
    if (!document.body.classList.contains('open')) { lastFocus = document.activeElement; document.body.classList.add('open'); }
    $('#drawer').focus({ preventScroll: true });
  }
  function closeD() { if (!document.body.classList.contains('open')) return; document.body.classList.remove('open'); lastFocus?.focus?.({ preventScroll: true }); }
  $('#bagBtn').onclick = openBag; $('#dClose').onclick = closeD;
  $('#veil').onclick = () => { closeD(); closeMenu(); };
  $('#dBody').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.dt) { openBag(b.dataset.dt); return; }
    if (b.dataset.q) { const c = cart[+b.dataset.i], p = c && byId(c.id), s = p && p.sizes.find((x) => x.size === c.size); if (!c) return; c.qty += +b.dataset.q; if (s && c.qty > s.stock) { c.qty = s.stock; toast(t('noStock')); } if (c.qty <= 0) { cart.splice(+b.dataset.i, 1); c.qty = 1; undoLine = { c, i: +b.dataset.i }; clearTimeout(undoT); undoT = setTimeout(() => { undoLine = null; $('#dBody .undo')?.remove(); }, 6000); } saveCart(); openBag(); }
    else if (b.dataset.rm !== undefined) { const [c] = cart.splice(+b.dataset.rm, 1); undoLine = { c, i: +b.dataset.rm }; clearTimeout(undoT); undoT = setTimeout(() => { undoLine = null; $('#dBody .undo')?.remove(); }, 6000); saveCart(); openBag(); } // geri alınabilir
    else if (b.dataset.undo !== undefined && undoLine) { cart.splice(Math.min(undoLine.i, cart.length), 0, undoLine.c); undoLine = null; clearTimeout(undoT); saveCart(); openBag(); }
  });
  document.addEventListener('keydown', (e) => {
    if (zKey && !$('#zoom').hidden) zKey(e);
    if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); else if (!$('#zoom').hidden) closeZoom(); else if (!$('#menuPanel').hidden) closeMenu(); else closeD(); }
    const box = !$('#sheet').hidden ? '#sheet' : document.body.classList.contains('open') ? '#drawer' : !$('#menuPanel').hidden ? '#menuPanel' : null;
    if (e.key === 'Tab' && box) {
      // yalnız görünen öğeler sayılır: gizli (display:none) bir öğeye odak verilemez, Tab orada takılı kalıyordu
      const seen = (x) => !x.disabled && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden';
      let f = $$(`${box} button, ${box} a[href], ${box} input, ${box} select, ${box} textarea`).filter(seen);
      if (box === '#menuPanel') {
        // menü açıkken kapatma düğmesi header'daki menü düğmesidir (menünün dışında): döngü onunla başlar ve döner
        f = [$('#burger'), $('#srchBtn2'), ...f.filter((x) => !x.closest('.mtop') || x.closest('.mtop').offsetWidth > 1)].filter((x) => x && seen(x));
        const i = f.indexOf(document.activeElement); e.preventDefault();
        f[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
        return;
      }
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- checkout ---------- */
  function checkout() {
    title(t('coH'));
    if (!lineItems().length) { V.innerHTML = `<div class="band page"><h1>${t('bagH')}</h1><p class="muted">${t('emptyBag')}</p><a class="btn" href="${href('shop')}">${t('backShop')}</a></div>`; return null; }
    const coll = new Intl.Collator(loc());
    const countries = (S().geo?.all || ['TR']).map((c) => [c, cname(c)]).sort((a, b) => coll.compare(a[1], b[1]));
    let draft = {}; try { draft = JSON.parse(sessionStorage.getItem('vp-co') || '{}'); } catch {}
    const g = guessCountry(), defC = countries.some(([c]) => c === draft.country) ? draft.country : countries.some(([c]) => c === g) ? g : 'TR';
    const kb = (id, type) => (type === 'email' ? 'autocapitalize="off" autocorrect="off" spellcheck="false"' : type === 'tel' ? '' : /^(name|city|address)$/.test(id) ? 'autocapitalize="words"' : ''); // mobil klavye ipuçları
    const f = (id, label, type = 'text', ac = '', full = false, req = true) => `<div class="field${full ? ' full' : ''}"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" ${ac ? `autocomplete="${ac}"` : ''} ${kb(id, type)} enterkeyhint="next" ${req ? 'required' : ''} value="${esc(draft[id] || '')}"></div>`;
    const lk = (k) => `<a href="${href('legal/' + k)}" target="_blank" rel="noopener">${t('l_' + k)}</a>`;
    V.innerHTML = `<div class="band"><div class="page"><h1>${t('coH')}</h1>
      <form id="co" class="co" novalidate>
        <div>
          <fieldset><legend>${t('contact')}</legend><div class="fgrid">${f('name', t('fName'), 'text', 'name', true)}${f('email', t('fEmail'), 'email', 'email')}${f('phone', t('fPhone'), 'tel', 'tel')}</div></fieldset>
          <fieldset><legend>${t('delivery')}</legend><div class="fgrid">
            <div class="field"><label for="country">${t('fCountry')}</label><select id="country" name="country" autocomplete="country">${countries.map(([c, n]) => `<option value="${c}" ${c === defC ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
            ${f('city', t('fCity'), 'text', 'address-level2')}${f('zip', t('fZip'), 'text', 'postal-code', false, false)}${f('address', t('fAddr'), 'text', 'street-address', true)}
            <div class="field full"><label for="note">${t('fNote')}</label><textarea id="note" name="note" rows="3">${esc(draft.note || '')}</textarea></div>
            ${S().gift ? `<div class="field full gift"><label class="gchk"><input type="checkbox" id="gwrap" ${draft.gwrap ? 'checked' : ''}><span>${giftIcon}${t('giftWrapL')}</span></label><div class="gnote" ${draft.gwrap ? '' : 'hidden'}><label for="gnote">${t('giftNote')}</label><textarea id="gnote" rows="2" maxlength="300" placeholder="${esc(t('giftNoteP'))}">${esc(draft.gnote || '')}</textarea></div></div>` : ''}
            ${lineItems().some((x) => x.p.custom) ? `<div class="field full cust"><p class="custh">${scissors}${t('customH')}</p><p class="custp">${t('customP')}</p><label for="measure">${t('measureH')}</label><textarea id="measure" rows="3" maxlength="800" placeholder="${esc(t('measurePh'))}">${esc(draft.measure || '')}</textarea><label class="gchk custack"><input type="checkbox" id="custAck" required><span>${t('customAck')}</span></label></div>` : ''}</div></fieldset>
        </div>
        <aside class="panel"><h2 style="font-size:28px;margin-bottom:8px">${t('summary')}</h2>${linesHtml(false)}
          <div class="cpn"><label for="cpn">${t('couponH')}</label><div class="cpnrow"><input id="cpn" lang="en" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(draft.coupon || '')}"><button type="button" class="btn ghost" id="cpnBtn">${t('couponApply')}</button></div><p class="cpnmsg" id="cpnMsg" role="status"></p></div>
          <div id="sums" aria-live="polite"></div>
          <label class="check" style="margin:16px 0"><input type="checkbox" id="acc" required> <span>${t('accept', { terms: lk('terms'), privacy: lk('privacy'), withdrawal: lk('withdrawal') })}</span></label>
          <p class="err" id="coErr" role="alert"></p>
          <button class="btn wide" id="coBtn">${t('placeOrder')}</button>
        </aside>
      </form></div></div>`;
    const form = $('#co'), val = (k) => $('#' + k).value;
    let coupon = draft.couponOk ? draft.coupon : '', qn = 0;
    const items = () => cart.map((c) => ({ id: c.id, size: c.size, qty: c.qty }));
    const sums = (q) => {
      const cc = val('country'), z = zoneOf(cc);
      const duty = z === 'TR' ? t('inclTr') : z === 'EU' ? t('inclDdp') : t('inclDap');
      const toGo = q.free_over && q.shipping_cur ? q.free_over_cur - (q.subtotal_cur - q.discount_cur) : 0;
      $('#sums').innerHTML = `<div class="sumrow"><span>${t('subtotal')}</span><b>${money(q.subtotal_cur)}</b></div>
        ${q.discount_cur ? `<div class="sumrow disc"><span>${t('discount')} · ${esc(q.coupon.code)}</span><b>−${money(q.discount_cur)}</b></div>` : ''}
        <div class="sumrow"><span>${t('shipCost')} · ${esc(cname(cc))}</span><b>${q.shipping_cur ? money(q.shipping_cur) : t('free')}</b></div>
        ${toGo > 0 ? `<p class="muted" style="margin:2px 0;font-size:14px">${t('shipToGo', { amount: money(toGo) })}</p>` : ''}
        <p class="muted" style="margin:4px 0;font-size:14.5px">${esc(duty)}${q.days ? ` · ${esc(t('shipEta', { d: q.days }))}` : ''}</p>
        <div class="sumrow big"><span>${t('total')}</span><b>${money(q.total_cur)}</b></div>`;
    };
    const msg = (txt, ok) => { const m = $('#cpnMsg'); m.textContent = txt; m.className = 'cpnmsg ' + (ok ? 'ok' : txt ? 'bad' : ''); };
    const cErr = (e) => (e ? t(e.error, { min: e.min_cur ? money(e.min_cur) : '' }) : '');
    async function refresh(tryCode) {
      const n = ++qn, code = tryCode ?? coupon;
      try {
        const q = await api('/api/quote', { method: 'POST', body: JSON.stringify({ items: items(), country: val('country'), currency: cur, coupon: code, email: val('email') }) });
        if (n !== qn) return;
        if (code && q.couponError) { msg(cErr(q.couponError), false); coupon = ''; }
        else if (code && q.coupon) { coupon = q.coupon.code; msg(t('couponOk', { code: q.coupon.code }) + (q.coupon.kind === 'ship' ? ` · ${t('freeShip')}` : ''), true); }
        else if (!code) msg('', true);
        $('#cpnBtn').textContent = coupon ? t('couponRemove') : t('couponApply');
        last = q; sums(q); save();
      } catch (ex) {
        if (n !== qn) return;
        const code2 = ex.data?.error;
        if (code2 === 'out_of_stock' || code2 === 'product_gone') { C = await api('/api/catalog'); pruneCart(); render(); return; }
        $('#sums').innerHTML = `<p class="err">${code2 === 'country_not_served' ? t('errCountry') : code2 === 'rate_limited' ? t('rate_limited') : t('errGeneric')}</p>`;
      }
    }
    const save = () => { const d = {}; ['name', 'email', 'phone', 'country', 'city', 'zip', 'address', 'note'].forEach((k) => { d[k] = val(k); }); d.gwrap = !!$('#gwrap')?.checked; d.gnote = $('#gnote')?.value || ''; d.measure = $('#measure')?.value || ''; d.coupon = coupon || val('cpn').trim(); d.couponOk = !!coupon; sessionStorage.setItem('vp-co', JSON.stringify(d)); };
    $('#cpnBtn').onclick = () => { if (coupon) { coupon = ''; $('#cpn').value = ''; refresh(''); } else { const c = val('cpn').trim().toUpperCase(); if (c) refresh(c); } };
    $('#cpn').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#cpnBtn').click(); } };
    $('#country').onchange = () => refresh();
    let et = 0; $('#email').addEventListener('input', () => { clearTimeout(et); if (coupon) et = setTimeout(() => refresh(), 600); }); // kişiye özel kuponlar e-postaya bağlı
    form.oninput = (e) => { e.target?.removeAttribute?.('aria-invalid'); save(); }; // düzeltilen alanın hata işareti kalkar
    form.addEventListener('change', (e) => { if (e.target?.type === 'checkbox' && e.target.checked) e.target.removeAttribute('aria-invalid'); });
    refresh();
    $('#gwrap')?.addEventListener('change', (e) => { const g = $('.gnote', form); g.hidden = !e.target.checked; if (e.target.checked) $('#gnote').focus(); save(); });
    form.onsubmit = async (e) => {
      e.preventDefault();
      const err = $('#coErr'); err.textContent = '';
      const bad = $$('input[required]', form).filter((x) => (x.type === 'checkbox' ? !x.checked : !x.value.trim() || (x.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.value))));
      $$('input', form).forEach((x) => x.removeAttribute('aria-invalid')); bad.forEach((x) => x.setAttribute('aria-invalid', 'true'));
      if (bad.length) { err.textContent = bad.length === 1 && bad[0].id === 'custAck' ? t('customNeed') : t('errFields'); bad[0].focus(); const er = err.getBoundingClientRect(); if (er.top > innerHeight || er.bottom < 0) toast(err.textContent); return; } // mesaj ekran dışındaysa (mobil) bildirim olarak da gösterilir
      const btn = $('#coBtn'); btn.disabled = true;
      try {
        const r = await api('/api/orders', { method: 'POST', body: JSON.stringify({ lang, currency: cur, acceptTerms: true, note: val('note'), coupon, gift: $('#gwrap')?.checked ? { wrap: true, note: $('#gnote').value } : null, customAck: !!$('#custAck')?.checked, measure: $('#measure')?.value || '', customer: { name: val('name'), email: val('email'), phone: val('phone'), country: val('country'), city: val('city'), zip: val('zip'), address: val('address') }, items: items() }) });
        cart = []; saveCart(); sessionStorage.removeItem('vp-co'); sessionStorage.setItem('vp-fresh', r.no);
        C = await api('/api/catalog');
        go(href(`order/${r.no}?k=${r.access}`));
      } catch (ex) {
        btn.disabled = false;
        const code = ex.data?.error;
        if (code === 'out_of_stock' || code === 'product_gone') { C = await api('/api/catalog'); pruneCart(); render(); setTimeout(() => { const e2 = $('#coErr'); if (e2) e2.textContent = t('errStock'); }, 0); }
        else if (/^coupon_/.test(code || '')) { coupon = ''; msg(cErr({ error: code, min_cur: ex.data?.min_eur ? conv(ex.data.min_eur) : 0 }), false); refresh(''); err.textContent = t(code, { min: ex.data?.min_eur ? money(conv(ex.data.min_eur)) : '' }); }
        else if (code === 'custom_ack_required') { err.textContent = t('customNeed'); $('#custAck')?.focus(); }
        else err.textContent = code === 'country_not_served' ? t('errCountry') : code === 'invalid_customer' ? t('errFields') : code === 'rate_limited' ? t('rate_limited') : t('errGeneric');
      }
    };
    return null;
  }

  /* ---------- order status ---------- */
  const STK = { 'Ödeme bekliyor': 'st_wait', 'Hazırlanıyor': 'st_prep', 'Kargoda': 'st_ship', 'Teslim edildi': 'st_done', 'İade sürecinde': 'st_ret', 'İptal': 'st_cancel' };
  function order(no, k) {
    title(t('orderH', { no }));
    V.innerHTML = `<div class="band page"><h1>${t('orderH', { no: esc(no) })}</h1><p class="muted">…</p></div>`;
    let alive = true;
    (async () => {
      let o;
      try { o = await api(`/api/orders/${encodeURIComponent(no)}?k=${encodeURIComponent(k || '')}`); } catch { if (alive) V.innerHTML = `<div class="band page"><h1>${t('orderH', { no: esc(no) })}</h1><p>${t('orderNotFound')}</p></div>`; return; }
      if (!alive) return;
      const fresh = sessionStorage.getItem('vp-fresh') === no;
      const m = (n) => new Intl.NumberFormat(loc(), { style: 'currency', currency: o.currency, maximumFractionDigits: 0 }).format(n);
      const canPay = !o.paid && o.status !== 'İptal';
      V.innerHTML = `<div class="band"><div class="page"><h1>${t('orderH', { no: esc(o.no) })}</h1>
        ${fresh ? `<p>${esc(t('orderThanks', { name: o.customer.name }))}</p>` : ''}
        <div class="co"><div class="panel"><p class="lbl">${t('status')}</p><p style="font-family:var(--serif);font-size:28px;margin:0 0 16px">${t(STK[o.status] || 'st_wait')}</p>
          ${o.tracking ? `<p class="lbl">${t('tracking')}</p><p>${esc(o.tracking)}</p>` : ''}
          ${canPay ? `<button class="btn wide" id="pay" type="button">${t('pay')} · ${m(o.total_cur)}</button><p class="note">${t('payDemo')}</p>` : o.paid ? `<p class="ok">${t('paid')}</p>` : ''}
          <p class="err" id="payErr" role="alert"></p></div>
        <aside class="panel"><h2 style="font-size:28px;margin-bottom:8px">${t('summary')}</h2><ul class="lines">${o.items.map((i) => `<li>${((pp) => (pp ? `<a class="thumb" href="${href('p/' + pp.slug)}" tabindex="-1" aria-hidden="true">${art(pp)}</a>` : '<span></span>'))(i.id && byId(i.id))}<div><b>${esc(i.display)}</b><small>${t('size')}: ${esc(sizeL(i.size))} × ${i.qty}</small></div><span class="num">${m(i.price_cur * i.qty)}</span></li>`).join('')}</ul>
          ${o.subtotal_cur !== o.total_cur || o.shipping_cur ? `<div class="sumrow"><span>${t('subtotal')}</span><b>${m(o.subtotal_cur)}</b></div>` : ''}
          ${o.discount_cur ? `<div class="sumrow disc"><span>${t('discount')}${o.coupon ? ' · ' + esc(o.coupon) : ''}</span><b>−${m(o.discount_cur)}</b></div>` : ''}
          <div class="sumrow"><span>${t('shipCost')}</span><b>${o.shipping_cur ? m(o.shipping_cur) : t('free')}</b></div>
          <p class="muted" style="margin:4px 0;font-size:14.5px">${esc(customsText(o.customer.country))}</p>
          <div class="sumrow big"><span>${t('total')}</span><b>${m(o.total_cur)}</b></div></aside></div></div></div>`;
      const pay = $('#pay');
      if (pay) pay.onclick = async () => { pay.disabled = true; try { await api(`/api/orders/${encodeURIComponent(no)}/pay`, { method: 'POST', body: JSON.stringify({ k }) }); render(); } catch { pay.disabled = false; $('#payErr').textContent = t('errGeneric'); } };
    })();
    return () => { alive = false; };
  }

  /* ---------- withdrawal (AB: Directive 2023/2673) ---------- */
  function withdraw() {
    title(t('wH'));
    let data = { order_no: '', email: '', name: '', items: '', message: '' };
    const step = (n) => `<div class="steps" aria-hidden="true">${[1, 2, 3].map((i) => `<span ${n === i ? 'aria-current="step"' : ''}>${i}</span>`).join('')}</div>`;
    const formView = () => {
      V.innerHTML = `<div class="band"><div class="page" style="max-width:720px"><h1>${t('wH')}</h1>${step(1)}<p class="muted">${t('wIntro')}</p>
        <form id="wf" class="panel" novalidate><div class="fgrid">
          <div class="field"><label for="w_no">${t('wOrder')}</label><input id="w_no" required value="${esc(data.order_no)}" autocomplete="off"></div>
          <div class="field"><label for="w_email">${t('fEmail')}</label><input id="w_email" type="email" required autocomplete="email" value="${esc(data.email)}"></div>
          <div class="field full"><label for="w_name">${t('fName')}</label><input id="w_name" required autocomplete="name" value="${esc(data.name)}"></div>
          <div class="field full"><label for="w_items">${t('wItems')}</label><input id="w_items" value="${esc(data.items)}"></div>
          <div class="field full"><label for="w_msg">${t('wMsg')}</label><textarea id="w_msg" rows="3">${esc(data.message)}</textarea></div>
        </div><p class="err" id="wErr" role="alert"></p><button class="btn" style="margin-top:12px">${t('wNext')}</button></form></div></div>`;
      $('#wf').onsubmit = (e) => {
        e.preventDefault();
        data = { order_no: $('#w_no').value.trim().toUpperCase(), email: $('#w_email').value.trim(), name: $('#w_name').value.trim(), items: $('#w_items').value.trim(), message: $('#w_msg').value.trim() };
        if (!/^VP-\d+$/.test(data.order_no) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email) || !data.name) { $('#wErr').textContent = t('errFields'); return; }
        reviewView();
      };
    };
    const clean = (s) => s.replace(/\s*\(.*\)/, '').replace('?', '');
    const reviewView = (errMsg = '') => {
      V.innerHTML = `<div class="band"><div class="page" style="max-width:720px"><h1>${t('wH')}</h1>${step(2)}<div class="panel"><h2 style="font-size:26px;margin-bottom:14px">${t('wReview')}</h2>
        <dl class="review"><dt>${clean(t('wOrder'))}</dt><dd>${esc(data.order_no)}</dd><dt>${t('fEmail')}</dt><dd>${esc(data.email)}</dd><dt>${t('fName')}</dt><dd>${esc(data.name)}</dd><dt>${clean(t('wItems'))}</dt><dd>${esc(data.items || t('wholeOrder'))}</dd>${data.message ? `<dt>${clean(t('wMsg'))}</dt><dd>${esc(data.message)}</dd>` : ''}</dl>
        <p class="err" role="alert">${esc(errMsg)}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="wConfirm" type="button">${t('wConfirm')}</button><button class="btn ghost" id="wEdit" type="button">${t('wEdit')}</button></div></div></div></div>`;
      $('#wEdit').onclick = formView;
      $('#wConfirm').onclick = async () => {
        $('#wConfirm').disabled = true;
        try {
          const r = await api('/api/withdrawals', { method: 'POST', body: JSON.stringify(data) });
          const when = r.created_at.replace('T', ' ').slice(0, 19);
          V.innerHTML = `<div class="band"><div class="page" style="max-width:720px"><h1>${t('wH')}</h1>${step(3)}<div class="panel"><p class="ok" style="font-size:18px;margin:0">${esc(t('wDone', { when, email: data.email }))}</p></div></div></div>`;
        } catch (ex) { reviewView(ex.status === 404 ? t('wNotFound') : t('errGeneric')); }
      };
    };
    formView();
    return null;
  }

  /* ---------- SSS ---------- */
  // metin sayfaları için fotoğraflı sade başlık bandı
  const textHero = (eb, h, img) => `<header class="phead lxph${img ? ' pban' : ''}"${img ? ` style="--pb:url('/uploads/${esc(img)}')"` : ''}><p class="caps eb">${eb}</p><h1>${h}</h1></header>`;
  function faq() {
    title(t('faqH'));
    const st = S().store, list = (window.VP_FAQ?.[lang] || window.VP_FAQ?.en || []).filter((x) => !x.shop || !SHOW());
    const fill = (x) => esc(x).replace('{days}', esc(days()));
    const D = S().decor || {}, wa = `https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}`;
    V.innerHTML = `${textHero(t('service'), t('faqH'), (D.page || {}).faq || (D.ed || {}).svc1 || (D.page || {}).visit)}<div class="fq"><aside class="fqside"><p class="fqlead">${t('faqP')}</p>
        <label class="fqsrch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="1.4"/></svg><span class="vh">${t('faqSearch')}</span><input type="search" id="fqQ" placeholder="${esc(t('faqSearch'))}" autocomplete="off"></label>
        <p class="fqcount" id="fqN" aria-live="polite">${t('faqCount', { n: list.length })}</p>
        <div class="fqcard"><p class="caps">${t('faqAsk')}</p><a class="btn" href="${wa}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp</span></a><a class="ulink" href="tel:${esc(st.whatsapp.replace(/[^\d+]/g, ''))}">${t('fCall')}</a><a class="ulink" href="${href('contact-us')}">${t('contactUs')}</a></div></aside>
      <div class="fqlist">${list.map((x, i) => `<details class="fqi"${i === 0 ? ' open' : ''}><summary><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="q">${esc(x.q)}</span><i aria-hidden="true"></i></summary><div class="fqa"><p>${fill(x.a)}</p></div></details>`).join('')}
        <div class="fqnone" id="fqNone" hidden><p>${t('faqNone')}</p><a class="btn" href="${wa}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp</span></a></div></div></div>`;
    const q = $('#fqQ'), items = $$('.fqi'), none = $('#fqNone'), n = $('#fqN'), norm = (x) => x.toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
    q.addEventListener('input', () => { const v = norm(q.value.trim()); let c = 0; items.forEach((d) => { const hit = !v || norm(d.textContent).includes(v); d.hidden = !hit; if (hit) c++; if (v && hit) d.open = true; }); none.hidden = c > 0; n.textContent = t('faqCount', { n: c }); });
    return null;
  }
  function services() {
    title(t('storyH'));
    const st = S().store, D = S().decor || {}, ed = D.ed || {}, wa = (txt) => `https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}?text=${encodeURIComponent(txt)}`;
    const small = (f) => String(f).replace(/\.(webp|jpg|png)$/, '-s.$1');
    const pic = (f, sz, lazy = true) => f ? `<img src="/uploads/${esc(small(f))}" srcset="/uploads/${esc(small(f))} 640w, /uploads/${esc(f)} 1800w" sizes="${sz}" alt="" ${lazy ? 'loading="lazy" ' : ''}decoding="async">` : '';
    const SV = [['appt', t('apptH'), ed.appt || ed.svc1], ['s1', t('s1t'), ed.svc1 || ed.step2], ['s2', t('s2t'), ed.svc2 || ed.craft2], ['s3', t('s3t'), ed.svc3 || ed.step3]];
    V.innerHTML = `<section class="sxh" aria-labelledby="sxH"><div class="sxht"><p class="caps eb">${t('service')} · Vizyon Pelle</p><h1 id="sxH">${t('storyH')}</h1><p class="sxlead">${t('svcLead')}</p>
        <ol class="sxidx">${SV.map(([k, h], i) => `<li><a href="#${k}"><span class="n">0${i + 1}</span><span class="h">${esc(h)}</span>${arrowSvg('M5 12h14M13 6l6 6-6 6')}</a></li>`).join('')}</ol></div>
        <figure class="sxhf">${pic((D.page || {}).services || ed.svc1 || ed.appt, '(max-width: 860px) 90vw, 40vw', false)}<span class="sxhs" aria-hidden="true"><img src="/assets/vp-mark-seal.webp" alt="" width="52" height="52" decoding="async"></span></figure></section>
      <div class="sxstack">${SV.map(([k, h, f], i) => `<section class="sxc" id="${k}" style="--i:${i}" aria-labelledby="sx${k}"><div class="sxci"><figure class="sxf">${pic(f, '(max-width: 860px) 90vw, 46vw')}<span class="sxbig" aria-hidden="true">0${i + 1}</span></figure>
        <div class="sxt"><p class="caps"><span>0${i + 1} / 04</span> ${t('service')}</p><h2 id="sx${k}">${esc(h)}</h2><p class="sxp">${t('svcL_' + k)}</p><ul>${[1, 2, 3].map((b) => `<li>${t('svcB_' + k + '_' + b)}</li>`).join('')}</ul>
          <div class="sxcta"><a class="btn" href="${wa(t('svcMsg', { s: h }))}" target="_blank" rel="noopener">${waIcon}<span>${t('waAsk')}</span></a>${k === 'appt' ? `<a class="ulink" href="${href('contact-us')}">${t('contactUs')}</a>` : ''}</div></div></div></section>`).join('')}</div>
      <section class="sxhow" aria-labelledby="sxhH"><p class="caps eb">${t('service')}</p><h2 id="sxhH">${t('svcHow')}</h2><ol>${[1, 2, 3].map((i) => `<li><b>0${i}</b><strong>${t('a2s' + i + 't')}</strong><span>${t('a2s' + i + 'p')}</span></li>`).join('')}</ol></section>
      <section class="sxend"><p class="caps eb">Vizyon Pelle · ${t('istanbulCity')}</p><h2>${t('svcEnd')}</h2><a class="btn light" href="${wa(t('svcMsg', { s: t('storyH') }))}" target="_blank" rel="noopener">${waIcon}<span>WhatsApp</span></a></section>`;
    // dizin bağlantıları: ilgili bölüme yumuşak kaydırma
    $('.sxidx').addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const el = $(a.getAttribute('href')); if (el) { scrollTo({ top: el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mh')) || 0), behavior: RM ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href')); } });
    if (location.hash) requestAnimationFrame(() => { const el = $(location.hash); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mh')) || 0)); });
    // üst üste binen kartlar: alttan gelen kart üstüne binerken öndeki hafifçe küçülür ve kararır
    const cards = $$('.sxc'); let raf = 0;
    const upd = () => { raf = 0; const wide = true, vh = innerHeight; cards.forEach((c, i) => { const nx = cards[i + 1]; let k = 0; if (wide && nx && !RM) { const r = nx.getBoundingClientRect(); k = Math.max(0, Math.min(1, 1 - (r.top / vh))); } c.style.setProperty('--k', k.toFixed(3)); }); };
    const onS = () => { if (!raf) raf = requestAnimationFrame(upd); }; addEventListener('scroll', onS, { passive: true }); upd();
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2 }); $$('.sxc, .sxhow, .sxh').forEach((x) => io.observe(x));
    return () => { io.disconnect(); removeEventListener('scroll', onS); };
  }


  /* ---------- legal pages ---------- */
  function legal(page) {
    title(t('l_' + page));
    const s = S(), co = s.company || {}, st = s.store || {};
    const vars = { legal: co.legalName || st.name, address: st.address, tax: co.taxNo || '', mersis: co.mersis || '', email: st.email, phone: st.phone, days: days(), customs: customsText() };
    const ztab = `<span class="zlist">${['TR', 'EU', 'EUROPE', 'WORLD'].map((z) => { const v = (s.shipping?.zones || {})[z] || {}; return `<span class="zrow"><b>${esc(t('z' + z))}</b><span class="zfee">${v.fee ? esc(money(conv(v.fee))) : esc(t('free'))}${v.fee && v.free ? `<small>${esc(t('shipFreeOver', { amount: money(conv(v.free)) }))}</small>` : ''}</span><small class="zmeta">${v.days ? `${esc(t('shipEta', { d: v.days }))} · ` : ''}${esc(t(z === 'TR' || z === 'EU' ? 'dutyIn' : 'dutyOut'))}</small></span>`; }).join('')}</span>`;
    // boş kalan bilgi satırları (ör. henüz girilmemiş vergi no) hiç gösterilmez
    const fill = (x) => x.split('<br>').filter((ln) => !/\{(\w+)\}/.test(ln) || ln.replace(/\{(\w+)\}/g, (_, k) => (k === 'shiptable' ? 'x' : vars[k] || '')).replace(/[^:]*:\s*$/, '').trim()).join('<br>').replace(/\{(\w+)\}/g, (_, k) => (k === 'shiptable' ? ztab : esc(vars[k] ?? '')));
    const secs = window.VP_LEGAL[page][lang] || window.VP_LEGAL[page].en;
    const D = S().decor || {};
    V.innerHTML = `${textHero(t('legalH'), t('l_' + page), (D.page || {})[page] || (D.ed || {}).quote || (D.page || {}).shop)}<div class="band lgl"><div class="lglw">
      ${secs.length > 2 ? `<nav class="lgltoc" aria-label="${esc(t('l_' + page))}">${secs.map(([h], i) => `<a href="#lg${i}" data-lg="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(h)}</a>`).join('')}</nav>` : '<span></span>'}
      <article class="page legal">${secs.map(([h, p], i) => `<section class="lgs" id="lg${i}"><h2><span class="lgn" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${esc(h)}</h2><p>${fill(p)}</p></section>`).join('')}${page === 'withdrawal' ? `<p style="margin-top:28px"><a class="btn" href="${href('withdraw')}">${t('withdrawBtn')}</a></p>` : ''}</article></div></div>`;
    V.insertAdjacentHTML('beforeend', '<div class="lgprog" aria-hidden="true"><i></i></div>');
    const art = $('.page.legal'), pb = $('.lgprog i'); let raf = 0;
    const prog = () => { raf = 0; if (!art || !pb) return; const r = art.getBoundingClientRect(), tot = Math.max(1, r.height - innerHeight * 0.6); pb.style.transform = `scaleX(${Math.max(0, Math.min(1, -r.top / tot + 0.05)).toFixed(4)})`; };
    const onS = () => { if (!raf) raf = requestAnimationFrame(prog); }; addEventListener('scroll', onS, { passive: true }); prog();
    const toc = $('.lgltoc');
    if (!toc) return () => removeEventListener('scroll', onS);
    if (toc) {
      toc.onclick = (e) => { const a = e.target.closest('[data-lg]'); if (!a) return; e.preventDefault(); $('#lg' + a.dataset.lg)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); };
      const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) $$('[data-lg]', toc).forEach((a) => a.classList.toggle('on', a.dataset.lg === x.target.id.slice(2))); }), { rootMargin: '-30% 0px -60% 0px' });
      $$('.lgs').forEach((x) => io.observe(x));
      return () => { io.disconnect(); removeEventListener('scroll', onS); };
    }
    return null;
  }
  /* 404: karanlık odada tek spot, boş bir askı ve ışıkta süzülen duman. */
  /* 404: karanlık bir salonda boş, hafifçe sallanan altın askı; altında binlerce altın ve kürk tanesinden "404" (canvas).
     Fare / parmak geçince taneler savrulur, bırakınca yay gibi yerlerine süzülüp yeniden 404'ü yazar.
     Telefon eğilince (destekleyen cihazlarda) taneler hafifçe o yöne kayar. Hareketi azalt açıksa sabit çizilir. */
  // dev imza yazısını kabın iç genişliğine birebir oturtur (Gucci tarzı kenardan kenara logotip)
  function fitWide(el) {
    if (!el || el.__fit) return; el.__fit = true;
    const host = el.parentElement;
    const run = () => { el.style.setProperty('font-size', '100px', 'important'); const w = el.getBoundingClientRect().width; const cs = getComputedStyle(host); const avail = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (w > 0 && avail > 0) { let fs = 100 * avail / w; const mh = parseFloat(el.dataset.maxvh || 0); if (mh) fs = Math.min(fs, innerHeight * mh / 100 / 0.72); el.style.setProperty('font-size', fs.toFixed(2) + 'px', 'important'); } };
    run(); document.fonts?.ready.then(run); try { new ResizeObserver(run).observe(host); } catch { addEventListener('resize', run); }
  }
  function notFound() {
    title('404');
    const D = S().decor || {}, mat = D.mat || {}, tex = mat.mink || mat.fox || (D.page || {}).shop || ((C.products.find((p) => p.images.length && !isCut(p.images[0])) || {}).images || [])[0];
    const ar = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const picks = [...C.products.filter((p) => p.featured), ...C.products.filter((p) => !p.featured && p.is_new), ...C.products.filter((p) => !p.featured && !p.is_new)].filter((p) => p.images.length && !isCut(p.images[0])).slice(0, 4);
    V.innerHTML = `<section class="nf9">
      <div class="nf9hero">
        <p class="caps nf9eb">${t('nfEb')}</p>
        <div class="nf9big" aria-hidden="true"><span class="nf9n" data-maxvh="${matchMedia('(min-width:861px)').matches ? 34 : 46}"${tex ? ` style="--tex:url('/uploads/${esc(tex)}')"` : ''}>404</span></div>
        <h1>${t('nfT')}</h1>
        <p class="nf9p">${t('nfP')}</p>
        <form class="nf9srch" role="search"><input type="search" name="q" placeholder="${esc(t('srPh'))}" aria-label="${esc(t('search'))}" autocomplete="off"><button type="submit">${t('srchShort')}${ar}</button></form>
        <nav class="nf9sal" aria-label="${esc(t('salons'))}">${SALON_IDS.map((id) => `<a href="${href('salon/' + id)}">${esc(salonName(id))}</a>`).join('')}<a href="${href('')}">${t('nfHome')}</a></nav>
      </div>
      ${picks.length ? `<div class="nf9more relsec"><div class="nf9h"><h2>${t('nfMore')}</h2><a class="ulink" href="${href('shop')}">${t('nfShop')}</a></div><div class="grid">${picks.map(cardHtml).join('')}</div></div>` : ''}
    </section>`;
    const n = $('.nf9n', V); fitWide(n);
    const hero = $('.nf9hero', V);
    if (matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); n.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); n.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });
    $('.nf9srch', V).addEventListener('submit', (e) => { e.preventDefault(); openSearch($('.nf9srch input', V).value.trim()); });
    return null;
  }

  function goldDust(stage, box) {
    const cv = $('canvas', stage), g = cv.getContext('2d'), lw = $('.lw', box);
    // altın tonları + birkaç kürk/krem tonu; her renk tek seferde çizilir (hızlı)
    const COL_D = ['#f6dc9a', '#e9c46f', '#d4a94c', '#b8893a', '#8f6a3b', '#e8dccb', '#c9b49a'];
    // açık mod: krem zemin üzerinde koyu altın, bronz ve kürk kahvesi (parlak karışım açık zeminde görünmez)
    const COL_L = ['#c99a3e', '#b0822f', '#946a2a', '#7a5524', '#5f4128', '#8c7058', '#b39a7c'];
    const dark = () => document.documentElement.dataset.mode === 'dark';
    let W = 0, H = 0, dpr = 1, P = null, n = 0, raf = 0, visible = true, t0 = 0, fs = 200, last = 0;
    let px = -1e4, py = -1e4, pvx = 0, pvy = 0, pt = 0, tx = 0, ty = 0;
    function build() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      // 404'ün yeri ve boyu: kutunun genişliğine sığan serif yazı
      const sr = stage.getBoundingClientRect(), br = box.getBoundingClientRect(), cs = getComputedStyle(lw);
      const m = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      m.font = `400 100px ${cs.fontFamily}`; const w100 = m.measureText('404').width || 200;
      fs = Math.min(360, Math.max(90, (br.width * 0.9 * 100) / w100)); lw.style.fontSize = `${fs}px`;
      const br2 = box.getBoundingClientRect(), ox = br2.left - sr.left, oy = br2.top - sr.top, bw = Math.ceil(br2.width), bh = Math.ceil(br2.height);
      m.canvas.width = bw; m.canvas.height = bh; m.font = `400 ${fs}px ${cs.fontFamily}`; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText('404', bw / 2, bh / 2 + fs * 0.04);
      const d = m.getImageData(0, 0, bw, bh).data;
      // tane aralığı yazı boyuyla orantılı; telefonda daha az tane
      const max = innerWidth < 700 ? 2200 : 5000; let step = Math.max(2, fs / 64), pts = [];
      for (;;) { pts = []; for (let y = 0; y < bh; y += step) for (let x = 0; x < bw; x += step) { const xx = x + (Math.random() - 0.5) * step * 0.8, yy = y + (Math.random() - 0.5) * step * 0.8; const i = ((yy | 0) * bw + (xx | 0)) * 4; if (d[i + 3] > 128) pts.push(ox + xx, oy + yy); } if (pts.length / 2 <= max) break; step *= 1.12; }
      n = pts.length / 2; const old = P;
      P = new Float32Array(n * 8); // x, y, vx, vy, hx, hy, renk, boy
      for (let k = 0; k < n; k++) {
        const o = k * 8, hx = pts[k * 2], hy = pts[k * 2 + 1];
        // ilk açılış: taneler askının oradan dökülür gibi yukarıdan, dağınık başlar
        const fromOld = old && k * 8 < old.length;
        P[o] = fromOld ? old[k * 8] : W / 2 + (Math.random() - 0.5) * W * 0.5; P[o + 1] = fromOld ? old[k * 8 + 1] : -20 - Math.random() * H * 0.4;
        P[o + 2] = 0; P[o + 3] = 0; P[o + 4] = hx; P[o + 5] = hy;
        const r = Math.random(); P[o + 6] = r < 0.72 ? Math.floor(Math.random() * 5) : 5 + (r < 0.86 ? 0 : 1);
        P[o + 7] = (1 + Math.random() * 1.3) * Math.max(1, fs / 240);
      }
      stage.classList.add('dust'); t0 = performance.now();
      if (RM) { for (let k = 0; k < n; k++) { P[k * 8] = P[k * 8 + 4]; P[k * 8 + 1] = P[k * 8 + 5]; } draw(0); } else kick();
    }
    function draw(tm) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dk = dark(), COL = dk ? COL_D : COL_L;
      g.globalCompositeOperation = dk ? 'lighter' : 'source-over';
      for (let c = 0; c < COL.length; c++) {
        g.fillStyle = COL[c]; g.globalAlpha = dk ? (c < 5 ? 0.95 : 0.65) : (c < 5 ? 0.9 : 0.7); g.beginPath();
        for (let k = 0; k < n; k++) { const o = k * 8; if (P[o + 6] !== c) continue; const s = P[o + 7]; g.rect(P[o] - s / 2, P[o + 1] - s / 2, s, s); }
        g.fill();
      }
      // birkaç tane parıldar
      g.fillStyle = dk ? '#fff6df' : '#e8b957';
      for (let k = (tm / 90 | 0) % 37; k < n; k += 37) { const o = k * 8, tw = Math.sin(tm / 260 + k) ; if (tw < 0.82) continue; const s = P[o + 7] * 1.9; g.globalAlpha = (tw - 0.82) * 4; g.beginPath(); g.arc(P[o], P[o + 1], s, 0, 6.3); g.fill(); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    function frame(tm) {
      raf = 0; if (!visible || !P || document.hidden) return;
      const dt = Math.min(2.5, last ? (tm - last) / 16.7 : 1); last = tm;
      const intro = Math.min(1, (tm - t0) / 1800);
      const R = fs * 0.42, R2 = R * R, sp = Math.hypot(pvx, pvy), live = tm - pt < 160;
      let moving = 0;
      for (let k = 0; k < n; k++) {
        const o = k * 8; let x = P[o], y = P[o + 1], vx = P[o + 2], vy = P[o + 3];
        // ilk açılışta tanelere sırayla izin verilir (soldan sağa dökülme)
        const gate = Math.min(1, Math.max(0, intro * 1.6 - (P[o + 4] / W) * 0.6));
        const kSpring = 0.012 + 0.03 * gate;
        vx += ((P[o + 4] + tx) - x) * kSpring * dt; vy += ((P[o + 5] + ty) - y) * kSpring * dt + (1 - gate) * 0.25 * dt;
        if (live) { const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy; if (d2 < R2) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) ** 2; vx += (dx / d) * f * (4 + sp * 0.25) * dt + pvx * f * 0.18; vy += (dy / d) * f * (4 + sp * 0.25) * dt + pvy * f * 0.18; } }
        vx *= Math.pow(0.86, dt); vy *= Math.pow(0.86, dt);
        x += vx * dt; y += vy * dt;
        P[o] = x; P[o + 1] = y; P[o + 2] = vx; P[o + 3] = vy;
        if (vx * vx + vy * vy > 0.002 || Math.abs(x - P[o + 4] - tx) > 0.4) moving++;
      }
      pvx *= 0.8; pvy *= 0.8;
      draw(tm);
      // durulunca yalnız parıltı için yavaş çizim (pil dostu)
      if (moving > n * 0.01 || intro < 1 || live) raf = requestAnimationFrame(frame);
      else { setTimeout(() => { if (!raf) raf = requestAnimationFrame(frame); }, 110); }
    }
    const kick = () => { if (!raf && visible && P && !RM) { last = 0; raf = requestAnimationFrame(frame); } };
    const pos = (e) => { const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, tm = performance.now(); if (tm - pt < 120 && px > -1e3) { pvx = x - px; pvy = y - py; } px = x; py = y; pt = tm; stage.classList.add('petted'); kick(); };
    const lv = () => { px = py = -1e4; pvx = pvy = 0; };
    stage.addEventListener('pointermove', pos, { passive: true });
    stage.addEventListener('pointerdown', (e) => { pos(e); pvx = (Math.random() - 0.5) * 30; pvy = -12; }, { passive: true }); // dokunuş: küçük bir patlama
    stage.addEventListener('pointerleave', lv); stage.addEventListener('pointercancel', lv); stage.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') lv(); });
    // telefon eğilince taneler hafifçe kayar (izin isteyen iOS'ta yalnız izin verilmişse)
    const tilt = (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)) * fs * 0.06; ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * fs * 0.04; kick(); };
    if (!RM && matchMedia('(pointer:coarse)').matches && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') addEventListener('deviceorientation', tilt);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }); io.observe(stage);
    let rt = 0; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(stage.clientWidth - W) > 2 || Math.abs(stage.clientHeight - H) > 40) build(); }, 160); }); ro.observe(stage);
    const vis = () => { if (!document.hidden) kick(); }; document.addEventListener('visibilitychange', vis);
    const onMode = () => { if (RM && P) draw(0); else kick(); }; addEventListener('vp-mode', onMode);
    (document.fonts?.ready || Promise.resolve()).then(build);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); raf = 0; P = null; removeEventListener('deviceorientation', tilt); removeEventListener('vp-mode', onMode); document.removeEventListener('visibilitychange', vis); };
  }

  /* ---------- iOS Safari alt çubuğu ----------
     iOS 26 Safari sabit (fixed) öğeleri alttaki yüzen çubuğun arkasına çizmez; sayfa akışındaki içerik ise çizilir.
     Bu yüzden: hero, görünen alan + çubuk yüksekliği kadar uzatılır (içerik görünen alanda kalır), menü/arama açıkken
     sayfa akışına panel renginde bir zemin konur. Çubuk yüksekliği ilk açılışta bir kez ölçülür (kaydırınca zıplamasın). */
  const IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (IOS) {
    const x = Math.max(0, Math.min(150, Math.round((screen.height || 0) - innerHeight - 47)));
    document.documentElement.style.setProperty('--iosx', `${x}px`); document.documentElement.classList.add('ios');
  }
  const underlay = (on) => { if (!IOS) return; document.body.style.setProperty('--sy', `${scrollY}px`); document.body.classList.toggle('ul-on', on); };

  /* ---------- ölçüm ve çerez onayı ----------
     1) Çerezsiz ziyaret sayacı (her zaman): sayfa yolu ve ilk girişte gelinen site gönderilir; kimlik, çerez, IP saklanmaz.
     2) Google Analytics 4 (yalnızca admin'de ölçüm kimliği girildiyse VE ziyaretçi "Analiz" iznini verdiyse yüklenir).
        Onay modu v2: reklam izinleri her zaman kapalı; ret ya da geri çekmede GA çerezleri silinir. */
  let hitRef = document.referrer;
  function track() {
    const pth = location.pathname;
    try { fetch('/api/hit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-VP': '1' }, body: JSON.stringify({ p: pth, r: hitRef }) }).catch(() => {}); } catch {}
    hitRef = '';
    if (window.gtag && consentA()) gtag('event', 'page_view', { page_location: location.href, page_title: document.title, language: lang });
  }
  const consent = () => store.get('vp-consent', null);
  const consentA = () => !!S()?.ga && consent()?.a === true;
  function gaLoad() {
    const id = S()?.ga; if (!id || window.__vpga) return; window.__vpga = 1;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date()); gtag('config', id, { send_page_view: false });
    const sc = document.createElement('script'); sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`; document.head.append(sc);
    gtag('event', 'page_view', { page_location: location.href, page_title: document.title, language: lang });
  }
  function gaDrop() {
    if (window.gtag) gtag('consent', 'update', { analytics_storage: 'denied' });
    const host = location.hostname, doms = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')];
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^_ga/.test(n)).forEach((n) => doms.forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/${d ? '; domain=' + d : ''}`; }));
  }
  function cookieBar(force = false) {
    const el = $('#cookie'), ga = S()?.ga;
    if (!ga) { // analiz aracı yok: yalnızca bilgilendirme
      if (store.get('vp-cookie-ok', false) && !force) return;
      el.className = 'cookie'; el.innerHTML = `<p>${t('cookieNote')} <a href="${href('legal/cookies')}">${t('l_cookies')}</a></p><button class="btn" id="cookieOk" type="button">${t('ok')}</button>`;
      el.hidden = false; document.body.classList.add('cookie-on');
      $('#cookieOk').onclick = () => { store.set('vp-cookie-ok', true); el.hidden = true; document.body.classList.remove('cookie-on'); };
      return;
    }
    const c = consent();
    if (c && !force) { if (c.a) gaLoad(); return; }
    el.className = 'cookie ck2'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'ckH');
    el.innerHTML = `<div class="cktx"><p class="ckh" id="ckH">${t('ckH')}</p><p>${t('ckP')} <a href="${href('legal/cookies')}">${t('l_cookies')}</a></p>
      <div class="ckopts" id="ckOpts" hidden><label class="ckrow"><input type="checkbox" checked disabled><span><b>${t('ckNec')}</b><small>${t('ckNecP')}</small></span></label><label class="ckrow"><input type="checkbox" id="ckA" ${c?.a ? 'checked' : ''}><span><b>${t('ckAna')}</b><small>${t('ckAnaP')}</small></span></label></div></div>
      <div class="ckbtns"><button class="btn" id="ckNo" type="button">${t('ckReject')}</button><button class="btn" id="ckYes" type="button">${t('ckAccept')}</button><button class="lnk" id="ckSet" type="button">${t('ckPrefs')}</button></div>`;
    el.hidden = false; document.body.classList.add('cookie-on');
    const done = (a) => { const was = consent()?.a; store.set('vp-consent', { a, at: new Date().toISOString() }); store.set('vp-cookie-ok', true); el.hidden = true; document.body.classList.remove('cookie-on'); if (a) { gaLoad(); if (window.gtag) gtag('consent', 'update', { analytics_storage: 'granted' }); } else if (was !== false) gaDrop(); };
    $('#ckNo').onclick = () => done(false);
    $('#ckYes').onclick = () => done(true);
    $('#ckSet').onclick = () => { const o = $('#ckOpts'); if (o.hidden) { o.hidden = false; $('#ckSet').textContent = t('ckSave'); } else done($('#ckA').checked); };
  }
  document.addEventListener('click', (e) => { if (e.target.closest('.ckopen')) { e.preventDefault(); cookieBar(true); } });

  /* ---------- favoriler ve müşteri hesabı ----------
     Kalp: giriş yapılmamışsa favoriler bu cihazda (localStorage) tutulur; giriş yapınca hesaba eklenir ve her cihazda görünür. */
  let favs = (store.get('vp-favs', []) || []).filter((x) => typeof x === 'string').slice(0, 200), ME = null, favT = 0;
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2s-7.4-4.5-9-9.2C1.9 7.6 4 4.4 7.3 4.4c2 0 3.5 1.1 4.7 2.7 1.2-1.6 2.7-2.7 4.7-2.7 3.3 0 5.4 3.2 4.3 6.6-1.6 4.7-9 9.2-9 9.2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const isFav = (id) => favs.includes(id);
  const favBtn = (p, cls = '') => `<button type="button" class="favb ${cls}" data-fav="${esc(p.id)}" aria-pressed="${isFav(p.id)}" aria-label="${esc(t(isFav(p.id) ? 'favRemove' : 'favAdd'))}: ${esc(L(p, 'name'))}">${HEART}</button>`;
  const liveFavs = () => favs.filter((id) => byId(id));
  function favPaint() {
    const n = liveFavs().length;
    $$('[data-fav]').forEach((b) => { const on = isFav(b.dataset.fav), p = byId(b.dataset.fav); b.setAttribute('aria-pressed', on); if (p) b.setAttribute('aria-label', `${t(on ? 'favRemove' : 'favAdd')}: ${L(p, 'name')}`); });
    const fb = $('#favBtn'); if (fb) { fb.href = href('favorites'); fb.classList.toggle('has', n > 0); $('#favN').textContent = n ? (n > 9 ? '9+' : String(n)) : ''; fb.setAttribute('aria-label', n ? `${t('favH')}: ${n}` : t('favH')); fb.title = t('favH'); }
    const hc = $('#hContact'); if (hc) hc.href = href('contact-us');
    { const ab0 = $('#accBtn'); if (ab0) { let an = $('.accn', ab0); if (!an) { an = document.createElement('i'); an.className = 'accn'; an.setAttribute('aria-hidden', 'true'); ab0.appendChild(an); } an.textContent = n ? (n > 9 ? '9+' : String(n)) : ''; ab0.classList.toggle('hasfav', n > 0); } }
    const ab = $('#accBtn'); if (ab) { ab.href = href('account'); ab.classList.toggle('in', !!ME); ab.setAttribute('aria-label', ME ? t('accH') : t('accLogin')); ab.title = ME ? t('accH') : t('accLogin'); }
  }
  function favSave() { store.set('vp-favs', favs); if (ME) { clearTimeout(favT); favT = setTimeout(() => api('/api/account/favs', { method: 'PUT', body: JSON.stringify({ favs }) }).catch(() => {}), 350); } }
  function toggleFav(id, btn) {
    const on = !isFav(id); favs = on ? [id, ...favs.filter((x) => x !== id)] : favs.filter((x) => x !== id); favSave(); favPaint();
    toast(t(on ? 'favAdded' : 'favRemoved'));
    if (on && btn && !RM) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
    if (!on && parse().rest === 'favorites') render();
    if (document.body.classList.contains('open') && bagTab === 'fav') openBag('fav');
  }
  // kart bir bağlantı: kalbe basınca ürün sayfası açılmaz (yakalama aşamasında durdurulur)
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-fav]'); if (!b) return; e.preventDefault(); e.stopPropagation(); toggleFav(b.dataset.fav, b); }, true);
  // kartlardan hızlı ekleme: ürüne girmeden beden seçimi açılır, seçince poşet animasyonu kartın görselinden başlar
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-qadd]'); if (!b) return; e.preventDefault(); e.stopPropagation(); quickBuy(byId(b.dataset.qadd), b.closest('.ca') || b); }, true);
  let AUTHF = {};
  function setMe(r) {
    if (r && r.auth) AUTHF = r.auth;
    ME = (r && r.user) || null;
    if (ME) {
      favs = (r.favs || []).slice(0, 200);
      // Google/Apple dönüşü: girişten önce bu cihazda işaretlenen favoriler hesaba eklenir
      let pre = []; try { pre = JSON.parse(sessionStorage.getItem('vp-favs-pre') || '[]'); sessionStorage.removeItem('vp-favs-pre'); } catch {}
      if (pre.length) { const m = [...new Set([...favs, ...pre])].slice(0, 200); if (m.length !== favs.length) { favs = m; api('/api/account/favs', { method: 'PUT', body: JSON.stringify({ favs }) }).catch(() => {}); } }
      store.set('vp-favs', favs);
    }
    favPaint();
  }
  async function meLoad() { try { setMe(await api('/api/me')); const rt = parse().rest; if ((ME && rt === 'favorites') || (rt === 'account' && (ME || AUTHF.google || AUTHF.apple || AUTHF.phone))) render(); } catch {} }
  const errMsg = (ex) => { const k = 'e_' + (ex?.data?.error || ''), s = t(k); return s === k ? t('errGeneric') : s; };
  const pwField = (id, lbl, ac, hint = '') => `<label for="${id}">${lbl}${hint ? ` <small>${hint}</small>` : ''}<span class="pww"><input id="${id}" type="password" autocomplete="${ac}" required minlength="${ac === 'current-password' ? 1 : 8}" maxlength="200"><button type="button" class="pweye" data-eye="${id}" aria-label="${esc(t('accShowPw'))}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button></span></label>`;
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-eye]'); if (!b) return; const i = document.getElementById(b.dataset.eye); if (!i) return; const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); });
  const busy = (form, on) => { $$('button, input', form).forEach((x) => { x.disabled = on; }); form.classList.toggle('busy', on); };

  function favoritesPage() {
    title(t('favH'));
    const list = liveFavs().map(byId), st = S().store;
    const msg = `${t('favAskMsg')}\n${list.map((p) => `• ${L(p, 'name')} — ${location.origin}${href('p/' + p.slug)}`).join('\n')}`;
    V.innerHTML = `${textHero(t('accH'), t('favH'), (S().decor?.page || {}).favorites)}<div class="band favpage"><div class="wrap">
      <div class="fhead"><div>${list.length ? `<p class="caps muted">${t('pieces', { n: list.length })}</p>` : ''}</div>
        <p class="fnote">${ME ? t('favSynced') : `${t('favLocal')} <a class="ulink" href="${href('account')}">${t('accLogin')} · ${t('accRegister')}</a>`}</p></div>
      ${list.length ? `<div class="grid">${list.map(cardHtml).join('')}</div>${st.whatsapp ? `<p class="favask"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}?text=${encodeURIComponent(msg)}">${waIcon}<span>${t('favAsk')}</span></a></p>` : ''}`
        : `<div class="favempty"><span class="favei" aria-hidden="true">${HEART}</span><h2>${t('favEmptyH')}</h2><p>${t('favEmptyP')}</p><a class="btn" href="${href('shop')}">${t('shopAll')}</a></div>`}
    </div></div>`;
    return null;
  }

  // favoriler mobilde üyelik içinde: hesap sayfasının en üstünde favori şeridi
  function accFavStrip() {
    const pg = $('.accpage', V); if (!pg || $('.accfav', pg)) return;
    const n = liveFavs().length, ar = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    pg.insertAdjacentHTML('afterbegin', `<a class="accfav" href="${href('favorites')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg><span>${t('menuFav')}</span><b>${n ? esc(t('pieces', { n })) : ''}</b>${ar}</a><a class="accfav acccon" href="${href('contact-us')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6.8-6 6.8-11.6a6.8 6.8 0 1 0-13.6 0C5.2 15 12 21 12 21Z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="9.6" r="2.4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg><span>${t('contactUs')}</span><b>WhatsApp · Instagram</b>${ar}</a>`);
  }
  function accountPage() {
    title(t('accH'));
    const qs = new URLSearchParams(location.search), reset = qs.get('reset');
    let mode = 'login', ph = { step: 1, phone: '' };
    if (qs.get('err') === 'social') setTimeout(() => toast(t('accSocialErr')), 300);
    if (qs.get('welcome') && ME) setTimeout(() => toast(t('accWelcome', { name: ME.name.split(' ')[0] })), 300);
    if (qs.has('err') || qs.has('welcome')) history.replaceState({}, '', href('account'));
    const D = S().decor || {}, aimg = (D.page || {}).account || (D.ed || {}).appt || (D.ed || {}).story || (D.hero || {}).b || (D.hero || {}).a;
    const why = `<aside class="awhy${aimg ? ' aimg' : ''}"${aimg ? ` style="--ai:url('/uploads/${esc(aimg)}')"` : ''}><p class="caps eb">Vizyon Pelle</p><h2>${t('accWhyH')}</h2><ul>${['accWhy1', 'accWhy2', 'accWhy3'].map((k, i) => `<li><span aria-hidden="true">0${i + 1}</span>${t(k)}</li>`).join('')}</ul></aside>`;
    const draw = () => {
      if (reset && !ME) {
        V.innerHTML = `<div class="band accpage"><div class="accw one"><section class="acard"><p class="caps eb">${t('accH')}</p><h1>${t('accReset')}</h1>
          <form class="af" id="afReset" novalidate>${pwField('aRp', t('accPwNew'), 'new-password', t('accPwHint'))}<p class="aerr" role="alert"></p><button class="btn wide">${t('accSave')}</button></form></section></div></div>`;
        $('#afReset').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = ''; busy(f, true);
          try { const r = await api('/api/account/reset', { method: 'POST', body: JSON.stringify({ token: reset, password: $('#aRp').value }) }); setMe(r); history.replaceState({}, '', href('account')); toast(t('accWelcome', { name: ME.name })); render(); }
          catch (ex) { er.textContent = errMsg(ex); busy(f, false); } };
        return;
      }
      if (ME) {
        const n = liveFavs().length;
        V.innerHTML = `<div class="band accpage"><div class="accw dash">
          <header class="ahead"><p class="caps eb">${t('accH')}</p><h1>${esc(t('accHello', { name: ME.name.split(' ')[0] }))}</h1><p class="muted">${esc(ME.email || ME.phone)} · ${t('accSince', { d: new Date(ME.since).toLocaleDateString(loc(), { day: 'numeric', month: 'long', year: 'numeric' }) })}</p></header>
          <a class="acard afav" href="${href('favorites')}"><span class="favei" aria-hidden="true">${HEART}</span><span><b>${t('favH')}</b><small>${t('srCount', { n })}</small></span><svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
          <section class="acard"><h2>${t('accProfile')}</h2><form class="af" id="afProf" novalidate><label for="aPn">${t('accName')}<input id="aPn" autocomplete="name" maxlength="80" required value="${esc(ME.name)}"></label>${ME.email ? `<label>${t('accEmail')}<input type="email" value="${esc(ME.email)}" disabled></label>` : ''}${ME.phone ? `<label>${t('accPhoneL')}<input type="tel" value="${esc(ME.phone)}" disabled></label>` : ''}<p class="aerr" role="alert"></p><button class="btn ghost">${t('accSave')}</button></form></section>
          <section class="acard"><h2>${ME.pw ? t('accPwChange') : t('accPwSet')}</h2><form class="af" id="afPw" novalidate>${ME.pw ? pwField('aPc', t('accPwCur'), 'current-password') : `<p class="muted" style="margin:0">${t('accPwSetP')}</p>`}${pwField('aPw', t('accPwNew'), 'new-password', t('accPwHint'))}<p class="aerr" role="alert"></p><button class="btn ghost">${t('accSave')}</button></form></section>
          <div class="aout"><button type="button" class="btn" id="aOut">${t('accLogout')}</button></div>
          <details class="adel"><summary>${t('accDel')}</summary><p class="muted">${t('accDelP')}</p><form class="af" id="afDel" novalidate>${ME.pw ? pwField('aDp', t('accPw'), 'current-password') : ''}<p class="aerr" role="alert"></p><button class="btn danger">${t('accDelBtn')}</button></form></details>
        </div></div>`;
        $('#afProf').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = ''; busy(f, true);
          try { const r = await api('/api/account/profile', { method: 'PUT', body: JSON.stringify({ name: $('#aPn').value }) }); ME = r.user; toast(t('accSaved')); draw(); } catch (ex) { er.textContent = errMsg(ex); busy(f, false); } };
        $('#afPw').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = ''; busy(f, true);
          try { await api('/api/account/password', { method: 'PUT', body: JSON.stringify({ current: $('#aPc')?.value || '', next: $('#aPw').value }) }); ME.pw = true; toast(t('accSaved')); draw(); } catch (ex) { er.textContent = errMsg(ex); busy(f, false); } };
        $('#aOut').onclick = async () => { try { await api('/api/account/logout', { method: 'POST' }); } catch {} ME = null; favs = []; store.set('vp-favs', favs); favPaint(); draw(); };
        $('#afDel').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = ''; busy(f, true);
          try { await api('/api/account/delete', { method: 'POST', body: JSON.stringify({ password: $('#aDp')?.value || '', confirm: !ME.pw }) }); ME = null; favs = []; store.set('vp-favs', favs); favPaint(); toast(t('accDeleted')); go(href('')); } catch (ex) { er.textContent = errMsg(ex); busy(f, false); } };
        return;
      }
      const priv = `<a href="${href('legal/privacy')}">${t('l_privacy')}</a>`;
      const GI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>';
      const AI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>';
      const PI = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 18.5h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
      const socialHtml = () => { const A = AUTHF || {}; if (!A.google && !A.apple && !A.phone) return '';
        return `<div class="asoc">${A.google ? `<a class="sbtn" data-social href="/auth/google?lang=${lang}">${GI}<span>${t('accGoogle')}</span></a>` : ''}${A.apple ? `<a class="sbtn apple" data-social href="/auth/apple?lang=${lang}">${AI}<span>${t('accApple')}</span></a>` : ''}${A.phone ? `<button type="button" class="sbtn" data-mode="phone">${PI}<span>${t('accPhone')}</span></button>` : ''}</div><p class="aor"><span>${t('accOrEmail')}</span></p>`; };
      const phoneHtml = () => `<h1>${t('accPhoneH')}</h1>${ph.step === 1 ? `<p class="muted">${t('accPhoneP')}</p><form class="af" id="afPh" novalidate><label for="aPh">${t('accPhoneL')}<input id="aPh" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="+90 5xx xxx xx xx" value="${esc(ph.phone)}"></label><p class="aerr" role="alert"></p><button class="btn wide">${t('accSendCode')}</button></form>`
        : `<p class="muted">${t('accCodeP', { phone: esc(ph.phone) })}</p><form class="af" id="afCode" novalidate><label for="aCd">${t('accCodeL')}<input id="aCd" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" required class="otp"></label>${ph.isNew ? `<label for="aCn">${t('accName')}<input id="aCn" autocomplete="name" required maxlength="80"></label><p class="aterms">${t('accTerms', { link: priv })}</p>` : ''}<p class="aerr" role="alert"></p><button class="btn wide">${t('accVerify')}</button></form><p class="aalt"><button type="button" class="lnk" id="phBack">${t('accPhoneChange')}</button></p>`}
        <p class="aalt"><button type="button" class="lnk" data-mode="login">${t('accBack')}</button></p>`;
      V.innerHTML = `<div class="band accpage"><div class="accw">
        <section class="acard"><p class="caps eb">${t('accH')}</p>
          ${mode === 'forgot' ? `<h1>${t('accForgot')}</h1><p class="muted">${t('accForgotP')}</p>
            <form class="af" id="afForgot" novalidate><label for="aFe">${t('accEmail')}<input id="aFe" type="email" autocomplete="email" required maxlength="160"></label><p class="aerr" role="alert"></p><button class="btn wide">${t('accSend')}</button></form>
            <p class="aalt"><button type="button" class="lnk" data-mode="login">${t('accBack')}</button></p>`
          : mode === 'phone' ? phoneHtml()
          : `<h1 class="vh">${t('accH')}</h1>${socialHtml()}<div class="atabs" role="tablist"><button type="button" role="tab" data-mode="login" aria-selected="${mode === 'login'}">${t('accLogin')}</button><button type="button" role="tab" data-mode="register" aria-selected="${mode === 'register'}">${t('accRegister')}</button></div>
            ${mode === 'login' ? `<form class="af" id="afLogin" novalidate><label for="aLe">${t('accEmail')}<input id="aLe" type="email" autocomplete="username" required maxlength="160"></label>${pwField('aLp', t('accPw'), 'current-password')}<p class="aerr" role="alert"></p><button class="btn wide">${t('accLogin')}</button></form>
              <p class="aalt"><button type="button" class="lnk" data-mode="forgot">${t('accForgot')}</button></p>`
            : `<form class="af" id="afReg" novalidate><label for="aRn">${t('accName')}<input id="aRn" autocomplete="name" required maxlength="80"></label><label for="aRe">${t('accEmail')}<input id="aRe" type="email" autocomplete="email" required maxlength="160"></label>${pwField('aRw', t('accPw'), 'new-password', t('accPwHint'))}<p class="aterms">${t('accTerms', { link: priv })}</p><p class="aerr" role="alert"></p><button class="btn wide">${t('accRegister')}</button></form>`}`}
        </section>${why}</div></div>`;
      $$('[data-mode]', V).forEach((b) => { b.onclick = () => { mode = b.dataset.mode; draw(); $('.af input', V)?.focus(); }; });
      $$('[data-social]', V).forEach((a) => { a.addEventListener('click', () => { try { sessionStorage.setItem('vp-favs-pre', JSON.stringify(favs)); } catch {} }); });
      if ($('#afPh')) $('#afPh').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = ''; busy(f, true);
        try { const r = await api('/api/account/phone/start', { method: 'POST', body: JSON.stringify({ phone: $('#aPh').value, lang }) }); ph = { step: 2, phone: r.phone, isNew: r.isNew }; draw(); $('#aCd')?.focus(); } catch (ex) { er.textContent = errMsg(ex); busy(f, false); } };
      if ($('#afCode')) $('#afCode').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = ''; busy(f, true);
        try { done(await api('/api/account/phone/verify', { method: 'POST', body: JSON.stringify({ phone: ph.phone, code: $('#aCd').value, name: $('#aCn')?.value || '', lang, favs }) })); ph = { step: 1, phone: '' }; } catch (ex) { er.textContent = errMsg(ex); busy(f, false); $('#aCd').focus(); } };
      if ($('#phBack')) $('#phBack').onclick = () => { ph.step = 1; draw(); };
      const done = (r) => { const before = favs.length; setMe(r); toast(t('accWelcome', { name: ME.name.split(' ')[0] })); render(); return before; };
      if ($('#afLogin')) $('#afLogin').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = '';
        const miss = [$('#aLe'), $('#aLp')].filter((x) => !x.value.trim()); $$('input', f).forEach((x) => x.removeAttribute('aria-invalid')); miss.forEach((x) => x.setAttribute('aria-invalid', 'true'));
        if (miss.length) { er.textContent = t('errFields'); miss[0].focus(); return; } // boş alanla sunucuya gitmeden uyar
        busy(f, true);
        try { done(await api('/api/account/login', { method: 'POST', body: JSON.stringify({ email: $('#aLe').value, password: $('#aLp').value, favs }) })); } catch (ex) { er.textContent = errMsg(ex); busy(f, false); $('#aLp').focus(); } };
      if ($('#afLogin')) $('#afLogin').oninput = (e) => e.target.removeAttribute?.('aria-invalid');
      if ($('#afReg')) $('#afReg').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = '';
        if ($('#aRw').value.length < 8) { er.textContent = t('e_weak_password'); $('#aRw').focus(); return; }
        busy(f, true);
        try { done(await api('/api/account/register', { method: 'POST', body: JSON.stringify({ name: $('#aRn').value, email: $('#aRe').value, password: $('#aRw').value, lang, favs }) })); } catch (ex) { er.textContent = errMsg(ex); busy(f, false); if (ex?.data?.error === 'email_taken') { mode = 'login'; const em = $('#aRe').value; draw(); $('#aLe').value = em; $('#aLp').focus(); $('.aerr', V).textContent = t('e_email_taken'); } } };
      if ($('#afForgot')) $('#afForgot').onsubmit = async (e) => { e.preventDefault(); const f = e.currentTarget, er = $('.aerr', f); er.textContent = ''; busy(f, true);
        try { const r = await api('/api/account/forgot', { method: 'POST', body: JSON.stringify({ email: $('#aFe').value, lang }) }); const st = S().store; f.outerHTML = r.mail === false ? `<p class="asent" role="status">${t('accNoMail')}</p><p><a class="btn wide" target="_blank" rel="noopener" href="https://wa.me/${esc(st.whatsapp.replace(/\D/g, ''))}?text=${encodeURIComponent(t('accNoMailMsg'))}">WhatsApp</a></p>` : `<p class="asent" role="status">${t('accSent')}</p>`; } catch (ex) { er.textContent = errMsg(ex); busy(f, false); } };
    };
    draw();
    return null;
  }

  /* ---------- boot ---------- */
  (async () => {
    const r = parse(); lang = r.lang;
    cur = store.get('vp-cur', null) || LG[lang].cur;
    if (!CURS.some(([c]) => c === cur)) cur = LG[lang].cur;
    try { const pre = $('#vp-data'); C = pre ? JSON.parse(pre.textContent) : await api('/api/catalog'); } catch { V.innerHTML = '<div class="band page"><h1>Vizyon Pelle</h1><p>Server unavailable.</p></div>'; return; }
    pruneCart();
    render();
    cookieBar();
    meLoad();
  })();
})();
