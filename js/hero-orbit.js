/* Opening screen: the camera, lens, film strip and mic circle "Let's Frame / Your Brand."
   on a tilted ring. Seen from slightly above, they pass behind the headline at the top (smaller
   and dimmer) and come round in front at the bottom (larger and brighter). Each one also
   bobs and sways as it goes. The objects live inside .hero__opening, so they fade out
   with it when the scroll animation starts (hero-scroll.js).
   The camera is drawn by hero-scroll.js, so for it this script only sets hero.orbit (an
   offset and scale from its resting box); the zoom starts from there and ends as before. */
(() => {
  const hero = document.querySelector('.hero');
  const opening = hero && hero.querySelector('.hero__opening');
  const title = opening && opening.querySelector('.hero__opening-title');
  const objects = opening ? [...opening.querySelectorAll('.hero__object')] : [];
  if (!objects.length) return;

  const SECONDS_PER_LAP = 22;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const PHONE = 860;
  // The camera takes the first place on the ring; the three objects share the rest
  const places = objects.length + 1;
  let ring = null; // centre and radii, in the opening layer's own pixels
  let raf = 0;

  function measure() {
    const box = opening.getBoundingClientRect();
    const head = title.getBoundingClientRect();
    const phone = innerWidth <= PHONE;
    ring = {
      x: head.left - box.left + head.width / 2,
      y: head.top - box.top + head.height / 2,
      // Wide enough to clear the headline at the sides, flat enough to read as a tilted ring
      // On phones the ring is taller and narrower, so the objects pass above and below
      // the headline instead of crowding its sides
      rx: phone ? innerWidth * 0.34 : Math.max(head.width / 2 + 110, innerWidth * 0.3),
      ry: phone ? head.height / 2 + 64 : Math.max(head.height / 2 + 60, innerHeight * 0.2),
    };
  }

  function placeCamera(turn) {
    const phone = innerWidth <= PHONE;
    // On phones the camera is wide next to the screen, so it swings mostly up and down
    const rx = ring.rx * (phone ? 0.45 : 1);
    const ry = ring.ry * (phone ? 2.1 : 1.35);
    const depth = (Math.sin(turn) + 1) / 2;
    hero.orbit = {
      x: ring.x - innerWidth / 2 + Math.cos(turn) * rx,
      y: ring.y - innerHeight / 2 + Math.sin(turn) * ry,
      scale: 0.72 + depth * 0.4,
    };
  }

  function place(now) {
    const turn = (now / 1000 / SECONDS_PER_LAP) * Math.PI * 2;
    placeCamera(turn);
    objects.forEach((el, i) => {
      const a = turn + ((i + 1) * Math.PI * 2) / places;
      const depth = (Math.sin(a) + 1) / 2; // 0 at the back (top), 1 at the front (bottom)
      const x = ring.x + Math.cos(a) * ring.rx;
      const y = ring.y + Math.sin(a) * ring.ry + Math.sin(now / 900 + i * 2) * 8; // bob
      const scale = 0.62 + depth * 0.5;
      const sway = Math.sin(now / 1400 + i) * 6;
      const spin = Math.cos(a) * -28; // turns its face as it travels round the ring
      el.style.transform =
        `translate(${x - el.offsetWidth / 2}px, ${y - el.offsetHeight / 2}px) ` +
        `perspective(800px) rotateY(${spin}deg) rotate(${sway}deg) scale(${scale})`;
      el.style.opacity = (0.45 + depth * 0.55).toFixed(3);
      el.style.zIndex = depth > 0.5 ? '0' : '-1';
    });
  }

  // Only run while the opening can be seen
  const visible = () => opening.style.visibility !== 'hidden' && scrollY < innerHeight * 1.5;

  function tick(now) {
    if (!ring) measure();
    place(now);
    raf = visible() && !reducedMotion.matches ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (!raf && visible() && !reducedMotion.matches) raf = requestAnimationFrame(tick);
  }

  addEventListener('resize', () => { ring = null; wake(); });
  addEventListener('scroll', wake, { passive: true });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) hero.orbit = null; wake(); });
  // The headline font changes its size once loaded
  if (document.fonts) document.fonts.ready.then(() => { ring = null; });
  wake();
})();
