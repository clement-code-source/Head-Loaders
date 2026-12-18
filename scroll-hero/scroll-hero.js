(() => {
  const COVER_AT = 0.28;      // scroll progress where the image fills the screen
  const START_HEIGHT = 0.72;  // camera image height at the start, as a share of the screen
  const START_SHIFT = 0.12;   // how far below center it starts, leaving room for the headline
  const LENS_START = 0.32;    // where the lens sits across the first frame (0 left, 1 right)
  const SMOOTHING = 0.09;     // seconds of catch-up; lower = snappier

  const clamp = (n) => Math.min(1, Math.max(0, n));
  const ramp = (p, from, to) => clamp((p - from) / (to - from));
  const ease = (t) => t * t * (3 - 2 * t);

  function init(hero) {
    const canvas = hero.querySelector('.scroll-hero__canvas');
    const ctx = canvas.getContext('2d');
    const intro = hero.querySelector('.scroll-hero__intro');
    const outro = hero.querySelector('.scroll-hero__outro');
    const count = Number(hero.dataset.count);
    const size = window.innerWidth <= 768 ? 'mobile' : 'desktop';
    const src = (i) => `${hero.dataset.frames}/${size}/${String(i + 1).padStart(3, '0')}.webp`;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    const frames = new Array(count);
    let current = 0;
    let lastTime = 0;
    let raf = 0;
    let loadingAll = false;

    const target = () => {
      if (still.matches) return 0;
      const rect = hero.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      return distance > 0 ? clamp(-rect.top / distance) : 0;
    };

    // Until every frame has loaded, use the closest one available.
    const nearest = (i) => {
      for (let d = 0; d < count; d++) {
        if (frames[i - d]) return frames[i - d];
        if (frames[i + d]) return frames[i + d];
      }
    };

    function draw(p) {
      const w = canvas.width;
      const h = canvas.height;
      const img = nearest(Math.round(p * (count - 1)));
      if (img && w && h) {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const start = Math.min(w / iw, (h * START_HEIGHT) / ih);
        const cover = Math.max(w / iw, h / ih);
        const t = ease(ramp(p, 0, COVER_AT));
        const scale = start + (cover - start) * t;
        // Tall screens crop the sides, so squeeze the abstract glow back in at the end.
        const full = iw * scale;
        const dw = full > w ? full + (w - full) * ease(ramp(p, 0.78, 0.96)) : full;
        const dh = ih * scale;
        // Keep the lens centered whenever the sides are cropped.
        const lens = LENS_START + (0.5 - LENS_START) * ramp(p, 0, 0.42);
        const x = dw > w ? Math.min(0, Math.max(w - dw, w / 2 - lens * dw)) : (w - dw) / 2;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, x, (h - dh) / 2 + h * START_SHIFT * (1 - t), dw, dh);
      }
      if (still.matches) {
        intro.style.cssText = outro.style.cssText = '';
        return;
      }
      fade(intro, 1 - ramp(p, 0.03, 0.12));
      fade(outro, ramp(p, 0.84, 0.94));
    }

    function fade(el, opacity) {
      el.style.opacity = opacity;
      el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    }

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const goal = target();
      current += (goal - current) * (1 - Math.exp(-dt / SMOOTHING));
      if (Math.abs(goal - current) < 0.0005) current = goal;
      draw(current);
      raf = current === goal ? 0 : requestAnimationFrame(tick);
    }

    function wake() {
      if (raf) return;
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function load(i) {
      if (frames[i]) return Promise.resolve();
      return new Promise((done) => {
        const img = new Image();
        img.onload = () => { frames[i] = img; wake(); done(); };
        img.onerror = () => { console.warn('scroll-hero: missing frame', img.src); done(); };
        img.src = src(i);
      });
    }

    // Every 8th frame first, so scrubbing works early, then fill the gaps.
    async function loadAll() {
      if (loadingAll || still.matches) return;
      loadingAll = true;
      const all = [...Array(count).keys()];
      const queue = [...all.filter((i) => i % 8 === 0), ...all.filter((i) => i % 8 !== 0)];
      const worker = async () => { while (queue.length) await load(queue.shift()); };
      await Promise.all(Array.from({ length: 6 }, worker));
    }

    new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      draw(current);
      wake();
    }).observe(canvas);

    window.addEventListener('scroll', wake, { passive: true });
    still.addEventListener('change', () => { wake(); loadAll(); });

    load(0).then(loadAll);
  }

  document.querySelectorAll('.scroll-hero').forEach(init);
})();
