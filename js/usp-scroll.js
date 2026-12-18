/* Our USP scroll animation (GSAP + ScrollTrigger).
   First the section slides up over the hero, whose text shrinks back and dims.
   Large screens: the section holds still while the three cards spread out of one deck, the
   plus signs join them, then the four strengths appear. Why Us then opens over it (why-scroll.js).
   Phones and short windows: each part plays once as it comes into view.
   Without GSAP, or with reduced motion, everything is simply visible. */
(() => {
  const section = document.querySelector('.usp');
  if (!section || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const find = gsap.utils.selector(section);
  const header = find('.usp__header > *');
  const cards = find('.usp__card');
  const pluses = find('.usp__plus');
  const points = find('.usp__point');
  const strokes = (el) => el.querySelectorAll('.icon path');

  // Draws an icon's lines. Every path has pathLength="1".
  const drawIcon = (el, vars) => gsap.fromTo(
    strokes(el),
    { strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0 },
    { strokeDashoffset: 0, opacity: 1, ease: 'power1.inOut', ...vars },
  );

  const mm = gsap.matchMedia();

  // CSS holds the section in place (see "Lens opening" in styles.css). It needs the height to
  // stop at the end of the section when it is taller than the window.
  const group = document.querySelector('.usp-to-why');
  const setHeight = () => group.style.setProperty('--usp-height', `${section.offsetHeight}px`);
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    group.classList.add('is-scrolly');
    setHeight();
    return () => group.classList.remove('is-scrolly');
  });

  // Hero to Our USP
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const stage = document.querySelector('.hero__stage');
    if (!stage) return;
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: true },
    })
      .fromTo(stage, { '--dim': 0 }, { '--dim': 0.8 }, 0)
      .fromTo('.hero__content', { scale: 1 }, { scale: 0.86 }, 0)
      .fromTo(section, { '--panel': 1 }, { '--panel': 0 }, 0);
  });

  mm.add('(min-width: 861px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)', () => {
    const middle = cards[1];
    const toDeck = (i, card) => middle.offsetLeft - card.offsetLeft + (i - 1) * 28;

    gsap.from(header, {
      y: 32,
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 65%', toggleActions: 'play none none reverse' },
    });

    gsap.set(middle, { zIndex: 2 });

    const timeline = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: {
        trigger: section,
        // If the section is taller than the window, begin once its end is in view
        start: () => (section.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top'),
        // Finish as the lens starts to open; --usp-hold in styles.css sets the distance
        endTrigger: '.why',
        end: 'top top',
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .from(cards, { x: toDeck, rotation: (i) => (i - 1) * 7, duration: 1, ease: 'power2.inOut' })
      .from(pluses, { scale: 0, rotation: -180, duration: 0.45, stagger: 0.12, ease: 'back.out(2)' }, '-=0.1');

    points.forEach((point, i) => {
      const at = 1.55 + i * 0.28;
      timeline
        .fromTo(point, { '--line': 0 }, { '--line': 1, duration: 0.4 }, at)
        .add(drawIcon(point, { duration: 0.45, stagger: 0.04 }), at)
        .from(point.querySelector('span'), { y: 20, opacity: 0, duration: 0.4 }, at + 0.12);
    });

    timeline.to({}, { duration: 0.35 }); // a short hold on the finished layout
  });

  mm.add('((max-width: 860px) or (max-height: 659px)) and (prefers-reduced-motion: no-preference)', () => {
    // Plays once without deleting the trigger (see why-scroll.js)
    const whenVisible = (trigger) => ({ trigger, start: 'top 85%', toggleActions: 'play none none none' });

    gsap.from(header, {
      y: 24, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out', scrollTrigger: whenVisible(header[0]),
    });
    cards.forEach((card) => {
      gsap.timeline({ scrollTrigger: whenVisible(card) })
        .from(card, { y: 48, opacity: 0, duration: 0.6, ease: 'power3.out' })
        .add(drawIcon(card, { duration: 0.7, stagger: 0.08 }), 0.15);
    });
    pluses.forEach((plus) => {
      gsap.from(plus, {
        scale: 0, rotation: -180, duration: 0.5, delay: 0.25, ease: 'back.out(2)', scrollTrigger: whenVisible(plus),
      });
    });
    points.forEach((point, i) => {
      gsap.timeline({ scrollTrigger: whenVisible(point), delay: (i % 2) * 0.12 })
        .from(point, { y: 24, opacity: 0, duration: 0.5, ease: 'power3.out' })
        .fromTo(point, { '--line': 0 }, { '--line': 1, duration: 0.5, ease: 'power3.out' }, 0)
        .add(drawIcon(point, { duration: 0.7, stagger: 0.06 }), 0.1);
    });
  });

  // A late height change in the hero or here moves the animations' start points.
  const watched = [document.querySelector('.hero'), section].filter(Boolean);
  const height = () => watched.reduce((sum, el) => sum + el.offsetHeight, 0);
  let last = height();
  const observer = new ResizeObserver(() => {
    if (height() === last) return;
    last = height();
    setHeight();
    ScrollTrigger.refresh();
  });
  watched.forEach((el) => observer.observe(el));
})();
