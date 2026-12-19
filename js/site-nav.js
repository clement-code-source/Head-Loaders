/* Site nav. A full-width bar over the hero that condenses into a pill once the page
   scrolls past it, with an orange marker that slides to the section being read.
   While the hero opening plays, the nav stays hidden and fades in with the hero
   content (it copies .hero__content's fade, which hero-scroll.js sets). On phones the
   links sit behind a Menu button. */
(() => {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const hero = document.querySelector('.hero');
  const lead = hero && hero.querySelector('.hero__content');
  const toggle = nav.querySelector('.site-nav__toggle');
  const menu = nav.querySelector('.site-nav__menu');
  const marker = nav.querySelector('.site-nav__marker');
  const links = [...nav.querySelectorAll('.site-nav__link')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 860px)');

  let current = -1;
  let raf = 0;
  let busyUntil = 0;

  // Follow the hero content's fade so the nav arrives with "Be the Brand"
  function followHero() {
    const scripted = Boolean(lead) && document.documentElement.classList.contains('hero-scroll');
    const hidden = scripted && lead.style.visibility !== 'visible';
    nav.classList.toggle('is-waiting', hidden);
    nav.style.opacity = scripted && !hidden ? lead.style.opacity || '1' : '';
  }

  function condense() {
    const pastHero = !hero || hero.getBoundingClientRect().bottom < innerHeight - 40;
    nav.classList.toggle('is-condensed', pastHero);
  }

  // The section being read is the last one whose top has passed 40% down the screen
  function spy() {
    let active = -1;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= innerHeight * 0.4) active = i;
    });
    // Near the very bottom, the last section wins even if it is short
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) active = sections.length - 1;
    if (active === current) return;
    current = active;
    links.forEach((a, i) => (i === active ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    placeMarker();
  }

  function placeMarker() {
    const link = links[current];
    marker.classList.toggle('is-on', Boolean(link));
    if (!link) return;
    marker.style.setProperty('--marker-x', `${link.offsetLeft}px`);
    marker.style.setProperty('--marker-y', `${link.offsetTop}px`);
    marker.style.setProperty('--marker-width', `${link.offsetWidth}px`);
    marker.style.setProperty('--marker-height', `${link.offsetHeight}px`);
  }

  function update() {
    followHero();
    condense();
    spy();
    placeMarker(); // the links resize while the bar condenses
  }

  // The hero's fade trails the scroll slightly, so keep checking for a moment after
  function frame(now) {
    update();
    raf = now < busyUntil ? requestAnimationFrame(frame) : 0;
  }

  function wake() {
    busyUntil = performance.now() + 2000;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target)) setOpen(false);
  });

  // Glide to a section instead of jumping
  links.forEach((a, i) => a.addEventListener('click', (event) => {
    const section = sections[i];
    if (!section) return;
    event.preventDefault();
    setOpen(false);
    // A pinned (sticky) section reports where it is stuck, so aim at its container's start
    const anchor = getComputedStyle(section).position === 'sticky' ? section.parentElement : section;
    const top = anchor.getBoundingClientRect().top + scrollY;
    scrollTo({ top, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
  }));

  // The logo goes back to the very top of the page
  nav.querySelector('.site-nav__logo').addEventListener('click', (event) => {
    event.preventDefault();
    setOpen(false);
    scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });

  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { placeMarker(); wake(); });
  phone.addEventListener('change', () => { setOpen(false); placeMarker(); });
  // Link widths change once the font loads
  if (document.fonts) document.fonts.ready.then(placeMarker);
  wake();
})();
