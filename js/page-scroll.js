/* Weighted scrolling for the page after the hero. The browser's own wheel scroll jumps
   straight to each new position, which feels light after the hero's slow glide. Here
   each wheel tick moves the page a little less and eases it to its new position.
   The hero's opening keeps its own one-scroll glide (hero-scroll.js cancels the wheel
   event there, so it is skipped here). Touch, keys and the scrollbar stay native, and
   so does everything for people who ask for reduced motion. */
(() => {
  const DISTANCE = 0.8;   // share of the browser's usual distance per wheel tick
  const EASE_MS = 190;    // how long the page takes to catch up; higher feels heavier
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let target = scrollY;
  let pos = scrollY; // exact position; scrollY is rounded to screen pixels
  let lastTime = 0;
  let raf = 0;

  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function tick(now) {
    // Something else moved the page (the hero glide, a link, the scrollbar): let it lead
    if (Math.abs(scrollY - pos) > 2) { stop(); return; }
    const dt = Math.min(now - lastTime, 50);
    lastTime = now;
    pos += (target - pos) * (1 - Math.exp(-dt / EASE_MS));
    const done = Math.abs(target - pos) < 0.5;
    if (done) pos = target;
    scrollTo(0, pos);
    raf = done ? 0 : requestAnimationFrame(tick);
  }

  addEventListener('wheel', (event) => {
    if (event.defaultPrevented || event.ctrlKey || reducedMotion.matches) return;
    if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    // Leave boxes that scroll on their own alone
    for (let el = event.target; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
    }
    event.preventDefault();
    const lines = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight : 1;
    if (!raf) { target = scrollY; pos = scrollY; lastTime = performance.now(); }
    target = Math.max(0, Math.min(maxScroll(), target + event.deltaY * lines * DISTANCE));
    // Stop at the end of the hero opening; from there the hero glides back up by itself
    const hero = document.querySelector('.hero');
    const floor = hero && hero.openingEnd ? hero.openingEnd() : null;
    if (floor !== null && scrollY >= floor - 1) target = Math.max(target, floor);
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: false });
})();
