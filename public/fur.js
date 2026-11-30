/* Vizyon Pelle — kürk canvas modelleri. Her şey tel tel çizilen tüylerden oluşur.
   1) introWrite: girişte bir tilki kuyruğu ekranı soldan sağa süpürür; geçtiği yere tüyler konar ve
      "VİZYON PELLE" yazısı kürkten yazılır. İmleç yazının üzerinde gezince tüyler okşanır gibi yatar.
   2) swatch: ana sayfada imleçle/parmakla okşanabilen kürk dokusu (kızıl tilki, gümüş tilki, vizon, samur).
   Hız kuralları: döngü yalnızca görünürken ve hareket varken çalışır, durunca biter; tüyler renk kovalarına
   gruplanıp topluca çizilir (binlerce tüy ≈ 10 çizim çağrısı); okşamada yalnızca değişen bölge yeniden çizilir. */
window.VPFur = (() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lerp = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  const shade = (c, f) => (f <= 1 ? c.map((v) => Math.round(v * f)) : lerp(c, [255, 249, 238], Math.min(1, f - 1)));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  const easeIO = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);

  /* ---------------- 1) Giriş: tilki kuyruğu yazıyı kürkten yazar ---------------- */
  function introWrite(el, opts = {}) {
    const lw = el.querySelector('.intro-logo .lw');
    const cv = document.createElement('canvas'); cv.className = 'ifx'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv);
    const g = cv.getContext('2d');
    el.classList.add('fx');
    let W = 0, H = 0, dpr = 1, fs = 100, step = 3, box = null, raf = 0, t0 = 0, leftAt = 0, built = false;
    let H_ = []; // tüyler
    let morphAt = 0, MT = null, onRel = null, onDone = null, released = false, faded = false;
    let px = -1e4, py = -1e4, pvx = 0, lastMove = 0;
    const DUR = 1.15, LAND = 0.4;
    // yükleme kipi (giriş ekranı): kuyruğun yazıyı yazışı gerçek yükleme ilerlemesine bağlıdır; yükleme bitmeden yazı tamamlanmaz
    const loading = !!opts.loading; let tv = 0, lastF = 0, tgt = 0, shp = 0, ready = false;
    const dark = () => document.documentElement.dataset.mode === 'dark';
    const PAL = () => (dark() ? ['#8d6c4c', '#b8936a', '#d9c3a0', '#f1e6d4', '#fffaf0'] : ['#24170f', '#3d2819', '#5c3d27', '#82593a', '#b7864f']).map(hex);
    // tilki kuyruğu renkleri: beyaz uç, kızıl gövde, koyu kök
    const TAIL = { tip: '#f6f1ea', a: '#c8692a', b: '#a9521f', c: '#dd8f4e', base: '#5a2c14', guard: '#2a160c' };
    const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    fit();

    // kuyruğun ucunun yolu: yazının üzerinden dalgalanarak geçer
    const head = (tau) => {
      const p = easeIO(clamp(tau / DUR, 0, 1.25));
      const x0 = box.x0 - W * 0.18, x1 = box.x1 + W * 0.28;
      return [x0 + (x1 - x0) * p, box.my + Math.sin(tau * 4.4) * fs * 0.3 - fs * 0.05];
    };
    const tHit = (x) => ((x - (box.x0 - W * 0.18)) / (box.x1 - box.x0 + W * 0.46)); // yaklaşık geçiş zamanı (0..1)

    // kuyruğun sabit tüy dizilimi (her karede aynı, titremesin)
    const SP = 26, tailHairs = [];
    for (let i = 0; i < SP; i++) for (let k = 0; k < 26; k++) tailHairs.push({ i, side: k % 2 ? 1 : -1, spread: Math.random(), along: Math.random(), off: (Math.random() - 0.5) * 0.5, len: 0.45 + Math.random() * 0.65, ph: Math.random() * 6.3, guard: Math.random() < 0.07 });

    function build(instant) {
      const cs = getComputedStyle(lw);
      fs = parseFloat(cs.fontSize) || 100; step = Math.max(2, Math.round(fs / 30));
      const oc = document.createElement('canvas'); oc.width = W; oc.height = H;
      const o = oc.getContext('2d'); o.fillStyle = '#000'; o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const asc = o.measureText('VİZYON').fontBoundingBoxAscent || fs * 0.9;
      const node = [...lw.childNodes].find((n) => n.nodeType === 3);
      if (!node) return false;
      const rg = document.createRange(), er = el.getBoundingClientRect(), txt = node.nodeValue;
      for (let i = 0; i < txt.length; i++) { if (txt[i] === ' ') continue; rg.setStart(node, i); rg.setEnd(node, i + 1); const r = rg.getBoundingClientRect(); o.fillText(txt[i], r.left - er.left, r.top - er.top + asc); }
      const d = o.getImageData(0, 0, W, H).data, pts = [];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 120) { pts.push([x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (!pts.length) return false;
      const max = W < 700 ? 1600 : 3000; while (pts.length > max) pts.splice((Math.random() * pts.length) | 0, 1);
      box = { x0, x1, y0, y1, my: (y0 + y1) / 2 };
      H_ = pts.map(([x, y]) => {
        const st = clamp(tHit(x), 0, 1) * DUR * 0.92 + Math.random() * 0.12;
        return { tx: x, ty: y, a: 1.15 + (Math.random() - 0.5) * 0.55, len: step * (1.7 + Math.random() * 1.3), curl: (Math.random() - 0.5) * 0.7, c: (Math.random() * 4) | 0, st, sx: 0, sy: 0, bend: 0, tb: 0, vx: 0, vy: 0, spin: 0 };
      });
      if (instant) H_.forEach((h) => (h.st = -9));
      built = true;
      return true;
    }

    function drawTail(tau, alpha) {
      const pts = []; for (let i = 0; i < SP; i++) pts.push(head(tau - i * 0.03));
      const R = fs * 0.6, paths = {};
      // gövde hacmi: omurga boyunca yumuşak kızıl hale (kuyruğun dolgunluğu)
      g.globalAlpha = alpha;
      for (let i = SP - 1; i >= 0; i -= 2) {
        const u = i / (SP - 1), prof = u < 0.14 ? 0.5 + u * 3.5 : u < 0.62 ? 1 : 1 - ((u - 0.62) / 0.38) * 0.78, r = R * prof * 0.62, p = pts[i];
        const rg = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
        const c = u < 0.13 ? '246,241,234' : u > 0.86 ? '90,44,20' : '196,100,40';
        rg.addColorStop(0, `rgba(${c},.55)`); rg.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = rg; g.beginPath(); g.arc(p[0], p[1], r, 0, 6.3); g.fill();
      }
      const add = (col, x1, y1, x2, y2, cx, cy) => { (paths[col] ||= new Path2D()).moveTo(x1, y1); paths[col].quadraticCurveTo(cx, cy, x2, y2); };
      for (const h of tailHairs) {
        const i = h.i, a0 = pts[i], q = pts[Math.min(SP - 1, i + 1)], u = (i + h.along) / (SP - 1);
        // kök, omurga boyunca iki nokta arasına dağılır (düzenli yelpaze görüntüsünü kırar)
        const p = [a0[0] + (q[0] - a0[0]) * h.along, a0[1] + (q[1] - a0[1]) * h.along];
        const dir = Math.atan2(p[1] - q[1], p[0] - q[0]) || 0; // hareket yönü
        const prof = u < 0.14 ? 0.5 + u * 3.5 : u < 0.62 ? 1 : 1 - ((u - 0.62) / 0.38) * 0.78;
        const ang = dir + Math.PI + h.side * (0.2 + h.spread * 1.75) + Math.sin(tau * 6 + h.ph) * 0.14;
        const L = R * prof * h.len;
        const ox = p[0] + Math.cos(ang) * L * h.off * 0.4, oy = p[1] + Math.sin(ang) * L * h.off * 0.4;
        const ex = p[0] + Math.cos(ang) * L, ey = p[1] + Math.sin(ang) * L;
        const cx = p[0] + Math.cos(ang + h.side * 0.25) * L * 0.5, cy = p[1] + Math.sin(ang + h.side * 0.25) * L * 0.5;
        const col = h.guard ? TAIL.guard : u < 0.13 ? TAIL.tip : u > 0.86 ? TAIL.base : [TAIL.a, TAIL.b, TAIL.c][(h.ph * 10 | 0) % 3];
        add(col, ox, oy, ex, ey, cx, cy);
      }
      g.globalAlpha = alpha; g.lineCap = 'round'; g.lineWidth = Math.max(1, fs / 60);
      for (const col in paths) { g.strokeStyle = col; g.stroke(paths[col]); }
      g.globalAlpha = 1;
    }

    // Yazıdan tilkiye: her tel kıvrımlı bir yolla tilkideki bir tüyün yerine uçar, rengini ve yönünü alır.
    function morphFrame(tm) {
      const m = (tm - morphAt) / 1000, pal = PAL();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const P = new Map(); let e2 = 0;
      for (const h of H_) {
        if (!h.T) continue;
        const T = h.T, k = clamp((m - h.md) / 1.15, 0, 1), e = easeIO(k); e2 += e;
        const u = 1 - e, x = u * u * h.tx + 2 * u * e * h.cx + e * e * T.x, y = u * u * h.ty + 2 * u * e * h.cy + e * e * T.y;
        const a = h.a + angDiff(T.a, h.a) * e + Math.sin(k * Math.PI) * h.curl * 2, L = h.len + (T.l - h.len) * e;
        const col = e < 0.55 ? css(pal[h.c]) : T.c;
        let p = P.get(col); if (!p) P.set(col, (p = new Path2D()));
        p.moveTo(x, y); p.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      }
      const avg = e2 / H_.length;
      g.lineCap = 'round'; g.lineWidth = Math.max(0.9, step * 0.42) + ((MT.w || 1.4) - Math.max(0.9, step * 0.42)) * avg;
      for (const [col, p] of P) { g.strokeStyle = col; g.stroke(p); }
      if (!released && m > 0.9) { released = true; onRel?.(); }
      if (!faded && m > 1.45) { faded = true; cv.classList.add('out'); }
      if (m > 2.1) { raf = 0; onDone?.(); return; }
      raf = requestAnimationFrame(morphFrame);
    }
    function frame(tm) {
      if (morphAt) return morphFrame(tm);
      if (!t0) t0 = tm;
      let t = (tm - t0) / 1000; const pal = PAL();
      if (loading) {
        const dt = lastF ? Math.min(0.05, (tm - lastF) / 1000) : 0; lastF = tm;
        shp += (tgt - shp) * Math.min(1, dt * 4); if (tgt >= 1 && shp > 0.995) shp = 1;
        tv = Math.min(tv + dt, shp >= 1 ? 1e9 : shp * DUR * 1.05); t = RM ? t : tv;
        if (!ready && shp >= 1 && t > DUR * 0.95) { ready = true; opts.onReady?.(); }
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (!built) { raf = requestAnimationFrame(frame); return; }
      const out = leftAt ? (tm - leftAt) / 1000 : 0;
      const sweep = t > DUR + 0.35 ? (t - DUR - 0.35) / 0.9 : -1; // yazı bitince üstünden geçen ışık
      const sx = box.x0 - 150 + (box.x1 - box.x0 + 300) * sweep;
      const buckets = pal.map(() => new Path2D()); let busy = false;
      const near = Date.now() - lastMove < 1200;
      for (const h of H_) {
        let k = (t - h.st) / LAND; if (k <= 0) { busy = true; continue; }
        if (k < 1) busy = true;
        if (k > 1) k = 1;
        if (!h.sx && !h.sy) { const hp = head(h.st); h.sx = hp[0] + (Math.random() - 0.5) * fs * 0.5; h.sy = hp[1] + (Math.random() - 0.5) * fs * 0.4; }
        const e = easeOut(k);
        let x = h.sx + (h.tx - h.sx) * e, y = h.sy + (h.ty - h.sy) * e, a = h.a + (1 - e) * 2.2 * (h.curl > 0 ? 1 : -1);
        // okşama: imlecin yakınındaki tüyler imlecin gidiş yönüne yatar, sonra yavaşça geri döner
        if (near && !out) { const dx = h.tx - px, dy = h.ty - py, d2 = dx * dx + dy * dy, R = fs * 0.55; if (d2 < R * R) { const inf = 1 - Math.sqrt(d2) / R; h.tb = clamp(h.tb + pvx * 0.02 * inf, -1.4, 1.4); } }
        h.bend += (h.tb - h.bend) * 0.18; h.tb *= 0.94;
        if (Math.abs(h.bend) > 0.003) busy = true;
        a += h.bend;
        if (out) { h.vy -= 0.06; x = h.tx + h.vx * out * 60 + Math.sin(out * 4 + h.curl * 9) * 6; y = h.ty + h.vy * out * 60 * 0.5 + h.vy * out * out * 30; a += h.spin * out * 4; }
        let c = h.c;
        if (sweep >= 0 && sweep <= 1) { const b = Math.exp(-(((h.tx - sx) / 70) ** 2)); c = Math.min(4, c + Math.round(b * 2.4)); busy = true; }
        const L = h.len * (1 - Math.min(0.5, Math.abs(h.bend) * 0.25));
        const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
        const p = buckets[c]; p.moveTo(x, y); p.quadraticCurveTo(x + Math.cos(a + h.curl) * L * 0.55, y + Math.sin(a + h.curl) * L * 0.55, ex, ey);
      }
      const fade = out ? Math.max(0, 1 - out * 0.9) : 1;
      g.lineCap = 'round'; g.lineWidth = Math.max(0.9, step * 0.42); g.globalAlpha = fade;
      buckets.forEach((p, i) => { g.strokeStyle = css(pal[i]); g.stroke(p); });
      g.globalAlpha = 1;
      if (!out && t < DUR * 1.25 + 0.4) { drawTail(t, Math.min(1, t * 3) * clamp((DUR * 1.25 + 0.4 - t) / 0.4, 0, 1)); busy = true; }
      if (out) busy = out < 1.2;
      // iş bitince döngü durur; imleç hareket edince yeniden başlar
      if (busy || sweep < 1.05 || (loading && !ready)) raf = requestAnimationFrame(frame); else raf = 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const onMove = (e) => {
      const r = el.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top;
      if (px > -1e3) pvx = clamp(nx - px, -40, 40); px = nx; py = ny; lastMove = Date.now();
      el.style.setProperty('--x', `${(nx / W) * 100}%`); el.style.setProperty('--y', `${(ny / H) * 100}%`);
      if (box && ny > box.y0 - fs && ny < box.y1 + fs) kick();
    };
    const onRs = () => { if (morphAt) return; fit(); if (built && !leftAt) { build(true); kick(); } }; // dönüşüm sırasında yeniden kurma (teller hedefini kaybeder)
    el.addEventListener('pointermove', onMove);
    addEventListener('resize', onRs);
    Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 900))]).then(() => {
      if (!build(RM)) { el.classList.remove('fx'); return; }
      if (RM) { t0 = performance.now() - (DUR + 5) * 1000; if (loading) { ready = true; opts.onReady?.(); } }
      kick();
    });
    return {
      progress(p) { tgt = Math.max(tgt, Math.min(1, p)); kick(); },
      shown: () => shp,
      canMorph: () => built && !RM && H_.length > 0,
      count: () => H_.length,
      morph(targets, release, done) {
        MT = targets; onRel = release; onDone = done;
        const er = el.getBoundingClientRect(); // hedefler ekran koordinatında; tuval el'in köşesinden başlar
        H_.forEach((h, i) => {
          const T0 = targets.list[i % targets.list.length], T = { ...T0, x: T0.x - er.left, y: T0.y - er.top };
          h.T = T; h.md = Math.random() * 0.35 + clamp(h.tx / W, 0, 1) * 0.15;
          // kıvrımlı yol: iki nokta arasında rastgele yana savrulan kontrol noktası (girdap hissi)
          const mx = (h.tx + T.x) / 2, my = (h.ty + T.y) / 2, dx = T.x - h.tx, dy = T.y - h.ty, d = Math.hypot(dx, dy) || 1, sw = (Math.random() - 0.5) * d * 0.9;
          h.cx = mx - (dy / d) * sw; h.cy = my + (dx / d) * sw - d * 0.15;
        });
        cancelAnimationFrame(raf); raf = 0; morphAt = performance.now(); raf = requestAnimationFrame(morphFrame);
      },
      leave() {
        if (leftAt || RM) return;
        leftAt = performance.now();
        H_.forEach((h) => { h.vx = 1.5 + Math.random() * 5; h.vy = -0.4 - Math.random() * 1.6; h.spin = (Math.random() - 0.5) * 2; h.st = -9; });
        kick();
      },
      stop() { cancelAnimationFrame(raf); raf = 0; removeEventListener('resize', onRs); el.removeEventListener('pointermove', onMove); cv.remove(); el.classList.remove('fx'); },
    };
  }

  /* ---------------- 2) Okşanabilir kürk dokusu ---------------- */
  // len: tüy boyu (px), gap: kök aralığı, under: alt tüy (kökler aralanınca görünen renk), mid: tüy gövdesi, tip: uç rengi, tipK: rengin uca döndüğü oran
  const FURS = {
    redfox: { len: [20, 31], gap: 6.6, w: 2.3, under: '#7a3c18', mid: '#c96a2a', tip: '#2e170b', tipK: 0.86, sheen: 0.5, jit: 0.3 },
    silverfox: { len: [22, 33], gap: 6.6, w: 2.1, under: '#2f2b28', mid: '#d6d1ca', tip: '#151312', tipK: 0.7, sheen: 0.45, jit: 0.3 },
    mink: { len: [7, 10.5], gap: 5.4, w: 1.5, under: '#2f1e14', mid: '#5b3a27', tip: '#20140d', tipK: 0.82, sheen: 0.95, jit: 0.16 },
    sable: { len: [12, 17], gap: 5.6, w: 1.9, under: '#6e4a2d', mid: '#a9794c', tip: '#3a2416', tipK: 0.78, sheen: 0.7, jit: 0.22 },
  };
  const GRAIN = Math.PI / 2 - 0.38; // tüyler aşağı-sağa yatar
  const LIGHT = GRAIN - 0.95;
  const LV = 5; // parlaklık kademeleri

  function swatch(cv, type = 'redfox') {
    const g = cv.getContext('2d');
    const bg = document.createElement('canvas'), bgx = bg.getContext('2d');
    let W = 0, H = 0, dpr = 1, F = null, N = 0, cols = 0, rows = 0, CS = 48, M = 32;
    let rx, ry, len, jit, curl, lv, bend, tb, hc, cellStart, cellCnt;
    let seg1 = [], seg2 = [], active = new Set(), raf = 0, visible = false, prevDirty = new Set(), ready = false;
    let px = -1e4, py = -1e4, lx = 0, ly = 0, glow = 0;

    function fit() {
      dpr = Math.min(devicePixelRatio || 1, 1.25);
      const r = cv.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height);
      if (!W || !H) return false;
      cv.width = bg.width = Math.round(W * dpr); cv.height = bg.height = Math.round(H * dpr);
      return true;
    }
    function setup(t) {
      F = FURS[t] || FURS.redfox; M = F.len[1] + 4;
      const und = hex(F.under), mid = hex(F.mid), tip = hex(F.tip);
      seg1 = []; seg2 = [];
      for (let i = 0; i < LV; i++) { const f = 0.5 + (i / (LV - 1)) * (0.62 + F.sheen * 0.45); seg1.push(css(shade(mid, f))); seg2.push(css(shade(tip, 0.75 + (f - 0.5) * 0.6))); }
      // alt tüy zemini: renk + ince doku + derinlik gölgesi (bir kez çizilir)
      bgx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgx.fillStyle = css(und); bgx.fillRect(0, 0, W, H);
      for (let i = 0, n = (W * H) / 9; i < n; i++) { bgx.fillStyle = css(shade(und, 0.7 + Math.random() * 0.55)); bgx.fillRect(Math.random() * W, Math.random() * H, 1, 1.6); }
      const vg = bgx.createRadialGradient(W * 0.3, H * 0.2, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); bgx.fillStyle = vg; bgx.fillRect(0, 0, W, H);
      // tüy kökleri: titreşimli ızgara, hücrelere göre sıralı (bölgesel yeniden çizim için)
      const list = [], gp = F.gap;
      for (let y = -M; y < H + 2; y += gp) for (let x = -M; x < W + M; x += gp) list.push([x + (Math.random() - 0.5) * gp * 1.1, y + (Math.random() - 0.5) * gp]);
      CS = 48; cols = Math.ceil((W + 2 * M) / CS) + 1; rows = Math.ceil((H + 2 * M) / CS) + 1;
      const cellOf = (x, y) => clamp(Math.floor((y + M) / CS), 0, rows - 1) * cols + clamp(Math.floor((x + M) / CS), 0, cols - 1);
      cellCnt = new Uint32Array(cols * rows); list.forEach(([x, y]) => cellCnt[cellOf(x, y)]++);
      cellStart = new Uint32Array(cols * rows); for (let i = 1; i < cellCnt.length; i++) cellStart[i] = cellStart[i - 1] + cellCnt[i - 1];
      N = list.length; rx = new Float32Array(N); ry = new Float32Array(N); len = new Float32Array(N); jit = new Float32Array(N); curl = new Float32Array(N); lv = new Float32Array(N); bend = new Float32Array(N); tb = new Float32Array(N); hc = new Uint32Array(N);
      const fill = new Uint32Array(cols * rows);
      for (const [x, y] of list) {
        const c = cellOf(x, y), i = cellStart[c] + fill[c]++;
        hc[i] = c; rx[i] = x; ry[i] = y; len[i] = F.len[0] + Math.random() * (F.len[1] - F.len[0]); jit[i] = (Math.random() - 0.5) * 2 * F.jit; curl[i] = (Math.random() - 0.5) * 0.5;
        const dx = x / W - 0.3, dy = y / H - 0.25; lv[i] = 0.22 - Math.sqrt(dx * dx + dy * dy) * 0.42 + (Math.random() - 0.5) * 0.18; // sol üstten gelen ışık
      }
      active.clear();
    }

    function draw(x0, y0, x1, y1) {
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
      if (x1 <= x0 || y1 <= y0) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
      g.drawImage(bg, x0 * dpr, y0 * dpr, (x1 - x0) * dpr, (y1 - y0) * dpr, x0, y0, x1 - x0, y1 - y0);
      const P1 = seg1.map(() => new Path2D()), P2 = seg2.map(() => new Path2D());
      const c0 = clamp(Math.floor((x0 - M + M) / CS), 0, cols - 1), c1 = clamp(Math.floor((x1 + M + M) / CS), 0, cols - 1);
      const r0 = clamp(Math.floor((y0 - M + M) / CS), 0, rows - 1), r1 = clamp(Math.floor((y1 + M + M) / CS), 0, rows - 1);
      const pg = glow > 0.01, gR = 90;
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const cell = r * cols + c, s = cellStart[cell], e = s + cellCnt[cell];
        for (let i = s; i < e; i++) {
          const a = GRAIN + jit[i] + bend[i], L = len[i] * (1 - Math.min(0.45, Math.abs(bend[i]) * 0.18));
          let sh = 0.5 + F.sheen * 0.5 * Math.cos(a - LIGHT) + lv[i];
          if (pg) { const dx = rx[i] - px, dy = ry[i] - py, d2 = dx * dx + dy * dy; if (d2 < gR * gR) sh += glow * 0.22 * (1 - Math.sqrt(d2) / gR); }
          const k = clamp(Math.round(sh * (LV - 1)), 0, LV - 1);
          const ca = Math.cos(a), sa = Math.sin(a), mx = rx[i] + ca * L * F.tipK + Math.cos(a + curl[i]) * L * 0.04, my = ry[i] + sa * L * F.tipK + Math.sin(a + curl[i]) * L * 0.04;
          P1[k].moveTo(rx[i], ry[i]); P1[k].lineTo(mx, my);
          P2[k].moveTo(mx, my); P2[k].lineTo(rx[i] + Math.cos(a + curl[i] * 0.6) * L, ry[i] + Math.sin(a + curl[i] * 0.6) * L);
        }
      }
      g.lineCap = 'butt'; g.lineWidth = F.w;
      P1.forEach((p, i) => { g.strokeStyle = seg1[i]; g.stroke(p); });
      g.lineWidth = F.w * 0.7;
      P2.forEach((p, i) => { g.strokeStyle = seg2[i]; g.stroke(p); });
      g.restore();
    }
    const full = () => draw(0, 0, W, H);

    // imlecin çevresindeki tüyleri gidiş yönüne yatır
    function brush(x, y, vx, vy) {
      const sp = Math.hypot(vx, vy); if (sp < 0.5) return;
      const phi = Math.atan2(vy, vx), R = 46, k = Math.min(1, sp / 22);
      const c0 = clamp(Math.floor((x - R + M) / CS), 0, cols - 1), c1 = clamp(Math.floor((x + R + M) / CS), 0, cols - 1);
      const r0 = clamp(Math.floor((y - R + M) / CS), 0, rows - 1), r1 = clamp(Math.floor((y + R + M) / CS), 0, rows - 1);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const cell = r * cols + c, s = cellStart[cell], e = s + cellCnt[cell];
        for (let i = s; i < e; i++) {
          const dx = rx[i] - x, dy = ry[i] - y, d = Math.hypot(dx, dy); if (d > R) continue;
          const inf = (1 - d / R) * k, want = angDiff(phi, GRAIN + jit[i]);
          tb[i] += (want - tb[i]) * inf * 0.6; active.add(i);
        }
      }
    }

    // Yalnızca hareket eden tüylerin hücreleri (ve komşuları) yeniden çizilir; satır satır birleşik şeritler halinde.
    function frame() {
      raf = 0; if (!visible || !ready) return;
      const dirty = new Set();
      for (const i of active) {
        bend[i] += (tb[i] - bend[i]) * 0.3; tb[i] *= 0.88;
        if (Math.abs(bend[i]) < 0.006 && Math.abs(tb[i]) < 0.006) { bend[i] = tb[i] = 0; active.delete(i); }
        dirty.add(hc[i]);
      }
      if (glow > 0.01) {
        glow *= 0.92;
        const c0 = clamp(Math.floor((px - 90 + M) / CS), 0, cols - 1), c1 = clamp(Math.floor((px + 90 + M) / CS), 0, cols - 1), r0 = clamp(Math.floor((py - 90 + M) / CS), 0, rows - 1), r1 = clamp(Math.floor((py + 90 + M) / CS), 0, rows - 1);
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) dirty.add(r * cols + c);
      }
      const paint = new Set();
      for (const set of [dirty, prevDirty]) for (const cell of set) { const r = (cell / cols) | 0, c = cell % cols; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) paint.add(rr * cols + cc); } }
      const byRow = new Map(); for (const cell of paint) { const r = (cell / cols) | 0; (byRow.get(r) || byRow.set(r, []).get(r)).push(cell % cols); }
      for (const [r, cs] of byRow) {
        cs.sort((a, b) => a - b);
        let a = cs[0], b = a;
        const flush = () => draw(a * CS - M, r * CS - M, (b + 1) * CS - M, (r + 1) * CS - M);
        for (let k = 1; k < cs.length; k++) { if (cs[k] === b + 1) b = cs[k]; else { flush(); a = b = cs[k]; } }
        flush();
      }
      prevDirty = dirty;
      if (active.size || glow > 0.01 || dirty.size) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

    const onMove = (e) => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (px > -1e3 && !RM) brush(x, y, x - lx, y - ly);
      lx = x; ly = y; px = x; py = y; kick();
    };
    const onLeave = () => { px = py = -1e4; };
    // dokunmatik: parmak değdiği yerden okşamaya başlar (sayfa kaymaz: CSS touch-action:none), kalkınca bırakır
    const onDown = (e) => { const r = cv.getBoundingClientRect(); lx = px = e.clientX - r.left; ly = py = e.clientY - r.top; kick(); };
    const onUp = (e) => { if (e.pointerType !== 'mouse') onLeave(); };
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerleave', onLeave); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onLeave);

    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 30));
    // ilk çizim tarayıcı boştayken yapılır; tuval yumuşakça belirir
    const start = () => { if (!fit()) return; setup(type); idle(() => { full(); ready = true; cv.classList.add('on'); kick(); }, { timeout: 600 }); };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !N) start(); else if (visible) kick();
    }, { rootMargin: '300px 0px' });
    io.observe(cv);
    let rsT = 0;
    const onRs = () => { clearTimeout(rsT); rsT = setTimeout(() => { if (N && fit()) { setup(type); full(); } }, 150); };
    addEventListener('resize', onRs);

    return {
      set(t) { type = t; if (!N) return; setup(t); full(); prevDirty = new Set(); },
      stop() { io.disconnect(); cancelAnimationFrame(raf); raf = 0; removeEventListener('resize', onRs); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave); },
    };
  }


  /* ---------------- 3) Hero: tüylerden tilki portresi ----------------
     Tilki başı bölgelere ayrılmış vektör çizimden üretilir (turuncu kürk, beyaz yanak ve çene, koyu kulak uçları).
     Her tüy bölgesinin rengini ve akış yönünü alır; açılışta burundan dışa doğru "uzar". İmleç yaklaşınca tüyler
     itilir ve yaylanarak geri döner. Gözler, burun ve bıyıklar ayrı SVG katmanında: göz kırpma ve ziyaretçiyi izleme
     CSS ile yapılır, canvas'a yük bindirmez. Hareket yokken hiç çizim yapılmaz. Koordinatlar: -20..420 (440 birim). */
  const FOX = {
    head: 'M120 112C150 98 250 98 280 112C318 128 342 168 352 214L384 230L350 244L368 266L326 270C304 302 252 342 200 374C148 342 96 302 74 270L32 266L50 244L16 230L48 214C58 168 82 128 120 112Z',
    earL: 'M112 150L88 24L184 106Z', earR: 'M288 150L312 24L216 106Z',
    inL: 'M120 132L102 60L162 110Z', inR: 'M280 132L298 60L238 110Z',
    tipL: 'M88 24L98 70L122 56Z', tipR: 'M312 24L302 70L278 56Z',
    white: 'M48 214L16 230L50 244L32 266L74 270C96 302 148 342 200 374C252 342 304 302 326 270L368 266L350 244L384 230L352 214C326 230 292 238 262 240C240 242 226 256 216 270L200 280L184 270C174 256 160 242 138 240C108 238 74 230 48 214Z',
    bridge: 'M178 196C182 236 188 276 193 300L207 300C212 276 218 236 222 196Z',
    browL: 'M132 186C142 176 162 176 170 186C160 190 142 192 132 186Z', browR: 'M268 186C258 176 238 176 230 186C240 190 258 192 268 186Z',
  };
  const FOXPAL = {
    o: ['#8f3e13', '#b3521c', '#c96a2b', '#dc8541', '#eba463'], w: ['#bfb3a3', '#d9cfc1', '#ebe3d8', '#f6f1ea', '#fffdf8'],
    k: ['#120c09', '#1d130e', '#2a1b13', '#3a2619', '#4a3122'], c: ['#9c7d5e', '#bc9b78', '#d8bc98', '#ead4b6', '#f6e6cf'],
  };
  const FOX_SVG = `<svg viewBox="-20 -20 440 440" class="foxface"><defs><radialGradient id="fxIris" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#f6c45a"/><stop offset=".6" stop-color="#d98a1e"/><stop offset="1" stop-color="#7a3d0a"/></radialGradient></defs>
    <g stroke="rgba(246,241,234,.38)" stroke-width="1" stroke-linecap="round" fill="none"><path d="M178 312Q120 300 70 306"/><path d="M178 318Q124 318 78 330"/><path d="M180 324Q132 336 92 356"/><path d="M222 312Q280 300 330 306"/><path d="M222 318Q276 318 322 330"/><path d="M220 324Q268 336 308 356"/></g>
    <g class="eye eyeL"><path d="M122 214Q146 192 174 208Q150 230 122 214Z" fill="url(#fxIris)" stroke="#120c09" stroke-width="3.2" stroke-linejoin="round"/><g class="pupil"><ellipse cx="149" cy="211" rx="3.4" ry="9" fill="#0b0705"/><circle cx="153" cy="205" r="2.1" fill="#fff" opacity=".9"/></g></g>
    <g class="eye eyeR"><path d="M278 214Q254 192 226 208Q250 230 278 214Z" fill="url(#fxIris)" stroke="#120c09" stroke-width="3.2" stroke-linejoin="round"/><g class="pupil"><ellipse cx="251" cy="211" rx="3.4" ry="9" fill="#0b0705"/><circle cx="255" cy="205" r="2.1" fill="#fff" opacity=".9"/></g></g>
    <path d="M174 210Q182 238 189 262M226 210Q218 238 211 262" stroke="#120c09" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
    <path d="M184 300Q200 290 216 300Q214 314 200 316Q186 314 184 300Z" fill="#0d0907"/><ellipse cx="195" cy="298" rx="4" ry="2" fill="#fff" opacity=".35"/>
    <path class="mouth" d="M200 316V328M186 334Q200 342 214 334" stroke="#0d0907" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <g class="smile"><path d="M200 316V326" stroke="#0d0907" stroke-width="2.4" stroke-linecap="round"/><path d="M178 328Q200 356 222 328Q200 340 178 328Z" fill="#2a0f0a" stroke="#0d0907" stroke-width="2.2" stroke-linejoin="round"/><path d="M191 340Q200 349 209 340Q200 343 191 340Z" fill="#c9545a"/></g></svg>`;

  function foxPortrait(box, opts = {}) {
    box.insertAdjacentHTML('beforeend', `<canvas aria-hidden="true"></canvas>${FOX_SVG}`);
    const cv = box.querySelector('canvas'), g = cv.getContext('2d'), face = box.querySelector('.foxface');
    let S = 0, dpr = 1, N = 0, raf = 0, visible = false, t0 = 0, grown = false, active = new Set(), lastWind = 0, hold = false, gs = 1;
    let rx, ry, ang, len, reg, br, ox, oy, vx, vy, dist;
    let px = -1e4, py = -1e4, pvx = 0, pvy = 0;
    const SPACE = 440, OFF = 20;
    const P = Object.fromEntries(Object.entries(FOXPAL).map(([k, v]) => [k, v]));

    function build() {
      // bölge haritası: her bölge farklı renk koduyla çizilir, tüy kökleri bu haritadan örneklenir
      const R = 220, sc = R / SPACE, oc = document.createElement('canvas'); oc.width = oc.height = R;
      const o = oc.getContext('2d', { willReadFrequently: true }); o.setTransform(sc, 0, 0, sc, OFF * sc, OFF * sc);
      const fill = (d, c) => { o.fillStyle = c; o.fill(new Path2D(d)); };
      fill(FOX.earL, '#010000'); fill(FOX.earR, '#010000'); fill(FOX.head, '#010000');
      fill(FOX.inL, '#000300'); fill(FOX.inR, '#000300'); fill(FOX.tipL, '#000002'); fill(FOX.tipR, '#000002');
      fill(FOX.white, '#000100'); fill(FOX.bridge, '#010000'); fill(FOX.browL, '#000100'); fill(FOX.browR, '#000100');
      const d = o.getImageData(0, 0, R, R).data, pts = [];
      const step = innerWidth < 700 ? 2.6 : 1.9; // örnek aralığı (harita pikseli)
      for (let y = 0; y < R; y += step) for (let x = 0; x < R; x += step) {
        const jx = x + (Math.random() - 0.5) * step, jy = y + (Math.random() - 0.5) * step, i = ((jy | 0) * R + (jx | 0)) * 4;
        if (d[i + 3] < 200) continue;
        const code = d[i] ? 'o' : d[i + 1] === 3 ? 'c' : d[i + 2] ? 'k' : d[i + 1] ? 'w' : null;
        if (code) pts.push([jx / sc - OFF, jy / sc - OFF, code]);
      }
      N = pts.length;
      rx = new Float32Array(N); ry = new Float32Array(N); ang = new Float32Array(N); len = new Float32Array(N); reg = []; br = new Uint8Array(N);
      ox = new Float32Array(N); oy = new Float32Array(N); vx = new Float32Array(N); vy = new Float32Array(N); dist = new Float32Array(N);
      pts.forEach(([x, y, c], i) => {
        rx[i] = x; ry[i] = y; reg[i] = c;
        // akış yönü: kulaklarda uca doğru, yüzde merkezden dışa ve hafif aşağı, burun köprüsünde aşağı
        let a;
        const ear = y < 140 && (x < 185 || x > 215) && (c === 'k' || c === 'c' || (c === 'o' && y < 118));
        if (ear) { const tx = x < 200 ? 90 : 310; a = Math.atan2(24 - y, tx - x); }
        else if (Math.abs(x - 200) < 24 && y > 150 && y < 300) a = Math.PI / 2 + (x - 200) * 0.01;
        else { const dx = x - 200, dy = y - 235; a = Math.atan2(dy + 70, dx); }
        ang[i] = a + (Math.random() - 0.5) * 0.45;
        const r = Math.hypot(x - 200, y - 240);
        len[i] = (c === 'k' ? 6 : c === 'c' ? 7 : 6 + Math.min(1, r / 160) * 10) * (0.75 + Math.random() * 0.5);
        // ışık sol üstten: sola-yukarı bakan kısımlar parlak
        const lit = 0.55 - (x - 120) / 900 - (y - 120) / 1100 + (Math.random() - 0.5) * 0.35;
        br[i] = Math.max(0, Math.min(4, Math.round(lit * 4 + 1)));
        dist[i] = Math.hypot(x - 200, y - 290) / 260; // büyüme sırası: burundan dışa
      });
    }
    function fit() { dpr = Math.min(devicePixelRatio || 1, 1.5); S = box.clientWidth; cv.width = cv.height = Math.round(S * dpr); }

    function draw(tm) {
      const sc = (S / SPACE) * dpr;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(sc, 0, 0, sc, OFF * sc, OFF * sc);
      const t = (tm - t0) / 1000, paths = {};
      let growing = false;
      const wind = tm - lastWind < 1600 ? (tm - lastWind) / 1600 : -1;
      for (let i = 0; i < N; i++) {
        let k = grown ? 1 : Math.min(1, Math.max(0, (t - dist[i] * 1.1 * gs) / (0.45 * gs)));
        if (k < 1) growing = true;
        if (k <= 0) continue;
        let a = ang[i];
        if (wind >= 0) { const wx = -40 + wind * 520, b = Math.exp(-(((rx[i] - wx) / 60) ** 2)); a += b * 0.35; }
        const L = len[i] * (k < 1 ? 1 - Math.pow(1 - k, 3) : 1);
        const x = rx[i] + ox[i], y = ry[i] + oy[i];
        const key = reg[i] + br[i];
        (paths[key] ||= new Path2D()).moveTo(x, y);
        paths[key].lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      }
      g.lineCap = 'round'; g.lineWidth = 2.1;
      // koyu bölgeler önce, açık olanlar üste
      for (const key of Object.keys(paths).sort()) { g.strokeStyle = P[key[0]][+key[1]]; g.stroke(paths[key]); }
      if (!face.classList.contains('on') && t > 0.42 * gs) face.classList.add('on'); // gözler tüylerle birlikte açılır
      if (!growing && !grown) { grown = true; face.classList.add('on'); }
      return growing || wind >= 0;
    }

    // imleç tüyleri iter; yay gibi geri dönerler. Yalnızca etkilenen tüyler güncellenir.
    function physics() {
      let moving = false;
      if (px > -1e3) {
        const R = 46;
        for (let i = 0; i < N; i++) {
          const dx = rx[i] - px, dy = ry[i] - py, d2 = dx * dx + dy * dy;
          if (d2 > R * R) continue;
          const d = Math.sqrt(d2) || 1, f = (1 - d / R) ** 2;
          vx[i] += (dx / d) * f * 2.4 + pvx * f * 0.08; vy[i] += (dy / d) * f * 2.4 + pvy * f * 0.08; active.add(i);
        }
      }
      for (const i of active) {
        vx[i] = (vx[i] - ox[i] * 0.12) * 0.8; vy[i] = (vy[i] - oy[i] * 0.12) * 0.8;
        ox[i] += vx[i]; oy[i] += vy[i];
        if (Math.abs(ox[i]) + Math.abs(oy[i]) + Math.abs(vx[i]) + Math.abs(vy[i]) < 0.05) { ox[i] = oy[i] = vx[i] = vy[i] = 0; active.delete(i); } else moving = true;
      }
      pvx *= 0.6; pvy *= 0.6;
      return moving;
    }
    function frame(tm) {
      raf = 0; if (!visible || hold) return;
      if (!t0) t0 = tm;
      if (!lastWind && grown) lastWind = tm + 2500; // ilk esinti, ardından aralıklarla
      if (grown && tm - lastWind > 7000) lastWind = tm;
      const m = physics(), busy = draw(tm);
      if (m || busy || px > -1e3) raf = requestAnimationFrame(frame);
      else setTimeout(kick, Math.max(200, lastWind + 7000 - tm)); // bir sonraki esintiye kadar uyur
    }
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    const onMove = (e) => {
      const r = box.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * SPACE - OFF, y = ((e.clientY - r.top) / r.height) * SPACE - OFF;
      if (px > -1e3) { pvx = x - px; pvy = y - py; }
      px = x; py = y;
      if (!RM) kick();
    };
    const onLeave = () => { px = py = -1e4; face.style.setProperty('--gx', 0); face.style.setProperty('--gy', 0); };
    const host = box.closest('section') || box;
    host.addEventListener('pointermove', onMove); host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') onLeave(); }); host.addEventListener('pointercancel', onLeave);
    // gözler imleci sayfanın her yerinde izler (yalnızca tilki görünürken; karede en fazla bir kez)
    let gz = 0, gxv = 0, gyv = 0;
    const onGaze = (e) => {
      if (!visible) return;
      const r = box.getBoundingClientRect(), k = r.width / SPACE, ex = r.left + (200 + OFF) * k, ey = r.top + (211 + OFF) * k;
      const dx = e.clientX - ex, dy = e.clientY - ey, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / (r.width * 0.45));
      gxv = (dx / d) * f; gyv = (dy / d) * f;
      if (!gz) gz = requestAnimationFrame(() => { gz = 0; face.style.setProperty('--gx', gxv.toFixed(2)); face.style.setProperty('--gy', gyv.toFixed(2)); });
    };
    addEventListener('pointermove', onGaze, { passive: true });
    if (RM) grown = true;
    // kurulum ilk çizimden sonraya ertelenir: başlık ve menü beklemeden görünür
    let io = null, dead = false;
    const start = () => requestAnimationFrame(() => setTimeout(() => {
      if (dead) return;
      fit(); build();
      io = new IntersectionObserver(([en]) => { visible = en.isIntersecting && en.intersectionRatio > 0; box.classList.toggle('vis', visible); if (visible) kick(); }, { threshold: [0, 0.01] }); // kenara değmek görünür sayılmaz (yan yana hero'lar)
      io.observe(box);
      api.ready = true; VPFur._fox = api; dispatchEvent(new Event('vp-fox-ready'));
    }, 0));
    // giriş ekranı açıksa tilki arkada boşuna büyümesin: "Butiğe girin"e basılınca başlar
    const ie = document.getElementById('intro');
    if (opts.hold || ie?.dataset.morph === '1') { hold = true; start(); } // "VİZYON PELLE" yazısı bu tilkiye dönüşecek: teller gelene kadar bekle
    else if (ie && !ie.dataset.done && (!ie.hidden || document.documentElement.classList.contains('vp-intro-on') || !sessionStorage.getItem('vp-intro'))) addEventListener('vp-intro-done', start, { once: true }); else start();
    const ro = new ResizeObserver(() => { const w = box.clientWidth; if (N && Math.abs(w - S) > 2) { fit(); if (visible) { cancelAnimationFrame(raf); raf = 0; draw(performance.now()); kick(); } } });
    ro.observe(box);
    const api = {
      ready: false,
      // giriş yazısının uçacağı hedefler: ekran koordinatında rastgele n tüy (konum, yön, boy, renk)
      targets(n) {
        const r = box.getBoundingClientRect(), k = r.width / SPACE, list = [];
        for (let j = 0; j < n; j++) { const i = (Math.random() * N) | 0; list.push({ x: r.left + (rx[i] + OFF) * k, y: r.top + (ry[i] + OFF) * k, a: ang[i], l: len[i] * k, c: P[reg[i]][br[i]] }); }
        return { list, w: 2.1 * k };
      },
      release() { hold = false; gs = 0.45; t0 = 0; kick(); },
      happy(on) { face.classList.toggle('happy', !!on); }, // düğmelerin üzerine gelince gülümser
      stop() { dead = true; removeEventListener('pointermove', onGaze); if (VPFur._fox === api) VPFur._fox = null; io?.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); raf = 0; visible = false; host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); },
    };
    return api;
  }

  /* ---------------- 4) Kaydırmalı hikâye: postan mantoya ----------------
     Tamamen kaydırmaya bağlı (zaman yok): kaydırma durunca çizim de durur.
     1) Post tüyleri uzar  2) Altın kesim çizgileri iner, şeritler ayrılır  3) Şeritler manto panellerine dizilir,
     kollar gelir, dikiş noktaları ilerler  4) Yaka çıkar, üstünden ışık geçer. Mantıksal alan 600x700. */
  function story(section, onStep) {
    const cv = section.querySelector('canvas'), g = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, lastP = -1, visible = false, step = -1;
    const STR = 8; // gövde şeridi
    const hairs = [];
    const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
    const PAL = ['#2b1a11', '#45291a', '#5e3b26', '#7a5034', '#9a6a45', '#c39368'];
    function build() {
      const dense = innerWidth < 700 ? 0.6 : 1;
      // gövde şeritleri (u,v yerel koordinat), kollar (k=8,9), yaka (k=10)
      const add = (k, n) => { for (let i = 0; i < n; i++) hairs.push({ k, u: Math.random(), v: Math.random(), l: 8 + Math.random() * 6, j: (Math.random() - 0.5) * 0.45, b: Math.random() }); };
      for (let k = 0; k < STR; k++) add(k, Math.round(330 * dense));
      add(8, Math.round(290 * dense)); add(9, Math.round(290 * dense)); add(10, Math.round(340 * dense));
      N = hairs.length;
    }
    const lerp = (a, b, k) => a + (b - a) * k;
    // gövde paneli k için (u,v) → post üzerinde / manto üzerinde konum
    const peltPos = (k, u, v, gap) => { const prof = 0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, v * 1.1)); return [300 + ((k + u) / STR - 0.5) * 230 * prof + (k - 3.5) * gap, 90 + v * 500]; };
    // manto gövdesi: omuz, hafif bel, genişleyen etek; önde V yaka açıklığı
    const halfW = (v) => (v < 0.06 ? lerp(70, 112, v / 0.06) : v < 0.45 ? lerp(112, 104, (v - 0.06) / 0.39) : lerp(104, 186, Math.pow((v - 0.45) / 0.55, 1.3)));
    const coatPos = (k, u, v) => {
      const y = lerp(182, 662, v); let x = ((k + u) / STR - 0.5) * 2 * halfW(v);
      const vv = (y - 182) / (392 - 182); if (vv < 1) { const vh = 44 * (1 - vv); if (Math.abs(x) < vh) x = Math.sign(x || 1) * (vh + Math.abs(x) * 0.15); }
      return [300 + x, y];
    };
    // kollar: yanda küçük postlardan gelir, omuzdan manşete eğik dörtgene oturur
    const sleevePelt = (side, u, v) => [300 + side * (210 + (u - 0.5) * 70 * (0.75 + 0.25 * Math.sin(Math.PI * v))), 200 + v * 300];
    const sleeveCoat = (side, u, v) => { const sx = 300 + side * lerp(106, 150, u), sy = lerp(192, 204, u); const cx = 300 + side * lerp(130, 184, u), cy = lerp(536, 524, u); return [lerp(sx, cx, v), lerp(sy, cy, v)]; };
    // yaka: boyundan göğse inen şal yaka (iki yanda)
    // şal yaka: boyundan V'nin ucuna inen iki geniş klapa
    const collarPos = (u, v) => { const side = u < 0.5 ? -1 : 1, uu = side < 0 ? u * 2 : (u - 0.5) * 2; const inner = lerp(16, 4, v), outer = lerp(78, 30, v); return [300 + side * lerp(inner, outer, uu), lerp(176, 396, v) - uu * 10 * (1 - v)]; };

    function draw(p) {
      const sc = Math.min(W / 600, H / 700) * dpr, offx = (W * dpr - 600 * sc) / 2, offy = (H * dpr - 700 * sc) / 2;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(sc, 0, 0, sc, offx, offy);
      const grow = ease(seg(p, 0.0, 0.18)), cut = seg(p, 0.2, 0.34), split = ease(seg(p, 0.32, 0.44)), move = ease(seg(p, 0.46, 0.7)), stitch = seg(p, 0.6, 0.78), collar = ease(seg(p, 0.76, 0.9)), shine = seg(p, 0.88, 1);
      const paths = PAL.map(() => new Path2D());
      for (const h of hairs) {
        let x, y, L = h.l, a = Math.PI / 2 + h.j + 0.18;
        if (h.k < STR) {
          const [px0, py0] = peltPos(h.k, h.u, h.v, split * 12), [cx0, cy0] = coatPos(h.k, h.u, h.v);
          x = lerp(px0, cx0, move); y = lerp(py0, cy0, move); L *= grow;
        } else if (h.k < 10) {
          const side = h.k === 8 ? -1 : 1, [px0, py0] = sleevePelt(side, h.u, h.v), [cx0, cy0] = sleeveCoat(side, h.u, h.v);
          const app = seg(p, 0.3, 0.42); if (app <= 0) continue;
          x = lerp(px0, cx0, move); y = lerp(py0, cy0, move); L *= ease(app); a += side * 0.25 * move;
        } else {
          if (collar <= 0) continue;
          [x, y] = collarPos(h.u, h.v); L *= collar * 1.15; a = Math.PI / 2 + (h.u < 0.5 ? 0.55 : -0.55) + h.j;
        }
        if (L < 0.5) continue;
        let br = Math.round(h.b * 3 + (1 - y / 700) * 1.6) + (h.k === 10 ? 1 : 0);
        if (shine > 0) { const sx = lerp(80, 560, shine), d = Math.abs(x - sx + (y - 380) * 0.35); if (d < 70) br += Math.round((1 - d / 70) * 2.5); }
        const pth = paths[clamp(br, 0, PAL.length - 1)];
        pth.moveTo(x, y); pth.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      }
      g.lineCap = 'butt'; g.lineWidth = 3;
      paths.forEach((pth, i) => { g.strokeStyle = PAL[i]; g.stroke(pth); });
      // altın askı: manto tamamlanınca belirir
      const hang = seg(p, 0.62, 0.8);
      if (hang > 0) {
        g.save(); g.globalAlpha = hang; g.strokeStyle = '#d9bb8c'; g.lineWidth = 2.2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(300, 182); g.lineTo(300, 160); g.quadraticCurveTo(300, 138, 316, 140); g.quadraticCurveTo(330, 144, 324, 156); g.stroke();
        g.beginPath(); g.moveTo(206, 200); g.lineTo(300, 172); g.lineTo(394, 200); g.stroke(); g.restore();
      }
      // kesim çizgileri (altın, yukarıdan aşağı iner)
      if (cut > 0 && move < 1) {
        g.save(); g.globalAlpha = 1 - move; g.strokeStyle = '#d9bb8c'; g.lineWidth = 1.3; g.setLineDash([7, 6]);
        for (let k = 1; k < STR; k++) { g.beginPath(); const steps = 24; for (let i = 0; i <= steps * cut; i++) { const v = i / steps, [x, y] = peltPos(k, 0, v, split * 12); i ? g.lineTo(x - split * 6, y) : g.moveTo(x - split * 6, y); } g.stroke(); }
        g.restore();
      }
      // dikiş noktaları: manto panellerinin birleşim yerlerinde sırayla belirir
      if (stitch > 0) {
        g.fillStyle = 'rgba(232,206,160,.85)';
        for (let k = 1; k < STR; k++) for (let i = 0; i < 40; i++) { const v = i / 40; if (v > stitch) break; const [x, y] = coatPos(k, 0, v); g.beginPath(); g.arc(x, y, 1.15, 0, 6.3); g.fill(); }
      }
      const ns = p < 0.19 ? 0 : p < 0.45 ? 1 : p < 0.76 ? 2 : 3;
      if (ns !== step) { step = ns; onStep?.(ns); }
    }
    const progress = () => { const r = section.getBoundingClientRect(), total = r.height - innerHeight; return clamp(-r.top / Math.max(1, total), 0, 1); };
    // kaydırmada en fazla ~30 kare/sn çizilir; ilerleme değişmediyse hiç çizilmez
    let lastT = 0, pend = 0;
    const tick = (tm) => { raf = 0; if (tm - lastT < 30) { raf = requestAnimationFrame(tick); return; } lastT = tm; const p = progress(); if (Math.abs(p - lastP) > 0.0015) { lastP = p; draw(p); } };
    const onScroll = () => { if (!raf && visible) raf = requestAnimationFrame(tick); clearTimeout(pend); pend = setTimeout(() => { lastT = 0; onScroll(); }, 120); };
    function fit() { dpr = 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); lastP = -1; onScroll(); }
    build();
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { addEventListener('scroll', onScroll, { passive: true }); fit(); } else removeEventListener('scroll', onScroll); });
    io.observe(section);
    const ro = new ResizeObserver(() => visible && fit()); ro.observe(cv);
    return { stop() { io.disconnect(); ro.disconnect(); removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); } };
  }


  /* ---------------- 5) Hero sahnesi: gece ormanı + havada süzülen tüyler ----------------
     Orman (uzak dağlar, karlı çam katmanları, kar zemini) boyut değişince bir kez çizilir; fareyle derinlik kayması
     CSS translate ile (ekran kartında). Süzülen kürk tutamları ve kar ayrı bir tuvalde, görünürken ~30 kare/sn.
     Tutamlar imleçten kaçar, yavaşça döner; uzaktakiler küçük ve soluk, yakındakiler iri ve flu. */
  function heroScene(hero, opts = {}) {
    const forest = opts.forest !== false; // false: yalnızca süzülen tüyler (vitrin hero'su)
    const wrap = document.createElement('div'); wrap.className = forest ? 'forest' : 'forest aironly'; wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = forest ? '<span class="moon"></span><canvas class="fl1"></canvas><canvas class="fl2"></canvas><canvas class="fl3"></canvas><canvas class="air"></canvas>' : '<canvas class="fl1" hidden></canvas><canvas class="fl2" hidden></canvas><canvas class="fl3" hidden></canvas><canvas class="air"></canvas>';
    hero.prepend(wrap);
    const [c1, c2, c3, air] = wrap.querySelectorAll('canvas'), ag = air.getContext('2d');
    let W = 0, H = 0, raf = 0, visible = false, last = 0, px = -1e4, py = -1e4, pvx = 0, pvy = 0;
    let sd = 41; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

    function pine(g, x, base, h, w, col, snow) {
      const tiers = Math.min(9, 4 + Math.round(h / 45)), th = (h * 0.92) / tiers;
      g.fillStyle = col; g.beginPath(); g.rect(x - w * 0.035, base - h * 0.1, w * 0.07, h * 0.1);
      const sp = new Path2D();
      for (let i = 0; i < tiers; i++) {
        const k = i / tiers, y = base - h * 0.08 - k * h * 0.86, tw = (w * (1 - k * 0.82)) / 2, top = y - th * 1.7;
        g.moveTo(x - tw, y); g.quadraticCurveTo(x - tw * 0.35, y - th * 0.55, x, top); g.quadraticCurveTo(x + tw * 0.35, y - th * 0.55, x + tw, y);
        g.lineTo(x + tw * 0.55, y - th * 0.18); g.lineTo(x + tw * 0.25, y + th * 0.05); g.lineTo(x, y - th * 0.12); g.lineTo(x - tw * 0.3, y + th * 0.04); g.lineTo(x - tw * 0.6, y - th * 0.2); g.closePath();
        sp.moveTo(x - tw * 0.8, y - th * 0.12); sp.quadraticCurveTo(x - tw * 0.35, y - th * 0.6, x - tw * 0.05, top + th * 0.25);
      }
      g.fill();
      if (snow) { g.strokeStyle = snow; g.lineWidth = Math.max(1, w / 60); g.stroke(sp); }
    }
    // iki palet: gece ormanı (koyu) ve karlı sabah (açık)
    const FP = {
      dark: { m0: '#1b2631', m1: '#121920', far: '#141d26', mid: '#0c1218', midSnow: 'rgba(205,220,232,.11)', g0: '#1a2026', g1: '#14181c', g2: '#0d0f11', warm: 'rgba(201,106,43,.13)', near: '#06080a', nearSnow: 'rgba(205,220,232,.07)', halo: 'rgba(201,106,43,.10)', snow: 'rgba(226,234,240,.55)', farSnow: null },
      light: { m0: '#dfe3ea', m1: '#c9d2dc', far: '#b3c0cc', mid: '#7d8e9d', midSnow: 'rgba(255,255,255,.85)', g0: '#f7f4f0', g1: '#eef0f2', g2: '#e2e6ea', warm: 'rgba(255,196,150,.30)', near: '#4b5965', nearSnow: 'rgba(255,255,255,.75)', halo: 'rgba(70,90,110,.16)', snow: 'rgba(120,140,160,.55)', farSnow: 'rgba(255,255,255,.7)' },
    };
    const mode = () => (document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light');
    function drawForest() {
      if (!forest) return;
      const dpr = Math.min(devicePixelRatio || 1, 1.25), F = FP[mode()];
      for (const c of [c1, c2, c3]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
      sd = 41;
      const mob = W < 860, g1 = c1.getContext('2d'), g2 = c2.getContext('2d'), g3 = c3.getContext('2d'), gy = H * (mob ? 0.8 : 0.86);
      // uzak dağlar (ay ışığında mavi-gri)
      for (const c of [g1, g2, g3]) c.clearRect(0, 0, W, H);
      let grd = g1.createLinearGradient(0, H * 0.4, 0, gy); grd.addColorStop(0, F.m0); grd.addColorStop(1, F.m1);
      g1.fillStyle = grd; g1.beginPath(); g1.moveTo(0, gy);
      for (let x = 0; x <= W + 20; x += 20) { const y = H * 0.5 - Math.sin(x / 210) * H * 0.05 - Math.sin(x / 83 + 1) * H * 0.025 - Math.sin(x / 520 + 2) * H * 0.07; g1.lineTo(x, y); }
      g1.lineTo(W, gy); g1.closePath(); g1.fill();
      if (F.farSnow) { // sabah: dağ sırtlarında kar
        g1.strokeStyle = F.farSnow; g1.lineWidth = 3; g1.beginPath();
        for (let x = 0; x <= W + 20; x += 20) { const y = H * 0.5 - Math.sin(x / 210) * H * 0.05 - Math.sin(x / 83 + 1) * H * 0.025 - Math.sin(x / 520 + 2) * H * 0.07; x ? g1.lineTo(x, y + 2) : g1.moveTo(x, y + 2); }
        g1.stroke();
      }
      for (let x = -10; x < W + 10; x += 9 + r() * 10) pine(g1, x, gy - H * 0.06 + r() * H * 0.03, H * (0.06 + r() * 0.05), H * 0.04, F.far, F.farSnow);
      // orta orman
      for (let x = -20; x < W + 20; x += (mob ? 26 : 34) + r() * 30) pine(g2, x, gy + r() * H * 0.02, H * (0.16 + r() * 0.16), H * (0.07 + r() * 0.04), F.mid, F.midSnow);
      // yakın: kenarlarda iri çamlar + karlı zemin (tilkinin altında sıcak ışık)
      grd = g3.createLinearGradient(0, gy - 6, 0, H); grd.addColorStop(0, F.g0); grd.addColorStop(0.4, F.g1); grd.addColorStop(1, F.g2);
      g3.fillStyle = grd; g3.beginPath(); g3.moveTo(0, gy + 8); for (let x = 0; x <= W + 30; x += 30) g3.lineTo(x, gy + Math.sin(x / 140) * 5); g3.lineTo(W, H); g3.lineTo(0, H); g3.closePath(); g3.fill();
      const warm = g3.createRadialGradient(W * (mob ? 0.5 : 0.7), gy + 20, 0, W * (mob ? 0.5 : 0.7), gy + 20, W * 0.3);
      warm.addColorStop(0, F.warm); warm.addColorStop(1, 'rgba(201,106,43,0)'); g3.fillStyle = warm; g3.fillRect(0, gy - 40, W, H - gy + 40);
      const big = mob ? [[-0.04, 0.5], [1.04, 0.46]] : [[-0.02, 0.62], [0.035, 0.44], [0.985, 0.66], [1.03, 0.5]];
      for (const [fx, fh] of big) pine(g3, W * fx, gy + H * 0.04, H * fh, H * fh * 0.42, F.near, F.nearSnow);
      // tilkinin arkasında yumuşak hale: beyaz yanaklar karlı zeminde kaybolmasın
      const fb = hero.querySelector('.foxbox');
      if (fb) { const hr = hero.getBoundingClientRect(), b = fb.getBoundingClientRect(), cx = b.left - hr.left + b.width / 2, cy = b.top - hr.top + b.height * 0.58, rr = b.width * 0.5;
        const hg = g2.createRadialGradient(cx, cy, rr * 0.2, cx, cy, rr); hg.addColorStop(0, F.halo); hg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = hg; g2.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    }

    // süzülen kürk tutamları ve kar
    const COLS = ['rgba(201,106,43,A)', 'rgba(222,140,70,A)', 'rgba(238,170,104,A)', 'rgba(246,238,226,A)', 'rgba(150,72,26,A)'];
    let tufts = [], snow = [];
    function seed() {
      const n = Math.round((W < 860 ? 26 : 52) * (opts.density || 1));
      tufts = Array.from({ length: n }, () => { const z = 0.35 + Math.random() * 1.3; return { x: Math.random() * W, y: Math.random() * H, z, vx: (Math.random() - 0.3) * 0.25, vy: (Math.random() - 0.5) * 0.15, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.01, n: 4 + ((Math.random() * 5) | 0), len: 7 + Math.random() * 9, sp: 0.6 + Math.random() * 0.9, c: (Math.random() * COLS.length) | 0, ph: Math.random() * 6.3 }; });
      snow = Array.from({ length: !forest ? 0 : W < 860 ? 40 : 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 0.6 + Math.random() * 1.6, v: 0.15 + Math.random() * 0.45, ph: Math.random() * 6.3 }));
    }
    const AS = 0.6; // süzülen tüy katmanı düşük çözünürlükte (zaten hafif flu olmalı; tarayıcıya yükleme maliyeti %64 azalır)
    function drawAir(tm) {
      ag.setTransform(AS, 0, 0, AS, 0, 0); ag.clearRect(0, 0, W, H);
      const t = tm / 1000;
      // kar: tek yol, tek dolgu
      ag.fillStyle = FP[mode()].snow; ag.beginPath();
      for (const f of snow) {
        f.y += f.v * 1.3; f.x += Math.sin(t * 0.6 + f.ph) * 0.3; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        ag.moveTo(f.x + f.s, f.y); ag.arc(f.x, f.y, f.s, 0, 6.3);
      }
      ag.fill();
      const paths = new Map();
      for (const p of tufts) {
        // imleç rüzgârı
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { const d = Math.sqrt(d2) || 1, f = (1 - d / 148) * 0.35; p.vx += (dx / d) * f + pvx * 0.01; p.vy += (dy / d) * f + pvy * 0.01; p.vr += (Math.random() - 0.5) * 0.02; }
        p.vx = p.vx * 0.985 + Math.sin(t * 0.3 + p.ph) * 0.004 + 0.002; p.vy = p.vy * 0.985 + Math.cos(t * 0.25 + p.ph) * 0.004; p.vr *= 0.99;
        p.x += p.vx * p.z * 1.3; p.y += p.vy * p.z * 1.3; p.rot += p.vr + Math.sin(t * 0.5 + p.ph) * 0.002;
        if (p.x > W + 40) p.x = -40; if (p.x < -40) p.x = W + 40; if (p.y > H + 40) p.y = -40; if (p.y < -40) p.y = H + 40;
        const a = p.z > 1.2 ? 0.28 : 0.25 + p.z * 0.5, key = `${p.c}|${p.z > 1.2 ? 'n' : 'f'}|${a.toFixed(1)}`;
        let path = paths.get(key); if (!path) paths.set(key, (path = new Path2D()));
        const L = p.len * p.z;
        for (let i = 0; i < p.n; i++) {
          const an = p.rot + (i / (p.n - 1 || 1) - 0.5) * p.sp, cv = Math.sin(t + p.ph + i) * 0.25;
          path.moveTo(p.x, p.y); path.quadraticCurveTo(p.x + Math.cos(an + cv) * L * 0.55, p.y + Math.sin(an + cv) * L * 0.55, p.x + Math.cos(an) * L, p.y + Math.sin(an) * L);
        }
      }
      ag.lineCap = 'round';
      for (const [key, path] of paths) { const [c, depth, a] = key.split('|'); ag.lineWidth = depth === 'n' ? 2.4 : 1.1; ag.strokeStyle = COLS[c].replace('A', a); ag.stroke(path); }
      pvx *= 0.8; pvy *= 0.8;
    }
    function frame(tm) { raf = 0; if (!visible || document.hidden) return; if (tm - last >= 41) { last = tm; drawAir(tm); } raf = requestAnimationFrame(frame); }
    const kick = () => { if (!raf && visible && !RM) raf = requestAnimationFrame(frame); };
    function fit() { W = hero.clientWidth; H = hero.clientHeight; air.width = Math.round(W * AS); air.height = Math.round(H * AS); drawForest(); seed(); drawAir(performance.now()); }
    // derinlik kayması: katmanlar farklı miktarda kayar (yalnızca CSS translate)
    let pr = 0, mxn = 0, myn = 0;
    const layers = [[wrap.querySelector('.moon'), 3], [c1, 6], [c2, 12], [c3, 22], [hero.querySelector('.foxbox'), -8]];
    const onMove = (e) => {
      const b = hero.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (px > -1e3) { pvx = x - px; pvy = y - py; } px = x; py = y; mxn = x / W - 0.5; myn = y / H - 0.5;
      if (!pr && !RM) pr = requestAnimationFrame(() => { pr = 0; for (const [el, k] of layers) if (el) el.style.translate = `${(-mxn * k).toFixed(1)}px ${(-myn * k * 0.4).toFixed(1)}px`; });
    };
    const onLeave = () => { px = py = -1e4; };
    hero.addEventListener('pointermove', onMove); hero.addEventListener('pointerleave', onLeave);
    hero.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') onLeave(); }); hero.addEventListener('pointercancel', onLeave);
    const onMode = () => { if (W) { drawForest(); drawAir(performance.now()); } }; addEventListener('vp-mode', onMode); // mod değişince orman anında yeniden çizilir (geçiş anımsamasına girer)
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting && en.intersectionRatio > 0; if (visible) kick(); }, { threshold: [0, 0.01] }); io.observe(hero);
    const onVis = () => kick(); document.addEventListener('visibilitychange', onVis);
    let rt = 0; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(hero.clientWidth - W) > 2 || Math.abs(hero.clientHeight - H) > 40) fit(); }, 120); }); ro.observe(hero);
    requestAnimationFrame(() => setTimeout(() => { fit(); wrap.classList.add('on'); kick(); }, 0));
    return { stop() { removeEventListener('vp-mode', onMode); io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); raf = 0; visible = false; document.removeEventListener('visibilitychange', onVis); hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave); } };
  }


  /* ---------------- 6) Footer: kürkten harfler ----------------
     Yazı footer genişliğine sığdırılır, harf maskesi iki katman tüyle (koyu alt tüy, krem uçlu örtü tüyü) doldurulur. Görününce soldan
     sağa uzar; imleç ya da parmak geçince tüyler hareket yönüne yatar, sonra yavaşça döner. Boşta çizim yok. */
  /* Footer logosu: parlak beyaz, elmas kesimli harfler (canvas).
     Harfler bir kez çizilir: gümüş-beyaz degrade + rastgele üçgen fasetler + ince parlak kenar (statik katman).
     Her karede yalnızca: statik katman, harflerin üzerinden süzülen çapraz ışık bandı ve harflerin içinde yanıp sönen
     dört köşeli yıldız ışıltıları. En fazla 30 fps, ışık bandı yokken ~10 fps; görünmezken / sekme gizliyken durur.
     İmleç (ya da parmak) harflerin üzerinden geçince yakındaki ışıltılar parlar. */
  function diamondLogo(wrap) {
    const lw = wrap?.querySelector('.lw'); if (!lw) return null;
    const cv = document.createElement('canvas'); cv.className = 'stitchfx gemfx'; cv.setAttribute('aria-hidden', 'true'); wrap.append(cv);
    const g = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, base = null, glints = [], box = null, raf = 0, visible = false, last = 0, t0 = performance.now(), px = -1e4, py = -1e4, pAt = 0;
    function fit() {
      const node = [...lw.childNodes].find((x) => x.nodeType === 3); if (!node) return;
      const cs = getComputedStyle(wrap), avail = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (avail < 50) return;
      lw.style.fontSize = '100px';
      const rg = document.createRange(); rg.selectNodeContents(node); const w = rg.getBoundingClientRect().width + 10;
      if (w > 0) lw.style.fontSize = `${Math.min(260, Math.max(28, (100 * avail * 0.99) / w)).toFixed(2)}px`;
    }
    function build() {
      fit();
      dpr = Math.min(devicePixelRatio || 1, 2); W = wrap.clientWidth; H = wrap.clientHeight; if (!W || !H) return false;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const cs = getComputedStyle(lw), wr = wrap.getBoundingClientRect(), node = [...lw.childNodes].find((x) => x.nodeType === 3); if (!node) return false;
      const fs = parseFloat(cs.fontSize);
      base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
      const b = base.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const asc = b.measureText('VİZYON').fontBoundingBoxAscent || fs * 0.9, rg = document.createRange(), txt = node.nodeValue, pos = [];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < txt.length; i++) { if (txt[i] === ' ') continue; rg.setStart(node, i); rg.setEnd(node, i + 1); const r = rg.getBoundingClientRect(); const x = r.left - wr.left, y = r.top - wr.top + asc; pos.push([txt[i], x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, r.right - wr.left); y0 = Math.min(y0, r.top - wr.top); y1 = Math.max(y1, r.bottom - wr.top); }
      if (!pos.length) return false;
      box = { x0, x1, y0, y1 };
      // 1) gümüş-beyaz gövde
      const gr = b.createLinearGradient(0, y0 + fs * 0.1, 0, y1 - fs * 0.1);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#dfe5ec'); gr.addColorStop(0.55, '#fbfdff'); gr.addColorStop(0.8, '#c3ccd7'); gr.addColorStop(1, '#eef2f6');
      b.fillStyle = gr; pos.forEach(([c, x, y]) => b.fillText(c, x, y));
      // 2) elmas fasetleri: titreşimli ızgaradan üçgenler, yalnız harflerin üzerine
      b.globalCompositeOperation = 'source-atop';
      const st = Math.max(10, fs / 5.5), cols = Math.ceil((x1 - x0) / st) + 2, rows = Math.ceil((y1 - y0) / st) + 2, P = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) P.push([x0 - st + c * st + (Math.random() - 0.5) * st * 0.8, y0 - st + r * st + (Math.random() - 0.5) * st * 0.8]);
      const tri = (a, b2, c2) => { const v = Math.random(); b.fillStyle = v < 0.5 ? `rgba(120,135,155,${0.08 + v * 0.3})` : `rgba(255,255,255,${(v - 0.5) * 0.7})`; b.beginPath(); b.moveTo(...a); b.lineTo(...b2); b.lineTo(...c2); b.closePath(); b.fill(); };
      for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) { const a = P[r * cols + c], bb = P[r * cols + c + 1], cc = P[(r + 1) * cols + c], dd = P[(r + 1) * cols + c + 1]; if ((r + c) % 2) { tri(a, bb, dd); tri(a, dd, cc); } else { tri(a, bb, cc); tri(bb, dd, cc); } }
      // 3) keskin parlak kenar
      b.globalCompositeOperation = 'source-over'; b.lineWidth = Math.max(0.6, fs / 160); b.strokeStyle = 'rgba(255,255,255,.75)'; pos.forEach(([c, x, y]) => b.strokeText(c, x, y));
      // ışıltı noktaları: harflerin içinden
      const d = b.getImageData(0, 0, base.width, base.height).data; glints = []; let tries = 0;
      while (glints.length < 46 && tries < 6000) { tries++; const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0), i = ((Math.round(y * dpr) * base.width) + Math.round(x * dpr)) * 4 + 3; if (d[i] > 200) glints.push({ x, y, ph: Math.random() * 6.3, sp: 0.6 + Math.random() * 1.2, s: fs * (0.05 + Math.random() * 0.07), boost: 0 }); }
      wrap.classList.add('gfx');
      return true;
    }
    const star = (x, y, r, a) => {
      g.globalAlpha = a;
      const gr = g.createRadialGradient(x, y, 0, x, y, r * 0.55); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(210,230,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 0.55, 0, 6.3); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = Math.max(0.8, r * 0.07); g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
      g.lineWidth *= 0.6; const q = r * 0.45; g.beginPath(); g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); g.stroke();
    };
    function frame(tm) {
      raf = 0; if (!visible || document.hidden || !base) return;
      const t = (tm - t0) / 1000, cyc = t % 7, sweep = cyc < 2.6 ? cyc / 2.6 : -1, live = tm - pAt < 1500;
      const fps = sweep >= 0 || live ? 30 : 10;
      if (tm - last < 1000 / fps - 2) { raf = requestAnimationFrame(frame); return; }
      last = tm;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // çapraz ışık bandı: yalnız harflerin üzerinde
      if (sweep >= 0) {
        const span = box.x1 - box.x0 + 600, x = box.x0 - 300 + span * (sweep * sweep * (3 - 2 * sweep));
        g.globalCompositeOperation = 'source-atop';
        const lg = g.createLinearGradient(x - 160, box.y0, x + 160, box.y1); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.45, 'rgba(255,255,255,.55)'); lg.addColorStop(0.5, 'rgba(230,242,255,.95)'); lg.addColorStop(0.55, 'rgba(255,255,255,.55)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = lg; g.fillRect(box.x0 - 20, box.y0 - 20, box.x1 - box.x0 + 40, box.y1 - box.y0 + 40);
      }
      // ışıltılar
      g.globalCompositeOperation = 'lighter';
      for (const s of glints) {
        if (live) { const d = Math.hypot(s.x - px, s.y - py); if (d < 90) s.boost = Math.max(s.boost, 1 - d / 90); }
        s.boost *= 0.92;
        let a = Math.max(0, Math.sin(t * s.sp + s.ph)) ** 8; // çoğu zaman sönük, kısa anlarda parlar
        if (sweep >= 0) { const sx = box.x0 - 300 + (box.x1 - box.x0 + 600) * (sweep * sweep * (3 - 2 * sweep)); a = Math.max(a, Math.exp(-(((s.x - sx) / 60) ** 2))); }
        a = Math.min(1, a + s.boost);
        if (a > 0.04) star(s.x, s.y, s.s * (0.6 + a * 0.9), a);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (!RM) raf = requestAnimationFrame(frame); // hareketi azalt: tek, sabit kare
    }
    const kick = () => { if (!raf && visible && base) raf = requestAnimationFrame(frame); };
    wrap.addEventListener('pointermove', (e) => { const r = wrap.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; pAt = performance.now(); kick(); }, { passive: true });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { if (!base) build(); kick(); } }); io.observe(wrap);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    let rt = 0; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(wrap.clientWidth - W) > 2) { if (base) { build(); kick(); } else { fit(); W = wrap.clientWidth; } } }, 150); }); ro.observe(wrap);
    fit(); document.fonts?.ready.then(() => { if (base) { build(); kick(); } else fit(); });
    return { rebuild() { if (base) { build(); kick(); } }, stop() { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); raf = 0; visible = false; } };
  }

  /* Arama paneli arka planı: ışık huzmesinde süzülen altın toz. Yazdıkça imlecin olduğu yerden halka dalgası yayılır ve
     tanecikler savrulur; sonuç sayısı ışığı ayarlar (sonuç yoksa loşlaşır, bulunca parlar). Fare/parmakla ışık hafifçe kayar.
     Panel kapanınca ya da sekme gizlenince durur. Hareketi azalt açıksa tek kare çizilir. */
  function searchDust(cv, opts = {}) {
    const cx = cv.getContext('2d'), dark = () => document.documentElement.dataset.mode === 'dark';
    let W = 0, H = 0, dpr = 1, raf = 0, P = [], rings = [], glow = 0.5, glowT = 0.5, fx = 0.5, fy = 0.2, tx = 0.5, ty = 0.2, alive = true, last = performance.now();
    const fit = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(150, Math.round((W * H) / (W < 700 ? 11000 : 8000)));
      P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.12, vy: -0.03 - Math.random() * 0.1, r: 0.5 + Math.random() * 1.5, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.4 }));
    };
    function frame(now) {
      const dt = Math.min(48, now - last) / 16.7; last = now;
      fx += (tx - fx) * 0.04 * dt; fy += (ty - fy) * 0.04 * dt; glow += (glowT - glow) * 0.06 * dt;
      const D = dark(), gold = D ? '233,201,140' : '150,108,52', lx = fx * W, ly = fy * H;
      cx.clearRect(0, 0, W, H);
      // ışık huzmesi: yukarıdan inen yumuşak koni + odakta sıcak hale
      const beam = cx.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.75);
      beam.addColorStop(0, `rgba(${gold},${(D ? 0.16 : 0.12) * glow})`); beam.addColorStop(0.35, `rgba(${gold},${(D ? 0.06 : 0.045) * glow})`); beam.addColorStop(1, `rgba(${gold},0)`);
      cx.fillStyle = beam; cx.fillRect(0, 0, W, H);
      for (const q of P) {
        q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.985; q.vy = q.vy * 0.985 + (-0.05 - q.r * 0.02) * 0.015 * dt;
        q.vx += Math.sin(now / 2400 + q.ph) * 0.004 * dt;
        if (q.y < -6) { q.y = H + 6; q.x = Math.random() * W; } if (q.x < -6) q.x = W + 6; if (q.x > W + 6) q.x = -6; if (q.y > H + 8) q.y = -4;
        const d = Math.hypot(q.x - lx, q.y - ly), lit = Math.max(0.12, 1 - d / (Math.max(W, H) * 0.6)) * glow;
        const tw = 0.55 + 0.45 * Math.sin(now / (600 / q.sp) + q.ph);
        cx.globalAlpha = Math.min(1, lit * tw * (D ? 1 : 0.85)); cx.fillStyle = `rgb(${gold})`;
        cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 6.283); cx.fill();
      }
      cx.globalAlpha = 1;
      rings = rings.filter((g) => { g.k += 0.022 * dt; if (g.k >= 1) return false; const e = 1 - (1 - g.k) ** 3; cx.strokeStyle = `rgba(${gold},${(1 - g.k) * 0.45 * g.a})`; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(g.x, g.y, 8 + e * g.R, 0, 6.283); cx.stroke(); return true; });
      if (alive && !document.hidden) raf = requestAnimationFrame(frame); else raf = 0;
    }
    const kick = () => { if (!raf && alive && !opts.reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const onMove = (e) => { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = Math.max(0.05, (e.clientY - r.top) / r.height); };
    const host = cv.parentElement; host.addEventListener('pointermove', onMove);
    const onVis = () => kick(); document.addEventListener('visibilitychange', onVis);
    const ro = new ResizeObserver(() => { fit(); if (opts.reduce) frame(performance.now()); }); ro.observe(cv);
    fit(); if (opts.reduce) { alive = false; frame(performance.now()); } else kick();
    return {
      type(inp, big) { // imlecin bulunduğu yerden halka + savrulma
        if (opts.reduce) return;
        const r = cv.getBoundingClientRect(), ir = inp.getBoundingClientRect(), cs = getComputedStyle(inp);
        cx.save(); cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const w = cx.measureText(inp.value.slice(0, inp.selectionStart ?? inp.value.length)).width; cx.restore();
        const x = Math.min(ir.right - 20, ir.left + parseFloat(cs.paddingLeft) + w) - r.left, y = ir.top + ir.height / 2 - r.top;
        rings.push({ x, y, k: 0, R: big ? 260 : 140, a: big ? 1 : 0.8 }); if (rings.length > 6) rings.shift();
        for (const q of P) { const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy) || 1; if (d < 220) { const f = (1 - d / 220) * (big ? 3.2 : 1.8); q.vx += (dx / d) * f; q.vy += (dy / d) * f; } }
        tx = x / r.width; ty = Math.max(0.05, y / r.height + 0.06); glow = Math.min(1.6, glow + 0.25); kick();
      },
      hits(n) { glowT = n < 0 ? 0.55 : n === 0 ? 0.22 : Math.min(1.25, 0.7 + n * 0.05); if (opts.reduce) frame(performance.now()); },
      stop() { alive = false; cancelAnimationFrame(raf); raf = 0; ro.disconnect(); host.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); },
    };
  }

  /* Özel randevu: kadife karanlıkta tepeden inen spot ışığı, altın çerçeveli boy aynası (içinde manto), aynanın
     çevresinde saat kadranı gibi dakika çizgileri; bir "randevu dilimi" altın yay olarak kadranda yavaşça ilerler,
     aynanın camından ince bir ışık süzülür, spotta toz zerreleri uçuşur. Fare/parmak ışığı hafifçe kaydırır.
     Yalnızca görünürken ve sekme açıkken çizer (30 fps); hareketi azalt açıksa tek kare. */
  function apptScene(host, opts = {}) {
    const cv = document.createElement('canvas'); cv.className = 'apcv'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
    const cx = cv.getContext('2d'), RM = opts.reduce;
    let W = 0, H = 0, dpr = 1, raf = 0, vis = false, last = 0, t0 = performance.now(), lx = 0.5, tlx = 0.5, P = [];
    const fit = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.75); W = host.clientWidth; H = host.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      P = Array.from({ length: Math.round(Math.min(70, W * H / 7000)) }, () => ({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.2, s: 0.2 + Math.random() * 0.6, ph: Math.random() * 6.28 }));
      // aynanın ölçüsünü CSS'e bildir: içindeki manto çerçeveye otursun
      const m = geo(); host.style.setProperty('--mrx', `${m.rx}px`); host.style.setProperty('--mry', `${m.ry}px`); host.style.setProperty('--mcy', `${m.cy}px`);
      if (RM) draw(t0);
    };
    const geo = () => { const ry = Math.min(H * 0.38, W * 0.62); return { cx: W / 2, cy: H * 0.5, ry, rx: ry * 0.56 }; };
    function draw(now) {
      const t = (now - t0) / 1000, g = geo();
      lx += (tlx - lx) * 0.05;
      cx.clearRect(0, 0, W, H);
      // spot ışığı: tepeden aşağı genişleyen yumuşak koni
      const sx = W * (0.5 + (lx - 0.5) * 0.18), top = -H * 0.05;
      const cone = cx.createLinearGradient(0, 0, 0, H);
      cone.addColorStop(0, 'rgba(255,226,180,.20)'); cone.addColorStop(0.7, 'rgba(255,214,160,.06)'); cone.addColorStop(1, 'rgba(255,214,160,0)');
      cx.save(); cx.beginPath(); cx.moveTo(sx - W * 0.06, top); cx.lineTo(sx + W * 0.06, top); cx.lineTo(sx + g.rx * 2.1, H); cx.lineTo(sx - g.rx * 2.1, H); cx.closePath(); cx.fillStyle = cone; cx.filter = 'blur(18px)'; cx.fill(); cx.restore();
      // zemin halesi
      const fl = cx.createRadialGradient(g.cx, g.cy + g.ry + 8, 0, g.cx, g.cy + g.ry + 8, g.rx * 1.9);
      fl.addColorStop(0, 'rgba(255,214,160,.16)'); fl.addColorStop(1, 'rgba(255,214,160,0)'); cx.fillStyle = fl; cx.fillRect(0, 0, W, H);
      // kadran: 60 dakika çizgisi, her 5'te biri uzun
      cx.save(); cx.translate(g.cx, g.cy);
      const kx = g.rx + Math.max(18, g.rx * 0.16), ky = g.ry + Math.max(18, g.rx * 0.16);
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0, L = big ? 10 : 5;
        const c = Math.cos(a), sn = Math.sin(a);
        cx.strokeStyle = `rgba(217,183,122,${big ? 0.55 : 0.22})`; cx.lineWidth = big ? 1.2 : 0.8;
        cx.beginPath(); cx.moveTo(c * kx, sn * ky); cx.lineTo(c * (kx + L), sn * (ky + L * ky / kx)); cx.stroke();
      }
      // randevu dilimi: kadranda yavaşça ilerleyen altın yay (≈ bir saatlik dilim) ve ucunda parlayan nokta
      const st = (t * 0.06) % (Math.PI * 2) - Math.PI / 2, span = Math.PI / 6;
      const rr = (a) => [Math.cos(a) * (kx - 7), Math.sin(a) * (ky - 7)];
      cx.lineCap = 'round'; cx.lineWidth = 2; cx.strokeStyle = 'rgba(233,201,140,.9)'; cx.shadowColor = 'rgba(255,214,150,.8)'; cx.shadowBlur = 10;
      cx.beginPath(); for (let k = 0; k <= 24; k++) { const [x, y] = rr(st + (span * k) / 24); k ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke();
      const [hx, hy] = rr(st + span); cx.fillStyle = '#fff3d6'; cx.beginPath(); cx.arc(hx, hy, 2.6 + Math.sin(t * 3) * 0.6, 0, 6.283); cx.fill();
      cx.shadowBlur = 0;
      // ayna çerçevesi: iki ince altın çizgi + üst kısmında parıltı
      const frame = cx.createLinearGradient(-g.rx, -g.ry, g.rx, g.ry);
      frame.addColorStop(0, '#f3dca8'); frame.addColorStop(0.45, '#a67a3e'); frame.addColorStop(0.55, '#d8b06c'); frame.addColorStop(1, '#6e4c22');
      cx.strokeStyle = frame; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(0, 0, g.rx, g.ry, 0, 0, 6.283); cx.stroke();
      cx.lineWidth = 1; cx.globalAlpha = 0.6; cx.beginPath(); cx.ellipse(0, 0, g.rx + 7, g.ry + 7, 0, 0, 6.283); cx.stroke(); cx.globalAlpha = 1;
      // ayna camı: hafif soğuk ışık + çapraz süzülen parlama (her 6 sn'de bir)
      cx.save(); cx.beginPath(); cx.ellipse(0, 0, g.rx - 2, g.ry - 2, 0, 0, 6.283); cx.clip();
      const glass = cx.createRadialGradient(-g.rx * 0.3, -g.ry * 0.4, 0, 0, 0, g.ry * 1.1); glass.addColorStop(0, 'rgba(255,240,215,.10)'); glass.addColorStop(1, 'rgba(255,240,215,.015)'); cx.fillStyle = glass; cx.fillRect(-g.rx, -g.ry, g.rx * 2, g.ry * 2);
      const ph = (t % 6) / 6, gx = -g.rx * 2 + ph * g.rx * 4;
      const sh = cx.createLinearGradient(gx - 40, -g.ry, gx + 40, g.ry); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,248,230,.13)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = sh; cx.fillRect(-g.rx, -g.ry, g.rx * 2, g.ry * 2); cx.restore();
      // üstte küçük altın tepelik
      cx.fillStyle = '#d8b06c'; cx.beginPath(); cx.moveTo(-9, -g.ry - 4); cx.quadraticCurveTo(0, -g.ry - 20, 9, -g.ry - 4); cx.closePath(); cx.fill();
      cx.restore();
      // spotta uçuşan zerreler
      for (const q of P) {
        const y = ((q.y - t * q.s * 0.02) % 1 + 1) % 1, x = q.x + Math.sin(t * 0.4 + q.ph) * 0.01, px = x * W, py = y * H;
        const inCone = Math.max(0, 1 - Math.abs(px - sx) / (g.rx * 1.6 + (py / H) * g.rx));
        if (inCone <= 0) continue;
        cx.globalAlpha = inCone * (0.35 + 0.35 * Math.sin(t * 2 + q.ph)); cx.fillStyle = '#ffe9c4'; cx.beginPath(); cx.arc(px, py, q.r, 0, 6.283); cx.fill();
      }
      cx.globalAlpha = 1;
    }
    const loop = (now) => { raf = 0; if (!vis || document.hidden) return; if (now - last > 32) { last = now; draw(now); } raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && vis && !RM && !document.hidden) raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([en]) => { vis = en.isIntersecting; kick(); }, { rootMargin: '100px 0px' }); io.observe(host);
    const ro = new ResizeObserver(fit); ro.observe(host);
    const onMove = (e) => { const r = host.getBoundingClientRect(); tlx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
    host.addEventListener('pointermove', onMove); document.addEventListener('visibilitychange', kick);
    fit(); if (RM) draw(t0);
    return { stop() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); host.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', kick); cv.remove(); } };
  }

  return { introWrite, swatch, foxPortrait, story, heroScene, diamondLogo, searchDust, apptScene, FURS };
})();
