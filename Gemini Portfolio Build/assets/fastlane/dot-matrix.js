// The dot-matrix wordmark from the live shMonad site, playing in a loop on
// fastlane.html. Ported from the site's own MatrixCanvas component: the same
// words, typeface, spring, timings and colours. Dots fly in and form the word,
// hold with the odd violet spark, burst apart, then form the next one.
// Everything is laid out on a fixed 800px-wide stage and scaled to the panel,
// so the word reads the same at every size. The still image shows until the
// animation is ready, and stays if scripts are off.
(function () {
  var art = document.querySelector('.gb-dots-art[data-matrix]');
  if (!art) return;
  var still = art.querySelector('img');
  var canvas = document.createElement('canvas');
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var WORDS = ['STAKE', 'shMON'];
  var FORM = 1700, HOLD = 1600, DISPERSE = 350;
  var SPRING = 0.024, DAMP = 0.8;
  var INK = '232,224,210', SIGNAL = '97,5,255';
  var W = 800, FONT = 200, GAP = 8;
  var TICK = 1000 / 60;             // the original steps once per 60Hz frame
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var H = 0, scale = 1;
  var sets = [], dots = [];
  var phase = 'forming', phaseAge = 0, clock = 0;
  var word = 1;                     // open on the wordmark itself, shMON
  var lift = 0;                     // from the text's midline to the middle of its capitals
  var raf = 0, last = null, inView = false, ready = false;

  // Where the dots go for a word: rasterise it, then sample on a grid
  function targetsFor(text) {
    var off = document.createElement('canvas');
    var oh = 220;
    off.width = W;
    off.height = oh;
    var o = off.getContext('2d', { willReadFrequently: true });
    o.fillStyle = '#fff';
    o.font = '600 ' + FONT + 'px "Space Grotesk", system-ui, sans-serif';
    o.textBaseline = 'middle';
    o.textAlign = 'center';
    if ('letterSpacing' in o) o.letterSpacing = '0.02em';
    o.fillText(text, W / 2, oh / 2);
    var px = o.getImageData(0, 0, W, oh).data;
    var out = [];
    for (var y = 0; y < oh; y += GAP) {
      for (var x = 0; x < W; x += GAP) {
        if (px[(y * W + x) * 4 + 3] > 180) out.push([x, y - oh / 2]);
      }
    }
    return out;
  }

  function size() {
    var w = art.clientWidth, h = art.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    scale = w / W;
    H = h / scale;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  }

  function aim(set) {
    dots.forEach(function (d, i) {
      var t = set[i % set.length];
      d.tx = t[0];
      d.ty = t[1] - lift + H / 2;
      d.vx = d.vy = 0;
    });
  }

  function scatter() {
    dots.forEach(function (d) {
      d.tx = Math.random() * W;
      d.ty = Math.random() * H;
      d.vx = d.vy = 0;
    });
  }

  function step() {
    clock += TICK;
    phaseAge += TICK;
    if (phase === 'forming' && phaseAge >= FORM) {
      phase = 'holding';
      phaseAge = 0;
    } else if (phase === 'holding' && phaseAge >= HOLD) {
      scatter();
      phase = 'dispersing';
      phaseAge = 0;
    } else if (phase === 'dispersing' && phaseAge >= DISPERSE) {
      word = (word + 1) % WORDS.length;
      aim(sets[word]);
      phase = 'forming';
      phaseAge = 0;
    }
    dots.forEach(function (d) {
      d.vx = d.vx * DAMP + (d.tx - d.x) * SPRING;
      d.vy = d.vy * DAMP + (d.ty - d.y) * SPRING;
      d.x += d.vx;
      d.y += d.vy;
    });
  }

  function draw() {
    // 0 = scattered, 1 = the full word
    var formed = 1;
    if (phase === 'forming') formed = 1 - Math.pow(1 - Math.min(1, phaseAge / FORM), 3);
    if (phase === 'dispersing') formed = Math.pow(1 - Math.min(1, phaseAge / DISPERSE), 3);
    var r = 1.4 + formed * 0.4;
    var drift = formed * 0.4;
    var ink = 'rgba(' + INK + ',' + (0.35 + formed * 0.45).toFixed(3) + ')';
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      ctx.fillStyle = phase === 'holding' && !reduced && Math.random() < 0.01 ? 'rgba(' + SIGNAL + ',0.9)' : ink;
      ctx.beginPath();
      ctx.arc(
        d.x + Math.cos(clock * 0.0008 + d.pulse) * drift,
        d.y + Math.sin(clock * 0.001 + d.pulse) * drift,
        r, 0, Math.PI * 2
      );
      ctx.fill();
    }
  }

  function frame(now) {
    // Fixed steps, so it runs at the same speed on 60Hz and 120Hz screens
    if (last === null) last = now;
    var due = Math.min(6, Math.floor((now - last) / TICK));
    last += due * TICK;
    if (now - last > 200) last = now;
    for (var i = 0; i < due; i++) step();
    if (due) draw();
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    var run = ready && inView && !reduced;
    if (run && !raf) {
      last = null;
      raf = requestAnimationFrame(frame);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function start() {
    sets = WORDS.map(targetsFor);
    var most = Math.max.apply(null, sets.map(function (s) { return s.length; }));
    if (!most) return;
    var ys = sets[0].map(function (p) { return p[1]; });
    lift = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', art.getAttribute('data-matrix'));
    if (still) still.hidden = true;
    art.appendChild(canvas);
    size();
    for (var i = 0; i < most; i++) {
      dots.push({ x: Math.random() * W, y: Math.random() * H, tx: 0, ty: 0, vx: 0, vy: 0, pulse: Math.random() * Math.PI * 2 });
    }
    aim(sets[word]);
    if (reduced) {
      phase = 'holding';
      dots.forEach(function (d) { d.x = d.tx; d.y = d.ty; });
    }
    ready = true;
    draw();
    sync();
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(function () {
      if (!ready) return;
      var before = H;
      size();
      var shift = (H - before) / 2;
      dots.forEach(function (d) { d.y += shift; d.ty += shift; });
      draw();
    }).observe(art);
  }

  // Load the typeface and begin only as the panel comes near
  var begin = function () {
    var font = document.fonts && document.fonts.load ? document.fonts.load('600 ' + FONT + 'px "Space Grotesk"', 'STAKEshMON') : Promise.resolve();
    font.then(start, start);
  };
  if (!('IntersectionObserver' in window)) {
    inView = true;
    begin();
    return;
  }
  var near = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    near.disconnect();
    begin();
  }, { rootMargin: '600px 0px' });
  near.observe(art);
  new IntersectionObserver(function (entries) {
    inView = entries[entries.length - 1].isIntersecting;
    sync();
  }, { threshold: 0.1 }).observe(art);
})();
