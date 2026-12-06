// Sayfa çizilmeden önce çalışır (titreşimi önler).
// Varsayılan mod: ziyaretçinin seçimi, yoksa cihazın sistem ayarı. Ana sayfaya oturumda ilk girişte giriş ekranı ilk karede görünür;
// mağaza kodu yüklenmeyi beklemez.
(function () {
  var m = null;
  try { m = JSON.parse(localStorage.getItem('vp-mode')); } catch (e) {}
  var h = document.documentElement;
  h.classList.add('js'); // sunucunun yazdığı içerik özeti (.ssr) JavaScript açıkken görünmez; mağaza kodu kendi tasarımıyla çizer
  // ziyaretçi henüz kendisi seçmediyse cihazın (sistemin) açık/koyu ayarıyla açılır
  if (m !== 'light' && m !== 'dark') {
    m = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    h.setAttribute('data-mode-auto', '');
  }
  h.setAttribute('data-mode', m);
  var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.setAttribute('content', m === 'dark' ? '#0e0a08' : '#fcfbf9');
})();
