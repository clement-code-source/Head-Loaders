/* Brands We've Worked With: logo marquee and scroll opening (GSAP + ScrollTrigger).
   Each row of logos slides on a loop, the two rows in opposite directions. When the
   section scrolls into view, the heading rises, two thin lines draw out from the centre
   and part like a cinema letterbox, and the logos come into focus one after another.
   With reduced motion, or without JavaScript, the logos sit still in a centred block. */
(() => {
  const section = document.querySelector('.brands');
  if (!section) return;

  const SPEED = 45; // pixels per second
  const rows = [...section.querySelectorAll('.brands__row')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');

  /* ---- Marquee ---- */

  function fill() {
    rows.forEach((row) => {
      const first = row.querySelector('.brands__track');
      if (!first.offsetWidth) return;
      // Copies keep the loop seamless: the row must hold the window's width plus one list
      while (row.scrollWidth < innerWidth + first.offsetWidth * 2) {
        const copy = first.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.removeAttribute('role');
        copy.querySelectorAll('img').forEach((img) => { img.alt = ''; });
        row.append(copy);
      }
      row.style.setProperty('--slide-time', `${(first.offsetWidth / SPEED).toFixed(1)}s`);
    });
  }

  function clear() {
    section.classList.remove('is-moving');
    section.querySelectorAll('.brands__track[aria-hidden]').forEach((copy) => copy.remove());
    rows.forEach((row) => row.style.removeProperty('--slide-time'));
  }

  function setMarquee() {
    if (!motion.matches) return clear();
    section.classList.add('is-moving');
    fill();
  }

  setMarquee();
  motion.addEventListener('change', setMarquee);
  addEventListener('resize', () => { if (motion.matches) fill(); });
  // Logo widths are known once the images arrive
  section.querySelectorAll('.brands__track:first-child img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', () => { if (motion.matches) fill(); }, { once: true });
  });

  /* ---- Opening ---- */

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const find = gsap.utils.selector(section);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const frame = find('.brands__frame')[0];

    // Both play once and never reverse (see why-scroll.js for why once: true is avoided)
    const playOnce = (trigger, start) => ({ trigger, start, toggleActions: 'play none none none' });

    // The heading
    gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: playOnce(section, 'top 70%') })
      .from(find('.brands__title'), { y: 32, opacity: 0, duration: 0.8, stagger: 0.1 }, 0)
      .from(find('.brands__header .bar'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.6 }, 0.25)
      .from(find('.brands__text'), { y: 24, opacity: 0, duration: 0.8 }, 0.3);

    // The logo band, once its top is well on screen (the page ends soon after, so this
    // must be a point the band can reach on every screen size)
    gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: playOnce(frame, 'top 70%') })
      .fromTo(frame, { '--lines': 0 }, { '--lines': 1, duration: 0.7, ease: 'power2.inOut' }, 0)
      .fromTo(frame, { '--open': 0 }, { '--open': 1, duration: 1.1, ease: 'power3.inOut' }, 0.6)
      .from(find('.brands__item'), {
        opacity: 0,
        y: 20,
        filter: 'blur(12px)',
        duration: 1.2,
        ease: 'expo.out',
        stagger: { amount: 0.9 },
        clearProps: 'filter',
      }, 0.8);

    return () => gsap.set(frame, { clearProps: '--open,--lines' });
  });
})();
