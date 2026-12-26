(() => {
  const PROJECT_DETAILS = {
    blocknads: {
      meta: 'UI DESIGN • 2025',
      title: 'BLOCKNADS WEBSITE',
      image: 'assets/spotlight-blocknads.webp?v=cf21d2ab',
      description:
        'An expressive Web3 community & NFT experience built around exclusivity, exploration, and defiance — featuring bold editorial typography, high-contrast character art, and streamlined minting flows.'
    },
    fastlane: {
      meta: 'UI/UX DESIGN • 2025',
      title: 'FASTLANE WEBSITE',
      image: 'assets/spotlight-fastlane.jpg?v=b18bcb84',
      description:
        'A complete redesign of the Fastlane experience, the MEV and atomic execution layer for Monad: streamlined interfaces, optimized flows, and a bold new visual direction.',
      link: 'https://fastlane-sh-monad-bl3w.vercel.app/'
    },
    lovethyherb: {
      meta: 'BRAND DESIGNER • 2021',
      title: 'LOVETHYHERB PACKAGING',
      image: 'assets/spotlight-lovethyherb.jpg?v=83f12940',
      description:
        'Tea canister packaging for Lovethyherb, hand packaged in Palmetto, Florida: an arched botanical mark, a repeating vine pattern on the lid, and a deep green palette built to stand out on the shelf.'
    },
    // The projects below appear on the All projects page (work.html).
    auxo: {
      meta: 'UI DESIGN & BUILD • 2026',
      title: 'AUXO MARKETS WEBSITE',
      image: 'assets/work/auxo.jpg?v=28f78b3d',
      description:
        'The interface for a meme-token launchpad on Arc, Circle’s USDC blockchain: launch a token in about a minute, then browse and trade with every price shown in dollars. Designed, then built in Next.js for Arc’s test network.'
    },
    beradrome: {
      meta: 'PRODUCT DESIGN • 2023–25',
      title: 'BERADROME WEBSITE',
      image: 'assets/work/beradrome.jpg?v=e9e28108',
      description:
        'A full redesign of the Beradrome dApp, a native restaking and liquidity marketplace on Berachain: custom illustration assets, clearer interest rate displays and liquidation warnings, and a UI that makes complex DeFi simpler to use.'
    },
    swappex: {
      meta: 'UI DESIGN • 2023',
      title: 'SWAPPEX WEBSITE',
      image: 'assets/work/swappex.jpg?v=cb642d0d',
      description:
        'A peer-to-peer exchange for sending and receiving money between the U.S. and Africa: a currency converter right on the landing page, fees and live rates shown up front, and payouts to a bank account, mobile money or any payment method.'
    },
    'hg-lifestyle': {
      meta: 'BRAND & PACKAGING DESIGN • 2020',
      title: 'HG LIFESTYLE PACKAGING',
      image: 'assets/work/hg-lifestyle.jpg?v=315879df',
      description:
        'Packaging for HG Lifestyle Sleep, an essential oil made from plants: a dropper bottle label and its box in pale mint, with black botanical line drawings and a hand-lettered HG mark.'
    },
    belfort: {
      meta: 'BRAND IDENTITY • 2020',
      title: 'BELFORT STORES BRAND IDENTITY',
      image: 'assets/work/belfort.jpg?v=76e5e36a',
      description:
        'A letter b that works as a shopping cart, for a family-owned houseware store in Saint-Marc, Haiti: the logo, a smiling mascot, a tagline seal, and the bags, boxes, tags and signs that carry them.'
    }
  };

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  // Read a colour token from the active palette (set on <html> by the head script).
  function paletteColor(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  // '#rrggbb' + alpha -> 'rgba(r, g, b, a)' for canvas drawing.
  function withAlpha(hex, alpha) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  /* ==========================================================================
     0. Hero Landing Intro Preloader Engine
        - Mode "dots": Buttermax liquid metaball dot-matrix -> curtain wipe ->
                       tilted hero card & sweeping carousel entrance
        - Mode "greetings": Figma loader frames (Nǐ hǎo / Bonjour cycling +
                            4-stage scaling box -> FLIP morph into hero card)
     ========================================================================== */
  const introOverlay = document.getElementById('intro-overlay');
  const dotsWrap = document.getElementById('intro-dots-wrap');
  const gooCanvas = document.getElementById('intro-dots-goo');
  const crispCanvas = document.getElementById('intro-dots-crisp');
  const greetingsStage = document.getElementById('intro-greetings-stage');
  const greetingTopEl = document.getElementById('intro-greeting-top');
  const greetingBottomEl = document.getElementById('intro-greeting-bottom');
  const morphBoxEl = document.getElementById('intro-morph-box');
  const morphVideoEl = document.getElementById('intro-morph-video');
  const reticleEl = document.getElementById('intro-reticle');
  const dimReadoutEl = document.getElementById('intro-dim-readout');
  const pctReadoutEl = document.getElementById('intro-pct-readout');
  const heroVideoEl = document.getElementById('hero-showreel-video');
  const heroCardEntranceEl = document.querySelector('.hero-card-entrance');
  const heroCardEl = document.querySelector('.hero-portrait-card');

  let activeIntroMode = 'greetings';
  let cardExpandEnabled = true;
  let isIntroPlaying = false;
  let introTimers = [];
  let introIntervals = [];
  let dotsRafId = 0;
  let greetingsRafId = 0;
  let introTickerBoost = 0;

  // Build circular 9x9 grid of dot nodes for Buttermax metaball preloader
  const DOT_NODES = [];
  for (let gy = -4; gy <= 4; gy++) {
    for (let gx = -4; gx <= 4; gx++) {
      const dist = Math.hypot(gx, gy);
      if (dist <= 4.18) {
        DOT_NODES.push({ gx, gy, dist });
      }
    }
  }

  function clearIntroTimers() {
    while (introTimers.length) {
      window.clearTimeout(introTimers.pop());
    }
    while (introIntervals.length) {
      window.clearInterval(introIntervals.pop());
    }
    if (dotsRafId) {
      window.cancelAnimationFrame(dotsRafId);
      dotsRafId = 0;
    }
    if (greetingsRafId) {
      window.cancelAnimationFrame(greetingsRafId);
      greetingsRafId = 0;
    }
  }

  function scheduleIntro(fn, delayMs) {
    const id = window.setTimeout(fn, delayMs);
    introTimers.push(id);
    return id;
  }

  function startDotsLoop() {
    if (!gooCanvas || !crispCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 460;
    if (gooCanvas.width !== size * dpr) {
      gooCanvas.width = size * dpr;
      gooCanvas.height = size * dpr;
      crispCanvas.width = size * dpr;
      crispCanvas.height = size * dpr;
    }
    const gooCtx = gooCanvas.getContext('2d');
    const crispCtx = crispCanvas.getContext('2d');
    const startTs = performance.now();
    const colAccent = paletteColor('--color-accent') || '#94d96c';
    const colLime = paletteColor('--color-lime') || '#bff000';
    const colSage = paletteColor('--color-sage') || '#618c48';
    const colCard = paletteColor('--color-hero-card') || '#f5f5f5';

    function drawFrame(now) {
      const t = (now - startTs) / 1000;
      gooCtx.save();
      crispCtx.save();
      gooCtx.scale(dpr, dpr);
      crispCtx.scale(dpr, dpr);
      gooCtx.clearRect(0, 0, size, size);
      crispCtx.clearRect(0, 0, size, size);

      const cx = size * 0.5;
      const cy = size * 0.5;
      const spacing = 40;
      // Smooth envelope build-up on initial 240ms
      const introEnv = clamp(t / 0.24, 0.45, 1);

      for (let i = 0; i < DOT_NODES.length; i++) {
        const n = DOT_NODES[i];
        const x = cx + n.gx * spacing;
        const y = cy + n.gy * spacing;

        // Sinuous diagonal + cross wave producing organic fused metaball ribbons
        const w1 = Math.sin((n.gx * 0.85 + n.gy * 0.65) - t * 4.8);
        const w2 = Math.cos((n.gx * 0.65 - n.gy * 0.95) + t * 3.4);
        const radial = Math.max(0, 1 - Math.pow(n.dist / 4.35, 1.65) * 0.72);
        const energy = clamp(((w1 * 0.55 + w2 * 0.45) * 0.5 + 0.5) * radial * introEnv, 0, 1);
        const swell = Math.pow(energy, 1.12);

        // Gooey layer: swollen adjacent orbs fuse into orthogonal & diagonal liquid bridges
        const gooRadius = 5.5 + swell * 24.5;
        if (swell > 0.22) {
          gooCtx.beginPath();
          gooCtx.arc(x, y, gooRadius, 0, Math.PI * 2);
          gooCtx.fillStyle = swell > 0.56 ? colLime : colAccent;
          gooCtx.fill();
        }

        // Crisp overlay layer: outer ring halo + sharp core node dots
        if (swell > 0.34) {
          crispCtx.beginPath();
          crispCtx.arc(x, y, gooRadius * 0.58, 0, Math.PI * 2);
          crispCtx.fillStyle = withAlpha(colCard, 0.36);
          crispCtx.fill();
        } else {
          const idleR = 2.2 + energy * 3.4;
          crispCtx.beginPath();
          crispCtx.arc(x, y, idleR + 2.4, 0, Math.PI * 2);
          crispCtx.strokeStyle = withAlpha(colAccent, (0.22 + energy * 0.45).toFixed(2));
          crispCtx.lineWidth = 1.3;
          crispCtx.stroke();

          crispCtx.beginPath();
          crispCtx.arc(x, y, idleR, 0, Math.PI * 2);
          crispCtx.fillStyle = energy > 0.25 ? colAccent : colSage;
          crispCtx.fill();
        }
      }

      gooCtx.restore();
      crispCtx.restore();
      dotsRafId = window.requestAnimationFrame(drawFrame);
    }

    dotsRafId = window.requestAnimationFrame(drawFrame);
  }

  // All 8 unique greeting variants combined from 7001:6822 & 7001:6817,
  // ordered so Top starts on "Nǐ hǎo" and Bottom starts on "Bonjour" (frame 7001:6809)
  // and both rows cycle through every single greeting out of sync.
  const TOP_GREETINGS = [
    'Nǐ hǎo',
    'Konnichiwa',
    'Guten Tag',
    'Ciao',
    'Bonjour',
    'Olá',
    'Namaste',
    'Hello Hello'
  ];

  const BOTTOM_GREETINGS = [
    'Bonjour',
    'Olá',
    'Namaste',
    'Nǐ hǎo',
    'Konnichiwa',
    'Guten Tag',
    'Ciao',
    'Hello Hello'
  ];

  // 5 progressive multi-ratio loader frames bridging organically from Figma's
  // 272 × 218 (5:4) stamp through 7:5, 3:2, 16:10, and 16:9 pre-launch (760 × 442)
  // before docking seamlessly into the 1024 × 572 (16:9) hero stage.
  const PLACEHOLDER_SIZES = [
    { w: 272, h: 218, zoom: 1.24 },
    { w: 380, h: 276, zoom: 1.18 },
    { w: 480, h: 332, zoom: 1.13 },
    { w: 612, h: 386, zoom: 1.08 },
    { w: 760, h: 442, zoom: 1.03 }
  ];

  // The greetings' sideways drift is sized for a 1440px screen; scale it with
  // the screen width so the words stay centred on phones.
  function greetingDriftScale() {
    return clamp((window.innerWidth || 1440) / 1440, 0.25, 1);
  }

  function applyPlaceholderSize(sizeObj) {
    if (!morphBoxEl) return;
    const vw = window.innerWidth || 1440;
    const maxW = vw - 44;
    const ratio = sizeObj.w > maxW ? maxW / sizeObj.w : 1;
    const w = sizeObj.w * ratio;
    const h = sizeObj.h * ratio;

    morphBoxEl.style.left = '50%';
    morphBoxEl.style.top = '50%';
    morphBoxEl.style.width = `${w.toFixed(1)}px`;
    morphBoxEl.style.height = `${h.toFixed(1)}px`;

    if (morphVideoEl) {
      morphVideoEl.style.setProperty('--vid-zoom', String(sizeObj.zoom || 1));
    }

    if (reticleEl) {
      reticleEl.style.left = '50%';
      reticleEl.style.top = '50%';
      reticleEl.style.width = `${w.toFixed(1)}px`;
      reticleEl.style.height = `${h.toFixed(1)}px`;
    }

    if (dimReadoutEl) {
      dimReadoutEl.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    }
  }

  function playIntro(mode) {
    if (!introOverlay) return;
    clearIntroTimers();
    activeIntroMode = mode;
    isIntroPlaying = true;

    // Reset scroll to top cleanly before playing intro
    targetScroll = 0;
    currentScroll = 0;
    window.scrollTo(0, 0);
    updateScene(0, 0);

    // Reset overlay & body classes
    document.body.dataset.introStyle = mode;
    document.body.classList.remove('intro-entering', 'intro-ready');
    document.body.classList.add('intro-pre');

    introOverlay.dataset.mode = mode;
    introOverlay.classList.remove('is-wiping', 'is-fading', 'is-done', 'is-blade', 'is-transparent');
    if (dotsWrap) dotsWrap.classList.remove('is-collapsing');
    if (greetingsStage) greetingsStage.classList.remove('is-splitting', 'is-transparent');
    if (morphBoxEl) morphBoxEl.classList.remove('is-handed-off');
    if (reticleEl) reticleEl.classList.remove('is-docking-hero');
    if (heroCardEntranceEl) {
      heroCardEntranceEl.style.transform = '';
      heroCardEntranceEl.style.opacity = '';
    }
    if (heroCardEl) {
      heroCardEl.style.borderRadius = '';
      heroCardEl.style.transition = '';
    }
    if (greetingTopEl) greetingTopEl.style.setProperty('--gx', `${(42 * greetingDriftScale()).toFixed(1)}px`);
    if (greetingBottomEl) greetingBottomEl.style.setProperty('--gx', `${(-42 * greetingDriftScale()).toFixed(1)}px`);

    // Force style flush so transitions trigger reliably on replay
    void introOverlay.offsetWidth;

    // Sync & ensure autoplay on showreel videos
    if (morphVideoEl) {
      morphVideoEl.currentTime = 0;
      morphVideoEl.play().catch(() => {});
    }
    if (heroVideoEl) {
      heroVideoEl.currentTime = 0;
      heroVideoEl.play().catch(() => {});
    }

    if (mode === 'dots') {
      startDotsLoop();

      // Beat 1 -> Accent curtain blade & dot-matrix implode
      scheduleIntro(() => {
        introOverlay.classList.add('is-blade');
        if (dotsWrap) dotsWrap.classList.add('is-collapsing');
      }, 1350);

      // Beat 2 -> Curtain wipe open + tilted hero card & sweeping carousel entrance
      scheduleIntro(() => {
        introOverlay.classList.add('is-wiping');
        document.body.classList.remove('intro-pre');
        document.body.classList.add('intro-entering');
      }, 1520);

      // Cleanup & unlock scroll
      scheduleIntro(() => {
        if (dotsRafId) {
          window.cancelAnimationFrame(dotsRafId);
          dotsRafId = 0;
        }
        introOverlay.classList.add('is-done');
        document.body.classList.remove('intro-entering');
        document.body.classList.add('intro-ready');
        isIntroPlaying = false;
      }, 2440);
    } else {
      // Mode B: Creative Architectural Greetings Loader -> Overlapping FLIP Flow into Hero
      const morphAtMs = 1600;
      const introStartTs = performance.now();
      let topIdx = 0;
      let bottomIdx = 0;

      if (greetingTopEl) greetingTopEl.textContent = TOP_GREETINGS[0];
      if (greetingBottomEl) greetingBottomEl.textContent = BOTTOM_GREETINGS[0];
      if (pctReadoutEl) pctReadoutEl.textContent = '00%';
      applyPlaceholderSize(PLACEHOLDER_SIZES[0]);

      // Schedule the 5 progressive frame expansions across 0..1600ms
      const stepDur = Math.floor(morphAtMs / PLACEHOLDER_SIZES.length);
      for (let sIdx = 1; sIdx < PLACEHOLDER_SIZES.length; sIdx++) {
        scheduleIntro(() => {
          applyPlaceholderSize(PLACEHOLDER_SIZES[sIdx]);
        }, sIdx * stepDur);
      }

      // Smooth RAF loop for counter-drifting kinetic greetings & live 00% -> 100% telemetry
      function tickGreetingsProgress(now) {
        const elapsed = now - introStartTs;
        const p = clamp(elapsed / morphAtMs, 0, 1);
        const eased = 1 - Math.pow(1 - p, 1.6);

        // Counter-directional horizontal drift preparing eye for hero marquee
        // (+44px -> -60px on top, mirrored on the bottom; scaled down on narrow screens)
        const drift = (44 - eased * 104) * greetingDriftScale();
        if (greetingTopEl) greetingTopEl.style.setProperty('--gx', `${drift.toFixed(1)}px`);
        if (greetingBottomEl) greetingBottomEl.style.setProperty('--gx', `${(-drift).toFixed(1)}px`);

        if (pctReadoutEl) {
          const pctNum = Math.min(100, Math.round(p * 100));
          pctReadoutEl.textContent = `${String(pctNum).padStart(2, '0')}%`;
        }

        if (p < 1) {
          greetingsRafId = window.requestAnimationFrame(tickGreetingsProgress);
        } else {
          greetingsRafId = 0;
        }
      }
      greetingsRafId = window.requestAnimationFrame(tickGreetingsProgress);

      // Top ticks every 130ms across all 8 greetings
      const topIntervalId = window.setInterval(() => {
        topIdx = (topIdx + 1) % TOP_GREETINGS.length;
        if (greetingTopEl) greetingTopEl.textContent = TOP_GREETINGS[topIdx];
      }, 130);
      introIntervals.push(topIntervalId);

      // Bottom starts offset by 65ms (half-beat out of sync!) & ticks every 118ms across all 8 greetings
      scheduleIntro(() => {
        bottomIdx = (bottomIdx + 1) % BOTTOM_GREETINGS.length;
        if (greetingBottomEl) greetingBottomEl.textContent = BOTTOM_GREETINGS[bottomIdx];

        const bottomIntervalId = window.setInterval(() => {
          bottomIdx = (bottomIdx + 1) % BOTTOM_GREETINGS.length;
          if (greetingBottomEl) greetingBottomEl.textContent = BOTTOM_GREETINGS[bottomIdx];
        }, 118);
        introIntervals.push(bottomIntervalId);
      }, 65);

      // At 1600ms (100%): Seamless Mid-Flight FLIP Handoff directly onto the real
      // .hero-portrait-card while greetings part off-screen, reticle docks & dissolves,
      // and the real hero carousel sweeps across BEHIND the expanding showreel!
      scheduleIntro(() => {
        while (introIntervals.length) {
          window.clearInterval(introIntervals.pop());
        }
        if (pctReadoutEl) pctReadoutEl.textContent = '100%';

        // Sync showreel video playback timestamp down to the frame
        if (morphVideoEl && heroVideoEl && !Number.isNaN(morphVideoEl.currentTime)) {
          try {
            if (Math.abs(heroVideoEl.currentTime - morphVideoEl.currentTime) > 0.03) {
              heroVideoEl.currentTime = morphVideoEl.currentTime;
            }
            heroVideoEl.play().catch(() => {});
          } catch {}
        }

        if (morphBoxEl && heroCardEl && heroCardEntranceEl) {
          const morphRect = morphBoxEl.getBoundingClientRect();
          const heroRect = heroCardEl.getBoundingClientRect();

          const dx = (morphRect.left + morphRect.width * 0.5) - (heroRect.left + heroRect.width * 0.5);
          const dy = (morphRect.top + morphRect.height * 0.5) - (heroRect.top + heroRect.height * 0.5);
          const sx = heroRect.width > 0 ? morphRect.width / heroRect.width : 1;
          const sy = heroRect.height > 0 ? morphRect.height / heroRect.height : 1;

          // Position real hero card at exact loader box bounds (transition: none while intro-pre)
          // and inverse-scale border-radius so 16px rounded corners stay optically constant mid-flight
          heroCardEntranceEl.style.opacity = '1';
          heroCardEntranceEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
          heroCardEl.style.transition = 'none';
          heroCardEl.style.borderRadius = `${(16 / Math.max(0.1, sx)).toFixed(2)}px / ${(16 / Math.max(0.1, sy)).toFixed(2)}px`;
          void heroCardEntranceEl.offsetWidth;

          // Expand & dissolve architectural reticle onto hero card bounds
          if (reticleEl) {
            if (dimReadoutEl) {
              dimReadoutEl.textContent = `${Math.round(heroRect.width)} × ${Math.round(heroRect.height)}`;
            }
            reticleEl.classList.add('is-docking-hero');
            reticleEl.style.left = `${(heroRect.left + heroRect.width * 0.5).toFixed(1)}px`;
            reticleEl.style.top = `${(heroRect.top + heroRect.height * 0.5).toFixed(1)}px`;
            reticleEl.style.width = `${heroRect.width.toFixed(1)}px`;
            reticleEl.style.height = `${heroRect.height.toFixed(1)}px`;
          }
        }

        // Hide loader video box, clear overlay background, part greetings, and release hero FLIP glide
        if (morphBoxEl) morphBoxEl.classList.add('is-handed-off');
        if (morphVideoEl) morphVideoEl.pause();
        if (greetingsStage) greetingsStage.classList.add('is-splitting', 'is-transparent');
        introOverlay.classList.add('is-transparent');

        document.body.classList.remove('intro-pre');
        document.body.classList.add('intro-entering');

        if (heroCardEntranceEl) {
          heroCardEntranceEl.style.opacity = '';
          heroCardEntranceEl.style.transform = '';
        }
        if (heroCardEl) {
          heroCardEl.style.transition = 'border-radius 0.94s cubic-bezier(0.16, 1, 0.3, 1)';
          heroCardEl.style.borderRadius = '';
        }

        // Give the hero carousel a smooth initial kinetic velocity burst that coasts into 1.0x
        const boostStart = performance.now();
        function decayBoost(ts) {
          const bt = clamp((ts - boostStart) / 950, 0, 1);
          introTickerBoost = (1 - Math.pow(bt, 0.55)) * 2.4;
          updateScene(window.scrollY || 0, smoothedVelocity);
          if (bt < 1) {
            window.requestAnimationFrame(decayBoost);
          } else {
            introTickerBoost = 0;
            updateScene(window.scrollY || 0, smoothedVelocity);
          }
        }
        window.requestAnimationFrame(decayBoost);
      }, morphAtMs);

      scheduleIntro(() => {
        introOverlay.classList.add('is-done');
        document.body.classList.remove('intro-entering');
        document.body.classList.add('intro-ready');
        if (heroCardEl) {
          heroCardEl.style.transition = '';
        }
        isIntroPlaying = false;
      }, morphAtMs + 960);
    }
  }

  /* ==========================================================================
     1. Word-by-Word Bio Tokenizer
     ========================================================================== */
  const bioCopyEl = document.querySelector('.bio-copy');
  const bioWords = [];

  document.querySelectorAll('.bio-phrase').forEach((phraseEl) => {
    const tokens = (phraseEl.textContent || '').split(/(\s+)/);
    phraseEl.textContent = '';
    tokens.forEach((token) => {
      if (!token) return;
      if (/^\s+$/.test(token)) {
        phraseEl.appendChild(document.createTextNode(token));
      } else {
        const span = document.createElement('span');
        span.className = 'bio-word';
        span.textContent = token;
        phraseEl.appendChild(span);
        bioWords.push(span);
      }
    });
  });

  const wordValues = new Float32Array(bioWords.length).fill(-1);

  /* ==========================================================================
     2. Parallax Targets Across the Entire Page
     ========================================================================== */
  const heroTickerClipEl = document.querySelector('.hero-ticker-clip');
  const footerStripEl = document.querySelector('.footer-wordmark-strip');
  const marqueeTracks = Array.from(document.querySelectorAll('.marquee-track'));
  const footerStripSet = footerStripEl ? Array.from(footerStripEl.children) : [];
  let footerStripSides = 0;

  // The Figma strip has 29 marks (about 2,040px wide), which runs out on wide
  // screens. Repeat the whole sequence on both sides, as many times as needed,
  // so the strip always passes both edges, even at the ends of its scroll drift.
  function fillFooterStrip() {
    if (!footerStripEl || !footerStripSet.length) return;
    const setWidth = footerStripSet.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0);
    if (!setWidth) return;
    const clipWidth = footerStripEl.parentElement.clientWidth || window.innerWidth;
    const needed = clipWidth + 2 * 132 + 80; // max drift is 110px x 1.2 on each side
    const sides = Math.max(0, Math.ceil((needed - setWidth) / 2 / setWidth));
    if (sides === footerStripSides) return;
    footerStripSides = sides;
    const copies = () => footerStripSet.map((el) => el.cloneNode(true));
    const before = [];
    const after = [];
    for (let i = 0; i < sides; i++) {
      before.push(...copies());
      after.push(...copies());
    }
    footerStripEl.replaceChildren(...before, ...footerStripSet, ...after);
  }

  fillFooterStrip();

  // Each marquee band loops two identical groups. If one group is narrower
  // than the screen (very wide monitors, or zoomed out), a gap shows at the end
  // of each loop. Repeat the group's contents until it covers the screen, and
  // stretch the duration to match so the scrolling speed stays the same.
  const marqueeFills = marqueeTracks.map((track) => ({
    track,
    groups: Array.from(track.querySelectorAll('.marquee-group')),
    base: Array.from((track.querySelector('.marquee-group') || track).childNodes).map((n) => n.cloneNode(true)),
    reps: 1
  }));

  function parseSeconds(value) {
    const v = parseFloat(value);
    if (Number.isNaN(v)) return 0;
    return value.trim().endsWith('ms') ? v / 1000 : v;
  }

  function fillMarquees() {
    marqueeFills.forEach((m) => {
      if (!m.groups.length || !m.base.length) return;
      const groupWidth = m.groups[0].getBoundingClientRect().width / m.reps;
      const clipWidth = m.track.parentElement ? m.track.parentElement.clientWidth : window.innerWidth;
      if (!groupWidth || !clipWidth) return;
      const reps = Math.max(1, Math.ceil((clipWidth + 40) / groupWidth));
      if (reps === m.reps) return;
      m.reps = reps;
      m.groups.forEach((group) => {
        const nodes = [];
        for (let i = 0; i < reps; i++) nodes.push(...m.base.map((n) => n.cloneNode(true)));
        group.replaceChildren(...nodes);
      });
      m.track.style.removeProperty('--marquee-duration');
      if (reps > 1) {
        const baseSeconds = parseSeconds(getComputedStyle(m.track).getPropertyValue('--marquee-duration'));
        if (baseSeconds) m.track.style.setProperty('--marquee-duration', `${(baseSeconds * reps).toFixed(2)}s`);
      }
    });
  }

  fillMarquees();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fillMarquees);
  const workCards = Array.from(document.querySelectorAll('.work-card'));
  let workPins = null; // sticky top of each card, measured lazily (reset on resize)

  // Hero sizes come from the stylesheet, which fits the card to the screen's
  // shape; measured on the first scroll and again after a resize.
  const heroStackQuery = window.matchMedia('(orientation: portrait)');
  let heroFit = null;

  function measureHero(containerW) {
    const width = heroCardEl.offsetWidth || Math.min(1024, containerW);
    const height = heroCardEl.offsetHeight || width * (572 / 1024);
    // Free space under the card before the bio starts
    const about = document.getElementById('about');
    const entrance = heroCardEntranceEl || heroCardEl;
    const room = about
      ? about.getBoundingClientRect().top - entrance.getBoundingClientRect().bottom
      : Infinity;
    return { width, height, room, stacked: heroStackQuery.matches };
  }

  const parallaxItems = [
    ...Array.from(document.querySelectorAll('.resume-cta-row')).map((el) => ({
      el,
      ref: el,
      amplitude: 22
    })),
    ...Array.from(document.querySelectorAll('.all-projects-row')).map((el) => ({
      el,
      ref: el,
      amplitude: 20
    })),
    ...Array.from(document.querySelectorAll('.intro-top-row')).map((el) => ({
      el,
      ref: el,
      amplitude: 18
    })),
    ...Array.from(document.querySelectorAll('.book-intro-cta')).map((el) => ({
      el,
      ref: el,
      amplitude: 20
    })),
    ...Array.from(document.querySelectorAll('.footer-nav-grid')).map((el) => ({
      el,
      ref: el,
      amplitude: 20
    }))
  ];

  /* ==========================================================================
     3. Soft Inertial Smooth Scroll Engine + Hero Card Expansion & Parallax
     ========================================================================== */
  const modal = document.getElementById('project-modal');
  let targetScroll = window.scrollY || 0;
  let currentScroll = targetScroll;
  let isSmoothing = false;
  let lastFrameTime = performance.now();
  let smoothedVelocity = 0;

  function getMaxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  // While a pop-up or the project list panel is open, the wheel scrolls it
  // natively instead of moving the page behind.
  function isModalOpen() {
    return Boolean(modal && !modal.hidden) ||
      document.body.classList.contains('booking-open') ||
      document.documentElement.classList.contains('pj-drawer-lock') ||
      document.documentElement.classList.contains('pj-expand-lock');
  }

  function updateScene(scrollY, velocity) {
    const viewportH = window.innerHeight || 900;
    const viewportW = window.innerWidth || 1440;
    const scaleFactor = viewportW <= 640 ? 0.45 : viewportW <= 1024 ? 0.72 : 1;

    // A. Hero depth separation + Uniform Scroll-Driven Card Expansion (distortion-free for video)
    if (heroCardEl) {
      const baseRadius = 16;
      if (cardExpandEnabled && scrollY > 0) {
        const p = clamp(scrollY / 420, 0, 1);
        const eased = 1 - Math.pow(1 - p, 2.4);
        const gutter = viewportW <= 640 ? 20 : viewportW < 1400 ? clamp(viewportW * 0.0444, 24, 64) : 64;
        const containerW = Math.min(1312, Math.max(280, viewportW - gutter * 2));
        if (!heroFit) heroFit = measureHero(containerW);
        const baseW = heroFit.width;
        const maxScale = baseW > 0 ? Math.max(1, containerW / baseW) : 1;

        const s = 1 + (maxScale - 1) * eased;
        const radius = baseRadius + (26 - baseRadius) * eased;
        // With the ticker underneath (upright screens) the card holds still;
        // elsewhere it drifts down, stopping short of the bio.
        const grown = (heroFit.height * (s - 1)) / 2;
        const cardY = heroFit.stacked
          ? 0
          : Math.max(0, Math.min(185 * scaleFactor, scrollY * 0.24 * scaleFactor, heroFit.room - grown - 40));

        heroCardEl.style.setProperty('--py', `${cardY.toFixed(2)}px`);
        heroCardEl.style.setProperty('--s', s.toFixed(4));
        heroCardEl.style.setProperty('--card-radius', `${radius.toFixed(1)}px`);
      } else {
        const cardY = Math.min(140, scrollY * 0.16) * scaleFactor;
        heroCardEl.style.setProperty('--py', `${cardY.toFixed(2)}px`);
        heroCardEl.style.setProperty('--s', '1');
        heroCardEl.style.setProperty('--card-radius', `${baseRadius}px`);
      }
    }

    if (heroTickerClipEl) {
      const tickerY = heroStackQuery.matches ? 0 : -Math.min(70, scrollY * 0.065) * scaleFactor;
      heroTickerClipEl.style.setProperty('--py', `${tickerY.toFixed(2)}px`);
    }

    // B. Word-by-word Bio illumination
    if (bioCopyEl && bioWords.length > 0) {
      if (scrollY <= 2) {
        for (let i = 0; i < bioWords.length; i++) {
          if (wordValues[i] !== 0) {
            wordValues[i] = 0;
            bioWords[i].style.setProperty('--w', '0%');
          }
        }
      } else {
        const bioRect = bioCopyEl.getBoundingClientRect();
        const startTop = viewportH * 0.80;
        const endBottom = viewportH * 0.54;
        const totalTravel = Math.max(1, bioRect.height + (startTop - endBottom));
        const progress = clamp((startTop - bioRect.top) / totalTravel, 0, 1);

        const feather = 2.4;
        const cursor = progress * (bioWords.length + feather);

        for (let i = 0; i < bioWords.length; i++) {
          const w = clamp((cursor - i) / feather, 0, 1);
          const pct = Math.round(w * 100);
          if (wordValues[i] !== pct) {
            wordValues[i] = pct;
            bioWords[i].style.setProperty('--w', `${pct}%`);
          }
        }
      }
    }

    // C. Viewport-relative vertical parallax across sections & masked showcase frames
    const halfView = viewportH * 0.5;
    for (let i = 0; i < parallaxItems.length; i++) {
      const item = parallaxItems[i];
      const rect = item.ref.getBoundingClientRect();
      if (rect.bottom < -300 || rect.top > viewportH + 300) continue;

      const elCenter = rect.top + rect.height * 0.5;
      const norm = clamp((elCenter - halfView) / viewportH, -1.2, 1.2);
      const offset = norm * item.amplitude * scaleFactor;
      item.el.style.setProperty('--py', `${offset.toFixed(2)}px`);
    }

    // D. Footer 29-wordmark ribbon horizontal counter-drift
    if (footerStripEl) {
      const stripRect = footerStripEl.getBoundingClientRect();
      if (stripRect.bottom > -200 && stripRect.top < viewportH + 200) {
        const norm = clamp((halfView - (stripRect.top + stripRect.height * 0.5)) / viewportH, -1.2, 1.2);
        const shiftX = norm * 110 * scaleFactor;
        footerStripEl.style.setProperty('--px', `${shiftX.toFixed(2)}px`);
      }
    }

    // F. Selected Work deck: as the next card slides up over a pinned card,
    //    the pinned one shrinks to 94% and darkens.
    if (workCards.length) {
      if (!workPins) {
        workPins = workCards.map((card) => {
          const cs = getComputedStyle(card);
          return cs.position === 'sticky' ? parseFloat(cs.top) || 0 : null;
        });
      }
      const tops = workCards.map((card) => card.getBoundingClientRect().top);
      for (let i = 0; i < workCards.length; i++) {
        const pin = workPins[i];
        if (pin === null) continue;
        let f = 0;
        if (i < workCards.length - 1) {
          f = clamp(1 - (tops[i + 1] - pin) / Math.max(1, viewportH - pin), 0, 1);
        }
        workCards[i].style.transform = f > 0 ? `scale(${(1 - f * 0.06).toFixed(4)})` : '';
        workCards[i].style.setProperty('--dim', (f * 0.14).toFixed(3));
      }
    }

    // E. Subtle scroll-velocity + intro-launch boost on all 3 horizontal carousels
    const rateBoost = 1 + introTickerBoost + Math.min(2.8, Math.abs(velocity) * 0.0022);
    for (let i = 0; i < marqueeTracks.length; i++) {
      const anims = marqueeTracks[i].getAnimations ? marqueeTracks[i].getAnimations() : [];
      for (let j = 0; j < anims.length; j++) {
        anims[j].playbackRate = rateBoost;
      }
    }
  }

  function tickSmoothScroll(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    targetScroll = clamp(targetScroll, 0, getMaxScroll());

    const damp = 1 - Math.exp(-7.5 * dt);
    const prevScroll = currentScroll;
    const diff = targetScroll - currentScroll;

    if (Math.abs(diff) > 0.15) {
      currentScroll += diff * damp;
      window.scrollTo(0, currentScroll);
      const instantVelocity = (currentScroll - prevScroll) / dt;
      smoothedVelocity += (instantVelocity - smoothedVelocity) * 0.25;
      updateScene(currentScroll, smoothedVelocity);
      window.requestAnimationFrame(tickSmoothScroll);
    } else {
      currentScroll = targetScroll;
      window.scrollTo(0, currentScroll);
      smoothedVelocity *= 0.5;
      updateScene(currentScroll, 0);
      isSmoothing = false;
    }
  }

  function startSmoothLoop() {
    if (!isSmoothing) {
      isSmoothing = true;
      lastFrameTime = performance.now();
      window.requestAnimationFrame(tickSmoothScroll);
    }
  }

  function smoothScrollTo(destY) {
    if (isIntroPlaying) return;
    if (!isSmoothing) {
      currentScroll = window.scrollY || 0;
    }
    targetScroll = clamp(destY, 0, getMaxScroll());
    startSmoothLoop();
  }

  window.addEventListener(
    'wheel',
    (e) => {
      if (isModalOpen() || e.ctrlKey || e.metaKey) return;
      if (isIntroPlaying) {
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaY) < 2) return;

      e.preventDefault();

      let delta = e.deltaY;
      if (e.deltaMode === 1) {
        delta *= 36;
      } else if (e.deltaMode === 2) {
        delta *= window.innerHeight * 0.85;
      }

      if (!isSmoothing) {
        currentScroll = window.scrollY || 0;
        targetScroll = currentScroll;
      }

      targetScroll = clamp(targetScroll + delta * 0.95, 0, getMaxScroll());
      startSmoothLoop();
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if (isModalOpen() || isIntroPlaying) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) {
      return;
    }

    const vh = window.innerHeight || 900;
    let step = null;

    if (e.key === 'ArrowDown') step = 120;
    else if (e.key === 'ArrowUp') step = -120;
    else if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) step = vh * 0.82;
    else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) step = -vh * 0.82;
    else if (e.key === 'Home') {
      e.preventDefault();
      smoothScrollTo(0);
      return;
    } else if (e.key === 'End') {
      e.preventDefault();
      smoothScrollTo(getMaxScroll());
      return;
    }

    if (step !== null && !(e.key === ' ' && (tag === 'button' || tag === 'a'))) {
      e.preventDefault();
      if (!isSmoothing) {
        currentScroll = window.scrollY || 0;
        targetScroll = currentScroll;
      }
      smoothScrollTo(targetScroll + step);
    }
  });

  window.addEventListener(
    'scroll',
    () => {
      if (isIntroPlaying) return;
      const nativeY = window.scrollY || window.pageYOffset || 0;
      if (!isSmoothing) {
        currentScroll = nativeY;
        targetScroll = nativeY;
        updateScene(nativeY, 0);
      } else if (Math.abs(nativeY - currentScroll) > 60) {
        currentScroll = nativeY;
        targetScroll = nativeY;
        updateScene(nativeY, 0);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    () => {
      workPins = null;
      heroFit = null;
      fillFooterStrip();
      fillMarquees();
      targetScroll = clamp(targetScroll, 0, getMaxScroll());
      updateScene(window.scrollY || 0, 0);
    },
    { passive: true }
  );

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    if (anchor.hasAttribute('data-action')) return;
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const targetEl = document.querySelector(hash);
      if (!targetEl) return;
      e.preventDefault();
      const dest = hash === '#home' || hash === '#top' ? 0 : targetEl.getBoundingClientRect().top + (window.scrollY || 0) - 32;
      smoothScrollTo(dest);
    });
  });

  /* ==========================================================================
     4. Intro Preview Lab Switcher Wiring
     ========================================================================== */
  const replayBtn = document.getElementById('lab-replay-btn');
  const modeButtons = Array.from(document.querySelectorAll('[data-lab-mode]'));
  const expandToggleBtn = document.getElementById('lab-expand-toggle');

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.getAttribute('data-lab-mode') || 'dots';
      modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      playIntro(nextMode);
    });
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      playIntro(activeIntroMode);
    });
  }

  if (expandToggleBtn) {
    expandToggleBtn.addEventListener('click', () => {
      cardExpandEnabled = !cardExpandEnabled;
      expandToggleBtn.classList.toggle('is-active', cardExpandEnabled);
      expandToggleBtn.setAttribute('aria-pressed', String(cardExpandEnabled));
      expandToggleBtn.textContent = cardExpandEnabled ? 'Card Expand: On' : 'Card Expand: Off';
      updateScene(window.scrollY || 0, 0);
    });
  }

  const labBarEl = document.getElementById('intro-lab-bar');
  const labCloseBtn = document.getElementById('lab-close-btn');
  if (labBarEl && new URLSearchParams(window.location.search).has('lab')) {
    labBarEl.hidden = false;
  }
  if (labCloseBtn && labBarEl) {
    labCloseBtn.addEventListener('click', () => {
      labBarEl.hidden = true;
    });
  }

  // Initial render pass & kick off hero landing intro animation
  updateScene(window.scrollY || 0, 0);
  if ((window.scrollY || 0) < 40) {
    playIntro('greetings');
  } else {
    if (introOverlay) introOverlay.classList.add('is-done');
    document.body.classList.add('intro-ready');
  }

  /* ==========================================================================
     5. Toast & Interactive Case Study Modal
     ========================================================================== */
  const toastEl = document.getElementById('site-toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  /* ==========================================================================
     6. Custom Cursor: spring trail + wiping label (modelled on mschristensen.com)
        Mouse devices only. The system cursor is replaced by a black arrow
        with a white outline and a "You" tag, locked to the mouse; the trail
        and its circle follow behind it. Over an embedded frame (which this
        page can't track) everything hides and the system cursor returns.
        Opt in on any element with:
          data-cursor="text" data-cursor-text="View project"  -> label
          data-cursor="scaleup"                                -> big dot
          data-cursor="hide"                                   -> no trail
        Links and buttons hide the trail unless they say otherwise.
        The dot is locked to the pointer; only the tail trails behind it.
     ========================================================================== */
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointerEffectsOn = finePointerQuery.matches && !reducedMotionQuery.matches;
  const EASE_POWER3_OUT = 'cubic-bezier(0.215, 0.61, 0.355, 1)';
  const cursorApi = pointerEffectsOn ? createCursor() : null;

  function createCursor() {
    const canvas = document.createElement('canvas');
    canvas.className = 'cursor-trail';
    canvas.setAttribute('aria-hidden', 'true');
    const follow = document.createElement('div');
    follow.className = 'cursor-follow';
    follow.setAttribute('aria-hidden', 'true');
    const label = document.createElement('div');
    label.className = 'cursor-label';
    follow.appendChild(label);
    const pointer = document.createElement('div');
    pointer.className = 'cursor-pointer';
    pointer.setAttribute('aria-hidden', 'true');
    // Pointing hand for clickable things: the shapes are drawn once with a
    // white stroke, then again filled black on top, so only the outer edge
    // keeps the white outline. Thin white lines mark the fingers.
    const HAND_SHAPES =
      '<rect x="7.2" y="1.5" width="3.6" height="12" rx="1.8"/>' +
      '<rect x="10.8" y="7.4" width="3.4" height="7" rx="1.7"/>' +
      '<rect x="14.2" y="8.6" width="3.2" height="6" rx="1.6"/>' +
      '<rect x="17.4" y="10" width="2.8" height="5.4" rx="1.4"/>' +
      '<rect x="7.2" y="11.5" width="13" height="10" rx="4"/>' +
      '<rect x="3.2" y="9.8" width="3.6" height="8.5" rx="1.8" transform="rotate(-38 5 14.05)"/>';
    pointer.innerHTML =
      '<svg class="cursor-arrow" width="24" height="24" viewBox="0 0 24 24" focusable="false">' +
      '<path d="M5.5 3.2v16.6l4.4-4.2 2.9 6.5 3.1-1.3-2.8-6.4h5.9z" fill="#000" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>' +
      '</svg>' +
      '<svg class="cursor-hand" width="26" height="26" viewBox="-1 -1 26 26" focusable="false">' +
      `<g fill="#fff" stroke="#fff" stroke-width="2.2" stroke-linejoin="round">${HAND_SHAPES}</g>` +
      `<g fill="#000">${HAND_SHAPES}</g>` +
      '<path d="M10.8 9.6v3.6M14.2 10.6v3M17.4 11.8v2.4" stroke="#fff" stroke-width="0.9" stroke-linecap="round"/>' +
      '</svg>' +
      '<span class="cursor-you">You</span>';
    const pointerTag = pointer.querySelector('.cursor-you');
    document.body.append(canvas, follow, pointer);

    const ctx = canvas.getContext('2d');
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    let ink = paletteColor('--cursor-ink') || '#ffffff';
    // Restored by Back or Forward, the page may have changed palette (head script)
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) ink = paletteColor('--cursor-ink') || '#ffffff';
    });
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight / 2;
    const head = { x: startX, y: startY };
    const tail = Array.from({ length: isSafari ? 26 : 40 }, () => ({ x: startX, y: startY, vx: 0, vy: 0 }));

    let viewW = 0;
    let viewH = 0;
    // The dot's size animates on a fixed timeline (not a per-frame ease), so
    // it grows gently and snaps back quickly whatever the frame rate.
    const DOT_GROW_MS = 300;
    const DOT_SHRINK_MS = 160;
    let dotScale = 1;
    let dotScaleFrom = 1;
    let dotScaleTarget = 1;
    let dotScaleStart = 0;
    let mouseSeen = false;
    let lastMouseX = startX;
    let lastMouseY = startY;
    let velX = 0;
    let velY = 0;
    let swayX = 0;
    let swayY = 0;
    let swayR = 0;
    let mode = 'default';
    let labelOn = false;
    let labelLeft = false;
    let labelText = '';
    let labelAnims = [];
    let recheckQueued = false;
    let clickable = false;

    // Size the canvas to the viewport in CSS pixels, with a backing store at
    // the screen's pixel ratio. The CSS size must be set explicitly: a fixed
    // canvas otherwise displays at its backing-store size, which drifts the
    // trail away from the pointer at any zoom or display scaling but 100%.
    let canvasDpr = 0;

    function resize() {
      canvasDpr = window.devicePixelRatio || 1;
      const dpr = Math.min(canvasDpr, 2);
      viewW = document.documentElement.clientWidth || window.innerWidth;
      viewH = document.documentElement.clientHeight || window.innerHeight;
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      ctx.setTransform(canvas.width / viewW, 0, 0, canvas.height / viewH, 0, 0);
    }

    /* ---- label ---- */
    function hiddenClip() {
      return labelLeft ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
    }

    function stopLabelAnims() {
      labelAnims.forEach((a) => a.cancel());
      labelAnims = [];
    }

    function fillChars(text) {
      label.textContent = '';
      Array.from(text).forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'cursor-char';
        span.textContent = ch;
        label.appendChild(span);
      });
    }

    function charsIn(duration, delay) {
      Array.from(label.children).forEach((c, i) => {
        labelAnims.push(c.animate(
          [{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
          { duration, delay: delay + i * 16, easing: EASE_POWER3_OUT, fill: 'both' }
        ));
      });
    }

    function charsOut(duration) {
      return Array.from(label.children).map((c) => c.animate(
        [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-8px)', opacity: 0 }],
        { duration, easing: 'ease-in', fill: 'forwards' }
      ));
    }

    function showLabel(text) {
      if (labelOn && text === labelText) return;
      if (labelOn) {
        swapLabel(text);
        return;
      }
      labelOn = true;
      labelText = text;
      stopLabelAnims();
      fillChars(text);
      label.style.visibility = 'visible';
      labelAnims.push(label.animate(
        [{ clipPath: hiddenClip() }, { clipPath: 'inset(0% 0% 0% 0%)' }],
        { duration: 340, easing: EASE_POWER3_OUT, fill: 'forwards' }
      ));
      charsIn(320, 50);
    }

    function swapLabel(text) {
      labelText = text;
      stopLabelAnims();
      labelAnims.push(label.animate([{ clipPath: 'inset(0% 0% 0% 0%)' }], { duration: 1, fill: 'forwards' }));
      const outs = charsOut(160);
      labelAnims.push(...outs);
      outs[outs.length - 1].onfinish = () => {
        if (!labelOn || labelText !== text) return;
        fillChars(text);
        charsIn(260, 0);
      };
    }

    function hideLabel() {
      if (!labelOn) return;
      labelOn = false;
      labelText = '';
      stopLabelAnims();
      labelAnims.push(...charsOut(140));
      const clip = label.animate(
        [{ clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: hiddenClip() }],
        { duration: 200, easing: EASE_POWER3_OUT, fill: 'forwards' }
      );
      labelAnims.push(clip);
      clip.onfinish = () => {
        if (!labelOn) label.style.visibility = 'hidden';
      };
    }

    function setLabelSide(left) {
      if (left === labelLeft) return;
      labelLeft = left;
      label.classList.toggle('is-left', left);
      if (labelOn) {
        const text = labelText;
        labelOn = false;
        showLabel(text);
      }
    }

    // Sway: the label swings and tilts with pointer speed, then settles.
    function applySway() {
      const speed = Math.hypot(velX, velY);
      const k1 = clamp(speed / 8, 0, 1.65);
      const k2 = clamp(speed / 7, 0, 1.9);
      const side = labelLeft ? -1 : 1;
      let ox = clamp(side * 10 + side * 1.45 * velX * k1, -72, 72);
      let oy = clamp(0.95 * velY * k1, -48, 48);
      let rot = clamp(-1.25 * velY * k2, -34, 34);
      if (speed < 0.18) {
        ox = 0;
        oy = 0;
        rot = 0;
      }
      swayR += (rot - swayR) * 0.11;
      swayX += (ox - swayX) * 0.12;
      swayY += (oy - swayY) * 0.12;
      label.style.setProperty('--cc-ox', swayX.toFixed(3));
      label.style.setProperty('--cc-oy', swayY.toFixed(3));
      label.style.setProperty('--cc-r', swayR.toFixed(3));
    }

    /* ---- modes ---- */
    const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, summary';
    // Things a click does something on: these get the hand and "Click me".
    const CLICKABLE =
      'a[href], button:not([disabled]), [role="button"], [data-project-trigger], summary, select, ' +
      'input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], input[type="range"], ' +
      'label[for], [data-cursor-click]';

    function resolveTarget(target) {
      const el = target && target.closest ? target.closest(`[data-cursor], ${INTERACTIVE}`) : null;
      const canClick = !!(target && target.closest && target.closest(CLICKABLE));
      if (!el) return { mode: 'default', text: '', clickable: canClick };
      return {
        mode: el.getAttribute('data-cursor') || 'hide',
        text: el.getAttribute('data-cursor-text') || '',
        clickable: canClick
      };
    }

    // Arrow + "You" normally; pointing hand + "Click me" over clickable things.
    // The swap is instant both ways, like the system cursor.
    function setClickable(on) {
      if (on === clickable) return;
      clickable = on;
      pointer.classList.toggle('is-click', on);
      pointerTag.textContent = on ? 'Click me' : 'You';
    }

    function setMode(next) {
      mode = next.mode;
      document.body.classList.toggle('cursor-hide', mode === 'hide');
      setDotScale(mode === 'scaleup' ? 3 : 1);
      setClickable(!!next.clickable);
      // The tag steps aside while a label like "View project" shows.
      pointer.classList.toggle('tag-off', mode === 'text' && !!next.text);
      if (mode === 'text' && next.text) showLabel(next.text);
      else hideLabel();
    }

    function setDotScale(to) {
      if (to === dotScaleTarget) return;
      dotScaleFrom = dotScale;
      dotScaleTarget = to;
      dotScaleStart = performance.now();
    }

    function updateDotScale(now) {
      if (dotScale === dotScaleTarget) return;
      const growing = dotScaleTarget > dotScaleFrom;
      const t = clamp((now - dotScaleStart) / (growing ? DOT_GROW_MS : DOT_SHRINK_MS), 0, 1);
      // Ease out: quick start, soft landing that finishes exactly on time.
      const eased = 1 - Math.pow(1 - t, growing ? 3 : 4);
      dotScale = t >= 1 ? dotScaleTarget : dotScaleFrom + (dotScaleTarget - dotScaleFrom) * eased;
    }

    // Switch as soon as the mouse moves onto or off a target, with no delay.
    function applyTarget(target) {
      const next = resolveTarget(target);
      if (
        next.mode === mode &&
        !!next.clickable === clickable &&
        (mode !== 'text' || next.text === labelText)
      ) return;
      setMode(next);
    }

    /* ---- render loop ---- */
    function frame() {
      // Zooming or moving to a screen with different scaling changes the ratio.
      if ((window.devicePixelRatio || 1) !== canvasDpr) resize();

      let prev = head;
      for (let i = 0; i < tail.length; i++) {
        const p = tail[i];
        p.vx += (prev.x - p.x) * 0.4;
        p.vy += (prev.y - p.y) * 0.4;
        p.vx *= 0.5;
        p.vy *= 0.5;
        p.x += p.vx;
        p.y += p.vy;
        prev = p;
      }

      updateDotScale(performance.now());

      ctx.clearRect(0, 0, viewW, viewH);
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      ctx.lineCap = 'round';
      const last = tail.length - 1;
      for (let i = 0; i < last; i++) {
        const s = i / last;
        ctx.lineWidth = 16 * (1 - s) + 2 * s;
        ctx.beginPath();
        ctx.moveTo(tail[i].x, tail[i].y);
        ctx.lineTo(tail[i + 1].x, tail[i + 1].y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(head.x, head.y, 10 * dotScale, 0, Math.PI * 2);
      ctx.fill();

      follow.style.transform = `translate3d(${head.x.toFixed(2)}px, ${head.y.toFixed(2)}px, 0)`;
      if (labelOn) applySway();
      velX *= 0.78;
      velY *= 0.78;

      window.requestAnimationFrame(frame);
    }

    /* ---- events ---- */
    document.addEventListener('mousemove', (e) => {
      const x = e.clientX;
      const y = e.clientY;
      if (!mouseSeen) {
        mouseSeen = true;
        tail.forEach((p) => {
          p.x = x;
          p.y = y;
        });
      }
      document.body.classList.add('cursor-on');
      velX = clamp(1.2 * (x - lastMouseX), -42, 42);
      velY = clamp(1.2 * (y - lastMouseY), -42, 42);
      lastMouseX = x;
      lastMouseY = y;
      head.x = x;
      head.y = y;
      // Move the arrow and the dot's label wrapper now, not on the next frame.
      follow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      const ratio = x / (viewW || 1);
      if (!labelLeft && ratio > 0.85) setLabelSide(true);
      else if (labelLeft && ratio < 0.8) setLabelSide(false);

      applyTarget(e.target);
    }, { passive: true });

    // Leaving the window, or moving into an embedded frame: hide it all so
    // the system cursor takes over.
    document.addEventListener('mouseout', (e) => {
      if (e.relatedTarget && e.relatedTarget.tagName !== 'IFRAME') return;
      document.body.classList.remove('cursor-on');
      setMode({ mode: 'default', text: '' });
    });

    // Scrolling moves content under a still pointer: re-check what it is over.
    // Other scripts fire 'cursor:recheck' when a panel opens or closes under it.
    const recheck = () => {
      if (!mouseSeen || recheckQueued) return;
      recheckQueued = true;
      window.requestAnimationFrame(() => {
        recheckQueued = false;
        applyTarget(document.elementFromPoint(lastMouseX, lastMouseY));
      });
    };
    window.addEventListener('scroll', recheck, { passive: true });
    window.addEventListener('cursor:recheck', recheck);

    window.addEventListener('resize', resize, { passive: true });
    resize();
    window.requestAnimationFrame(frame);

    return {
      // Drop any label or special mode right away (used when the modal opens).
      reset() {
        setMode({ mode: 'default', text: '' });
      }
    };
  }

  /* ==========================================================================
     7. Magnetic Buttons (modelled on Codrops "Magnetic Buttons", 2020)
        Within reach, a button eases toward the pointer (30% of the distance)
        and its label moves back a little, giving a layered pull; the label
        rolls out and in on enter and leave. Buttons wider than 500px use a
        gentler, capped pull so they don't travel hundreds of pixels.
     ========================================================================== */
  const MAGNETIC_SELECTOR = [
    '.btn-pill',
    '.work-cta',
    '.work-pills a',
    '.book-intro-cta',
    '.project-modal-close',
    '.project-modal-link',
    '.footer-back-top'
  ].join(', ');

  const magnets = pointerEffectsOn
    ? Array.from(document.querySelectorAll(MAGNETIC_SELECTOR)).map((el) => {
      let moveTargets;
      let rollTargets;
      const layeredText = el.querySelectorAll('.book-intro-text');
      if (layeredText.length) {
        // Book an Intro has two stacked layers (default + hover wipe): move the
        // contents of both together and leave the wipe's fill in place.
        moveTargets = Array.from(el.querySelectorAll('.book-intro-text, .book-intro-arrow-box'));
        rollTargets = Array.from(layeredText);
      } else {
        const outer = document.createElement('span');
        outer.className = 'magnetic-text';
        const inner = document.createElement('span');
        inner.className = 'magnetic-inner';
        while (el.firstChild) inner.appendChild(el.firstChild);
        outer.appendChild(inner);
        el.appendChild(outer);
        moveTargets = [outer];
        rollTargets = [inner];
      }
      return { el, moveTargets, rollTargets, x: 0, y: 0, inside: false };
    })
    : [];

  const EASE_POWER2_IN = 'cubic-bezier(0.55, 0.085, 0.68, 0.53)';
  const EASE_EXPO_OUT = 'cubic-bezier(0.19, 1, 0.22, 1)';
  let magnetMouseX = -99999;
  let magnetMouseY = -99999;
  let magnetLastInput = 0;
  let magnetRaf = 0;

  function rollMagnetLabel(m, entering) {
    const outY = entering ? '-20%' : '20%';
    const inY = entering ? '100%' : '-100%';
    m.rollTargets.forEach((t) => {
      t.animate(
        [
          { transform: 'translateY(0)', opacity: 1, easing: EASE_POWER2_IN },
          { transform: `translateY(${outY})`, opacity: 0, offset: 0.43 },
          { transform: `translateY(${inY})`, opacity: 0, offset: 0.43, easing: EASE_EXPO_OUT },
          { transform: 'translateY(0)', opacity: 1 }
        ],
        { duration: 350 }
      );
    });
  }

  function magnetFrame(now) {
    let settling = false;
    for (let i = 0; i < magnets.length; i++) {
      const m = magnets[i];
      const rect = m.el.getBoundingClientRect();
      let tx = 0;
      let ty = 0;
      let inside = false;

      if (rect.width > 0) {
        // Measure from the button's resting centre, not its pulled position.
        const dx = magnetMouseX - (rect.left + rect.width / 2 - m.x);
        const dy = magnetMouseY - (rect.top + rect.height / 2 - m.y);
        if (rect.width <= 500) {
          inside = Math.hypot(dx, dy) < rect.width * 0.7;
          if (inside) {
            tx = dx * 0.3;
            ty = dy * 0.3;
          }
        } else {
          const halfW = rect.width / 2;
          const halfH = rect.height / 2;
          const outX = Math.max(Math.abs(dx) - halfW, 0);
          const outY = Math.max(Math.abs(dy) - halfH, 0);
          inside = Math.hypot(outX, outY) < 60;
          if (inside) {
            tx = clamp(dx / halfW, -1, 1) * 28;
            ty = clamp(dy * 0.3, -halfH * 0.3, halfH * 0.3);
          }
        }
      }

      if (inside !== m.inside) {
        m.inside = inside;
        rollMagnetLabel(m, inside);
      }

      m.x += (tx - m.x) * 0.1;
      m.y += (ty - m.y) * 0.1;
      if (Math.abs(tx - m.x) > 0.05 || Math.abs(ty - m.y) > 0.05) {
        settling = true;
      } else {
        m.x = tx;
        m.y = ty;
      }

      m.el.style.translate = (m.x || m.y) ? `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px` : '';
      const back = (m.x || m.y) ? `${(-m.x * 0.6).toFixed(2)}px ${(-m.y * 0.6).toFixed(2)}px` : '';
      for (let j = 0; j < m.moveTargets.length; j++) {
        m.moveTargets[j].style.translate = back;
      }
    }

    if (settling || now - magnetLastInput < 250) {
      magnetRaf = window.requestAnimationFrame(magnetFrame);
    } else {
      magnetRaf = 0;
    }
  }

  function wakeMagnets() {
    magnetLastInput = performance.now();
    if (!magnetRaf) magnetRaf = window.requestAnimationFrame(magnetFrame);
  }

  if (magnets.length) {
    document.addEventListener('mousemove', (e) => {
      magnetMouseX = e.clientX;
      magnetMouseY = e.clientY;
      wakeMagnets();
    }, { passive: true });
    document.addEventListener('mouseout', (e) => {
      if (e.relatedTarget) return;
      magnetMouseX = -99999;
      magnetMouseY = -99999;
      wakeMagnets();
    });
    window.addEventListener('scroll', wakeMagnets, { passive: true });
  }

  const modalMeta = document.getElementById('modal-project-meta');
  const modalTitle = document.getElementById('modal-project-title');
  const modalImg = document.getElementById('modal-project-img');
  const modalDesc = document.getElementById('modal-project-desc');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalLink = document.getElementById('modal-project-link');
  let lastFocused = null;

  function openProjectModal(projectKey) {
    const data = PROJECT_DETAILS[projectKey];
    if (!data || !modal) return;
    if (cursorApi) cursorApi.reset();
    lastFocused = document.activeElement;
    modalMeta.textContent = data.meta;
    modalTitle.textContent = data.title;
    modalImg.src = data.image;
    modalImg.alt = `${data.title} preview`;
    modalDesc.textContent = data.description;
    if (modalLink) {
      modalLink.hidden = !data.link;
      if (data.link) modalLink.href = data.link;
    }
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('[data-project-trigger]').forEach((el) => {
    el.addEventListener('click', () => {
      openProjectModal(el.getAttribute('data-project-trigger'));
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(el.getAttribute('data-project-trigger'));
      }
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
  });

  /* ==========================================================================
     Booking pop-up. "Book an Intro" (any [data-booking] link) opens the
     Calendly scheduler in a pop-up on the site instead of leaving it.
     Calendly's script loads on first use, or as the pointer heads for the
     button. The link still points at book.html, so opening it in a new tab
     (or with scripts off) goes to the full booking page.
     ========================================================================== */
  const bookingTriggers = Array.from(document.querySelectorAll('[data-booking]'));

  if (bookingTriggers.length) {
    const BOOKING_URL = 'https://calendly.com/bensagesol/30min';
    const CALENDLY_SCRIPT = 'https://assets.calendly.com/assets/external/widget.js';
    let bookingModal = null;
    let bookingFrame = null;
    let bookingWidget = null;
    let bookingStatus = null;
    let bookingCloseBtn = null;
    let bookingReturnFocus = null;
    let bookingHideTimer = 0;
    let bookingSlowTimer = 0;
    let calendlyLoading = null;

    const loadCalendly = () => {
      if (window.Calendly) return Promise.resolve();
      if (!calendlyLoading) {
        calendlyLoading = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = CALENDLY_SCRIPT;
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => {
            calendlyLoading = null;
            script.remove();
            reject(new Error('Calendly script failed to load'));
          };
          document.head.appendChild(script);
        });
      }
      return calendlyLoading;
    };

    const fallbackLink =
      `<a href="${BOOKING_URL}" target="_blank" rel="noopener noreferrer">Open it on Calendly ↗</a>`;

    const buildBookingModal = () => {
      bookingModal = document.createElement('div');
      bookingModal.className = 'booking-modal';
      bookingModal.hidden = true;
      bookingModal.setAttribute('aria-hidden', 'true');
      bookingModal.innerHTML =
        '<div class="booking-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-title">' +
          '<div class="booking-top">' +
            '<div>' +
              '<p class="booking-eyebrow">30-minute intro call</p>' +
              '<h2 class="booking-title" id="booking-title">Book an intro</h2>' +
            '</div>' +
            '<button type="button" class="project-modal-close booking-close" aria-label="Close booking">Close ✕</button>' +
          '</div>' +
          '<div class="booking-frame" data-cursor="hide">' +
            '<div class="booking-widget"></div>' +
            '<p class="booking-status" role="status">Loading calendar…</p>' +
          '</div>' +
        '</div>';
      document.body.appendChild(bookingModal);
      bookingFrame = bookingModal.querySelector('.booking-frame');
      bookingWidget = bookingModal.querySelector('.booking-widget');
      bookingStatus = bookingModal.querySelector('.booking-status');
      bookingCloseBtn = bookingModal.querySelector('.booking-close');
      bookingCloseBtn.addEventListener('click', closeBooking);
      bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) closeBooking();
      });
    };

    // Put Calendly in the pop-up once; reopening keeps where the visitor was.
    const mountCalendly = () => {
      if (bookingFrame.dataset.mounted) return;
      bookingFrame.dataset.mounted = 'true';
      window.clearTimeout(bookingSlowTimer);
      bookingSlowTimer = window.setTimeout(() => {
        if (!bookingFrame.classList.contains('is-ready')) {
          bookingStatus.innerHTML = `Still loading. ${fallbackLink}`;
        }
      }, 12000);
      loadCalendly()
        .then(() => {
          window.Calendly.initInlineWidget({ url: BOOKING_URL, parentElement: bookingWidget });
        })
        .catch(() => {
          delete bookingFrame.dataset.mounted;
          window.clearTimeout(bookingSlowTimer);
          bookingStatus.innerHTML = `The calendar didn’t load. ${fallbackLink}`;
        });
    };

    function openBooking(trigger) {
      if (!bookingModal) buildBookingModal();
      window.clearTimeout(bookingHideTimer);
      if (cursorApi) cursorApi.reset();
      bookingReturnFocus = trigger || document.activeElement;
      bookingModal.hidden = false;
      bookingModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('booking-open');
      document.body.style.overflow = 'hidden';
      void bookingModal.offsetWidth; // let the fade-in start from hidden
      bookingModal.classList.add('is-open');
      bookingCloseBtn.focus({ preventScroll: true });
      mountCalendly();
    }

    function closeBooking() {
      if (!bookingModal || !bookingModal.classList.contains('is-open')) return;
      bookingModal.classList.remove('is-open');
      document.body.classList.remove('booking-open');
      document.body.style.overflow = '';
      bookingHideTimer = window.setTimeout(() => {
        bookingModal.hidden = true;
        bookingModal.setAttribute('aria-hidden', 'true');
      }, reducedMotionQuery.matches ? 0 : 280);
      if (bookingReturnFocus && typeof bookingReturnFocus.focus === 'function') {
        bookingReturnFocus.focus({ preventScroll: true });
      }
    }

    bookingTriggers.forEach((el) => {
      el.addEventListener('click', (e) => {
        // New tab / window clicks still go to book.html.
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openBooking(el);
      });
      const warmUp = () => loadCalendly().catch(() => {});
      el.addEventListener('pointerenter', warmUp, { once: true });
      el.addEventListener('focus', warmUp, { once: true });
    });

    // Calendly reports in from its frame: hide our loading note, and confirm
    // a booking with the site's toast.
    window.addEventListener('message', (e) => {
      if (!bookingFrame || !/^https:\/\/([a-z0-9-]+\.)*calendly\.com$/.test(e.origin)) return;
      const event = e.data && typeof e.data.event === 'string' ? e.data.event : '';
      if (event.indexOf('calendly.') !== 0) return;
      bookingFrame.classList.add('is-ready');
      window.clearTimeout(bookingSlowTimer);
      if (event === 'calendly.event_scheduled') {
        showToast('You’re booked in. Check your email for the invite.');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeBooking();
    });
  }

})();

/* Safari takes a video's still picture away as soon as it is told to play, even
   if nothing has loaded yet, which leaves an empty box. The same still is
   painted behind each video until it has been playing for a moment. */
(function () {
  'use strict';

  document.querySelectorAll('video[poster]').forEach((video) => {
    const style = video.style;
    style.backgroundImage = `url("${video.poster}")`;
    style.backgroundPosition = 'center';
    style.backgroundSize = 'cover';
    style.backgroundRepeat = 'no-repeat';
    let ticks = 0;
    const clear = () => {
      if (video.readyState < 2 || !video.currentTime || ++ticks < 4) return;
      style.backgroundImage = '';
      video.removeEventListener('timeupdate', clear);
    };
    video.addEventListener('timeupdate', clear);
  });
})();
