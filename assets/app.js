/* MARESAL · Himmel-Raster
   Normal: Papiermodus – schwarze Logo-Teile wachsen aus der Seite, ohne Kante.
   Öffnen (Maus / Tippen): die Wolke breitet sich über die ganze Seite aus, dann wird es Abend.
   Regeln (Leitfaden): Teil = schräges Logo-Teil, Abstand 1 Mikroeinheit (Spalte/7), Zeile 0,8,
   Größe = √Ton · Abstand · 0,95/199, Abschluss C (Unterlage 0,20 · Tinte 0,6 px · Korn 12). */
(function () {
  'use strict';
  var root = document.documentElement;
  var fmt = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' });
  function tick() { var t = fmt.format(new Date()); document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = 'Heilbronn ' + t; }); }
  tick(); setInterval(tick, 15000);

  var sky = document.getElementById('sky'), paper = document.getElementById('paper'), paper2 = document.getElementById('paper2'), band = document.querySelector('.band');
  if (!sky || !band) return;
  var K = '#0B0C09', P = '#ECEDE6', SIGN = [[58, 0], [199, 0], [141, 126], [0, 126]];
  var img = new Image(); img.decoding = 'async'; img.src = sky.getAttribute('data-src');

  function cover(W, H) { var s = Math.max(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s; return [(W - dw) / 2, (H - dh) / 2, dw, dh]; }
  function pieces(ctx, list, dpr) {          // list: [cx, cy, s]
    ctx.beginPath();
    for (var n = 0; n < list.length; n += 3) {
      var cx = list[n] * dpr, cy = list[n + 1] * dpr, s = list[n + 2] * dpr;
      ctx.moveTo(cx + (SIGN[0][0] - 99.5) * s, cy + (SIGN[0][1] - 63) * s);
      for (var k = 1; k < 4; k++) ctx.lineTo(cx + (SIGN[k][0] - 99.5) * s, cy + (SIGN[k][1] - 63) * s);
      ctx.closePath();
    }
    ctx.fill();
  }
  function grain(ctx, w, h, amt) {
    var id = ctx.getImageData(0, 0, w, h), d = id.data, seed = 7;
    function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var q = 0; q < d.length; q += 4) { var n = (r() + r() + r() - 1.5) * amt; d[q] += n; d[q + 1] += n; d[q + 2] += n; }
    ctx.putImageData(id, 0, 0);
  }
  // weiches Rauschen für eine unregelmäßige Kante (5×8 Werte, bikubisch über die Fläche gezogen)
  var NZ = []; (function () { var s = 9; for (var i = 0; i < 40; i++) { s = (s * 16807) % 2147483647; NZ.push(s / 2147483647 - .5); } })();
  function noise(u, v) {   // u,v 0..1
    var x = u * 7, y = v * 4, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    function g(i, j) { i = Math.max(0, Math.min(7, i)); j = Math.max(0, Math.min(4, j)); return NZ[j * 8 + i]; }
    var sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return (g(x0, y0) * (1 - sx) + g(x0 + 1, y0) * sx) * (1 - sy) + (g(x0, y0 + 1) * (1 - sx) + g(x0 + 1, y0 + 1) * sx) * sy;
  }

  function draw() {
    if (!img.complete || !img.naturalWidth) return;
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mobile = W < 700, cols = mobile ? 4 : 12, m = mobile ? 16 : 30;
    var c = (W - 2 * m) / (cols + (cols - 1) * 3 / 7), p = c / 7, ch = p * 0.8;
    var NC = Math.ceil(W / p), NR = Math.ceil(H / ch), cv = cover(W, H);
    // Ton je Zelle
    var tc = document.createElement('canvas'); tc.width = NC; tc.height = NR;
    var tx = tc.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.setTransform(1 / p, 0, 0, 1 / ch, 0, 0); tx.drawImage(img, cv[0], cv[1], cv[2], cv[3]);
    var td = tx.getImageData(0, 0, NC, NR).data;
    var top = document.querySelector('.page .top').getBoundingClientRect().bottom + (mobile ? 6 : 10);
    var slo = band.getBoundingClientRect(), cyC = (slo.top + slo.bottom) / 2;

    // ---- Papier: Zellen einmal vorbereiten, gezeichnet wird je nach Ausbreitung k (0 = normal, 1 = ganze Seite)
    paper.width = paper2.width = Math.round(W * dpr); paper.height = paper2.height = Math.round(H * dpr);
    var wmb = document.querySelector('.wm').getBoundingClientRect().bottom + 6;
    var rx = mobile ? .62 : .64, ry = .36, C = [];
    for (var j = 0; j < NR; j++) for (var i = 0; i < NC; i++) {
      var x = (i + .5) * p, y = (j + .5) * ch;
      var rr = Math.sqrt(Math.pow((x - W * .5) / (W * rx), 2) + Math.pow((y - cyC) / (H * ry), 2));
      C.push(x, y, .06 + .94 * (1 - td[(j * NC + i) * 4] / 255), rr, noise(x / W, y / H));
    }
    PAPER = { C: C, W: W, H: H, p: p, dpr: dpr, top: top, wmb: wmb };
    drawPaper(paper, 0); drawPaper(paper2, 1);
    // ---- dunkler Himmel (offen)
    sky.width = paper.width; sky.height = paper.height;
    var ctx = sky.getContext('2d');
    var under = function (c2) { c2.fillStyle = K; c2.fillRect(0, 0, sky.width, sky.height); c2.globalAlpha = .2; c2.drawImage(img, cv[0] * dpr, cv[1] * dpr, cv[2] * dpr, cv[3] * dpr); c2.globalAlpha = 1; };
    under(ctx);
    var lb = document.createElement('canvas'); lb.width = sky.width; lb.height = sky.height; var lbc = lb.getContext('2d'); lbc.fillStyle = P; var D = [];
    for (j = 0; j < NR; j++) for (i = 0; i < NC; i++) { var t = .08 + .92 * (td[(j * NC + i) * 4] / 255); D.push((i + .5) * p, (j + .5) * ch, Math.sqrt(t) * p * .95 / 199); }
    pieces(lbc, D, dpr);
    if ('filter' in ctx) ctx.filter = 'blur(' + (0.6 * dpr) + 'px)'; ctx.drawImage(lb, 0, 0); if ('filter' in ctx) ctx.filter = 'none';
    document.querySelectorAll('.slogan span').forEach(function (el) {   // Etikett = Grund selbst
      var b = el.getBoundingClientRect(); ctx.save(); ctx.beginPath(); ctx.rect(b.left * dpr, b.top * dpr, b.width * dpr, b.height * dpr); ctx.clip(); under(ctx); ctx.restore();
    });
    grain(ctx, sky.width, sky.height, 16.8);
    root.classList.add('drawn'); apply();
  }

  var PAPER = null, K_now = 0, la = null;
  function drawPaper(cnv, k) {
    if (!PAPER) return; var A = PAPER, C = A.C, p = A.p, dpr = A.dpr;
    var pc = cnv.getContext('2d'); pc.clearRect(0, 0, cnv.width, cnv.height);
    if (!la || la.width !== cnv.width || la.height !== cnv.height) { la = document.createElement('canvas'); la.width = cnv.width; la.height = cnv.height; }
    var lc = la.getContext('2d'); lc.clearRect(0, 0, la.width, la.height); lc.fillStyle = K; var L = [];
    var top = A.top + (A.wmb - A.top) * k, grow = 1 + 1.6 * k, keep = Math.pow(1 - k, 1.5);
    for (var n = 0; n < C.length; n += 5) {
      var y = C[n + 1]; if (y < top) continue;
      var r = C[n + 3] / grow + C[n + 4] * .38 * (1 - k);
      var e = Math.pow(Math.max(0, Math.min(1, (1 - r) / .62)), 1.5);
      e = 1 - (1 - e) * keep;
      e *= Math.max(0, Math.min(1, (y - top) / 60));
      var v = C[n + 2] * e;
      if (v > .006) L.push(C[n], y, Math.sqrt(v) * p * .95 / 199);
    }
    pieces(lc, L, dpr);
    if ('filter' in pc) pc.filter = 'blur(' + (0.6 * dpr) + 'px)'; pc.drawImage(la, 0, 0); if ('filter' in pc) pc.filter = 'none';
  }

  var open = false, ph = 0, raf = null, last = 0;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function apply() {
    var k = ease(ph / .55), dusk = ease((ph - .35) / .65);       // 0–0,55: Wolke breitet sich aus · 0,35–1: es wird Abend
    var r = band.getBoundingClientRect(), cy = ((r.top + r.bottom) / 2) / window.innerHeight * 100;
    // Safari: eine Maske mit 0 % Größe zeigt alles – deshalb bei k = 0 ganz ausblenden und nie unter 1 % gehen
    if (k <= 0) { paper2.style.visibility = 'hidden'; }
    else {
      var m = 'radial-gradient(ellipse ' + Math.max(1, k * 150).toFixed(1) + '% ' + Math.max(1, k * 170).toFixed(1) + '% at 50% ' + cy.toFixed(1) + '%,#000 55%,transparent 100%)';
      paper2.style.webkitMaskImage = m; paper2.style.maskImage = m; paper2.style.visibility = 'visible';
    }
    sky.style.opacity = dusk;
    root.classList.toggle('night', dusk > .55);
  }
  function step(t) {
    var dt = last ? (t - last) / 1000 : 0; last = t;
    var target = open ? 1 : 0, dur = open ? 1.6 : 1.1;
    ph += Math.sign(target - ph) * Math.min(Math.abs(target - ph), dt / dur);
    apply();
    if (ph !== target) raf = requestAnimationFrame(step); else { raf = null; last = 0; }
  }
  function setOpen(v) {
    if (v === open) return;
    open = v; root.classList.toggle('open', open); band.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (reduce.matches) { ph = open ? 1 : 0; apply(); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(step); }
  }
  function inBand(x, y) { var r = band.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
  var timer = null, fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !fine.matches) return;
    var want = open ? (e.clientY > document.querySelector('.page .top').getBoundingClientRect().bottom && e.clientY < document.querySelector('.page .foot').getBoundingClientRect().top) : inBand(e.clientX, e.clientY);
    clearTimeout(timer);
    if (want !== open) { var x = e.clientX, y = e.clientY; timer = setTimeout(function () { setOpen(want); }, want ? 140 : 160); }
  });
  root.addEventListener('mouseleave', function () { clearTimeout(timer); setOpen(false); });
  document.addEventListener('click', function (e) {
    if (fine.matches) return;
    if (open) { setOpen(false); return; }
    if (inBand(e.clientX, e.clientY) && !e.target.closest('a')) setOpen(true);
  });
  band.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  var rt = null;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 200); });
  var ready = function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(draw); }); };
  if (img.complete) ready(); else img.addEventListener('load', ready);
})();
