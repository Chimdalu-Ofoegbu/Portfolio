// BlockNads: the site on a kiosk, animated after the Quiet Row reference
// (the .bn-anim panel on blocknads.html; styles in case-studies.css).
// One timeline of D
// seconds, drawn from the time alone so the seek bar can jump anywhere:
//   0–5.5    on its side: leans back, the hero's pieces lift off and settle,
//            a 3D pointer tumbling over the top right
//   5.5–6.7  the screen turns a quarter turn, anticlockwise, to upright; at
//            the halfway point the landing page gives way to the full page
//   6.7–15.6 upright: scrolls the whole site, the pointer drifting over it,
//            then cuts back to the start (the reference loops the same way)
(function () {
  var fig = document.querySelector('.bn-anim');
  if (!fig) return;
  var stage = fig.querySelector('.bn-stage');
  var fp = fig.querySelector('.bn-frame-p');
  var fl = fig.querySelector('.bn-frame-l');
  var cur = fig.querySelector('.bn-cur');
  var bar = fig.querySelector('.pj-player-bar');
  var toggle = fig.querySelector('.pj-player-toggle');
  var seek = fig.querySelector('.pj-player-seek');
  var now = fig.querySelector('.pj-player-now');

  var D = 15.6;
  var R0 = 5.5, R1 = 6.7;      // the turn
  var TURN = 1.1111;           // the upright screen's size is 1/TURN of the one on its side
  var DROP = 9.2;              // how far the screen's centre slides down as it turns (cqi)
  var STACK = 8595;            // the six pages stacked, in 1440-wide pixels
  var PMAX = STACK - 2026;     // the upright screen shows 2026 of them at once
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var seg = function (t, a, b) { return clamp((t - a) / (b - a)); };
  var outCubic = function (p) { return 1 - Math.pow(1 - p, 3); };
  var inOutCubic = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  var inOutSine = function (p) { return -(Math.cos(Math.PI * p) - 1) / 2; };

  // The pointer's path: [time, x, y] in cqi of the kiosk, its tip.
  // On its side the screen spans x 0–100, y 0–72; upright x 18–82, y 0–90.
  var path = [
    [0.0, 93, -4], [0.9, 78, 14], [1.7, 83, 24], [2.5, 90, 7], [3.4, 94, -3],
    [4.2, 96, -4], [5.0, 95, 3], [5.5, 93, 7], [6.2, 89.1, 28.8], [6.9, 76.6, 29.6],
    [7.7, 71.3, 52], [8.5, 68.6, 48.5], [9.3, 63.3, 36.8], [10.1, 67.7, 46.7], [10.9, 60.7, 42.2],
    [11.7, 66, 61.9], [12.5, 58.9, 49.4], [13.3, 65.1, 34.1], [14.1, 57.9, 44.9], [14.8, 67.7, 54.8],
    [15.6, 78.4, 52]
  ];

  // Catmull-Rom through the path
  var pointer = function (t) {
    var i = 0;
    while (i < path.length - 2 && path[i + 1][0] <= t) i++;
    var a = path[i], b = path[i + 1];
    var p = inOutSine(seg(t, a[0], b[0]));
    var a0 = i > 0 ? path[i - 1] : a;
    var b1 = i + 2 < path.length ? path[i + 2] : b;
    var cr = function (k) {
      var p0 = a0[k], p1 = a[k], p2 = b[k], p3 = b1[k];
      return 0.5 * (2 * p1 + (-p0 + p2) * p + (2 * p0 - 5 * p1 + 4 * p2 - p3) * p * p + (-p0 + 3 * p1 - 3 * p2 + p3) * p * p * p);
    };
    return [cr(1), cr(2)];
  };

  // Lifts: wordmark, intro, the two buttons, the card [up from, up to, down from, down to]
  var lifts = [
    [1.1, 2.1, 3.3, 4.1],
    [1.25, 2.25, 3.35, 4.15],
    [1.4, 2.4, 3.4, 4.2],
    [1.5, 2.5, 3.4, 4.2],
    [1.3, 2.3, 3.3, 4.1]
  ];

  var set = function (el, name, v) { el.style.setProperty(name, v.toFixed(4)); };

  // How much room the panel leaves on each side of the kiosk's centre
  // line, in cqi of the kiosk, less a margin (less on a phone)
  var room = 54;
  var fit = function () {
    var k = stage.offsetWidth;          // layout widths, so the panel's reveal
    var w = fig.offsetWidth;            // transform doesn't skew them
    if (k) room = (w / k) * 50 - 1.5;
  };
  fit();
  window.addEventListener('resize', function () { fit(); paint(); });

  var draw = function (t) {
    // The turn: rot 0 → 1 is a quarter turn anticlockwise. The screen
    // slides down the post, shrinks a touch and dips while it turns, so
    // its corners stay in the panel, and settles at the upright size.
    var rot = inOutCubic(seg(t, R0, R1));
    var dip = Math.sin(Math.PI * rot);
    // Half the turning screen's width at this angle (widest along its
    // diagonal); the screen shrinks as far as it must to stay in the panel
    var th = (Math.PI / 2) * rot;
    var half = (100 * Math.cos(th) + 71.75 * Math.sin(th)) / 2;
    var size = Math.min(1 - (1 - 1 / TURN) * rot - 0.08 * dip, (0.97 * room) / half);
    var landscape = rot < 0.5;
    stage.classList.toggle('is-landscape', landscape);

    if (landscape) {
      var lean = inOutCubic(seg(t, 0.4, 1.5));
      var back = inOutCubic(seg(t, 3.6, 4.8));
      set(fl, '--rx', 7 + 27 * lean * (1 - back) - 4 * rot);
      set(fl, '--ry', (-10 * lean + 20 * inOutSine(seg(t, 1.5, 3.5))) * (1 - back));
      set(fl, '--rz', -90 * rot);
      set(fl, '--s', size);
      set(fl, '--ty', DROP * rot + 7 * dip);
      for (var k = 0; k < lifts.length; k++) {
        var L = lifts[k];
        set(stage, '--l' + (k + 1), outCubic(seg(t, L[0], L[1])) * (1 - inOutCubic(seg(t, L[2], L[3]))));
      }
      stage.classList.toggle('is-lifting', t >= 0.9 && t < 4.4);
    } else {
      set(fp, '--rx', 7 - 4 * rot);
      set(fp, '--ry', t > R1 ? 1.5 * Math.sin((Math.PI * (t - R1)) / (D - R1)) : 0);
      set(fp, '--rz', 90 - 90 * rot);
      set(fp, '--s', size * TURN);
      set(fp, '--ty', -DROP * (1 - rot) + 7 * dip);
      // A steady scroll from the landing page to the footer, easing at both ends
      var p = inOutSine(seg(t, 6.9, 15.2));
      p = p + 0.012 * Math.sin(6 * Math.PI * p);   // a little unevenness, as a hand scrolls
      set(stage, '--syp', (clamp(p) * PMAX / STACK) * 100);
      stage.classList.remove('is-lifting');
    }

    // The pointer drifts along its path and tumbles, a lot while the
    // screen is on its side, a little once it stands upright
    var c = pointer(t);
    var amp = 1 - 0.75 * rot;
    set(cur, '--cx', c[0]);
    set(cur, '--cy', c[1]);
    set(cur, '--qx', amp * 28 * Math.sin((2 * Math.PI * t) / 2.6 + 0.6));
    set(cur, '--qy', amp * 62 * Math.sin((2 * Math.PI * t) / 3.4));
    set(cur, '--qz', -6 + amp * 14 * Math.sin((2 * Math.PI * t) / 4.3 + 1.1));
  };

  var clock = function (t) {
    var n = Math.floor(t);
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  };

  var t = reduced ? 0.2 : 0;      // reduced motion: rest on the landing page
  var wanted = !reduced;
  var inView = true;
  var scrubbing = false;
  var raf = 0;
  var last = null;

  var paint = function () {
    draw(t);
    if (!scrubbing) seek.value = String(t);
    seek.style.setProperty('--p', (t / D).toFixed(4));
    seek.style.setProperty('--b', '1');
    now.textContent = clock(t);
    seek.setAttribute('aria-valuetext', clock(t) + ' of ' + clock(D));
  };

  var frame = function (ts) {
    if (last !== null) {
      t += Math.min(0.1, (ts - last) / 1000);
      if (t >= D) t -= D;          // loop: cut back to the start, as the reference does
    }
    last = ts;
    paint();
    raf = requestAnimationFrame(frame);
  };

  var sync = function () {
    var run = wanted && inView && !scrubbing;
    if (run && !raf) {
      last = null;
      raf = requestAnimationFrame(frame);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    fig.classList.toggle('is-playing', wanted);
    toggle.setAttribute('aria-label', wanted ? 'Pause the animation' : 'Play the animation');
    stage.setAttribute('data-cursor-text', wanted ? 'Pause' : 'Play');
  };

  var flip = function () {
    wanted = !wanted;
    sync();
  };

  toggle.addEventListener('click', flip);
  stage.addEventListener('click', flip);

  seek.addEventListener('input', function () {
    scrubbing = true;
    t = Number(seek.value);
    sync();
    paint();
  });
  seek.addEventListener('change', function () {
    scrubbing = false;
    sync();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.15 }).observe(fig);
  }

  bar.hidden = false;
  paint();
  sync();
})();
