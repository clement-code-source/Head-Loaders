/* Our Work twist scroll gallery (GSAP + ScrollTrigger).
   The section holds still while the eight cards travel along a ribbon. The card in the
   middle faces the visitor; the others turn away, tilt and sink back, so the ribbon looks
   twisted. The ribbon itself rolls a little as it goes.
   Without GSAP, or with reduced motion, the cards stay in a plain grid. */
(() => {
  const section = document.querySelector('.work');
  if (!section || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const find = gsap.utils.selector(section);
  const ribbon = find('.work__ribbon')[0];
  const items = find('.work__item');
  const cards = find('.work__card');
  const current = find('.work__current')[0];
  const meter = find('.work__meter')[0];
  const last = items.length - 1;

  const TURN = 34; // degrees each card turns per step from the centre
  const TILT = 5; // degrees each card leans per step
  const clamp = gsap.utils.clamp(-1, 1);

  function render(at) {
    const width = items[0].offsetWidth;
    const step = width * 0.72;
    let shown = 0;

    items.forEach((item, i) => {
      const d = i - at; // steps from the centre, negative to the left
      const far = Math.abs(d);
      const side = clamp(d);
      // Past two steps the turn eases off, so far cards stay readable as a twist
      const turn = side * Math.min(far, 2) * TURN + side * Math.max(0, far - 2) * 6;

      item.style.transform =
        `translate3d(${d * step - side * Math.max(0, far - 1) * width * 0.18}px, ${far * far * 6}px, ${-far * width * 0.42}px)` +
        ` rotateY(${-turn}deg) rotateZ(${d * TILT}deg)`;
      item.style.zIndex = String(100 - Math.round(far * 10));
      item.style.visibility = far > 4.5 ? 'hidden' : '';
      cards[i].style.setProperty('--shade', Math.min(0.72, far * 0.32).toFixed(3));
      if (far < 0.5) shown = i;
    });

    ribbon.style.rotate = `${Math.sin((at / last) * Math.PI) * -4}deg`; // kept apart from the entrance tween
    current.textContent = String(shown + 1).padStart(2, '0');
    meter.style.setProperty('--progress', (at / last).toFixed(4));
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-twisting');

    const state = { at: 0 };
    const draw = () => render(state.at);
    draw();

    // The cards travel while the section is held in place
    gsap.to(state, {
      at: last,
      ease: 'none',
      onUpdate: draw,
      scrollTrigger: {
        trigger: find('.work__track')[0], start: 'top top', end: 'bottom bottom', scrub: 0.6, onRefresh: draw,
      },
    });

    // Entrance: the ribbon rolls up into place as the section arrives
    gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: 0.4 },
    })
      .from(find('.work__ribbon'), { y: () => innerHeight * 0.35, rotateX: 50, opacity: 0, duration: 1 }, 0)
      .from(find('.work__title'), { y: 32, opacity: 0, stagger: 0.08, duration: 0.5 }, 0.35)
      .from(find('.work__header .bar'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.3 }, 0.6)
      .from(find('.work__text, .work__progress'), { y: 24, opacity: 0, duration: 0.4 }, 0.65);

    return () => {
      section.classList.remove('is-twisting');
      gsap.set([ribbon, ...items], { clearProps: 'all' });
      ribbon.style.rotate = '';
      cards.forEach((card) => card.style.removeProperty('--shade'));
    };
  });
})();
