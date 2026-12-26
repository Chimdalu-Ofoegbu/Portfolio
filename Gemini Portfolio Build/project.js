/* Project pages: panels fade up as they scroll into view, the action rail
   beside the gallery shows only while the gallery fills the screen, its
   "All projects" button opens a side panel listing every project, and
   video panels play while they are on screen. */
(function () {
  'use strict';

  const panels = Array.from(document.querySelectorAll('.pj-reveal'));
  const rail = document.querySelector('.pj-rail');
  const gallery = document.querySelector('.pj-gallery');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canObserve = 'IntersectionObserver' in window;

  // Walkthrough players: a framed video with play/pause and a seek bar. It
  // loops silently while on screen unless the visitor pauses it; with reduced
  // motion it waits, paused, for the play button. Without this script the
  // video keeps its native controls.
  const clock = (s) => {
    const n = Math.max(0, Math.floor(s || 0));
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  };

  document.querySelectorAll('.pj-player').forEach((player) => {
    const video = player.querySelector('video');
    const screen = player.querySelector('.pj-player-screen');
    const big = player.querySelector('.pj-player-big');
    const bar = player.querySelector('.pj-player-bar');
    const toggle = player.querySelector('.pj-player-toggle');
    const seek = player.querySelector('.pj-player-seek');
    const now = player.querySelector('.pj-player-now');
    const end = player.querySelector('.pj-player-dur');
    if (!video || !screen || !bar || !toggle || !seek || !now) return;

    let wanted = !reduced; // play whenever it is on screen
    let inView = !canObserve;
    let scrubbing = false;
    let resume = false;
    let raf = 0;

    video.removeAttribute('controls');
    bar.hidden = false;
    if (big) big.hidden = false;

    const total = () => (video.duration > 0 && isFinite(video.duration) ? video.duration : Number(seek.max) || 0);

    const paint = () => {
      const d = total();
      const t = scrubbing ? Number(seek.value) : video.currentTime;
      if (!scrubbing) seek.value = String(t);
      let b = 0;
      for (let i = 0; i < video.buffered.length; i++) {
        if (video.buffered.start(i) <= t + 0.5) b = Math.max(b, video.buffered.end(i));
      }
      seek.style.setProperty('--p', d ? Math.min(1, t / d).toFixed(4) : '0');
      seek.style.setProperty('--b', d ? Math.min(1, b / d).toFixed(4) : '0');
      now.textContent = clock(t);
      seek.setAttribute('aria-valuetext', `${clock(t)} of ${clock(Math.round(d))}`);
    };

    const tick = () => {
      paint();
      raf = video.paused ? 0 : requestAnimationFrame(tick);
    };

    const state = () => {
      const playing = !video.paused;
      player.classList.toggle('is-playing', playing);
      toggle.setAttribute('aria-label', playing ? 'Pause the walkthrough' : 'Play the walkthrough');
      screen.setAttribute('data-cursor-text', playing ? 'Pause' : 'Play');
      if (playing && !raf) raf = requestAnimationFrame(tick);
      paint();
    };

    const play = () => {
      const p = video.play();
      if (p && p.catch) p.catch(state);
    };

    const sync = () => {
      if (scrubbing) return;
      if (wanted && inView) play();
      else video.pause();
    };

    const flip = () => {
      wanted = video.paused;
      if (wanted) {
        inView = true;
        play();
      } else {
        video.pause();
      }
    };

    ['play', 'pause'].forEach((type) => video.addEventListener(type, state));
    ['timeupdate', 'progress', 'seeked'].forEach((type) => video.addEventListener(type, () => raf || paint()));
    const setLength = () => {
      if (!(video.duration > 0 && isFinite(video.duration))) return;
      seek.max = String(video.duration);
      if (end) end.textContent = clock(Math.round(video.duration));
      paint();
    };
    video.addEventListener('loadedmetadata', setLength);
    video.addEventListener('durationchange', setLength);

    toggle.addEventListener('click', flip);
    screen.addEventListener('click', flip);

    // Dragging the bar pauses the picture under the thumb, then carries on
    const startScrub = () => {
      if (scrubbing) return;
      scrubbing = true;
      resume = !video.paused;
      video.pause();
    };
    const endScrub = () => {
      if (!scrubbing) return;
      scrubbing = false;
      video.currentTime = Number(seek.value);
      if (resume) play();
      paint();
    };
    seek.addEventListener('pointerdown', startScrub);
    seek.addEventListener('pointerup', endScrub);
    seek.addEventListener('pointercancel', endScrub);
    seek.addEventListener('change', endScrub);
    seek.addEventListener('input', () => {
      video.currentTime = Number(seek.value);
      paint();
    });
    // Arrow keys step five seconds, Page Up and Down ten
    seek.addEventListener('keydown', (event) => {
      const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 }[event.key];
      if (!step) return;
      event.preventDefault();
      const d = total();
      video.currentTime = Math.min(Math.max(0, video.currentTime + step), d ? d - 0.05 : Infinity);
      paint();
    });

    if (canObserve) {
      // Start downloading when the player is about a screen away
      new IntersectionObserver(
        (entries, observer) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          video.preload = 'auto';
          observer.disconnect();
        },
        { rootMargin: '100% 0px' }
      ).observe(video);
      new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            inView = entry.isIntersecting;
            sync();
          });
        },
        { threshold: 0.25 }
      ).observe(video);
    } else {
      video.preload = 'auto';
      sync();
    }
    state();
    setLength();
  });

  // Expand button, added to every player with a seek bar (the videos and the
  // BlockNads kiosk animation). The player fills the screen, going properly
  // full screen where the browser allows it and covering the page where it
  // does not (iPhones). While it plays, the controls fade after a moment.
  const root = document.documentElement;
  const hovers = window.matchMedia('(hover: hover)');
  document.querySelectorAll('.pj-player').forEach((player) => {
    const bar = player.querySelector('.pj-player-bar');
    const screen = player.querySelector('.pj-player-screen');
    if (!bar || !screen) return;
    const what = player.querySelector('video') ? 'walkthrough' : 'animation';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pj-player-expand';
    button.innerHTML =
      '<svg class="pl-expand" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M9.5 2H14v4.5M14 2 9.4 6.6M6.5 14H2V9.5M2 14l4.6-4.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<svg class="pl-collapse" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M13.9 6.6H9.4V2.1M9.4 6.6 14 2M2.1 9.4h4.5v4.5M6.6 9.4 2 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    bar.appendChild(button);

    let open = false;
    let holder = null;
    let scrollBack = 0;
    let idleTimer = 0;
    let wokeByTouch = false;

    const name = () => button.setAttribute('aria-label', open ? `Exit full screen` : `Expand the ${what}`);
    const wake = () => {
      player.classList.remove('is-idle');
      root.classList.remove('pj-expand-idle');
      window.clearTimeout(idleTimer);
      if (!open) return;
      idleTimer = window.setTimeout(() => {
        // Phones keep the last thing tapped "hovered", so only a mouse counts
        const using = (hovers.matches && bar.matches(':hover')) || bar.querySelector(':focus-visible');
        if (open && !using && player.classList.contains('is-playing')) {
          player.classList.add('is-idle');
          root.classList.add('pj-expand-idle');
        } else if (open) {
          wake();
        }
      }, 2600);
    };

    const collapse = () => {
      if (!open) return;
      open = false;
      window.clearTimeout(idleTimer);
      player.classList.remove('is-expanded', 'is-idle');
      if (gallery) gallery.classList.remove('is-holding');
      root.classList.remove('pj-expand-lock', 'pj-expand-idle');
      if (holder) holder.remove();
      holder = null;
      name();
      window.scrollTo(0, scrollBack);
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('cursor:recheck'));
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      // Leaving full screen resizes the page once more: settle on the same spot
      window.setTimeout(() => window.scrollTo(0, scrollBack), 120);
      button.focus({ preventScroll: true });
    };

    const expand = () => {
      if (open) return;
      open = true;
      scrollBack = window.scrollY || 0;
      // Keep the player's place in the page while it is lifted out of it
      holder = document.createElement('div');
      holder.style.height = `${player.offsetHeight}px`;
      holder.setAttribute('aria-hidden', 'true');
      player.after(holder);
      player.classList.add('is-expanded');
      root.classList.add('pj-expand-lock');
      // Some browsers pin fixed panels to the gallery, which is a container
      if (gallery && player.getBoundingClientRect().top > 1) gallery.classList.add('is-holding');
      name();
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('cursor:recheck'));
      if (root.requestFullscreen) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      wake();
    };

    button.addEventListener('click', () => (open ? collapse() : expand()));
    document.addEventListener('fullscreenchange', () => {
      if (open && !document.fullscreenElement) collapse();
    });
    // On touch, the first tap only brings the controls back
    player.addEventListener('pointerdown', (e) => {
      wokeByTouch = open && e.pointerType !== 'mouse' && player.classList.contains('is-idle');
      wake();
    }, true);
    player.addEventListener('click', (e) => {
      if (!wokeByTouch) return;
      wokeByTouch = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    player.addEventListener('pointermove', (e) => {
      if (open && e.pointerType === 'mouse') wake();
    }, { passive: true });
    window.addEventListener('keydown', (e) => {
      if (!open) return;
      wake();
      if (e.key === 'Escape') {
        e.preventDefault();
        collapse();
      } else if (e.key === 'Tab') {
        const items = Array.from(bar.querySelectorAll('button, input'));
        const at = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      }
    }, true);
    name();
  });

  // Video panels loop silently while in view.
  // With reduced motion they keep their native controls and never autoplay.
  if (!reduced && canObserve) {
    document.querySelectorAll('.pj-video').forEach((panel) => {
      const video = panel.querySelector('video');
      if (!video) return;
      const play = () => {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      };
      video.removeAttribute('controls');
      // Start downloading when the panel is about a screen away, not on page load
      new IntersectionObserver(
        (entries, observer) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          video.preload = 'auto';
          observer.disconnect();
        },
        { rootMargin: '100% 0px' }
      ).observe(video);
      new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) play();
            else video.pause();
          });
        },
        { threshold: 0.25 }
      ).observe(video);
    });
  }

  if (rail && gallery) {
    if (canObserve) {
      new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => rail.classList.toggle('is-shown', entry.isIntersecting));
        },
        { rootMargin: '-35% 0px -35% 0px' }
      ).observe(gallery);
    } else {
      rail.classList.add('is-shown');
    }
  }

  // On narrower screens the rail is a dock over the page (styles.css). It gets
  // out of the way while scrolling down and returns on the way back up, but
  // stays away from the first screen, which has its own buttons, and never
  // sits on top of a video's controls.
  if (rail) {
    const bars = Array.from(document.querySelectorAll('.pj-player-bar'));
    let lastY = window.scrollY || 0;
    rail.classList.add('is-tucked');
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY || 0;
        if (Math.abs(y - lastY) < 8) return;
        const h = window.innerHeight;
        const covers = () =>
          bars.some((bar) => {
            const box = bar.getBoundingClientRect();
            return box.bottom > h - 112 && box.top < h;
          });
        rail.classList.toggle('is-tucked', y > lastY || y < h * 0.4 || covers());
        lastY = y;
      },
      { passive: true }
    );
  }

  // "All projects" in the rail opens a side panel listing every project.
  // The link still points at work.html, so a new-tab click goes there.
  const drawer = document.getElementById('pj-drawer');
  const openers = Array.from(document.querySelectorAll('[data-drawer-open]'));
  if (drawer && openers.length) {
    const panel = drawer.querySelector('.pj-drawer-panel');
    const modal = document.getElementById('project-modal');
    const root = document.documentElement;
    let opener = null;
    let hideTimer = 0;

    const isOpen = () => drawer.classList.contains('is-open');
    const recheckCursor = () => window.dispatchEvent(new Event('cursor:recheck'));
    const setExpanded = (on) => openers.forEach((el) => el.setAttribute('aria-expanded', String(on)));

    const open = (from) => {
      window.clearTimeout(hideTimer);
      opener = from;
      drawer.hidden = false;
      void drawer.offsetWidth; // paint the closed state first so the slide runs
      drawer.classList.add('is-open');
      root.classList.add('pj-drawer-lock');
      setExpanded(true);
      // Focus the panel itself, so nothing inside looks pressed on open;
      // Tab then moves to the close button and the rows.
      panel.focus({ preventScroll: true });
      recheckCursor();
    };

    const close = () => {
      if (!isOpen()) return;
      drawer.classList.remove('is-open');
      root.classList.remove('pj-drawer-lock');
      setExpanded(false);
      if (opener) opener.focus({ preventScroll: true });
      recheckCursor();
      hideTimer = window.setTimeout(() => {
        drawer.hidden = true;
        recheckCursor();
      }, reduced ? 0 : 550);
    };

    openers.forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(el);
      });
    });

    // Capture phase, so this runs before script.js opens a preview pop-up.
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('[data-drawer-close]')) {
        close();
        return;
      }
      const row = e.target.closest('.pj-drawer-row');
      if (!row) return;
      if (row.getAttribute('aria-current') === 'page') {
        // Already on this project: just close the panel.
        e.preventDefault();
        close();
      } else if (row.hasAttribute('data-project-trigger')) {
        // Projects without a page open the preview pop-up; closing first puts
        // focus back on the rail, which is where the pop-up returns it.
        close();
      }
    }, true);

    // Escape closes the panel and Tab stays inside it, unless a pop-up
    // opened from the panel is on top (it handles its own keys).
    window.addEventListener('keydown', (e) => {
      if (!isOpen() || (modal && !modal.hidden)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(panel.querySelectorAll('a[href], button:not([disabled])'));
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === panel || !panel.contains(at))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !panel.contains(at))) {
        e.preventDefault();
        first.focus();
      }
    }, true);
  }

  if (!panels.length) return;

  if (reduced || !canObserve) {
    panels.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    },
    // Any sliver counts: a share of the panel's height would leave tall panels
    // blank for a good part of a phone screen
    { rootMargin: '0px 0px -24px 0px', threshold: 0 }
  );

  panels.forEach((el) => observer.observe(el));
})();
