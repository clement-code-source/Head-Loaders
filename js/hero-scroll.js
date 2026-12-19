/* Hero scroll animation. It opens on a heading and a floating camera; scrolling grows the
   camera, passes through the lens and reveals the header and main content. Without this
   script, or with reduced motion, the hero is a still camera beside that content. */
(() => {
  const COVER_AT = 0.28;    // scroll progress at which the camera fills the screen
  const LENS_START = 0.32;  // lens position across the first frame (0 left, 1 right)
  const SMOOTHING = 0.09;   // seconds of catch-up; lower = snappier
  const FLOAT_HEIGHT = 0.016;  // how far the camera drifts up and down, as a share of its width
  const FLOAT_TILT = 0.012;    // how far it tilts each way, in radians
  const FLOAT_SECONDS = 5;     // one full drift up and down
  const KEEP_EVERY = 8;     // these frames stay decoded, for fast scrolling
  const KEEP_NEAR = 12;     // frames kept decoded on each side of the current one
  const MAX_DECODES = 4;

  const root = document.documentElement;
  const hero = document.querySelector('.hero[data-frames]');
  if (!hero) return;

  const stage = hero.querySelector('.hero__stage');
  const camera = hero.querySelector('.hero__camera img');
  const canvas = hero.querySelector('.hero__canvas');
  const ctx = canvas.getContext('2d');
  const glow = hero.querySelector('.hero__glow');
  const shade = hero.querySelector('.hero__shade');
  const opening = hero.querySelector('.hero__opening');
  // The site nav (site-nav.js) follows .hero__content in by itself
  const content = [hero.querySelector('.site-header'), hero.querySelector('.hero__content')].filter(Boolean);
  const count = Number(hero.dataset.frameCount);
  const size = matchMedia('(max-width: 860px)').matches ? 'mobile' : 'desktop';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const files = new Array(count);   // downloaded, still compressed
  const frames = new Array(count);  // decoded and ready to draw
  const decoding = new Set();
  let layout = null;
  let current = 0;
  let lastTime = 0;
  let raf = 0;
  let loading = false;

  const clamp = (n) => Math.min(1, Math.max(0, n));
  const ramp = (p, from, to) => clamp((p - from) / (to - from));
  const ease = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  function measure() {
    const height = stage.offsetHeight;
    hero.style.setProperty('--stage-height', `${height}px`);
    const stageBox = stage.getBoundingClientRect();
    const box = camera.getBoundingClientRect();
    const overlap = -parseFloat(getComputedStyle(hero).marginBottom) || 0;
    layout = {
      width: stage.clientWidth,
      height,
      start: { x: box.left - stageBox.left, y: box.top - stageBox.top, w: box.width },
      // Scroll left over for the rest and the next section sliding in (see styles.css)
      after: overlap * 1.3,
    };
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(layout.width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function target() {
    const distance = hero.offsetHeight - layout.height - layout.after;
    return distance > 0 ? clamp(-hero.getBoundingClientRect().top / distance) : 0;
  }

  // Until the exact frame is ready, use the closest one that is.
  function nearest(i) {
    for (let d = 0; d < count; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  }

  function fade(el, opacity) {
    el.style.opacity = opacity;
    el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
  }

  function draw(p, now = performance.now()) {
    const index = Math.round(p * (count - 1));
    prepare(index);
    const img = nearest(index);
    if (!img) return;
    const { width: w, height: h, start } = layout;
    const ratio = img.height / img.width;
    const t = ease(ramp(p, 0, COVER_AT));

    const coverW = Math.max(w, h / ratio);
    // Tall screens crop the sides, so squeeze the abstract glow back in at the end.
    const endW = mix(coverW, w, ease(ramp(p, 0.78, 0.96)));
    // Keep the lens centred whenever the sides are cropped.
    const lens = mix(LENS_START, 0.5, ramp(p, 0, 0.42));
    const endX = Math.min(0, Math.max(w - endW, w / 2 - lens * endW));
    const endH = coverW * ratio;
    const endY = (h - endH) / 2;

    // hero-orbit.js may carry the floating camera round the headline. The zoom then starts
    // from wherever it is, and still ends exactly where it always has.
    const orbit = hero.orbit || { x: 0, y: 0, scale: 1 };
    const fromW = start.w * orbit.scale;
    const fromX = start.x + (start.w - fromW) / 2 + orbit.x;
    const fromY = start.y + ((start.w - fromW) * ratio) / 2 + orbit.y;

    const x = mix(fromX, endX, t);
    const y = mix(fromY, endY, t);
    const width = mix(fromW, endW, t);
    const height = mix(fromW * ratio, endH, t);

    // The floating settles as the camera grows.
    const turn = (now / 1000 / FLOAT_SECONDS) * Math.PI * 2;
    const drift = Math.sin(turn) * FLOAT_HEIGHT * start.w * (1 - t);
    const tilt = Math.sin(turn * 0.7) * FLOAT_TILT * (1 - t);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2 + drift);
    ctx.rotate(tilt);
    ctx.drawImage(img, -width / 2, -height / 2, width, height);
    ctx.restore();

    fade(opening, 1 - ramp(p, 0.02, 0.1));
    fade(glow, 1 - ramp(p, 0.45, 0.6));
    fade(shade, ramp(p, 0.8, 0.92));
    content.forEach((el) => fade(el, ramp(p, 0.86, 0.96)));
  }

  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    const goal = target();
    current += (goal - current) * (1 - Math.exp(-dt / SMOOTHING));
    if (Math.abs(goal - current) < 0.0005) current = goal;
    draw(current, now);
    const floating = current < COVER_AT;
    raf = current === goal && !floating ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (raf || !hero.classList.contains('is-ready')) return;
    // Nothing to redraw once the hero has scrolled out of view
    if (current === 1 && hero.getBoundingClientRect().bottom <= 0) return;
    lastTime = performance.now();
    raf = requestAnimationFrame(tick);
  }

  const isNeeded = (i, index) => i % KEEP_EVERY === 0 || Math.abs(i - index) <= KEEP_NEAR;

  // Decoding a frame takes longer than a screen refresh, so do it ahead of time in the
  // background, and only near the current position to limit memory.
  let center = 0;
  function prepare(index) {
    center = index;
    for (let i = 0; i < count; i++) {
      if (frames[i] && !isNeeded(i, index)) {
        frames[i].close();
        frames[i] = undefined;
      }
    }
    while (decoding.size < MAX_DECODES) {
      let next = -1;
      for (let i = 0; i < count; i++) {
        if (!files[i] || frames[i] || decoding.has(i) || !isNeeded(i, index)) continue;
        if (next < 0 || Math.abs(i - index) < Math.abs(next - index)) next = i;
      }
      if (next < 0) return;
      decode(next);
    }
  }

  async function decode(i) {
    decoding.add(i);
    try {
      const bitmap = await createImageBitmap(files[i]);
      if (isNeeded(i, center)) frames[i] = bitmap;
      else bitmap.close();
    } catch {
      files[i] = undefined; // unreadable file: the closest other frame is used
    }
    decoding.delete(i);
    if (hero.classList.contains('is-ready')) {
      prepare(center);
      wake();
    }
  }

  async function load(i, retry = true) {
    const url = `${hero.dataset.frames}/${size}/${String(i + 1).padStart(3, '0')}.webp`;
    try {
      const response = await fetch(url);
      if (!response.ok) return;
      files[i] = await response.blob();
    } catch {
      // Dropped connection: wait a moment and try once more
      if (!retry) return;
      await new Promise((done) => setTimeout(done, 500));
      return load(i, false);
    }
    if (hero.classList.contains('is-ready')) prepare(center);
  }

  // Every 8th frame first, so scrolling works early, then the gaps.
  async function start() {
    if (reducedMotion.matches) return;
    if (!files[0]) await load(0);
    if (files[0] && !frames[0]) await decode(0);
    if (!frames[0] || reducedMotion.matches) {
      stop();
      return;
    }
    root.classList.add('hero-scroll');
    measure();
    draw(current);
    hero.classList.add('is-ready');
    wake();
    if (loading) return;
    loading = true;
    const rest = [...Array(count).keys()].slice(1);
    const queue = [...rest.filter((i) => i % 8 === 0), ...rest.filter((i) => i % 8 !== 0)];
    for (let n = 0; n < 6; n++) {
      (async () => { while (queue.length) await load(queue.shift()); })();
    }
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    current = 0;
    root.classList.remove('hero-scroll');
    hero.classList.remove('is-ready');
    [...content, opening, glow, shade].forEach((el) => el.removeAttribute('style'));
  }

  new ResizeObserver(() => {
    if (!hero.classList.contains('is-ready')) return;
    measure();
    draw(current);
    wake();
  }).observe(stage);

  addEventListener('scroll', wake, { passive: true });

  /* ---- One scroll opens the hero ----
     Inside the opening stretch (from the top of the page to where the content has
     appeared), a single scroll down glides the page to the end of the opening, and a
     single scroll up glides back to the top. Further input is ignored until the glide
     ends and the trackpad or wheel has been still for a moment, so momentum doesn't
     carry on into the next section. Dragging the scrollbar still scrubs as before. */
  const GLIDE_SECONDS = 1.6;
  const SETTLE_MS = 220;  // quiet time after a glide before scrolling is handed back
  const SETTLE_MAX_MS = 450; // never hold scrolling longer than this after a glide ends
  let glide = 0;          // requestAnimationFrame id while gliding
  let lockedUntil = 0;
  let glideEndedAt = -Infinity;
  let touchY = null;

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  function openingEnd() {
    const distance = hero.offsetHeight - layout.height - layout.after;
    return hero.offsetTop + Math.max(0, distance);
  }

  // page-scroll.js stops its eased scrolling here, so it never leaves the hero half open
  hero.openingEnd = () => (hero.classList.contains('is-ready') && layout ? openingEnd() : null);

  function glideTo(y) {
    const from = scrollY;
    const startAt = performance.now();
    cancelAnimationFrame(glide);
    const step = (now) => {
      const t = Math.min(1, (now - startAt) / (GLIDE_SECONDS * 1000));
      scrollTo(0, from + (y - from) * easeInOut(t));
      lockedUntil = now + SETTLE_MS;
      glide = t < 1 ? requestAnimationFrame(step) : 0;
      if (!glide) glideEndedAt = now;
    };
    glide = requestAnimationFrame(step);
  }

  // Returns true when the input was taken over (or swallowed) by the glide.
  function steer(direction) {
    if (!hero.classList.contains('is-ready') || !layout) return false;
    // Swallow trackpad momentum during the glide and just after it. A new swipe can keep
    // the quiet timer from running out, so the hold also ends SETTLE_MAX_MS after the glide.
    const now = performance.now();
    if (glide) return true;
    if (now < lockedUntil && now - glideEndedAt < SETTLE_MAX_MS) {
      lockedUntil = now + SETTLE_MS;
      return true;
    }
    const top = hero.offsetTop;
    const end = openingEnd();
    const y = scrollY;
    if (direction > 0 && y >= top - 1 && y < end - 1) glideTo(end);
    else if (direction < 0 && y > top + 1 && y <= end + 1) glideTo(top);
    else return false;
    return true;
  }

  addEventListener('wheel', (event) => {
    if (event.ctrlKey || !event.deltaY) return; // leave pinch-zoom alone
    if (steer(Math.sign(event.deltaY))) event.preventDefault();
  }, { passive: false });

  addEventListener('touchstart', (event) => {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true });

  addEventListener('touchmove', (event) => {
    if (touchY === null) return;
    // React to the very first movement: once the browser starts scrolling by itself,
    // it no longer lets the page cancel the swipe
    const moved = touchY - event.touches[0].clientY;
    if (!moved) return;
    if (steer(Math.sign(moved)) && event.cancelable) event.preventDefault();
  }, { passive: false });

  addEventListener('keydown', (event) => {
    if (event.target.closest('input, textarea, select, button, [contenteditable]')) return;
    const down = ['ArrowDown', 'PageDown', ' '].includes(event.key) && !event.shiftKey;
    const up = ['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey);
    if ((down || up) && steer(down ? 1 : -1)) event.preventDefault();
  });

  reducedMotion.addEventListener('change', () => (reducedMotion.matches ? stop() : start()));
  start();
})();
