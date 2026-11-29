// Sayfa çizilmeden önce çalışır (titreşimi önler).
// Varsayılan mod: ziyaretçinin seçimi, yoksa cihazın sistem ayarı. Ana sayfaya oturumda ilk girişte giriş ekranı ilk karede görünür;
// mağaza kodu yüklenmeyi beklemez.
(function () {
  var m = null;
  try { m = JSON.parse(localStorage.getItem('vp-mode')); } catch (e) {}
  var h = document.documentElement;
  // ziyaretçi henüz kendisi seçmediyse cihazın (sistemin) açık/koyu ayarıyla açılır
  if (m !== 'light' && m !== 'dark') {
    m = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    h.setAttribute('data-mode-auto', '');
  }
  h.setAttribute('data-mode', m);
  var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.setAttribute('content', m === 'dark' ? '#0e0a08' : '#fcfbf9');
  try {
    if (!sessionStorage.getItem('vp-intro') && /^\/((tr|en|hr|ro)\/?)?$/.test(location.pathname)) h.classList.add('vp-intro-on');
  } catch (e) {}
})();
