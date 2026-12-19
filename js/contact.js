/* Let's Talk: enquiry form and entrance animation.
   A correctly filled-in form is sent through Web3Forms, which emails it to the inbox its
   access key belongs to (key in form-config.js). Without a key, or if Web3Forms can't be
   reached, the visitor can still send it from their own email app.
   The entrance (GSAP + ScrollTrigger) draws the corner arcs, raises the character and
   pops the speech bubble out of his mouth. With reduced motion everything simply shows. */
(() => {
  const section = document.querySelector('.contact');
  if (!section) return;

  const EMAIL = 'hello@headloaders.in';
  const ENDPOINT = 'https://api.web3forms.com/submit';
  const KEY = ((window.HEADLOADERS_FORM || {}).web3formsKey || '').trim();
  const form = section.querySelector('.contact__form');
  const status = section.querySelector('.contact__status');
  const note = section.querySelector('.contact__note');
  const submit = form.querySelector('button[type="submit"]');
  const submitLabel = submit.firstChild; // the text before the arrow icon

  if (!KEY) note.textContent = `This opens your email app with your details filled in, ready to send to ${EMAIL}.`;
  const say = section.querySelector('.contact__say');
  const services = [...form.querySelectorAll('input[name="services"]')];
  const all = form.querySelector('input[name="services-all"]');

  /* ---- "Let's do it all" ticks or clears every service ---- */

  all.addEventListener('change', () => {
    services.forEach((box) => { box.checked = all.checked; });
  });
  services.forEach((box) => box.addEventListener('change', () => {
    all.checked = services.every((s) => s.checked);
  }));

  /* ---- Checks ---- */

  const fields = {
    name: {
      el: form.elements.name,
      check: (v) => (v.trim().length >= 2 ? '' : 'Please tell us your name.'),
    },
    phone: {
      el: form.elements.phone,
      check: (v) => {
        const digits = v.replace(/[\s()+-]/g, '');
        if (!digits) return 'Please add a phone number so we can call you back.';
        return /^\d{7,15}$/.test(digits) ? '' : 'Please check the number. Use digits only, with + and spaces if you like.';
      },
    },
    region: {
      el: form.querySelector('input[name="region"]'),
      check: () => (form.elements.region.value ? '' : 'Please choose where you are based.'),
    },
    services: {
      el: services[0],
      check: () => (services.some((s) => s.checked) ? '' : 'Please tick at least one thing you need.'),
    },
  };

  function show(key, message) {
    const field = fields[key].el.closest('.field');
    const error = field.querySelector('.field__error');
    field.classList.toggle('has-error', Boolean(message));
    error.textContent = message;
    error.hidden = !message;
    if (key === 'name' || key === 'phone') fields[key].el.setAttribute('aria-invalid', String(Boolean(message)));
  }

  function validate(key) {
    const message = fields[key].check(fields[key].el.value);
    show(key, message);
    return !message;
  }

  // Once a field has shown an error, re-check it as the visitor fixes it
  form.addEventListener('input', (event) => {
    const key = event.target.name === 'services-all' ? 'services' : event.target.name;
    if (fields[key] && fields[key].el.closest('.field').classList.contains('has-error')) validate(key);
  });

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }

  function setSending(sending) {
    submit.disabled = sending;
    submit.setAttribute('aria-busy', String(sending));
    submitLabel.textContent = sending ? 'Sending… ' : 'Send Enquiry ';
  }

  function openEmailApp(enquiry) {
    const body = Object.entries(enquiry).map(([label, value]) => `${label}: ${value}`).join('\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`New enquiry from ${enquiry.Name}`)}&body=${encodeURIComponent(body)}`;
  }

  async function sendWithWeb3Forms(enquiry) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: KEY,
        subject: `New enquiry from ${enquiry.Name}`,
        from_name: 'Headloaders website',
        botcheck: form.elements.botcheck.checked,
        ...enquiry,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) throw new Error(result.message || `Status ${response.status}`);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const bad = Object.keys(fields).filter((key) => !validate(key));
    if (bad.length) {
      setStatus('');
      fields[bad[0]].el.focus();
      return;
    }

    const name = form.elements.name.value.trim();
    const enquiry = {
      Name: name,
      Phone: form.elements.phone.value.trim(),
      Region: form.elements.region.value,
      'Looking for': all.checked ? 'Everything: branding, content, website and marketing' : services.filter((s) => s.checked).map((s) => s.value).join(', '),
    };

    if (!KEY) {
      openEmailApp(enquiry);
      setStatus(`Thanks, ${name}! Your email app should now open with your enquiry. Press send there and we’ll be in touch.`);
      sayThanks();
      return;
    }

    setSending(true);
    setStatus('Sending your enquiry…');
    try {
      await sendWithWeb3Forms(enquiry);
      form.reset();
      setStatus(`Thanks, ${name}! We’ve got your enquiry and will call you back soon.`);
      sayThanks();
    } catch (error) {
      console.warn('Enquiry not sent:', error);
      setStatus(`Sorry, your enquiry didn’t send. Please try again, or email us at ${EMAIL}.`, true);
    } finally {
      setSending(false);
    }
  });

  /* ---- Motion ---- */

  const canAnimate = window.gsap && window.ScrollTrigger;

  function sayThanks() {
    say.textContent = 'Thank you!';
    if (!canAnimate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(section.querySelector('.contact__bubble'), { scale: 0.85 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    gsap.fromTo(section.querySelectorAll('.contact__sparks path'), { '--draw': 1 }, { '--draw': 0, duration: 0.4, stagger: 0.08, ease: 'power2.out' });
  }

  if (!canAnimate) return;
  gsap.registerPlugin(ScrollTrigger);
  const find = gsap.utils.selector(section);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Plays once and never reverses (see why-scroll.js for why once: true is avoided)
    gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: section, start: 'top 65%', toggleActions: 'play none none none' },
    })
      .fromTo(find('.contact__arc'), { '--draw': 1 }, { '--draw': 0, duration: 1.4, stagger: 0.15, ease: 'power2.inOut' }, 0)
      .from(find('.contact__character'), { y: 80, opacity: 0, duration: 1 }, 0.2)
      .from(find('.contact__bubble'), { scale: 0, opacity: 0, duration: 0.8, ease: 'back.out(1.8)' }, 0.85)
      .fromTo(find('.contact__sparks path'), { '--draw': 1 }, { '--draw': 0, duration: 0.4, stagger: 0.08 }, 1.35)
      .from(find('.contact__panel > *:not(form), .contact__form > *'), { y: 28, opacity: 0, duration: 0.7, stagger: 0.07 }, 0.3);
  });
})();
