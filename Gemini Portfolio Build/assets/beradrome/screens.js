/* Beradrome case study.
   1. The laptop and the iMac are photographs. Each one's stage is laid out
      at the photo's own pixel size, so the screen's matrix3d (fitted to the
      photo's display corners) stays exact; here it is scaled to the width
      of its module, and again whenever that width changes.
   2. The pages that scroll inside the devices and windows run only while
      their module is on screen. With reduced motion the CSS keeps them
      still at the top of the page. */
(function () {
  const photos = document.querySelectorAll('.sl-photo[data-photo-w]');
  const fit = (photo) => {
    const k = photo.clientWidth / Number(photo.dataset.photoW);
    if (k > 0) photo.style.setProperty('--k', k.toFixed(5));
  };
  photos.forEach(fit);
  if ('ResizeObserver' in window) {
    const sizer = new ResizeObserver((entries) => entries.forEach((entry) => fit(entry.target)));
    photos.forEach((photo) => sizer.observe(photo));
  } else {
    window.addEventListener('resize', () => photos.forEach(fit));
  }

  const modules = document.querySelectorAll('.sl-motion');
  if (!modules.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-live', entry.isIntersecting));
    },
    { threshold: 0.2 }
  );

  modules.forEach((module) => observer.observe(module));
})();
