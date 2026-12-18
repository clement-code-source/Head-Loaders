/* Why Us scroll animation (GSAP + ScrollTrigger).
   The section opens over Our USP through a growing circle, edged with the rings from the
   logo. Then the outlined "Us?" fills with orange. Below it, each reason appears as it
   comes into view.
   The distances are set in styles.css under "Lens opening". Without GSAP, or with reduced
   motion, the section simply follows Our USP. */
(() => {
  const section = document.querySelector('.why');
  if (!section || !window.gsap || !window.ScrollTrigger) return;

  const RING = 0.05; // ring thickness, as a share of the window's shorter side

  gsap.registerPlugin(ScrollTrigger);

  const find = gsap.utils.selector(section);
  const stage = find('.why__stage')[0];
  const panel = find('.why__panel')[0];
  const gap = find('.why__lens-gap')[0];
  const rings = find('.why__ring'); // inside to outside

  function drawLens(open) {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const radius = (open * Math.hypot(width, height)) / 2;
    // The rings grow to full thickness early on, then keep it.
    const ring = Math.min(width, height) * RING * Math.min(1, open * 5);

    panel.style.clipPath = open >= 1 ? 'none' : `circle(${radius}px at 50% 50%)`;
    rings.forEach((el, i) => {
      el.setAttribute('r', radius + ring * (1.2 + i * 1.7));
      el.setAttribute('stroke-width', ring);
    });
    gap.setAttribute('r', ring ? radius + ring * 5.1 : 0);
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const lens = { open: 0 };
    const draw = () => drawLens(lens.open);
    draw();

    // Times are shares of the whole scroll distance.
    gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: {
        trigger: find('.why__track')[0], start: 'top top', end: 'bottom bottom', scrub: 0.3, onRefresh: draw,
      },
    })
      .to(lens, { open: 1, duration: 0.6, ease: 'power1.in', onUpdate: draw }, 0)
      .from(find('.why__title'), { scale: 0.8, duration: 0.6, transformOrigin: '0% 50%' }, 0.04)
      .from(find('.why__lead .bar'), { scaleX: 0, duration: 0.14, transformOrigin: '0% 50%' }, 0.52)
      .from(find('.why__text'), { y: 40, opacity: 0, duration: 0.18 }, 0.54)
      .fromTo(find('.why__outline'), { '--fill': 0 }, { '--fill': 1, duration: 0.28, ease: 'power1.inOut' }, 0.64)
      .to({}, { duration: 0.08 }); // a short hold on the finished layout

    find('.why__reason').forEach((reason) => {
      gsap.timeline({
        defaults: { duration: 0.7, ease: 'power3.out' },
        // Plays once and never reverses. (once: true would delete the trigger, which breaks
        // triggers made later on the page, like the gallery's.)
        scrollTrigger: { trigger: reason, start: 'top 88%', toggleActions: 'play none none none' },
      })
        .fromTo(reason, { '--line': 0 }, { '--line': 1, duration: 0.9 }, 0)
        .from(reason.children, { y: 28, opacity: 0, stagger: 0.1 }, 0.1);
    });

    return () => {
      panel.style.clipPath = '';
    };
  });
})();
