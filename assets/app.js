/* MARESAL · Himmel-Raster
   Regeln aus dem Leitfaden: Rasterteil = schräges Logo-Teil, Abstand 1 Mikroeinheit (Spalte/7), Zeile 0,8,
   Teilgröße = √Ton · Abstand · 0,95/199, Abschluss C (Unterlage 0,20 · Tinte 0,6 px · Korn 12). */
(function () {
  'use strict';
  var root = document.documentElement;

  // ---- Uhr: Heilbronn
  var fmt = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' });
  function tick() {
    var t = fmt.format(new Date());
    document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = 'Heilbronn ' + t; });
  }
  tick(); setInterval(tick, 15000);

  var canvas = document.getElementById('sky');
  var band = document.querySelector('.band');
  if (!canvas || !band) return;

  var K = '#0B0C09', P = '#ECEDE6';
  var SIGN = [[58, 0], [199, 0], [141, 126], [0, 126]];
  var img = new Image();
  img.decoding = 'async';
  img.src = canvas.getAttribute('data-src');

  function cover(W, H) {
    var s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    return [(W - dw) / 2, (H - dh) / 2, dw, dh];
  }

  function underlay(ctx, W, H, dpr, cv) {
    ctx.fillStyle = K; ctx.fillRect(0, 0, W * dpr, H * dpr);
    ctx.globalAlpha = 0.2;
    ctx.drawImage(img, cv[0] * dpr, cv[1] * dpr, cv[2] * dpr, cv[3] * dpr);
    ctx.globalAlpha = 1;
  }

  function draw() {
    if (!img.complete || !img.naturalWidth) return;
    var W = window.innerWidth, H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mobile = W < 700, cols = mobile ? 4 : 12, m = mobile ? 16 : 30;
    var c = (W - 2 * m) / (cols + (cols - 1) * 3 / 7), p = c / 7, ch = p * 0.8;
    var NC = Math.ceil(W / p), NR = Math.ceil(H / ch);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext('2d');
    var cv = cover(W, H);

    // 1 Unterlage
    underlay(ctx, W, H, dpr, cv);

    // 2 Ton je Rasterzelle
    var tc = document.createElement('canvas'); tc.width = NC; tc.height = NR;
    var tx = tc.getContext('2d'); tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = 'high';
    tx.setTransform(1 / p, 0, 0, 1 / ch, 0, 0);
    tx.drawImage(img, cv[0], cv[1], cv[2], cv[3]);
    var td = tx.getImageData(0, 0, NC, NR).data;

    // 3 Teile (eigene Ebene, damit die Tinte nur sie weichzeichnet)
    var lc = document.createElement('canvas'); lc.width = canvas.width; lc.height = canvas.height;
    var lx = lc.getContext('2d'); lx.fillStyle = P; lx.beginPath();
    for (var j = 0; j < NR; j++) {
      for (var i = 0; i < NC; i++) {
        var v = 0.08 + 0.92 * (td[(j * NC + i) * 4] / 255);
        var s = Math.sqrt(v) * p * 0.95 / 199 * dpr;
        var cx = (i + 0.5) * p * dpr, cy = (j + 0.5) * ch * dpr;
        lx.moveTo(cx + (SIGN[0][0] - 99.5) * s, cy + (SIGN[0][1] - 63) * s);
        for (var k = 1; k < 4; k++) lx.lineTo(cx + (SIGN[k][0] - 99.5) * s, cy + (SIGN[k][1] - 63) * s);
        lx.closePath();
      }
    }
    lx.fill();
    if ('filter' in ctx) ctx.filter = 'blur(' + (0.6 * dpr) + 'px)';
    ctx.drawImage(lc, 0, 0);
    if ('filter' in ctx) ctx.filter = 'none';

    // 4 Flächen hinter dem Slogan: der Grund selbst, ohne Teile
    document.querySelectorAll('.slogan span').forEach(function (el) {
      var r = el.getBoundingClientRect();
      ctx.save(); ctx.beginPath(); ctx.rect(r.left * dpr, r.top * dpr, r.width * dpr, r.height * dpr); ctx.clip();
      underlay(ctx, W, H, dpr, cv); ctx.restore();
    });

    // 5 Korn
    var id = ctx.getImageData(0, 0, canvas.width, canvas.height), d = id.data, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var q = 0; q < d.length; q += 4) {
      var n = (rnd() + rnd() + rnd() - 1.5) * 16.8;
      d[q] += n; d[q + 1] += n; d[q + 2] += n;
    }
    ctx.putImageData(id, 0, 0);
    root.classList.add('drawn');
    clip();
  }

  // ---- Öffnen / Schließen
  var open = false;
  function clip() {
    if (open) { canvas.style.clipPath = 'inset(0px 0px 0px 0px)'; return; }
    var r = band.getBoundingClientRect();
    canvas.style.clipPath = 'inset(' + r.top + 'px 0px ' + (window.innerHeight - r.bottom) + 'px 0px)';
  }
  function setOpen(v) {
    if (v === open) return;
    open = v; root.classList.toggle('open', open);
    band.setAttribute('aria-expanded', open ? 'true' : 'false');
    clip();
  }
  function inBand(x, y) {
    var r = band.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  var timer = null;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !fine.matches) return;
    var want = inBand(e.clientX, e.clientY);
    clearTimeout(timer);
    if (want !== open) timer = setTimeout(function () { setOpen(want); }, want ? 140 : 160);
  });
  document.documentElement.addEventListener('mouseleave', function () { clearTimeout(timer); setOpen(false); });
  document.addEventListener('click', function (e) {
    if (fine.matches) return;                          // Touch: tippen öffnet, nochmal tippen schließt
    if (open) { setOpen(false); return; }
    if (inBand(e.clientX, e.clientY) && !e.target.closest('a')) setOpen(true);
  });
  band.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

  var rt = null;
  window.addEventListener('resize', function () { clip(); clearTimeout(rt); rt = setTimeout(draw, 200); });
  var ready = function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(draw); }); };
  if (img.complete) ready(); else img.addEventListener('load', ready);
})();
