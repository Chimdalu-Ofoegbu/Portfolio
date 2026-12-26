// All projects page (work.html).
// 1. Rows slide in as they reach the screen.
// 2. On hover (mouse screens), one large tilted preview floats above the list
//    and follows the cursor along the row, leaning into the direction it
//    moves. Moving to another row wipes in that project's picture. Clicking a
//    row opens the project popup from script.js.
(() => {
  const rows = Array.from(document.querySelectorAll('.ix-row'));
  if (!rows.length) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const wideScreen = window.matchMedia('(min-width: 768px)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  /* 1. Reveal rows on scroll ------------------------------------------------ */
  const items = Array.from(document.querySelectorAll('.ix-item'));
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            entry.target.style.setProperty('--d', `${i * 70}ms`);
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          });
      },
      { rootMargin: '0px 0px -6% 0px' }
    );
    items.forEach((item) => observer.observe(item));
  } else {
    items.forEach((item) => item.classList.add('is-in'));
  }

  /* 2. Floating preview ---------------------------------------------------- */
  const wrap = document.querySelector('.ix-list-wrap');
  const list = document.querySelector('.ix-list');
  if (!wrap || !list) return;

  const enabled = () => finePointer.matches && wideScreen.matches;

  const float = document.createElement('div');
  float.className = 'ix-float';
  float.setAttribute('aria-hidden', 'true');
  wrap.appendChild(float);

  // One picture per project, made on first use and kept for quick swaps.
  const pictures = new Map();
  function pictureFor(row) {
    // Rows that open a pop-up name their project in data-project-trigger;
    // rows that link to a full project page name it in data-project.
    const slug = row.dataset.projectTrigger || row.dataset.project;
    let img = pictures.get(slug);
    if (!img) {
      img = document.createElement('img');
      img.className = 'ix-float-img';
      img.alt = '';
      img.decoding = 'async';
      img.src = row.dataset.preview || `assets/work/${slug}-preview.jpg`;
      float.appendChild(img);
      pictures.set(slug, img);
    }
    return img;
  }

  let shownPicture = null;
  function showPicture(row, instant) {
    const next = pictureFor(row);
    if (next === shownPicture) return;
    pictures.forEach((img) => {
      if (img !== next && img !== shownPicture) img.classList.remove('is-prev', 'is-on');
    });
    if (shownPicture) {
      shownPicture.classList.remove('is-on', 'is-instant');
      shownPicture.classList.add('is-prev');
    }
    next.classList.remove('is-prev', 'is-on');
    next.classList.toggle('is-instant', instant || reduceMotion.matches);
    void next.offsetWidth; // restart the wipe from the bottom
    next.classList.add('is-on');
    shownPicture = next;
  }

  const card = {
    show: 0, // 0 hidden, 1 fully shown
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    tilt: 0,
    w: 0,
    h: 0
  };
  let activeRow = null;
  let followPointer = false;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = 0;

  function setActive(row) {
    if (row === activeRow) return;
    if (activeRow) activeRow.classList.remove('is-active');
    activeRow = row;
    if (!row) {
      wake();
      return;
    }
    row.classList.add('is-active');
    if (!enabled()) return;
    card.w = float.offsetWidth;
    card.h = float.offsetHeight;
    // Appearing from hidden: no wipe, and no slide in from its old spot.
    const appearing = card.show < 0.05;
    showPicture(row, appearing);
    aim();
    if (appearing) {
      card.x = card.targetX;
      card.y = card.targetY;
      card.tilt = 0;
    }
    wake();
  }

  // Mouse: card centred on the cursor, kept between the ends of the dividers.
  // Keyboard: card parked just right of the focused title.
  function aim() {
    if (!activeRow) return;
    const wrapRect = wrap.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const rowRect = activeRow.getBoundingClientRect();
    let cx;
    let cy;
    if (followPointer) {
      cx = pointerX - wrapRect.left;
      cy = clamp(pointerY, rowRect.top, rowRect.bottom) - wrapRect.top;
    } else {
      const titleRect = activeRow.querySelector('.ix-title').getBoundingClientRect();
      cx = titleRect.right - wrapRect.left + 40 + card.w / 2;
      cy = rowRect.top + rowRect.height / 2 - wrapRect.top;
    }
    const minX = listRect.left - wrapRect.left;
    const maxX = Math.max(minX, listRect.right - wrapRect.left - card.w);
    card.targetX = clamp(cx - card.w / 2, minX, maxX);
    card.targetY = cy - card.h / 2;
  }

  function frame() {
    rafId = 0;
    if (!enabled()) return;
    const instant = reduceMotion.matches;
    const goal = activeRow ? 1 : 0;

    card.show += (goal - card.show) * (instant ? 1 : 0.16);
    const prevX = card.x;
    card.x += (card.targetX - card.x) * (instant ? 1 : 0.14);
    card.y += (card.targetY - card.y) * (instant ? 1 : 0.14);
    const lean = instant ? 0 : clamp((card.x - prevX) * 0.5, -12, 12);
    card.tilt += (lean - card.tilt) * 0.18;

    const scale = 0.6 + 0.4 * card.show;
    float.style.opacity = card.show.toFixed(3);
    float.style.transform = `translate3d(${card.x.toFixed(1)}px, ${card.y.toFixed(1)}px, 0) rotate(${(-4 + card.tilt).toFixed(2)}deg) scale(${scale.toFixed(3)})`;

    const settled =
      Math.abs(goal - card.show) < 0.002 &&
      Math.abs(card.targetX - card.x) < 0.2 &&
      Math.abs(card.targetY - card.y) < 0.2 &&
      Math.abs(card.tilt) < 0.02;

    if (!settled) {
      wake();
    } else if (!activeRow) {
      // Fully hidden: drop the picture so the next hover starts fresh.
      card.show = 0;
      float.style.opacity = '0';
      if (shownPicture) shownPicture.classList.remove('is-on', 'is-instant');
      shownPicture = null;
    }
  }

  function wake() {
    if (!rafId) rafId = window.requestAnimationFrame(frame);
  }

  function rowAt(x, y) {
    const el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest('.ix-row') : null;
  }

  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    followPointer = true;
    const row = e.target.closest ? e.target.closest('.ix-row') : null;
    // On the 1px divider between rows, keep the current row.
    if (row && row !== activeRow) setActive(row);
    aim();
    wake();
  });

  list.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    setActive(null);
  });

  // Scrolling moves the list under a still cursor: follow along.
  window.addEventListener(
    'scroll',
    () => {
      if (!activeRow || !followPointer) return;
      const row = rowAt(pointerX, pointerY);
      if (!row) {
        setActive(null);
        return;
      }
      setActive(row);
      aim();
      wake();
    },
    { passive: true }
  );

  // Keyboard users get the same preview, parked next to the title.
  rows.forEach((row) => {
    row.addEventListener('focus', () => {
      if (!row.matches(':focus-visible')) return;
      followPointer = false;
      setActive(row);
    });
    row.addEventListener('blur', () => {
      if (!followPointer && activeRow === row) setActive(null);
    });
  });

  function resetForLayout() {
    if (activeRow) activeRow.classList.remove('is-active');
    activeRow = null;
    card.show = 0;
    card.tilt = 0;
    float.style.opacity = '0';
    float.style.transform = '';
    if (shownPicture) shownPicture.classList.remove('is-on', 'is-instant', 'is-prev');
    shownPicture = null;
  }

  window.addEventListener('resize', resetForLayout);
  wideScreen.addEventListener('change', resetForLayout);
  finePointer.addEventListener('change', resetForLayout);

  // Fetch the pictures once the page is idle, so the first hover is instant.
  const preload = () => {
    if (enabled()) rows.forEach((row) => pictureFor(row));
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(preload, { timeout: 2500 });
  else window.setTimeout(preload, 1200);
})();
