(function () {
  // Utilidades
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // Header sticky con sombra al hacer scroll
  const header = $('.site-header');
  const onScroll = () => {
    if (window.scrollY > 4) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menú móvil
  const toggleBtn = $('.nav__toggle');
  const menu = $('#site-menu');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!expanded));
      menu.classList.toggle('open');
    });
    // Cerrar al hacer clic en un enlace
    $$('.menu a').forEach(a => a.addEventListener('click', () => {
      toggleBtn.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
    }));
  }

  // Enlaces activos según scroll
  const sections = $$('main section[id]');
  const navLinks = $$('.menu .nav-link');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id');
      const link = navLinks.find(a => a.getAttribute('href') === `#${id}`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(a => a.classList.remove('is-active'));
        link.classList.add('is-active');
      }
    });
  }, { rootMargin: '-60% 0px -35% 0px', threshold: 0.01 });
  sections.forEach(sec => sectionObserver.observe(sec));

  // Animaciones on-scroll
  const revealEls = $$('.reveal-up, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  revealEls.forEach(el => revealObserver.observe(el));

  // Ajuste de scroll-margin para anclas (evitar quedar debajo del header)
  sections.forEach(sec => sec.style.scrollMarginTop = '80px');

  // Formulario de contacto: validación básica
  const form = $('#contact-form');
  const status = $('#form-status');
  const validators = {
    name: (v) => v.trim().length >= 2 || 'Por favor, ingresa tu nombre.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Ingresa un correo válido.',
    message: (v) => v.trim().length >= 10 || 'Cuéntanos con al menos 10 caracteres.'
  };
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.textContent = '';
      let ok = true;
      ['name','email','message'].forEach(field => {
        const input = form.elements[field];
        const errEl = input.parentElement.querySelector('.field-error');
        const valid = validators[field](input.value);
        if (valid !== true) {
          ok = false;
          input.setAttribute('aria-invalid', 'true');
          errEl.textContent = valid;
        } else {
          input.removeAttribute('aria-invalid');
          errEl.textContent = '';
        }
      });
      if (!ok) return;
      // Simular envío
      form.reset();
      toast('¡Gracias! Tu mensaje fue enviado. Te contactaremos pronto.');
      status.textContent = 'Mensaje enviado correctamente.';
    });

    // Validación inmediata on-blur
    ['name','email','message'].forEach(field => {
      const input = form.elements[field];
      input.addEventListener('blur', () => {
        const errEl = input.parentElement.querySelector('.field-error');
        const valid = validators[field](input.value);
        if (valid !== true) {
          input.setAttribute('aria-invalid', 'true');
          errEl.textContent = valid;
        } else {
          input.removeAttribute('aria-invalid');
          errEl.textContent = '';
        }
      });
    });
  }

  // Donación simulada
  const donateForms = $$('.donate-form');
  donateForms.forEach(df => {
    const otherAmount = df.querySelector('.other-amount');
    df.addEventListener('change', (e) => {
      if (e.target.name === 'amount') {
        if (e.target.value === 'otro') {
          otherAmount?.focus();
        }
      }
    });
    df.addEventListener('submit', (e) => {
      e.preventDefault();
      const selected = df.querySelector('input[name="amount"]:checked');
      let amount = selected?.value || '50';
      if (amount === 'otro') {
        const v = Number(otherAmount.value);
        if (!v || v <= 0) {
          toast('Ingresa un monto válido para “Otro”.');
          otherAmount.focus();
          return;
        }
        amount = String(v);
      }
      toast(`Gracias por tu solidaridad. Simulamos una donación de $${amount}.`);
      df.reset();
    });
  });

  // Carrusel de testimonios
  const track = document.querySelector('[data-carousel-track]');
  if (track) {
    const slides = $$('.testimonial', track);
    const prevBtn = $('[data-carousel-prev]');
    const nextBtn = $('[data-carousel-next]');
    const dotsC = $('[data-carousel-dots]');
    let index = 0;
    let timer;

    // Crear dots
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', `Ir al testimonio ${i+1}`);
      if (i === 0) b.setAttribute('aria-selected', 'true');
      b.addEventListener('click', () => goTo(i, true));
      dotsC.appendChild(b);
    });

    const update = () => {
      track.style.transform = `translateX(-${index * 100}%)`;
      $$('.carousel__dots button').forEach((d, i) => d.setAttribute('aria-selected', String(i === index)));
    };
    const goTo = (i, user = false) => {
      index = (i + slides.length) % slides.length;
      update();
      if (user) restart();
    };
    const next = () => goTo(index + 1);
    const prev = () => goTo(index - 1);

    const start = () => { timer = setInterval(next, 5000); };
    const stop = () => { clearInterval(timer); };
    const restart = () => { stop(); start(); };

    nextBtn?.addEventListener('click', next);
    prevBtn?.addEventListener('click', prev);
    track.addEventListener('mouseenter', stop);
    track.addEventListener('mouseleave', start);
    start();
  }

  // Año en footer
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Toast simple
  let toastTimer;
  function toast(msg){
    const t = document.querySelector('.toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => { t.hidden = true; }, 250);
    }, 3000);
  }
})();