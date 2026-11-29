// Sayfa çizilmeden önce çalışır (titreşimi önler).
// Varsayılan mod: açık. Ana sayfaya oturumda ilk girişte giriş ekranı ilk karede görünür;
// mağaza kodu yüklenmeyi beklemez.
(function () {
  var m = null;
  try { m = JSON.parse(localStorage.getItem('vp-mode')); } catch (e) {}
  if (m !== 'light' && m !== 'dark') m = 'light';
  var h = document.documentElement;
  h.setAttribute('data-mode', m);
  try {
    if (!sessionStorage.getItem('vp-intro') && /^\/((tr|en|hr|ro)\/?)?$/.test(location.pathname)) h.classList.add('vp-intro-on');
  } catch (e) {}
})();
