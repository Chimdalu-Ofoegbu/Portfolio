/* Auxo Markets Logo Identity (auxo-identity.html).
   1. The coming-soon page runs live in a frame; it is laid out at desktop
      size and scaled to fit, or at phone size on phones.
   2. The stickers drop in when they are first seen and can be dragged about.
   3. The moving rows run only while they show.
   4. The hero clip is revealed once its first frame is on screen, so the
      finished hero (its poster) never flashes up before the animation. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hero = document.querySelector('.ai-hero');
  if (hero) {
    const clip = hero.querySelector('video');
    const run = () => hero.classList.add('is-running');
    if (clip.requestVideoFrameCallback) clip.addEventListener('playing', () => clip.requestVideoFrameCallback(run), { once: true });
    else clip.addEventListener('playing', run, { once: true });
  }

  const site = document.querySelector('.ai-site-view');
  if (site) {
    const frame = site.querySelector('iframe');
    const fit = () => {
      const w = site.clientWidth;
      const phone = w < 520;
      const base = phone ? w : 1280;
      frame.style.width = base + 'px';
      frame.style.height = Math.round((site.clientHeight * base) / w) + 'px';
      frame.style.transform = phone ? 'none' : 'scale(' + (w / base).toFixed(4) + ')';
    };
    fit();
    window.addEventListener('resize', fit);
    const load = () => { if (!frame.src) frame.src = frame.dataset.src; };
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { load(); near.disconnect(); } }, { rootMargin: '80% 0px' });
      near.observe(site);
    } else load();
  }

  const pile = document.querySelector('.ai-stickers');
  if (pile) {
    let top = 20;
    if (!reduce && 'IntersectionObserver' in window) {
      pile.classList.add('is-waiting');
      const seen = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { pile.classList.remove('is-waiting'); seen.disconnect(); } }, { threshold: 0.35 });
      seen.observe(pile);
    }
    pile.querySelectorAll('.ai-sticker').forEach((s) => {
      let from = null;
      s.addEventListener('pointerdown', (e) => {
        const now = getComputedStyle(s);
        from = { x: e.clientX - (parseFloat(now.getPropertyValue('--dx')) || 0), y: e.clientY - (parseFloat(now.getPropertyValue('--dy')) || 0) };
        s.style.zIndex = ++top;
        s.classList.add('is-held');
        s.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      s.addEventListener('pointermove', (e) => {
        if (!from) return;
        const p = pile.getBoundingClientRect(), r = s.offsetWidth / 2, b = s.offsetHeight / 2;
        const x = Math.max(-s.offsetLeft - r, Math.min(p.width - s.offsetLeft - r, e.clientX - from.x));
        const y = Math.max(-s.offsetTop - b, Math.min(p.height - s.offsetTop - b, e.clientY - from.y));
        s.style.setProperty('--dx', x + 'px');
        s.style.setProperty('--dy', y + 'px');
      });
      const drop = () => { from = null; s.classList.remove('is-held'); };
      s.addEventListener('pointerup', drop);
      s.addEventListener('pointercancel', drop);
    });
  }

  document.querySelectorAll('.ai-loop').forEach((row) => {
    if (reduce || !('IntersectionObserver' in window)) return;
    // Fetch the whole row's pictures a screen ahead, so none slides in blank
    const ahead = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      row.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
      ahead.disconnect();
    }, { rootMargin: '100% 0px' });
    ahead.observe(row);
    new IntersectionObserver((e) => e.forEach((x) => row.classList.toggle('is-live', x.isIntersecting)), { threshold: 0.1 }).observe(row);
  });

  // Clips inside the moving row play while it shows
  document.querySelectorAll('.ai-loop video').forEach((v) => {
    if (reduce || !('IntersectionObserver' in window)) return;
    v.removeAttribute('controls');
    new IntersectionObserver((e) => e.forEach((x) => {
      if (x.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
    }), { threshold: 0.2 }).observe(v);
  });
})();
