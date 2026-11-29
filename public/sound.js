// Vizyon Pelle sesleri: dosya indirilmez, hepsi Web Audio ile anında sentezlenir.
// Varsayılan KAPALI; ziyaretçi hoparlör düğmesiyle (mobilde menüdeki Ses anahtarıyla) açar. Kapalıyken hiçbir ses nesnesi kurulmaz.
//
// Ses karakteri: sade ve yumuşak. Yalnızca sinüs/üçgen dalga, 400 Hz–2 kHz arası temel tonlar (telefon hoparlöründe de
// duyulur, kulağı tırmalamaz), yavaş sönüm, düşük seviye. Hepsi tek bir yumuşatıcı (alçak geçiren) ve sınırlayıcıdan
// (kompresör) geçer: üst üste binen sesler patlamaz, cihazlar arasında ses seviyesi tutarlı kalır.
//
// İşletim sistemleri:
// - iOS / iPadOS Safari: ses bağlamı yalnızca dokunuşla (touchend/click) açılır; ilk dokunuşta sessiz bir tampon çalınarak
//   kilit açılır. Telefon araması / arka plana geçince "interrupted" olan bağlam geri dönüşte yeniden başlatılır.
//   Telefon sessiz moddayken de duyulur: Safari 17+ audioSession 'playback'; eski iOS'ta dokunuşla başlayan sessiz döngü <audio>.
// - Android Chrome, masaüstü Chrome/Edge/Firefox/Safari: kullanıcı etkileşiminden önce bağlam kurulmaz (konsolda
//   "autoplay" uyarısı çıkmaz); sekme gizlenince askıya alınır, geri gelince devam eder; geri/ileri önbelleğinden
//   (bfcache) dönüşte de toparlanır.
// - Eski WebKit (webkitAudioContext) desteklenir; Web Audio yoksa ses düğmesi sessizce hiçbir şey yapmaz.
window.VPSound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let on = false, ctx = null, master = null, noiseBuf = null, amb = null, ambWant = false, unlocked = false;
  // Telefon/tablet (dokunmatik, fare yok): ses her ziyarette KAPALI başlar; açılırsa yalnız o oturum boyunca hatırlanır.
  // Masaüstü: tercih kalıcı (localStorage). Eski sürümden kalan kalıcı "açık" kaydı mobilde silinir.
  const TOUCH = (() => { try { return matchMedia('(hover: none) and (pointer: coarse)').matches; } catch { return false; } })();
  const box = () => { try { return TOUCH ? sessionStorage : localStorage; } catch { return null; } };
  try { if (TOUCH) localStorage.removeItem('vp-sound'); on = box()?.getItem('vp-sound') === '1'; } catch {}
  const listeners = new Set(), lastAt = {};

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      // iPhone/iPad: ziyaretçi sesi kendisi açtı → telefon sessiz moddayken (yan düğme) de duyulsun.
      // Safari 17+: audioSession 'playback'. Daha eski iOS: aşağıdaki sessiz <audio> hilesi (iosTag).
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch { try { ctx = new AC(); } catch { return null; } }
      master = ctx.createGain(); master.gain.value = 0.85;
      const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 5200; soft.Q.value = 0.5; // tiz uçları yumuşatır
      const lim = ctx.createDynamicsCompressor(); // üst üste binen seslerde patlama olmasın
      lim.threshold.value = -20; lim.knee.value = 12; lim.ratio.value = 4; lim.attack.value = 0.004; lim.release.value = 0.2;
      master.connect(soft).connect(lim).connect(ctx.destination);
      const n = Math.floor(ctx.sampleRate * 1.5); noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate); const d = noiseBuf.getChannelData(0);
      let b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = w * 0.35 + b * 3.2; } // yumuşak (kahverengiye yakın) gürültü
      ctx.onstatechange = () => { if (ctx.state === 'interrupted' && !document.hidden) ctx.resume().catch(() => {}); };
    }
    if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().then(() => { if (on && ambWant && !amb && !document.hidden) startAmb(); }).catch(() => {});
    return ctx;
  }
  // Eski iOS'ta (audioSession yok) Web Audio, telefonun sessiz düğmesine takılır. Kullanıcı dokunuşunda sessiz, döngüdeki
  // küçük bir <audio> başlatmak ses kategorisini "medya"ya çevirir; Web Audio sesleri de duyulur. Ses kapanınca durur.
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let tag = null;
  function iosTag(play) {
    if (!IOS || navigator.audioSession) return;
    if (!play) { tag?.pause(); return; }
    if (!tag) { tag = document.createElement('audio'); tag.src = '/assets/silence.wav'; tag.loop = true; tag.preload = 'auto'; tag.setAttribute('playsinline', ''); tag.setAttribute('x-webkit-airplay', 'deny'); tag.disableRemotePlayback = true; }
    if (tag.paused) tag.play().catch(() => {});
  }
  // İlk kullanıcı etkileşiminde kilidi aç (iOS sessiz tampon ister)
  function unlock() {
    if (!on || !AC) return;
    iosTag(true);
    const c = ensure(); if (!c) return;
    if (!unlocked) { try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); unlocked = true; } catch {} }
    if (ambWant && !amb && c.state === 'running') startAmb();
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach((ev) => addEventListener(ev, unlock, { passive: true, capture: true }));

  const noise = (loop = false) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = loop; return s; };
  // yumuşak zarf: kısa ama tık sesi yapmayan atak, üstel sönüm
  const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
  // tek nota: sinüs + çok hafif ikinci harmonik (sıcak, çan benzeri)
  function note(fr, at, peak, dec, type = 'sine', h2 = 0.12) {
    [[1, peak], [2, peak * h2]].forEach(([m, a]) => {
      if (a < 0.0005) return;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = m === 1 ? type : 'sine'; o.frequency.value = fr * m;
      env(g, at, 0.012, a, dec); o.connect(g).connect(master); o.start(at); o.stop(at + 0.02 + dec + 0.05);
    });
  }
  // yumuşak hışırtı: alçak/orta frekansta süzülen gürültü
  function swish(at, f0, f1, peak, dur) {
    const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
    env(g, at, dur * 0.3, peak, dur * 0.7); s.connect(f).connect(g).connect(master); s.start(at, Math.random() * 0.8); s.stop(at + dur + 0.05);
  }
  const arp = (notes, gap, peak = 0.05, dec = 1.1) => { const t = ctx.currentTime; notes.forEach((fr, i) => note(fr, t + i * gap, peak, dec)); };

  const SFX = {
    // düğme / kupon onayı: kısa, yumuşak ahşap "tok"
    tick() { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(430, t + 0.06); env(g, t, 0.004, 0.14, 0.09); o.connect(g).connect(master); o.start(t); o.stop(t + 0.15); },
    // sepete ekle: iki notalı yumuşak çan (Mi – Si)
    bell() { const t = ctx.currentTime; note(659.25, t, 0.08, 0.9); note(987.77, t + 0.09, 0.06, 1.1); },
    // askı döner: kumaş hışırtısı gibi yumuşak bir süzülme, oturunca alçak bir "tık"
    slide() { const t = ctx.currentTime; swish(t, 1300, 650, 0.12, 0.38); note(523.25, t + 0.36, 0.04, 0.25); },
    // avize: cam gibi iki ince ama yumuşak nota
    crystal() { const t = ctx.currentTime; note(1318.5, t, 0.035, 1.0, 'sine', 0); note(1975.5, t + 0.08, 0.022, 0.9, 'sine', 0); },
    // açık/koyu mod: yumuşak kürk hışırtısı
    fur() { swish(ctx.currentTime, 1500, 620, 0.2, 0.5); },
    // Özel gün temaları (avize yanarken bir kez)
    occ_xmas() { arp([783.99, 1174.66, 1567.98], 0.11, 0.045, 1.2); }, // müzik kutusu: Sol – Re – Sol
    occ_valentine() { arp([523.25, 659.25, 783.99], 0.14, 0.05, 1.3); }, // Do majör, yavaş arp
    occ_mother() { arp([659.25, 830.61, 987.77], 0.14, 0.05, 1.3); }, // Mi majör, yavaş arp
    occ_bf() { const t = ctx.currentTime; note(880, t, 0.045, 0.9, 'triangle', 0); note(1318.5, t + 0.12, 0.035, 1.1, 'sine', 0); },
  };
  function play(name) {
    if (!on || document.hidden || !AC) return;
    const nowMs = performance.now(); if (nowMs - (lastAt[name] || 0) < 120) return; lastAt[name] = nowMs; // hızlı tekrarlar üst üste binmesin
    // kullanıcı henüz hiç etkileşmediyse bağlam kurulmaz (tarayıcı izin vermez); ilk dokunuştan sonra çalar
    if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (!ensure() || ctx.state === 'closed') return;
    try { SFX[name]?.(); } catch {}
  }

  /* Tilki hero'su: karlı ormanda rüzgâr (yavaş dalgalanan, alçak geçirgen gürültü) + ara sıra hafif savruntu */
  function startAmb() {
    if (amb || !ensure() || ctx.state !== 'running') return;
    const t = ctx.currentTime, s = noise(true), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), lfo2 = ctx.createOscillator(), lg2 = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 460; f.Q.value = 0.6;
    lfo.frequency.value = 0.07; lg.gain.value = 200; lfo.connect(lg).connect(f.frequency);
    lfo2.frequency.value = 0.11; lg2.gain.value = 0.025; lfo2.connect(lg2).connect(g.gain);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 2.5);
    s.connect(f).connect(g).connect(master); s.start(); lfo.start(); lfo2.start();
    const gust = setInterval(() => { if (!on || document.hidden || !ctx) return; swish(ctx.currentTime, 1100 + Math.random() * 500, 500, 0.02, 1.4); }, 7000);
    amb = { s, g, lfo, lfo2, gust };
  }
  function stopAmb() {
    if (!amb) return; const a = amb; amb = null; clearInterval(a.gust);
    const t = ctx.currentTime; a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(Math.max(0.0001, a.g.gain.value), t); a.g.gain.linearRampToValueAtTime(0.0001, t + 1.2);
    setTimeout(() => { try { a.s.stop(); a.lfo.stop(); a.lfo2.stop(); } catch {} }, 1400);
  }
  function ambience(want) { ambWant = want; if (want && on && !document.hidden && ctx) startAmb(); else if (!want) stopAmb(); }

  // sekme gizlenince/sayfadan çıkınca sus; geri gelince (bfcache dahil) devam et
  const wake = () => { if (!ctx || !on || document.hidden) return; ctx.resume().catch(() => {}); if (ambWant) setTimeout(startAmb, 60); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopAmb(); iosTag(false); ctx?.suspend?.().catch(() => {}); } else wake(); });
  addEventListener('pagehide', () => { stopAmb(); iosTag(false); ctx?.suspend?.().catch(() => {}); });
  addEventListener('pageshow', wake);
  addEventListener('focus', wake);

  function set(v) {
    on = !!v; try { box()?.setItem('vp-sound', on ? '1' : '0'); } catch {}
    if (on) { unlock(); play('tick'); if (ambWant) startAmb(); } else { stopAmb(); iosTag(false); }
    listeners.forEach((f) => f(on));
  }
  return { get on() { return on; }, get supported() { return !!AC; }, touch: TOUCH, toggle: () => set(!on), set, play, ambience, onChange: (f) => listeners.add(f) };
})();
